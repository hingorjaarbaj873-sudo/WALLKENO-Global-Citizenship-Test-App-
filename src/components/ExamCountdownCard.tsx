import React, { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, Edit3, Target, Trash2, Zap } from 'lucide-react';
import { CountryCode } from '../types';
import { COUNTRY_META } from '../data/questions';

interface ExamCountdownCardProps {
  activeCountry: CountryCode;
  examDate: string | null;
  masteredCount: number;
  totalQuestions: number;
  readinessScore: number;
  onChangeExamDate: (date: string | null) => void;
  onStartDailyGoal: () => void;
}

function getTodayDateString(): string {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function addDaysToToday(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function computeDaysLeft(targetDate: string): number {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const [y, m, d] = targetDate.split('-').map(Number);
  if (!y || !m || !d) return 0;
  const target = new Date(y, m - 1, d);
  target.setHours(0, 0, 0, 0);
  const diffMs = target.getTime() - today.getTime();
  return Math.ceil(diffMs / (1000 * 60 * 60 * 24));
}

export const ExamCountdownCard: React.FC<ExamCountdownCardProps> = ({
  activeCountry,
  examDate,
  masteredCount,
  totalQuestions,
  readinessScore,
  onChangeExamDate,
  onStartDailyGoal,
}) => {
  const country = COUNTRY_META[activeCountry];
  const [editing, setEditing] = useState(false);
  const todayStr = useMemo(() => getTodayDateString(), []);

  const remainingQuestions = Math.max(0, totalQuestions - masteredCount);
  const masteryPct = totalQuestions > 0 ? Math.round((masteredCount / totalQuestions) * 100) : 0;

  const daysLeft = examDate ? computeDaysLeft(examDate) : null;
  const dailyTarget =
    daysLeft !== null && daysLeft > 0
      ? remainingQuestions === 0
        ? 5
        : Math.max(5, Math.min(totalQuestions, Math.ceil(remainingQuestions / daysLeft)))
      : Math.min(15, Math.max(5, remainingQuestions));

  const formattedExamDate = useMemo(() => {
    if (!examDate) return '';
    const [y, m, d] = examDate.split('-').map(Number);
    if (!y || !m || !d) return examDate;
    return new Date(y, m - 1, d).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  }, [examDate]);

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6 border border-[#3B82F6]/30">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="flex items-start gap-3.5 min-w-0">
          <div className="h-11 w-11 rounded-2xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA] shrink-0">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-[#93C5FD]">
              Exam Countdown · {country.shortName}
            </p>
            {!examDate ? (
              <>
                <h2 className="mt-1 text-lg font-bold text-white">
                  Set Your Citizenship Test Date
                </h2>
                <p className="mt-0.5 text-xs sm:text-sm text-slate-300 leading-relaxed">
                  Get a personalized daily study goal to reach 100% readiness before exam day.
                </p>
              </>
            ) : daysLeft !== null && daysLeft > 0 ? (
              <>
                <h2 className="mt-1 text-lg sm:text-xl font-bold text-white leading-snug">
                  <span className="font-mono text-[#60A5FA] tabular-nums">{daysLeft}</span>{' '}
                  {daysLeft === 1 ? 'day' : 'days'} left{' '}
                  <span className="text-slate-500">•</span> Complete{' '}
                  <span className="font-mono text-emerald-300 tabular-nums">{dailyTarget}</span>{' '}
                  questions/day
                </h2>
                <p className="mt-1 text-xs text-slate-300">
                  Target exam date: <span className="font-semibold text-white">{formattedExamDate}</span> ·{' '}
                  {remainingQuestions === 0
                    ? 'You have mastered all loaded questions — keep sharp with daily review!'
                    : `${remainingQuestions} questions left to hit 100% readiness before exam day.`}
                </p>
              </>
            ) : daysLeft === 0 ? (
              <>
                <h2 className="mt-1 text-lg font-bold text-emerald-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-5 h-5" />
                  Exam Day Is Today!
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Current readiness: {readinessScore}%. Stay calm and do a quick warm-up review.
                </p>
              </>
            ) : (
              <>
                <h2 className="mt-1 text-lg font-bold text-amber-200">
                  Scheduled date passed ({formattedExamDate})
                </h2>
                <p className="mt-0.5 text-xs text-slate-300">
                  Update your upcoming test date to recalculate your daily study plan.
                </p>
              </>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {examDate && !editing && (
            <>
              <button
                type="button"
                onClick={onStartDailyGoal}
                className="min-h-[40px] px-4 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-3.5 h-3.5" />
                Study Now
              </button>
              <button
                type="button"
                onClick={() => setEditing(true)}
                aria-label="Edit exam date"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-slate-200 cursor-pointer"
              >
                <Edit3 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>

      {/* Inline Picker when unset or editing */}
      {(!examDate || editing) && (
        <div className="mt-4 pt-4 border-t border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            {[30, 42, 60, 90].map((d) => (
              <button
                key={d}
                type="button"
                onClick={() => {
                  onChangeExamDate(addDaysToToday(d));
                  setEditing(false);
                }}
                className="min-h-[36px] px-3 rounded-xl bg-[#1E3A8A]/35 hover:bg-[#1E3A8A]/60 border border-[#3B82F6]/35 text-xs font-semibold text-[#BFDBFE] cursor-pointer whitespace-nowrap"
              >
                +{d} days
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="date"
              min={todayStr}
              value={examDate || ''}
              aria-label="Choose your citizenship exam date"
              onChange={(e) => {
                const val = e.target.value;
                if (val) {
                  onChangeExamDate(val);
                  setEditing(false);
                }
              }}
              className="min-h-[40px] rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] px-3 text-xs font-medium text-white outline-none"
            />
            {examDate && (
              <button
                type="button"
                onClick={() => {
                  onChangeExamDate(null);
                  setEditing(false);
                }}
                aria-label="Clear exam date"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-red-200 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Progress Bar toward Exam Readiness */}
      {examDate && !editing && (
        <div className="mt-4 pt-3.5 border-t border-white/[0.07] space-y-1.5">
          <div className="flex items-center justify-between text-[11px] text-slate-400">
            <span className="inline-flex items-center gap-1.5">
              <Target className="w-3.5 h-3.5 text-[#60A5FA]" />
              Mastered {masteredCount}/{totalQuestions} ({masteryPct}%)
            </span>
            <span className="font-mono text-[#93C5FD] tabular-nums">
              Daily goal: {dailyTarget} Qs
            </span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#3B82F6] to-emerald-400 transition-all duration-300"
              style={{ width: `${masteryPct}%` }}
            />
          </div>
        </div>
      )}
    </section>
  );
};
