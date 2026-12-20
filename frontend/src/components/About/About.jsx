import { useEffect, useRef, useState } from "react";
import { Container } from "react-bootstrap";
import "./About2.css";
import { IoIosBook } from "react-icons/io";
import { GiElectric } from "react-icons/gi";
import { TbTargetArrow, TbBolt } from "react-icons/tb";
import { MdOutlineTrendingUp, MdOutlineWorkspacePremium } from "react-icons/md";
import { VscDebugRestart } from "react-icons/vsc";

const TYPED_PHRASES = [
  "type faster.",
  "type accurately.",
  "type without looking down.",
  "type like it's second nature.",
];

function useTypewriter(phrases, speed = 65, pause = 1400) {
  const [display, setDisplay] = useState("");
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const reducedMotion = useRef(
    typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches
  );

  useEffect(() => {
    if (reducedMotion.current) {
      setDisplay(phrases[0]);
      return;
    }

    const current = phrases[phraseIndex];
    let timeout;

    if (!deleting && display.length < current.length) {
      timeout = setTimeout(() => setDisplay(current.slice(0, display.length + 1)), speed);
    } else if (!deleting && display.length === current.length) {
      timeout = setTimeout(() => setDeleting(true), pause);
    } else if (deleting && display.length > 0) {
      timeout = setTimeout(() => setDisplay(current.slice(0, display.length - 1)), speed / 1.6);
    } else if (deleting && display.length === 0) {
      setDeleting(false);
      setPhraseIndex((i) => (i + 1) % phrases.length);
    }

    return () => clearTimeout(timeout);
  }, [display, deleting, phraseIndex, phrases, speed, pause]);

  return display;
}

const FEATURES = [
  {
    icon: <IoIosBook />,
    title: "Story-driven chapters",
    desc: "7 levels, 25 chapters each — you're typing real stories, not random word lists, so your fingers learn rhythm along with muscle memory.",
  },
  {
    icon: <TbTargetArrow />,
    title: "80% accuracy gate",
    desc: "A chapter only counts as done once you finish it with at least 80% correct characters — so progress always means real improvement, not just speed-running.",
  },
  {
    icon: <GiElectric />,
    title: "Unlimited practice mode",
    desc: "Want to just type freely and chase a personal best? Practice Mode gives you random passages with no levels, no locks — just your highest WPM and accuracy.",
  },
  {
    icon: <MdOutlineTrendingUp />,
    title: "Live stats as you type",
    desc: "WPM, accuracy, characters typed, and time left update in real time — so you can watch yourself improve mid-sentence, not just at the end.",
  },
  {
    icon: <MdOutlineWorkspacePremium />,
    title: "Credits that mean something",
    desc: "Every attempt earns credits based on your WPM and accuracy together — reward the balance of speed and precision, not one at the cost of the other.",
  },
  {
    icon: <TbBolt />,
    title: "Weak-key tracking",
    desc: "We quietly track which characters trip you up most often, so you know exactly what to drill instead of guessing.",
  },
];

const STEPS = [
  { n: "01", title: "Pick your level", desc: "Start at Level 1 · Beginner, or jump in wherever you've unlocked." },
  { n: "02", title: "Type the chapter", desc: "A story passage appears — just start typing, the timer begins on your first keystroke." },
  { n: "03", title: "Hit 80% or better", desc: "Finish the chapter with 80%+ accuracy to unlock the next one and bank your credits." },
  { n: "04", title: "Track & repeat", desc: "Watch your progress bar and best WPM grow, chapter by chapter, level by level." },
];

