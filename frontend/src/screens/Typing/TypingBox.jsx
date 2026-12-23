import { memo, useEffect, useRef, useState } from 'react';
import "./TypingBox.css";
import { VscDebugRestart } from "react-icons/vsc";
import { IoSpeedometerOutline } from "react-icons/io5";
import { TbTargetArrow } from "react-icons/tb";
import { FaRegKeyboard } from "react-icons/fa6";
import { FaExclamationTriangle } from "react-icons/fa";
import { GiTimeTrap } from "react-icons/gi";

const CHARS =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()_+-=[]{}|;:',.<>?/`~\\\" ";

const CHAPTER_PASS_ACCURACY = 80; // learning mode: min % correct chars to advance a chapter

const VISIBLE_LINES = 3;       // ek saath kitni lines dikhni chahiye (4 chahiye to 4 kar do)
const LINE_HEIGHT_REM = 3.5;   // ek line ki height (rem mein)

// labels under the live stats (they used to be hardcoded "Good" / "Excellent")
const getWpmTier = (wpm) => {
  if (wpm >= 60) return { text: "Fast", color: "#0EA5E9" };
  if (wpm >= 40) return { text: "Great", color: "#16A34A" };
  if (wpm >= 20) return { text: "Good", color: "#2FB344" };
  return { text: "Warming up", color: "#D97706" };
};

const getAccuracyTier = (accuracy) => {
  if (accuracy >= 95) return { text: "Excellent", color: "#20C05C" };
  if (accuracy >= 90) return { text: "Great", color: "#2FB344" };
  if (accuracy >= CHAPTER_PASS_ACCURACY) return { text: "Good", color: "#D97706" };
  return { text: "Needs work", color: "#DC2626" };
};

// A wrong key gets a red box + underline, not just red text. That makes mistakes on spaces
// visible too (a red space has no glyph to colour, but it can have a background).
const WRONG_STYLE = {
  color: '#ff8a8a',
  borderBottom: '2px solid #ff6b6b',
  background: 'rgba(255, 107, 107, 0.28)',
  borderRadius: '4px',
};

// One character of the passage. memo() means only the characters whose colour changed
// re-render on a keystroke (matters now that practice mode shows a long text).
const Char = memo(function Char({ char, color, borderBottom, background, borderRadius, index, registry }) {
  return (
    <span ref={(el) => (registry.current[index] = el)} style={{ color, borderBottom, background, borderRadius }}>
      {char}
    </span>
  );
});

