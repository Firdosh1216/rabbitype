import { Row, Col } from "react-bootstrap"
import ProgressBar from 'react-bootstrap/ProgressBar';

export const TypingHeader = ({
    levelLabel,
    progress,
    credits,
    timerDuration,
    onTimerChange,
    onCheckDetails,
    disableTimerChange,
}) => {
    return(
        <>

        {
            console.log(style.col)
        }
            <Row >
                <Col style={disableTimerChange ? {...style.col, col: style.addBlur} : style.col}>
                    <div style={style.status}>{levelLabel}</div>
                    <div style={style.status} className="d-flex align-items-center gap-3">
                        <span>Progress : </span>
                        <ProgressBar now={progress} style={{ width: "150px" }} />
                        <span>{progress}%</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        Set Timer:
                        <select
                            value={timerDuration}
                            onChange={(e) => onTimerChange(Number(e.target.value))}
                            disabled={disableTimerChange}
                            style={style.option}
                        >
                            <option value="30">30</option>
                            <option value="45">45</option>
                            <option value="60">60</option>
                            <option value="120">120</option>
                        </select>
                    </div>
                    <div style={style.status}>Credits: <span>{credits}</span></div>
                    <div style={{ ...style.status, cursor: "pointer" }} onClick={onCheckDetails}>
                        Check Score ▸
                    </div>
                </Col>
            </Row>
        </>
    )
}

const style = {
    col: {
        display: "flex",
        height: "100px",
        justifyContent: "space-between",
        border: "2px solid #a1b8e6",
        alignItems: "center",
        color: "#1E3A5F",
        fontWeight: "800",
        backgroundColor: "#e0e8f0",
        borderRadius: "0.7rem"
    },
    status: { padding: "0.3rem 1rem", borderRadius: "0.3rem" },
    option: { border: "none", outline: "none", background: "transparent" },

    addBlur: {
        filter: "blur(3px)"
    }
}