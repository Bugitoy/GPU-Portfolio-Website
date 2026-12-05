import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FIRST_ZOOM, LAST, layerClass } from './levels';

// zoom ratio (1/s) from each layer's parent into it; the CSS reads --zoom-scale = ratio^progress
const ZOOM_RATIO: Record<number, number> = { 4: 1.7274, 5: 3.2223, 6: 12.2727, 7: 11.5628, 8: 3.8095, 9: 4.5714 };
const ZOOM_MS = 1800;
// when more steps are queued behind this one (fast scrolling), each zoom runs quicker so the chain keeps up
const FAST_MS = 950;
// deep layers stand up in 3D once settled; they lie flat again (CSS, .5s) before the camera moves
const UNTILT_MS = 550;
// the CSS-driven steps (rack → card → cooler → board) take this long to land; a camera zoom waits for them,
// and the next CSS step waits at least CSS_GAP_MS so quick scrolling still plays each one
const CSS_STEP_MS: Record<number, number> = { 1: 2400, 2: 1900, 3: 1700 };
const CSS_GAP_MS = 700;
// queued scrolling may run at most this many layers ahead of the one on screen
const MAX_AHEAD = 3;

const easeInOut = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeOut = (t: number) => 1 - Math.pow(1 - t, 3);
const clampLevel = (n: number) => Math.max(0, Math.min(LAST, n));

// a camera step: one clock drives both layers of a matched zoom, so it must never be cut mid-flight
const isZoom = (a: number, b: number) => Math.abs(a - b) === 1 && Math.max(a, b) >= FIRST_ZOOM;

export type Dir = 'fwd' | 'back';

type Zoom = { from: number; to: number; progress: number; rush?: (() => void) | null };

// bookkeeping shared by the queue, its timers and the clock; none of it is rendered
type Stepper = {
  level: number; // the layer on the page, updated once React has committed it
  target?: number; // where scrolling has asked to go
  zoom: Zoom | null; // the camera zoom in flight
  pending: { from: number; to: number; reversing: boolean } | null; // a step waiting for its classes to commit
  raf: number;
  wait?: ReturnType<typeof setTimeout>;
  cssAt: number; // when the last CSS-driven step started (0 if the last step was a zoom)
  cssStep: number;
  clockEls: HTMLElement[]; // the two layers the clock is writing to
};

/**
 * Moves the teardown between layers.
 *
 * go(n) jumps straight to a layer (the layer dots, Reassemble), dropping anything queued. step(±1) moves the
 * target one layer (scroll, swipe, Back, Dissect) and a queue walks there one layer at a time, waiting for
 * each step to land. Steps between two zoom layers are camera zooms: one clock writes --zoom-progress and
 * --zoom-scale onto the parent and child layers each frame. worldRef must be attached to the .world element.
 */
