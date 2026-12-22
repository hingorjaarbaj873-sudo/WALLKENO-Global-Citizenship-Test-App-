import React, { useEffect, useState } from 'react';
import { UIStrings } from '../data/uiTranslations';

interface ReadinessRingProps {
  score: number;
  size?: number;
  strokeWidth?: number;
  t?: UIStrings;
}

export const ReadinessRing: React.FC<ReadinessRingProps> = ({
  score,
  size = 168,
  strokeWidth = 12,
  t,
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(score)));
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    const id = window.requestAnimationFrame(() => {
      setAnimatedScore(clamped);
    });
    return () => window.cancelAnimationFrame(id);
  }, [clamped]);

  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - animatedScore / 100);

  const readinessLabel =
    clamped >= 80
      ? t?.examReady || 'Exam Ready'
      : clamped >= 50
      ? t?.onTrack || 'On Track'
      : clamped > 0
      ? t?.buildingMomentum || 'Building Momentum'
      : t?.startPracticing || 'Start Practicing';

  return (
    <div
      className="relative flex items-center justify-center shrink-0"
      style={{ width: size, height: size }}
      aria-label={`Readiness score ${clamped} percent, ${readinessLabel}`}
    >
      <svg width={size} height={size} className="-rotate-90">
        <defs>
          <linearGradient id="wk-ring-grad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#1E3A8A" />
            <stop offset="55%" stopColor="#3B82F6" />
            <stop offset="100%" stopColor="#93C5FD" />
          </linearGradient>
        </defs>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="rgba(148, 163, 184, 0.14)"
          strokeWidth={strokeWidth}
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="url(#wk-ring-grad)"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={dashOffset}
          style={{
            transition: 'stroke-dashoffset 0.7s cubic-bezier(0.16, 1, 0.3, 1)',
            filter: 'drop-shadow(0 0 8px rgba(59, 130, 246, 0.55))',
          }}
        />
      </svg>

      <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-3">
        <span className="font-mono text-4xl font-semibold tracking-tight text-white tabular-nums">
          {clamped}%
        </span>
        <span className="mt-1 text-[11px] font-medium text-[#93C5FD]">
          {readinessLabel}
        </span>
      </div>
    </div>
  );
};
