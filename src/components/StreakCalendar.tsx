import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Flame } from 'lucide-react';
import { UIStrings } from '../data/uiTranslations';

interface StreakCalendarProps {
  activeDates: string[];
  streakCount: number;
  t?: UIStrings;
}

const WEEKDAYS = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];

function formatDateKey(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, '0');
  const d = String(day).padStart(2, '0');
  return `${year}-${m}-${d}`;
}

export const StreakCalendar: React.FC<StreakCalendarProps> = ({ activeDates, streakCount, t }) => {
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const activeSet = useMemo(() => new Set(activeDates), [activeDates]);

  const { monthLabel, cells, activeInMonth } = useMemo(() => {
    const first = new Date(viewYear, viewMonth, 1);
    const startWeekday = first.getDay();
    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const label = first.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    const list: (number | null)[] = [];
    for (let i = 0; i < startWeekday; i++) list.push(null);
    let count = 0;
    for (let d = 1; d <= daysInMonth; d++) {
      list.push(d);
      if (activeSet.has(formatDateKey(viewYear, viewMonth, d))) count++;
    }
    return { monthLabel: label, cells: list, activeInMonth: count };
  }, [viewYear, viewMonth, activeSet]);

  const todayKey = formatDateKey(today.getFullYear(), today.getMonth(), today.getDate());

  const prevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((y) => y - 1);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const nextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((y) => y + 1);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-white">
            {t?.monthlyStreakCalendar || 'Monthly Streak Calendar'}
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            <span className="font-mono tabular-nums text-slate-200">{activeInMonth}</span>{' '}
            {t?.activeDays || 'active days'} ·{' '}
            <span className="inline-flex items-center gap-1 text-amber-300 font-medium">
              <Flame className="w-3.5 h-3.5" />
              <span className="font-mono tabular-nums">{streakCount}</span>{' '}
              {t?.dayStreak || 'day streak'}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={prevMonth}
            aria-label="Previous month"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={nextMonth}
            aria-label="Next month"
            className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/[0.04] hover:bg-white/10 text-slate-300 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="mt-4 flex items-center justify-between text-xs font-medium text-slate-300 px-1">
        <span>{monthLabel}</span>
        <span className="text-slate-400">Blue days = practiced</span>
      </div>

      <div className="mt-3 grid grid-cols-7 gap-1.5 text-center">
        {WEEKDAYS.map((wd, idx) => (
          <div key={`${wd}-${idx}`} className="py-1 text-[11px] font-medium text-slate-500">
            {wd}
          </div>
        ))}
        {cells.map((day, i) => {
          if (day === null) {
            return <div key={`empty-${i}`} className="h-9" />;
          }
          const key = formatDateKey(viewYear, viewMonth, day);
          const isActive = activeSet.has(key);
          const isToday = key === todayKey;
          return (
            <div
              key={key}
              className={`h-9 flex items-center justify-center rounded-xl text-xs font-mono tabular-nums transition-colors ${
                isActive
                  ? 'bg-[#3B82F6] text-white font-semibold shadow-[0_0_12px_rgba(59,130,246,0.5)]'
                  : isToday
                  ? 'border border-[#3B82F6]/65 text-[#93C5FD] font-semibold bg-[#1E3A8A]/20'
                  : 'text-slate-400 bg-white/[0.025]'
              }`}
              title={isActive ? `${key} — Practiced` : isToday ? `${key} — Today` : key}
            >
              {day}
            </div>
          );
        })}
      </div>
    </section>
  );
};
