import React, { useRef, useState } from 'react';
import {
  Bell,
  Crown,
  Database,
  Download,
  FileSpreadsheet,
  Globe,
  RotateCcw,
  Smartphone,
  Star,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import {
  CountryCode,
  ExplanationLang,
  NotificationPrefs,
  ProStatus,
  QuestionRow,
  RatingRecord,
  ReminderSlot,
  SupportTicket,
  UILanguageCode,
} from '../types';
import {
  COUNTRY_META,
  LANGUAGE_LIST,
  OFFLINE_BANK_COUNTS,
  REMINDER_SLOTS,
} from '../data/questions';
import { UI_LANGUAGE_MAP, UIStrings } from '../data/uiTranslations';
import {
  downloadTextFile,
  generateSampleCsv,
  parseQuestionSheet,
} from '../utils/sheetParser';
import { PermissionStatus } from '../utils/notifications';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { SupportHub } from './SupportHub';

interface ProfileViewProps {
  activeCountry: CountryCode;
  preferredLang: ExplanationLang;
  uiLanguage: UILanguageCode;
  t: UIStrings;
  notificationPrefs: NotificationPrefs;
  permissionStatus: PermissionStatus;
  customQuestionsCount: number;
  rating: RatingRecord | null;
  supportTickets: SupportTicket[];
  proStatus: ProStatus;
  onOpenCountryPicker: () => void;
  onOpenLanguagePicker: () => void;
  onOpenPro: () => void;
  onToggleDemoPro: (enable: boolean) => void;
  onChangeLang: (lang: ExplanationLang) => void;
  onToggleNotifications: (enabled: boolean) => void;
  onChangeReminderSlot: (slot: ReminderSlot) => void;
  onTestNotification: () => void;
  onImportQuestions: (questions: QuestionRow[]) => void;
  onClearCustomQuestions: () => void;
  onSubmitSupportTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt'>) => string;
  onReplayOnboarding: () => void;
  onOpenRateModal: () => void;
  onResetAllProgress: () => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  activeCountry,
  preferredLang,
  uiLanguage,
  t,
  notificationPrefs,
  permissionStatus,
  customQuestionsCount,
  rating,
  supportTickets,
  proStatus,
  onOpenCountryPicker,
  onOpenLanguagePicker,
  onOpenPro,
  onToggleDemoPro,
  onChangeLang,
  onToggleNotifications,
  onChangeReminderSlot,
  onTestNotification,
  onImportQuestions,
  onClearCustomQuestions,
  onSubmitSupportTicket,
  onReplayOnboarding,
  onOpenRateModal,
  onResetAllProgress,
}) => {
  const country = COUNTRY_META[activeCountry];
  const currentUILang = UI_LANGUAGE_MAP[uiLanguage];
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  const [sheetText, setSheetText] = useState('');
  const [importFeedback, setImportFeedback] = useState<{
    kind: 'ok' | 'err';
    message: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleImportText = (raw: string) => {
    const res = parseQuestionSheet(raw);
    if (res.error) {
      setImportFeedback({ kind: 'err', message: res.error });
      return;
    }
    if (res.questions.length === 0) {
      setImportFeedback({ kind: 'err', message: 'No valid rows found to import.' });
      return;
    }
    onImportQuestions(res.questions);
    setSheetText('');
    setImportFeedback({
      kind: 'ok',
      message: `Imported ${res.questions.length} questions${
        res.skipped > 0 ? ` (${res.skipped} skipped)` : ''
      }.`,
    });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      handleImportText(String(reader.result || ''));
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {t.profileTitle}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          {t.globalAppLanguageDesc}
        </p>
      </div>

      {/* WALLKENO Pro Banner + Restore Purchase / Demo Pro Unlock Toggle */}
      <section className="glass-card-strong rounded-3xl p-5 sm:p-6 border border-amber-400/35 bg-gradient-to-br from-[#121A33] via-[#101830] to-[#0B1020] space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="h-11 w-11 rounded-2xl bg-amber-400/18 border border-amber-300/45 flex items-center justify-center text-amber-300 shrink-0">
              <Crown className="w-5 h-5 fill-amber-300/20" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold text-white">
                  {proStatus.isPro ? 'WALLKENO Pro Active' : 'Upgrade to WALLKENO Pro'}
                </h2>
                {proStatus.isPro && (
                  <span className="rounded-full bg-emerald-500/20 border border-emerald-400/45 px-2 py-0.5 text-[10px] font-bold text-emerald-300 uppercase">
                    {proStatus.plan || 'lifetime'}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                {proStatus.isPro
                  ? '100% Ad-Free · Unlimited Voice Interviews · Hands-Free Audio · All 3 Countries.'
                  : 'From $19.99/yr (Save 76%) or $29.99 Lifetime · USA, UK & Canada unlocked.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenPro}
            className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#2563EB] to-[#3B82F6] hover:brightness-110 text-xs font-bold text-white shadow-[0_10px_24px_-10px_rgba(59,130,246,0.8)] cursor-pointer whitespace-nowrap shrink-0"
          >
            {proStatus.isPro ? 'Manage Plan' : 'View Pro Plans'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/[0.08]">
          <div>
            <p className="text-xs font-semibold text-white">
              Restore Purchase / Demo Pro Unlock
            </p>
            <p className="text-[11px] text-slate-400">
              Toggle Pro Mode on or off anytime to preview ad-free mode and unlocked perks.
            </p>
          </div>
          <button
            type="button"
            role="switch"
            aria-checked={proStatus.isPro}
            aria-label="Restore Purchase / Demo Pro Unlock"
            onClick={() => onToggleDemoPro(!proStatus.isPro)}
            className={`relative h-7 w-12 rounded-full transition-colors cursor-pointer shrink-0 ${
              proStatus.isPro ? 'bg-amber-400' : 'bg-white/15'
            }`}
          >
            <span
              className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform ${
                proStatus.isPro ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>
      </section>

      {/* Global 22-Language App UI Switcher */}
      <section className="glass-card-strong rounded-3xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 border border-[#3B82F6]/35">
        <div className="flex items-start gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA] shrink-0">
            <Globe className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">{t.globalAppLanguage}</h2>
            <p className="text-xs text-slate-400 mt-0.5">{t.globalAppLanguageDesc}</p>
            <p className="mt-2 text-xs font-semibold text-[#93C5FD]">
              {currentUILang.nativeName} · {currentUILang.englishName} ({currentUILang.shortLabel})
              {currentUILang.dir === 'rtl' ? ' · RTL' : ''}
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onOpenLanguagePicker}
          className="min-h-[44px] px-5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          {t.selectLanguage}
        </button>
      </section>

      {/* Study Reminders & Notifications Toggle Panel */}
      <section className="glass-card-strong rounded-3xl p-5 sm:p-6 space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA] shrink-0">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">{t.studyReminders}</h2>
              <p className="text-xs text-slate-400">
                Free browser &amp; PWA alerts to keep your daily streak alive.
              </p>
            </div>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={notificationPrefs.enabled}
            aria-label="Enable daily study reminders"
            onClick={() => onToggleNotifications(!notificationPrefs.enabled)}
            className={`relative h-7 w-12 rounded-full transition-colors cursor-pointer shrink-0 ${
              notificationPrefs.enabled ? 'bg-[#3B82F6]' : 'bg-white/15'
            }`}
          >
            <span
              className={`absolute top-1 left-1 h-5 w-5 rounded-full bg-white transition-transform ${
                notificationPrefs.enabled ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Preferred Time Selector */}
        <div>
          <p className="text-xs font-medium text-slate-300 mb-2">{t.preferredTime}</p>
          <div className="grid grid-cols-3 gap-2">
            {(Object.keys(REMINDER_SLOTS) as ReminderSlot[]).map((key) => {
              const slot = REMINDER_SLOTS[key];
              const active = notificationPrefs.reminderSlot === key;
              const slotLabel =
                key === 'morning' ? t.morning : key === 'afternoon' ? t.afternoon : t.evening;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => onChangeReminderSlot(key)}
                  className={`min-h-[56px] rounded-2xl border px-2 py-2.5 text-center transition-all cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A]/35 border-[#3B82F6] text-white'
                      : 'bg-[#0B1020]/60 border-white/10 text-slate-300 hover:border-[#3B82F6]/40'
                  }`}
                >
                  <div className="text-xs font-semibold">{slotLabel}</div>
                  <div className="mt-0.5 text-[11px] font-mono text-[#93C5FD] tabular-nums">
                    {slot.timeLabel}
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <p className="text-xs text-slate-400">
            Browser permission:{' '}
            <span className="font-medium text-slate-200 capitalize">
              {permissionStatus}
            </span>
          </p>
          <button
            type="button"
            onClick={onTestNotification}
            className="min-h-[44px] px-5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            {t.testNotification}
          </button>
        </div>
      </section>

      {/* Country & Explanation Language */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <section className="glass-card rounded-3xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-[#93C5FD]">
              <Globe className="w-4 h-4" />
              <span>Active Citizenship Track</span>
            </div>
            <h2 className="mt-2 text-lg font-bold text-white">
              {country.flag} {country.name}
            </h2>
            <p className="mt-1 text-xs text-slate-400">{country.questionBankLabel}</p>
          </div>
          <button
            type="button"
            onClick={onOpenCountryPicker}
            className="mt-5 min-h-[42px] w-full rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white cursor-pointer"
          >
            {t.switchCountry}
          </button>
        </section>

        <section className="glass-card rounded-3xl p-5 sm:p-6">
          <h2 className="text-base font-bold text-white">{t.explanationLanguage}</h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Used inside Study Cards, Quizzes, and Interview feedback.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {LANGUAGE_LIST.map((l) => {
              const active = preferredLang === l.code;
              return (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => onChangeLang(l.code)}
                  className={`min-h-[38px] px-3 rounded-xl border text-xs font-semibold transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                      : 'bg-[#0B1020]/60 border-white/10 text-slate-300 hover:border-[#3B82F6]/45'
                  }`}
                >
                  {l.native} ({l.code})
                </button>
              );
            })}
          </div>
        </section>
      </div>

      {/* Built-in Offline Question Database */}
      <section className="glass-card-strong rounded-3xl p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA] shrink-0">
            <Database className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">{t.offlineDatabase}</h2>
            <p className="text-xs text-slate-400">
              All {OFFLINE_BANK_COUNTS.total} questions bundled locally · Dec 2026 officeholders verified
            </p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-3.5 text-center">
            <p className="text-[11px] text-slate-400">🇺🇸 USA</p>
            <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
              {OFFLINE_BANK_COUNTS.USA}
            </p>
          </div>
          <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-3.5 text-center">
            <p className="text-[11px] text-slate-400">🇬🇧 UK</p>
            <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
              {OFFLINE_BANK_COUNTS.UK}
            </p>
          </div>
          <div className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-3.5 text-center">
            <p className="text-[11px] text-slate-400">🇨🇦 Canada</p>
            <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
              {OFFLINE_BANK_COUNTS.Canada}
            </p>
          </div>
          <div className="rounded-2xl bg-[#1E3A8A]/25 border border-[#3B82F6]/35 p-3.5 text-center">
            <p className="text-[11px] text-[#93C5FD]">Total Offline</p>
            <p className="mt-1 font-mono text-xl font-semibold text-white tabular-nums">
              {OFFLINE_BANK_COUNTS.total + customQuestionsCount}
            </p>
          </div>
        </div>
      </section>

      {/* Spreadsheet Import Panel (Ready for User's Sheet) */}
      <section className="glass-card rounded-3xl p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA] shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Import Your Question Sheet</h2>
              <p className="text-xs text-slate-400">
                Paste CSV/TSV from Google Sheets or upload a `.csv` / `.json` file ({customQuestionsCount} custom loaded).
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => downloadTextFile('wallkeno-question-template.csv', generateSampleCsv())}
            className="min-h-[40px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#93C5FD] flex items-center justify-center gap-1.5 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" />
            Sample CSV
          </button>
        </div>

        <p className="text-[11px] font-mono text-slate-400 leading-relaxed break-words">
          Columns: Country, Category, Question_Text, Option_A, Option_B, Option_C, Option_D, Correct_Answer, Explanation_EN, Explanation_GU, Explanation_HI, Explanation_ES, Explanation_AR, MemoryTip
        </p>

        <textarea
          value={sheetText}
          onChange={(e) => setSheetText(e.target.value)}
          rows={4}
          placeholder="Paste header row + question rows from Google Sheets or CSV here..."
          className="w-full rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] px-3.5 py-2.5 text-xs font-mono text-white placeholder:text-slate-500 outline-none resize-y"
        />

        {importFeedback && (
          <p
            className={`text-xs font-medium ${
              importFeedback.kind === 'ok' ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {importFeedback.message}
          </p>
        )}

        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => handleImportText(sheetText)}
            className="min-h-[42px] px-5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white cursor-pointer"
          >
            Import Pasted Rows
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.tsv,.json,.txt"
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="min-h-[42px] px-4 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer"
          >
            <Upload className="w-3.5 h-3.5" />
            Upload File
          </button>

          {customQuestionsCount > 0 && (
            <button
              type="button"
              onClick={() => {
                onClearCustomQuestions();
                setImportFeedback({ kind: 'ok', message: 'Removed custom imported questions.' });
              }}
              className="min-h-[42px] px-4 rounded-xl bg-red-500/15 hover:bg-red-500/25 border border-red-400/30 text-xs font-semibold text-red-200 cursor-pointer"
            >
              Clear Custom ({customQuestionsCount})
            </button>
          )}
        </div>
      </section>

      {/* Customer Support Hub, FAQs & Mandatory Government Disclaimer */}
      <SupportHub
        activeCountry={activeCountry}
        t={t}
        tickets={supportTickets}
        onSubmitTicket={onSubmitSupportTicket}
      />

      {/* Install App (PWA) & Actions */}
      <section className="glass-card rounded-3xl p-5 sm:p-6 space-y-3">
        {!isInstalled && (isInstallable || isIOS) && (
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-white/[0.07]">
            <div className="flex items-center gap-3">
              <Smartphone className="w-5 h-5 text-[#60A5FA]" />
              <div>
                <p className="text-sm font-semibold text-white">Install WALLKENO App</p>
                <p className="text-xs text-slate-400">Add to home screen for offline access.</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => {
                if (isInstallable) {
                  void install();
                } else {
                  setShowIOSGuide(true);
                }
              }}
              className="min-h-[40px] px-4 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white cursor-pointer whitespace-nowrap"
            >
              Install
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={onOpenRateModal}
          className="w-full min-h-[48px] px-3 rounded-xl hover:bg-white/[0.04] flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Star className="w-4 h-4 text-amber-400" />
            <span className="text-sm font-medium text-white">{t.rateApp}</span>
          </div>
          <span className="text-xs text-slate-400 font-mono tabular-nums">
            {rating ? `${rating.stars}/5 saved` : 'Leave rating →'}
          </span>
        </button>

        <button
          type="button"
          onClick={onReplayOnboarding}
          className="w-full min-h-[48px] px-3 rounded-xl hover:bg-white/[0.04] flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <RotateCcw className="w-4 h-4 text-[#60A5FA]" />
            <span className="text-sm font-medium text-white">{t.replayOnboarding}</span>
          </div>
          <span className="text-xs text-slate-400">3 slides →</span>
        </button>

        <button
          type="button"
          onClick={() => setConfirmReset(true)}
          className="w-full min-h-[48px] px-3 rounded-xl hover:bg-red-500/10 flex items-center justify-between text-left cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <Trash2 className="w-4 h-4 text-red-400" />
            <span className="text-sm font-medium text-red-300">{t.resetProgress}</span>
          </div>
          <span className="text-xs text-red-400/75">Local data</span>
        </button>
      </section>

      {/* iOS Safari Install Guide Modal */}
      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setShowIOSGuide(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#0F172A] border border-[#3B82F6]/30 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-white">Install on iPhone / iPad</h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                className="min-h-[36px] min-w-[36px] flex items-center justify-center rounded-lg text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="mt-3 text-sm text-slate-300 leading-relaxed">
              1. Tap the <strong>Share</strong> button in Safari.
              <br />
              2. Scroll down and tap <strong>Add to Home Screen</strong>.
            </p>
            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-5 w-full min-h-[42px] rounded-xl bg-[#3B82F6] text-xs font-semibold text-white cursor-pointer"
            >
              Got it
            </button>
          </div>
        </div>
      )}

      {/* Reset Progress Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4 backdrop-blur-sm"
          onClick={() => setConfirmReset(false)}
        >
          <div
            className="w-full max-w-sm rounded-3xl bg-[#0F172A] border border-red-400/35 p-6"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-white">Reset all study progress?</h3>
            <p className="mt-2 text-xs text-slate-300 leading-relaxed">
              This clears your scores, streak calendar, mock history, and wrong-answer logs stored on this device. Custom imported questions are also cleared.
            </p>
            <div className="mt-5 flex gap-3">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 min-h-[42px] rounded-xl bg-white/10 text-xs font-semibold text-white cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmReset(false);
                  onResetAllProgress();
                }}
                className="flex-1 min-h-[42px] rounded-xl bg-red-600 hover:bg-red-500 text-xs font-semibold text-white cursor-pointer"
              >
                Reset Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
