// import {Row, Col, Button} from "react-bootstrap"
// import { MdKeyboardHide } from "react-icons/md";
// import { useNavigate } from "react-router-dom";

// export const MainSection = () => {
//     const navigate = useNavigate();
//     return(
//         <>
//             <Row className="d-flex gap-5 justify-content-end align-items-center">
//                 <Col lg={5} className="d-flex flex-column justify-content-center">
//                     <h1 style={style.h1}>let's Master Your Typing <span style={{
//                         color: "#00B8E6",
                        
//                     }}>Skills</span></h1>
//                     <p style={style.p}>Practice → Improve → Complete → Pro</p>
//                     <Button style={style.btn} onClick={() => navigate("/stories")}><MdKeyboardHide /> <span>Start Typing</span></Button>
//                 </Col>

//                 <Col lg={6} className="d-flex justify-content-end image-div">
//                 <img src="../../../public/hero-image.png" alt="hero-image" style={{
//                     maxWidth: "500px",
//                     width: "100%",
//                 }} />
//                 </Col>
//             </Row>
//         </>
//     )
// }

// const style = {
//     h1: {
//         fontSize: "4rem",
//         color: "#1E3A5F",
//         fontWeight: "700",
//         textShadow: "1px 1px 4px #14283F"
//     },
//     p: {
//         color: "#384d6a",
//         marginTop: "1rem",
//         fontWeight: "600"
//     },
//     btn: {
//         backgroundColor: "#00B8E6",
//         border: "1px solid #E5E7EB",
//         fontWeight: "600",
//         maxWidth: "145px",
//         display: "flex",
//         alignItems: "center",
//         justifyContent: "center",
//         gap: "4px"
//     }
// }

import { Row, Col, Button } from "react-bootstrap"
import { MdKeyboardHide } from "react-icons/md";
import { useNavigate } from "react-router-dom";
import "./mainSection.css";

export const MainSection = () => {
    const navigate = useNavigate();
    return (
        <Row className="hero-row d-flex gap-5 justify-content-end align-items-center">
            <Col lg={5} className="hero-text-col d-flex flex-column justify-content-center">
                <h1 className="hero-h1">
                    let's Master Your Typing <span className="hero-highlight">Skills</span>
                </h1>
                <p className="hero-p">Practice → Improve → Complete → Pro</p>
                <Button className="hero-btn" onClick={() => navigate("/stories")}>
                    <MdKeyboardHide /> <span>Start Typing</span>
                </Button>
            </Col>

            <Col lg={6} className="hero-image-col d-flex justify-content-end">
                <img src="../../../public/hero-image.png" alt="hero-image" className="hero-image" />
            </Col>
        </Row>
    )
}