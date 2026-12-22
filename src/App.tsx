import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { WifiOff } from 'lucide-react';
import {
  AppState,
  CountryCode,
  ExplanationLang,
  InterviewSession,
  NavTab,
  ProPlanId,
  QuestionRow,
  QuizSessionConfig,
  ReminderSlot,
  SupportTicket,
  UILanguageCode,
} from './types';
import { COUNTRY_META, REMINDER_SLOTS } from './data/questions';
import { getUIStrings, UI_LANGUAGE_MAP } from './data/uiTranslations';
import {
  buildDaily10Questions,
  computeStreakUpdate,
  createInitialState,
  getAllQuestions,
  getQuestionsByCountry,
  getTodayKey,
  loadState,
  saveState,
} from './utils/storage';
import {
  getNotificationPermission,
  PermissionStatus,
  requestNotificationPermission,
  sendBrowserNotification,
} from './utils/notifications';
import { useOnlineStatus } from './hooks/usePWAInstall';
import { SplashScreen } from './components/SplashScreen';
import { OnboardingCarousel } from './components/OnboardingCarousel';
import { CountrySelector } from './components/CountrySelector';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { HomeDashboard } from './components/HomeDashboard';
import { LearnView } from './components/LearnView';
import { PracticeView } from './components/PracticeView';
import { InterviewView } from './components/InterviewView';
import { ProfileView } from './components/ProfileView';
import { QuizEngine } from './components/QuizEngine';
import { NotificationDrawer } from './components/NotificationDrawer';
import { RateModal } from './components/RateModal';
import { LanguagePickerModal } from './components/LanguagePickerModal';
import { SupportCenterModal } from './components/SupportCenterModal';
import { ProUpgradeModal } from './components/ProUpgradeModal';

