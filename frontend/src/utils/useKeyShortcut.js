import { useEffect, useRef } from "react";

/**
 * Run `handler` when one of `keys` is pressed (e.g. ["Enter", "Escape"]).
 *
 * - ignored while a form control / button / link has focus (so Enter still "clicks" a focused button
 *   instead of firing twice, and the select dropdowns keep working)
 * - ignored with Ctrl / Alt / Meta held, and for held-down key repeat
 * - starts `delayMs` after it is enabled, so a key you were still pressing when a screen appeared
 *   can't trigger it by accident
 */
export function useKeyShortcut(keys, handler, { enabled = true, delayMs = 400 } = {}) {
  const handlerRef = useRef(handler);
  useEffect(() => {
    handlerRef.current = handler;
  });

  const keyList = keys.join("|");

  useEffect(() => {
    if (!enabled) return;
    const armedAt = Date.now() + delayMs;

    const onKeyDown = (e) => {
      if (Date.now() < armedAt || e.repeat) return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;
      if (!keyList.split("|").includes(e.key)) return;

      const t = e.target;
      if (t instanceof HTMLElement) {
        if (["INPUT", "SELECT", "TEXTAREA", "BUTTON", "A"].includes(t.tagName) || t.isContentEditable) return;
      }

      e.preventDefault();
      handlerRef.current();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [enabled, delayMs, keyList]);
}
