import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Languages,
  Mic,
  MicOff,
  PenLine,
  RotateCcw,
  Send,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  CountryCode,
  ExplanationLang,
  InterviewSession,
  QuestionRow,
  UILanguageCode,
} from '../types';
import { COUNTRY_META } from '../data/questions';
import {
  translateCategory,
  UI_LANGUAGE_MAP,
  UI_LANGUAGES,
  UIStrings,
} from '../data/uiTranslations';
import {
  BACKGROUND_INTERVIEW_BANK,
  DictationResult,
  evaluateDictation,
  INTERVIEW_CONFIGS,
  InterviewPromptItem,
  USA_DICTATION_SENTENCES,
} from '../data/interviewBank';
import { getExplanation } from '../utils/storage';
import { getCountrySpeechLocale, speakText, stopSpeaking } from '../utils/notifications';

interface InterviewViewProps {
  activeCountry: CountryCode;
  countryQuestions: QuestionRow[];
  preferredLang: ExplanationLang;
  uiLanguage: UILanguageCode;
  interviewHistory: InterviewSession[];
  t: UIStrings;
  onSaveSession: (session: Omit<InterviewSession, 'id' | 'date'>) => void;
  onSaveMissedQuestions: (questions: QuestionRow[]) => void;
}

interface SpeechRecognitionInstance {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
}

interface AnswerLogEntry {
  prompt: InterviewPromptItem;
  userAnswer: string;
  passed: boolean;
  feedback: string;
}

function evaluateSpokenAnswer(
  userText: string,
  prompt: InterviewPromptItem
): { passed: boolean; feedback: string } {
  const cleaned = userText.toLowerCase().trim();
  if (!cleaned) {
    return {
      passed: false,
      feedback: 'No response detected. Try speaking clearly into the mic or typing your answer.',
    };
  }

  const official = prompt.expectedAnswer.toLowerCase();
  const stopWords = new Set([
    'the', 'of', 'and', 'in', 'to', 'for', 'a', 'an', 'is', 'are', 'was', 'were',
    'it', 'on', 'with', 'that', 'by', 'as', 'from', 'at', 'i', 'my', 'have',
  ]);
  const officialTokens = official
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 1 && !stopWords.has(w));

  const keywords = [
    ...prompt.keywords.map((k) => k.toLowerCase()),
    ...officialTokens,
  ];

  const matched = keywords.some((kw) => kw && cleaned.includes(kw));
  const tokenHits = officialTokens.filter((tok) => cleaned.includes(tok)).length;
  const strongMatch =
    matched ||
    (officialTokens.length > 0 && tokenHits >= Math.max(1, Math.ceil(officialTokens.length * 0.4)));

  if (strongMatch) {
    return {
      passed: true,
      feedback: 'Clear and accurate answer. The officer marked this response as passing.',
    };
  }
  return {
    passed: false,
    feedback: `Expected reference: "${prompt.expectedAnswer}". Practice answering aloud in a full phrase.`,
  };
}

function getHintText(prompt: InterviewPromptItem, langCode: UILanguageCode, t: UIStrings): {
  text: string;
  dir: 'ltr' | 'rtl';
  note: string;
} {
  const meta = UI_LANGUAGE_MAP[langCode];
  if (prompt.hintByLang?.[langCode]) {
    return {
      text: prompt.hintByLang[langCode]!,
      dir: meta.dir,
      note: `${meta.nativeName} Hint`,
    };
  }
  // Use matching explanation language for offline bank questions
  if (prompt.sourceQuestion) {
    const explLang = meta.explanationSync || 'EN';
    const text = getExplanation(prompt.sourceQuestion, explLang);
    const note =
      meta.explanationSync
        ? `${meta.nativeName} · ${translateCategory(prompt.category, t)}`
        : `${meta.nativeName} (${translateCategory(prompt.category, t)}) · Study meaning`;
    return { text, dir: meta.explanationSync ? meta.dir : 'ltr', note };
  }
  // Fallback for background questions without bespoke translation in the extended 16 UI languages
  return {
    text: prompt.hintByLang?.en || prompt.memoryTip,
    dir: 'ltr',
    note: `${meta.nativeName} (${translateCategory(prompt.category, t)})`,
  };
}

