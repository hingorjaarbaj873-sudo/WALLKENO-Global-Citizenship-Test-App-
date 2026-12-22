import React, { useRef, useState } from 'react';
import { ChevronRight } from 'lucide-react';
import { ONBOARDING_SLIDES } from '../data/questions';
import { ShieldWolfLogo } from './ShieldWolfLogo';

interface OnboardingCarouselProps {
  onGetStarted: () => void;
}

export const OnboardingCarousel: React.FC<OnboardingCarouselProps> = ({ onGetStarted }) => {
  const [index, setIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);
  const touchDeltaX = useRef<number>(0);

  const slide = ONBOARDING_SLIDES[index];
  const isLast = index === ONBOARDING_SLIDES.length - 1;

  const handleTouchStart = (clientX: number) => {
    touchStartX.current = clientX;
    touchDeltaX.current = 0;
  };

  const handleTouchMove = (clientX: number) => {
    if (touchStartX.current === null) return;
    touchDeltaX.current = clientX - touchStartX.current;
  };

  const handleTouchEnd = () => {
    if (touchStartX.current === null) return;
    const dx = touchDeltaX.current;
    if (dx < -48 && index < ONBOARDING_SLIDES.length - 1) {
      setIndex((i) => i + 1);
    } else if (dx > 48 && index > 0) {
      setIndex((i) => i - 1);
    }
    touchStartX.current = null;
    touchDeltaX.current = 0;
  };

  return (
    <div className="min-h-screen w-full bg-[#0B1020] text-[#F1F5F9] flex flex-col">
      {/* Subtle Top Bar */}
      <header className="flex items-center justify-between px-6 py-4 max-w-5xl w-full mx-auto">
        <div className="flex items-center gap-2.5">
          <ShieldWolfLogo size={30} />
          <span className="text-sm font-bold tracking-[0.12em] text-white whitespace-nowrap shrink-0">
            WALLKENO
          </span>
        </div>
        <button
          type="button"
          onClick={onGetStarted}
          className="min-h-[40px] px-3 text-xs font-medium text-slate-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Skip
        </button>
      </header>

      {/* Main Carousel Area */}
      <main
        className="flex-1 flex flex-col justify-center px-5 pb-8 pt-2 max-w-5xl w-full mx-auto"
        onTouchStart={(e) => handleTouchStart(e.touches[0].clientX)}
        onTouchMove={(e) => handleTouchMove(e.touches[0].clientX)}
        onTouchEnd={handleTouchEnd}
        onPointerDown={(e) => {
          if (e.pointerType === 'mouse') handleTouchStart(e.clientX);
        }}
        onPointerMove={(e) => {
          if (e.pointerType === 'mouse') handleTouchMove(e.clientX);
        }}
        onPointerUp={(e) => {
          if (e.pointerType === 'mouse') handleTouchEnd();
        }}
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Artwork Stage */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-3xl glass-card-strong">
              <img
                key={slide.id}
                src={slide.image}
                alt={slide.alt}
                referrerPolicy="no-referrer"
                className="h-full w-full object-cover animate-fade-in select-none"
                draggable={false}
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0B1020]/75 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-center justify-between text-xs text-slate-300">
                <span className="font-mono tabular-nums">
                  0{index + 1} / 0{ONBOARDING_SLIDES.length}
                </span>
                <span>Swipe to explore</span>
              </div>
            </div>
          </div>

          {/* Copy + Controls */}
          <div className="lg:col-span-5 flex flex-col items-start text-left animate-fade-in" key={`copy-${slide.id}`}>
            <p className="text-xs font-medium tracking-wide text-[#60A5FA]">
              {slide.subtitle}
            </p>
            <h2 className="mt-3 text-3xl sm:text-4xl font-bold tracking-tight text-white [text-wrap:balance] leading-[1.15]">
              {slide.title}
            </h2>
            <p className="mt-4 text-base text-slate-300 leading-relaxed max-w-md">
              {slide.description}
            </p>

            {/* Pagination Controls */}
            <div className="mt-8 flex items-center gap-2.5" role="tablist" aria-label="Onboarding slides">
              {ONBOARDING_SLIDES.map((s, i) => {
                const active = i === index;
                return (
                  <button
                    key={s.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    aria-label={`Slide ${i + 1}: ${s.title}`}
                    onClick={() => setIndex(i)}
                    className={`h-2 rounded-full transition-all duration-200 cursor-pointer ${
                      active
                        ? 'w-9 bg-[#3B82F6] shadow-[0_0_12px_rgba(59,130,246,0.65)]'
                        : 'w-2 bg-white/20 hover:bg-white/40'
                    }`}
                  />
                );
              })}
            </div>

            {/* Primary CTA */}
            <div className="mt-8 flex w-full flex-col sm:flex-row gap-3">
              {!isLast ? (
                <>
                  <button
                    type="button"
                    onClick={() => setIndex((i) => Math.min(ONBOARDING_SLIDES.length - 1, i + 1))}
                    className="flex-1 min-h-[48px] px-6 py-3 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_10px_30px_-10px_rgba(59,130,246,0.65)] transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                  >
                    Next
                    <ChevronRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={onGetStarted}
                    className="min-h-[48px] px-6 py-3 rounded-xl glass-card text-slate-200 hover:text-white hover:border-[#3B82F6]/50 font-medium text-sm transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Get Started
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onGetStarted}
                  className="w-full min-h-[50px] px-6 py-3.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-[0_12px_34px_-10px_rgba(59,130,246,0.7)] transition-all active:scale-[0.98] cursor-pointer whitespace-nowrap"
                >
                  Get Started
                  <ChevronRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
