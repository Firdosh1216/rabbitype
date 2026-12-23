import { level1, level2, level3, level4, level5, level6, level7 } from "../typing-data/data";

// ---------------- Practice mode: difficulty + endless text ----------------

export const DIFFICULTIES = [
  { key: "mixed", label: "Mixed (all)" },
  { key: "lowercase", label: "Lowercase" },
  { key: "punctuation", label: "Punctuation" },
  { key: "capitals", label: "Capitals" },
  { key: "symbols", label: "Numbers & symbols" },
];

const DIFFICULTY_KEY = "typingAppPracticeDifficulty";

// which kind of characters a passage needs
//   1 = only a-z and spaces
//   2 = + basic punctuation  , . ' ! ? ; : " -
//   3 = + capital letters
//   4 = anything else (digits, symbols)
function getPassageTier(t) {
  if (/^[a-z ]+$/.test(t)) return 1;
  if (/^[a-z ,.'!?;:"\-]+$/.test(t)) return 2;
  if (/^[A-Za-z ,.'!?;:"\-]+$/.test(t)) return 3;
  return 4;
}

const ALL_PASSAGES = [level1, level2, level3, level4, level5, level6, level7].flat();

const POOLS = {
  mixed: ALL_PASSAGES,
  lowercase: ALL_PASSAGES.filter((t) => getPassageTier(t) === 1),
  punctuation: ALL_PASSAGES.filter((t) => getPassageTier(t) === 2),
  capitals: ALL_PASSAGES.filter((t) => getPassageTier(t) === 3),
  symbols: ALL_PASSAGES.filter((t) => getPassageTier(t) === 4),
};

// ~200 WPM. The text is built long enough that nobody can run out of it before the timer does.
const MAX_CHARS_PER_SECOND = 17;

function shuffled(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

// Joins random passages (no repeats until the whole pool has been used) until there is
// enough text to keep the user typing for the whole timer.
export function buildPracticeText(timerSeconds, difficulty = "mixed") {
  const pool = POOLS[difficulty]?.length ? POOLS[difficulty] : POOLS.mixed;
  const needed = timerSeconds * MAX_CHARS_PER_SECOND;

  const parts = [];
  let length = 0;
  let queue = [];
  while (length < needed) {
    if (queue.length === 0) queue = shuffled(pool);
    const next = queue.pop();
    parts.push(next);
    length += next.length + 1;
  }
  return parts.join(" ");
}

export function loadDifficulty() {
  try {
    const saved = localStorage.getItem(DIFFICULTY_KEY);
    return DIFFICULTIES.some((d) => d.key === saved) ? saved : "mixed";
  } catch {
    return "mixed";
  }
}

export function saveDifficulty(key) {
  try {
    localStorage.setItem(DIFFICULTY_KEY, key);
  } catch {
    /* storage blocked: the choice just won't be remembered */
  }
}

// ---------------- Weak-keys drill ----------------

// strongest weak keys first: [{ char, score }]
export function getWeakKeyList(weakKeys = {}, limit = 8) {
  return Object.entries(weakKeys)
    .filter(([char, score]) => char !== " " && score > 0)
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([char, score]) => ({ char, score }));
}

const ALL_WORDS = [...new Set(ALL_PASSAGES.flatMap((t) => t.split(" ")).filter(Boolean))];

// Text made of real words from the passages, picked by how many weak keys they contain
// (the worse the key, the more often its words come up).
// Returns null when no word contains any weak key, so the caller can fall back to normal text.
export function buildWeakKeyDrill(timerSeconds, weakKeys = {}) {
  const weights = Object.fromEntries(getWeakKeyList(weakKeys, 6).map(({ char, score }) => [char, score]));

  const candidates = ALL_WORDS
    .map((word) => {
      let sum = 0;
      for (const ch of word) sum += weights[ch] || 0;
      return { word, score: sum / word.length };
    })
    .filter((c) => c.score > 0);
  if (candidates.length === 0) return null;

  const total = candidates.reduce((acc, c) => acc + c.score, 0);
  const pick = () => {
    let r = Math.random() * total;
    for (const c of candidates) {
      r -= c.score;
      if (r <= 0) return c.word;
    }
    return candidates[candidates.length - 1].word;
  };

  const needed = timerSeconds * MAX_CHARS_PER_SECOND;
  const words = [];
  let length = 0;
  while (length < needed) {
    let next = pick();
    // don't show the same word twice in a row (when there is a choice)
    for (let tries = 0; tries < 8 && candidates.length > 1 && next === words[words.length - 1]; tries++) next = pick();
    words.push(next);
    length += next.length + 1;
  }
  return words.join(" ");
}
