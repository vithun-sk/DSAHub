/**
 * Progress Service
 * Centralized LocalStorage persistence with safe corruption recovery, validation,
 * non-destructive legacy key migration, import/export, and clear operations.
 * All views share one canonical question state keyed by LeetCode URL slug.
 */

export const STORAGE_KEY = 'dsahub_user_state_v1';
const LEGACY_STORAGE_KEYS = ['algoatlas_user_state_v1', 'prepforge_user_state_v1'];
const SCHEMA_VERSION = 1;

export function createEmptyState() {
  return {
    version: SCHEMA_VERSION,
    updatedAt: null,
    questions: {},
    recentViewed: [],
    preferences: {
      pageSize: 100,
    },
  };
}

function sanitizeQuestionEntry(entry) {
  if (!entry || typeof entry !== 'object') return null;
  const clean = {
    solved: Boolean(entry.solved),
    solvedAt: typeof entry.solvedAt === 'string' ? entry.solvedAt : null,
    bookmarked: Boolean(entry.bookmarked),
    bookmarkedAt: typeof entry.bookmarkedAt === 'string' ? entry.bookmarkedAt : null,
    revision: Boolean(entry.revision),
    notes: typeof entry.notes === 'string' ? entry.notes : '',
  };
  if (!clean.solved && !clean.bookmarked && !clean.revision && !clean.notes) {
    return null;
  }
  return clean;
}

export function sanitizeState(raw) {
  const base = createEmptyState();
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return base;

  if (raw.questions && typeof raw.questions === 'object' && !Array.isArray(raw.questions)) {
    for (const [slug, val] of Object.entries(raw.questions)) {
      if (typeof slug !== 'string' || !slug.trim()) continue;
      const clean = sanitizeQuestionEntry(val);
      if (clean) base.questions[slug] = clean;
    }
  }

  if (Array.isArray(raw.recentViewed)) {
    base.recentViewed = raw.recentViewed
      .filter((s) => typeof s === 'string' && s.trim())
      .slice(0, 25);
  }

  if (raw.preferences && typeof raw.preferences === 'object') {
    const allowedSizes = [25, 50, 100];
    if (allowedSizes.includes(Number(raw.preferences.pageSize))) {
      base.preferences.pageSize = Number(raw.preferences.pageSize);
    }
  }

  base.updatedAt = typeof raw.updatedAt === 'string' ? raw.updatedAt : null;
  return base;
}

export function loadProgressState() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      // Seamless non-destructive migration from prior brand keys
      for (const legacyKey of LEGACY_STORAGE_KEYS) {
        const legacy = window.localStorage.getItem(legacyKey);
        if (legacy) {
          const parsedLegacy = JSON.parse(legacy);
          const migrated = sanitizeState(parsedLegacy);
          window.localStorage.setItem(STORAGE_KEY, JSON.stringify(migrated));
          return { state: migrated, recovered: false };
        }
      }
      return { state: createEmptyState(), recovered: false };
    }
    const parsed = JSON.parse(raw);
    return { state: sanitizeState(parsed), recovered: false };
  } catch {
    return { state: createEmptyState(), recovered: true };
  }
}

export function saveProgressState(state) {
  try {
    const payload = {
      ...state,
      version: SCHEMA_VERSION,
      updatedAt: new Date().toISOString(),
    };
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function clearProgressStorage() {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    for (const legacyKey of LEGACY_STORAGE_KEYS) {
      window.localStorage.removeItem(legacyKey);
    }
    return true;
  } catch {
    return false;
  }
}

export function buildExportPayload(state) {
  return JSON.stringify(
    {
      app: 'DSAHub',
      exportedAt: new Date().toISOString(),
      version: SCHEMA_VERSION,
      data: state,
    },
    null,
    2
  );
}

export function parseImportPayload(jsonText) {
  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, error: 'Invalid JSON file. Please select a valid DSAHub backup.' };
  }
  const candidate = parsed && parsed.data && typeof parsed.data === 'object' ? parsed.data : parsed;
  if (!candidate || typeof candidate !== 'object' || Array.isArray(candidate)) {
    return { ok: false, error: 'Unrecognized backup format.' };
  }
  if (!('questions' in candidate)) {
    return { ok: false, error: 'Backup does not contain a valid "questions" progress field.' };
  }
  return { ok: true, state: sanitizeState(candidate) };
}
