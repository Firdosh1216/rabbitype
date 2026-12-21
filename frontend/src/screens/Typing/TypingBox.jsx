import { useEffect, useRef, useState } from 'react';
import "./TypingBox.css";
import { VscDebugRestart } from "react-icons/vsc";
import { IoSpeedometerOutline } from "react-icons/io5";
import { TbTargetArrow } from "react-icons/tb";
import { FaRegKeyboard } from "react-icons/fa6";
import { GiTimeTrap } from "react-icons/gi";

const CHARS =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:',.<>?/`~\\\" ";

const CHAPTER_PASS_ACCURACY = 80; // learning mode: min % correct chars to advance a chapter

const VISIBLE_LINES = 3;       // ek saath kitni lines dikhni chahiye (4 chahiye to 4 kar do)
const LINE_HEIGHT_REM = 3.5;   // ek line ki height (rem mein)

export const TypingBox = ({
  text,
  timerDuration,
  onStart,
  onFinish,
  mode = "practice",        // "learning" | "practice"
  isChapterCompleted,        // only called when mode === "learning"
  bestWpm,                   // pass this only in learning mode -> shows "Best WPM" stat
}) => {

  const textDivRef = useRef(null);
  const innerRef = useRef(null);      // scrolling text container (cursor + spans iske andar)
  const passageRef = useRef(null);
  const spanRefs = useRef([]);

  const curPositionRef = useRef(0);
  const correctCharsRef = useRef(0);
  const totalTypedRef = useRef(0);
  const startTimeRef = useRef(null);
  const endGameRef = useRef(() => {});
  const weakKeysRef = useRef({});
  const hasStartedRef = useRef(false);
  const finishedRef = useRef(false);

  const [charStates, setCharStates] = useState(
    text.split('').map(() => ({ color: '#a8a8a8', borderBottom: '0' }))
  );
  const [started, setStarted] = useState(false);
  const [finished, setFinished] = useState(false);
  const [timeLeft, setTimeLeft] = useState(timerDuration);
  const [cursorStyle, setCursorStyle] = useState({ left: 0, top: 0 });
  const [liveStats, setLiveStats] = useState({ wpm: 0, accuracy: 100, typed: 0 });
  const [scrollY, setScrollY] = useState(0);
  const [restartHover, setRestartHover] = useState(false);

  const updateCursorPosition = (pos) => {
    const span = spanRefs.current[Math.min(pos, text.length - 1)];
    const inner = innerRef.current;
    if (!span || !inner) return;

    // cursor ki position inner container ke relative (scroll ke saath move hota hai)
    const spanRect = span.getBoundingClientRect();
    const innerRect = inner.getBoundingClientRect();
    setCursorStyle({
      left: spanRect.left - innerRect.left - 7,
      top: spanRect.top - innerRect.top,
      height: spanRect.height,
    });

    // current line kaunsi hai, uske hisaab se text ko upar slide karo
    const lineH = parseFloat(getComputedStyle(inner).lineHeight);
    if (!lineH) return;
    const lineIndex = Math.round(span.offsetTop / lineH);
    // current line hamesha 2nd line par rahegi (upar 1 done line, neeche upcoming lines)
    setScrollY(Math.max(0, (lineIndex - 1) * lineH));
  };

  const calculateWpm = (elapsedMinutes) => {
    return Math.round(correctCharsRef.current / 5 / elapsedMinutes);
  };

  // recompute the live stats row every keystroke (typing + backspace)
  const updateLiveStats = () => {
    const elapsedMs = startTimeRef.current ? Date.now() - startTimeRef.current : 0;
    const elapsedMinutes = Math.max(elapsedMs / 60000, 1 / 60);
    const wpm = calculateWpm(elapsedMinutes);
    const accuracy =
      totalTypedRef.current > 0
        ? Math.round((correctCharsRef.current / totalTypedRef.current) * 100)
        : 100;
    setLiveStats({ wpm, accuracy, typed: curPositionRef.current });
  };

  const endGame = () => {
    if (finishedRef.current) return;

    // curPositionRef reaching text.length only happens when the user actually finished typing it
    // (on a timeout, curPositionRef will usually be < text.length) — this is the real "did they finish" check
    const reachedEnd = curPositionRef.current === text.length;
    const accuracy =
      totalTypedRef.current > 0
        ? Math.round((correctCharsRef.current / totalTypedRef.current) * 100)
        : 100;

    if (mode === "learning" && reachedEnd && accuracy >= CHAPTER_PASS_ACCURACY && isChapterCompleted) {
      isChapterCompleted();
    }

    finishedRef.current = true;
    setStarted(false);
    setFinished(true);

    const elapsedMs = startTimeRef.current ? Date.now() - startTimeRef.current : 0;
    const elapsedMinutes = Math.max(elapsedMs / 60000, 1 / 60);
    const wpm = calculateWpm(elapsedMinutes);

    const weakKeys = Object.entries(weakKeysRef.current)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5)
      .map(([char, count]) => ({ char, count }));

    onFinish({ wpm, accuracy, weakKeys });
  };

  useEffect(() => {
    endGameRef.current = endGame;
  });

  useEffect(() => {
    updateCursorPosition(curPositionRef.current);
  }, [charStates, started]);

  // window resize hone par line wrapping change ho sakti hai, isliye position dobara nikalo
  useEffect(() => {
    const onResize = () => updateCursorPosition(curPositionRef.current);
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [text]);

  useEffect(() => {
    if (!started || finished) return;
    const interval = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          clearInterval(interval);
          endGameRef.current();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [started, finished]);

  useEffect(() => {
    const edgeCases = ["paste", "copy", "cut", "drop", "dragover", "select"];
    const preventDefault = (e) => e.preventDefault();
    edgeCases.forEach((edge) => document.addEventListener(edge, preventDefault));

    const handleClick = (e) => {
      if (textDivRef.current?.contains(e.target)) {
        passageRef.current?.focus();
      }
    };
    document.addEventListener('click', handleClick);

    const handleCharacters = (k) => {
      if (finishedRef.current || curPositionRef.current >= text.length) return;

      if (!hasStartedRef.current) {
        hasStartedRef.current = true;
        startTimeRef.current = Date.now();
        setStarted(true);
        onStart();
      }

      curPositionRef.current++;
      const pos = curPositionRef.current;
      totalTypedRef.current++;
      const expected = text[pos - 1];
      const isMatch = k === expected;

      if (isMatch) {
        correctCharsRef.current++;
      } else {
        weakKeysRef.current[expected] = (weakKeysRef.current[expected] || 0) + 1;
      }

      setCharStates((prev) => {
        const next = [...prev];
        next[pos - 1] = isMatch
          ? { color: 'white', borderBottom: '0' }
          : { color: '#d85e5e' };
        return next;
      });

      updateLiveStats();

      if (curPositionRef.current >= text.length) endGameRef.current();
    };

    const handleKeydown = (e) => {
      if (finishedRef.current) return;

      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
      }

      if (e.ctrlKey && e.key === "Backspace") {
        e.preventDefault();
      } else if (e.ctrlKey && (e.key === "c" || e.key === "v")) {
        e.preventDefault();
      } else if (e.key === "Enter") {
        e.preventDefault();
      } else if (e.key === 'Backspace') {
        if (!hasStartedRef.current || curPositionRef.current === 0) return;
        curPositionRef.current--;
        const pos = curPositionRef.current;
        setCharStates((prev) => {
          const next = [...prev];
          next[pos] = { color: '#a8a8a8', borderBottom: '0' };
          return next;
        });
        updateLiveStats();
      } else if (e.key === "Tab") {
        e.preventDefault();
      } else if (e.shiftKey && CHARS.includes(e.key)) {
        handleCharacters(e.key);
      } else if (CHARS.includes(e.key)) {
        handleCharacters(e.key);
      }
    };

    document.addEventListener('keydown', handleKeydown);

    return () => {
      edgeCases.forEach((edge) => document.removeEventListener(edge, preventDefault));
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeydown);
    };
  }, [text, onStart, mode]);

  return (
    <div style={styles.container}>
      <div style={styles.panel}>
        <div
          style={started && !finished ? { ...styles.textDiv, ...styles.transform } : styles.textDiv}
          ref={textDivRef}
        >
          {/* Fixed-height viewport: sirf VISIBLE_LINES lines dikhti hain, baaki clip ho jaati hain */}
          <div style={styles.viewport}>
            <div
              ref={innerRef}
              style={{ ...styles.inner, transform: `translateY(-${scrollY}px)` }}
            >
              {started && !finished && (
                <div
                  style={{
                    ...styles.cursor,
                    left: cursorStyle.left,
                    top: cursorStyle.top,
                    height: cursorStyle.height || 42,
                  }}
                />
              )}
              {text.split('').map((char, i) => (
                <span
                  key={i}
                  ref={(el) => (spanRefs.current[i] = el)}
                  style={{ color: charStates[i].color, borderBottom: charStates[i].borderBottom }}
                >
                  {char}
                </span>
              ))}
            </div>
          </div>

          {/* Restart button viewport ke neeche */}
          <div style={styles.restartWrap}>
            <button
              type="button"
              aria-label="Restart"
              title="Restart"
              onClick={() => window.location.reload()}
              onMouseEnter={() => setRestartHover(true)}
              onMouseLeave={() => setRestartHover(false)}
              style={{ ...styles.restartBtn, ...(restartHover ? styles.restartBtnHover : {}) }}
            >
              <VscDebugRestart
                size={22}
                style={{
                  transition: "transform 0.4s ease",
                  transform: restartHover ? "rotate(-180deg)" : "rotate(0deg)",
                }}
              />
              <span style={styles.restartLabel}>Restart</span>
            </button>
          </div>
        </div>

        {!started && !finished && (
          <p style={styles.hint}>Start typing to begin — the timer starts on your first keystroke.</p>
        )}

        {started && !finished && (
          <div style={styles.status}>
            <div style={styles.card}>
              <div style={{ ...styles.iconBox, background: "#EFEAFF", color: "#6B4EFF" }}>
                <IoSpeedometerOutline size={28} />
              </div>

              <div>
                <p style={styles.title}>Current WPM</p>
                <h2 style={{ ...styles.value, color: "#4B4BFF" }}>{liveStats.wpm}</h2>
                <span style={{ ...styles.subtitle, color: "#2FB344" }}>Good</span>
              </div>
            </div>

            <div style={styles.divider}></div>

            <div style={styles.card}>
              <div style={{ ...styles.iconBox, background: "#E9FBEF", color: "#20C05C" }}>
                <TbTargetArrow size={28} />
              </div>

              <div>
                <p style={styles.title}>Accuracy</p>
                <h2 style={{ ...styles.value, color: "#20C05C" }}>{liveStats.accuracy}%</h2>
                <span style={{ ...styles.subtitle, color: "#20C05C" }}>Excellent</span>
              </div>
            </div>

            <div style={styles.divider}></div>

            <div style={styles.card}>
              <div style={{ ...styles.iconBox, background: "#FFF0E8", color: "#FF7A00" }}>
                <FaRegKeyboard size={28} />
              </div>

              <div>
                <p style={styles.title}>Characters Typed</p>
                <h2 style={{ ...styles.value, color: "#FF6A00" }}>
                  {liveStats.typed}
                  <span style={{ fontSize: "22px", color: "#666" }}> / {text.length}</span>
                </h2>
                <span style={styles.subtitle}>
                  {Math.round((liveStats.typed / text.length) * 100)}%
                </span>
              </div>
            </div>

            <div style={styles.divider}></div>

            <div style={styles.card}>
              <div style={{ ...styles.iconBox, background: "#EAF2FF", color: "#2D6BFF" }}>
                <GiTimeTrap size={28} />
              </div>

              <div>
                <p style={styles.title}>Time Left</p>
                <h2 style={{ ...styles.value, color: "#2D6BFF" }}>{timeLeft}s</h2>
                <span style={styles.subtitle}>of {timerDuration}s</span>
              </div>
            </div>
          </div>
        )}
      </div>

      <textarea
        ref={passageRef}
        maxLength={text.length}
        autoCorrect="off"
        autoComplete="off"
        autoCapitalize="off"
        spellCheck="false"
        style={styles.passage}
      />
    </div>
  );
};

