import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  Headphones,
  Pause,
  Play,
  SkipBack,
  SkipForward,
  Square,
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
  speakTextAsync,
  stopSpeaking,
} from '../utils/notifications';

type PlaybackStage = 'idle' | 'question' | 'pause' | 'answer' | 'explanation';
type AudioMode = 'english-only' | 'bilingual';
type SpeedRate = 0.8 | 1.0 | 1.2;

const SPEEDS: SpeedRate[] = [0.8, 1.0, 1.2];

interface AudioPodcastPlayerProps {
  activeCountry: CountryCode;
  countryQuestions: QuestionRow[];
  starredIds: string[];
  wrongIds: string[];
  preferredLang: ExplanationLang;
  initialDeck?: string;
  t: UIStrings;
  onChangeLang: (lang: ExplanationLang) => void;
  onToggleStar: (questionId: string, country?: CountryCode) => void;
}

export const AudioPodcastPlayer: React.FC<AudioPodcastPlayerProps> = ({
  activeCountry,
  countryQuestions,
  starredIds,
  wrongIds,
  preferredLang,
  initialDeck = 'ALL',
  t,
  onChangeLang,
  onToggleStar,
}) => {
  const country = COUNTRY_META[activeCountry];
  const langInfo = LANGUAGE_META[preferredLang];

  const [deckFilter, setDeckFilter] = useState<string>(initialDeck);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [stage, setStage] = useState<PlaybackStage>('idle');
  const [pauseSecondsLeft, setPauseSecondsLeft] = useState(0);
  const [speed, setSpeed] = useState<SpeedRate>(1.0);
  const [audioMode, setAudioMode] = useState<AudioMode>(
    preferredLang === 'EN' ? 'english-only' : 'bilingual'
  );
  const [speechSupported] = useState(() =>
    typeof window !== 'undefined' && 'speechSynthesis' in window
  );

  // Generation token to abort any in-flight async speech loop immediately
  const runIdRef = useRef(0);
  const isPlayingRef = useRef(false);
  const speedRef = useRef<SpeedRate>(speed);
  const audioModeRef = useRef<AudioMode>(audioMode);
  const langRef = useRef<ExplanationLang>(preferredLang);

  useEffect(() => {
    speedRef.current = speed;
  }, [speed]);

  useEffect(() => {
    audioModeRef.current = audioMode;
  }, [audioMode]);

  useEffect(() => {
    langRef.current = preferredLang;
  }, [preferredLang]);

  const starredSet = useMemo(() => new Set(starredIds), [starredIds]);
  const wrongSet = useMemo(() => new Set(wrongIds), [wrongIds]);

  const categories = useMemo(() => {
    const names = [...country.categories];
    for (const q of countryQuestions) {
      if (!names.includes(q.Category)) names.push(q.Category);
    }
    return names.filter((c) => countryQuestions.some((q) => q.Category === c));
  }, [country.categories, countryQuestions]);

  const playlist = useMemo(() => {
    if (deckFilter === 'ALL') return countryQuestions;
    if (deckFilter === 'STARRED') return countryQuestions.filter((q) => starredSet.has(q.id));
    if (deckFilter === 'WRONG') return countryQuestions.filter((q) => wrongSet.has(q.id));
    return countryQuestions.filter((q) => q.Category === deckFilter);
  }, [countryQuestions, deckFilter, starredSet, wrongSet]);

  const safeIndex = playlist.length > 0 ? Math.min(currentIndex, playlist.length - 1) : 0;
  const currentQuestion = playlist[safeIndex] || null;

  const stopPlayback = useCallback(() => {
    runIdRef.current += 1;
    isPlayingRef.current = false;
    setIsPlaying(false);
    setStage('idle');
    setPauseSecondsLeft(0);
    stopSpeaking();
  }, []);

  useEffect(() => {
    return () => {
      runIdRef.current += 1;
      stopSpeaking();
    };
  }, []);

  // Reset playlist when country changes
  useEffect(() => {
    stopPlayback();
    setDeckFilter(initialDeck);
    setCurrentIndex(0);
  }, [activeCountry, initialDeck, stopPlayback]);

  const sleep = (ms: number, myRunId: number) =>
    new Promise<boolean>((resolve) => {
      const timer = window.setTimeout(() => {
        resolve(runIdRef.current === myRunId && isPlayingRef.current);
      }, ms);
      if (runIdRef.current !== myRunId) {
        window.clearTimeout(timer);
        resolve(false);
      }
    });

  const playFromIndex = useCallback(
    async (startIdx: number) => {
      if (playlist.length === 0) return;

      const myRunId = ++runIdRef.current;
      isPlayingRef.current = true;
      setIsPlaying(true);

      let idx = startIdx % playlist.length;
      const isCancelled = () => runIdRef.current !== myRunId || !isPlayingRef.current;

      while (!isCancelled()) {
        const q = playlist[idx];
        if (!q) break;
        setCurrentIndex(idx);

        const enLocale = getCountrySpeechLocale(q.Country);
        const correctText = q[`Option_${q.Correct_Answer}` as const];

        // 1. Speak English Question
        setStage('question');
        setPauseSecondsLeft(0);
        await speakTextAsync(q.Question_Text, enLocale, speedRef.current, isCancelled);
        if (isCancelled()) break;

        // 2. 2-second thinking pause
        setStage('pause');
        setPauseSecondsLeft(2);
        const ok1 = await sleep(1000, myRunId);
        if (!ok1 || isCancelled()) break;
        setPauseSecondsLeft(1);
        const ok2 = await sleep(1000, myRunId);
        if (!ok2 || isCancelled()) break;
        setPauseSecondsLeft(0);

        // 3. Speak Correct Answer in English
        setStage('answer');
        await speakTextAsync(`Answer: ${correctText}`, enLocale, speedRef.current, isCancelled);
        if (isCancelled()) break;

        // 4. Optional Native Language Explanation
        if (audioModeRef.current === 'bilingual') {
          const activeLang = langRef.current;
          const explanation = getExplanation(q, activeLang);
          if (explanation.trim()) {
            const okGap = await sleep(500, myRunId);
            if (!okGap || isCancelled()) break;
            setStage('explanation');
            const explLocale = getExplanationSpeechLocale(activeLang, q.Country);
            await speakTextAsync(explanation, explLocale, speedRef.current, isCancelled);
            if (isCancelled()) break;
          }
        }

        // Brief transition gap before next question
        setStage('pause');
        const okNext = await sleep(1100, myRunId);
        if (!okNext || isCancelled()) break;

        idx = (idx + 1) % playlist.length;
      }

      if (runIdRef.current === myRunId) {
        isPlayingRef.current = false;
        setIsPlaying(false);
        setStage('idle');
        setPauseSecondsLeft(0);
      }
    },
    [playlist]
  );

  const handleTogglePlay = () => {
    if (isPlaying) {
      stopPlayback();
    } else {
      void playFromIndex(safeIndex);
    }
  };

  const handleSkip = (delta: number) => {
    if (playlist.length === 0) return;
    const nextIdx = (safeIndex + delta + playlist.length) % playlist.length;
    setCurrentIndex(nextIdx);
    if (isPlaying) {
      void playFromIndex(nextIdx);
    } else {
      stopPlayback();
    }
  };

  const handleDeckChange = (nextDeck: string) => {
    stopPlayback();
    setDeckFilter(nextDeck);
    setCurrentIndex(0);
  };

  const stageLabel =
    stage === 'question'
      ? `Speaking Question (${getCountrySpeechLocale(currentQuestion?.Country || activeCountry)})`
      : stage === 'pause'
      ? pauseSecondsLeft > 0
        ? `Think of the answer... ${pauseSecondsLeft}s`
        : 'Advancing to next question...'
      : stage === 'answer'
      ? 'Speaking Official Answer'
      : stage === 'explanation'
      ? `Speaking ${langInfo.label} Explanation`
      : 'Ready to listen hands-free';

  const progressPct = playlist.length > 0 ? Math.round(((safeIndex + 1) / playlist.length) * 100) : 0;

  return (
    <div className="space-y-5 animate-fade-in">
      {/* Header / Deck Picker */}
      <section className="glass-card rounded-3xl p-4 sm:p-5 space-y-3.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-[#1E3A8A]/45 border border-[#3B82F6]/35 flex items-center justify-center text-[#60A5FA] shrink-0">
              <Headphones className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Hands-Free Audio Mode</h2>
              <p className="text-xs text-slate-400">
                Question → 2s pause → Answer{audioMode === 'bilingual' ? ` → ${langInfo.label} Explanation` : ''} → Auto-Next
              </p>
            </div>
          </div>

          <select
            aria-label="Choose audio playlist deck"
            value={deckFilter}
            onChange={(e) => handleDeckChange(e.target.value)}
            className="min-h-[40px] rounded-xl bg-[#0B1020] border border-white/15 focus:border-[#3B82F6] px-3 text-xs font-medium text-slate-200 outline-none"
          >
            <option value="ALL">All {country.shortName} ({countryQuestions.length})</option>
            <option value="STARRED">★ Starred ({starredIds.length})</option>
            <option value="WRONG">Wrong Answers ({wrongIds.length})</option>
            {categories.map((cat) => (
              <option key={cat} value={cat}>
                {translateCategory(cat, t)}
              </option>
            ))}
          </select>
        </div>

        {/* Audio Mode & Language Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
          <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#0B1020] border border-white/10">
            <button
              type="button"
              onClick={() => setAudioMode('english-only')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                audioMode === 'english-only'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              English Only
            </button>
            <button
              type="button"
              onClick={() => setAudioMode('bilingual')}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                audioMode === 'bilingual'
                  ? 'bg-[#3B82F6] text-white'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              English + Native
            </button>
          </div>

          <div className="flex items-center gap-1 overflow-x-auto pb-0.5">
            {LANGUAGE_LIST.map((l) => (
              <button
                key={l.code}
                type="button"
                onClick={() => {
                  onChangeLang(l.code);
                  if (l.code !== 'EN') setAudioMode('bilingual');
                }}
                className={`min-h-[34px] px-2.5 rounded-lg text-[11px] font-semibold cursor-pointer whitespace-nowrap ${
                  preferredLang === l.code
                    ? 'bg-[#1E3A8A]/60 border border-[#3B82F6] text-white'
                    : 'bg-white/[0.04] border border-white/10 text-slate-400 hover:text-white'
                }`}
              >
                {l.native}
              </button>
            ))}
          </div>
        </div>
      </section>

      {!speechSupported && (
        <div className="rounded-2xl bg-amber-500/15 border border-amber-400/35 px-4 py-3 text-xs text-amber-200">
          Your browser does not support Web Speech synthesis. You can still follow the auto-advancing cards visually.
        </div>
      )}

      {/* Now Playing Card */}
      {!currentQuestion ? (
        <section className="glass-card-strong rounded-3xl p-10 text-center">
          <Volume2 className="w-9 h-9 text-[#60A5FA]/70 mx-auto mb-3" />
          <h3 className="text-base font-bold text-white">This audio playlist is empty</h3>
          <p className="mt-1 text-xs text-slate-400">
            Star questions or switch back to all {country.shortName} questions to start listening.
          </p>
          <button
            type="button"
            onClick={() => handleDeckChange('ALL')}
            className="mt-4 min-h-[42px] px-5 rounded-xl bg-[#3B82F6] text-xs font-semibold text-white cursor-pointer"
          >
            Load All {country.shortName} Questions
          </button>
        </section>
      ) : (
        <section className="glass-card-strong rounded-3xl p-5 sm:p-7 space-y-6">
          {/* Status Header + Equalizer */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="flex items-end gap-[3px] h-5 shrink-0" aria-hidden="true">
                {[0, 0.18, 0.36, 0.12].map((delay, i) => (
                  <span
                    key={i}
                    className={`w-[3px] rounded-full bg-[#3B82F6] transition-all ${
                      isPlaying && stage !== 'pause' ? 'animate-eq-bar h-5' : 'h-1.5 opacity-45'
                    }`}
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#93C5FD] truncate">{stageLabel}</p>
                <p className="text-[11px] text-slate-400 font-mono tabular-nums">
                  Track {safeIndex + 1} of {playlist.length} · {currentQuestion.id}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => onToggleStar(currentQuestion.id, currentQuestion.Country)}
              aria-label={starredSet.has(currentQuestion.id) ? 'Remove bookmark' : 'Star question'}
              className={`min-h-[42px] min-w-[42px] flex items-center justify-center rounded-xl border transition-colors cursor-pointer shrink-0 ${
                starredSet.has(currentQuestion.id)
                  ? 'bg-amber-500/20 border-amber-400/60 text-amber-300'
                  : 'bg-white/[0.05] border-white/10 text-slate-400 hover:text-amber-300'
              }`}
            >
              <Star
                className={`w-4 h-4 ${starredSet.has(currentQuestion.id) ? 'fill-amber-300' : ''}`}
              />
            </button>
          </div>

          {/* Active Question Transcript */}
          <div className="space-y-4">
            <div
              className={`rounded-2xl border p-4 transition-colors ${
                stage === 'question'
                  ? 'bg-[#1E3A8A]/30 border-[#3B82F6]/65'
                  : 'bg-[#0B1020]/70 border-white/10'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#93C5FD]">
                {country.flag} {translateCategory(currentQuestion.Category, t)}
              </p>
              <h3 className="mt-1.5 text-lg sm:text-xl font-bold text-white leading-snug">
                {currentQuestion.Question_Text}
              </h3>
            </div>

            {/* Answer & Native Explanation reveal */}
            <div
              className={`rounded-2xl border p-4 transition-all ${
                stage === 'answer'
                  ? 'bg-emerald-500/18 border-emerald-400/65'
                  : 'bg-[#0B1020]/60 border-white/10'
              }`}
            >
              <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                Official Answer ({currentQuestion.Correct_Answer})
              </p>
              <p className="mt-1 text-base font-bold text-emerald-100">
                {stage === 'pause' && pauseSecondsLeft > 0
                  ? '• • • Thinking pause (2s) • • •'
                  : currentQuestion[`Option_${currentQuestion.Correct_Answer}` as const]}
              </p>
            </div>

            {audioMode === 'bilingual' && (
              <div
                className={`rounded-2xl border p-4 transition-colors ${
                  stage === 'explanation'
                    ? 'bg-[#1E3A8A]/30 border-[#3B82F6]/60'
                    : 'bg-[#0B1020]/50 border-white/[0.07]'
                }`}
              >
                <p className="text-[11px] font-semibold text-slate-400">
                  {langInfo.native} ({langInfo.label}) Explanation
                </p>
                <p
                  dir={langInfo.dir}
                  className="mt-1 text-xs sm:text-sm text-slate-200 leading-relaxed"
                >
                  {getExplanation(currentQuestion, preferredLang)}
                </p>
              </div>
            )}
          </div>

          {/* Track Progress Bar */}
          <div className="space-y-1.5">
            <div className="h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
              <div
                className="h-full rounded-full bg-[#3B82F6] transition-all duration-300"
                style={{ width: `${progressPct}%` }}
              />
            </div>
            <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono tabular-nums">
              <span>{progressPct}% through playlist</span>
              <span>{speed.toFixed(1)}x speed</span>
            </div>
          </div>

          {/* Big Driving/Walking Friendly Controls */}
          <div className="flex flex-col items-center gap-4">
            <div className="flex items-center justify-center gap-4 sm:gap-5">
              <button
                type="button"
                onClick={() => handleSkip(-1)}
                aria-label="Previous question"
                className="h-13 w-13 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                <SkipBack className="w-5 h-5" />
              </button>

              <button
                type="button"
                onClick={handleTogglePlay}
                aria-label={isPlaying ? 'Pause audio podcast' : 'Play audio podcast'}
                className="h-16 w-16 rounded-full bg-[#3B82F6] hover:bg-[#2563EB] text-white flex items-center justify-center shadow-[0_0_32px_-4px_rgba(59,130,246,0.85)] cursor-pointer active:scale-95 transition-all"
              >
                {isPlaying ? (
                  <Pause className="w-7 h-7 fill-white" />
                ) : (
                  <Play className="w-7 h-7 fill-white ml-0.5" />
                )}
              </button>

              <button
                type="button"
                onClick={() => handleSkip(1)}
                aria-label="Skip to next question"
                className="h-13 w-13 rounded-full bg-white/[0.07] hover:bg-white/[0.14] border border-white/10 text-white flex items-center justify-center cursor-pointer active:scale-95 transition-all"
              >
                <SkipForward className="w-5 h-5" />
              </button>

              {isPlaying && (
                <button
                  type="button"
                  onClick={stopPlayback}
                  aria-label="Stop playback"
                  className="h-11 w-11 rounded-full bg-red-500/18 hover:bg-red-500/30 border border-red-400/40 text-red-200 flex items-center justify-center cursor-pointer"
                >
                  <Square className="w-4 h-4 fill-red-200" />
                </button>
              )}
            </div>

            {/* Playback Speed Control */}
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-slate-400 mr-1">Speed</span>
              {SPEEDS.map((rate) => {
                const active = speed === rate;
                return (
                  <button
                    key={rate}
                    type="button"
                    onClick={() => setSpeed(rate)}
                    className={`min-h-[36px] min-w-[54px] px-3 rounded-xl border font-mono text-xs font-semibold transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#3B82F6] border-[#3B82F6] text-white'
                        : 'bg-[#0B1020]/70 border-white/10 text-slate-300 hover:border-[#3B82F6]/45'
                    }`}
                  >
                    {rate.toFixed(1)}x
                  </button>
                );
              })}
            </div>
          </div>
        </section>
      )}
    </div>
  );
};
