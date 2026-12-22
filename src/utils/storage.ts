import { AppState, CountryCode, CountryProgress, ExplanationLang, QuestionRow } from '../types';
import { SAMPLE_QUESTIONS } from '../data/questions';

const STORAGE_KEY = 'wallkeno_app_state_v1';

export function getTodayKey(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function getYesterdayKey(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

function emptyCountryProgress(): CountryProgress {
  return {
    answeredIds: [],
    correctIds: [],
    attempts: 0,
    correctCount: 0,
    mockTestsCount: 0,
    starredIds: [],
    knownFlashcardIds: [],
    learningFlashcardIds: [],
    examDate: null,
  };
}

export function createInitialState(): AppState {
  const nowIso = new Date().toISOString();
  return {
    onboardingComplete: false,
    countrySelectedOnce: false,
    activeCountry: 'USA',
    uiLanguage: 'en',
    preferredLang: 'EN',
    progressByCountry: {
      USA: emptyCountryProgress(),
      UK: emptyCountryProgress(),
      Canada: emptyCountryProgress(),
    },
    wrongAnswers: [],
    mockHistory: [],
    interviewHistory: [],
    activeDates: [],
    streakCount: 0,
    lastPracticeDate: null,
    notifications: [
      {
        id: 'welcome-streak',
        title: 'Daily Streak Ready',
        body: "Keep your WALLKENO streak alive! Complete today's 10 citizenship questions.",
        createdAt: nowIso,
        read: false,
        type: 'streak',
      },
      {
        id: 'welcome-tip',
        title: 'Multilingual Study Support',
        body: 'Switch the app UI across 22 languages and read explanations in English, Gujarati, Hindi, Spanish, and Arabic.',
        createdAt: nowIso,
        read: false,
        type: 'system',
      },
    ],
    notificationPrefs: {
      enabled: false,
      reminderSlot: 'evening',
      lastSentDate: null,
    },
    customQuestions: [],
    supportTickets: [],
    proStatus: {
      isPro: false,
      plan: null,
      unlockedAt: null,
    },
    rating: null,
    hasSeenRatingModal: false,
  };
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialState();
    const parsed = JSON.parse(raw) as Partial<AppState>;
    const base = createInitialState();
    return {
      ...base,
      ...parsed,
      uiLanguage: parsed.uiLanguage || 'en',
      progressByCountry: {
        USA: {
          ...base.progressByCountry.USA,
          ...(parsed.progressByCountry?.USA || {}),
          starredIds: Array.isArray(parsed.progressByCountry?.USA?.starredIds)
            ? parsed.progressByCountry!.USA!.starredIds
            : [],
          knownFlashcardIds: Array.isArray(parsed.progressByCountry?.USA?.knownFlashcardIds)
            ? parsed.progressByCountry!.USA!.knownFlashcardIds
            : [],
          learningFlashcardIds: Array.isArray(parsed.progressByCountry?.USA?.learningFlashcardIds)
            ? parsed.progressByCountry!.USA!.learningFlashcardIds
            : [],
          examDate: typeof parsed.progressByCountry?.USA?.examDate === 'string'
            ? parsed.progressByCountry!.USA!.examDate
            : null,
        },
        UK: {
          ...base.progressByCountry.UK,
          ...(parsed.progressByCountry?.UK || {}),
          starredIds: Array.isArray(parsed.progressByCountry?.UK?.starredIds)
            ? parsed.progressByCountry!.UK!.starredIds
            : [],
          knownFlashcardIds: Array.isArray(parsed.progressByCountry?.UK?.knownFlashcardIds)
            ? parsed.progressByCountry!.UK!.knownFlashcardIds
            : [],
          learningFlashcardIds: Array.isArray(parsed.progressByCountry?.UK?.learningFlashcardIds)
            ? parsed.progressByCountry!.UK!.learningFlashcardIds
            : [],
          examDate: typeof parsed.progressByCountry?.UK?.examDate === 'string'
            ? parsed.progressByCountry!.UK!.examDate
            : null,
        },
        Canada: {
          ...base.progressByCountry.Canada,
          ...(parsed.progressByCountry?.Canada || {}),
          starredIds: Array.isArray(parsed.progressByCountry?.Canada?.starredIds)
            ? parsed.progressByCountry!.Canada!.starredIds
            : [],
          knownFlashcardIds: Array.isArray(parsed.progressByCountry?.Canada?.knownFlashcardIds)
            ? parsed.progressByCountry!.Canada!.knownFlashcardIds
            : [],
          learningFlashcardIds: Array.isArray(parsed.progressByCountry?.Canada?.learningFlashcardIds)
            ? parsed.progressByCountry!.Canada!.learningFlashcardIds
            : [],
          examDate: typeof parsed.progressByCountry?.Canada?.examDate === 'string'
            ? parsed.progressByCountry!.Canada!.examDate
            : null,
        },
      },
      notificationPrefs: {
        ...base.notificationPrefs,
        ...(parsed.notificationPrefs || {}),
      },
      notifications: Array.isArray(parsed.notifications) ? parsed.notifications : base.notifications,
      wrongAnswers: Array.isArray(parsed.wrongAnswers) ? parsed.wrongAnswers : [],
      mockHistory: Array.isArray(parsed.mockHistory) ? parsed.mockHistory : [],
      interviewHistory: Array.isArray(parsed.interviewHistory) ? parsed.interviewHistory : [],
      activeDates: Array.isArray(parsed.activeDates) ? parsed.activeDates : [],
      customQuestions: Array.isArray(parsed.customQuestions) ? parsed.customQuestions : [],
      supportTickets: Array.isArray(parsed.supportTickets) ? parsed.supportTickets : [],
      proStatus: {
        isPro: Boolean(parsed.proStatus?.isPro),
        plan: parsed.proStatus?.plan || null,
        unlockedAt: typeof parsed.proStatus?.unlockedAt === 'string'
          ? parsed.proStatus.unlockedAt
          : null,
      },
    };
  } catch {
    return createInitialState();
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function computeStreakUpdate(state: AppState): {
  activeDates: string[];
  streakCount: number;
  lastPracticeDate: string;
} {
  const today = getTodayKey();
  const yesterday = getYesterdayKey();
  const activeDates = state.activeDates.includes(today)
    ? state.activeDates
    : [...state.activeDates, today];

  if (state.lastPracticeDate === today) {
    return {
      activeDates,
      streakCount: Math.max(1, state.streakCount),
      lastPracticeDate: today,
    };
  }
  if (state.lastPracticeDate === yesterday) {
    return {
      activeDates,
      streakCount: state.streakCount + 1,
      lastPracticeDate: today,
    };
  }
  return {
    activeDates,
    streakCount: 1,
    lastPracticeDate: today,
  };
}

export function getAllQuestions(customQuestions: QuestionRow[]): QuestionRow[] {
  return [...SAMPLE_QUESTIONS, ...customQuestions];
}

export function getQuestionsByCountry(
  country: CountryCode,
  customQuestions: QuestionRow[]
): QuestionRow[] {
  return getAllQuestions(customQuestions).filter((q) => q.Country === country);
}

export function getExplanation(question: QuestionRow, lang: ExplanationLang): string {
  const map: Record<ExplanationLang, string> = {
    EN: question.Explanation_EN,
    GU: question.Explanation_GU,
    HI: question.Explanation_HI,
    ES: question.Explanation_ES,
    AR: question.Explanation_AR,
  };
  return map[lang]?.trim() || question.Explanation_EN;
}

export function computeReadinessScore(
  country: CountryCode,
  progress: CountryProgress,
  allCountryQuestions: QuestionRow[]
): number {
  const totalQ = Math.max(1, allCountryQuestions.length);
  const coverage = Math.min(1, progress.answeredIds.length / totalQ);
  const accuracy = progress.attempts > 0 ? progress.correctCount / progress.attempts : 0;
  const mastery = Math.min(1, progress.correctIds.length / totalQ);
  const raw = Math.round((accuracy * 0.45 + coverage * 0.3 + mastery * 0.25) * 100);
  return Math.max(0, Math.min(100, raw));
}

export function buildDaily10Questions(
  country: CountryCode,
  allQuestions: QuestionRow[],
  state: AppState
): QuestionRow[] {
  const pool = allQuestions.filter((q) => q.Country === country);
  const wrongIds = new Set(
    state.wrongAnswers.filter((w) => w.country === country).map((w) => w.questionId)
  );
  const answeredIds = new Set(state.progressByCountry[country].answeredIds);

  const wrongPool = pool.filter((q) => wrongIds.has(q.id));
  const unseenPool = pool.filter((q) => !answeredIds.has(q.id) && !wrongIds.has(q.id));
  const reviewPool = pool.filter((q) => answeredIds.has(q.id) && !wrongIds.has(q.id));

  const prioritized = [...wrongPool, ...unseenPool, ...reviewPool];

  // If the user has imported 10+ questions for the country, return exactly 10.
  // With the 5-sample starter bank, include the other countries as optional bonus questions so Daily 10 stays rich.
  if (prioritized.length >= 10) {
    return prioritized.slice(0, 10);
  }
  const otherCountries = allQuestions.filter((q) => q.Country !== country);
  const combined = [...prioritized, ...otherCountries].slice(0, 10);
  return combined;
}
