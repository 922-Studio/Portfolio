'use client';

import {useEffect, useRef, useState, type RefObject} from 'react';

// Only keyboard focus holds the pause: a mouse click also focuses a button and would never release it
// (same rule as the projects carousel).
function isKeyboardFocus(el: Element) {
  try {
    return el.matches(':focus-visible');
  } catch {
    return true; // no :focus-visible support: treat as keyboard focus (safe: pauses)
  }
}

// Any of these inside the container counts as manual input and restarts the idle countdown.
const MANUAL_EVENTS = ['keydown', 'wheel', 'touchstart', 'touchmove', 'touchend', 'pointerdown', 'click'] as const;

/**
 * Calls `onAdvance` every `intervalMs` while the user is idle. The countdown restarts on every manual input inside
 * `containerRef` (so the next step comes `intervalMs` after the LAST input). It is paused while the container is
 * hovered or keyboard-focused and while the tab is hidden, and it is off under prefers-reduced-motion.
 * Resuming starts a fresh countdown from the current position.
 */
export function useAutoAdvance(
  containerRef: RefObject<HTMLElement | null>,
  onAdvance: () => void,
  intervalMs: number,
  enabled: boolean,
) {
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [restart, setRestart] = useState(0);
  const advance = useRef(onAdvance);
  useEffect(() => {
    advance.current = onAdvance;
  });

  useEffect(() => {
    const mq = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    if (!mq) return;
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    let hovered = false;
    let focused = false;
    const sync = () => setPaused(hovered || focused || document.hidden);
    const bump = () => setRestart((n) => n + 1);

    // Only a real mouse pointer counts as hover: a touch tap fires mouseenter without a matching mouseleave
    // and would otherwise leave the rotation paused for good.
    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      hovered = true;
      sync();
    };
    const onLeave = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      hovered = false;
      sync();
      bump();
    };
    const onFocusIn = (e: FocusEvent) => {
      if (e.target instanceof Element && isKeyboardFocus(e.target)) focused = true;
      sync();
      bump();
    };
    const onFocusOut = () => { focused = false; sync(); bump(); };
    const onVisibility = () => { sync(); bump(); };

    MANUAL_EVENTS.forEach((ev) => el.addEventListener(ev, bump, {passive: true}));
    el.addEventListener('scroll', bump, {capture: true, passive: true}); // scrolling inside a card
    el.addEventListener('pointerenter', onEnter);
    el.addEventListener('pointerleave', onLeave);
    el.addEventListener('focusin', onFocusIn);
    el.addEventListener('focusout', onFocusOut);
    document.addEventListener('visibilitychange', onVisibility);
    sync();
    return () => {
      MANUAL_EVENTS.forEach((ev) => el.removeEventListener(ev, bump));
      el.removeEventListener('scroll', bump, {capture: true});
      el.removeEventListener('pointerenter', onEnter);
      el.removeEventListener('pointerleave', onLeave);
      el.removeEventListener('focusin', onFocusIn);
      el.removeEventListener('focusout', onFocusOut);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [containerRef]);

  useEffect(() => {
    if (!enabled || reduced || paused) return;
    const id = setTimeout(() => {
      advance.current();
      setRestart((n) => n + 1);
    }, intervalMs);
    return () => clearTimeout(id);
  }, [enabled, reduced, paused, restart, intervalMs]);
}
