import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { SYLLABUS_TOPICS, TOPIC_MAP } from '../data/syllabus';
import {
  applyMistakeAttempt,
  createInitialLearnerState,
  formatLocalDateKey,
  parseImportedState,
} from '../engine/learning';
import type {
  BeltLevel,
  CatalogView,
  ExamMode,
  ExamRecord,
  LabId,
  LearnerState,
  ToastFeedback,
  WorkspaceTab,
} from '../types';

const STORAGE_KEY = 'sigmalab_learner_state_v1';
const DEFAULT_TOPIC_ID = SYLLABUS_TOPICS[0]?.id ?? 'ch1_philosophy';

export interface ExamLaunchRequest {
  mode: ExamMode;
  chapterId?: number;
  nonce: number;
}

export interface LabLaunchRequest {
  labId: LabId;
  presetId?: string;
  nonce: number;
}

interface LearnerContextValue {
  state: LearnerState;
  activeTab: WorkspaceTab;
  setActiveTab: (tab: WorkspaceTab) => void;
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  showOnboarding: boolean;
  completeOnboarding: (belt?: BeltLevel, goToLearn?: boolean) => void;
  reopenOnboarding: () => void;
  toast: ToastFeedback | null;
  notify: (text: string, tone?: ToastFeedback['tone']) => void;
  selectedTopicId: string;
  openTopic: (topicId: string) => void;
  openBeltTrack: (belt: BeltLevel) => void;
  labLaunch: LabLaunchRequest;
  openLab: (labId: LabId, presetId?: string) => void;
  markLabVisited: (labId: LabId) => void;
  examLaunch: ExamLaunchRequest | null;
  launchExam: (mode: ExamMode, chapterId?: number) => void;
  clearExamLaunch: () => void;
  setSelectedBelt: (belt: BeltLevel | 'all') => void;
  setCatalogView: (view: CatalogView) => void;
  toggleTopicMastered: (topicId: string) => void;
  toggleTopicBookmark: (topicId: string) => void;
  updateTopicNote: (topicId: string, note: string) => void;
  recordMicroQuizAttempt: (questionId: string, isCorrect: boolean) => void;
  completeCaseGate: (caseId: string, gateId: string) => void;
  saveExamOutcome: (record: ExamRecord, wrongIds: string[], correctIds: string[]) => void;
  recordMistakeRedo: (questionId: string, isCorrect: boolean) => void;
  updateMistakeNote: (questionId: string, note: string) => void;
  exportStateJson: () => string;
  importStateJson: (raw: string) => boolean;
  resetAllProgress: () => void;
}

const LearnerContext = createContext<LearnerContextValue | null>(null);

function bumpActivity(log: Record<string, number>, amount = 1): Record<string, number> {
  const key = formatLocalDateKey();
  return { ...log, [key]: (log[key] ?? 0) + amount };
}

function hasAutostartFlag(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  } catch {
    return false;
  }
}

function loadInitialState(): LearnerState {
  if (typeof window === 'undefined') {
    return createInitialLearnerState(DEFAULT_TOPIC_ID);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialLearnerState(DEFAULT_TOPIC_ID);
    return parseImportedState(raw, DEFAULT_TOPIC_ID) ?? createInitialLearnerState(DEFAULT_TOPIC_ID);
  } catch {
    return createInitialLearnerState(DEFAULT_TOPIC_ID);
  }
}

