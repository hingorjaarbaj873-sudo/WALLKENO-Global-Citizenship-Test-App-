import { CountryCode, CountryMeta, ExplanationLang, QuestionRow, ReminderSlot } from '../types';
import offlineBankData from './offlineBank.json';

export const BUILTIN_OFFLINE_QUESTIONS: QuestionRow[] = offlineBankData as QuestionRow[];

export const OFFLINE_BANK_COUNTS: Record<CountryCode, number> & { total: number } = {
  USA: BUILTIN_OFFLINE_QUESTIONS.filter((q) => q.Country === 'USA').length,
  UK: BUILTIN_OFFLINE_QUESTIONS.filter((q) => q.Country === 'UK').length,
  Canada: BUILTIN_OFFLINE_QUESTIONS.filter((q) => q.Country === 'Canada').length,
  total: BUILTIN_OFFLINE_QUESTIONS.length,
};

export const COUNTRY_META: Record<CountryCode, CountryMeta> = {
  USA: {
    code: 'USA',
    name: 'United States',
    shortName: 'USA',
    flag: '🇺🇸',
    examTitle: `USCIS ${OFFLINE_BANK_COUNTS.USA} Official Questions`,
    questionBankLabel: `USCIS ${OFFLINE_BANK_COUNTS.USA} Questions | Mock Rule: 15/20 to pass`,
    mockPassScore: 15,
    mockTotalQuestions: 20,
    mockDurationMinutes: 20,
    officerTitle: 'USCIS Naturalization Officer',
    tagline: 'Civics, U.S. Constitution, History & Symbols',
    categories: [
      'Principles of American Democracy',
      'System of Government',
      'Rights and Responsibilities',
      'American History - Colonial Period and Independence',
      'American History - 1800s',
      'Recent American History',
      'Geography',
      'Symbols',
      'Holidays',
    ],
  },
  UK: {
    code: 'UK',
    name: 'England / UK',
    shortName: 'UK',
    flag: '🇬🇧',
    examTitle: `Life in the UK (${OFFLINE_BANK_COUNTS.UK} Questions)`,
    questionBankLabel: `Life in the UK · ${OFFLINE_BANK_COUNTS.UK} Questions | Mock Rule: 18/24 to pass`,
    mockPassScore: 18,
    mockTotalQuestions: 24,
    mockDurationMinutes: 45,
    officerTitle: 'Home Office Citizenship Examiner',
    tagline: 'British Values, History, Society & Parliament',
    categories: ['Principles', 'History', 'Government', 'Geography', 'Symbols'],
  },
  Canada: {
    code: 'Canada',
    name: 'Canada',
    shortName: 'Canada',
    flag: '🇨🇦',
    examTitle: `Discover Canada (${OFFLINE_BANK_COUNTS.Canada} Questions)`,
    questionBankLabel: `Discover Canada · ${OFFLINE_BANK_COUNTS.Canada} Questions | Mock Rule: 15/20 to pass`,
    mockPassScore: 15,
    mockTotalQuestions: 20,
    mockDurationMinutes: 30,
    officerTitle: 'IRCC Citizenship Judge',
    tagline: 'Rights, History, Regions, Symbols & Government',
    categories: ['Principles', 'History', 'Government', 'Geography', 'Symbols'],
  },
};

export const COUNTRY_LIST: CountryMeta[] = [
  COUNTRY_META.USA,
  COUNTRY_META.UK,
  COUNTRY_META.Canada,
];

export const LANGUAGE_META: Record<
  ExplanationLang,
  { code: ExplanationLang; label: string; native: string; dir: 'ltr' | 'rtl' }
> = {
  EN: { code: 'EN', label: 'English', native: 'English', dir: 'ltr' },
  GU: { code: 'GU', label: 'Gujarati', native: 'ગુજરાતી', dir: 'ltr' },
  HI: { code: 'HI', label: 'Hindi', native: 'हिन्दी', dir: 'ltr' },
  ES: { code: 'ES', label: 'Spanish', native: 'Español', dir: 'ltr' },
  AR: { code: 'AR', label: 'Arabic', native: 'العربية', dir: 'rtl' },
};

export const LANGUAGE_LIST = Object.values(LANGUAGE_META);

export const REMINDER_SLOTS: Record<
  ReminderSlot,
  { id: ReminderSlot; label: string; timeLabel: string; hour: number; minute: number }
> = {
  morning: { id: 'morning', label: 'Morning', timeLabel: '8:30 AM', hour: 8, minute: 30 },
  afternoon: { id: 'afternoon', label: 'Afternoon', timeLabel: '1:30 PM', hour: 13, minute: 30 },
  evening: { id: 'evening', label: 'Evening', timeLabel: '7:30 PM', hour: 19, minute: 30 },
};

export const ONBOARDING_SLIDES = [
  {
    id: 'official',
    title: '100% Official Content',
    subtitle: `${OFFLINE_BANK_COUNTS.total} Offline Questions · USA, UK & Canada`,
    description: `Master ${OFFLINE_BANK_COUNTS.USA} USA, ${OFFLINE_BANK_COUNTS.UK} UK, and ${OFFLINE_BANK_COUNTS.Canada} Canada built-in offline questions with multilingual explanations and Memory Tips.`,
    image: '/src/assets/images/onboarding_official_content_1797922331138.jpg',
    alt: 'Minimalist blue glass civic landmarks representing USA, UK, and Canada',
  },
  {
    id: 'smart',
    title: 'Smart AI Learning',
    subtitle: 'Voice Mock Interview & 20+ Languages',
    description:
      'Practice speaking aloud with a simulated citizenship officer, read memory tips, and switch explanations effortlessly.',
    image: '/src/assets/images/onboarding_smart_interview_1797922332912.jpg',
    alt: 'Glowing royal blue acoustic soundwave glass sculpture',
  },
  {
    id: 'streak',
    title: 'Track Progress & Daily Reminders',
    subtitle: 'Readiness Score & Smart Streak Alerts',
    description:
      'Follow your live readiness ring, log missed answers automatically, and keep your daily study streak alive.',
    image: '/src/assets/images/onboarding_streak_progress_1797922333558.jpg',
    alt: 'Concentric obsidian and royal blue orbital readiness ring',
  },
];

export const SAMPLE_QUESTIONS: QuestionRow[] = BUILTIN_OFFLINE_QUESTIONS;

export const CSV_HEADERS = [
  'Country',
  'Category',
  'Question_Text',
  'Option_A',
  'Option_B',
  'Option_C',
  'Option_D',
  'Correct_Answer',
  'Explanation_EN',
  'Explanation_GU',
  'Explanation_HI',
  'Explanation_ES',
  'Explanation_AR',
  'MemoryTip',
];
