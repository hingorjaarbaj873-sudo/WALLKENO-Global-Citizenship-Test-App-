import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileText,
  HelpCircle,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { CountryCode, SupportIssueType, SupportTicket } from '../types';
import { UIStrings } from '../data/uiTranslations';

const DISCLAIMER_TEXT =
  'WALLKENO is an independent educational study tool and is NOT affiliated with, endorsed by, or connected to USCIS (U.S. Government), GOV.UK (UK Home Office), or IRCC (Government of Canada).';

const FAQS = [
  {
    q: 'What are the official USA (USCIS) citizenship test rules?',
    a: 'Under the updated USCIS 128-question civics format, applicants are asked up to 20 questions during the naturalization interview and must answer at least 15 correctly (75%) to pass. Applicants aged 65+ with 20+ years as lawful permanent residents qualify for the simplified 20-question designated list.',
  },
  {
    q: 'What are the official England / UK (Life in the UK) test rules?',
    a: 'The Life in the UK test consists of 24 multiple-choice questions completed in 45 minutes. You need at least 18 correct answers (75%) to pass. WALLKENO includes 250 built-in offline UK questions matching the exam style.',
  },
  {
    q: 'What are the official Canada (Discover Canada) test rules?',
    a: 'The Canadian citizenship test has 20 multiple-choice or true/false questions with a 30-minute time limit. You must score at least 15 out of 20 (75%) to pass. WALLKENO bundles 250 offline Discover Canada practice questions.',
  },
  {
    q: 'Does WALLKENO work offline without internet?',
    a: 'Yes. All 628 questions (128 USA, 250 UK, and 250 Canada), multi-language explanations, Memory Tips, and your saved progress are stored locally on your device via the PWA cache and localStorage.',
  },
  {
    q: 'How are the Readiness Score and Wrong Answers Log calculated?',
    a: 'Your Readiness Score combines answer accuracy (45%), question coverage (30%), and mastered items (25%) for your selected country. Any question answered incorrectly is automatically logged in Wrong Answers Log until you answer it correctly.',
  },
  {
    q: 'Can I import my own Google Sheets or CSV question list?',
    a: 'Yes. Open Profile → Import Your Question Sheet, paste CSV/TSV rows or upload a file matching the 14-column template, and your custom questions merge directly into quizzes and categories offline.',
  },
  {
    q: 'Are official sources linked to governments?',
    a: 'No. WALLKENO is an independent study aid. Always verify final exam eligibility, dates, and filing rules directly with official government portals: uscis.gov, gov.uk/life-in-the-uk-test, and canada.ca (IRCC).',
  },
];

interface SupportHubProps {
  activeCountry: CountryCode;
  t: UIStrings;
  tickets: SupportTicket[];
  onSubmitTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt'>) => string;
}