export function LearnerProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<LearnerState>(loadInitialState);
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('home');
  const [commandOpen, setCommandOpen] = useState(false);
  const [manualOnboarding, setManualOnboarding] = useState(false);
  const [autostartSkipped] = useState<boolean>(hasAutostartFlag);
  const [toast, setToast] = useState<ToastFeedback | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  const [selectedTopicId, setSelectedTopicId] = useState<string>(
    () => state.lastActiveTopicId || DEFAULT_TOPIC_ID,
  );
  const [labLaunch, setLabLaunch] = useState<LabLaunchRequest>({
    labId: 'capability',
    presetId: 'battery_drift',
    nonce: 0,
  });
  const [examLaunch, setExamLaunch] = useState<ExamLaunchRequest | null>(null);

  const notify = useCallback((text: string, tone: ToastFeedback['tone'] = 'neutral') => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), text, tone });
    toastTimerRef.current = window.setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 2200);
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors silently
    }
  }, [state]);

  // Global Cmd/Ctrl + K spotlight search shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setCommandOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const showOnboarding = manualOnboarding || (!state.onboardingCompleted && !autostartSkipped);

  const completeOnboarding = useCallback(
    (belt?: BeltLevel, goToLearn = false) => {
      const firstForBelt = belt ? SYLLABUS_TOPICS.find((t) => t.belts.includes(belt)) : undefined;
      setManualOnboarding(false);
      setState((prev) => ({
        ...prev,
        onboardingCompleted: true,
        selectedBelt: belt ?? prev.selectedBelt,
        catalogView:
          belt === 'green'
            ? 'gb_handbook'
            : belt === 'black'
              ? 'bb_redbook'
              : belt === 'white_yellow'
                ? 'unified'
                : prev.catalogView,
        lastActiveTopicId: firstForBelt?.id ?? prev.lastActiveTopicId,
      }));
      if (firstForBelt) {
        setSelectedTopicId(firstForBelt.id);
      }
      if (goToLearn) {
        setActiveTab('learn');
      }
      if (belt) {
        const label = belt === 'green' ? '注册绿带' : belt === 'black' ? '注册黑带' : '白/黄带入门';
        notify(`已切换至「${label}」路线`, 'success');
      }
    },
    [notify],
  );

  const reopenOnboarding = useCallback(() => {
    setManualOnboarding(true);
  }, []);

  const openTopic = useCallback((topicId: string) => {
    const target = TOPIC_MAP[topicId];
    setSelectedTopicId(topicId);
    setState((prev) => {
      const nextBelt =
        target && prev.selectedBelt !== 'all' && !target.belts.includes(prev.selectedBelt)
          ? 'all'
          : prev.selectedBelt;
      const nextView =
        target && prev.catalogView === 'gb_handbook' && target.gbChapterId === undefined
          ? 'unified'
          : prev.catalogView;
      return {
        ...prev,
        selectedBelt: nextBelt,
        catalogView: nextView,
        lastActiveTopicId: topicId,
      };
    });
    setActiveTab('learn');
    setCommandOpen(false);
  }, []);

  const openBeltTrack = useCallback((belt: BeltLevel) => {
    const firstForBelt = SYLLABUS_TOPICS.find((t) => t.belts.includes(belt));
    setState((prev) => ({
      ...prev,
      selectedBelt: belt,
      catalogView: belt === 'green' ? 'gb_handbook' : belt === 'black' ? 'bb_redbook' : 'unified',
      lastActiveTopicId: firstForBelt?.id ?? prev.lastActiveTopicId,
    }));
    if (firstForBelt) setSelectedTopicId(firstForBelt.id);
    setActiveTab('learn');
    setCommandOpen(false);
  }, []);

  const markLabVisited = useCallback((labId: LabId) => {
    setState((prev) => {
      if (prev.completedLabIds.includes(labId)) return prev;
      return {
        ...prev,
        completedLabIds: [...prev.completedLabIds, labId],
        activityLog: bumpActivity(prev.activityLog, 1),
      };
    });
  }, []);

  const openLab = useCallback((labId: LabId, presetId?: string) => {
    setLabLaunch((prev) => ({ labId, presetId, nonce: prev.nonce + 1 }));
    setActiveTab('lab');
    setCommandOpen(false);
    setState((prev) => {
      if (prev.completedLabIds.includes(labId)) return prev;
      return {
        ...prev,
        completedLabIds: [...prev.completedLabIds, labId],
        activityLog: bumpActivity(prev.activityLog, 1),
      };
    });
  }, []);

  const launchExam = useCallback((mode: ExamMode, chapterId?: number) => {
    setExamLaunch({ mode, chapterId, nonce: Date.now() });
    setActiveTab('exam');
    setCommandOpen(false);
  }, []);

  const clearExamLaunch = useCallback(() => {
    setExamLaunch(null);
  }, []);

  const setSelectedBelt = useCallback((belt: BeltLevel | 'all') => {
    setState((prev) => ({ ...prev, selectedBelt: belt }));
  }, []);

  const setCatalogView = useCallback((view: CatalogView) => {
    setState((prev) => ({ ...prev, catalogView: view }));
  }, []);

  const toggleTopicMastered = useCallback(
    (topicId: string) => {
      let becameMastered = false;
      setState((prev) => {
        const exists = prev.masteredTopicIds.includes(topicId);
        becameMastered = !exists;
        const next = exists
          ? prev.masteredTopicIds.filter((id) => id !== topicId)
          : [...prev.masteredTopicIds, topicId];
        return {
          ...prev,
          masteredTopicIds: next,
          activityLog: exists ? prev.activityLog : bumpActivity(prev.activityLog, 1),
        };
      });
      notify(becameMastered ? '已标记为掌握' : '已取消掌握标记', becameMastered ? 'success' : 'neutral');
    },
    [notify],
  );

  const toggleTopicBookmark = useCallback(
    (topicId: string) => {
      let added = false;
      setState((prev) => {
        const exists = prev.bookmarkedTopicIds.includes(topicId);
        added = !exists;
        return {
          ...prev,
          bookmarkedTopicIds: exists
            ? prev.bookmarkedTopicIds.filter((id) => id !== topicId)
            : [...prev.bookmarkedTopicIds, topicId],
        };
      });
      notify(added ? '已加入收藏' : '已取消收藏', 'neutral');
    },
    [notify],
  );

  const updateTopicNote = useCallback((topicId: string, note: string) => {
    setState((prev) => ({
      ...prev,
      topicNotes: {
        ...prev.topicNotes,
        [topicId]: note,
      },
    }));
  }, []);

  const recordMicroQuizAttempt = useCallback((questionId: string, isCorrect: boolean) => {
    setState((prev) => {
      const updated = applyMistakeAttempt(prev.mistakes[questionId], questionId, isCorrect);
      const nextMistakes = updated
        ? { ...prev.mistakes, [questionId]: updated }
        : prev.mistakes;
      return {
        ...prev,
        mistakes: nextMistakes,
        activityLog: bumpActivity(prev.activityLog, 1),
      };
    });
  }, []);

  const completeCaseGate = useCallback(
    (caseId: string, gateId: string) => {
      setState((prev) => {
        const existing = prev.completedCaseGates[caseId] ?? [];
        if (existing.includes(gateId)) return prev;
        return {
          ...prev,
          completedCaseGates: {
            ...prev.completedCaseGates,
            [caseId]: [...existing, gateId],
          },
          activityLog: bumpActivity(prev.activityLog, 2),
        };
      });
      notify('关口已签核通过', 'success');
    },
    [notify],
  );

  const saveExamOutcome = useCallback(
    (record: ExamRecord, wrongIds: string[], correctIds: string[]) => {
      const nowIso = record.timestamp;
      setState((prev) => {
        const nextMistakes = { ...prev.mistakes };
        for (const qid of wrongIds) {
          const updated = applyMistakeAttempt(nextMistakes[qid], qid, false, nowIso);
          if (updated) nextMistakes[qid] = updated;
        }
        for (const qid of correctIds) {
          if (nextMistakes[qid]) {
            const updated = applyMistakeAttempt(nextMistakes[qid], qid, true, nowIso);
            if (updated) nextMistakes[qid] = updated;
          }
        }
        return {
          ...prev,
          examHistory: [record, ...prev.examHistory].slice(0, 50),
          mistakes: nextMistakes,
          activityLog: bumpActivity(prev.activityLog, Math.max(2, Math.min(8, Math.ceil(record.totalCount / 5)))),
        };
      });
    },
    [],
  );

  const recordMistakeRedo = useCallback(
    (questionId: string, isCorrect: boolean) => {
      setState((prev) => {
        const updated = applyMistakeAttempt(prev.mistakes[questionId], questionId, isCorrect);
        if (!updated) return prev;
        return {
          ...prev,
          mistakes: {
            ...prev.mistakes,
            [questionId]: updated,
          },
          activityLog: bumpActivity(prev.activityLog, 1),
        };
      });
      notify(isCorrect ? '重做答对' : '再看一眼解析', isCorrect ? 'success' : 'warn');
    },
    [notify],
  );

  const updateMistakeNote = useCallback((questionId: string, note: string) => {
    setState((prev) => {
      const existing = prev.mistakes[questionId];
      if (!existing) return prev;
      return {
        ...prev,
        mistakes: {
          ...prev.mistakes,
          [questionId]: { ...existing, note },
        },
      };
    });
  }, []);

  const exportStateJson = useCallback(() => JSON.stringify(state, null, 2), [state]);

  const importStateJson = useCallback(
    (raw: string) => {
      const parsed = parseImportedState(raw, DEFAULT_TOPIC_ID);
      if (!parsed) {
        notify('文件格式无效', 'warn');
        return false;
      }
      setState(parsed);
      setSelectedTopicId(parsed.lastActiveTopicId);
      notify('进度已恢复', 'success');
      return true;
    },
    [notify],
  );

  const resetAllProgress = useCallback(() => {
    const fresh = {
      ...createInitialLearnerState(DEFAULT_TOPIC_ID),
      onboardingCompleted: true,
    };
    setState(fresh);
    setSelectedTopicId(DEFAULT_TOPIC_ID);
    notify('学习记录已清空', 'neutral');
  }, [notify]);

  const value = useMemo<LearnerContextValue>(
    () => ({
      state,
      activeTab,
      setActiveTab,
      commandOpen,
      setCommandOpen,
      showOnboarding,
      completeOnboarding,
      reopenOnboarding,
      toast,
      notify,
      selectedTopicId,
      openTopic,
      openBeltTrack,
      labLaunch,
      openLab,
      markLabVisited,
      examLaunch,
      launchExam,
      clearExamLaunch,
      setSelectedBelt,
      setCatalogView,
      toggleTopicMastered,
      toggleTopicBookmark,
      updateTopicNote,
      recordMicroQuizAttempt,
      completeCaseGate,
      saveExamOutcome,
      recordMistakeRedo,
      updateMistakeNote,
      exportStateJson,
      importStateJson,
      resetAllProgress,
    }),
    [
      state,
      activeTab,
      commandOpen,
      showOnboarding,
      completeOnboarding,
      reopenOnboarding,
      toast,
      notify,
      selectedTopicId,
      openTopic,
      openBeltTrack,
      labLaunch,
      openLab,
      markLabVisited,
      examLaunch,
      launchExam,
      clearExamLaunch,
      setSelectedBelt,
      setCatalogView,
      toggleTopicMastered,
      toggleTopicBookmark,
      updateTopicNote,
      recordMicroQuizAttempt,
      completeCaseGate,
      saveExamOutcome,
      recordMistakeRedo,
      updateMistakeNote,
      exportStateJson,
      importStateJson,
      resetAllProgress,
    ],
  );

  return <LearnerContext.Provider value={value}>{children}</LearnerContext.Provider>;
}

export function useLearner() {
  const ctx = useContext(LearnerContext);
  if (!ctx) throw new Error('useLearner must be used within LearnerProvider');
  return ctx;
}
