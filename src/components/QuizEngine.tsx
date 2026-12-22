import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Lightbulb,
  RotateCcw,
  Star,
  Volume2,
  XCircle,
} from 'lucide-react';
import {
  AnswerLetter,
  CountryCode,
  ExplanationLang,
  QuestionRow,
  QuizSessionConfig,
} from '../types';
import { COUNTRY_META, LANGUAGE_LIST, LANGUAGE_META } from '../data/questions';
import { getExplanation } from '../utils/storage';
import { speakText, stopSpeaking } from '../utils/notifications';
import { AdSenseBanner } from './AdSenseBanner';

interface QuizEngineProps {
  session: QuizSessionConfig;
  activeCountry: CountryCode;
  preferredLang: ExplanationLang;
  starredIds: string[];
  isPro: boolean;
  onOpenPro: () => void;
  onToggleStar: (questionId: string, country?: CountryCode) => void;
  onChangeLang: (lang: ExplanationLang) => void;
  onAnswerRecorded: (question: QuestionRow, isCorrect: boolean) => void;
  onComplete: (result: {
    score: number;
    total: number;
    passed: boolean;
    durationSeconds: number;
    mode: QuizSessionConfig['mode'];
    label: string;
  }) => void;
  onExit: () => void;
}

interface ShuffledOption {
  originalLetter: AnswerLetter;
  displayLetter: AnswerLetter;
  text: string;
}

function shuffleOptions(question: QuestionRow): ShuffledOption[] {
  const rawOptions: { originalLetter: AnswerLetter; text: string }[] = [
    { originalLetter: 'A', text: question.Option_A },
    { originalLetter: 'B', text: question.Option_B },
    { originalLetter: 'C', text: question.Option_C },
    { originalLetter: 'D', text: question.Option_D },
  ];
  const base = rawOptions.filter((o) => o.text.trim().length > 0);

  // Fisher-Yates shuffle
  for (let i = base.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [base[i], base[j]] = [base[j], base[i]];
  }

  const letters: AnswerLetter[] = ['A', 'B', 'C', 'D'];
  return base.map((item, idx) => ({
    ...item,
    displayLetter: letters[idx],
  }));
}

