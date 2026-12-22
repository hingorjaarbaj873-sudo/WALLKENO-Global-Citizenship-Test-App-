import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Mic,
  MicOff,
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
} from '../types';
import { COUNTRY_META, LANGUAGE_META } from '../data/questions';
import { translateCategory, UIStrings } from '../data/uiTranslations';
import { getExplanation } from '../utils/storage';
import { speakText, stopSpeaking } from '../utils/notifications';

interface InterviewViewProps {
  activeCountry: CountryCode;
  countryQuestions: QuestionRow[];
  preferredLang: ExplanationLang;
  interviewHistory: InterviewSession[];
  t: UIStrings;
  onSaveSession: (session: Omit<InterviewSession, 'id' | 'date'>) => void;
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

function evaluateSpokenAnswer(userText: string, question: QuestionRow): {
  passed: boolean;
  feedback: string;
} {
  const cleaned = userText.toLowerCase().trim();
  if (!cleaned) {
    return {
      passed: false,
      feedback: 'No response detected. Try speaking closer to the mic or typing your answer.',
    };
  }

  const official = question[`Option_${question.Correct_Answer}` as const].toLowerCase();
  const stopWords = new Set([
    'the', 'of', 'and', 'in', 'to', 'for', 'a', 'an', 'is', 'are', 'was', 'were', 'it', 'on', 'with', 'that', 'by', 'as', 'from', 'at',
  ]);
  const officialTokens = official
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !stopWords.has(w));

  const keywords = [
    ...(question.interviewKeywords || []).map((k) => k.toLowerCase()),
    ...officialTokens,
  ];

  const matched = keywords.some((kw) => kw && cleaned.includes(kw));
  const tokenHits = officialTokens.filter((t) => cleaned.includes(t)).length;
  const strongMatch =
    matched ||
    (officialTokens.length > 0 && tokenHits >= Math.max(1, Math.ceil(officialTokens.length * 0.45)));

  if (strongMatch) {
    return {
      passed: true,
      feedback: 'Clear and accurate answer. The officer marked this response as passing.',
    };
  }
  return {
    passed: false,
    feedback: `Expected reference: "${question[`Option_${question.Correct_Answer}` as const]}". Review the tip below and try again.`,
  };
}

