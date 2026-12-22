import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Headphones,
  Play,
  Star,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react';
import {
  CountryCode,
  ExplanationLang,
  MockTestResult,
  QuestionRow,
  WrongAnswerEntry,
} from '../types';
import { COUNTRY_META } from '../data/questions';
import { translateCategory, UIStrings } from '../data/uiTranslations';
import { AudioPodcastPlayer } from './AudioPodcastPlayer';

interface PracticeViewProps {
  activeCountry: CountryCode;
  countryQuestions: QuestionRow[];
  wrongEntries: WrongAnswerEntry[];
  starredIds: string[];
  mockHistory: MockTestResult[];
  preferredLang: ExplanationLang;
  t: UIStrings;
  onChangeLang: (lang: ExplanationLang) => void;
  onToggleStar: (questionId: string, country?: CountryCode) => void;
  onStartMock: () => void;
  onStartDaily10: () => void;
  onReviewWrong: () => void;
  onStartStarredQuiz: () => void;
  onClearWrongLog: () => void;
  onStartCategoryQuiz: (category: string, questions: QuestionRow[]) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  activeCountry,
  countryQuestions,
  wrongEntries,
  starredIds,
  mockHistory,
  preferredLang,
  t,
  onChangeLang,
  onToggleStar,
  onStartMock,
  onStartDaily10,
  onReviewWrong,
  onStartStarredQuiz,
  onClearWrongLog,
  onStartCategoryQuiz,
}) => {
  const country = COUNTRY_META[activeCountry];
  const [showAudioMode, setShowAudioMode] = useState(false);
  const [audioDeck, setAudioDeck] = useState<string>('ALL');
  const [showWrongList, setShowWrongList] = useState(false);

  const countryWrong = wrongEntries.filter((w) => w.country === activeCountry);
  const countryHistory = mockHistory.filter((m) => m.country === activeCountry);
  const starredSet = useMemo(() => new Set(starredIds), [starredIds]);

  const wrongQuestions = useMemo(() => {
    const byId = new Map(countryQuestions.map((q) => [q.id, q]));
    return countryWrong
      .map((w) => byId.get(w.questionId))
      .filter((q): q is QuestionRow => Boolean(q));
  }, [countryWrong, countryQuestions]);

  const groupedCategories = Array.from(new Set(countryQuestions.map((q) => q.Category)));

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <p className="text-xs font-medium text-[#60A5FA]">
            {country.flag} {country.examTitle}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t.practiceTitle}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t.officialExamSim} · {country.mockPassScore}/{country.mockTotalQuestions}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setAudioDeck('ALL');
            setShowAudioMode((v) => !v);
          }}
          className={`min-h-[42px] px-4 rounded-xl border text-xs font-semibold flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
            showAudioMode
              ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
              : 'bg-[#1E3A8A]/35 border-[#3B82F6]/40 hover:border-[#3B82F6] text-[#BFDBFE]'
          }`}
        >
          <Headphones className="w-4 h-4" />
          {showAudioMode ? 'Hide Audio Mode' : 'Hands-Free Audio Mode'}
        </button>
      </div>

      {/* Inline Hands-Free Audio Podcast Mode */}
      {showAudioMode && (
        <AudioPodcastPlayer
          activeCountry={activeCountry}
          countryQuestions={countryQuestions}
          starredIds={starredIds}
          wrongIds={countryWrong.map((w) => w.questionId)}
          preferredLang={preferredLang}
          initialDeck={audioDeck}
          t={t}
          onChangeLang={onChangeLang}
          onToggleStar={onToggleStar}
        />
      )}

      {/* Primary Mock Test Banner */}
      <section className="glass-card-strong rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
              <Award className="w-4 h-4" />
              <span>{t.officialExamSim}</span>
            </div>
            <h2 className="mt-2 text-xl sm:text-2xl font-bold text-white">
              {country.name} Citizenship Mock Test
            </h2>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-xl">
              Pass rule:{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {country.mockPassScore}/{country.mockTotalQuestions}
              </span>{' '}
              correct · Time limit{' '}
              <span className="font-mono font-semibold text-white tabular-nums">
                {country.mockDurationMinutes} min
              </span>
              . Drawing from{' '}
              <span className="font-mono font-semibold text-[#93C5FD] tabular-nums">
                {countryQuestions.length}
              </span>{' '}
              built-in offline {country.shortName} questions — zero internet required.
            </p>
          </div>
          <button
            type="button"
            onClick={onStartMock}
            className="w-full md:w-auto min-h-[50px] px-7 py-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_30px_-10px_rgba(59,130,246,0.75)] transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" />
            {t.startMockTest}
          </button>
        </div>
      </section>

      {/* Secondary Action Modes: Daily 10 + Starred + Wrong Log */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={onStartDaily10}
          className="glass-card rounded-3xl p-5 text-left hover:border-[#3B82F6]/55 transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA] shrink-0">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">{t.daily10Title}</h3>
              <p className="text-xs text-slate-400 line-clamp-2">{t.daily10Desc}</p>
            </div>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#60A5FA]">{t.startDaily10} →</p>
        </button>

        {/* Starred Questions Card */}
        <div className="glass-card rounded-3xl p-5 border border-amber-400/30 flex flex-col justify-between">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/18 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
              <Star className="w-5 h-5 fill-amber-300" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Starred Questions</h3>
              <p className="text-xs text-amber-200/80 font-mono tabular-nums">
                {starredIds.length} bookmarked ({country.shortName})
              </p>
            </div>
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={starredIds.length === 0}
              onClick={onStartStarredQuiz}
              className="flex-1 min-h-[40px] rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/40 text-xs font-semibold text-amber-100 cursor-pointer"
            >
              Quiz Starred
            </button>
            <button
              type="button"
              disabled={starredIds.length === 0}
              onClick={() => {
                setAudioDeck('STARRED');
                setShowAudioMode(true);
              }}
              aria-label="Listen to starred questions"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/10 disabled:opacity-40 border border-white/10 text-[#93C5FD] cursor-pointer"
            >
              <Headphones className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Wrong Answers Log Card */}
        <div className="glass-card-danger rounded-3xl p-5 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-500/15 border border-red-400/35 flex items-center justify-center text-red-400 shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">{t.wrongLogTitle}</h3>
                <p className="text-xs text-red-200/75 font-mono tabular-nums">
                  {countryWrong.length} saved
                </p>
              </div>
            </div>
            {countryWrong.length > 0 && (
              <button
                type="button"
                onClick={onClearWrongLog}
                aria-label="Clear wrong answers log"
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-xl text-red-300/70 hover:text-red-200 hover:bg-red-500/15 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <div className="mt-4 flex gap-2">
            <button
              type="button"
              disabled={countryWrong.length === 0}
              onClick={onReviewWrong}
              className="flex-1 min-h-[40px] rounded-xl bg-red-500/20 hover:bg-red-500/30 disabled:opacity-40 disabled:cursor-not-allowed border border-red-400/35 text-xs font-semibold text-red-100 transition-colors cursor-pointer"
            >
              {countryWrong.length > 0 ? t.reviewMissed : 'None Logged'}
            </button>
            {countryWrong.length > 0 && (
              <button
                type="button"
                onClick={() => setShowWrongList((v) => !v)}
                aria-label="Toggle wrong questions list"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/10 border border-red-400/25 text-red-200 cursor-pointer"
              >
                {showWrongList ? (
                  <ChevronUp className="w-4 h-4" />
                ) : (
                  <ChevronDown className="w-4 h-4" />
                )}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Expandable Wrong Answers List with Star / Bookmark Button */}
      {showWrongList && wrongQuestions.length > 0 && (
        <section className="glass-card-danger rounded-3xl p-5 space-y-3 animate-fade-in">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-red-100">
              Saved Missed Questions ({wrongQuestions.length})
            </h2>
            <button
              type="button"
              onClick={() => {
                setAudioDeck('WRONG');
                setShowAudioMode(true);
              }}
              className="min-h-[34px] px-3 rounded-lg bg-white/[0.08] hover:bg-white/[0.14] text-xs font-semibold text-slate-100 flex items-center gap-1.5 cursor-pointer"
            >
              <Headphones className="w-3.5 h-3.5 text-[#93C5FD]" />
              Listen
            </button>
          </div>
          <div className="space-y-2.5">
            {wrongQuestions.map((q) => {
              const isStarred = starredSet.has(q.id);
              return (
                <div
                  key={q.id}
                  className="flex items-start justify-between gap-3 rounded-2xl bg-[#0B1020]/70 border border-red-400/20 p-3.5"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-mono text-red-300">
                      {q.id} · {translateCategory(q.Category, t)}
                    </p>
                    <p className="mt-1 text-sm font-medium text-white leading-snug">
                      {q.Question_Text}
                    </p>
                    <p className="mt-1 text-xs text-emerald-400">
                      Answer: {q[`Option_${q.Correct_Answer}` as const]}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onToggleStar(q.id, q.Country)}
                    aria-label={isStarred ? 'Remove bookmark' : 'Star question'}
                    className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border shrink-0 cursor-pointer transition-colors ${
                      isStarred
                        ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                        : 'bg-white/[0.05] border-white/10 text-slate-400 hover:text-amber-300'
                    }`}
                  >
                    <Star className={`w-4 h-4 ${isStarred ? 'fill-amber-300' : ''}`} />
                  </button>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Focused Category Drills */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <h2 className="text-base font-bold text-white">{t.quickTopicDrills}</h2>
        <p className="mt-0.5 text-xs text-slate-400">
          {country.flag} {country.shortName} · {countryQuestions.length}
        </p>

        <div className="mt-4 divide-y divide-white/[0.06]">
          {groupedCategories.map((cat) => {
            const qs = countryQuestions.filter((q) => q.Category === cat);
            return (
              <button
                key={cat}
                type="button"
                onClick={() => onStartCategoryQuiz(cat, qs)}
                className="w-full py-3.5 flex items-center justify-between gap-4 text-left hover:bg-white/[0.02] transition-colors rounded-xl px-2 -mx-2 cursor-pointer"
              >
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-white truncate">
                    {translateCategory(cat, t)}
                  </p>
                  <p className="text-xs text-slate-400 font-mono tabular-nums">
                    {qs.length} {qs.length === 1 ? 'question' : 'questions'}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#60A5FA] whitespace-nowrap shrink-0">
                  Start →
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Recent Test History */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <h2 className="text-base font-bold text-white">{t.recentResults}</h2>
        {countryHistory.length === 0 ? (
          <p className="mt-3 text-xs text-slate-400">
            Complete a mock test or Daily 10 session to track your score history here.
          </p>
        ) : (
          <div className="mt-4 space-y-2.5">
            {countryHistory.slice(0, 6).map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 rounded-2xl bg-[#0B1020]/60 border border-white/[0.07] px-4 py-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {item.passed ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400 shrink-0" />
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{item.label}</p>
                    <p className="text-[11px] text-slate-400 flex items-center gap-1.5">
                      <span>{new Date(item.date).toLocaleDateString()}</span>
                      <span aria-hidden="true">·</span>
                      <Clock className="w-3 h-3" />
                      <span className="font-mono tabular-nums">{item.durationSeconds}s</span>
                    </p>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-mono text-sm font-semibold text-white tabular-nums">
                    {item.score}/{item.total}
                  </p>
                  <p
                    className={`text-[11px] font-medium ${
                      item.passed ? 'text-emerald-400' : 'text-red-400'
                    }`}
                  >
                    {item.passed ? t.passed : t.review}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
