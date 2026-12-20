import { Button, Nav, Navbar, NavDropdown, Container } from "react-bootstrap"
import "./navbar.css";

export const Header = () => {
    const logo = "../../../public/rabbiType-logo.png";
    return(
        <>
            <Navbar expand="lg" sticky="top" style={{
                margin: "1rem",
                padding: "0.8rem 1.5rem",
                borderRadius: "22px",
                background: "rgba(151,181,212,0.18)",
                backdropFilter: "blur(18px)",
                WebkitBackdropFilter: "blur(18px)",
                border: "1px solid rgba(255,255,255,0.25)",
                boxShadow:
                "0 10px 35px rgba(37,99,235,0.12)"
            }} >

                <Container>

                <Navbar.Brand href="/" className="fw-bold fs-3 text-primary">
                    <img src={logo}  alt="rabbiType logo" className="nav-logo" />
                </Navbar.Brand>

                <Navbar.Toggle aria-controls="basic-navbar-nav" />
            
                <Navbar.Collapse id="basic-navbar-nav">

                    <Nav className="ms-auto align-items-center gap-2">

                    <Nav.Link href="/" className="nav-item-custom">
                        Home
                    </Nav.Link>

                    <Nav.Link href="/" className="nav-item-custom">
                        Theme
                    </Nav.Link>

                    <NavDropdown title="More" id="basic-nav-dropdown" className="nav-dropdown-custom">

                        <NavDropdown.Item href="#">
                        Leaderboard
                        </NavDropdown.Item>

                        <NavDropdown.Divider />

                        <NavDropdown.Item href="/about-us">
                        About Us
                        </NavDropdown.Item>

                        <NavDropdown.Item href="#">
                        Feedback
                        </NavDropdown.Item>

                        <NavDropdown.Item href="#">
                        Report
                        </NavDropdown.Item>

                    </NavDropdown>

                    </Nav>

                </Navbar.Collapse>

                </Container>
            </Navbar>
        </>
    )
}