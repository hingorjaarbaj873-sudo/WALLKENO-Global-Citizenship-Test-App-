import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  RotateCcw,
  Shuffle,
  Sparkles,
  Star,
  Volume2,
} from 'lucide-react';
import { CountryCode, ExplanationLang, QuestionRow } from '../types';
import { COUNTRY_META, LANGUAGE_LIST, LANGUAGE_META } from '../data/questions';
import { translateCategory, UIStrings } from '../data/uiTranslations';
import { getExplanation } from '../utils/storage';
import {
  getCountrySpeechLocale,
  getExplanationSpeechLocale,
  speakText,
  stopSpeaking,
} from '../utils/notifications';

export type DeckFilter = 'ALL' | 'STARRED' | 'LEARNING' | 'WRONG' | string;

interface FlashcardsViewProps {
  activeCountry: CountryCode;
  countryQuestions: QuestionRow[];
  starredIds: string[];
  wrongIds: string[];
  knownIds: string[];
  learningIds: string[];
  preferredLang: ExplanationLang;
  initialDeck?: DeckFilter;
  t: UIStrings;
  onChangeLang: (lang: ExplanationLang) => void;
  onToggleStar: (questionId: string, country?: CountryCode) => void;
  onMarkCard: (questionId: string, status: 'known' | 'learning') => void;
}

