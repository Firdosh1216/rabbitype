import { Button, Row, Col } from "react-bootstrap";

export const TypingResult = ({ result, onRestart }) => {
    const { wpm, accuracy, weakKeys, creditsEarned } = result;

    return (
        <div style={styles.box}>
            <Row className="text-center mb-4">
                <Col>
                    <div style={styles.value}>{wpm}</div>
                    <div style={styles.label}>WPM</div>
                </Col>
                <Col>
                    <div style={styles.value}>{accuracy}%</div>
                    <div style={styles.label}>Accuracy</div>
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

            <div className="text-center">
                <Button style={styles.button} onClick={onRestart}>
                    Try Again
                </Button>
            </div>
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
    value: { fontSize: "2.2rem", fontWeight: 700, color: "dodgerblue" },
    label: { fontSize: "0.9rem", color: "#888", textTransform: "uppercase", letterSpacing: "2px" },
    keyChip: {
        border: "1px solid #82c0ff",
        borderRadius: "0.4rem",
        padding: "0.2rem 0.6rem",
        color: "#1E3A5F",
        fontWeight: 700,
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
};