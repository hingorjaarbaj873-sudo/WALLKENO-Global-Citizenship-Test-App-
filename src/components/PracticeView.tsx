import React from 'react';
import {
  AlertTriangle,
  Award,
  CheckCircle2,
  Clock,
  Play,
  Trash2,
  XCircle,
  Zap,
} from 'lucide-react';
import { CountryCode, MockTestResult, QuestionRow, WrongAnswerEntry } from '../types';
import { COUNTRY_META } from '../data/questions';

interface PracticeViewProps {
  activeCountry: CountryCode;
  countryQuestions: QuestionRow[];
  wrongEntries: WrongAnswerEntry[];
  mockHistory: MockTestResult[];
  onStartMock: () => void;
  onStartDaily10: () => void;
  onReviewWrong: () => void;
  onClearWrongLog: () => void;
  onStartCategoryQuiz: (category: string, questions: QuestionRow[]) => void;
}

export const PracticeView: React.FC<PracticeViewProps> = ({
  activeCountry,
  countryQuestions,
  wrongEntries,
  mockHistory,
  onStartMock,
  onStartDaily10,
  onReviewWrong,
  onClearWrongLog,
  onStartCategoryQuiz,
}) => {
  const country = COUNTRY_META[activeCountry];
  const countryWrong = wrongEntries.filter((w) => w.country === activeCountry);
  const countryHistory = mockHistory.filter((m) => m.country === activeCountry);

  const groupedCategories = Array.from(new Set(countryQuestions.map((q) => q.Category)));

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <p className="text-xs font-medium text-[#60A5FA]">
          {country.flag} {country.examTitle}
        </p>
        <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Practice &amp; Mock Exams
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Simulate official test rules, target missed answers, or run focused drills.
        </p>
      </div>

      {/* Primary Mock Test Banner */}
      <section className="glass-card-strong rounded-3xl p-6 sm:p-7">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
              <Award className="w-4 h-4" />
              <span>Official Exam Simulation</span>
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
              . Currently loaded bank:{' '}
              <span className="font-mono text-[#93C5FD] tabular-nums">
                {countryQuestions.length}
              </span>{' '}
              {country.shortName} questions (import your full sheet in Profile to expand to 20/24+ unique questions).
            </p>
          </div>
          <button
            type="button"
            onClick={onStartMock}
            className="w-full md:w-auto min-h-[50px] px-7 py-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_30px_-10px_rgba(59,130,246,0.75)] transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap shrink-0"
          >
            <Play className="w-4 h-4" />
            Start Mock Test
          </button>
        </div>
      </section>

      {/* Secondary Action Modes */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={onStartDaily10}
          className="glass-card rounded-3xl p-5 sm:p-6 text-left hover:border-[#3B82F6]/55 transition-all cursor-pointer flex flex-col justify-between"
        >
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA]">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-white">Daily 10 Challenge</h3>
              <p className="text-xs text-slate-400">Priority weak &amp; unanswered questions</p>
            </div>
          </div>
          <p className="mt-4 text-xs font-semibold text-[#60A5FA]">Launch 10-question session →</p>
        </button>

        <div className="glass-card-danger rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-red-500/15 border border-red-400/35 flex items-center justify-center text-red-400">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-bold text-white">Wrong Answers Log</h3>
                <p className="text-xs text-red-200/75">
                  <span className="font-mono tabular-nums">{countryWrong.length}</span> saved for{' '}
                  {country.shortName}
                </p>
              </div>
            </div>
            {countryWrong.length > 0 && (
              <button
                type="button"
                onClick={onClearWrongLog}
                aria-label="Clear wrong answers log"
                className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl text-red-300/70 hover:text-red-200 hover:bg-red-500/15 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
          <button
            type="button"
            disabled={countryWrong.length === 0}
            onClick={onReviewWrong}
            className="mt-4 min-h-[42px] w-full rounded-xl bg-red-500/20 hover:bg-red-500/30 disabled:opacity-40 disabled:cursor-not-allowed border border-red-400/35 text-xs font-semibold text-red-100 transition-colors cursor-pointer"
          >
            {countryWrong.length > 0 ? 'Review Missed Questions' : 'No Missed Questions Yet'}
          </button>
        </div>
      </div>

      {/* Focused Category Drills */}
      <section className="glass-card rounded-3xl p-5 sm:p-6">
        <h2 className="text-base font-bold text-white">Quick Topic Drills</h2>
        <p className="mt-0.5 text-xs text-slate-400">
          Jump straight into loaded {country.shortName} categories.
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
                  <p className="text-sm font-semibold text-white truncate">{cat}</p>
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
        <h2 className="text-base font-bold text-white">Recent Results</h2>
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
                    {item.passed ? 'Passed' : 'Review'}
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