const styles = {
  container: {
    width: '100%',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    fontFamily: "'JetBrains Mono', Courier, monospace",
    marginTop: "1.5rem",
  },
  panel: { width: '100%', display: 'flex', flexDirection: 'column', gap: '1rem' },
  textDiv: {
    // minHeight hata diya: height ab viewport decide karta hai
    fontSize: '2.2rem',
    fontWeight: 500,
    letterSpacing: '4px',
    padding: '1.5rem',
    position: 'relative',
    color: '#a8a8a8',
    borderRadius: "1rem",
    backgroundColor: "#2c3f59",
    boxShadow: "0 5px 4px #14283F",
  },
  transform: {
    transition: "all 0.5s ease-in"
  },
  viewport: {
    height: `${LINE_HEIGHT_REM * VISIBLE_LINES}rem`,
    overflow: 'hidden',
    position: 'relative',
  },
  inner: {
    position: 'relative',                 // span.offsetTop ke liye zaroori
    lineHeight: `${LINE_HEIGHT_REM}rem`,
    transition: 'transform 0.25s ease',
  },
  cursor: {
    position: 'absolute',
    width: '4px',
    border: "2px solid dodgerblue",
    background: 'dodgerblue',
    transition: "all 0.04s ease-in",
    borderRadius: "0.5rem"
  },
  restartWrap: {
    display: 'flex',
    justifyContent: 'center',
    marginTop: '1.25rem',
  },
  restartBtn: {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '0.5rem',
    padding: '0.6rem 1.4rem',
    fontFamily: 'inherit',
    fontSize: '1rem',
    fontWeight: 600,
    letterSpacing: '1px',
    color: '#c9d4e3',
    background: 'rgba(255, 255, 255, 0.06)',
    border: '1px solid rgba(255, 255, 255, 0.18)',
    borderRadius: '999px',
    cursor: 'pointer',
    outline: 'none',
    transition: 'all 0.2s ease',
  },
  restartBtnHover: {
    color: '#fff',
    background: 'dodgerblue',
    borderColor: 'dodgerblue',
    boxShadow: '0 4px 14px rgba(30, 144, 255, 0.45)',
    transform: 'translateY(-1px)',
  },
  restartLabel: { letterSpacing: '1px' },
  hint: { textAlign: 'center', color: '#888' },
  passage: { position: 'absolute', opacity: 0, width: 0, height: 0 },
  status: {
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    background: "#F8FAFD",
    border: "1px solid #D8E2F0",
    borderRadius: "16px",
    padding: "18px 22px",
    boxShadow: "0 8px 25px rgba(0,0,0,.08)",
    marginTop: "1rem"
  },
  card: {
    flex: 1,
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  iconBox: {
    width: "58px",
    height: "58px",
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    borderRadius: "12px",
    fontSize: "30px",
  },
  divider: {
    width: "1px",
    height: "60px",
    background: "#E2E8F0",
    margin: "0 22px"
  },
  title: {
    margin: 0,
    fontSize: "14px",
    color: "#5F6B7A",
    fontWeight: 600
  },
  value: {
    margin: "4px 0",
    fontSize: "34px",
    lineHeight: 1,
    fontWeight: 700
  },
  subtitle: {
    fontSize: "15px",
    color: "#64748B",
    fontWeight: 600
  }
};