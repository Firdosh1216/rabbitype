import { useEffect, useMemo } from "react";
import { FaCheck, FaBookOpen, FaTrophy } from "react-icons/fa";
import "./celebrationModal.css";

const CONFETTI_COLORS = ["#1e90ff", "#22c55e", "#f59e0b", "#ef4444", "#a855f7", "#06b6d4"];

const BADGE_ICON = {
  chapter: <FaCheck />,
  story: <FaBookOpen />,
  game: <FaTrophy />,
};

function makeConfetti(count) {
  return Array.from({ length: count }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.6,
    duration: 1.8 + Math.random() * 1.6,
    drift: Math.round((Math.random() - 0.5) * 160),
    rotation: Math.round(240 + Math.random() * 600),
    color: CONFETTI_COLORS[i % CONFETTI_COLORS.length],
  }));
}

/**
 * Popup shown after the user clears a chapter / a whole story / the last story.
 * variant: "chapter" | "story" | "game"
 */
export const CelebrationModal = ({
  show,
  variant = "chapter",
  title,
  message,
  highlight,
  detail,
  primaryLabel,
  onPrimary,
  secondaryLabel,
  onSecondary,
}) => {
  const pieces = useMemo(
    () => makeConfetti(variant === "chapter" ? 40 : 70),
    [variant, show]
  );

  // Esc = same as "View score"
  useEffect(() => {
    if (!show || !onSecondary) return;
    const onKey = (e) => e.key === "Escape" && onSecondary();
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [show, onSecondary]);

  if (!show) return null;

  return (
    <div className="cm-overlay" role="dialog" aria-modal="true" aria-labelledby="cm-title">
      <div className="cm-card">
        <div className="cm-confetti" aria-hidden="true">
          {pieces.map((p) => (
            <span
              key={p.id}
              className="cm-piece"
              style={{
                left: `${p.left}%`,
                background: p.color,
                "--delay": `${p.delay}s`,
                "--dur": `${p.duration}s`,
                "--drift": `${p.drift}px`,
                "--rot": `${p.rotation}deg`,
              }}
            />
          ))}
        </div>

        <div className="cm-content">
          <div className={`cm-badge cm-badge--${variant}`}>{BADGE_ICON[variant]}</div>

          <h2 id="cm-title" className="cm-title">{title}</h2>
          <p className="cm-message">{message}</p>

          {highlight && <div className="cm-highlight">{highlight}</div>}
          {detail && <p className="cm-detail">{detail}</p>}

          <div className="cm-actions">
            <button type="button" className="cm-btn cm-btn--primary" onClick={onPrimary} autoFocus>
              {primaryLabel}
            </button>
            {secondaryLabel && (
              <button type="button" className="cm-btn cm-btn--secondary" onClick={onSecondary}>
                {secondaryLabel}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
