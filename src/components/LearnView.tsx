import React, { useMemo, useState } from 'react';
import {
  BookOpen,
  ChevronDown,
  ChevronUp,
  Headphones,
  Layers,
  Lightbulb,
  Play,
  Star,
  Volume2,
} from 'lucide-react';
import { CountryCode, CountryProgress, ExplanationLang, QuestionRow } from '../types';
import { COUNTRY_META, LANGUAGE_LIST, LANGUAGE_META } from '../data/questions';
import { translateCategory, UIStrings } from '../data/uiTranslations';
import { getExplanation } from '../utils/storage';
import { getCountrySpeechLocale, speakText } from '../utils/notifications';
import { DeckFilter, FlashcardsView } from './FlashcardsView';
import { AudioPodcastPlayer } from './AudioPodcastPlayer';

type LearnSubMode = 'categories' | 'flashcards' | 'audio';

interface LearnViewProps {
  activeCountry: CountryCode;
  countryQuestions: QuestionRow[];
  progress: CountryProgress;
  wrongIds: string[];
  preferredLang: ExplanationLang;
  t: UIStrings;
  onChangeLang: (lang: ExplanationLang) => void;
  onToggleStar: (questionId: string, country?: CountryCode) => void;
  onMarkFlashcard: (questionId: string, status: 'known' | 'learning') => void;
  onStartCategoryQuiz: (category: string, questions: QuestionRow[]) => void;
  onStartStarredQuiz: () => void;
}

