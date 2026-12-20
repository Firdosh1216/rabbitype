import React from "react";
import "./about.css";
import { Container } from "react-bootstrap";
import { useNavigate } from "react-router-dom";

const offers = [
  {
    icon: "📖",
    bg: "#EDE9FE",
    title: "Structured Lessons",
    desc: "From beginner to advanced levels, learn step by step.",
  },
  {
    icon: "⌨️",
    bg: "#DBEAFE",
    title: "Real-time Practice",
    desc: "Practice with real-time feedback on speed and accuracy.",
  },
  {
    icon: "📊",
    bg: "#D1FAE5",
    title: "Progress Tracking",
    desc: "Detailed insights on your performance and improvement.",
  },
  {
    icon: "🏆",
    bg: "#FEF3C7",
    title: "Achievements",
    desc: "Earn rewards and badges as you complete levels.",
  },
  {
    icon: "🎮",
    bg: "#FCE7F3",
    title: "Fun & Interactive",
    desc: "Engaging exercises and challenges to keep you motivated.",
  },
  {
    icon: "📈",
    bg: "#EDE9FE",
    title: "Performance Analytics",
    desc: "Analyze your progress with advanced statistics.",
  },
];

const whoCanUse = [
  "Students",
  "Professionals",
  "Competitive Exam Aspirants",
  "Programmers",
  "Office Employees",
  "Anyone who wants to improve typing skills",
];

const stats = [
  { icon: "👥", color: "#7C3AED", value: "10,000+", label: "Practice Sessions" },
  { icon: "📚", color: "#3B82F6", value: "7", label: "Typing Levels" },
  { icon: "📄", color: "#10B981", value: "100+", label: "Exercises" },
  { icon: "∞", color: "#EC4899", value: "∞", label: "Learning Opportunities" },
];

export default function About() {
  const navigate = useNavigate();
  return (
    <Container>
    <div className="about-page">
      {/* HERO */}
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center">
            <div className="col-md-6">
              <p className="eyebrow">ABOUT US</p>
              <h1 className="hero-title">
                About <span className="text-purple">RabbiType</span>
              </h1>
              <p className="hero-desc">
                RabbiType is more than just a typing practice tool—it's your
                everyday companion to type better, faster and with
                confidence.
              </p>
            </div>
            <div className="col-md-6 text-center">
              {/* replace with your rabbit-with-laptop illustration */}
              <img
                src="../../../public/about-us-rabbit.png"
                alt="RabbiType mascot typing on laptop"
                className="hero-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* MISSION + WHAT IS */}
      <section className="container info-section">
        <div className="row g-4">
          <div className="col-md-6">
            <div className="info-card">
              <div className="info-icon purple-icon">🎯</div>
              <h3 className="purple-heading">Our Mission</h3>
              <p>
                At RabbiType, our mission is to make typing practice simple,
                engaging, and accessible for everyone. We believe that typing
                is an essential skill in today's digital world, and learning
                it should be enjoyable rather than repetitive.
              </p>
            </div>
          </div>
          <div className="col-md-6">
            <div className="info-card">
              <div className="info-icon green-icon">⌨️</div>
              <h3 className="green-heading">What is RabbiType?</h3>
              <p>
                RabbiType is an interactive typing practice platform designed
                to help users improve their typing speed, accuracy, and
                confidence. Whether you're a beginner learning keyboard
                basics or an experienced typist aiming for higher WPM, we've
                got the perfect practice for you.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* WHAT WE OFFER */}
      <section className="container offer-section">
        <h2 className="section-title text-center">
          <span className="dot" /> What We Offer <span className="dot" />
        </h2>
        <div className="row g-4 mt-3">
          {offers.map((item, i) => (
            <div className="col-6 col-md-4 col-lg-2" key={i}>
              <div className="offer-card">
                <div
                  className="offer-icon"
                  style={{ backgroundColor: item.bg }}
                >
                  {item.icon}
                </div>
                <h4>{item.title}</h4>
                <p>{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* WHO CAN USE + VISION */}
      <section className="container info-section">
        <div className="row g-4">
          <div className="col-md-6">
            <div className="info-card">
              <h3 className="blue-heading">Who Can Use RabbiType?</h3>
              <ul className="check-list">
                {whoCanUse.map((item, i) => (
                  <li key={i}>
                    <span className="check-badge">✓</span> {item}
                  </li>
                ))}
              </ul>
              {/* replace with your family-using-laptop illustration */}
              <img
                src="../../../public/about-us-family.png"
                alt="Family using RabbiType together"
                className="section-img"
              />
            </div>
          </div>
          <div className="col-md-6">
            <div className="info-card">
              <h3 className="green-heading">Our Vision</h3>
              <p>
                We aim to build one of the most user-friendly typing learning
                platforms by continuously adding new lessons, achievements,
                leaderboards, personalized practice, and advanced analytics. <br /> <br />
                We aim to build one of the most user-friendly typing learning platforms by continuously adding new lessons, achievements, leaderboards, personalized practice, advanced analytics, and exciting challenges.
              </p> <br />
              {/* replace with your mountain-flag illustration */}
              <img
                src="../../../public/about-us-mountain.png"
                alt="Mountain with flag representing vision"
                className="section-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* STATS */}
      <section className="container stats-section">
        <div className="row text-center g-4">
          {stats.map((s, i) => (
            <div className="col-6 col-md-3" key={i}>
              <div
                className="stat-icon"
                style={{ backgroundColor: s.color }}
              >
                {s.icon}
              </div>
              <h3>{s.value}</h3>
              <p>{s.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container cta-section">
        <div className="cta-box">
          <div className="row align-items-center">
            <div className="col-md-2 col-4">
              {/* replace with your rabbit mascot illustration */}
              <img
                src="../../../public/about-us-rabbit.png"
                alt="RabbiType mascot"
                className="cta-img"
              />
            </div>
            <div className="col-md-7 col-8">
              <h3>Start your typing journey today</h3>
              <p>and discover how fast you can become with RabbiType!</p>
            </div>
            <div className="col-md-3 text-md-end mt-3 mt-md-0">
              <button className="btn-start" onClick={()=>navigate('/')}>Start Typing Now →</button>
            </div>
          </div>
        </div>
      </section>
    </div>
    </Container>
  );
}
