import { Row, Col } from "react-bootstrap"

export const Footer = () => {
    return(
        <>
            <Row>
                <Col className="d-flex justify-content-center align-items-center" style={{
                    backgroundColor: "#1E3A5F",
                    height: "400px"
                }}>
                    <h1 style={{
                        color: "#00B8E6"
                    }}>© 2026 RabbiType • Made with ❤️ by Firdosh Ansari</h1>
                </Col>
            </Row>
        </>
    )
}