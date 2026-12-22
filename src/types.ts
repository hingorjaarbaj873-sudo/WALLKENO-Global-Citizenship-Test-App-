export type CountryCode = 'USA' | 'UK' | 'Canada';

export type ExplanationLang = 'EN' | 'GU' | 'HI' | 'ES' | 'AR';

export type UILanguageCode =
  | 'en'
  | 'gu'
  | 'hi'
  | 'pa'
  | 'es'
  | 'ar'
  | 'fr'
  | 'zh'
  | 'ko'
  | 'tl'
  | 'vi'
  | 'pt'
  | 'ur'
  | 'bn'
  | 'ru'
  | 'de'
  | 'it'
  | 'pl'
  | 'so'
  | 'fa'
  | 'ja'
  | 'ta';

export type SupportIssueType =
  | 'question'
  | 'translation'
  | 'bug'
  | 'feature'
  | 'general';

export interface SupportTicket {
  id: string;
  issueType: SupportIssueType;
  questionId?: string;
  email?: string;
  message: string;
  createdAt: string;
  country: CountryCode;
}

export type AnswerLetter = 'A' | 'B' | 'C' | 'D';

export type NavTab = 'home' | 'learn' | 'practice' | 'interview' | 'profile';

export type ReminderSlot = 'morning' | 'afternoon' | 'evening';

/**
 * Exact spreadsheet schema requested for WALLKENO question imports.
 */
export interface QuestionRow {
  id: string;
  Country: CountryCode;
  Category: string;
  Question_Text: string;
  Option_A: string;
  Option_B: string;
  Option_C: string;
  Option_D: string;
  Correct_Answer: AnswerLetter;
  Explanation_EN: string;
  Explanation_GU: string;
  Explanation_HI: string;
  Explanation_ES: string;
  Explanation_AR: string;
  MemoryTip: string;
  interviewKeywords?: string[];
  isCustom?: boolean;
}

export interface CountryMeta {
  code: CountryCode;
  name: string;
  shortName: string;
  flag: string;
  examTitle: string;
  questionBankLabel: string;
  mockPassScore: number;
  mockTotalQuestions: number;
  mockDurationMinutes: number;
  officerTitle: string;
  categories: string[];
  tagline: string;
}

export interface WrongAnswerEntry {
  questionId: string;
  country: CountryCode;
  wrongCount: number;
  lastMissedAt: string;
}

export interface MockTestResult {
  id: string;
  country: CountryCode;
  mode: 'mock' | 'daily10' | 'category' | 'wrong';
  label: string;
  score: number;
  total: number;
  passed: boolean;
  date: string;
  durationSeconds: number;
}

export interface InterviewSession {
  id: string;
  country: CountryCode;
  score: number;
  total: number;
  date: string;
  feedbackSummary: string;
  passed?: boolean;
  passMark?: number;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  read: boolean;
  type: 'streak' | 'system' | 'achievement' | 'reminder';
}

export interface NotificationPrefs {
  enabled: boolean;
  reminderSlot: ReminderSlot;
  lastSentDate: string | null;
}

export type ProPlanId = 'monthly' | 'annual' | 'lifetime';

export interface ProStatus {
  isPro: boolean;
  plan: ProPlanId | null;
  unlockedAt: string | null;
}

export interface RatingRecord {
  stars: number;
  comment: string;
  submittedAt: string;
}

export interface CountryProgress {
  answeredIds: string[];
  correctIds: string[];
  attempts: number;
  correctCount: number;
  mockTestsCount: number;
  starredIds: string[];
  knownFlashcardIds: string[];
  learningFlashcardIds: string[];
  examDate: string | null;
}

export interface AppState {
  onboardingComplete: boolean;
  countrySelectedOnce: boolean;
  activeCountry: CountryCode;
  uiLanguage: UILanguageCode;
  preferredLang: ExplanationLang;
  progressByCountry: Record<CountryCode, CountryProgress>;
  wrongAnswers: WrongAnswerEntry[];
  mockHistory: MockTestResult[];
  interviewHistory: InterviewSession[];
  activeDates: string[];
  streakCount: number;
  lastPracticeDate: string | null;
  notifications: NotificationItem[];
  notificationPrefs: NotificationPrefs;
  customQuestions: QuestionRow[];
  supportTickets: SupportTicket[];
  proStatus: ProStatus;
  rating: RatingRecord | null;
  hasSeenRatingModal: boolean;
}

export interface QuizSessionConfig {
  mode: 'daily10' | 'mock' | 'category' | 'wrong';
  title: string;
  subtitle: string;
  questions: QuestionRow[];
  passThreshold?: number;
  timeLimitSeconds?: number;
}
