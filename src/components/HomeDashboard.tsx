import React from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Award,
  CheckCircle2,
  Crown,
  Flame,
  Mic,
  Target,
  Zap,
} from 'lucide-react';
import { CountryCode, CountryProgress, NavTab, QuestionRow } from '../types';
import { COUNTRY_META, OFFLINE_BANK_COUNTS } from '../data/questions';
import { UIStrings } from '../data/uiTranslations';
import { computeReadinessScore } from '../utils/storage';
import { ReadinessRing } from './ReadinessRing';
import { StreakCalendar } from './StreakCalendar';
import { ExamCountdownCard } from './ExamCountdownCard';
import { AdSenseBanner } from './AdSenseBanner';

interface HomeDashboardProps {
  activeCountry: CountryCode;
  progress: CountryProgress;
  countryQuestions: QuestionRow[];
  wrongCount: number;
  streakCount: number;
  activeDates: string[];
  isPro: boolean;
  t: UIStrings;
  onChangeExamDate: (date: string | null) => void;
  onStartDaily10: () => void;
  onReviewWrong: () => void;
  onStartMock: () => void;
  onNavigate: (tab: NavTab) => void;
  onOpenCountryPicker: () => void;
  onOpenPro: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  activeCountry,
  progress,
  countryQuestions,
  wrongCount,
  streakCount,
  activeDates,
  isPro,
  t,
  onChangeExamDate,
  onStartDaily10,
  onReviewWrong,
  onStartMock,
  onNavigate,
  onOpenCountryPicker,
  onOpenPro,
}) => {
  const country = COUNTRY_META[activeCountry];
  const readiness = computeReadinessScore(activeCountry, progress, countryQuestions);
  const accuracy =
    progress.attempts > 0 ? Math.round((progress.correctCount / progress.attempts) * 100) : 0;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Hero Card: Circular Animated Readiness Score Ring */}
      <section className="glass-card-strong rounded-3xl p-6 sm:p-8">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6 md:gap-8">
          <div className="flex-1 text-center md:text-left">
            <button
              type="button"
              onClick={onOpenCountryPicker}
              className="text-xs font-medium text-[#93C5FD] hover:text-white transition-colors cursor-pointer"
            >
              {country.flag} {country.name} · {country.examTitle}
            </button>
            <h1 className="mt-2 text-2xl sm:text-3xl font-bold tracking-tight text-white [text-wrap:balance]">
              {t.readinessTitle}
            </h1>
            <p className="mt-2 text-sm text-slate-300 leading-relaxed max-w-lg mx-auto md:mx-0">
              Calculated from your answer accuracy ({accuracy}%), topic coverage (
              {progress.answeredIds.length}/{countryQuestions.length} loaded), and mastered questions.
              Mock exam rule: {country.mockPassScore}/{country.mockTotalQuestions} to pass.
            </p>

            <div className="mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-center md:justify-start gap-3">
              <button
                type="button"
                onClick={onStartDaily10}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-[0_10px_26px_-10px_rgba(59,130,246,0.75)] transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
              >
                <Zap className="w-4 h-4" />
                {t.startDaily10}
              </button>
              <button
                type="button"
                onClick={onStartMock}
                className="min-h-[46px] px-5 py-2.5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-[#3B82F6]/30 text-sm font-medium text-white flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Target className="w-4 h-4 text-[#60A5FA]" />
                {t.takeMockTest}
              </button>
            </div>
          </div>

          <ReadinessRing score={readiness} size={174} strokeWidth={13} t={t} />
        </div>
      </section>

      {/* Exam Date Countdown & Smart Daily Goal Planner */}
      <ExamCountdownCard
        activeCountry={activeCountry}
        examDate={progress.examDate}
        masteredCount={progress.correctIds.length}
        totalQuestions={countryQuestions.length}
        readinessScore={readiness}
        onChangeExamDate={onChangeExamDate}
        onStartDailyGoal={onStartDaily10}
      />

      {/* 3 Live Stat Counters */}
      <section className="grid grid-cols-3 gap-3 sm:gap-4">
        <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-emerald-400">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span className="text-[11px] sm:text-xs font-medium text-slate-300 truncate">
              {t.correctAnswers}
            </span>
          </div>
          <p className="mt-2.5 font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
            {progress.correctCount}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-[#60A5FA]">
            <Award className="w-4 h-4 shrink-0" />
            <span className="text-[11px] sm:text-xs font-medium text-slate-300 truncate">
              {t.mockTests}
            </span>
          </div>
          <p className="mt-2.5 font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
            {progress.mockTestsCount}
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4 sm:p-5 flex flex-col justify-between">
          <div className="flex items-center gap-1.5 text-amber-400">
            <Flame className="w-4 h-4 shrink-0" />
            <span className="text-[11px] sm:text-xs font-medium text-slate-300 truncate">
              {t.dailyStreak}
            </span>
          </div>
          <p className="mt-2.5 font-mono text-2xl sm:text-3xl font-semibold text-white tabular-nums">
            {streakCount}
          </p>
        </div>
      </section>

      {/* WALLKENO Pro Upgrade / Active Banner */}
      <section>
        <button
          type="button"
          onClick={onOpenPro}
          className={`w-full rounded-3xl p-4 sm:p-5 text-left transition-all cursor-pointer flex items-center justify-between gap-4 border ${
            isPro
              ? 'bg-gradient-to-r from-amber-500/12 via-[#111827] to-[#1E3A8A]/25 border-amber-400/35 hover:border-amber-400/55'
              : 'bg-gradient-to-r from-[#1E3A8A]/40 via-[#111827] to-amber-500/15 border-[#3B82F6]/40 hover:border-amber-400/45 shadow-[0_12px_34px_-16px_rgba(59,130,246,0.55)]'
          }`}
        >
          <div className="flex items-center gap-3.5 min-w-0">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border ${
                isPro
                  ? 'bg-amber-500/20 border-amber-400/45 text-amber-300'
                  : 'bg-gradient-to-br from-amber-400/25 to-[#3B82F6]/30 border-amber-400/40 text-amber-300'
              }`}
            >
              <Crown className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-sm sm:text-base font-bold text-white truncate">
                {isPro ? 'WALLKENO Pro Active' : 'Upgrade to WALLKENO Pro'}
              </p>
              <p className="mt-0.5 text-xs text-slate-300 truncate">
                {isPro
                  ? 'Ad-free across USA, UK & Canada · All Pro tools unlocked'
                  : 'Ad-free · Unlimited AI Voice Interviews & Audio · From $1.67/mo'}
              </p>
            </div>
          </div>
          <span
            className={`shrink-0 inline-flex items-center gap-1 rounded-xl px-3.5 py-2 text-xs font-semibold transition-colors whitespace-nowrap ${
              isPro
                ? 'bg-amber-500/15 text-amber-200 border border-amber-400/35'
                : 'bg-[#3B82F6] hover:bg-[#2563EB] text-white'
            }`}
          >
            {isPro ? 'Manage' : 'Go Pro'}
            <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </button>
      </section>

      {/* Quick Action Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button
          type="button"
          onClick={onStartDaily10}
          className="group glass-card rounded-3xl p-6 text-left hover:border-[#3B82F6]/60 transition-all cursor-pointer flex flex-col justify-between min-h-[156px]"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 text-[#60A5FA]">
              <Zap className="w-5 h-5" />
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-[#60A5FA] group-hover:translate-x-0.5 transition-all" />
          </div>
          <div className="mt-5">
            <h2 className="text-lg font-bold text-white">{t.daily10Title}</h2>
            <p className="mt-1 text-xs sm:text-sm text-slate-300 leading-relaxed">
              {t.daily10Desc}
            </p>
          </div>
        </button>

        <button
          type="button"
          onClick={onReviewWrong}
          className="group glass-card-danger rounded-3xl p-6 text-left hover:border-red-400/55 transition-all cursor-pointer flex flex-col justify-between min-h-[156px]"
        >
          <div className="flex items-start justify-between gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-red-500/15 border border-red-400/35 text-red-400">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <span className="font-mono text-2xl font-semibold text-red-300 tabular-nums">
              {wrongCount}
            </span>
          </div>
          <div className="mt-5">
            <h2 className="text-lg font-bold text-white">{t.wrongLogTitle}</h2>
            <p className="mt-1 text-xs sm:text-sm text-red-100/80 leading-relaxed">
              {wrongCount > 0
                ? `${wrongCount} missed ${wrongCount === 1 ? 'question' : 'questions'} saved for instant revision.`
                : t.wrongLogEmpty}
            </p>
          </div>
        </button>
      </section>

      {/* Bottom Split: Streak Calendar + Quick Study Paths */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-7">
          <StreakCalendar activeDates={activeDates} streakCount={streakCount} t={t} />
        </div>

        <section className="lg:col-span-5 glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-white">{t.continuePreparing}</h2>
            <p className="mt-0.5 text-xs text-slate-400">
              {country.categories.length} modules · EN / GU / HI / ES / AR
            </p>

            <div className="mt-4 space-y-2.5">
              <button
                type="button"
                onClick={() => onNavigate('learn')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] hover:bg-[#1E3A8A]/25 border border-white/10 hover:border-[#3B82F6]/35 transition-colors cursor-pointer text-left"
              >
                <div>
                  <p className="text-sm font-semibold text-white">{t.browseCategories}</p>
                  <p className="text-xs text-slate-400">
                    {country.categories.length} modules with EN / GU / HI / ES / AR
                  </p>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('interview')}
                className="w-full flex items-center justify-between p-3.5 rounded-2xl bg-white/[0.03] hover:bg-[#1E3A8A]/25 border border-white/10 hover:border-[#3B82F6]/35 transition-colors cursor-pointer text-left"
              >
                <div className="flex items-center gap-3">
                  <div className="h-9 w-9 rounded-xl bg-[#1E3A8A]/45 flex items-center justify-center text-[#60A5FA] shrink-0">
                    <Mic className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-white">{t.voiceMockInterview}</p>
                    <p className="text-xs text-slate-400">{country.officerTitle}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-400 shrink-0" />
              </button>
            </div>
          </div>

          <p className="mt-5 text-[11px] text-slate-400 font-mono tabular-nums">
            Offline Bank: USA {OFFLINE_BANK_COUNTS.USA} · UK {OFFLINE_BANK_COUNTS.UK} · Canada {OFFLINE_BANK_COUNTS.Canada} ({OFFLINE_BANK_COUNTS.total} total)
          </p>
        </section>
      </div>

      {/* <!-- Google AdSense Slot: Home Dashboard Banner (automatically hidden when Pro is active) --> */}
      <AdSenseBanner
        isPro={isPro}
        slotId="WALLKENO_HOME_BOTTOM_SLOT"
        placementLabel="Home Feed"
        onUpgradeClick={onOpenPro}
      />
    </div>
  );
};
