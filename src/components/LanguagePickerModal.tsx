import React, { useMemo, useState } from 'react';
import { Check, Globe, Search, X } from 'lucide-react';
import { UILanguageCode } from '../types';
import { UI_LANGUAGES, UIStrings } from '../data/uiTranslations';

interface LanguagePickerModalProps {
  open: boolean;
  selected: UILanguageCode;
  t: UIStrings;
  onSelect: (code: UILanguageCode) => void;
  onClose: () => void;
}

export const LanguagePickerModal: React.FC<LanguagePickerModalProps> = ({
  open,
  selected,
  t,
  onSelect,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return UI_LANGUAGES;
    return UI_LANGUAGES.filter(
      (l) =>
        l.englishName.toLowerCase().includes(q) ||
        l.nativeName.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q)
    );
  }, [query]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl max-h-[86vh] rounded-t-3xl sm:rounded-3xl bg-[#0F172A] border border-[#3B82F6]/30 shadow-2xl flex flex-col overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label={t.selectLanguage}
      >
        <div className="px-5 pt-4 pb-3 border-b border-white/10">
          <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-white/15 sm:hidden" />
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Globe className="w-5 h-5 text-[#60A5FA]" />
              <div>
                <h2 className="text-base font-bold text-white">{t.selectLanguage}</h2>
                <p className="text-[11px] text-slate-400">22 languages · LTR &amp; RTL ready</p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close language picker"
              className="min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="relative mt-3">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={t.searchLanguage}
              className="w-full min-h-[42px] pl-10 pr-4 rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] text-xs sm:text-sm text-white placeholder:text-slate-500 outline-none"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-5 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
          {filtered.map((lang) => {
            const active = lang.code === selected;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => {
                  onSelect(lang.code);
                  onClose();
                }}
                className={`min-h-[54px] px-4 py-2.5 rounded-2xl border text-left transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  active
                    ? 'bg-[#1E3A8A]/35 border-[#3B82F6] shadow-[0_0_20px_-10px_rgba(59,130,246,0.6)]'
                    : 'bg-[#111827]/75 border-white/10 hover:border-[#3B82F6]/45'
                }`}
              >
                <div className="min-w-0">
                  <div className="text-sm font-semibold text-white truncate">
                    {lang.nativeName}
                  </div>
                  <div className="text-[11px] text-slate-400 truncate">
                    {lang.englishName}
                    {lang.dir === 'rtl' ? ' · RTL' : ''}
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <span className="font-mono text-[10px] text-[#93C5FD]">{lang.shortLabel}</span>
                  {active && <Check className="w-4 h-4 text-[#60A5FA]" />}
                </div>
              </button>
            );
          })}
          {filtered.length === 0 && (
            <p className="col-span-full py-8 text-center text-xs text-slate-400">
              No matching language found.
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
