import { useState } from "react";
import { Container } from "react-bootstrap";
import { TypingBox } from "./TypingBox";
import { TypingResult } from "../../components/typingResult";
import {
  DIFFICULTIES,
  buildPracticeText,
  buildWeakKeyDrill,
  getWeakKeyList,
  loadDifficulty,
  saveDifficulty,
} from "../../utils/practiceText";
import { loadPracticeStats, savePracticeStats, recordPracticeAttempt } from "../../utils/typingProgress";
import { GiElectric } from "react-icons/gi";

export const Typing = () => {
  const [timerDuration, setTimerDuration] = useState(30);
  const [stats, setStats] = useState(() => loadPracticeStats());
  const [difficulty, setDifficulty] = useState(() => loadDifficulty());
  // text is built long enough to last the whole timer (see utils/practiceText.js)
  const [text, setText] = useState(() => buildPracticeText(30, loadDifficulty()));
  const [phase, setPhase] = useState("idle");
  const [result, setResult] = useState(null);
  const [sessionKey, setSessionKey] = useState(0);
  const [drill, setDrill] = useState(false); // true = text is built from the user's weak keys

  const weakList = getWeakKeyList(stats.weakKeys);

  const handleFinish = (res) => {
    const updated = recordPracticeAttempt(stats, res);
    setStats(updated);
    savePracticeStats(updated);
    // a "new best" only counts once there was an earlier score to beat
    setResult({
      ...res,
      newBestWpm: stats.highestWpm > 0 && res.wpm > stats.highestWpm,
      newBestAccuracy: stats.highestAccuracy > 0 && res.accuracy > stats.highestAccuracy,
    });
    setPhase("finished");
  };

  // fresh text + fresh TypingBox for the given timer / difficulty (or weak-keys drill)
  const startNewText = (duration, level, drillOn = drill) => {
    const drillText = drillOn ? buildWeakKeyDrill(duration, stats.weakKeys) : null;
    setText(drillText ?? buildPracticeText(duration, level));
    setResult(null);
    setPhase("idle");
    setSessionKey((k) => k + 1);
  };

  const handleRestart = () => startNewText(timerDuration, difficulty);

  // the text length depends on the timer, so changing it builds new text
  const handleTimerChange = (seconds) => {
    setTimerDuration(seconds);
    startNewText(seconds, difficulty);
  };

  // picking a difficulty goes back to normal practice
  const handleDifficultyChange = (level) => {
    setDifficulty(level);
    saveDifficulty(level);
    setDrill(false);
    startNewText(timerDuration, level, false);
  };

  const startDrill = () => {
    setDrill(true);
    startNewText(timerDuration, difficulty, true);
  };

  const exitDrill = () => {
    setDrill(false);
    startNewText(timerDuration, difficulty, false);
  };
// color="#00B8E6"
// bgColor="rgba(29,110,242,0.08)"
  return (
    <Container className="p-0 mt-5">

      {
        phase !== "running" ?
        <div style={styles.header}>
        <div style={styles.headerItem}>
          <div style={styles.headerLabel}>Timer</div>
          <select
            value={timerDuration}
            disabled={phase === "running"}
            onChange={(e) => handleTimerChange(Number(e.target.value))}
            style={styles.select}
          >
            <option value={15}>15 sec</option>
            <option value={30}>30 sec</option>
            <option value={60}>60 sec</option>
            <option value={120}>120 sec</option>
          </select>
        </div>

        <div style={styles.headerItem}>
          <div style={styles.headerLabel}>Difficulty</div>
          <select
            value={difficulty}
            onChange={(e) => handleDifficultyChange(e.target.value)}
            style={styles.select}
          >
            {DIFFICULTIES.map((d) => (
              <option key={d.key} value={d.key}>{d.label}</option>
            ))}
          </select>
        </div>

        <div style={styles.headerItem}>
          <div style={styles.headerLabel}>Highest WPM</div>
          <div style={styles.headerValue}>{stats.highestWpm}</div>
        </div>

        <div style={styles.headerItem}>
          <div style={styles.headerLabel}>Highest Accuracy</div>
          <div style={styles.headerValue}>{stats.highestAccuracy}%</div>
        </div>

        <button style={styles.restartBtn} onClick={handleRestart}>⟲ Restart</button>
      </div> : null
      }

      {phase !== "running" && (
        <div style={styles.weakBar}>
          <div style={styles.weakInfo}>
            <span style={styles.headerLabel}>
              {drill ? "Drill mode: practising your weak keys" : "Your weak keys"}
            </span>
            {weakList.length > 0 ? (
              <div style={styles.chipRow}>
                {weakList.map(({ char, score }) => (
                  <span key={char} style={styles.chip}>
                    {char} × {Math.max(1, Math.round(score))}
                  </span>
                ))}
              </div>
            ) : (
              <span style={styles.weakEmpty}>Finish a test and the keys you miss most will show up here.</span>
            )}
          </div>

          {drill ? (
            <button style={styles.restartBtn} onClick={exitDrill}>Exit drill</button>
          ) : (
            <button
              style={{ ...styles.drillBtn, ...(weakList.length === 0 ? styles.drillBtnOff : {}) }}
              disabled={weakList.length === 0}
              onClick={startDrill}
            >
              Practice weak keys ▸
            </button>
          )}
        </div>
      )}

      {phase !== "finished" && (
        <TypingBox
          key={sessionKey}
          mode="practice"
          text={text}
          timerDuration={timerDuration}
          onStart={() => setPhase("running")}
          onFinish={handleFinish}
          onRestart={handleRestart}
          endless
        />
      )}

      {phase === "finished" && result && (
        <TypingResult
          result={result}
          onRestart={handleRestart}
          bestWpm={stats.highestWpm}
          history={stats.history}
          onDrill={!drill && weakList.length > 0 ? startDrill : undefined}
        />
      )}
    </Container>
  );
};