export const FlashcardsView: React.FC<FlashcardsViewProps> = ({
  activeCountry,
  countryQuestions,
  starredIds,
  wrongIds,
  knownIds,
  learningIds,
  preferredLang,
  initialDeck = 'ALL',
  t,
  onChangeLang,
  onToggleStar,
  onMarkCard,
}) => {
  const country = COUNTRY_META[activeCountry];
  const langInfo = LANGUAGE_META[preferredLang];

  const [deckFilter, setDeckFilter] = useState<DeckFilter>(initialDeck);
  const [shuffledOrder, setShuffledOrder] = useState<string[] | null>(null);
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  const touchStartXRef = useRef<number | null>(null);

  useEffect(() => {
    setDeckFilter(initialDeck);
    setCardIndex(0);
    setFlipped(false);
    setShuffledOrder(null);
  }, [initialDeck, activeCountry]);

  useEffect(() => {
    return () => stopSpeaking();
  }, []);

  const categories = useMemo(() => {
    const names = [...country.categories];
    for (const q of countryQuestions) {
      if (!names.includes(q.Category)) names.push(q.Category);
    }
    return names.filter((c) => countryQuestions.some((q) => q.Category === c));
  }, [country.categories, countryQuestions]);

  const starredSet = useMemo(() => new Set(starredIds), [starredIds]);
  const wrongSet = useMemo(() => new Set(wrongIds), [wrongIds]);
  const knownSet = useMemo(() => new Set(knownIds), [knownIds]);
  const learningSet = useMemo(() => new Set(learningIds), [learningIds]);

  const baseDeck = useMemo(() => {
    if (deckFilter === 'ALL') return countryQuestions;
    if (deckFilter === 'STARRED') return countryQuestions.filter((q) => starredSet.has(q.id));
    if (deckFilter === 'LEARNING') return countryQuestions.filter((q) => learningSet.has(q.id));
    if (deckFilter === 'WRONG') return countryQuestions.filter((q) => wrongSet.has(q.id));
    return countryQuestions.filter((q) => q.Category === deckFilter);
  }, [countryQuestions, deckFilter, starredSet, learningSet, wrongSet]);

  const deck = useMemo(() => {
    if (!shuffledOrder) return baseDeck;
    const byId = new Map(baseDeck.map((q) => [q.id, q]));
    const ordered: QuestionRow[] = [];
    for (const id of shuffledOrder) {
      const q = byId.get(id);
      if (q) ordered.push(q);
    }
    // Append any newly added cards not in previous shuffle
    for (const q of baseDeck) {
      if (!ordered.some((o) => o.id === q.id)) ordered.push(q);
    }
    return ordered;
  }, [baseDeck, shuffledOrder]);

  const safeIndex = deck.length > 0 ? Math.min(cardIndex, deck.length - 1) : 0;
  const currentCard = deck[safeIndex] || null;

  const deckKnownCount = baseDeck.filter((q) => knownSet.has(q.id)).length;
  const deckLearningCount = baseDeck.filter((q) => learningSet.has(q.id)).length;
  const masteryPct = baseDeck.length > 0 ? Math.round((deckKnownCount / baseDeck.length) * 100) : 0;

  const goPrev = () => {
    if (deck.length === 0) return;
    stopSpeaking();
    setFlipped(false);
    setCardIndex((prev) => (prev <= 0 ? deck.length - 1 : prev - 1));
  };

  const goNext = () => {
    if (deck.length === 0) return;
    stopSpeaking();
    setFlipped(false);
    setCardIndex((prev) => (prev >= deck.length - 1 ? 0 : prev + 1));
  };

  const handleShuffle = () => {
    const ids = baseDeck.map((q) => q.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }
    setShuffledOrder(ids);
    setCardIndex(0);
    setFlipped(false);
  };

  const handleSelectDeck = (next: DeckFilter) => {
    stopSpeaking();
    setDeckFilter(next);
    setShuffledOrder(null);
    setCardIndex(0);
    setFlipped(false);
  };

  const handleRateCard = (status: 'known' | 'learning') => {
    if (!currentCard) return;
    onMarkCard(currentCard.id, status);
    // Advance smoothly to next card if we have multiple
    if (deck.length > 1) {
      stopSpeaking();
      setFlipped(false);
      window.setTimeout(() => {
        setCardIndex((prev) => (prev >= deck.length - 1 ? 0 : prev + 1));
      }, 120);
    }
  };

  // Keyboard navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'ArrowRight') goNext();
      else if (e.key === 'ArrowLeft') goPrev();
      else if (e.key === ' ') {
        e.preventDefault();
        setFlipped((v) => !v);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartXRef.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartXRef.current === null) return;
    const dx = e.changedTouches[0].clientX - touchStartXRef.current;
    touchStartXRef.current = null;
    if (Math.abs(dx) > 55) {
      if (dx < 0) goNext();
      else goPrev();
    }
  };

  const speechLocale = getCountrySpeechLocale(currentCard?.Country || activeCountry);

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Deck Filter Controls */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {[
              { id: 'ALL', label: `All (${countryQuestions.length})` },
              { id: 'STARRED', label: `★ Starred (${starredIds.length})` },
              { id: 'LEARNING', label: `Learning (${learningIds.length})` },
              { id: 'WRONG', label: `Wrong Log (${wrongIds.length})` },
            ].map((chip) => {
              const active = deckFilter === chip.id;
              return (
                <button
                  key={chip.id}
                  type="button"
                  onClick={() => handleSelectDeck(chip.id)}
                  className={`min-h-[38px] px-3.5 rounded-xl border text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? chip.id === 'STARRED'
                        ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                        : 'bg-[#3B82F6] border-[#3B82F6] text-white'
                      : 'bg-[#0B1020]/65 border-white/10 text-slate-300 hover:border-[#3B82F6]/45'
                  }`}
                >
                  {chip.label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <select
              aria-label="Filter flashcards by category"
              value={
                deckFilter !== 'ALL' &&
                deckFilter !== 'STARRED' &&
                deckFilter !== 'LEARNING' &&
                deckFilter !== 'WRONG'
                  ? deckFilter
                  : ''
              }
              onChange={(e) => handleSelectDeck(e.target.value || 'ALL')}
              className="min-h-[38px] max-w-[200px] rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] px-3 text-xs font-medium text-slate-200 outline-none"
            >
              <option value="">All Categories</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {translateCategory(cat, t)}
                </option>
              ))}
            </select>

            <button
              type="button"
              onClick={handleShuffle}
              disabled={deck.length < 2}
              aria-label="Shuffle flashcards"
              className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/[0.06] hover:bg-white/10 disabled:opacity-40 border border-white/10 text-[#93C5FD] cursor-pointer shrink-0"
            >
              <Shuffle className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Mastery Progress Bar */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px] font-medium">
            <div className="flex items-center gap-3">
              <span className="text-emerald-400 font-mono tabular-nums">
                Know It: {deckKnownCount}
              </span>
              <span className="text-amber-300 font-mono tabular-nums">
                Still Learning: {deckLearningCount}
              </span>
            </div>
            <span className="text-slate-300 font-mono tabular-nums">{masteryPct}% mastered</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden flex">
            <div
              className="h-full bg-emerald-400 transition-all duration-300"
              style={{
                width: `${baseDeck.length ? (deckKnownCount / baseDeck.length) * 100 : 0}%`,
              }}
            />
            <div
              className="h-full bg-amber-400/80 transition-all duration-300"
              style={{
                width: `${baseDeck.length ? (deckLearningCount / baseDeck.length) * 100 : 0}%`,
              }}
            />
          </div>
        </div>
      </section>

      {/* Empty State */}
      {!currentCard ? (
        <section className="glass-card-strong rounded-3xl p-10 text-center">
          <Star className="w-9 h-9 text-amber-400/70 mx-auto mb-3" />
          <h2 className="text-lg font-bold text-white">
            {deckFilter === 'STARRED'
              ? 'No starred questions yet'
              : deckFilter === 'LEARNING'
              ? 'No cards marked "Still Learning"'
              : deckFilter === 'WRONG'
              ? 'Your Wrong Answers Log is empty'
              : 'No flashcards in this selection'}
          </h2>
          <p className="mt-1.5 text-xs sm:text-sm text-slate-400 max-w-md mx-auto">
            {deckFilter === 'STARRED'
              ? 'Tap the star icon on any quiz question, study card, or missed question to build your personal review deck.'
              : 'Switch back to all cards to continue studying.'}
          </p>
          <button
            type="button"
            onClick={() => handleSelectDeck('ALL')}
            className="mt-5 min-h-[44px] px-6 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs font-semibold text-white cursor-pointer"
          >
            Study All {country.shortName} Cards
          </button>
        </section>
      ) : (
        <div className="max-w-2xl mx-auto space-y-5">
          {/* 3D Flip Card */}
          <div
            className="perspective-1200 w-full select-none"
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
          >
            <div
              role="button"
              tabIndex={0}
              aria-label={flipped ? 'Flashcard answer side. Tap to flip back.' : 'Flashcard question side. Tap to reveal answer.'}
              onClick={() => setFlipped((v) => !v)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') setFlipped((v) => !v);
              }}
              className={`flashcard-inner w-full min-h-[370px] sm:min-h-[395px] cursor-pointer ${
                flipped ? 'is-flipped' : ''
              }`}
            >
              {/* FRONT FACE */}
              <div className="flashcard-face absolute inset-0 glass-card-strong rounded-3xl p-5 sm:p-7 flex flex-col justify-between shadow-[0_24px_60px_-24px_rgba(30,58,138,0.65)]">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 rounded-lg bg-[#1E3A8A]/45 border border-[#3B82F6]/35 px-2.5 py-1 font-semibold text-[#BFDBFE]">
                      <span>{country.flag}</span>
                      <span>{country.shortName}</span>
                    </span>
                    <span className="text-slate-400 font-mono tabular-nums">{currentCard.id}</span>
                    <span className="text-[#93C5FD] truncate max-w-[180px]">
                      {translateCategory(currentCard.Category, t)}
                    </span>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStar(currentCard.id, currentCard.Country);
                      }}
                      aria-label={
                        starredSet.has(currentCard.id) ? 'Remove bookmark' : 'Star question'
                      }
                      className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                        starredSet.has(currentCard.id)
                          ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                          : 'bg-white/[0.05] border-white/10 text-slate-400 hover:text-amber-300'
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${starredSet.has(currentCard.id) ? 'fill-amber-300' : ''}`}
                      />
                    </button>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        speakText(currentCard.Question_Text, speechLocale);
                      }}
                      aria-label="Listen to question"
                      className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.05] hover:bg-[#3B82F6]/25 border border-white/10 text-[#93C5FD] cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="my-auto py-6 text-center">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#60A5FA] mb-3">
                    Question · {safeIndex + 1} / {deck.length}
                  </p>
                  <h2 className="text-xl sm:text-2xl font-bold text-white leading-snug [text-wrap:balance]">
                    {currentCard.Question_Text}
                  </h2>
                </div>

                <div className="flex items-center justify-between text-xs text-slate-400 pt-3 border-t border-white/[0.07]">
                  <span>
                    {knownSet.has(currentCard.id) ? (
                      <span className="text-emerald-400 font-semibold">✓ Know It</span>
                    ) : learningSet.has(currentCard.id) ? (
                      <span className="text-amber-300 font-semibold">↻ Still Learning</span>
                    ) : (
                      'Tap card to flip'
                    )}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[#93C5FD] font-medium">
                    <Sparkles className="w-3.5 h-3.5" />
                    Reveal Answer
                  </span>
                </div>
              </div>

              {/* BACK FACE */}
              <div className="flashcard-face flashcard-back absolute inset-0 rounded-3xl bg-gradient-to-br from-[#0F172A] via-[#101C36] to-[#0B1020] border border-emerald-400/35 p-5 sm:p-6 flex flex-col justify-between overflow-y-auto shadow-[0_24px_60px_-24px_rgba(16,185,129,0.28)]">
                <div className="flex items-center justify-between gap-2 pb-3 border-b border-white/[0.08]">
                  <span className="text-xs font-semibold text-emerald-300">
                    Official Answer ({currentCard.Correct_Answer})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleStar(currentCard.id, currentCard.Country);
                      }}
                      aria-label={
                        starredSet.has(currentCard.id) ? 'Remove bookmark' : 'Star question'
                      }
                      className={`min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl border cursor-pointer ${
                        starredSet.has(currentCard.id)
                          ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                          : 'bg-white/[0.05] border-white/10 text-slate-400 hover:text-amber-300'
                      }`}
                    >
                      <Star
                        className={`w-4 h-4 ${starredSet.has(currentCard.id) ? 'fill-amber-300' : ''}`}
                      />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        const ans = currentCard[`Option_${currentCard.Correct_Answer}` as const];
                        const expl = getExplanation(currentCard, preferredLang);
                        const loc = getExplanationSpeechLocale(preferredLang, currentCard.Country);
                        speakText(preferredLang === 'EN' ? `${ans}. ${expl}` : ans, speechLocale);
                        if (preferredLang !== 'EN' && expl) {
                          window.setTimeout(() => {
                            speakText(expl, loc);
                          }, 2200);
                        }
                      }}
                      aria-label="Listen to answer and explanation"
                      className="min-h-[38px] min-w-[38px] flex items-center justify-center rounded-xl bg-white/[0.06] hover:bg-emerald-500/20 border border-white/10 text-emerald-300 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3 py-3 my-auto">
                  <div className="rounded-2xl bg-emerald-500/12 border border-emerald-400/35 px-4 py-3">
                    <p className="text-base sm:text-lg font-bold text-emerald-200 leading-snug">
                      {currentCard[`Option_${currentCard.Correct_Answer}` as const]}
                    </p>
                  </div>

                  {currentCard.MemoryTip && (
                    <div className="rounded-2xl bg-[#1E3A8A]/25 border border-[#3B82F6]/30 p-3">
                      <p className="text-[11px] font-semibold text-[#93C5FD] flex items-center gap-1.5">
                        <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
                        Memory Tip
                      </p>
                      <p className="mt-1 text-xs text-slate-200 leading-relaxed">
                        {currentCard.MemoryTip}
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <div
                      className="flex items-center gap-1 overflow-x-auto pb-0.5"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {LANGUAGE_LIST.map((l) => (
                        <button
                          key={l.code}
                          type="button"
                          onClick={() => onChangeLang(l.code)}
                          className={`min-h-[28px] px-2 rounded-lg text-[10px] font-semibold cursor-pointer whitespace-nowrap ${
                            preferredLang === l.code
                              ? 'bg-[#3B82F6] text-white'
                              : 'bg-white/[0.05] text-slate-400 hover:text-white'
                          }`}
                        >
                          {l.code}
                        </button>
                      ))}
                    </div>
                    <p
                      dir={langInfo.dir}
                      className="text-xs sm:text-sm text-slate-200 leading-relaxed"
                    >
                      {getExplanation(currentCard, preferredLang)}
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2.5 border-t border-white/[0.07]">
                  <span>{country.flag} {currentCard.id}</span>
                  <span>Tap to flip back</span>
                </div>
              </div>
            </div>
          </div>

          {/* Know It / Still Learning Tracker */}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={() => handleRateCard('learning')}
              className="min-h-[50px] rounded-2xl bg-amber-500/15 hover:bg-amber-500/25 border border-amber-400/40 text-amber-200 text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              Still Learning
            </button>
            <button
              type="button"
              onClick={() => handleRateCard('known')}
              className="min-h-[50px] rounded-2xl bg-emerald-500/18 hover:bg-emerald-500/28 border border-emerald-400/45 text-emerald-200 text-sm font-semibold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer"
            >
              <CheckCircle2 className="w-4 h-4" />
              Know It
            </button>
          </div>

          {/* Prev / Counter / Next Swipe Controls */}
          <div className="flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={goPrev}
              className="min-h-[46px] px-4 sm:px-5 rounded-xl bg-white/[0.06] hover:bg-white/[0.11] border border-white/10 text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
              Previous
            </button>

            <span className="font-mono text-xs sm:text-sm text-slate-300 tabular-nums">
              {safeIndex + 1} / {deck.length}
            </span>

            <button
              type="button"
              onClick={goNext}
              className="min-h-[46px] px-4 sm:px-5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 cursor-pointer"
            >
              Next
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
