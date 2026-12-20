import {Col, Button} from "react-bootstrap";
import { IoIosBook } from "react-icons/io";
import "./featureCard.css"

export const FeatureCard = ({icon, heading, desc, btn, color, bgColor, streak, onClick}) => {

    const style = {
        icon: {
            width: "60px",
            aspectRatio: "1",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            color: `${color}`,
            fontSize: "2rem",
            borderRadius: "0.5rem",
            backgroundColor: `${bgColor}`
        },
        h2: {
            color: "#1E3A5F",
            fontWeight: "700"
        },
        p: {
            color: "#384d6a"
        },
        col: {
            // border: "1px solid black",
            maxWidth: "350px",
            minHeight: "380px",
            borderRadius: "1rem",
            boxShadow: "0 4px 10px rgba(15, 46, 103, 0.04),0 12px 35px rgba(15, 46, 103, 0.08),0 1px 2px rgba(255,255,255,0.8) inset",
            letterSpacing: "1px",
            display: "flex",
            flexDirection: "column",
            gap: "1rem"
        },
        btn: {
            color: "#00B8E6",
            // backgroundColor: "none !important",
            border: `0`,
            color: `white`,
            backgroundColor: `${color}`,
            height: "2.5rem",
            borderRadius: "0.5rem",
            marginTop: "auto"
        },
        streak: {
            width: "100%",
            height: "2.5rem",
            backgroundColor: `${bgColor}`,
            borderRadius: "0.5rem",
            display: "flex",
            // justifyContent: "center",
            alignItems: "center",
            paddingLeft: "1rem",
            color: `${color}`,
            fontWeight: "700"
        }
    }

    return(
        <>
            <Col lg={4} className="d-flex flex-column p-4 gap-3 feature-card" style={style.col}>
                <div style={style.icon}>{icon}</div>
                <h2 style={style.h2}>{heading}</h2>
                <p style={style.p}>{desc}</p>
                {
                    streak ? <div style={style.streak}>{streak}</div> : null
                }
                <button style={style.btn} onClick={onClick}>{btn}</button>
            </Col>
        </>
    )
}