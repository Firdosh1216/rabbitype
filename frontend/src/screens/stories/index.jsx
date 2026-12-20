import { useEffect, useState } from "react";
import { Container } from "react-bootstrap";
import { TypingHeader } from "../../components/typingHeader/index";
import { TypingBox } from "../Typing/TypingBox";
import { TypingResult } from "../../components/typingResult";
import { level1, level2, level3, level4, level5, level6, level7 } from "../../typing-data/levels";
import { loadProgress, saveProgress, recordAttempt } from "../../utils/typingProgress";
import { IoIosBook } from "react-icons/io";
import { LevelDetailsModal } from "../../components/levelDetailsModal";

const LEVELS = [
  { key: "level1", label: "Level 1", tier: "Beginner", data: level1 },
  { key: "level2", label: "Level 2", tier: "Beginner", data: level2 },
  { key: "level3", label: "Level 3", tier: "Intermediate", data: level3 },
  { key: "level4", label: "Level 4", tier: "Intermediate", data: level4 },
  { key: "level5", label: "Level 5", tier: "Intermediate", data: level5 },
  { key: "level6", label: "Level 6", tier: "Pro", data: level6 },
  { key: "level7", label: "Level 7", tier: "Pro", data: level7 },
];

export const Stories = () => {
  const [curLevelIndex, setCurLevelIndex] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('Chapter') || "{}");
    return saved.level ?? 0;
  });
  const [curChapterIndex, setCurChapterIndex] = useState(() => {
    const saved = JSON.parse(localStorage.getItem('Chapter') || "{}");
    return saved.chapter ?? 0;
  });

  const currentLevel = LEVELS[curLevelIndex];
  const currentLevelKey = currentLevel.key;

  const [timerDuration, setTimerDuration] = useState(30);
  const [progressData, setProgressData] = useState(() => loadProgress());
  const [text, setText] = useState(currentLevel.data.chapters[curChapterIndex]);
  const [phase, setPhase] = useState("idle");
  const [result, setResult] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [sessionKey, setSessionKey] = useState(0);

  const currentProgress = progressData[currentLevelKey];

  useEffect(() => {
    localStorage.setItem('Chapter', JSON.stringify({ level: curLevelIndex, chapter: curChapterIndex }));
  }, [curChapterIndex, curLevelIndex]);

  // this was missing before — text never updated when the chapter/level actually changed
  useEffect(() => {
    setText(currentLevel.data.chapters[curChapterIndex]);
    setResult(null);
    setPhase("idle");
    setSessionKey((k) => k + 1);
  }, [curChapterIndex, curLevelIndex]);

  const handleFinish = (res) => {
    const { updated, creditsEarned } = recordAttempt(progressData, currentLevelKey, res);
    setProgressData(updated);
    saveProgress(updated);
    setResult({ ...res, creditsEarned });
    setPhase("finished");
  };

  const handleRestart = () => {
    setResult(null);
    setPhase("idle");
    setSessionKey((k) => k + 1);
  };

  // TypingBox calls this ONLY when a chapter is fully typed with >=80% accuracy
  const handleChapterCompleted = () => {
    setCurChapterIndex((prev) => {
      if (prev + 1 >= 25) {
        setCurLevelIndex((lvl) => Math.min(lvl + 1, LEVELS.length - 1));
        return 0;
      }
      return prev + 1;
    });
  };

  return (
    <Container className="p-0 mt-3">
      <div style={phase === 'running' ? styles.addBlur : null}>
        <h1 className="d-flex align-items-center">
          <IoIosBook style={{ color: "#00B8E6" }} />{" "}
          <span style={{ color: "#1E3A5F", fontWeight: "700" }}>Start Typing (Learning Mode)</span>
        </h1>
        <p style={{ color: "#384d6a", marginLeft: "3rem" }}>Learn step by step with stories and chapters.</p>
      </div>

      {
        phase !== "running" ?
        <TypingHeader
        levelLabel={`${currentLevel.label}  ▸${currentLevel.tier}`}
        progress={currentProgress.progress}
        credits={currentProgress.credits}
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
            {curChapterIndex + 1}
            <span style={styles.totalChapter}> / 25</span>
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
          isChapterCompleted={handleChapterCompleted}
          bestWpm={progressData.bestWpm}
        />
      )}

      {phase === "finished" && result && (
        <TypingResult result={result} onRestart={handleRestart} />
      )}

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