import React, { useState } from 'react';
import {
  Check,
  CheckCircle2,
  Crown,
  Globe,
  Headphones,
  Mic,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { ProPlanId, ProStatus } from '../types';

interface PlanOption {
  id: ProPlanId;
  title: string;
  price: string;
  period: string;
  sublabel: string;
  badge?: string;
  featured?: boolean;
}

const PLANS: PlanOption[] = [
  {
    id: 'monthly',
    title: 'Monthly Pass',
    price: '$6.99',
    period: '/ month',
    sublabel: 'Flexible prep · All 3 countries unlocked',
  },
  {
    id: 'annual',
    title: 'Annual Pass',
    price: '$19.99',
    period: '/ year',
    sublabel: 'Only $1.67/mo · Best value for full exam prep',
    badge: 'Most Popular · Save 76%',
    featured: true,
  },
  {
    id: 'lifetime',
    title: 'Lifetime Access',
    price: '$29.99',
    period: 'once',
    sublabel: 'All 3 Countries · One-Time Payment forever',
    badge: 'One-Time',
  },
];

const PRO_PERKS = [
  { icon: ShieldCheck, text: '100% Ad-Free Experience across every screen' },
  { icon: Mic, text: 'Unlimited AI Voice Mock Interviews & Dictation' },
  { icon: Headphones, text: 'Hands-Free Audio Podcast Mode (EN + Native)' },
  { icon: Globe, text: 'All 3 Countries (USA, UK & Canada) Unlocked' },
];

interface ProUpgradeModalProps {
  open: boolean;
  proStatus: ProStatus;
  onUnlockPro: (plan: ProPlanId) => void;
  onRestoreDemoPro: () => void;
  onRevertFree: () => void;
  onClose: () => void;
}

export const ProUpgradeModal: React.FC<ProUpgradeModalProps> = ({
  open,
  proStatus,
  onUnlockPro,
  onRestoreDemoPro,
  onRevertFree,
  onClose,
}) => {
  const [selectedPlan, setSelectedPlan] = useState<ProPlanId>(
    proStatus.plan || 'annual'
  );

  if (!open) return null;

  const activePlanMeta = PLANS.find((p) => p.id === selectedPlan) || PLANS[1];

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/78 backdrop-blur-md p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[92vh] rounded-t-3xl sm:rounded-3xl bg-gradient-to-b from-[#0E1730] via-[#0B1124] to-[#080D1B] border border-[#3B82F6]/45 shadow-[0_24px_80px_-16px_rgba(30,58,138,0.85)] flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Upgrade to WALLKENO Pro"
      >
        {/* Top Modal Header */}
        <div className="relative px-5 sm:px-6 pt-5 pb-4 border-b border-white/10 shrink-0">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-white/15 sm:hidden" />
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-11 w-11 rounded-2xl bg-gradient-to-br from-amber-400/25 via-[#1E3A8A]/60 to-[#3B82F6]/40 border border-amber-300/45 flex items-center justify-center text-amber-300 shadow-[0_0_24px_-6px_rgba(251,191,36,0.55)] shrink-0">
                <Crown className="w-5 h-5 fill-amber-300/20" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg sm:text-xl font-bold tracking-tight text-white">
                    WALLKENO Pro
                  </h2>
                  {proStatus.isPro && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 border border-emerald-400/45 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                      <CheckCircle2 className="w-3 h-3" />
                      ACTIVE
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-300">
                  Unlock all 3 countries together — USA, England / UK &amp; Canada
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close Pro Upgrade modal"
              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.05] hover:bg-white/10 text-slate-400 hover:text-white cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-5 sm:px-6 py-5 space-y-5">
          {/* Pro Perks */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {PRO_PERKS.map(({ icon: Icon, text }) => (
              <div
                key={text}
                className="flex items-center gap-2.5 rounded-2xl bg-[#1E3A8A]/20 border border-[#3B82F6]/25 px-3.5 py-2.5"
              >
                <Icon className="w-4 h-4 text-amber-300 shrink-0" />
                <span className="text-xs font-medium text-slate-100 leading-snug">{text}</span>
              </div>
            ))}
          </div>

          {/* 3 Competitive Pricing Tiers */}
          <div className="space-y-3">
            {PLANS.map((plan) => {
              const selected = selectedPlan === plan.id;
              return (
                <button
                  key={plan.id}
                  type="button"
                  onClick={() => setSelectedPlan(plan.id)}
                  className={`relative w-full rounded-2xl p-4 text-left border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    selected
                      ? plan.featured
                        ? 'bg-gradient-to-r from-[#1E3A8A]/55 via-[#172C66]/55 to-[#1E3A8A]/35 border-[#60A5FA] shadow-[0_0_28px_-10px_rgba(59,130,246,0.75)]'
                        : 'bg-[#1E3A8A]/35 border-[#60A5FA]'
                      : 'bg-[#0B1020]/70 border-white/10 hover:border-[#3B82F6]/45'
                  }`}
                >
                  <div className="flex items-start gap-3 min-w-0">
                    <span
                      className={`mt-0.5 h-5 w-5 rounded-full border flex items-center justify-center shrink-0 transition-colors ${
                        selected
                          ? 'bg-[#3B82F6] border-[#93C5FD] text-white'
                          : 'border-white/25 bg-transparent'
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 stroke-[3]" />}
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm sm:text-base font-bold text-white">
                          {plan.title}
                        </span>
                        {plan.badge && (
                          <span
                            className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold tracking-wide ${
                              plan.featured
                                ? 'bg-amber-400/20 border border-amber-300/50 text-amber-200'
                                : 'bg-[#3B82F6]/20 border border-[#60A5FA]/40 text-[#BFDBFE]'
                            }`}
                          >
                            {plan.badge}
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-300">{plan.sublabel}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono text-lg sm:text-xl font-bold text-white tabular-nums">
                      {plan.price}
                    </p>
                    <p className="text-[11px] text-slate-400">{plan.period}</p>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Primary Action */}
          <div className="space-y-3 pt-1">
            <button
              type="button"
              onClick={() => onUnlockPro(selectedPlan)}
              className="w-full min-h-[52px] rounded-2xl bg-gradient-to-r from-[#2563EB] via-[#3B82F6] to-[#2563EB] hover:brightness-110 text-white text-sm font-bold flex items-center justify-center gap-2 shadow-[0_14px_34px_-10px_rgba(59,130,246,0.85)] transition-all active:scale-[0.99] cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-200" />
              {proStatus.isPro && proStatus.plan === selectedPlan
                ? `Active Plan: ${activePlanMeta.title}`
                : `Continue with ${activePlanMeta.title} · ${activePlanMeta.price}`}
            </button>

            <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
              <button
                type="button"
                onClick={onRestoreDemoPro}
                className="text-[#93C5FD] hover:text-white font-semibold underline-offset-2 hover:underline cursor-pointer"
              >
                Restore Purchase / Demo Pro Unlock
              </button>

              {proStatus.isPro && (
                <button
                  type="button"
                  onClick={onRevertFree}
                  className="text-slate-400 hover:text-red-300 font-medium cursor-pointer"
                >
                  Switch back to Free (with ads)
                </button>
              )}
            </div>

            <p className="text-[11px] text-slate-500 text-center leading-relaxed">
              Positioned below market averages while bundling USA, UK &amp; Canada together. Cancel anytime. Demo unlock saves locally on this device for owner testing.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
