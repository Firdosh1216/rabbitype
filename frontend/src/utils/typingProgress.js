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

function getDefaultPracticeStats() {
  return { highestWpm: 0, highestAccuracy: 0 };
}

export function loadPracticeStats() {
  try {
    const raw = localStorage.getItem(PRACTICE_STORAGE_KEY);
    if (!raw) return getDefaultPracticeStats();
    return { ...getDefaultPracticeStats(), ...JSON.parse(raw) };
  } catch {
    return getDefaultPracticeStats();
  }
}

export function savePracticeStats(data) {
  localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(data));
}

export function recordPracticeAttempt(stats, { wpm, accuracy }) {
  return {
    highestWpm: Math.max(stats.highestWpm, wpm),
    highestAccuracy: Math.max(stats.highestAccuracy, accuracy),
  };
}