function formatClock(sec: number): string {
  const clamped = Math.max(0, sec);
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

export const QuizEngine: React.FC<QuizEngineProps> = ({
  session,
  activeCountry,
  preferredLang,
  starredIds,
  isPro,
  onOpenPro,
  onToggleStar,
  onChangeLang,
  onAnswerRecorded,
  onComplete,
  onExit,
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOriginal, setSelectedOriginal] = useState<AnswerLetter | null>(null);
  const [explanationOpen, setExplanationOpen] = useState(true);
  const [correctCount, setCorrectCount] = useState(0);
  const [missedQuestions, setMissedQuestions] = useState<QuestionRow[]>([]);
  const [finished, setFinished] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(session.timeLimitSeconds ?? null);
  const startTimeRef = useRef<number>(Date.now());
  const reportedRef = useRef(false);

  const currentQuestion = session.questions[currentIndex];
  const langInfo = LANGUAGE_META[preferredLang];

  // Shuffle options per question index while keeping exact Correct_Answer letter mapping
  const shuffledMap = useMemo(() => {
    const map = new Map<string, ShuffledOption[]>();
    session.questions.forEach((q, idx) => {
      map.set(`${q.id}-${idx}`, shuffleOptions(q));
    });
    return map;
  }, [session.questions]);

  const displayedOptions = currentQuestion
    ? shuffledMap.get(`${currentQuestion.id}-${currentIndex}`) || []
    : [];

  useEffect(() => {
    if (session.timeLimitSeconds === undefined || finished) return;
    const id = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev === null) return null;
        if (prev <= 1) {
          window.clearInterval(id);
          setFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [session.timeLimitSeconds, finished]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const finishSession = (finalScore: number) => {
    if (reportedRef.current) return;
    reportedRef.current = true;
    const total = session.questions.length;
    const passMark =
      session.passThreshold ??
      Math.ceil(total * 0.75);
    const durationSeconds = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    setFinished(true);
    onComplete({
      score: finalScore,
      total,
      passed: finalScore >= passMark,
      durationSeconds,
      mode: session.mode,
      label: session.title,
    });
  };

  useEffect(() => {
    if (finished && !reportedRef.current) {
      finishSession(correctCount);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [finished]);

  const handleSelectOption = (option: ShuffledOption) => {
    if (selectedOriginal !== null || !currentQuestion) return;
    setSelectedOriginal(option.originalLetter);
    setExplanationOpen(true);

    const isCorrect = option.originalLetter === currentQuestion.Correct_Answer;
    if (isCorrect) {
      setCorrectCount((c) => c + 1);
    } else {
      setMissedQuestions((prev) =>
        prev.some((q) => q.id === currentQuestion.id) ? prev : [...prev, currentQuestion]
      );
    }
    onAnswerRecorded(currentQuestion, isCorrect);
  };

  const handleNext = () => {
    stopSpeaking();
    if (currentIndex + 1 >= session.questions.length) {
      finishSession(correctCount);
      return;
    }
    setCurrentIndex((i) => i + 1);
    setSelectedOriginal(null);
  };

  const handleRestart = () => {
    stopSpeaking();
    reportedRef.current = false;
    startTimeRef.current = Date.now();
    setCurrentIndex(0);
    setSelectedOriginal(null);
    setCorrectCount(0);
    setMissedQuestions([]);
    setFinished(false);
    setSecondsLeft(session.timeLimitSeconds ?? null);
  };

  const speechLocale =
    (currentQuestion?.Country || activeCountry) === 'UK'
      ? 'en-GB'
      : (currentQuestion?.Country || activeCountry) === 'Canada'
      ? 'en-CA'
      : 'en-US';

  if (finished) {
    const total = session.questions.length;
    const pct = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const passMark = session.passThreshold ?? Math.ceil(total * 0.75);
    const passed = correctCount >= passMark;

    return (
      <div className="max-w-2xl mx-auto space-y-6 animate-fade-in">
        <div className="glass-card-strong rounded-3xl p-6 sm:p-8 text-center">
          <div
            className={`mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border ${
              passed
                ? 'bg-emerald-500/15 border-emerald-400/40 text-emerald-400'
                : 'bg-red-500/15 border-red-400/40 text-red-400'
            }`}
          >
            {passed ? <CheckCircle2 className="w-8 h-8" /> : <XCircle className="w-8 h-8" />}
          </div>

          <h1 className="text-2xl sm:text-3xl font-bold text-white">
            {passed ? 'Passed — Strong Performance' : 'Keep Practicing'}
          </h1>
          <p className="mt-1.5 text-sm text-slate-300">
            {session.title} · Target {passMark}/{total}
          </p>

          <div className="mt-6 grid grid-cols-3 gap-3">
            <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-4">
              <p className="text-xs text-slate-400">Score</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-white tabular-nums">
                {correctCount}/{total}
              </p>
            </div>
            <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-4">
              <p className="text-xs text-slate-400">Accuracy</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-[#60A5FA] tabular-nums">
                {pct}%
              </p>
            </div>
            <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-4">
              <p className="text-xs text-slate-400">Missed</p>
              <p className="mt-1 font-mono text-2xl font-semibold text-red-400 tabular-nums">
                {missedQuestions.length}
              </p>
            </div>
          </div>

          {missedQuestions.length > 0 && (
            <div className="mt-6 text-left rounded-2xl bg-red-950/25 border border-red-400/25 p-4">
              <p className="text-xs font-semibold text-red-300">
                Auto-saved to your Wrong Answers Log
              </p>
              <ul className="mt-2 space-y-1.5 text-xs text-slate-200">
                {missedQuestions.map((q) => {
                  const isStarred = starredIds.includes(q.id);
                  return (
                    <li key={q.id} className="flex items-start justify-between gap-2 leading-snug">
                      <span>• {q.Question_Text}</span>
                      <button
                        type="button"
                        onClick={() => onToggleStar(q.id, q.Country)}
                        aria-label={isStarred ? 'Remove bookmark' : 'Star question'}
                        className={`min-h-[30px] min-w-[30px] flex items-center justify-center rounded-lg shrink-0 cursor-pointer transition-colors ${
                          isStarred ? 'text-amber-300 bg-amber-500/15' : 'text-slate-400 hover:text-amber-300'
                        }`}
                      >
                        <Star className={`w-3.5 h-3.5 ${isStarred ? 'fill-amber-300' : ''}`} />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>
          )}

          <div className="mt-7 flex flex-col sm:flex-row gap-3">
            <button
              type="button"
              onClick={handleRestart}
              className="flex-1 min-h-[48px] rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/15 text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Retake Quiz
            </button>
            <button
              type="button"
              onClick={onExit}
              className="flex-1 min-h-[48px] rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-sm font-semibold text-white flex items-center justify-center gap-2 cursor-pointer"
            >
              Done
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* <!-- Google AdSense Slot: Quiz Results Banner (automatically hidden when Pro is active) --> */}
        <AdSenseBanner
          isPro={isPro}
          slotId="WALLKENO_QUIZ_RESULTS_SLOT"
          placementLabel="Quiz Summary"
          onUpgradeClick={onOpenPro}
        />
      </div>
    );
  }

  if (!currentQuestion) return null;

  const answered = selectedOriginal !== null;
  const isUserCorrect = selectedOriginal === currentQuestion.Correct_Answer;
  const progressPct = Math.round(((currentIndex + (answered ? 1 : 0)) / session.questions.length) * 100);
  const countryMeta = COUNTRY_META[currentQuestion.Country];

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-in">
      {/* Top Quiz Bar */}
      <div className="flex items-center justify-between gap-3">
        <button
          type="button"
          onClick={onExit}
          className="min-h-[40px] px-3 rounded-xl bg-white/[0.05] hover:bg-white/10 text-xs font-medium text-slate-200 flex items-center gap-1.5 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          Exit
        </button>

        <div className="text-center min-w-0">
          <p className="text-xs font-semibold text-white truncate">{session.title}</p>
          <p className="text-[11px] text-slate-400 font-mono tabular-nums">
            Question {currentIndex + 1} of {session.questions.length}
          </p>
        </div>

        {secondsLeft !== null ? (
          <div
            className={`min-h-[38px] px-3 rounded-xl border flex items-center gap-1.5 text-xs font-mono tabular-nums shrink-0 ${
              secondsLeft < 60
                ? 'bg-red-500/15 border-red-400/40 text-red-300'
                : 'bg-[#111827] border-white/10 text-slate-200'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            {formatClock(secondsLeft)}
          </div>
        ) : (
          <div className="min-w-[60px] text-right font-mono text-xs text-[#93C5FD] tabular-nums">
            {correctCount} right
          </div>
        )}
      </div>

      {/* Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#3B82F6] transition-all duration-300"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* Question Card */}
      <section className="glass-card-strong rounded-3xl p-5 sm:p-7">
        <div className="flex items-start justify-between gap-3">
          <div className="text-xs text-slate-400">
            <span>{countryMeta.flag} {currentQuestion.Country}</span>
            <span aria-hidden="true" className="mx-1.5">·</span>
            <span className="text-[#93C5FD]">{currentQuestion.Category}</span>
          </div>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleStar(currentQuestion.id, currentQuestion.Country)}
              aria-label={starredIds.includes(currentQuestion.id) ? 'Remove bookmark' : 'Star question'}
              className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                starredIds.includes(currentQuestion.id)
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                  : 'bg-white/[0.05] border-white/10 text-slate-400 hover:text-amber-300'
              }`}
            >
              <Star
                className={`w-4 h-4 ${starredIds.includes(currentQuestion.id) ? 'fill-amber-300' : ''}`}
              />
            </button>
            <button
              type="button"
              onClick={() => speakText(currentQuestion.Question_Text, speechLocale)}
              aria-label="Read question aloud"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.05] hover:bg-[#3B82F6]/25 text-[#93C5FD] shrink-0 cursor-pointer"
            >
              <Volume2 className="w-4 h-4" />
            </button>
          </div>
        </div>

        <h2 className="mt-3 text-lg sm:text-xl font-bold text-white leading-snug">
          {currentQuestion.Question_Text}
        </h2>

        {/* Shuffled Options */}
        <div className="mt-6 space-y-3">
          {displayedOptions.map((opt) => {
            const isSelected = selectedOriginal === opt.originalLetter;
            const isCorrectOpt = opt.originalLetter === currentQuestion.Correct_Answer;

            let classes =
              'bg-[#0B1020]/70 border-white/12 hover:border-[#3B82F6]/55 text-slate-100';
            if (answered) {
              if (isCorrectOpt) {
                classes =
                  'bg-emerald-500/18 border-emerald-400/75 text-emerald-100 shadow-[0_0_20px_-8px_rgba(16,185,129,0.55)]';
              } else if (isSelected && !isCorrectOpt) {
                classes =
                  'bg-red-500/18 border-red-400/75 text-red-100 shadow-[0_0_20px_-8px_rgba(239,68,68,0.5)]';
              } else {
                classes = 'bg-[#0B1020]/45 border-white/5 text-slate-400';
              }
            }

            return (
              <button
                key={`${currentQuestion.id}-${opt.originalLetter}`}
                type="button"
                disabled={answered}
                onClick={() => handleSelectOption(opt)}
                className={`w-full min-h-[54px] px-4 py-3 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 ${classes} ${
                  answered ? 'cursor-default' : 'cursor-pointer active:scale-[0.99]'
                }`}
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`h-8 w-8 rounded-xl font-mono text-xs font-semibold flex items-center justify-center shrink-0 border ${
                      answered && isCorrectOpt
                        ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                        : answered && isSelected && !isCorrectOpt
                        ? 'bg-red-500/25 border-red-400 text-red-200'
                        : 'bg-white/[0.04] border-white/15 text-slate-300'
                    }`}
                  >
                    {opt.displayLetter}
                  </span>
                  <span className="text-sm font-medium leading-snug">{opt.text}</span>
                </div>

                {answered && isCorrectOpt && (
                  <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                )}
                {answered && isSelected && !isCorrectOpt && (
                  <XCircle className="w-5 h-5 text-red-400 shrink-0" />
                )}
              </button>
            );
          })}
        </div>

        {/* Instant Feedback & Expandable Memory Tips + Multilingual Explanation */}
        {answered && (
          <div className="mt-6 rounded-2xl bg-[#0B1020]/80 border border-[#3B82F6]/30 overflow-hidden animate-fade-in">
            <button
              type="button"
              onClick={() => setExplanationOpen((v) => !v)}
              className="w-full flex items-center justify-between gap-3 px-4 py-3.5 text-left cursor-pointer hover:bg-white/[0.02]"
            >
              <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
                <Lightbulb className="w-4 h-4 text-amber-300 shrink-0" />
                <span className={isUserCorrect ? 'text-emerald-300' : 'text-red-300'}>
                  {isUserCorrect ? 'Correct' : `Incorrect — Official key is ${currentQuestion.Correct_Answer}`}
                </span>
                <span className="text-slate-500">·</span>
                <span className="text-[#93C5FD]">Memory Tips &amp; Explanation</span>
              </div>
              {explanationOpen ? (
                <ChevronUp className="w-4 h-4 text-slate-400 shrink-0" />
              ) : (
                <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
              )}
            </button>

            {explanationOpen && (
              <div className="px-4 pb-4 space-y-3 border-t border-white/5 pt-3">
                <div className="flex items-center gap-1 overflow-x-auto pb-1">
                  {LANGUAGE_LIST.map((l) => (
                    <button
                      key={l.code}
                      type="button"
                      onClick={() => onChangeLang(l.code)}
                      className={`min-h-[30px] px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                        preferredLang === l.code
                          ? 'bg-[#3B82F6] text-white'
                          : 'bg-white/[0.04] text-slate-400 hover:text-white'
                      }`}
                    >
                      {l.native}
                    </button>
                  ))}
                </div>

                <p
                  dir={langInfo.dir}
                  className="text-xs sm:text-sm text-slate-200 leading-relaxed"
                >
                  {getExplanation(currentQuestion, preferredLang)}
                </p>

                {currentQuestion.MemoryTip && (
                  <div className="rounded-xl bg-[#1E3A8A]/25 border border-[#3B82F6]/30 p-3">
                    <p className="text-[11px] font-semibold text-[#93C5FD]">Memory Tip</p>
                    <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                      {currentQuestion.MemoryTip}
                    </p>
                  </div>
                )}

                {!isUserCorrect && (
                  <p className="text-[11px] text-red-300/90">
                    Saved automatically to your Wrong Answers Log for review.
                  </p>
                )}
              </div>
            )}
          </div>
        )}

        {/* Next Button */}
        {answered && (
          <div className="mt-6 flex justify-end">
            <button
              type="button"
              onClick={handleNext}
              className="w-full sm:w-auto min-h-[48px] px-7 py-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_10px_28px_-10px_rgba(59,130,246,0.7)] cursor-pointer transition-all active:scale-[0.98]"
            >
              {currentIndex + 1 >= session.questions.length ? 'Finish & See Score' : 'Next Question'}
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        )}
      </section>
    </div>
  );
};
