import React, { useState } from 'react';
import { Star, X } from 'lucide-react';
import { ShieldWolfLogo } from './ShieldWolfLogo';

interface RateModalProps {
  open: boolean;
  initialStars?: number;
  initialComment?: string;
  onSubmit: (stars: number, comment: string) => void;
  onClose: () => void;
}

const STAR_LABELS = ['', 'Needs work', 'Fair', 'Good', 'Great', 'Excellent'];

export const RateModal: React.FC<RateModalProps> = ({
  open,
  initialStars = 5,
  initialComment = '',
  onSubmit,
  onClose,
}) => {
  const [stars, setStars] = useState(initialStars);
  const [hover, setHover] = useState<number | null>(null);
  const [comment, setComment] = useState(initialComment);

  if (!open) return null;

  const display = hover ?? stars;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-sm p-0 sm:p-4 animate-fade-in"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-[#0F172A] border border-[#3B82F6]/35 p-6 pb-8 sm:pb-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-label="Rate WALLKENO"
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <ShieldWolfLogo size={36} />
            <div>
              <h2 className="text-lg font-bold text-white">Rate WALLKENO</h2>
              <p className="text-xs text-slate-400">How was your practice experience?</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close rating modal"
            className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-center gap-2">
          {[1, 2, 3, 4, 5].map((value) => (
            <button
              key={value}
              type="button"
              onMouseEnter={() => setHover(value)}
              onMouseLeave={() => setHover(null)}
              onClick={() => setStars(value)}
              aria-label={`Rate ${value} star${value > 1 ? 's' : ''}`}
              className="min-h-[48px] min-w-[48px] flex items-center justify-center rounded-xl hover:bg-white/5 transition-transform active:scale-95 cursor-pointer"
            >
              <Star
                className={`w-8 h-8 transition-colors ${
                  value <= display
                    ? 'fill-amber-400 text-amber-400'
                    : 'text-slate-600'
                }`}
              />
            </button>
          ))}
        </div>

        <p className="mt-2 text-center text-xs font-medium text-[#93C5FD]">
          {STAR_LABELS[display]} ({display}/5)
        </p>

        <textarea
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Optional feedback or feature idea..."
          rows={3}
          className="mt-5 w-full rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 resize-none outline-none"
        />

        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="flex-1 min-h-[44px] rounded-xl bg-white/5 hover:bg-white/10 text-sm font-medium text-slate-300 transition-colors cursor-pointer"
          >
            Later
          </button>
          <button
            type="button"
            onClick={() => onSubmit(stars, comment.trim())}
            className="flex-1 min-h-[44px] rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-sm font-semibold text-white transition-colors cursor-pointer"
          >
            Submit Rating
          </button>
        </div>
      </div>
    </div>
  );
};
