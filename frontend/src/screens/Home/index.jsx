import { Container, Row } from "react-bootstrap"
import { MainSection } from "../../components/mainSection"
import { FeatureCard } from "../../components/FeatureCards"
import { IoIosBook } from "react-icons/io";
import { FaPaperPlane } from "react-icons/fa";
import { GiDiamondTrophy } from "react-icons/gi";
import { GiGamepad } from "react-icons/gi"; // option 1
import "./Home.css"
import { BsJustify } from "react-icons/bs";
import { Footer } from "../../components/footer";

import { useNavigate } from "react-router-dom";

export const Home = () => {

    const navigate = useNavigate();
    
    return(
        <>

        <Container>

            <section className="main-section">
                <MainSection/>
            </section>

            <section className="main-features">
                <Row className="d-flex gap-5 justify-content-center mt-5 mb-5">
                    <FeatureCard
                        icon={<IoIosBook />}
                        heading="Start Typing"
                        desc="Learn step by step and improve your typing skills."
                        btn="Start Now →"
                        color="#00B8E6"
                        bgColor="rgba(29,110,242,0.08)"
                        onClick={() => navigate("/stories")} />

                    <FeatureCard
                        icon={<FaPaperPlane />}
                        heading="Practice Mode"
                        desc="Jump into a test right away and check your speed and accuracy."
                        btn="Practice Now →"
                        color="#22C55E"
                        bgColor="rgba(34,197,94,0.08)"
                        onClick={() => navigate("/typing")} />

                    <FeatureCard
                        icon={<GiDiamondTrophy />}
                        heading="Daily Challenge"
                        desc="Take on today's challenge and keep your streak alive!"
                        btn="Play Challenge →"
                        color="#F59E0B"
                        bgColor="rgba(245,158,11,0.08)"
                        streak="🔥Start your streak" />

                    {/* <FeatureCard
                        icon={<GiDiamondTrophy />}
                        heading="Learn Typing"
                        desc="Master typing from the basics with guided lessons, exercises, and real-time feedback."
                        btn="Start Learning →"
                        color="#8B5CF6"
                        bgColor="rgba(139,92,246,.08)" />


                        <FeatureCard
                            icon={<GiGamepad />}
                            heading="Play Game"
                            desc="Challenge your friends or compete with players worldwide in exciting typing battles."
                            btn="Play Now →"
                            color="#EF4444"
                            bgColor="rgba(239,68,68,.08)"
                        />  */}


                </Row>
            </section>

        {/* <Footer/> */}
        </Container>


        </>
    )
}
