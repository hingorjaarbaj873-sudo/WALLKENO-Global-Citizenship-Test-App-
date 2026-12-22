import React, { useEffect } from 'react';
import { ShieldWolfLogo } from './ShieldWolfLogo';

interface SplashScreenProps {
  onComplete: () => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({ onComplete }) => {
  useEffect(() => {
    const timer = window.setTimeout(() => {
      onComplete();
    }, 2000);
    return () => window.clearTimeout(timer);
  }, [onComplete]);

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col items-center justify-center bg-[#0B1020] px-6 select-none"
      onClick={onComplete}
      role="button"
      tabIndex={0}
      aria-label="Enter WALLKENO"
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onComplete();
      }}
    >
      {/* Subtle radial atmospheric glow */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(circle at 50% 44%, rgba(30, 58, 138, 0.36) 0%, rgba(11, 16, 32, 0.0) 62%)',
        }}
      />

      <div className="relative flex flex-col items-center text-center">
        <div className="relative mb-6 flex items-center justify-center rounded-full p-5 neon-glow-ring bg-[#111827]/70 border border-[#3B82F6]/30">
          <ShieldWolfLogo size={96} animated />
        </div>

        <h1 className="text-4xl font-bold tracking-[0.14em] text-white sm:text-5xl">
          WALLKENO
        </h1>
        <p className="mt-2.5 text-sm font-medium tracking-wide text-[#93C5FD]/90 sm:text-base">
          Global Citizenship Test App
        </p>

        {/* Smooth 2-second loading rail */}
        <div className="mt-10 h-0.5 w-44 overflow-hidden rounded-full bg-white/10">
          <div className="h-full w-full bg-gradient-to-r from-[#1E3A8A] via-[#3B82F6] to-[#93C5FD] animate-splash-bar" />
        </div>

        <span className="mt-4 text-xs text-slate-400">
          USA · England (UK) · Canada
        </span>
      </div>
    </div>
  );
};