export const InterviewView: React.FC<InterviewViewProps> = ({
  activeCountry,
  countryQuestions,
  uiLanguage,
  interviewHistory,
  t,
  onSaveSession,
  onSaveMissedQuestions,
}) => {
  const country = COUNTRY_META[activeCountry];
  const config = INTERVIEW_CONFIGS[activeCountry];
  const speechLocale = getCountrySpeechLocale(activeCountry);

  const [subMode, setSubMode] = useState<'interview' | 'dictation'>('interview');

  // Full interview state
  const [started, setStarted] = useState(false);
  const [oralRound, setOralRound] = useState<InterviewPromptItem[]>([]);
  const [index, setIndex] = useState(0);
  const [answerInput, setAnswerInput] = useState('');
  const [listening, setListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [showHint, setShowHint] = useState(false);
  const [hintLang, setHintLang] = useState<UILanguageCode>(uiLanguage);
  const [evaluation, setEvaluation] = useState<{ passed: boolean; feedback: string } | null>(null);
  const [logs, setLogs] = useState<AnswerLogEntry[]>([]);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);
  const [savedMissedDone, setSavedMissedDone] = useState(false);

  // USA Reading & Writing Dictation state
  const [dictIndex, setDictIndex] = useState(0);
  const [dictInput, setDictInput] = useState('');
  const [dictResult, setDictResult] = useState<DictationResult | null>(null);
  const [dictStats, setDictStats] = useState({ attempts: 0, passed: 0 });

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  useEffect(() => {
    setHintLang(uiLanguage);
  }, [uiLanguage]);

  useEffect(() => {
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    if (!win.SpeechRecognition && !win.webkitSpeechRecognition) {
      setMicSupported(false);
    }
    return () => {
      stopSpeaking();
      recognitionRef.current?.stop();
    };
  }, []);

  // Reset when switching country
  useEffect(() => {
    stopSpeaking();
    setSubMode('interview');
    setStarted(false);
    setFinished(false);
    setIndex(0);
    setScore(0);
    setLogs([]);
    setEvaluation(null);
    setAnswerInput('');
    setMicNotice(null);
    setShowHint(false);
    setSavedMissedDone(false);
    setDictIndex(0);
    setDictInput('');
    setDictResult(null);
  }, [activeCountry]);

  const currentPrompt = oralRound[index];
  const countryHistory = interviewHistory.filter((s) => s.country === activeCountry);
  const currentDictation = USA_DICTATION_SENTENCES[dictIndex % USA_DICTATION_SENTENCES.length];

  const missedCivicsQuestions = useMemo(
    () =>
      logs
        .filter((l) => !l.passed && l.prompt.sourceQuestion)
        .map((l) => l.prompt.sourceQuestion!),
    [logs]
  );

  const civicsTotal = logs.filter((l) => l.prompt.kind === 'civics').length;
  const civicsCorrect = logs.filter((l) => l.prompt.kind === 'civics' && l.passed).length;
  const bgTotal = logs.filter((l) => l.prompt.kind === 'background').length;
  const bgCorrect = logs.filter((l) => l.prompt.kind === 'background' && l.passed).length;

  const buildFullInterviewRound = (): InterviewPromptItem[] => {
    const shuffledCivics = [...countryQuestions].sort(() => Math.random() - 0.5);
    const selectedCivics: InterviewPromptItem[] = shuffledCivics
      .slice(0, Math.min(config.civicsCount, shuffledCivics.length))
      .map((q) => ({
        id: q.id,
        country: q.Country,
        kind: 'civics',
        category: q.Category,
        questionText: q.Question_Text,
        expectedAnswer: q[`Option_${q.Correct_Answer}` as const],
        keywords: q.interviewKeywords || [],
        memoryTip: q.MemoryTip,
        sourceQuestion: q,
      }));

    const bgPool = [...BACKGROUND_INTERVIEW_BANK[activeCountry]].sort(() => Math.random() - 0.5);
    const selectedBg = bgPool.slice(0, Math.min(config.backgroundCount, bgPool.length));

    // Interleave background questions naturally across the realistic interview
    const combined = [...selectedCivics];
    selectedBg.forEach((bg, idx) => {
      const insertAt = Math.min(combined.length, idx === 0 ? 0 : idx * 3 + 1);
      combined.splice(insertAt, 0, bg);
    });
    return combined.slice(0, config.totalQuestions);
  };

  const askPrompt = (p?: InterviewPromptItem) => {
    if (!p) return;
    speakText(p.questionText, speechLocale);
  };

  const handleStart = () => {
    const round = buildFullInterviewRound();
    setOralRound(round);
    setStarted(true);
    setFinished(false);
    setIndex(0);
    setScore(0);
    setLogs([]);
    setEvaluation(null);
    setAnswerInput('');
    setMicNotice(null);
    setShowHint(false);
    setSavedMissedDone(false);
    askPrompt(round[0]);
  };

  const toggleMic = () => {
    if (listening) {
      recognitionRef.current?.stop();
      setListening(false);
      return;
    }
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecognitionInstance;
      webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
    };
    const SR = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SR) {
      setMicSupported(false);
      setMicNotice('Voice recognition is unavailable in this browser. Type your answer below.');
      return;
    }

    try {
      stopSpeaking();
      const rec = new SR();
      rec.lang = speechLocale;
      rec.interimResults = false;
      rec.maxAlternatives = 1;
      rec.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript || '';
        setAnswerInput(transcript);
        setMicNotice(null);
      };
      rec.onerror = () => {
        setListening(false);
        setMicNotice('Microphone permission unavailable. You can type your response instead.');
      };
      rec.onend = () => setListening(false);
      recognitionRef.current = rec;
      setListening(true);
      setMicNotice(null);
      rec.start();
    } catch {
      setListening(false);
      setMicNotice('Unable to start microphone. Type your response below.');
    }
  };

  const handleEvaluate = () => {
    if (!currentPrompt || evaluation) return;
    const res = evaluateSpokenAnswer(answerInput, currentPrompt);
    setEvaluation(res);
    setLogs((prev) => [
      ...prev,
      {
        prompt: currentPrompt,
        userAnswer: answerInput.trim() || '(no answer)',
        passed: res.passed,
        feedback: res.feedback,
      },
    ]);
    if (res.passed) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    if (index + 1 >= oralRound.length) {
      const total = oralRound.length;
      const passedInterview = score >= config.passScore;
      const summary = passedInterview
        ? `Passed ${config.roleTitle} mock (${score}/${total}). Clear, confident answers.`
        : `Scored ${score}/${total} (needed ${config.passScore}). Review missed items aloud.`;
      setFinished(true);
      onSaveSession({
        country: activeCountry,
        score,
        total,
        passed: passedInterview,
        passMark: config.passScore,
        feedbackSummary: summary,
      });
      return;
    }
    const nextQ = oralRound[index + 1];
    setIndex((i) => i + 1);
    setAnswerInput('');
    setEvaluation(null);
    setMicNotice(null);
    setShowHint(false);
    askPrompt(nextQ);
  };

  const handleCheckDictation = () => {
    if (!dictInput.trim()) return;
    const res = evaluateDictation(dictInput, currentDictation.sentence);
    setDictResult(res);
    setDictStats((s) => ({
      attempts: s.attempts + 1,
      passed: s.passed + (res.passed ? 1 : 0),
    }));
  };

  const handleNextDictation = () => {
    stopSpeaking();
    const next = (dictIndex + 1) % USA_DICTATION_SENTENCES.length;
    setDictIndex(next);
    setDictInput('');
    setDictResult(null);
    speakText(USA_DICTATION_SENTENCES[next].sentence, 'en-US', 0.92);
  };

  const hintInfo = currentPrompt ? getHintText(currentPrompt, hintLang, t) : null;
  const passedFinal = score >= config.passScore;
  const accuracyFinal = oralRound.length > 0 ? Math.round((score / oralRound.length) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#60A5FA]">
            {country.flag} {config.roleTitle} · {config.formatLabel}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t.voiceMockInterview}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Realistic full-length oral interview with voice playback, native-language hint toggle, and Pass/Fail scorecard.
          </p>
        </div>

        {/* USA Reading & Writing Dictation switcher */}
        {activeCountry === 'USA' && (
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#111827] border border-[#3B82F6]/25 shrink-0">
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setSubMode('interview');
              }}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                subMode === 'interview' ? 'bg-[#3B82F6] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Mic className="w-3.5 h-3.5" />
              20Q Interview
            </button>
            <button
              type="button"
              onClick={() => {
                stopSpeaking();
                setSubMode('dictation');
              }}
              className={`min-h-[38px] px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap ${
                subMode === 'dictation' ? 'bg-[#3B82F6] text-white' : 'text-slate-400 hover:text-white'
              }`}
            >
              <PenLine className="w-3.5 h-3.5" />
              Reading &amp; Writing
            </button>
          </div>
        )}
      </div>

      {/* USA OFFICIAL ENGLISH READING & WRITING DICTATION MINI-TEST */}
      {activeCountry === 'USA' && subMode === 'dictation' && (
        <section className="max-w-3xl mx-auto glass-card-strong rounded-3xl p-5 sm:p-7 space-y-5 animate-fade-in">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-semibold text-[#93C5FD]">
                🇺🇸 USCIS English Reading &amp; Writing Dictation
              </span>
              <h2 className="mt-1 text-xl font-bold text-white">
                Sentence {dictIndex + 1} of {USA_DICTATION_SENTENCES.length}
              </h2>
              <p className="text-xs text-slate-400 mt-0.5">
                Focus: {currentDictation.focus} · Score: {dictStats.passed}/{dictStats.attempts} passed
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => speakText(currentDictation.sentence, 'en-US', 0.8)}
                className="min-h-[42px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4 text-[#60A5FA]" />
                Slow 0.8x
              </button>
              <button
                type="button"
                onClick={() => speakText(currentDictation.sentence, 'en-US', 1.0)}
                className="min-h-[42px] px-4 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-4 h-4" />
                Play Sentence
              </button>
            </div>
          </div>

          <p className="text-sm text-slate-300 leading-relaxed">
            Tap <strong>Play Sentence</strong> to hear the USCIS officer read aloud. Type the exact sentence you hear below to check your spelling accuracy.
          </p>

          <input
            type="text"
            value={dictInput}
            onChange={(e) => setDictInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !dictResult) handleCheckDictation();
            }}
            placeholder="Type the English sentence you heard..."
            disabled={Boolean(dictResult)}
            className="w-full min-h-[50px] rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] px-4 text-sm text-white placeholder:text-slate-500 outline-none"
          />

          {!dictResult ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleCheckDictation}
                disabled={!dictInput.trim()}
                className="min-h-[46px] px-6 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 text-sm font-semibold text-white flex items-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                Check Spelling
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div
                className={`rounded-2xl border p-4 space-y-3 ${
                  dictResult.passed
                    ? 'bg-emerald-500/12 border-emerald-400/45'
                    : 'bg-amber-500/12 border-amber-400/45'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`text-sm font-bold flex items-center gap-1.5 ${
                      dictResult.passed ? 'text-emerald-300' : 'text-amber-200'
                    }`}
                  >
                    {dictResult.passed ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <AlertTriangle className="w-4 h-4" />
                    )}
                    {dictResult.passed ? 'Dictation Passed' : 'Keep Practicing Spelling'}
                  </span>
                  <span className="font-mono text-sm font-semibold text-white tabular-nums">
                    {dictResult.accuracyPct}% accurate
                  </span>
                </div>

                <div>
                  <p className="text-[11px] font-medium text-slate-400 mb-1.5">Word-by-word check:</p>
                  <div className="flex flex-wrap gap-1.5">
                    {dictResult.wordChecks.map((wc, i) => (
                      <span
                        key={`${wc.expected}-${i}`}
                        className={`px-2.5 py-1 rounded-lg text-xs font-mono font-semibold border ${
                          wc.matched
                            ? 'bg-emerald-500/20 border-emerald-400/40 text-emerald-200'
                            : 'bg-red-500/20 border-red-400/40 text-red-200 line-through'
                        }`}
                      >
                        {wc.expected}
                      </span>
                    ))}
                  </div>
                </div>

                <p className="text-xs text-slate-300">
                  Official sentence: <span className="text-white font-semibold">{currentDictation.sentence}</span>
                </p>
              </div>

              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setDictInput('');
                    setDictResult(null);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/10 text-xs font-semibold text-slate-200 cursor-pointer"
                >
                  Retry
                </button>
                <button
                  type="button"
                  onClick={handleNextDictation}
                  className="min-h-[44px] px-6 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer"
                >
                  Next Sentence
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* FULL-LENGTH INTERVIEW INTRO */}
      {subMode === 'interview' && !started && !finished && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <section className="lg:col-span-7 glass-card-strong rounded-3xl p-6 sm:p-8 flex flex-col justify-between">
            <div>
              <div className="relative h-44 w-full overflow-hidden rounded-2xl mb-6 border border-[#3B82F6]/25">
                <img
                  src="/src/assets/images/onboarding_smart_interview_1797922332912.jpg"
                  alt="Acoustic soundwave sculpture representing voice mock interview"
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0B1020]/90 via-[#0B1020]/20 to-transparent" />
                <div className="absolute bottom-3 left-4 text-xs text-slate-200">
                  {country.flag} {config.roleTitle} · {config.formatLabel}
                </div>
              </div>

              <h2 className="text-xl font-bold text-white">Full-Length Oral Exam Simulation</h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Answer <strong className="text-white">{config.totalQuestions}</strong> spoken questions ({config.civicsCount} civics + {config.backgroundCount} personal background/oath questions) in natural English ({speechLocale}). Need{' '}
                <strong className="text-emerald-300">{config.passScore}/{config.totalQuestions}</strong> to pass.
              </p>

              <div className="mt-4 grid grid-cols-3 gap-2.5 text-center">
                <div className="rounded-xl bg-[#0B1020]/70 border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400">Questions</p>
                  <p className="mt-0.5 font-mono text-lg font-semibold text-white tabular-nums">
                    {config.totalQuestions}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B1020]/70 border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400">Pass Rule</p>
                  <p className="mt-0.5 font-mono text-lg font-semibold text-emerald-300 tabular-nums">
                    {config.passScore}/{config.totalQuestions}
                  </p>
                </div>
                <div className="rounded-xl bg-[#0B1020]/70 border border-white/10 p-3">
                  <p className="text-[11px] text-slate-400">Hint Languages</p>
                  <p className="mt-0.5 font-mono text-lg font-semibold text-[#60A5FA] tabular-nums">
                    22
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                disabled={countryQuestions.length === 0}
                onClick={handleStart}
                className="flex-1 min-h-[50px] px-6 py-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_30px_-10px_rgba(59,130,246,0.75)] cursor-pointer"
              >
                <Mic className="w-4 h-4" />
                {t.beginInterview}
              </button>
              {activeCountry === 'USA' && (
                <button
                  type="button"
                  onClick={() => setSubMode('dictation')}
                  className="min-h-[50px] px-5 py-3 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-[#3B82F6]/35 text-sm font-semibold text-[#BFDBFE] flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
                >
                  <PenLine className="w-4 h-4" />
                  Dictation Test
                </button>
              )}
            </div>
          </section>

          <section className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6">
            <h2 className="text-base font-bold text-white">Past Interview Sessions</h2>
            {countryHistory.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                No oral sessions saved for {country.shortName} yet. Start a full-length mock interview to build confidence speaking aloud.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {countryHistory.slice(0, 6).map((s) => (
                  <div
                    key={s.id}
                    className="rounded-2xl bg-[#0B1020]/65 border border-white/10 p-3.5"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-white">
                        {new Date(s.date).toLocaleDateString()}
                      </span>
                      <span
                        className={`font-mono font-semibold tabular-nums ${
                          s.passed === false ? 'text-red-300' : 'text-emerald-300'
                        }`}
                      >
                        {s.score}/{s.total}
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-400 leading-relaxed">
                      {s.feedbackSummary}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      )}

      {/* ACTIVE INTERVIEW PROMPT */}
      {subMode === 'interview' && started && !finished && currentPrompt && (
        <section className="max-w-3xl mx-auto glass-card-strong rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-mono font-semibold text-[#93C5FD] tabular-nums">
                {index + 1} / {oralRound.length}
              </span>
              <span className="text-slate-500">·</span>
              <span
                className={`px-2 py-0.5 rounded-md font-semibold text-[11px] ${
                  currentPrompt.kind === 'background'
                    ? 'bg-amber-500/18 text-amber-200 border border-amber-400/35'
                    : 'bg-[#1E3A8A]/45 text-[#BFDBFE] border border-[#3B82F6]/35'
                }`}
              >
                {currentPrompt.kind === 'background'
                  ? currentPrompt.category
                  : translateCategory(currentPrompt.category, t)}
              </span>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setShowHint((v) => !v)}
                className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold flex items-center gap-1.5 cursor-pointer transition-colors ${
                  showHint
                    ? 'bg-[#3B82F6]/25 border-[#3B82F6] text-white'
                    : 'bg-white/[0.06] hover:bg-white/10 border-white/10 text-[#93C5FD]'
                }`}
              >
                <Languages className="w-3.5 h-3.5" />
                Translate Question Hint
              </button>
              <button
                type="button"
                onClick={() => askPrompt(currentPrompt)}
                className="min-h-[38px] px-3 rounded-xl bg-white/[0.06] hover:bg-[#3B82F6]/25 border border-white/10 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
              >
                <Volume2 className="w-3.5 h-3.5 text-[#60A5FA]" />
                {t.repeat}
              </button>
            </div>
          </div>

          {/* Progress bar */}
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-[#3B82F6] transition-all duration-300"
              style={{ width: `${Math.round(((index + 1) / oralRound.length) * 100)}%` }}
            />
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
            “{currentPrompt.questionText}”
          </h2>

          {/* Translate Question Hint Panel (22 Languages) */}
          {showHint && hintInfo && (
            <div className="rounded-2xl bg-[#1E3A8A]/22 border border-[#3B82F6]/35 p-4 space-y-2.5 animate-fade-in">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-[#93C5FD]">
                  {hintInfo.note}
                </span>
                <select
                  aria-label="Choose hint language"
                  value={hintLang}
                  onChange={(e) => setHintLang(e.target.value as UILanguageCode)}
                  className="min-h-[30px] rounded-lg bg-[#0B1020] border border-white/15 px-2 text-[11px] text-slate-200 outline-none"
                >
                  {UI_LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.nativeName} ({l.englishName})
                    </option>
                  ))}
                </select>
              </div>
              <p dir={hintInfo.dir} className="text-xs sm:text-sm text-slate-100 leading-relaxed">
                {hintInfo.text}
              </p>
            </div>
          )}

          {/* Mic + Answer Box */}
          <div className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={toggleMic}
                className={`min-h-[48px] px-5 rounded-xl border font-semibold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shrink-0 ${
                  listening
                    ? 'bg-red-500/20 border-red-400 text-red-200 shadow-[0_0_24px_-6px_rgba(239,68,68,0.6)]'
                    : 'bg-[#1E3A8A]/45 border-[#3B82F6]/45 hover:border-[#3B82F6] text-white'
                }`}
              >
                {listening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                {listening ? t.stopListening : micSupported ? t.speakAnswer : 'Type Answer'}
              </button>

              <input
                type="text"
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && !evaluation) handleEvaluate();
                }}
                placeholder="Your spoken or typed English answer appears here..."
                disabled={Boolean(evaluation)}
                className="flex-1 min-h-[48px] rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] px-4 text-sm text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            {micNotice && <p className="text-xs text-amber-300">{micNotice}</p>}
          </div>

          {!evaluation ? (
            <div className="flex justify-end">
              <button
                type="button"
                onClick={handleEvaluate}
                className="w-full sm:w-auto min-h-[46px] px-6 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
              >
                <Send className="w-4 h-4" />
                {t.checkAnswer}
              </button>
            </div>
          ) : (
            <div className="space-y-4 animate-fade-in">
              <div
                className={`rounded-2xl border p-4 ${
                  evaluation.passed
                    ? 'bg-emerald-500/12 border-emerald-400/45'
                    : 'bg-red-500/12 border-red-400/45'
                }`}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  {evaluation.passed ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      <span className="text-emerald-300">Accepted Response</span>
                    </>
                  ) : (
                    <>
                      <XCircle className="w-4 h-4 text-red-400" />
                      <span className="text-red-300">Needs Refinement</span>
                    </>
                  )}
                </div>
                <p className="mt-1.5 text-xs sm:text-sm text-slate-200 leading-relaxed">
                  {evaluation.feedback}
                </p>
                {currentPrompt.memoryTip && (
                  <p className="mt-2.5 pt-2.5 border-t border-white/10 text-xs text-slate-300 leading-relaxed">
                    {currentPrompt.memoryTip}
                  </p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="w-full sm:w-auto min-h-[48px] px-7 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
                >
                  {index + 1 >= oralRound.length ? t.finishInterview : t.nextPrompt}
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}
        </section>
      )}

      {/* DETAILED PASS / FAIL SCORECARD */}
      {subMode === 'interview' && finished && (
        <section className="max-w-3xl mx-auto space-y-5 animate-fade-in">
          <div className="glass-card-strong rounded-3xl p-6 sm:p-8 text-center">
            <div
              className={`mx-auto mb-4 h-16 w-16 rounded-2xl border flex items-center justify-center ${
                passedFinal
                  ? 'bg-emerald-500/18 border-emerald-400/50 text-emerald-300'
                  : 'bg-red-500/18 border-red-400/50 text-red-300'
              }`}
            >
              {passedFinal ? <Award className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
            </div>

            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#93C5FD]">
              {country.flag} {config.roleTitle} Scorecard
            </p>
            <h2 className="mt-1.5 text-2xl sm:text-3xl font-bold text-white">
              {passedFinal ? 'PASS — Interview Ready!' : 'Not Yet — Keep Practicing'}
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">
              Official pass rule: <strong className="text-white">{config.passScore}/{oralRound.length}</strong> ·{' '}
              {accuracyFinal >= 80
                ? 'Strong clarity and pronunciation accuracy.'
                : accuracyFinal >= 60
                ? 'Good recall — speak answers aloud more slowly for clearer recognition.'
                : 'Practice answering each prompt in complete short sentences.'}
            </p>

            <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-3.5">
                <p className="text-[11px] text-slate-400">Final Score</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                  {score}/{oralRound.length}
                </p>
              </div>
              <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-3.5">
                <p className="text-[11px] text-slate-400">Accuracy</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-[#60A5FA] tabular-nums">
                  {accuracyFinal}%
                </p>
              </div>
              <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-3.5">
                <p className="text-[11px] text-slate-400">Civics</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-emerald-300 tabular-nums">
                  {civicsCorrect}/{civicsTotal}
                </p>
              </div>
              <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-3.5">
                <p className="text-[11px] text-slate-400">Background</p>
                <p className="mt-1 font-mono text-2xl font-semibold text-amber-300 tabular-nums">
                  {bgCorrect}/{bgTotal}
                </p>
              </div>
            </div>

            {/* 1-Click Save Missed Questions to Wrong Answers Log */}
            {missedCivicsQuestions.length > 0 && (
              <div className="mt-6">
                <button
                  type="button"
                  disabled={savedMissedDone}
                  onClick={() => {
                    onSaveMissedQuestions(missedCivicsQuestions);
                    setSavedMissedDone(true);
                  }}
                  className={`w-full sm:w-auto min-h-[48px] px-6 rounded-xl border text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer transition-colors ${
                    savedMissedDone
                      ? 'bg-emerald-500/20 border-emerald-400/50 text-emerald-200 cursor-default'
                      : 'bg-red-500/20 hover:bg-red-500/30 border-red-400/45 text-red-100'
                  }`}
                >
                  {savedMissedDone ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      Saved {missedCivicsQuestions.length} Missed Questions to Wrong Answers Log
                    </>
                  ) : (
                    <>
                      <AlertTriangle className="w-4 h-4" />
                      Save Missed Questions to Wrong Answers Log ({missedCivicsQuestions.length})
                    </>
                  )}
                </button>
              </div>
            )}

            <div className="mt-5 flex flex-col sm:flex-row justify-center gap-3">
              <button
                type="button"
                onClick={handleStart}
                className="min-h-[48px] px-7 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                Practice Again
              </button>
              {activeCountry === 'USA' && (
                <button
                  type="button"
                  onClick={() => setSubMode('dictation')}
                  className="min-h-[48px] px-6 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/15 text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <PenLine className="w-4 h-4 text-[#60A5FA]" />
                  Try Reading &amp; Writing Dictation
                </button>
              )}
            </div>
          </div>

          {/* Per-Question Breakdown */}
          <div className="glass-card rounded-3xl p-5 sm:p-6 space-y-3">
            <h3 className="text-base font-bold text-white">Question-by-Question Breakdown</h3>
            <div className="space-y-2.5">
              {logs.map((entry, idx) => (
                <div
                  key={`${entry.prompt.id}-${idx}`}
                  className={`rounded-2xl border p-3.5 ${
                    entry.passed
                      ? 'bg-emerald-500/[0.07] border-emerald-400/25'
                      : 'bg-red-500/[0.08] border-red-400/30'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <p className="text-xs sm:text-sm font-semibold text-white">
                      {idx + 1}. {entry.prompt.questionText}
                    </p>
                    {entry.passed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <XCircle className="w-4 h-4 text-red-400 shrink-0 mt-0.5" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-300">
                    Your answer: <span className="text-white">{entry.userAnswer}</span>
                  </p>
                  {!entry.passed && (
                    <p className="mt-0.5 text-xs text-emerald-300">
                      Reference: {entry.prompt.expectedAnswer}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