export default function App() {
  const [state, setState] = useState<AppState>(() => loadState());
  const [showSplash, setShowSplash] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('home');
  const [activeQuiz, setActiveQuiz] = useState<QuizSessionConfig | null>(null);
  const [showCountryModal, setShowCountryModal] = useState(false);
  const [showLanguageModal, setShowLanguageModal] = useState(false);
  const [showSupportModal, setShowSupportModal] = useState(false);
  const [showProModal, setShowProModal] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [permissionStatus, setPermissionStatus] = useState<PermissionStatus>(() =>
    getNotificationPermission()
  );

  const isOnline = useOnlineStatus();
  const t = useMemo(() => getUIStrings(state.uiLanguage), [state.uiLanguage]);

  // Persist every state change to localStorage
  useEffect(() => {
    saveState(state);
  }, [state]);

  // Sync document direction (RTL for Arabic, Urdu, Persian) and lang attribute
  useEffect(() => {
    const meta = UI_LANGUAGE_MAP[state.uiLanguage];
    document.documentElement.dir = meta.dir;
    document.documentElement.lang = state.uiLanguage;
  }, [state.uiLanguage]);

  const showToastMessage = useCallback((msg: string) => {
    setToast(msg);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Check local daily reminder window while app is open
  useEffect(() => {
    if (!state.notificationPrefs.enabled) return;
    const checkReminder = () => {
      const today = getTodayKey();
      if (state.notificationPrefs.lastSentDate === today) return;
      if (state.activeDates.includes(today)) return;

      const slot = REMINDER_SLOTS[state.notificationPrefs.reminderSlot];
      const now = new Date();
      const reachedSlot =
        now.getHours() > slot.hour ||
        (now.getHours() === slot.hour && now.getMinutes() >= slot.minute);

      if (reachedSlot) {
        const body = t.streakAlertBody;
        void sendBrowserNotification('WALLKENO Daily Reminder', body);
        setState((prev) => ({
          ...prev,
          notificationPrefs: { ...prev.notificationPrefs, lastSentDate: today },
          notifications: [
            {
              id: `rem-${Date.now()}`,
              title: `${slot.label} Study Reminder`,
              body,
              createdAt: new Date().toISOString(),
              read: false,
              type: 'reminder',
            },
            ...prev.notifications,
          ],
        }));
      }
    };

    checkReminder();
    const id = window.setInterval(checkReminder, 60000);
    return () => window.clearInterval(id);
  }, [
    state.notificationPrefs.enabled,
    state.notificationPrefs.reminderSlot,
    state.notificationPrefs.lastSentDate,
    state.activeDates,
    t.streakAlertBody,
  ]);

  const allQuestions = useMemo(
    () => getAllQuestions(state.customQuestions),
    [state.customQuestions]
  );

  const countryQuestions = useMemo(
    () => getQuestionsByCountry(state.activeCountry, state.customQuestions),
    [state.activeCountry, state.customQuestions]
  );

  const countryWrongEntries = useMemo(
    () => state.wrongAnswers.filter((w) => w.country === state.activeCountry),
    [state.wrongAnswers, state.activeCountry]
  );

  const unreadCount = useMemo(
    () => state.notifications.filter((n) => !n.read).length,
    [state.notifications]
  );

  const handleSelectCountry = (code: CountryCode) => {
    setState((prev) => ({
      ...prev,
      activeCountry: code,
      countrySelectedOnce: true,
    }));
    setShowCountryModal(false);
    setActiveQuiz(null);
    showToastMessage(`Switched to ${COUNTRY_META[code].flag} ${COUNTRY_META[code].name}`);
  };

  const handleChangeLang = (lang: ExplanationLang) => {
    setState((prev) => ({ ...prev, preferredLang: lang }));
  };

  const handleToggleStar = useCallback((questionId: string, country?: CountryCode) => {
    setState((prev) => {
      const c = country || prev.activeCountry;
      const cp = prev.progressByCountry[c];
      const already = cp.starredIds.includes(questionId);
      const starredIds = already
        ? cp.starredIds.filter((id) => id !== questionId)
        : [questionId, ...cp.starredIds];
      return {
        ...prev,
        progressByCountry: {
          ...prev.progressByCountry,
          [c]: { ...cp, starredIds },
        },
      };
    });
  }, []);

  const handleMarkFlashcard = useCallback(
    (questionId: string, status: 'known' | 'learning') => {
      setState((prev) => {
        const c = prev.activeCountry;
        const cp = prev.progressByCountry[c];
        const known = cp.knownFlashcardIds.filter((id) => id !== questionId);
        const learning = cp.learningFlashcardIds.filter((id) => id !== questionId);
        const streak = computeStreakUpdate(prev);
        return {
          ...prev,
          activeDates: streak.activeDates,
          streakCount: streak.streakCount,
          lastPracticeDate: streak.lastPracticeDate,
          progressByCountry: {
            ...prev.progressByCountry,
            [c]: {
              ...cp,
              knownFlashcardIds: status === 'known' ? [...known, questionId] : known,
              learningFlashcardIds:
                status === 'learning' ? [...learning, questionId] : learning,
            },
          },
        };
      });
    },
    []
  );

  const handleChangeExamDate = useCallback((date: string | null) => {
    setState((prev) => {
      const c = prev.activeCountry;
      return {
        ...prev,
        progressByCountry: {
          ...prev.progressByCountry,
          [c]: { ...prev.progressByCountry[c], examDate: date },
        },
      };
    });
    if (date) {
      showToastMessage(`Exam date set for ${COUNTRY_META[state.activeCountry].shortName}.`);
    }
  }, [state.activeCountry, showToastMessage]);

  const handleSaveMissedQuestions = useCallback((questions: QuestionRow[]) => {
    if (questions.length === 0) return;
    setState((prev) => {
      let updatedWrong = [...prev.wrongAnswers];
      const nowIso = new Date().toISOString();
      for (const q of questions) {
        const existingIdx = updatedWrong.findIndex((w) => w.questionId === q.id);
        if (existingIdx !== -1) {
          const item = updatedWrong[existingIdx];
          updatedWrong[existingIdx] = {
            ...item,
            wrongCount: item.wrongCount + 1,
            lastMissedAt: nowIso,
          };
        } else {
          updatedWrong = [
            { questionId: q.id, country: q.Country, wrongCount: 1, lastMissedAt: nowIso },
            ...updatedWrong,
          ];
        }
      }
      return { ...prev, wrongAnswers: updatedWrong };
    });
    showToastMessage(`Saved ${questions.length} missed questions to Wrong Answers Log.`);
  }, [showToastMessage]);

  const handleSelectUILanguage = (code: UILanguageCode) => {
    const meta = UI_LANGUAGE_MAP[code];
    setState((prev) => ({
      ...prev,
      uiLanguage: code,
      preferredLang: meta.explanationSync ?? prev.preferredLang,
    }));
    setShowLanguageModal(false);
    showToastMessage(`${meta.nativeName} (${meta.englishName})`);
  };

  const handleSubmitSupportTicket = (
    payload: Omit<SupportTicket, 'id' | 'createdAt'>
  ): string => {
    const id = `WK-${1000 + state.supportTickets.length + 1}`;
    const entry: SupportTicket = {
      ...payload,
      id,
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({
      ...prev,
      supportTickets: [entry, ...prev.supportTickets].slice(0, 20),
    }));
    showToastMessage(`Support ticket ${id} submitted.`);
    return id;
  };

  const handleUnlockPro = (plan: ProPlanId) => {
    setState((prev) => ({
      ...prev,
      proStatus: {
        isPro: true,
        plan,
        unlockedAt: new Date().toISOString(),
      },
    }));
    setShowProModal(false);
    const label =
      plan === 'monthly'
        ? 'Monthly Pass ($6.99/mo)'
        : plan === 'annual'
          ? 'Annual Pass ($19.99/yr)'
          : 'Lifetime Access ($29.99)';
    showToastMessage(`WALLKENO Pro unlocked — ${label}. All ads hidden!`);
  };

  const handleRestoreDemoPro = () => {
    setState((prev) => ({
      ...prev,
      proStatus: {
        isPro: true,
        plan: prev.proStatus.plan || 'lifetime',
        unlockedAt: new Date().toISOString(),
      },
    }));
    setShowProModal(false);
    showToastMessage('Demo Pro Unlock restored. All 3 countries & ad-free mode active!');
  };

  const handleToggleDemoPro = (enable: boolean) => {
    setState((prev) => ({
      ...prev,
      proStatus: enable
        ? {
            isPro: true,
            plan: prev.proStatus.plan || 'lifetime',
            unlockedAt: new Date().toISOString(),
          }
        : {
            isPro: false,
            plan: null,
            unlockedAt: null,
          },
    }));
    showToastMessage(
      enable
        ? 'WALLKENO Pro Demo Mode enabled — ads hidden.'
        : 'Switched back to Free Tier — AdSense slots visible.'
    );
  };

  const handleRevertFree = () => {
    setState((prev) => ({
      ...prev,
      proStatus: {
        isPro: false,
        plan: null,
        unlockedAt: null,
      },
    }));
    setShowProModal(false);
    showToastMessage('Switched back to Free Tier (with ads).');
  };

  const handleAnswerRecorded = useCallback((question: QuestionRow, isCorrect: boolean) => {
    setState((prev) => {
      const c = question.Country;
      const cp = prev.progressByCountry[c];
      const answeredIds = cp.answeredIds.includes(question.id)
        ? cp.answeredIds
        : [...cp.answeredIds, question.id];
      const correctIds =
        isCorrect && !cp.correctIds.includes(question.id)
          ? [...cp.correctIds, question.id]
          : cp.correctIds;

      const updatedProgress = {
        ...prev.progressByCountry,
        [c]: {
          ...cp,
          answeredIds,
          correctIds,
          attempts: cp.attempts + 1,
          correctCount: cp.correctCount + (isCorrect ? 1 : 0),
        },
      };

      let updatedWrong = prev.wrongAnswers;
      if (!isCorrect) {
        const existing = prev.wrongAnswers.find((w) => w.questionId === question.id);
        if (existing) {
          updatedWrong = prev.wrongAnswers.map((w) =>
            w.questionId === question.id
              ? { ...w, wrongCount: w.wrongCount + 1, lastMissedAt: new Date().toISOString() }
              : w
          );
        } else {
          updatedWrong = [
            {
              questionId: question.id,
              country: c,
              wrongCount: 1,
              lastMissedAt: new Date().toISOString(),
            },
            ...prev.wrongAnswers,
          ];
        }
      } else {
        // Remove resolved question from Wrong Answers Log when answered correctly
        updatedWrong = prev.wrongAnswers.filter((w) => w.questionId !== question.id);
      }

      const streak = computeStreakUpdate(prev);

      return {
        ...prev,
        progressByCountry: updatedProgress,
        wrongAnswers: updatedWrong,
        activeDates: streak.activeDates,
        streakCount: streak.streakCount,
        lastPracticeDate: streak.lastPracticeDate,
      };
    });
  }, []);

  const handleQuizComplete = useCallback(
    (result: {
      score: number;
      total: number;
      passed: boolean;
      durationSeconds: number;
      mode: QuizSessionConfig['mode'];
      label: string;
    }) => {
      setState((prev) => {
        const c = prev.activeCountry;
        const cp = prev.progressByCountry[c];
        const incMock = result.mode === 'mock' ? 1 : 0;
        const entry = {
          id: `quiz-${Date.now()}`,
          country: c,
          mode: result.mode,
          label: result.label,
          score: result.score,
          total: result.total,
          passed: result.passed,
          date: new Date().toISOString(),
          durationSeconds: result.durationSeconds,
        };
        return {
          ...prev,
          progressByCountry: {
            ...prev.progressByCountry,
            [c]: { ...cp, mockTestsCount: cp.mockTestsCount + incMock },
          },
          mockHistory: [entry, ...prev.mockHistory].slice(0, 30),
        };
      });
      // Open the 5-star Rate WALLKENO feedback modal cleanly after finishing a quiz
      window.setTimeout(() => {
        setShowRateModal(true);
      }, 450);
    },
    []
  );

  const startDaily10 = () => {
    const qs = buildDaily10Questions(state.activeCountry, allQuestions, state);
    setActiveQuiz({
      mode: 'daily10',
      title: 'Daily 10 Targeted Challenge',
      subtitle: `${COUNTRY_META[state.activeCountry].name} priority set`,
      questions: qs,
      passThreshold: Math.ceil(qs.length * 0.75),
    });
  };

  const startMockTest = () => {
    const meta = COUNTRY_META[state.activeCountry];
    // Shuffle the loaded country bank
    const pool = [...countryQuestions].sort(() => Math.random() - 0.5);
    const useOfficialTarget = pool.length >= meta.mockTotalQuestions;
    const questions = useOfficialTarget ? pool.slice(0, meta.mockTotalQuestions) : pool;
    const passThreshold = useOfficialTarget
      ? meta.mockPassScore
      : Math.max(1, Math.ceil(questions.length * (meta.mockPassScore / meta.mockTotalQuestions)));

    setActiveQuiz({
      mode: 'mock',
      title: `${meta.shortName} Official Mock Test`,
      subtitle: meta.questionBankLabel,
      questions,
      passThreshold,
      timeLimitSeconds: meta.mockDurationMinutes * 60,
    });
  };

  const startWrongReview = () => {
    const wrongIds = new Set(countryWrongEntries.map((w) => w.questionId));
    const qs = allQuestions.filter((q) => wrongIds.has(q.id));
    if (qs.length === 0) {
      showToastMessage('No missed questions logged for this country yet.');
      return;
    }
    setActiveQuiz({
      mode: 'wrong',
      title: 'Wrong Answers Review',
      subtitle: `${qs.length} missed questions`,
      questions: qs,
      passThreshold: qs.length,
    });
  };

  const startCategoryQuiz = (category: string, questions: QuestionRow[]) => {
    if (questions.length === 0) return;
    setActiveQuiz({
      mode: 'category',
      title: category,
      subtitle: `${COUNTRY_META[state.activeCountry].name} module`,
      questions,
      passThreshold: Math.ceil(questions.length * 0.75),
    });
  };

  const startStarredQuiz = () => {
    const starredSet = new Set(state.progressByCountry[state.activeCountry].starredIds);
    const qs = countryQuestions.filter((q) => starredSet.has(q.id));
    if (qs.length === 0) {
      showToastMessage('Star questions first to quiz your bookmarked list.');
      return;
    }
    setActiveQuiz({
      mode: 'category',
      title: 'Starred Questions Review',
      subtitle: `${qs.length} bookmarked ${COUNTRY_META[state.activeCountry].shortName} questions`,
      questions: qs,
      passThreshold: Math.ceil(qs.length * 0.75),
    });
  };

  const handleToggleNotifications = async (enabled: boolean) => {
    if (enabled) {
      const perm = await requestNotificationPermission();
      setPermissionStatus(perm);
      setState((prev) => ({
        ...prev,
        notificationPrefs: { ...prev.notificationPrefs, enabled: true },
      }));
      if (perm === 'granted') {
        showToastMessage('Daily study reminders enabled.');
      } else {
        showToastMessage('In-app reminders enabled. Browser alerts require permission.');
      }
    } else {
      setState((prev) => ({
        ...prev,
        notificationPrefs: { ...prev.notificationPrefs, enabled: false },
      }));
      showToastMessage('Daily study reminders paused.');
    }
  };

  const handleSendTestNotification = async () => {
    let perm = getNotificationPermission();
    if (perm === 'default') {
      perm = await requestNotificationPermission();
      setPermissionStatus(perm);
    }

    const body = t.streakAlertBody;
    const pushed = await sendBrowserNotification('WALLKENO Study Reminder', body);

    setState((prev) => ({
      ...prev,
      notifications: [
        {
          id: `test-${Date.now()}`,
          title: 'Test Streak Alert',
          body,
          createdAt: new Date().toISOString(),
          read: false,
          type: 'streak' as const,
        },
        ...prev.notifications,
      ].slice(0, 25),
    }));

    if (pushed) {
      showToastMessage('Notification sent to your device and Notification Center.');
    } else {
      showToastMessage('Added to Notification Center. Allow browser alerts for OS push.');
    }
  };

  const handleSaveInterviewSession = (
    payload: Omit<InterviewSession, 'id' | 'date'>
  ) => {
    setState((prev) => {
      const streak = computeStreakUpdate(prev);
      return {
        ...prev,
        activeDates: streak.activeDates,
        streakCount: streak.streakCount,
        lastPracticeDate: streak.lastPracticeDate,
        interviewHistory: [
          {
            ...payload,
            id: `int-${Date.now()}`,
            date: new Date().toISOString(),
          },
          ...prev.interviewHistory,
        ].slice(0, 20),
      };
    });
  };

  // Flow gates: Splash (2s) -> Onboarding (3 slides) -> Country Selector -> Main App
  if (showSplash) {
    return <SplashScreen onComplete={() => setShowSplash(false)} />;
  }

  if (!state.onboardingComplete) {
    return (
      <OnboardingCarousel
        onGetStarted={() =>
          setState((prev) => ({ ...prev, onboardingComplete: true }))
        }
      />
    );
  }

  if (!state.countrySelectedOnce) {
    return (
      <CountrySelector
        mode="fullscreen"
        selectedCountry={state.activeCountry}
        onSelect={handleSelectCountry}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#0B1020] text-[#F1F5F9] flex flex-col">
      <Header
        activeCountry={state.activeCountry}
        uiLanguage={state.uiLanguage}
        unreadCount={unreadCount}
        isPro={state.proStatus.isPro}
        onOpenCountryPicker={() => setShowCountryModal(true)}
        onOpenLanguagePicker={() => setShowLanguageModal(true)}
        onOpenSupport={() => setShowSupportModal(true)}
        onOpenPro={() => setShowProModal(true)}
        onOpenNotifications={() => setShowNotifications(true)}
        onLogoClick={() => {
          setActiveQuiz(null);
          setActiveTab('home');
        }}
      />

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-24">
        {activeQuiz ? (
          <QuizEngine
            session={activeQuiz}
            activeCountry={state.activeCountry}
            preferredLang={state.preferredLang}
            starredIds={state.progressByCountry[state.activeCountry].starredIds}
            isPro={state.proStatus.isPro}
            onOpenPro={() => setShowProModal(true)}
            onToggleStar={handleToggleStar}
            onChangeLang={handleChangeLang}
            onAnswerRecorded={handleAnswerRecorded}
            onComplete={handleQuizComplete}
            onExit={() => setActiveQuiz(null)}
          />
        ) : (
          <>
            {activeTab === 'home' && (
              <HomeDashboard
                activeCountry={state.activeCountry}
                progress={state.progressByCountry[state.activeCountry]}
                countryQuestions={countryQuestions}
                wrongCount={countryWrongEntries.length}
                streakCount={state.streakCount}
                activeDates={state.activeDates}
                isPro={state.proStatus.isPro}
                t={t}
                onChangeExamDate={handleChangeExamDate}
                onStartDaily10={startDaily10}
                onReviewWrong={startWrongReview}
                onStartMock={startMockTest}
                onNavigate={setActiveTab}
                onOpenCountryPicker={() => setShowCountryModal(true)}
                onOpenPro={() => setShowProModal(true)}
              />
            )}

            {activeTab === 'learn' && (
              <LearnView
                activeCountry={state.activeCountry}
                countryQuestions={countryQuestions}
                progress={state.progressByCountry[state.activeCountry]}
                wrongIds={countryWrongEntries.map((w) => w.questionId)}
                preferredLang={state.preferredLang}
                t={t}
                onChangeLang={handleChangeLang}
                onToggleStar={handleToggleStar}
                onMarkFlashcard={handleMarkFlashcard}
                onStartCategoryQuiz={startCategoryQuiz}
                onStartStarredQuiz={startStarredQuiz}
              />
            )}

            {activeTab === 'practice' && (
              <PracticeView
                activeCountry={state.activeCountry}
                countryQuestions={countryQuestions}
                wrongEntries={state.wrongAnswers}
                starredIds={state.progressByCountry[state.activeCountry].starredIds}
                mockHistory={state.mockHistory}
                preferredLang={state.preferredLang}
                t={t}
                onChangeLang={handleChangeLang}
                onToggleStar={handleToggleStar}
                onStartMock={startMockTest}
                onStartDaily10={startDaily10}
                onReviewWrong={startWrongReview}
                onStartStarredQuiz={startStarredQuiz}
                onClearWrongLog={() => {
                  setState((prev) => ({
                    ...prev,
                    wrongAnswers: prev.wrongAnswers.filter(
                      (w) => w.country !== prev.activeCountry
                    ),
                  }));
                  showToastMessage('Wrong answers log cleared.');
                }}
                onStartCategoryQuiz={startCategoryQuiz}
              />
            )}

            {activeTab === 'interview' && (
              <InterviewView
                activeCountry={state.activeCountry}
                countryQuestions={countryQuestions}
                preferredLang={state.preferredLang}
                uiLanguage={state.uiLanguage}
                interviewHistory={state.interviewHistory}
                t={t}
                onSaveSession={handleSaveInterviewSession}
                onSaveMissedQuestions={handleSaveMissedQuestions}
              />
            )}

            {activeTab === 'profile' && (
              <ProfileView
                activeCountry={state.activeCountry}
                preferredLang={state.preferredLang}
                uiLanguage={state.uiLanguage}
                t={t}
                notificationPrefs={state.notificationPrefs}
                permissionStatus={permissionStatus}
                customQuestionsCount={state.customQuestions.length}
                rating={state.rating}
                supportTickets={state.supportTickets}
                proStatus={state.proStatus}
                onOpenPro={() => setShowProModal(true)}
                onToggleDemoPro={handleToggleDemoPro}
                onOpenCountryPicker={() => setShowCountryModal(true)}
                onOpenLanguagePicker={() => setShowLanguageModal(true)}
                onChangeLang={handleChangeLang}
                onToggleNotifications={handleToggleNotifications}
                onChangeReminderSlot={(slot: ReminderSlot) => {
                  setState((prev) => ({
                    ...prev,
                    notificationPrefs: { ...prev.notificationPrefs, reminderSlot: slot },
                  }));
                  showToastMessage(`Reminder scheduled for ${REMINDER_SLOTS[slot].label}.`);
                }}
                onTestNotification={handleSendTestNotification}
                onImportQuestions={(qs) => {
                  setState((prev) => ({
                    ...prev,
                    customQuestions: [...prev.customQuestions, ...qs],
                  }));
                  showToastMessage(`Added ${qs.length} questions from your sheet.`);
                }}
                onClearCustomQuestions={() =>
                  setState((prev) => ({ ...prev, customQuestions: [] }))
                }
                onSubmitSupportTicket={handleSubmitSupportTicket}
                onReplayOnboarding={() =>
                  setState((prev) => ({ ...prev, onboardingComplete: false }))
                }
                onOpenRateModal={() => setShowRateModal(true)}
                onResetAllProgress={() => {
                  const fresh = createInitialState();
                  fresh.onboardingComplete = true;
                  fresh.countrySelectedOnce = true;
                  fresh.activeCountry = state.activeCountry;
                  fresh.uiLanguage = state.uiLanguage;
                  setState(fresh);
                  setActiveQuiz(null);
                  showToastMessage('All local study progress has been reset.');
                }}
              />
            )}
          </>
        )}
      </main>

      <BottomNav
        activeTab={activeTab}
        t={t}
        onChange={(tab) => {
          setActiveQuiz(null);
          setActiveTab(tab);
        }}
      />

      {/* Global 22-Language Switcher Modal */}
      <LanguagePickerModal
        open={showLanguageModal}
        selected={state.uiLanguage}
        t={t}
        onSelect={handleSelectUILanguage}
        onClose={() => setShowLanguageModal(false)}
      />

      {/* Dedicated Help & Support Center Modal */}
      <SupportCenterModal
        open={showSupportModal}
        activeCountry={state.activeCountry}
        t={t}
        tickets={state.supportTickets}
        onSubmitTicket={handleSubmitSupportTicket}
        onClose={() => setShowSupportModal(false)}
      />

      {/* WALLKENO Pro Subscription Modal */}
      <ProUpgradeModal
        open={showProModal}
        proStatus={state.proStatus}
        onUnlockPro={handleUnlockPro}
        onRestoreDemoPro={handleRestoreDemoPro}
        onRevertFree={handleRevertFree}
        onClose={() => setShowProModal(false)}
      />

      {/* Country Switcher Modal */}
      {showCountryModal && (
        <CountrySelector
          mode="modal"
          selectedCountry={state.activeCountry}
          onSelect={handleSelectCountry}
          onClose={() => setShowCountryModal(false)}
        />
      )}

      {/* Notification Center Drawer */}
      <NotificationDrawer
        open={showNotifications}
        notifications={state.notifications}
        prefs={state.notificationPrefs}
        onClose={() => setShowNotifications(false)}
        onMarkAllRead={() =>
          setState((prev) => ({
            ...prev,
            notifications: prev.notifications.map((n) => ({ ...n, read: true })),
          }))
        }
        onClearAll={() => setState((prev) => ({ ...prev, notifications: [] }))}
        onSendTestNotification={handleSendTestNotification}
        onOpenSettings={() => {
          setActiveQuiz(null);
          setActiveTab('profile');
        }}
      />

      {/* 5-Star Rating Modal */}
      <RateModal
        open={showRateModal}
        initialStars={state.rating?.stars ?? 5}
        initialComment={state.rating?.comment ?? ''}
        onClose={() => setShowRateModal(false)}
        onSubmit={(stars, comment) => {
          setState((prev) => ({
            ...prev,
            rating: { stars, comment, submittedAt: new Date().toISOString() },
            hasSeenRatingModal: true,
          }));
          setShowRateModal(false);
          showToastMessage(`Thank you for rating WALLKENO ${stars}/5!`);
        }}
      />

      {/* Offline Indicator */}
      {!isOnline && (
        <div className="fixed bottom-20 left-4 z-50 flex items-center gap-2 rounded-xl bg-amber-600/95 px-3.5 py-2 text-xs font-semibold text-white shadow-lg">
          <WifiOff className="w-3.5 h-3.5" />
          Offline Mode — Saved data active
        </div>
      )}

      {/* Toast Feedback */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-20 right-4 left-4 sm:left-auto sm:max-w-sm z-50 rounded-xl bg-[#111827] border border-[#3B82F6]/45 px-4 py-3 text-xs font-medium text-white shadow-xl animate-fade-in"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
