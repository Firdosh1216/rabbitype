import { useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";
import { TypingHeader } from "../../components/typingHeader/index";
import { TypingBox } from "../Typing/TypingBox";
import { StoryResult } from "../../components/storyResult";
import { CelebrationModal } from "../../components/celebrationModal";
import { level1, level2, level3, level4, level5, level6, level7 } from "../../typing-data/levels";
import { loadProgress, saveProgress, recordAttempt } from "../../utils/typingProgress";
import { IoIosBook } from "react-icons/io";
import { LevelDetailsModal } from "../../components/levelDetailsModal";

// must match CHAPTER_PASS_ACCURACY inside TypingBox.jsx
const PASS_ACCURACY = 80;
const POSITION_KEY = "Chapter";

// newSkills = what the user meets for the first time in that story (shown in the "story complete" popup)
const LEVELS = [
  { key: "level1", label: "Level 1", tier: "Beginner", data: level1, newSkills: "lowercase letters only, no punctuation" },
  { key: "level2", label: "Level 2", tier: "Beginner", data: level2, newSkills: "commas, full stops and apostrophes" },
  { key: "level3", label: "Level 3", tier: "Intermediate", data: level3, newSkills: "capital letters (use Shift)" },
  { key: "level4", label: "Level 4", tier: "Intermediate", data: level4, newSkills: "question marks, exclamation marks, colons and quotation marks" },
  { key: "level5", label: "Level 5", tier: "Intermediate", data: level5, newSkills: "semicolons, with more quotes and longer sentences" },
  { key: "level6", label: "Level 6", tier: "Pro", data: level6, newSkills: "numbers and hyphens" },
  { key: "level7", label: "Level 7", tier: "Pro", data: level7, newSkills: "special symbols like ( ) [ ] # & * and the long dash" },
];

// ---------- saved position (which story + chapter the user is on) ----------

const readSavedPosition = () => {
  try {
    const saved = JSON.parse(localStorage.getItem(POSITION_KEY) || "{}");
    const level = Number.isInteger(saved.level) && saved.level >= 0 && saved.level < LEVELS.length ? saved.level : 0;
    const total = LEVELS[level].data.chapters.length;
    const chapter = Number.isInteger(saved.chapter) && saved.chapter >= 0 && saved.chapter < total ? saved.chapter : 0;
    return { level, chapter };
  } catch {
    return { level: 0, chapter: 0 };
  }
};

const savePosition = (level, chapter) =>
  localStorage.setItem(POSITION_KEY, JSON.stringify({ level, chapter }));

// where the user goes after clearing (level, chapter). null = that was the very last chapter of the last story
const getNextPosition = (level, chapter) => {
  if (chapter + 1 < LEVELS[level].data.chapters.length) return { level, chapter: chapter + 1 };
  if (level + 1 < LEVELS.length) return { level: level + 1, chapter: 0 };
  return null;
};

export const Stories = () => {
  const navigate = useNavigate();

  const [curLevelIndex, setCurLevelIndex] = useState(() => readSavedPosition().level);
  const [curChapterIndex, setCurChapterIndex] = useState(() => readSavedPosition().chapter);

  const currentLevel = LEVELS[curLevelIndex];
  const currentLevelKey = currentLevel.key;
  const totalChapters = currentLevel.data.chapters.length;

  const [timerDuration, setTimerDuration] = useState(30);
  const [progressData, setProgressData] = useState(() => loadProgress());
  const [text, setText] = useState(currentLevel.data.chapters[curChapterIndex]);
  const [phase, setPhase] = useState("idle"); // idle | running | finished
  const [result, setResult] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [showCelebration, setShowCelebration] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);

  // TypingBox calls isChapterCompleted() right before onFinish(), and only when the
  // whole chapter was typed with >= 80% accuracy. We just remember that here and let
  // handleFinish decide what to do, so the score screen is shown BEFORE moving on.
  const passedRef = useRef(false);

  const currentCredits = progressData[currentLevelKey]?.credits ?? 0;

  // progress bar = chapters cleared in this story (the one just cleared counts while its score screen is open)
  const justCleared = phase === "finished" && result?.passed ? 1 : 0;
  const storyProgress = Math.round(((curChapterIndex + justCleared) / totalChapters) * 100);

  useEffect(() => {
    savePosition(curLevelIndex, curChapterIndex);
  }, [curChapterIndex, curLevelIndex]);

  // load the new chapter text whenever chapter/story changes
  useEffect(() => {
    setText(currentLevel.data.chapters[curChapterIndex]);
    setResult(null);
    setPhase("idle");
    setShowCelebration(false);
    setSessionKey((k) => k + 1);
  }, [curChapterIndex, curLevelIndex]);

  // chapter cleared -> let the score screen sit for a moment, then pop the celebration
  useEffect(() => {
    if (phase !== "finished" || !result?.passed) return;
    const t = setTimeout(() => setShowCelebration(true), 700);
    return () => clearTimeout(t);
  }, [phase, result]);

  const handleChapterCompleted = () => {
    passedRef.current = true;
  };

  const handleFinish = (res) => {
    const passed = passedRef.current;
    passedRef.current = false;

    const { updated, creditsEarned } = recordAttempt(progressData, currentLevelKey, res);
    setProgressData(updated);
    saveProgress(updated);

    const next = getNextPosition(curLevelIndex, curChapterIndex);
    // kind: what the user just achieved -> "chapter" | "story" | "game" (null = not cleared)
    const kind = !passed ? null : !next ? "game" : next.level !== curLevelIndex ? "story" : "chapter";

    // save the new position right away so a refresh on the score screen doesn't lose the progress
    if (passed && next) savePosition(next.level, next.chapter);

    setResult({ ...res, creditsEarned, passed, kind });
    setPhase("finished");
  };

  const handleRetry = () => {
    setResult(null);
    setPhase("idle");
    setShowCelebration(false);
    setSessionKey((k) => k + 1);
  };

  const goToNext = () => {
    const next = getNextPosition(curLevelIndex, curChapterIndex);
    if (!next) return;
    setShowCelebration(false);
    setCurLevelIndex(next.level);
    setCurChapterIndex(next.chapter);
  };

  const replayFromStart = () => {
    savePosition(0, 0);
    setShowCelebration(false);
    setCurLevelIndex(0);
    setCurChapterIndex(0);
  };

  // ---------- what to show after the attempt ----------

  const nextPos = result?.passed ? getNextPosition(curLevelIndex, curChapterIndex) : null;
  const nextLevel = nextPos ? LEVELS[nextPos.level] : null;
  const chapterNo = curChapterIndex + 1;

  const failReason =
    result && !result.passed
      ? result.accuracy >= PASS_ACCURACY
        ? "Time ran out before you finished the chapter. Try a longer timer from the bar above, or type a little faster."
        : `Your accuracy was ${result.accuracy}%. You need at least ${PASS_ACCURACY}% and the whole chapter typed. Slow down a little and aim for clean keystrokes.`
      : null;

  const resultActions = [];
  if (result?.kind === "chapter") resultActions.push({ label: "Next Chapter ▸", onClick: goToNext });
  if (result?.kind === "story") resultActions.push({ label: "Next Story ▸", onClick: goToNext });
  if (result?.kind === "game") {
    resultActions.push({ label: "Practice Mode ▸", onClick: () => navigate("/typing") });
    resultActions.push({ label: "Replay from Story 1", onClick: replayFromStart, variant: "secondary" });
  }
  resultActions.push(
    result?.passed
      ? { label: "Retry this chapter", onClick: handleRetry, variant: "secondary" }
      : { label: "Try Again", onClick: handleRetry }
  );

  const celebration = (() => {
    if (!result?.passed) return null;
    if (result.kind === "chapter") {
      return {
        variant: "chapter",
        title: "Congratulations!",
        message: `You cleared Chapter ${chapterNo} of "${currentLevel.data.title}" with ${result.accuracy}% accuracy.`,
        highlight: `Next up: Chapter ${chapterNo + 1} of ${totalChapters}`,
        primaryLabel: `Start Chapter ${chapterNo + 1}`,
        onPrimary: goToNext,
        secondaryLabel: "View score",
        onSecondary: () => setShowCelebration(false),
      };
    }
    if (result.kind === "story") {
      return {
        variant: "story",
        title: "Story complete!",
        message: `You finished "${currentLevel.data.title}" and cleared all ${totalChapters} chapters. Great work!`,
        highlight: `Next story: "${nextLevel.data.title}"`,
        detail: `New in ${nextLevel.label}: ${nextLevel.newSkills}.`,
        primaryLabel: `Start ${nextLevel.label}`,
        onPrimary: goToNext,
        secondaryLabel: "View score",
        onSecondary: () => setShowCelebration(false),
      };
    }
    return {
      variant: "game",
      title: "You finished every story!",
      message: `All ${LEVELS.length} stories are complete. You are officially a typing champion.`,
      detail: "Keep your speed up in Practice Mode, or replay the stories to beat your scores.",
      primaryLabel: "Go to Practice Mode",
      onPrimary: () => navigate("/typing"),
      secondaryLabel: "View score",
      onSecondary: () => setShowCelebration(false),
    };
  })();

  return (
    <Container className="p-0 mt-3">
      {
        phase !== "running" ?
        <TypingHeader
        levelLabel={`${currentLevel.label}  ▸${currentLevel.tier}`}
        progress={storyProgress}
        credits={currentCredits}
        timerDuration={timerDuration}
        onTimerChange={setTimerDuration}
        onCheckDetails={() => setShowDetails(true)}
        disableTimerChange={phase === "running"}
      /> : null
      }

      {
        phase !== "running" ? 
        <div
        className="d-flex justify-content-between align-items-center"
        style={{
          ...styles.storyHeader,
          ...(phase === "running" ? styles.addBlur : {})
        }}
      >
        <div>
          <span style={styles.storyLabel}>STORY</span>
          <h2 style={styles.storyTitle}>
            {currentLevel.data.title}
          </h2>
        </div>

        <div style={styles.chapterBox}>
          <span style={styles.chapterLabel}>Chapter</span>
          <h3 style={styles.chapterNumber}>
            {chapterNo}
            <span style={styles.totalChapter}> / {totalChapters}</span>
          </h3>
        </div>
      </div> : null
      }

      {phase !== "finished" && (
        <TypingBox
          key={sessionKey}
          mode="learning"
          text={text}
          timerDuration={timerDuration}
          onStart={() => setPhase("running")}
          onFinish={handleFinish}
          onRestart={handleRetry}
          isChapterCompleted={handleChapterCompleted}
          bestWpm={progressData.bestWpm}
        />
      )}

      {phase === "finished" && result && (
        <StoryResult
          result={result}
          chapterLabel={`Chapter ${chapterNo}`}
          passAccuracy={PASS_ACCURACY}
          reason={failReason}
          actions={resultActions}
          shortcutsEnabled={!showCelebration}
        />
      )}

      {celebration && <CelebrationModal show={showCelebration} {...celebration} />}

      {/* <LevelDetailsModal
        show={showDetails}
        onClose={() => setShowDetails(false)}
        levels={LEVELS}
        progressData={progressData}
        onSelectLevel={handleSelectLevel}
        currentLevelKey={currentLevelKey}
      /> */}
    </Container>
  );
};

const styles = {

storyHeader:{
    marginTop:"22px",
    padding:"18px 28px",

    background:"#ffffff",

    border:"1px solid #E2E8F0",
    borderRadius:"16px",

    boxShadow:"0 8px 20px rgba(15,23,42,.08)",

    display:"flex",
    justifyContent:"space-between",
    alignItems:"center",
},

storyLabel:{
    display:"block",
    fontSize:"13px",
    fontWeight:700,
    letterSpacing:"1px",
    color:"#64748B",
    textTransform:"uppercase",
    marginBottom:"4px"
},

storyTitle:{
    margin:0,
    fontSize:"34px",
    fontWeight:700,
    color:"#16A34A",
},

chapterBox:{
    textAlign:"right",
},

chapterLabel:{
    display:"block",
    fontSize:"13px",
    color:"#64748B",
    fontWeight:700,
    letterSpacing:"1px",
    textTransform:"uppercase",
    marginBottom:"4px"
},

chapterNumber:{
    margin:0,
    fontSize:"34px",
    fontWeight:700,
    color:"#1E293B"
},

totalChapter:{
    fontSize:"22px",
    color:"#94A3B8",
    fontWeight:600
},

addBlur:{
  filter: "blur(3px)"
}



}