export const SupportHub: React.FC<SupportHubProps> = ({
  activeCountry,
  t,
  tickets,
  onSubmitTicket,
}) => {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [issueType, setIssueType] = useState<SupportIssueType>('question');
  const [questionId, setQuestionId] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmedId, setConfirmedId] = useState<string | null>(null);
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim().length < 8) {
      setError('Please describe your issue or feedback (at least 8 characters).');
      return;
    }
    setError(null);
    const id = onSubmitTicket({
      issueType,
      questionId: questionId.trim() || undefined,
      email: email.trim() || undefined,
      message: message.trim(),
      country: activeCountry,
    });
    setConfirmedId(id);
    setQuestionId('');
    setMessage('');
  };

  return (
    <section className="glass-card rounded-3xl p-5 sm:p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA] shrink-0">
          <HelpCircle className="w-5 h-5" />
        </div>
        <div>
          <h2 className="text-base font-bold text-white">{t.helpAndSupport}</h2>
          <p className="text-xs text-slate-400">
            USA USCIS · UK Life in the UK · Canada Discover Canada
          </p>
        </div>
      </div>

      {/* Interactive FAQ Accordion */}
      <div className="space-y-2.5">
        <h3 className="text-xs font-semibold text-[#93C5FD]">{t.faqTitle}</h3>
        <div className="divide-y divide-white/[0.06] rounded-2xl bg-[#0B1020]/65 border border-white/10 overflow-hidden">
          {FAQS.map((item, idx) => {
            const expanded = openFaq === idx;
            return (
              <div key={item.q}>
                <button
                  type="button"
                  onClick={() => setOpenFaq(expanded ? null : idx)}
                  aria-expanded={expanded}
                  className="w-full min-h-[48px] px-4 py-3 flex items-center justify-between gap-3 text-left hover:bg-white/[0.03] transition-colors cursor-pointer"
                >
                  <span className="text-xs sm:text-sm font-medium text-white leading-snug">
                    {item.q}
                  </span>
                  {expanded ? (
                    <ChevronUp className="w-4 h-4 text-[#60A5FA] shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-slate-400 shrink-0" />
                  )}
                </button>
                {expanded && (
                  <p className="px-4 pb-4 text-xs text-slate-300 leading-relaxed">
                    {item.a}
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Contact Support / Report Question Issue Form */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center gap-2">
          <MessageSquare className="w-4 h-4 text-[#60A5FA]" />
          <h3 className="text-xs font-semibold text-[#93C5FD]">
            {t.contactSupport} / Report Question Issue
          </h3>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3 rounded-2xl bg-[#0B1020]/65 border border-white/10 p-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block">
              <span className="text-[11px] font-medium text-slate-400">Issue Type</span>
              <select
                value={issueType}
                onChange={(e) => setIssueType(e.target.value as SupportIssueType)}
                className="mt-1 w-full min-h-[42px] rounded-xl bg-[#111827] border border-white/15 focus:border-[#3B82F6] px-3 text-xs text-white outline-none"
              >
                <option value="question">Report Question Issue</option>
                <option value="translation">Translation Feedback</option>
                <option value="bug">Technical Bug</option>
                <option value="feature">Feature Request</option>
                <option value="general">General Question</option>
              </select>
            </label>

            <label className="block">
              <span className="text-[11px] font-medium text-slate-400">Question ID (Optional)</span>
              <input
                type="text"
                value={questionId}
                onChange={(e) => setQuestionId(e.target.value)}
                placeholder="e.g. Q389"
                className="mt-1 w-full min-h-[42px] rounded-xl bg-[#111827] border border-white/15 focus:border-[#3B82F6] px-3 text-xs text-white placeholder:text-slate-500 outline-none"
              />
            </label>
          </div>

          <label className="block">
            <span className="text-[11px] font-medium text-slate-400">Reply Email (Optional)</span>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="mt-1 w-full min-h-[42px] rounded-xl bg-[#111827] border border-white/15 focus:border-[#3B82F6] px-3 text-xs text-white placeholder:text-slate-500 outline-none"
            />
          </label>

          <label className="block">
            <span className="text-[11px] font-medium text-slate-400">Message</span>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              rows={3}
              placeholder="Describe the question correction, translation suggestion, or issue..."
              className="mt-1 w-full rounded-xl bg-[#111827] border border-white/15 focus:border-[#3B82F6] px-3 py-2.5 text-xs text-white placeholder:text-slate-500 outline-none resize-y"
            />
          </label>

          {error && <p className="text-xs text-red-400">{error}</p>}

          {confirmedId && (
            <div className="flex items-start gap-2 rounded-xl bg-emerald-500/12 border border-emerald-400/35 p-3 text-xs text-emerald-200 animate-fade-in">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">Support report logged ({confirmedId})</p>
                <p className="text-emerald-200/80 mt-0.5">
                  Saved locally for review. Thank you for helping keep WALLKENO accurate.
                </p>
              </div>
            </div>
          )}

          <button
            type="submit"
            className="w-full sm:w-auto min-h-[44px] px-6 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white transition-colors cursor-pointer"
          >
            Submit Support Request
          </button>

          {tickets.length > 0 && (
            <p className="text-[11px] text-slate-500 font-mono tabular-nums">
              {tickets.length} saved {tickets.length === 1 ? 'report' : 'reports'} in local history
            </p>
          )}
        </form>
      </div>

      {/* Mandatory Government Non-Affiliation Disclaimer */}
      <div className="rounded-2xl bg-[#1E3A8A]/18 border border-[#3B82F6]/30 p-4 space-y-3">
        <div className="flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-xs font-bold text-white">Government Non-Affiliation Disclaimer</h3>
            <p className="mt-1 text-xs text-slate-200 leading-relaxed">
              {DISCLAIMER_TEXT}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-1">
          <button
            type="button"
            onClick={() => setLegalModal('privacy')}
            className="min-h-[38px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#93C5FD] flex items-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            {t.privacyPolicy}
          </button>
          <button
            type="button"
            onClick={() => setLegalModal('terms')}
            className="min-h-[38px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-[#93C5FD] flex items-center gap-1.5 cursor-pointer"
          >
            <FileText className="w-3.5 h-3.5" />
            {t.termsOfUse}
          </button>
        </div>
      </div>

      {/* Privacy Policy & Terms Modals */}
      {legalModal && (
        <div
          className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 animate-fade-in"
          onClick={() => setLegalModal(null)}
        >
          <div
            className="w-full max-w-lg max-h-[85vh] rounded-t-3xl sm:rounded-3xl bg-[#0F172A] border border-[#3B82F6]/35 flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-label={legalModal === 'privacy' ? t.privacyPolicy : t.termsOfUse}
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/10">
              <h3 className="text-base font-bold text-white">
                {legalModal === 'privacy' ? t.privacyPolicy : t.termsOfUse}
              </h3>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                aria-label="Close legal modal"
                className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-5 py-4 space-y-4 text-xs sm:text-sm text-slate-300 leading-relaxed">
              <div className="rounded-2xl bg-[#1E3A8A]/25 border border-[#3B82F6]/35 p-3.5 text-slate-100 font-medium">
                {DISCLAIMER_TEXT}
              </div>

              {legalModal === 'privacy' ? (
                <>
                  <p>
                    <strong className="text-white">1. Local-First Data Storage:</strong> All study progress, mock exam scores, streak calendars, Wrong Answers Logs, language preferences, custom imported spreadsheets, and submitted support drafts are stored locally on your device in browser localStorage.
                  </p>
                  <p>
                    <strong className="text-white">2. Microphone &amp; Voice Features:</strong> Microphone access is used solely on-device via your browser’s Web Speech API when you voluntarily tap “Speak Answer” inside the Voice Mock Interview screen. WALLKENO does not upload or store audio recordings on external servers.
                  </p>
                  <p>
                    <strong className="text-white">3. Notifications:</strong> Daily study reminders use the free browser Notification API and local Service Worker only after you explicitly grant permission.
                  </p>
                  <p>
                    <strong className="text-white">4. Official References:</strong> Official citizenship guides and application portals are maintained independently by USCIS (uscis.gov), GOV.UK (gov.uk/life-in-the-uk-test), and IRCC (canada.ca).
                  </p>
                </>
              ) : (
                <>
                  <p>
                    <strong className="text-white">1. Educational Use Only:</strong> WALLKENO provides independent citizenship test practice material for the United States, England / UK, and Canada. It does not provide legal immigration advice or guarantee exam passage.
                  </p>
                  <p>
                    <strong className="text-white">2. Content &amp; Officeholder Updates:</strong> While current officeholders and sample questions are verified as of December 2026, laws and elected officials can change. Always verify final answers against official government study booklets prior to your exam date.
                  </p>
                  <p>
                    <strong className="text-white">3. User-Imported Question Sheets:</strong> Users importing custom CSV, TSV, or JSON question sheets are solely responsible for ensuring they have rights to use that material.
                  </p>
                  <p>
                    <strong className="text-white">4. Availability:</strong> Built-in offline questions are cached locally for uninterrupted study, and you can reset your local data anytime from Profile.
                  </p>
                </>
              )}

              <p className="text-[11px] text-slate-500">
                Effective Date: December 22, 2026 · WALLKENO: Global Citizenship Test App
              </p>
            </div>

            <div className="px-5 py-3.5 border-t border-white/10">
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="w-full min-h-[44px] rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