export const LearnView: React.FC<LearnViewProps> = ({
  activeCountry,
  countryQuestions,
  progress,
  wrongIds,
  preferredLang,
  t,
  onChangeLang,
  onToggleStar,
  onMarkFlashcard,
  onStartCategoryQuiz,
  onStartStarredQuiz,
}) => {
  const country = COUNTRY_META[activeCountry];
  const [subMode, setSubMode] = useState<LearnSubMode>('categories');
  const [initialDeck, setInitialDeck] = useState<DeckFilter>('ALL');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [openTipId, setOpenTipId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState(12);

  const langInfo = LANGUAGE_META[preferredLang];
  const starredSet = useMemo(() => new Set(progress.starredIds), [progress.starredIds]);

  const categories = useMemo(() => {
    const names = [...country.categories];
    for (const q of countryQuestions) {
      if (!names.includes(q.Category)) {
        names.push(q.Category);
      }
    }
    return names.map((name) => {
      const qs = countryQuestions.filter((q) => q.Category === name);
      const answeredCount = qs.filter((q) => progress.answeredIds.includes(q.id)).length;
      const masteredCount = qs.filter((q) => progress.correctIds.includes(q.id)).length;
      const pct = qs.length > 0 ? Math.round((answeredCount / qs.length) * 100) : 0;
      const status: 'Not Started' | 'In Progress' | 'Completed' =
        qs.length === 0 || answeredCount === 0
          ? 'Not Started'
          : masteredCount === qs.length
          ? 'Completed'
          : 'In Progress';
      return { name, questions: qs, answeredCount, masteredCount, pct, status };
    });
  }, [country.categories, countryQuestions, progress]);

  const starredQuestions = useMemo(
    () => countryQuestions.filter((q) => starredSet.has(q.id)),
    [countryQuestions, starredSet]
  );

  const activeCategoryData =
    selectedCategory === '__STARRED__'
      ? {
          name: `Starred Questions (${starredQuestions.length})`,
          questions: starredQuestions,
        }
      : categories.find((c) => c.name === selectedCategory) || null;

  const speechLocale = getCountrySpeechLocale(activeCountry);

  const openFlashcards = (deck: DeckFilter) => {
    setInitialDeck(deck);
    setSubMode('flashcards');
  };

  const openAudio = (deck: string) => {
    setInitialDeck(deck);
    setSubMode('audio');
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium text-[#60A5FA]">
            {country.flag} {country.examTitle}
          </p>
          <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-white">
            {t.studyCategories}
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            {t.explanationLanguage}: {langInfo.native} ({langInfo.code})
          </p>
        </div>

        {/* Explanation Language Selector */}
        <div className="flex items-center gap-1 p-1 rounded-xl bg-[#111827] border border-white/10 overflow-x-auto max-w-full">
          {LANGUAGE_LIST.map((lang) => {
            const active = preferredLang === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={() => onChangeLang(lang.code)}
                className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  active ? 'bg-[#3B82F6] text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                {lang.code}
              </button>
            );
          })}
        </div>
      </div>

      {/* Round 2 Mode Switcher: Categories | 3D Flashcards | Hands-Free Audio */}
      <div
        role="tablist"
        aria-label="Study mode selector"
        className="grid grid-cols-3 gap-2 p-1.5 rounded-2xl bg-[#111827] border border-[#3B82F6]/20"
      >
        {[
          { id: 'categories' as const, label: 'Categories', icon: BookOpen },
          { id: 'flashcards' as const, label: '3D Flashcards', icon: Layers },
          { id: 'audio' as const, label: 'Audio Mode', icon: Headphones },
        ].map(({ id, label, icon: Icon }) => {
          const active = subMode === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                if (id !== 'categories') setInitialDeck('ALL');
                setSubMode(id);
              }}
              className={`min-h-[44px] px-2 sm:px-4 rounded-xl text-xs sm:text-sm font-semibold flex items-center justify-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap ${
                active
                  ? 'bg-[#3B82F6] text-white shadow-[0_8px_20px_-8px_rgba(59,130,246,0.85)]'
                  : 'text-slate-400 hover:text-white hover:bg-white/[0.04]'
              }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span className="truncate">{label}</span>
            </button>
          );
        })}
      </div>

      {subMode === 'flashcards' && (
        <FlashcardsView
          activeCountry={activeCountry}
          countryQuestions={countryQuestions}
          starredIds={progress.starredIds}
          wrongIds={wrongIds}
          knownIds={progress.knownFlashcardIds}
          learningIds={progress.learningFlashcardIds}
          preferredLang={preferredLang}
          initialDeck={initialDeck}
          t={t}
          onChangeLang={onChangeLang}
          onToggleStar={onToggleStar}
          onMarkCard={onMarkFlashcard}
        />
      )}

      {subMode === 'audio' && (
        <AudioPodcastPlayer
          activeCountry={activeCountry}
          countryQuestions={countryQuestions}
          starredIds={progress.starredIds}
          wrongIds={wrongIds}
          preferredLang={preferredLang}
          initialDeck={initialDeck}
          t={t}
          onChangeLang={onChangeLang}
          onToggleStar={onToggleStar}
        />
      )}

      {subMode === 'categories' && (
        <>
          {/* Dedicated Starred Questions Deck Card */}
          <section className="glass-card-strong rounded-3xl p-5 border border-amber-400/30 bg-gradient-to-br from-[#111827] via-[#1B1A26] to-[#0B1020]">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="h-11 w-11 rounded-2xl bg-amber-500/18 border border-amber-400/40 flex items-center justify-center text-amber-300 shrink-0">
                  <Star className="w-5 h-5 fill-amber-300" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-white flex items-center gap-2">
                    Starred Questions
                    <span className="font-mono text-xs px-2 py-0.5 rounded-lg bg-amber-500/20 text-amber-200 tabular-nums">
                      {progress.starredIds.length}
                    </span>
                  </h2>
                  <p className="mt-0.5 text-xs text-slate-300">
                    Your bookmarked {country.shortName} questions saved offline for focused revision.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={starredQuestions.length === 0}
                  onClick={() => openFlashcards('STARRED')}
                  className="min-h-[40px] px-3.5 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 disabled:opacity-40 border border-amber-400/40 text-xs font-semibold text-amber-100 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5" />
                  Flashcards
                </button>
                <button
                  type="button"
                  disabled={starredQuestions.length === 0}
                  onClick={() => openAudio('STARRED')}
                  className="min-h-[40px] px-3.5 rounded-xl bg-white/[0.06] hover:bg-white/10 disabled:opacity-40 border border-white/15 text-xs font-semibold text-slate-200 flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Headphones className="w-3.5 h-3.5 text-[#60A5FA]" />
                  Listen
                </button>
                <button
                  type="button"
                  disabled={starredQuestions.length === 0}
                  onClick={onStartStarredQuiz}
                  className="min-h-[40px] px-3.5 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 text-xs font-semibold text-white flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-3.5 h-3.5" />
                  Quiz
                </button>
                <button
                  type="button"
                  disabled={starredQuestions.length === 0}
                  onClick={() => {
                    setVisibleCount(12);
                    setSelectedCategory((prev) =>
                      prev === '__STARRED__' ? null : '__STARRED__'
                    );
                  }}
                  className="min-h-[40px] px-3 rounded-xl bg-white/[0.05] hover:bg-white/10 disabled:opacity-40 border border-white/10 text-xs font-medium text-slate-300 cursor-pointer whitespace-nowrap"
                >
                  {selectedCategory === '__STARRED__' ? 'Hide' : 'View List'}
                </button>
              </div>
            </div>
          </section>

          {/* Categories Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {categories.map((cat, idx) => {
              const isSelected = selectedCategory === cat.name;
              const statusColor =
                cat.status === 'Completed'
                  ? 'text-emerald-400'
                  : cat.status === 'In Progress'
                  ? 'text-[#60A5FA]'
                  : 'text-slate-400';

              return (
                <div
                  key={cat.name}
                  className={`glass-card rounded-2xl p-5 transition-all flex flex-col justify-between ${
                    isSelected ? 'border-[#3B82F6]' : 'hover:border-[#3B82F6]/45'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-3 text-xs">
                      <span className="font-mono text-slate-400 tabular-nums">
                        0{idx + 1} · {cat.questions.length}{' '}
                        {cat.questions.length === 1 ? 'item' : 'items'}
                      </span>
                      <span className={`font-semibold ${statusColor}`}>
                        {cat.status === 'Completed'
                          ? t.completed
                          : cat.status === 'In Progress'
                          ? t.inProgress
                          : t.notStarted}
                      </span>
                    </div>

                    <h2 className="mt-2.5 text-base font-bold text-white leading-snug">
                      {translateCategory(cat.name, t)}
                    </h2>

                    <div className="mt-4">
                      <div className="flex items-center justify-between text-[11px] text-slate-400 mb-1.5">
                        <span>
                          Mastered {cat.masteredCount}/{cat.questions.length}
                        </span>
                        <span className="font-mono tabular-nums text-slate-200">{cat.pct}%</span>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-300 ${
                            cat.status === 'Completed' ? 'bg-emerald-400' : 'bg-[#3B82F6]'
                          }`}
                          style={{ width: `${cat.pct}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setVisibleCount(12);
                        setSelectedCategory((prev) => (prev === cat.name ? null : cat.name));
                      }}
                      className="min-h-[42px] px-2 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] border border-white/10 text-[11px] sm:text-xs font-semibold text-slate-200 flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <BookOpen className="w-3.5 h-3.5 text-[#60A5FA] shrink-0" />
                      {isSelected ? t.hideCards : 'Cards'}
                    </button>
                    <button
                      type="button"
                      disabled={cat.questions.length === 0}
                      onClick={() => openFlashcards(cat.name)}
                      className="min-h-[42px] px-2 rounded-xl bg-[#1E3A8A]/35 hover:bg-[#1E3A8A]/55 disabled:opacity-40 border border-[#3B82F6]/35 text-[11px] sm:text-xs font-semibold text-[#BFDBFE] flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Layers className="w-3.5 h-3.5 shrink-0" />
                      Flip
                    </button>
                    <button
                      type="button"
                      disabled={cat.questions.length === 0}
                      onClick={() => onStartCategoryQuiz(cat.name, cat.questions)}
                      className="min-h-[42px] px-2 rounded-xl bg-[#3B82F6] hover:bg-[#2563EB] disabled:opacity-40 disabled:cursor-not-allowed text-[11px] sm:text-xs font-semibold text-white flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 shrink-0" />
                      Quiz
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Expanded Study Cards Panel */}
          {activeCategoryData && (
            <section className="glass-card-strong rounded-3xl p-5 sm:p-6 animate-fade-in">
              <div className="flex items-center justify-between gap-3 pb-4 border-b border-white/10">
                <div>
                  <h2 className="text-lg font-bold text-white">
                    {selectedCategory === '__STARRED__'
                      ? activeCategoryData.name
                      : translateCategory(activeCategoryData.name, t)}
                  </h2>
                  <p className="text-xs text-slate-400">
                    {t.explanationLanguage}: {langInfo.native} ({langInfo.label})
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedCategory(null)}
                  className="min-h-[38px] px-3 rounded-lg bg-white/5 hover:bg-white/10 text-xs font-medium text-slate-300 cursor-pointer"
                >
                  Close
                </button>
              </div>

              {activeCategoryData.questions.length === 0 ? (
                <div className="py-10 text-center">
                  <p className="text-sm font-medium text-slate-300">
                    No questions loaded in this category yet.
                  </p>
                </div>
              ) : (
                <div className="mt-4 space-y-4">
                  {activeCategoryData.questions.slice(0, visibleCount).map((q) => {
                    const correctOpt = q[`Option_${q.Correct_Answer}` as const];
                    const explanation = getExplanation(q, preferredLang);
                    const tipOpen = openTipId === q.id;
                    const isStarred = starredSet.has(q.id);
                    return (
                      <article
                        key={q.id}
                        className="rounded-2xl bg-[#0B1020]/70 border border-white/10 p-4 sm:p-5"
                      >
                        <div className="flex items-start justify-between gap-2.5">
                          <h3 className="text-sm sm:text-base font-semibold text-white leading-snug">
                            <span className="font-mono text-xs text-[#60A5FA] mr-2">{q.id}</span>
                            {q.Question_Text}
                          </h3>
                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() => onToggleStar(q.id, q.Country)}
                              aria-label={isStarred ? 'Remove bookmark' : 'Star question'}
                              className={`min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer ${
                                isStarred
                                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                                  : 'bg-white/[0.05] border-white/10 text-slate-400 hover:text-amber-300'
                              }`}
                            >
                              <Star className={`w-4 h-4 ${isStarred ? 'fill-amber-300' : ''}`} />
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                speakText(`${q.Question_Text}. Answer: ${correctOpt}`, speechLocale)
                              }
                              aria-label="Listen to question and answer"
                              className="min-h-[40px] min-w-[40px] flex items-center justify-center rounded-xl bg-white/[0.05] hover:bg-[#3B82F6]/25 text-[#93C5FD] shrink-0 cursor-pointer"
                            >
                              <Volume2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 text-xs sm:text-sm font-medium text-emerald-400">
                          Official Answer ({q.Correct_Answer}): {correctOpt}
                        </p>

                        <p
                          dir={langInfo.dir}
                          className="mt-2.5 text-xs sm:text-sm text-slate-300 leading-relaxed"
                        >
                          {explanation}
                        </p>

                        {q.MemoryTip && (
                          <div className="mt-3">
                            <button
                              type="button"
                              onClick={() => setOpenTipId(tipOpen ? null : q.id)}
                              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#93C5FD] hover:text-white min-h-[34px] cursor-pointer"
                            >
                              <Lightbulb className="w-3.5 h-3.5 text-amber-300" />
                              {tipOpen ? 'Hide Memory Tip' : 'Show Memory Tip'}
                              {tipOpen ? (
                                <ChevronUp className="w-3.5 h-3.5" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5" />
                              )}
                            </button>
                            {tipOpen && (
                              <div className="mt-2 rounded-xl bg-[#1E3A8A]/25 border border-[#3B82F6]/30 p-3 text-xs text-slate-200 leading-relaxed">
                                {q.MemoryTip}
                              </div>
                            )}
                          </div>
                        )}
                      </article>
                    );
                  })}

                  {visibleCount < activeCategoryData.questions.length && (
                    <button
                      type="button"
                      onClick={() => setVisibleCount((c) => c + 15)}
                      className="w-full min-h-[44px] rounded-xl bg-white/[0.06] hover:bg-white/10 border border-[#3B82F6]/30 text-xs font-semibold text-[#93C5FD] cursor-pointer"
                    >
                      Load More Cards ({activeCategoryData.questions.length - visibleCount}{' '}
                      remaining)
                    </button>
                  )}
                </div>
              )}
            </section>
          )}
        </>
      )}
    </div>
  );
};
