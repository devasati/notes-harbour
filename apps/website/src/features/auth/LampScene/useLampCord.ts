/**
 * useLampCord — the behaviour of the lamp's pull cord (the look lives in LampScene).
 *
 * Two ways to switch the lamp:
 *   1. Drag the knob downwards past PULL_THRESHOLD px and let go — like a real pull cord.
 *   2. Click/tap it, or focus it and press Enter/Space (it's a real <button>).
 * While dragging, the knob follows the pointer (damped, limited sideways and downwards) and the cord
 * stretches with it; on release it springs back.
 *
 * Reduced motion: visitors who ask their system for less motion get the lamp already on,
 * so the form is available straight away without any animation.
 */
import { type PointerEvent, useRef, useState, useSyncExternalStore } from 'react';

export const REST_CORD_LENGTH = 84; // px from the shade to the knob when hanging still
const PULL_THRESHOLD = 28; // px of downward pull that switches the lamp
const MAX_SIDEWAYS = 35;
const MAX_DOWN = 100;

const REDUCED_QUERY = '(prefers-reduced-motion: reduce)';
const subscribeReduced = (onChange: () => void) => {
  const media = window.matchMedia(REDUCED_QUERY);
  media.addEventListener('change', onChange);
  return () => media.removeEventListener('change', onChange);
};

export function useLampCord() {
  // The visitor's own choice; null = not touched yet (then reduced-motion decides).
  const [userLit, setUserLit] = useState<boolean | null>(null);
  const prefersReduced = useSyncExternalStore(
    subscribeReduced,
    () => window.matchMedia(REDUCED_QUERY).matches,
    () => false, // pre-rendered HTML: lamp off
  );
  const lit = userLit ?? prefersReduced;

  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [dragging, setDragging] = useState(false);
  const start = useRef({ x: 0, y: 0 });
  const moved = useRef(false);
  const suppressClick = useRef(false); // a drag already decided; ignore the click that follows it

  const toggle = () => setUserLit(!lit);

  const onPointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    start.current = { x: event.clientX, y: event.clientY };
    moved.current = false;
    setDragging(true);
    event.currentTarget.setPointerCapture(event.pointerId); // keep receiving moves outside the knob
  };

  const onPointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    if (!dragging) return;
    // Damped movement feels like pulling against a spring.
    const x = Math.max(-MAX_SIDEWAYS, Math.min(MAX_SIDEWAYS, (event.clientX - start.current.x) * 0.3));
    const y = Math.min(MAX_DOWN, Math.max(0, (event.clientY - start.current.y) * 0.6));
    if (Math.abs(x) > 3 || y > 3) moved.current = true;
    setOffset({ x, y });
  };

  const finish = () => {
    if (!dragging) return;
    setDragging(false);
    if (moved.current) {
      suppressClick.current = true;
      if (offset.y > PULL_THRESHOLD) toggle();
    }
    setOffset({ x: 0, y: 0 }); // spring back (CSS transition)
  };

  const onClick = () => {
    if (suppressClick.current) {
      suppressClick.current = false;
      return;
    }
    toggle(); // plain click, tap, Enter or Space
  };

  return {
    lit,
    offset,
    dragging,
    knobHandlers: { onPointerDown, onPointerMove, onPointerUp: finish, onPointerCancel: finish, onClick },
  };
}