export function useLayerSteps() {
  const [view, setView] = useState<{ level: number; from: number; dir: Dir }>({ level: 0, from: 0, dir: 'fwd' });
  const worldRef = useRef<HTMLDivElement>(null);
  const stepper = useRef<Stepper>({ level: 0, zoom: null, pending: null, raf: 0, cssAt: 0, cssStep: 0, clockEls: [] });

  function go(n: number) {
    const s = stepper.current;
    const cur = s.level;
    const level = clampLevel(n);
    s.target = level;
    if (level === cur) return;
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = 0;
    s.zoom = null;
    clearTimeout(s.wait);
    start(cur, level, false);
  }

  function step(d: number) {
    const s = stepper.current;
    const cur = s.level;
    const base = s.target === undefined ? cur : s.target;
    s.target = clampLevel(Math.max(cur - MAX_AHEAD, Math.min(cur + MAX_AHEAD, base + d)));
    // more steps now wait behind a zoom running at normal speed: let it hurry to land
    if (s.zoom?.rush && s.target !== s.zoom.to) s.zoom.rush();
    pump();
  }

  // take the next step towards the target, if nothing is in the way
  function pump() {
    const s = stepper.current;
    clearTimeout(s.wait);
    const cur = s.level;
    if (s.target === undefined || s.target === cur) return;
    const next = cur + (s.target > cur ? 1 : -1);
    if (s.zoom) {
      // turning round mid-zoom: it is the same two layers, so the same clock simply runs back from where it is
      if (next === s.zoom.from) start(cur, next, true);
      // anything else waits; the clock calls pump() when it lands
      return;
    }
    const since = Date.now() - s.cssAt;
    const need = isZoom(cur, next) ? CSS_STEP_MS[s.cssStep] || 0 : CSS_GAP_MS;
    if (s.cssAt && since < need) {
      s.wait = setTimeout(pump, need - since);
      return;
    }
    start(cur, next, false);
  }

  function start(from: number, to: number, reversing: boolean) {
    // the clock starts in the layout effect below, once the new level's classes are on the page;
    // starting it here would repaint the old level with the reset clock for a frame (a flicker)
    stepper.current.pending = { from, to, reversing };
    setView({ level: to, from, dir: to > from ? 'fwd' : 'back' });
  }

  // is this deep layer currently standing up in 3D? (then it needs to lie flat before the camera moves)
  function raised(k: number) {
    if (k < FIRST_ZOOM) return false;
    const stage = worldRef.current?.querySelector('.' + layerClass(k) + ' .tilt-stage');
    if (!stage) return false;
    const m = getComputedStyle(stage).transform;
    if (!m || m.indexOf('matrix3d(') !== 0) return false;
    return Math.abs(parseFloat(m.slice(9).split(',')[10])) > 0.05;
  }

  // one clock per step, written straight onto the two layers it moves so they stay locked frame by frame;
  // writing it on the world box instead would restyle every element of every layer on each frame
  function runZoomClock(from: number, to: number, reversing: boolean) {
    const s = stepper.current;
    const world = worldRef.current;
    if (!world) return;
    if (s.raf) cancelAnimationFrame(s.raf);
    s.raf = 0;
    world.removeAttribute('data-zoom');
    const k = Math.max(from, to);
    const ratio = ZOOM_RATIO[k] || 1;
    const end = to > from ? 1 : 0;
    const camera = isZoom(from, to);
    const begin = reversing && s.zoom ? s.zoom.progress : 1 - end;
    const zoom: Zoom | null = camera ? { from, to, progress: begin } : null;
    s.zoom = zoom;
    s.clockEls.forEach((el) => {
      el.style.removeProperty('--zoom-progress');
      el.style.removeProperty('--zoom-scale');
    });
    // the parent and child layers of a camera step are the only two elements that read the clock
    s.clockEls = camera
      ? [k - 1, k]
          .map((n) => world.querySelector<HTMLElement>('.' + layerClass(n)))
          .filter((el): el is HTMLElement => !!el)
      : [];
    const set = (p: number) => {
      const scale = String(Math.pow(ratio, p));
      for (const el of s.clockEls) {
        el.style.setProperty('--zoom-progress', String(p));
        el.style.setProperty('--zoom-scale', scale);
      }
      if (s.zoom) s.zoom.progress = p;
    };
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!zoom || reduce) {
      set(end);
      s.zoom = null;
      if (camera) pump();
      return;
    }
    // while the camera moves, the CSS promotes the two layers to their own GPU layers and pauses decorative loops
    world.setAttribute('data-zoom', '');
    const hold = !reversing && raised(from) ? UNTILT_MS : 0;
    const queued = s.target !== undefined && s.target !== to;
    // one leg of the clock: from a value to the end, over a time, with an ease; rush() swaps in a quicker leg mid-flight
    let a = begin;
    let dur = Math.abs(end - begin) * (queued ? FAST_MS : ZOOM_MS);
    let ease = reversing ? easeOut : easeInOut;
    let t0 = performance.now() + hold;
    if (!queued) {
      zoom.rush = () => {
        const now = performance.now();
        a = zoom.progress;
        dur = Math.abs(end - a) * FAST_MS;
        ease = easeOut;
        t0 = Math.max(now, t0);
        zoom.rush = null;
      };
    }
    set(begin);
    const tick = (now: number) => {
      const t = dur > 0 ? Math.max(0, Math.min(1, (now - t0) / dur)) : 1;
      set(a + (end - a) * ease(t));
      if (t < 1) {
        s.raf = requestAnimationFrame(tick);
        return;
      }
      s.raf = 0;
      s.zoom = null;
      world.removeAttribute('data-zoom');
      pump();
    };
    s.raf = requestAnimationFrame(tick);
  }

  // runs after React has put a new level's classes on the page, before the browser paints it
  useLayoutEffect(() => {
    const s = stepper.current;
    s.level = view.level;
    if (!s.pending) return;
    const { from, to, reversing } = s.pending;
    s.pending = null;
    const css = Math.abs(to - from) === 1 && !isZoom(from, to);
    s.cssAt = css ? Date.now() : 0;
    s.cssStep = Math.max(from, to);
    runZoomClock(from, to, reversing);
    if (css) pump();
    // the step functions read only the stepper ref and the state setter, so running the latest ones is safe
  }, [view]);

  useEffect(() => {
    const s = stepper.current;
    return () => {
      if (s.raf) cancelAnimationFrame(s.raf);
      clearTimeout(s.wait);
    };
  }, []);

  return { ...view, worldRef, go, step };
}
