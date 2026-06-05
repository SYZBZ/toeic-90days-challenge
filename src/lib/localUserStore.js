const STORAGE_PREFIX = "toeic.local.user.";

function storageKey(uid) {
  return `${STORAGE_PREFIX}${uid || "guest-local"}`;
}

function emptyState(uid) {
  return {
    uid: uid || "guest-local",
    profile: null,
    summary: null,
    history: [],
    examAttempts: [],
    mistakes: [],
    bookmarks: [],
    srs: [],
    questionPool: [],
    poolHistory: [],
    counters: {},
  };
}

function parseState(raw, uid) {
  if (!raw) return emptyState(uid);
  try {
    const parsed = JSON.parse(raw);
    return {
      ...emptyState(uid),
      ...parsed,
      uid: uid || parsed?.uid || "guest-local",
    };
  } catch {
    return emptyState(uid);
  }
}

export function readLocalUserState(uid) {
  if (typeof localStorage === "undefined") return emptyState(uid);
  return parseState(localStorage.getItem(storageKey(uid)), uid);
}

export function writeLocalUserState(uid, updater) {
  const current = readLocalUserState(uid);
  const draft = typeof structuredClone === "function"
    ? structuredClone(current)
    : JSON.parse(JSON.stringify(current));
  const next = updater(draft) || draft;

  if (typeof localStorage !== "undefined") {
    localStorage.setItem(storageKey(uid), JSON.stringify(next));
  }
  return next;
}

export function makeLocalId(prefix, counters = {}) {
  const current = Number(counters?.[prefix] || 0) + 1;
  return {
    id: `${prefix}_${current}`,
    nextCounters: {
      ...counters,
      [prefix]: current,
    },
  };
}
