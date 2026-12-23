import { Button, Row, Col } from "react-bootstrap";
import { ProgressChart } from "./progressChart";
import { useKeyShortcut } from "../utils/useKeyShortcut";

// result: { wpm, accuracy, weakKeys, creditsEarned?, newBestWpm?, newBestAccuracy? }
// history: [{ wpm, accuracy }] last practice tests, oldest -> newest (the one just finished is last)
export const TypingResult = ({ result, onRestart, bestWpm, onDrill, history = [] }) => {
    const { wpm, accuracy, weakKeys, creditsEarned, newBestWpm, newBestAccuracy } = result;

    // Enter or Esc = try again
    useKeyShortcut(["Enter", "Escape"], onRestart);

    return (
        <div style={styles.box}>
            {(newBestWpm || newBestAccuracy) && (
                <div className="d-flex gap-2 justify-content-center flex-wrap mb-4">
                    {newBestWpm && <span style={styles.badge}>🏆 New best WPM!</span>}
                    {newBestAccuracy && <span style={styles.badge}>🎯 New best accuracy!</span>}
                </div>
            )}

            <Row className="text-center mb-4">
                <Col>
                    <div style={styles.value}>{wpm}</div>
                    <div style={styles.label}>WPM</div>
                </Col>
                <Col>
                    <div style={styles.value}>{accuracy}%</div>
                    <div style={styles.label}>Accuracy</div>
                </Col>
                {/* practice mode gives no credits, so show the all-time best instead of "+undefined" */}
                {creditsEarned !== undefined ? (
                    <Col>
                        <div style={styles.value}>+{creditsEarned}</div>
                        <div style={styles.label}>Credits Earned</div>
                    </Col>
                ) : bestWpm !== undefined ? (
                    <Col>
                        <div style={styles.value}>{bestWpm}</div>
                        <div style={styles.label}>Highest WPM</div>
                    </Col>
                ) : null}
            </Row>

            <ProgressChart data={history.slice(-10)} />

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
                <Button style={styles.button} onClick={onRestart}>
                    Try Again
                </Button>
                {onDrill && (
                    <Button style={styles.drillButton} onClick={onDrill}>
                        Practice weak keys
                    </Button>
                )}
            </div>
            <div style={styles.shortcutHint}>Press Enter or Esc to try again</div>
        </div>
    );
};

const styles = {
    box: {
        border: "3px solid #82c0ff",
        borderRadius: "1.5rem",
        padding: "2rem",
        marginTop: "1.5rem",
        fontFamily: "'Courier New', Courier, monospace",
    },
    badge: {
        background: "#FEF3C7",
        color: "#92400E",
        fontWeight: 800,
        borderRadius: "999px",
        padding: "0.3rem 1rem",
    },
    value: { fontSize: "2.2rem", fontWeight: 700, color: "dodgerblue" },
    label: { fontSize: "0.9rem", color: "#888", textTransform: "uppercase", letterSpacing: "2px" },
    keyChip: {
        border: "1px solid #82c0ff",
        borderRadius: "0.4rem",
        padding: "0.2rem 0.6rem",
        color: "#1E3A5F",
        fontWeight: 700,
    },
    drillButton: {
        fontFamily: "'Courier New', Courier, monospace",
        fontSize: "1rem",
        fontWeight: 700,
        padding: "0.6rem 1.4rem",
        border: "0",
        background: "white",
        color: "#1E3A5F",
        borderRadius: "0.5rem",
    },
    button: {
        fontFamily: "'Courier New', Courier, monospace",
        fontSize: "1rem",
        fontWeight: 700,
        padding: "0.6rem 1.4rem",
        border: "0",
        background: "dodgerblue",
        color: "white",
        borderRadius: "0.5rem",
    },
    shortcutHint: { textAlign: "center", marginTop: "0.9rem", fontSize: "0.85rem", color: "#94A3B8" },
};
