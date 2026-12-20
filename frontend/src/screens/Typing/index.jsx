import { useState } from "react";
import { Container } from "react-bootstrap";
import { TypingBox } from "./TypingBox";
import { TypingResult } from "../../components/typingResult";
import { level1, level2, level3, level4, level5, level6, level7 } from "../../typing-data/data";
import { loadPracticeStats, savePracticeStats, recordPracticeAttempt } from "../../utils/typingProgress";
import { GiElectric } from "react-icons/gi";

// practice mode doesn't care about levels — pool every chapter from every level together
const PRACTICE_POOL = [level1, level2, level3, level4, level5, level6, level7].flat()

function pickRandomText(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export const Typing = () => {
  const [timerDuration, setTimerDuration] = useState(30);
  const [stats, setStats] = useState(() => loadPracticeStats());
  const [text, setText] = useState(() => pickRandomText(PRACTICE_POOL));
  const [phase, setPhase] = useState("idle");
  const [result, setResult] = useState(null);
  const [sessionKey, setSessionKey] = useState(0);

  const handleFinish = (res) => {
    const updated = recordPracticeAttempt(stats, res);
    setStats(updated);
    savePracticeStats(updated);
    setResult(res);
    setPhase("finished");
  };

  const handleRestart = () => {
    setText(pickRandomText(PRACTICE_POOL));
    setResult(null);
    setPhase("idle");
    setSessionKey((k) => k + 1);
  };
// color="#00B8E6"
                        // bgColor="rgba(29,110,242,0.08)"
  return (
    <Container className="p-0 mt-5">
      <div>
        <h1 className="d-flex align-items-center gap-2"><GiElectric style={{ color: "#00B8E6", 
        backgroundColor: "rgba(29,110,242,0.08)",
        borderRadius: "0.5rem",
        width: "60px",
        aspectRatio: "1"
         }} /> <span style={{ color: "#1E3A5F", fontWeight: "700" }}>Practice Mode</span></h1>
        <p style={{ color: "#384d6a", marginLeft: "3.35rem" }}>Practice freely. Improve consistently.</p>
      </div>

      {
        phase !== "running" ?
        <div style={styles.header}>
        <div style={styles.headerItem}>
          <div style={styles.headerLabel}>Timer</div>
          <select
            value={timerDuration}
            disabled={phase === "running"}
            onChange={(e) => setTimerDuration(Number(e.target.value))}
            style={styles.select}
          >
            <option value={15}>15 sec</option>
            <option value={30}>30 sec</option>
            <option value={60}>60 sec</option>
            <option value={120}>120 sec</option>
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

      {phase !== "finished" && (
        <TypingBox
          key={sessionKey}
          mode="practice"
          text={text}
          timerDuration={timerDuration}
          onStart={() => setPhase("running")}
          onFinish={handleFinish}
        />
      )}

      {phase === "finished" && result && (
        <TypingResult result={result} onRestart={handleRestart} />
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