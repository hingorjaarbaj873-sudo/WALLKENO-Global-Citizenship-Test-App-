import React from 'react';
import { Check, X, ArrowRight } from 'lucide-react';
import { CountryCode } from '../types';
import { COUNTRY_LIST, OFFLINE_BANK_COUNTS } from '../data/questions';
import { ShieldWolfLogo } from './ShieldWolfLogo';

interface CountrySelectorProps {
  selectedCountry: CountryCode;
  mode: 'fullscreen' | 'modal';
  onSelect: (country: CountryCode) => void;
  onClose?: () => void;
}

export const CountrySelector: React.FC<CountrySelectorProps> = ({
  selectedCountry,
  mode,
  onSelect,
  onClose,
}) => {
  const [draft, setDraft] = React.useState<CountryCode>(selectedCountry);

  const handleConfirm = (code: CountryCode) => {
    setDraft(code);
    onSelect(code);
  };

  if (mode === 'modal') {
    return (
      <div
        className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/65 backdrop-blur-sm p-0 sm:p-4 animate-fade-in"
        onClick={onClose}
      >
        <div
          className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#0F172A] border border-[#3B82F6]/30 shadow-2xl p-6 pb-8 sm:pb-6"
          onClick={(e) => e.stopPropagation()}
        >
          <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-white/15 sm:hidden" />
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-lg font-bold text-white">Select Target Country</h2>
              <p className="mt-0.5 text-xs text-slate-400">
                All stats, categories, and quizzes filter instantly.
              </p>
            </div>
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                aria-label="Close country selector"
                className="min-h-[44px] min-w-[44px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          <div className="mt-5 space-y-3">
            {COUNTRY_LIST.map((country) => {
              const active = country.code === selectedCountry;
              return (
                <button
                  key={country.code}
                  type="button"
                  onClick={() => handleConfirm(country.code)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 cursor-pointer ${
                    active
                      ? 'bg-[#1E3A8A]/30 border-[#3B82F6] shadow-[0_0_24px_-8px_rgba(59,130,246,0.5)]'
                      : 'bg-[#111827]/80 border-white/10 hover:border-[#3B82F6]/40'
                  }`}
                >
                  <div className="flex items-center gap-3.5 min-w-0">
                    <span className="text-2xl shrink-0" role="img" aria-label={country.name}>
                      {country.flag}
                    </span>
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {country.name}
                      </div>
                      <div className="mt-0.5 text-xs text-slate-300 truncate">
                        {country.questionBankLabel}
                      </div>
                    </div>
                  </div>
                  <div
                    className={`h-6 w-6 rounded-full flex items-center justify-center shrink-0 border ${
                      active
                        ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                        : 'border-white/20 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#0B1020] text-[#F1F5F9] flex flex-col px-5 py-8">
      <div className="max-w-4xl w-full mx-auto flex-1 flex flex-col justify-center">
        <div className="flex items-center gap-3 mb-8">
          <ShieldWolfLogo size={36} />
          <span className="text-base font-bold tracking-[0.12em] text-white">WALLKENO</span>
        </div>

        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance]">
          Choose your citizenship exam
        </h1>
        <p className="mt-3 text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
          All <span className="font-mono font-semibold text-white tabular-nums">{OFFLINE_BANK_COUNTS.total}</span> questions are built in for 100% offline study ({OFFLINE_BANK_COUNTS.USA} USA · {OFFLINE_BANK_COUNTS.UK} UK · {OFFLINE_BANK_COUNTS.Canada} Canada). Switch countries anytime from the top header.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-4">
          {COUNTRY_LIST.map((country) => {
            const active = draft === country.code;
            const bankCount = OFFLINE_BANK_COUNTS[country.code];
            return (
              <button
                key={country.code}
                type="button"
                onClick={() => setDraft(country.code)}
                className={`text-left p-5 rounded-2xl border transition-all flex flex-col justify-between min-h-[196px] cursor-pointer ${
                  active
                    ? 'glass-card-strong border-[#3B82F6] shadow-[0_0_32px_-12px_rgba(59,130,246,0.65)]'
                    : 'glass-card hover:border-[#3B82F6]/45'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <span className="text-3xl" role="img" aria-label={country.name}>
                    {country.flag}
                  </span>
                  <div
                    className={`h-6 w-6 rounded-full flex items-center justify-center border ${
                      active
                        ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                        : 'border-white/20 text-transparent'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                  </div>
                </div>

                <div className="mt-5">
                  <h2 className="text-lg font-bold text-white">{country.name}</h2>
                  <p className="mt-1 text-xs font-medium text-[#93C5FD]">
                    {country.examTitle}
                  </p>
                  <p className="mt-2 text-xs text-slate-300 leading-relaxed">
                    <span className="font-mono tabular-nums text-white font-semibold">{bankCount}</span> offline questions · Mock{' '}
                    <span className="font-mono tabular-nums text-white">{country.mockPassScore}/{country.mockTotalQuestions}</span> · {country.mockDurationMinutes} min
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        <div className="mt-8 flex justify-end">
          <button
            type="button"
            onClick={() => onSelect(draft)}
            className="w-full sm:w-auto min-h-[50px] px-8 py-3.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_32px_-10px_rgba(59,130,246,0.68)] transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
          >
            Continue to Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