const styles = {
  header: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    border: "2px solid #a1b8e6",
    backgroundColor: "#e0e8f0",
    borderRadius: "0.7rem",
    padding: "1.2rem 1.5rem",
    marginTop: "1.5rem",
  },
  headerItem: { display: "flex", flexDirection: "column", gap: "0.2rem" },
  headerLabel: { color: "#384d6a", fontSize: "0.85rem" },
  headerValue: { color: "#1E3A5F", fontWeight: "800", fontSize: "1.3rem" },
  select: {
    border: "1px solid #a1b8e6",
    borderRadius: "0.4rem",
    padding: "0.2rem 0.5rem",
    fontWeight: "700",
    color: "#1E3A5F",
  },
  weakBar: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    gap: "1rem",
    flexWrap: "wrap",
    border: "2px solid #a1b8e6",
    backgroundColor: "#f1f5fb",
    borderRadius: "0.7rem",
    padding: "0.8rem 1.5rem",
    marginTop: "0.8rem",
  },
  weakInfo: { display: "flex", flexDirection: "column", gap: "0.4rem" },
  chipRow: { display: "flex", gap: "0.5rem", flexWrap: "wrap" },
  chip: {
    border: "1px solid #82c0ff",
    borderRadius: "0.4rem",
    padding: "0.1rem 0.6rem",
    color: "#1E3A5F",
    fontWeight: 700,
    fontFamily: "'Courier New', Courier, monospace",
    background: "white",
  },
  weakEmpty: { color: "#64748B", fontSize: "0.9rem" },
  drillBtn: {
    border: "1px solid dodgerblue",
    background: "dodgerblue",
    color: "white",
    fontWeight: "700",
    borderRadius: "0.5rem",
    padding: "0.5rem 1rem",
    cursor: "pointer",
  },
  drillBtnOff: { opacity: 0.45, cursor: "not-allowed" },
  restartBtn: {
    border: "1px solid #a1b8e6",
    background: "white",
    color: "#1E3A5F",
    fontWeight: "700",
    borderRadius: "0.5rem",
    padding: "0.5rem 1rem",
    cursor: "pointer",
  },
};