import React from 'react';
import { BookOpen, Home, Mic, Target, User } from 'lucide-react';
import { NavTab } from '../types';
import { UIStrings } from '../data/uiTranslations';

interface BottomNavProps {
  activeTab: NavTab;
  t: UIStrings;
  onChange: (tab: NavTab) => void;
}

export const BottomNav: React.FC<BottomNavProps> = ({ activeTab, t, onChange }) => {
  const tabs: { id: NavTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'learn', label: t.navLearn, icon: BookOpen },
    { id: 'practice', label: t.navPractice, icon: Target },
    { id: 'interview', label: t.navInterview, icon: Mic },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  return (
    <nav
      aria-label="Primary navigation"
      className="fixed bottom-0 left-0 right-0 z-40 bg-[#0B1020]/92 backdrop-blur-xl border-t border-[#3B82F6]/20 pb-safe"
    >
      <div className="mx-auto grid max-w-6xl grid-cols-5 h-16 items-center px-1 sm:px-6">
        {tabs.map(({ id, label, icon: Icon }) => {
          const active = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onChange(id)}
              aria-current={active ? 'page' : undefined}
              className={`relative flex flex-col items-center justify-center h-full min-h-[48px] transition-colors cursor-pointer ${
                active ? 'text-[#60A5FA]' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {active && (
                <span
                  aria-hidden="true"
                  className="absolute top-0 h-[2px] w-8 rounded-full bg-[#3B82F6] shadow-[0_0_10px_rgba(59,130,246,0.9)]"
                />
              )}
              <Icon className="w-[21px] h-[21px]" />
              <span className="mt-1 text-[10px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[72px]">
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
};