export const TypingBox = ({
  text,
  timerDuration,
  onStart,
  onFinish,
  mode = "practice",        // "learning" | "practice"
  isChapterCompleted,        // only called when mode === "learning"
  onRestart,                 // called by the restart button; falls back to a page reload if not passed
  endless = false,           // true -> text is only a long supply, so don't show "x / total" and a % of it
  bestWpm,                   // pass this only in learning mode -> shows "Best WPM" stat
}) => {

  const rootRef = useRef(null);       // whole typing box: copy/paste blocking only applies inside it
  const textDivRef = useRef(null);
  const onRestartRef = useRef(onRestart);
  const innerRef = useRef(null);      // scrolling text container (cursor + spans iske andar)
  const passageRef = useRef(null);
  const spanRefs = useRef([]);

  const curPositionRef = useRef(0);
  const correctCharsRef = useRef(0);
  const totalTypedRef = useRef(0);
  const correctAtRef = useRef([]);   // correctAtRef.current[i] === true -> position i is currently typed correctly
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
  const [capsOn, setCapsOn] = useState(false);

  useEffect(() => {
    onRestartRef.current = onRestart;
  });

  // keyboard focus goes to the (hidden) input straight away, so typing works right after a
  // restart or after using the timer dropdown, and the page doesn't scroll on Space
  useEffect(() => {
    passageRef.current?.focus({ preventScroll: true });
  }, []);

  // the timer can be changed in the header before the test starts (story mode doesn't remount the box)
  useEffect(() => {
    if (!hasStartedRef.current) setTimeLeft(timerDuration);
  }, [timerDuration]);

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
    // block these only inside the typing box; copy / paste / select elsewhere on the page keep working
    const edgeCases = ["paste", "copy", "cut", "drop", "dragover", "select"];
    const preventDefault = (e) => {
      if (rootRef.current?.contains(e.target)) e.preventDefault();
    };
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

      correctAtRef.current[pos - 1] = isMatch;

      if (isMatch) {
        correctCharsRef.current++;
      } else {
        weakKeysRef.current[expected] = (weakKeysRef.current[expected] || 0) + 1;
      }

      setCharStates((prev) => {
        const next = [...prev];
        next[pos - 1] = isMatch
          ? { color: 'white', borderBottom: '0' }
          : WRONG_STYLE;
        return next;
      });

      updateLiveStats();

      if (curPositionRef.current >= text.length) endGameRef.current();
    };

    const handleKeydown = (e) => {
      if (finishedRef.current) return;

      // leave the page's own form fields (timer / difficulty dropdowns) alone
      const target = e.target;
      const inOtherField =
        target !== passageRef.current &&
        target instanceof HTMLElement &&
        (["INPUT", "SELECT", "TEXTAREA"].includes(target.tagName) || target.isContentEditable);
      if (inOtherField) return;

      // Caps Lock warning
      setCapsOn(Boolean(e.getModifierState && e.getModifierState("CapsLock")));

      // Esc = restart
      if (e.key === "Escape") {
        if (onRestartRef.current) {
          e.preventDefault();
          onRestartRef.current();
        }
        return;
      }

      if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(e.key)) {
        e.preventDefault();
      }

      // Ctrl / Alt / Cmd shortcuts (Ctrl+R, Ctrl+L, ...) are never typing. (AltGr is how some
      // keyboard layouts type @ # etc., so that one is allowed.)
      if ((e.ctrlKey || e.metaKey || e.altKey) && !(e.getModifierState && e.getModifierState("AltGraph"))) {
        const blocked = ["Backspace", "c", "v", "x"].includes(e.key);
        if (blocked && rootRef.current?.contains(target)) e.preventDefault();
        return;
      }

      if (e.key === "Enter") {
        e.preventDefault();
      } else if (e.key === 'Backspace') {
        if (!hasStartedRef.current || curPositionRef.current === 0) return;
        curPositionRef.current--;
        const pos = curPositionRef.current;
        // erasing a correct key takes it back out of the counts, so
        // type -> backspace -> retype can't be used to inflate WPM or accuracy.
        // (a wrong key stays counted in totalTyped, so mistakes still cost accuracy)
        if (correctAtRef.current[pos]) {
          correctAtRef.current[pos] = false;
          correctCharsRef.current--;
          totalTypedRef.current--;
        }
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

    const handleKeyup = (e) => {
      setCapsOn(Boolean(e.getModifierState && e.getModifierState("CapsLock")));
    };

    document.addEventListener('keydown', handleKeydown);
    document.addEventListener('keyup', handleKeyup);

    return () => {
      edgeCases.forEach((edge) => document.removeEventListener(edge, preventDefault));
      document.removeEventListener('click', handleClick);
      document.removeEventListener('keydown', handleKeydown);
      document.removeEventListener('keyup', handleKeyup);
    };
  }, [text, onStart, mode]);

  const wpmTier = getWpmTier(liveStats.wpm);
  const accuracyTier = getAccuracyTier(liveStats.accuracy);

  return (
    <div style={styles.container} ref={rootRef}>
      <div style={styles.panel}>
        <div
          style={started && !finished ? { ...styles.textDiv, ...styles.transform } : styles.textDiv}
          ref={textDivRef}
        >
          {capsOn && (
            <div style={styles.capsBadge} role="status">
              <FaExclamationTriangle size={12} /> Caps Lock is on
            </div>
          )}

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
                <Char
                  key={i}
                  index={i}
                  char={char}
                  color={charStates[i].color}
                  borderBottom={charStates[i].borderBottom}
                  background={charStates[i].background}
                  borderRadius={charStates[i].borderRadius}
                  registry={spanRefs}
                />
              ))}
            </div>
          </div>

          {/* Restart button viewport ke neeche */}
          <div style={styles.restartWrap}>
            <button
              type="button"
              aria-label="Restart"
              title="Restart"
              onClick={() => (onRestart ? onRestart() : window.location.reload())}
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
          <p style={styles.hint}>
            Start typing to begin — the timer starts on your first keystroke.
            {onRestart ? " Press Esc any time to restart." : ""}
          </p>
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
                <span style={{ ...styles.subtitle, color: wpmTier.color }}>{wpmTier.text}</span>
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
                <span style={{ ...styles.subtitle, color: accuracyTier.color }}>{accuracyTier.text}</span>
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
                  {!endless && <span style={{ fontSize: "22px", color: "#666" }}> / {text.length}</span>}
                </h2>
                <span style={styles.subtitle}>
                  {endless ? "until time's up" : `${Math.round((liveStats.typed / text.length) * 100)}%`}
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
  capsBadge: {
    position: 'absolute',
    top: '0.4rem',
    right: '1rem',
    zIndex: 2,
    display: 'flex',
    alignItems: 'center',
    gap: '0.4rem',
    padding: '0.15rem 0.75rem',
    fontSize: '0.8rem',
    fontWeight: 700,
    letterSpacing: '0.5px',
    color: '#92400E',
    background: '#FEF3C7',
    borderRadius: '999px',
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