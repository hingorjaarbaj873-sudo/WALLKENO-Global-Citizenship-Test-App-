import React from 'react';
import { HelpCircle, X } from 'lucide-react';
import { CountryCode, SupportTicket } from '../types';
import { UIStrings } from '../data/uiTranslations';
import { SupportHub } from './SupportHub';

interface SupportCenterModalProps {
  open: boolean;
  activeCountry: CountryCode;
  t: UIStrings;
  tickets: SupportTicket[];
  onSubmitTicket: (ticket: Omit<SupportTicket, 'id' | 'createdAt'>) => string;
  onClose: () => void;
}

export const SupportCenterModal: React.FC<SupportCenterModalProps> = ({
  open,
  activeCountry,
  t,
  tickets,
  onSubmitTicket,
  onClose,
}) => {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] rounded-t-3xl sm:rounded-3xl bg-[#0B1020] border border-[#3B82F6]/35 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={`${t.helpAndSupport} Center`}
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-white/10 bg-[#0F172A]/90 shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="h-9 w-9 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA]">
              <HelpCircle className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm sm:text-base font-bold text-white">
                {t.helpAndSupport} Center
              </h2>
              <p className="text-[11px] text-slate-400">
                WALLKENO Guide · Test Rules · FAQs · Support
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Help & Support Center"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.05] hover:bg-white/10 text-slate-300 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 sm:p-5">
          <SupportHub
            activeCountry={activeCountry}
            t={t}
            tickets={tickets}
            onSubmitTicket={onSubmitTicket}
          />
        </div>
      </div>
    </div>
  );
};
