import React from 'react';
import { Bell, ChevronDown } from 'lucide-react';
import { CountryCode } from '../types';
import { COUNTRY_META } from '../data/questions';
import { ShieldWolfLogo } from './ShieldWolfLogo';

interface HeaderProps {
  activeCountry: CountryCode;
  unreadCount: number;
  onOpenCountryPicker: () => void;
  onOpenNotifications: () => void;
  onLogoClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeCountry,
  unreadCount,
  onOpenCountryPicker,
  onOpenNotifications,
  onLogoClick,
}) => {
  const country = COUNTRY_META[activeCountry];

  return (
    <header className="sticky top-0 z-30 h-14 w-full bg-[#0B1020]/88 backdrop-blur-md border-b border-white/[0.07]">
      <div className="mx-auto flex h-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6">
        {/* Brand mini-logo + wordmark */}
        <button
          type="button"
          onClick={onLogoClick}
          className="flex items-center gap-2 min-h-[40px] cursor-pointer shrink-0"
          aria-label="Go to Home dashboard"
        >
          <ShieldWolfLogo size={28} />
          <span className="text-sm font-bold tracking-[0.12em] text-white whitespace-nowrap shrink-0">
            WALLKENO
          </span>
        </button>

        {/* Active Country Switcher + Notification Bell */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenCountryPicker}
            className="flex items-center gap-1.5 min-h-[38px] px-3 rounded-full bg-[#1E3A8A]/25 border border-[#3B82F6]/35 hover:border-[#3B82F6] text-xs font-semibold text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            aria-label="Switch active country"
          >
            <span role="img" aria-hidden="true" className="text-sm leading-none">
              {country.flag}
            </span>
            <span>{country.shortName}</span>
            <ChevronDown className="w-3.5 h-3.5 text-[#93C5FD]" />
          </button>

          <button
            type="button"
            onClick={onOpenNotifications}
            aria-label={`Open notifications (${unreadCount} unread)`}
            className="relative flex items-center justify-center min-h-[40px] min-w-[40px] rounded-full bg-white/[0.04] border border-white/10 hover:border-[#3B82F6]/45 text-slate-200 hover:text-white transition-colors cursor-pointer shrink-0"
          >
            <Bell className="w-[18px] h-[18px]" />
            {unreadCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#3B82F6] px-1 text-[10px] font-bold text-white tabular-nums shadow-[0_0_10px_rgba(59,130,246,0.7)]">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </header>
  );
};
