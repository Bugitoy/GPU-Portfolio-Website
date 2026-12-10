import type React from 'react';
import { useRef } from 'react';

/**
 * Turns the mouse wheel and swipes into single layer steps, on the desktop layout only: phones and tablets
 * scroll the page and step with the Back / Dissect buttons. The wheel steps at most once per gesture, and lets
 * a long panel scroll to its end before it steps.
 */
export function useStepGestures(step: (d: number) => void) {
  const gesture = useRef({ lastEvent: 0, lastStep: 0, touch: null as { x: number; y: number } | null });

  function onWheel(e: React.WheelEvent) {
    if (window.innerWidth <= 980) return;
    const g = gesture.current;
    const now = Date.now();
    const quiet = now - g.lastEvent > 220;
    g.lastEvent = now;
    const panel = (e.target as Element).closest?.('.panel-copy');
    if (panel && panel.scrollHeight > panel.clientHeight + 2) {
      const atTop = panel.scrollTop <= 0;
      const atBottom = panel.scrollTop + panel.clientHeight >= panel.scrollHeight - 2;
      if ((e.deltaY > 0 && !atBottom) || (e.deltaY < 0 && !atTop)) {
        g.lastStep = now;
        return;
      }
    }
    if (Math.abs(e.deltaY) < 8) return;
    const since = now - g.lastStep;
    // a new gesture after a pause, or a long continuous scroll
    if (!((quiet && since > 700) || since > 2200)) return;
    g.lastStep = now;
    step(e.deltaY > 0 ? 1 : -1);
  }

  function onTouchStart(e: React.TouchEvent) {
    const t = e.touches[0];
    gesture.current.touch = t ? { x: t.clientX, y: t.clientY } : null;
  }

  function onTouchEnd(e: React.TouchEvent) {
    const g = gesture.current;
    const t = e.changedTouches[0];
    if (!t || !g.touch || window.innerWidth <= 980) return;
    const dx = t.clientX - g.touch.x;
    const dy = t.clientY - g.touch.y;
    g.touch = null;
    const d = Math.abs(dx) > Math.abs(dy) ? -dx : -dy;
    if (Math.abs(d) < 40) return;
    step(d > 0 ? 1 : -1);
  }

  return { onWheel, onTouchStart, onTouchEnd };
}
