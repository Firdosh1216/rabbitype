import { Row, Col } from "react-bootstrap";
import { FaCheckCircle, FaTimesCircle } from "react-icons/fa";
import { useKeyShortcut } from "../utils/useKeyShortcut";

/**
 * Score screen for STORY mode only (practice mode keeps using TypingResult).
 *
 * props:
 *  result       { wpm, accuracy, weakKeys, creditsEarned, passed }
 *  chapterLabel e.g. "Chapter 2"
 *  passAccuracy minimum accuracy needed (e.g. 80)
 *  reason       why the chapter was not cleared (only used when passed === false)
 *  actions      [{ label, onClick, variant: "primary" | "secondary" }]  (the first one is the Enter shortcut)
 *  shortcutsEnabled  false while a popup is open on top of this screen
 */
export const StoryResult = ({ result, chapterLabel, passAccuracy, reason, actions = [], shortcutsEnabled = true }) => {
  const { wpm, accuracy, weakKeys, creditsEarned, passed } = result;
  const accuracyOk = accuracy >= passAccuracy;

  // Enter = the main button. After a pass it waits a bit longer so the celebration popup isn't skipped.
  useKeyShortcut(["Enter"], () => actions[0]?.onClick(), {
    enabled: shortcutsEnabled && actions.length > 0,
    delayMs: passed ? 1000 : 400,
  });

  return (
    <div style={styles.box}>
      <div style={{ ...styles.banner, ...(passed ? styles.bannerPass : styles.bannerFail) }}>
        {passed ? <FaCheckCircle size={26} /> : <FaTimesCircle size={26} />}
        <div>
          <div style={styles.bannerTitle}>
            {passed ? `${chapterLabel} cleared!` : `${chapterLabel} not cleared yet`}
          </div>
          {!passed && reason && <div style={styles.bannerText}>{reason}</div>}
        </div>
      </div>

      <Row className="text-center mb-4">
        <Col>
          <div style={styles.value}>{wpm}</div>
          <div style={styles.label}>WPM</div>
        </Col>
        <Col>
          <div style={{ ...styles.value, color: accuracyOk ? "#16A34A" : "#DC2626" }}>{accuracy}%</div>
          <div style={styles.label}>Accuracy</div>
          <div style={styles.hint}>need {passAccuracy}%+</div>
        </Col>
        <Col>
          <div style={styles.value}>+{creditsEarned}</div>
          <div style={styles.label}>Credits Earned</div>
        </Col>
      </Row>

      {weakKeys && weakKeys.length > 0 && (
        <div className="mb-4 text-center">
          <div style={styles.label}>Weak Keys</div>
          <div className="d-flex gap-2 justify-content-center mt-2 flex-wrap">
            {weakKeys.map(({ char, count }) => (
              <span key={char} style={styles.keyChip}>
                {char === " " ? "␣" : char} × {count}
              </span>
            ))}
          </div>
        </div>
      )}

      <div className="d-flex gap-3 justify-content-center flex-wrap">
        {actions.map(({ label, onClick, variant = "primary" }) => (
          <button
            key={label}
            type="button"
            onClick={onClick}
            style={variant === "primary" ? styles.btnPrimary : styles.btnSecondary}
          >
            {label}
          </button>
        ))}
      </div>
      {actions.length > 0 && (
        <div style={styles.shortcutHint}>Press Enter for: {actions[0].label.replace(/\s*▸$/, "")}</div>
      )}
    </div>
  );
};

const font = "'Courier New', Courier, monospace";

const styles = {
  box: {
    border: "3px solid #82c0ff",
    borderRadius: "1.5rem",
    padding: "2rem",
    marginTop: "1.5rem",
    fontFamily: font,
    background: "rgba(255,255,255,0.55)",
  },
  banner: {
    display: "flex",
    alignItems: "center",
    gap: "0.9rem",
    padding: "0.9rem 1.2rem",
    borderRadius: "0.9rem",
    marginBottom: "1.6rem",
  },
  bannerPass: { background: "#DCFCE7", color: "#166534" },
  bannerFail: { background: "#FEF3C7", color: "#92400E" },
  bannerTitle: { fontSize: "1.25rem", fontWeight: 800 },
  bannerText: { fontSize: "0.95rem", marginTop: "0.15rem" },
  value: { fontSize: "2.2rem", fontWeight: 700, color: "dodgerblue" },
  label: { fontSize: "0.9rem", color: "#888", textTransform: "uppercase", letterSpacing: "2px" },
  hint: { fontSize: "0.8rem", color: "#94A3B8", marginTop: "0.15rem" },
  shortcutHint: { textAlign: "center", marginTop: "0.9rem", fontSize: "0.85rem", color: "#94A3B8" },
  keyChip: {
    border: "1px solid #82c0ff",
    borderRadius: "0.4rem",
    padding: "0.2rem 0.6rem",
    color: "#1E3A5F",
    fontWeight: 700,
  },
  // App.css puts a !important border on every <button>, so the border must be !important here too
  btnPrimary: {
    fontFamily: font,
    fontSize: "1rem",
    fontWeight: 700,
    padding: "0.6rem 1.4rem",
    background: "dodgerblue",
    color: "white",
    borderRadius: "0.5rem",
    border: "2px solid dodgerblue",
    cursor: "pointer",
  },
  btnSecondary: {
    fontFamily: font,
    fontSize: "1rem",
    fontWeight: 700,
    padding: "0.6rem 1.4rem",
    background: "white",
    color: "#1E3A5F",
    borderRadius: "0.5rem",
    border: "2px solid #a1b8e6",
    cursor: "pointer",
  },
};
