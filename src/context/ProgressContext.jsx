import { createContext, useContext, useState, useCallback, useEffect, useMemo } from 'react';
import {
  STORAGE_KEY,
  loadProgressState,
  saveProgressState,
  clearProgressStorage,
  createEmptyState,
  buildExportPayload,
  parseImportPayload,
} from '../services/progressService.js';

const ProgressContext = createContext(null);

const EMPTY_Q = Object.freeze({
  solved: false,
  solvedAt: null,
  bookmarked: false,
  bookmarkedAt: null,
  revision: false,
  notes: '',
});

export function ProgressProvider({ children }) {
  const [{ state, recovered }] = useState(() => loadProgressState());
  const [progress, setProgress] = useState(state);
  const [storageWarning, setStorageWarning] = useState(
    recovered ? 'Previous local progress data was unreadable and has been safely reset.' : null
  );

  // Sync across tabs via storage event
  useEffect(() => {
    function handleStorage(e) {
      if (e.key === STORAGE_KEY) {
        const next = loadProgressState();
        setProgress(next.state);
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const updateState = useCallback((updater) => {
    setProgress((prev) => {
      const next = updater(prev);
      saveProgressState(next);
      return next;
    });
  }, []);

  const getQuestionState = useCallback(
    (slug) => progress.questions[slug] || EMPTY_Q,
    [progress.questions]
  );

  const mutateQuestion = useCallback(
    (slug, mutator) => {
      updateState((prev) => {
        const cur = prev.questions[slug] || EMPTY_Q;
        const nextEntry = mutator(cur);
        const nextQuestions = { ...prev.questions };
        if (!nextEntry.solved && !nextEntry.bookmarked && !nextEntry.revision && !nextEntry.notes) {
          delete nextQuestions[slug];
        } else {
          nextQuestions[slug] = nextEntry;
        }
        return { ...prev, questions: nextQuestions };
      });
    },
    [updateState]
  );

  const toggleSolved = useCallback(
    (slug) => {
      mutateQuestion(slug, (cur) => {
        const nextSolved = !cur.solved;
        return {
          ...cur,
          solved: nextSolved,
          solvedAt: nextSolved ? new Date().toISOString() : null,
        };
      });
    },
    [mutateQuestion]
  );

  const toggleBookmark = useCallback(
    (slug) => {
      mutateQuestion(slug, (cur) => {
        const nextBookmarked = !cur.bookmarked;
        return {
          ...cur,
          bookmarked: nextBookmarked,
          bookmarkedAt: nextBookmarked ? new Date().toISOString() : null,
        };
      });
    },
    [mutateQuestion]
  );

  const toggleRevision = useCallback(
    (slug) => {
      mutateQuestion(slug, (cur) => ({ ...cur, revision: !cur.revision }));
    },
    [mutateQuestion]
  );

  const saveQuestionNotes = useCallback(
    (slug, notes) => {
      const cleanNotes = typeof notes === 'string' ? notes : '';
      mutateQuestion(slug, (cur) => ({ ...cur, notes: cleanNotes }));
    },
    [mutateQuestion]
  );

  const markQuestionViewed = useCallback(
    (slug) => {
      if (!slug) return;
      updateState((prev) => {
        if (prev.recentViewed[0] === slug) return prev;
        const filtered = prev.recentViewed.filter((s) => s !== slug);
        return { ...prev, recentViewed: [slug, ...filtered].slice(0, 25) };
      });
    },
    [updateState]
  );

  const exportProgress = useCallback(() => buildExportPayload(progress), [progress]);

  const importProgress = useCallback((jsonText) => {
    const result = parseImportPayload(jsonText);
    if (result.ok) {
      setProgress(result.state);
      saveProgressState(result.state);
      setStorageWarning(null);
    }
    return result;
  }, []);

  const clearAllProgress = useCallback(() => {
    const empty = createEmptyState();
    setProgress(empty);
    clearProgressStorage();
    setStorageWarning(null);
  }, []);

  // Precomputed fast Sets & summary counts derived from single source of truth
  const derived = useMemo(() => {
    const solvedSet = new Set();
    const bookmarkedSet = new Set();
    const revisionSet = new Set();
    const notesSet = new Set();
    const recentlySolved = [];

    for (const [slug, entry] of Object.entries(progress.questions)) {
      if (entry.solved) {
        solvedSet.add(slug);
        recentlySolved.push({ slug, solvedAt: entry.solvedAt || '' });
      }
      if (entry.bookmarked) bookmarkedSet.add(slug);
      if (entry.revision) revisionSet.add(slug);
      if (entry.notes && entry.notes.trim().length > 0) notesSet.add(slug);
    }

    recentlySolved.sort((a, b) => (b.solvedAt || '').localeCompare(a.solvedAt || ''));

    return {
      solvedSet,
      bookmarkedSet,
      revisionSet,
      notesSet,
      solvedCount: solvedSet.size,
      bookmarkedCount: bookmarkedSet.size,
      revisionCount: revisionSet.size,
      notesCount: notesSet.size,
      recentlySolved,
    };
  }, [progress.questions]);

  const value = useMemo(
    () => ({
      progress,
      storageWarning,
      dismissStorageWarning: () => setStorageWarning(null),
      getQuestionState,
      toggleSolved,
      toggleBookmark,
      toggleRevision,
      saveQuestionNotes,
      markQuestionViewed,
      exportProgress,
      importProgress,
      clearAllProgress,
      ...derived,
    }),
    [
      progress,
      storageWarning,
      getQuestionState,
      toggleSolved,
      toggleBookmark,
      toggleRevision,
      saveQuestionNotes,
      markQuestionViewed,
      exportProgress,
      importProgress,
      clearAllProgress,
      derived,
    ]
  );

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) throw new Error('useProgress must be used inside ProgressProvider');
  return ctx;
}