export const About2 = () => {
  const typed = useTypewriter(TYPED_PHRASES);

  return (
    <div className="about-page">
      {/* HERO */}
      <section className="about-hero">
        <Container className="about-hero-inner">
          <div className="about-eyebrow">RABBITYPE</div>
          <h1 className="about-headline">
            Learn to <span className="about-typed">{typed}<span className="about-caret" /></span>
          </h1>
          <p className="about-subhead">
            RabbiType turns typing practice into something you actually want to finish —
            story chapters instead of gibberish, real accuracy standards instead of empty progress bars.
          </p>
          <div className="about-cta-row">
            <a href="/stories" className="about-btn about-btn-primary">
              <IoIosBook /> Start Typing
            </a>
            <a href="/practice" className="about-btn about-btn-ghost">
              <GiElectric /> Practice Mode
            </a>
          </div>
        </Container>
      </section>

      {/* WHAT IS RABBITYPE */}
      <section className="about-section">
        <Container className="about-split">
          <div className="about-split-text">
            <h2>What is RabbiType?</h2>
            <p>
              Most typing tutors give you the same recycled sentences until your brain
              switches off. RabbiType is built around <strong>7 leveled stories</strong> —
              each with 25 chapters — so every keystroke is also a page of a story you're
              reading for the first time.
            </p>
            <p>
              You move forward only when you've earned it: type the full chapter, keep
              your accuracy at 80% or above, and the next chapter — and eventually the
              next level — unlocks. No shortcuts, no skipped fundamentals.
            </p>
          </div>

          <div className="about-split-visual" aria-hidden="true">
            <div className="mini-card">
              <div className="mini-card-header">
                <span className="mini-badge">Level 3 ▸ Intermediate</span>
                <span className="mini-progress-label">62%</span>
              </div>
              <div className="mini-progress-track">
                <div className="mini-progress-fill" style={{ width: "62%" }} />
              </div>
              <div className="mini-chapters">
                {Array.from({ length: 10 }).map((_, i) => (
                  <span key={i} className={`mini-chip ${i === 6 ? "mini-chip-active" : i < 6 ? "mini-chip-done" : ""}`}>
                    {i + 1}
                  </span>
                ))}
              </div>
              <div className="mini-passage">
                my teacher encourages every <span className="mini-cursor" />
              </div>
            </div>
          </div>
        </Container>
      </section>

      {/* WHY CHOOSE US */}
      <section className="about-section about-section-tinted">
        <Container>
          <h2 className="about-section-title">Why people stick with RabbiType</h2>
          <div className="feature-grid">
            {FEATURES.map((f, i) => (
              <div className="feature-card" key={i}>
                <div className="feature-icon">{f.icon}</div>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* HOW IT WORKS */}
      <section className="about-section">
        <Container>
          <h2 className="about-section-title">How it works</h2>
          <div className="steps-row">
            {STEPS.map((s) => (
              <div className="step-card" key={s.n}>
                <div className="step-number">{s.n}</div>
                <h3>{s.title}</h3>
                <p>{s.desc}</p>
              </div>
            ))}
          </div>
        </Container>
      </section>

      {/* STATS BAND */}
      <section className="about-stats">
        <Container className="stats-grid">
          <div className="stat">
            <div className="stat-num">7</div>
            <div className="stat-label">Levels</div>
          </div>
          <div className="stat">
            <div className="stat-num">175</div>
            <div className="stat-label">Story chapters</div>
          </div>
          <div className="stat">
            <div className="stat-num">80%</div>
            <div className="stat-label">Accuracy to advance</div>
          </div>
          <div className="stat">
            <div className="stat-num">∞</div>
            <div className="stat-label">Practice attempts</div>
          </div>
        </Container>
      </section>

      {/* FINAL CTA */}
      <section className="about-final-cta">
        <Container className="final-cta-inner">
          <h2>Ready to type your first chapter?</h2>
          <p>No sign-up friction — pick a mode and your first sentence is one keystroke away.</p>
          <div className="about-cta-row">
            <a href="/stories" className="about-btn about-btn-primary">
              <IoIosBook /> Start Learning
            </a>
            <a href="/practice" className="about-btn about-btn-ghost-dark">
              <VscDebugRestart /> Just Practice
            </a>
          </div>
        </Container>
      </section>
    </div>
  );
};