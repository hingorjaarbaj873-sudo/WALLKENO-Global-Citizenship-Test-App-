import React from 'react';
import { Bell, ChevronDown, Crown, Globe, HelpCircle } from 'lucide-react';
import { CountryCode, UILanguageCode } from '../types';
import { COUNTRY_META } from '../data/questions';
import { UI_LANGUAGE_MAP } from '../data/uiTranslations';
import { ShieldWolfLogo } from './ShieldWolfLogo';

interface HeaderProps {
  activeCountry: CountryCode;
  uiLanguage: UILanguageCode;
  isPro: boolean;
  unreadCount: number;
  onOpenCountryPicker: () => void;
  onOpenLanguagePicker: () => void;
  onOpenPro: () => void;
  onOpenSupport: () => void;
  onOpenNotifications: () => void;
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeCountry,
  uiLanguage,
  isPro,
  unreadCount,
  onOpenCountryPicker,
  onOpenLanguagePicker,
  onOpenPro,
  onOpenSupport,
  onOpenNotifications,
  onLogoClick,
}) => {
  const country = COUNTRY_META[activeCountry];
  const lang = UI_LANGUAGE_MAP[uiLanguage];

  return (
    <header className="sticky top-0 z-30 h-14 w-full bg-[#0B1020]/88 backdrop-blur-md border-b border-white/[0.07]">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-2 px-3 sm:px-6">
        {/* Brand mini-logo + wordmark */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2 min-h-[40px] cursor-pointer shrink-0"
          aria-label="Go to Home dashboard"
        >
          <ShieldWolfLogo size={26} />
          <span className="text-xs sm:text-sm font-bold tracking-[0.12em] text-white whitespace-nowrap shrink-0">
            WALLKENO
          </span>
        </button>

        {/* Controls: Global 22-Language Switcher + Active Country + Notification Bell */}
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenLanguagePicker}
            className="flex items-center gap-1 min-h-[38px] px-2.5 rounded-full bg-white/[0.04] border border-white/10 hover:border-[#3B82F6]/45 text-[11px] font-semibold text-slate-200 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label={`Switch app language (${lang.englishName})`}
          >
            <Globe className="w-3.5 h-3.5 text-[#60A5FA]" />
            <span>{lang.shortLabel}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCountryPicker}
            className="flex items-center gap-1 min-h-[38px] px-2.5 sm:px-3 rounded-full bg-[#1E3A8A]/25 border border-[#3B82F6]/35 hover:border-[#3B82F6] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Switch active country"
          >
            <span role="img" aria-hidden="true" className="text-sm leading-none">
              {country.flag}
            </span>
            <span className="hidden xs:inline sm:inline">{country.shortName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#93C5FD]" />
          </button>

          <button
            type="button"
            onClick={onOpenPro}
            aria-label={isPro ? 'WALLKENO Pro active' : 'Upgrade to WALLKENO Pro'}
            className={`flex items-center justify-center gap-1 min-h-[38px] min-w-[38px] sm:px-2.5 rounded-full border text-[11px] font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
              isPro
                ? 'bg-amber-400/20 border-amber-300/60 text-amber-200 shadow-[0_0_14px_-4px_rgba(251,191,36,0.65)]'
                : 'bg-amber-500/12 border-amber-400/40 hover:border-amber-300 text-amber-300 hover:text-amber-200'
            }`}
          >
            <Crown className={`w-4 h-4 ${isPro ? 'fill-amber-300/40' : ''}`} />
            <span className="hidden lg:inline">{isPro ? 'PRO' : 'Pro'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenSupport}
            aria-label="Open Help & Support Center"
            className="flex items-center justify-center gap-1 min-h-[38px] min-w-[38px] sm:px-3 rounded-full bg-[#1E3A8A]/25 border border-[#3B82F6]/35 hover:border-[#3B82F6] text-xs font-semibold text-[#BFDBFE] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <HelpCircle className="w-[17px] h-[17px]" />
            <span className="hidden md:inline">Help &amp; Support</span>
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Open notifications (${unreadCount} unread)`}
            className="relative flex items-center justify-center min-h-[38px] min-w-[38px] sm:min-h-[40px] sm:min-w-[40px] rounded-full bg-white/[0.04] border border-white/10 hover:border-[#3B82F6]/45 text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <Bell className="w-[17px] h-[17px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-[17px] min-w-[17px] items-center justify-center rounded-full bg-[#3B82F6] px-1 text-[10px] font-bold text-white tabular-nums shadow-[0_0_10px_rgba(59,130,246,0.7)]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
