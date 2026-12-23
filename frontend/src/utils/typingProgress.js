const STORAGE_KEY = "typingAppProgress";
const PRACTICE_STORAGE_KEY = "typingAppPracticeStats";

const REQUIRED_PLAYS = 75;
const PROGRESS_STEP = 100 / REQUIRED_PLAYS;
const UNLOCK_THRESHOLD = 80;

export const LEVEL_ORDER = [
  "level1", "level2", "level3", "level4", "level5", "level6", "level7",
];

function getDefaultProgress() {
  const data = { bestWpm: 0 }; // overall best WPM, shown in learning mode
  LEVEL_ORDER.forEach((key) => {
    data[key] = { plays: 0, progress: 0, credits: 0 };
  });
  return data;
}

export function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultProgress();
    return { ...getDefaultProgress(), ...JSON.parse(raw) };
  } catch {
    return getDefaultProgress();
  }
}

export function saveProgress(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

export function isLevelUnlocked(progressData, levelKey) {
  const index = LEVEL_ORDER.indexOf(levelKey);
  if (index <= 0) return true;
  const prevKey = LEVEL_ORDER[index - 1];
  return progressData[prevKey].progress >= UNLOCK_THRESHOLD;
}

export function recordAttempt(progressData, levelKey, { wpm, accuracy }) {
  const creditsEarned = Math.max(1, Math.round((wpm * accuracy) / 100));
  const current = progressData[levelKey] ?? { plays: 0, progress: 0, credits: 0 };

  const updated = {
    ...progressData,
    bestWpm: Math.max(progressData.bestWpm ?? 0, wpm),
    [levelKey]: {
      plays: current.plays + 1,
      progress: Math.min(100, Math.round(current.progress + PROGRESS_STEP)),
      credits: current.credits + creditsEarned,
    },
  };
  return { updated, creditsEarned };
}

export function getTotalCredits(progressData) {
  // must loop over LEVEL_ORDER, not Object.values — progressData now also holds "bestWpm" (a number, not a level object)
  return LEVEL_ORDER.reduce((sum, key) => sum + (progressData[key]?.credits ?? 0), 0);
}

// ---------------- Practice mode (separate from level progress) ----------------

// weakKeys: { "e": 6.4, "T": 2.4, ... } = how much trouble each key has caused recently
function getDefaultPracticeStats() {
  return { highestWpm: 0, highestAccuracy: 0, weakKeys: {}, history: [] };
}

export function loadPracticeStats() {
  try {
    const raw = localStorage.getItem(PRACTICE_STORAGE_KEY);
    if (!raw) return getDefaultPracticeStats();
    const merged = { ...getDefaultPracticeStats(), ...JSON.parse(raw) };
    if (!merged.weakKeys || typeof merged.weakKeys !== "object") merged.weakKeys = {};
    if (!Array.isArray(merged.history)) merged.history = [];
    return merged;
  } catch {
    return getDefaultPracticeStats();
  }
}

export function savePracticeStats(data) {
  localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(data));
}

// every test, old weak-key scores fade a little, so a key you have fixed drops off
// the list by itself (a key with score 5 is gone after ~11 clean tests)
const WEAK_KEY_DECAY = 0.8;
const WEAK_KEY_MIN = 0.5;

export function recordPracticeAttempt(stats, { wpm, accuracy, weakKeys = [] }) {
  const merged = {};
  Object.entries(stats.weakKeys || {}).forEach(([char, score]) => {
    const faded = score * WEAK_KEY_DECAY;
    if (faded >= WEAK_KEY_MIN) merged[char] = faded;
  });
  weakKeys.forEach(({ char, count }) => {
    if (char === " ") return; // a drill on the space bar makes no sense
    merged[char] = (merged[char] || 0) + count;
  });
  Object.keys(merged).forEach((char) => {
    merged[char] = Math.round(merged[char] * 100) / 100;
  });

  return {
    ...stats,
    highestWpm: Math.max(stats.highestWpm, wpm),
    highestAccuracy: Math.max(stats.highestAccuracy, accuracy),
    weakKeys: merged,
    // last 20 tests, used for the "last 10 tests" chart on the result screen
    history: [...(stats.history || []), { wpm, accuracy, at: Date.now() }].slice(-20),
  };
}