export const InterviewView: React.FC<InterviewViewProps> = ({
  activeCountry,
  countryQuestions,
  preferredLang,
  interviewHistory,
  t,
  onSaveSession,
}) => {
  const country = COUNTRY_META[activeCountry];
  const langInfo = LANGUAGE_META[preferredLang];

  const [started, setStarted] = useState(false);
  const [oralRound, setOralRound] = useState<QuestionRow[]>([]);
  const [index, setIndex] = useState(0);
  const [answerInput, setAnswerInput] = useState('');
  const [listening, setListening] = useState(false);
  const [micSupported, setMicSupported] = useState(true);
  const [micNotice, setMicNotice] = useState<string | null>(null);
  const [evaluation, setEvaluation] = useState<{ passed: boolean; feedback: string } | null>(null);
  const [score, setScore] = useState(0);
  const [finished, setFinished] = useState(false);

  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);

  const speechLocale =
    activeCountry === 'UK' ? 'en-GB' : activeCountry === 'Canada' ? 'en-CA' : 'en-US';

  const currentQuestion = oralRound[index];
  const countryHistory = interviewHistory.filter((s) => s.country === activeCountry);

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

  // Reset interview when switching countries
  useEffect(() => {
    setStarted(false);
    setFinished(false);
    setIndex(0);
    setScore(0);
    setEvaluation(null);
    setAnswerInput('');
    setMicNotice(null);
  }, [activeCountry]);

  const askQuestion = (q?: QuestionRow) => {
    if (!q) return;
    speakText(q.Question_Text, speechLocale);
  };

  const handleStart = () => {
    const shuffled = [...countryQuestions].sort(() => Math.random() - 0.5);
    const round = shuffled.slice(0, Math.min(8, shuffled.length));
    setOralRound(round);
    setStarted(true);
    setFinished(false);
    setIndex(0);
    setScore(0);
    setEvaluation(null);
    setAnswerInput('');
    setMicNotice(null);
    askQuestion(round[0]);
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
      rec.onend = () => {
        setListening(false);
      };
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
    if (!currentQuestion || evaluation) return;
    const res = evaluateSpokenAnswer(answerInput, currentQuestion);
    setEvaluation(res);
    if (res.passed) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    stopSpeaking();
    if (index + 1 >= oralRound.length) {
      const total = oralRound.length;
      const pct = Math.round((score / Math.max(1, total)) * 100);
      const summary =
        pct >= 80
          ? 'Confident verbal recall across key civic concepts.'
          : pct >= 50
          ? 'Solid foundation — repeat missed answers aloud for fluency.'
          : 'Practice speaking full official answers aloud daily.';
      setFinished(true);
      onSaveSession({
        country: activeCountry,
        score,
        total,
        feedbackSummary: summary,
      });
      return;
    }
    const nextQ = oralRound[index + 1];
    setIndex((i) => i + 1);
    setAnswerInput('');
    setEvaluation(null);
    setMicNotice(null);
    askQuestion(nextQ);
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-medium text-[#60A5FA]">
          {country.flag} {country.officerTitle}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {t.voiceMockInterview}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Listen to spoken exam questions, reply by voice or text, and get instant accuracy coaching.
        </p>
      </div>

      {!started && !finished && (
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
                  {country.officerTitle} · 8-prompt round from {countryQuestions.length} offline questions
                </div>
              </div>

              <h2 className="text-xl font-bold text-white">Ready for your oral practice?</h2>
              <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                Each question is read aloud in natural English ({speechLocale}). Use your microphone or type your response — we check it against the official answer keywords immediately.
              </p>
            </div>

            <button
              type="button"
              disabled={countryQuestions.length === 0}
              onClick={handleStart}
              className="mt-6 w-full sm:w-auto min-h-[50px] px-7 py-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_30px_-10px_rgba(59,130,246,0.75)] cursor-pointer"
            >
              <Mic className="w-4 h-4" />
              {t.beginInterview}
            </button>
          </section>

          <section className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6">
            <h2 className="text-base font-bold text-white">Past Interview Sessions</h2>
            {countryHistory.length === 0 ? (
              <p className="mt-3 text-xs text-slate-400">
                No oral sessions saved for {country.shortName} yet. Start an interview to build confidence speaking aloud.
              </p>
            ) : (
              <div className="mt-4 space-y-3">
                {countryHistory.slice(0, 5).map((s) => (
                  <div
                    key={s.id}
                    className="rounded-2xl bg-[#0B1020]/65 border border-white/10 p-3.5"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-white">
                        {new Date(s.date).toLocaleDateString()}
                      </span>
                      <span className="font-mono text-[#60A5FA] tabular-nums">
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

      {started && !finished && currentQuestion && (
        <section className="max-w-3xl mx-auto glass-card-strong rounded-3xl p-5 sm:p-7 space-y-5">
          <div className="flex items-center justify-between gap-3">
            <span className="text-xs font-medium text-[#93C5FD]">
              {index + 1} / {oralRound.length} · {translateCategory(currentQuestion.Category, t)}
            </span>
            <button
              type="button"
              onClick={() => askQuestion(currentQuestion)}
              className="min-h-[38px] px-3 rounded-xl bg-white/[0.06] hover:bg-[#3B82F6]/25 border border-white/10 text-xs font-medium text-white flex items-center gap-1.5 cursor-pointer"
            >
              <Volume2 className="w-3.5 h-3.5 text-[#60A5FA]" />
              {t.repeat}
            </button>
          </div>

          <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug">
            “{currentQuestion.Question_Text}”
          </h2>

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
                placeholder="Your spoken or typed answer appears here..."
                disabled={Boolean(evaluation)}
                className="flex-1 min-h-[48px] rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] px-4 text-sm text-white placeholder:text-slate-500 outline-none"
              />
            </div>

            {micNotice && (
              <p className="text-xs text-amber-300">{micNotice}</p>
            )}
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
                <p
                  dir={langInfo.dir}
                  className="mt-2.5 pt-2.5 border-t border-white/10 text-xs text-slate-300 leading-relaxed"
                >
                  {getExplanation(currentQuestion, preferredLang)}
                </p>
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

      {finished && (
        <section className="max-w-xl mx-auto glass-card-strong rounded-3xl p-7 text-center animate-fade-in">
          <div className="mx-auto mb-4 h-14 w-14 rounded-2xl bg-[#1E3A8A]/50 border border-[#3B82F6]/45 flex items-center justify-center text-[#60A5FA]">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <h2 className="text-2xl font-bold text-white">Interview Complete</h2>
          <p className="mt-2 font-mono text-3xl font-semibold text-[#60A5FA] tabular-nums">
            {score}/{oralRound.length}
          </p>
          <p className="mt-2 text-sm text-slate-300">
            Your oral practice session has been saved to your history.
          </p>
          <button
            type="button"
            onClick={handleStart}
            className="mt-6 w-full sm:w-auto min-h-[48px] px-7 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Practice Again
          </button>
        </section>
      )}
    </div>
  );
};
