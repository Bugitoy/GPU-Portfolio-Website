'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import {
  CAMERA_POSITION,
  LIGHT_DIR,
  SPHERES,
  VERTICAL_FOV,
  add,
  cross,
  css,
  dot,
  normalize,
  rayDirection,
  scale,
  sphereHits,
  sub,
  traceRay,
  type Hit,
  type V3
} from './scene';

// The scene from WalnutApp.cpp in 3D, with the camera firing one ray per pixel of a small image, in the order
// Renderer::Render traces them (bottom row first). Drawn on a 2D canvas with its own projection: no 3D library.

const NX = 32;
const NY = 18;
const N = NX * NY;
const PLANE = 1.6; // how far in front of the camera the image plane is drawn
const FAR = 10; // how far a ray that misses is drawn
const MISS_RATE = 110; // rays per second while playing: misses go by quickly, hits slowly
const HIT_RATE = 24;
const HOLD = 2.5; // seconds on the finished image before it starts again
const CHUNK = 0.35; // rays are drawn in short pieces, so a sphere can hide the pieces behind it
const FLOOR = -1.7; // a reference grid under the scene (it isn't part of the scene)

type Ray = { x: number; y: number; hit: Hit | null; farther: { sphere: number; t: number }[]; pts: V3[] };

const RAYS: Ray[] = [];
for (let y = 0; y < NY; y++) {
  for (let x = 0; x < NX; x++) {
    // pixel centres, so each ray goes through the middle of its cell. The C++ uses x / width, the cell's corner:
    // half a pixel off, invisible at full size but visible at 32 × 18.
    const dir = rayDirection(x + 0.5, y + 0.5, NX, NY);
    const hit = traceRay(CAMERA_POSITION, dir);
    const end = hit ? hit.t : FAR;
    const steps = Math.ceil(end / CHUNK);
    RAYS.push({
      x,
      y,
      hit,
      farther: sphereHits(CAMERA_POSITION, dir).filter((h) => hit && h.sphere !== hit.sphere && h.t > hit.t),
      pts: Array.from({ length: steps + 1 }, (_, j) => add(CAMERA_POSITION, scale(dir, (j / steps) * end)))
    });
  }
}

// the image plane, in front of the camera
const HH = PLANE * Math.tan((VERTICAL_FOV * Math.PI) / 360);
const HW = HH * (NX / NY);
const PZ = CAMERA_POSITION[2] - PLANE;
const planeAt = (u: number, v: number): V3 => [u * HW, v * HH, PZ];
const cellCorners = (x: number, y: number): V3[] => {
  const u0 = (x / NX) * 2 - 1,
    u1 = ((x + 1) / NX) * 2 - 1,
    v0 = (y / NY) * 2 - 1,
    v1 = ((y + 1) / NY) * 2 - 1;
  return [planeAt(u0, v0), planeAt(u1, v0), planeAt(u1, v1), planeAt(u0, v1)];
};

type View = { yaw: number; pitch: number; dist: number; target: V3 };
const TARGET: V3 = [0.5, -0.1, -1.4];
const START: View = { yaw: 0.78, pitch: 0.34, dist: 12.5, target: TARGET };
const MAX_PAN = 6; // how far the point the view orbits may wander from the scene, on each axis
const MIN_DIST = 3.5; // closest zoom: just outside the blue sphere, seen from the target
const MAX_DIST = 26;

type Pt = [x: number, y: number, depth: number];

function projector(view: View, w: number, h: number) {
  const cp = Math.cos(view.pitch);
  const eye = add(view.target, [
    view.dist * cp * Math.sin(view.yaw),
    view.dist * Math.sin(view.pitch),
    view.dist * cp * Math.cos(view.yaw)
  ]);
  const f = normalize(sub(view.target, eye));
  const r = normalize(cross(f, [0, 1, 0]));
  const u = cross(r, f);
  const F = Math.min(w * (w < 560 ? 1.1 : 0.95), h * 1.75); // focal length in pixels
  const P = (p: V3): Pt => {
    const d = sub(p, eye);
    const z = Math.max(dot(d, f), 0.05);
    return [w / 2 + (dot(d, r) / z) * F, h / 2 - (dot(d, u) / z) * F, z];
  };
  return { P, F, eye, r, u };
}

const STYLES: Record<string, [stroke: string, width: number]> = {
  h0: ['rgba(255, 90, 255, 0.30)', 1],
  h1: ['rgba(95, 140, 255, 0.34)', 1],
  m0: ['rgba(220, 220, 215, 0.16)', 1],
  m1: ['rgba(220, 220, 215, 0.06)', 1],
  m2: ['rgba(220, 220, 215, 0.022)', 1],
  fr: ['rgba(220, 220, 215, 0.38)', 1],
  cur: ['#b4e35a', 2]
};

function paint(ctx: CanvasRenderingContext2D, w: number, h: number, view: View, count: number, mono: string) {
  const { P, F } = projector(view, w, h);
  ctx.clearRect(0, 0, w, h);

  // floor grid
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.05)';
  ctx.beginPath();
  for (let x = -4; x <= 5; x++) seg(ctx, P([x, FLOOR, -9]), P([x, FLOOR, 5]));
  for (let z = -9; z <= 5; z++) seg(ctx, P([-4, FLOOR, z]), P([5, FLOOR, z]));
  ctx.stroke();

  // painter's order: everything is sorted into three depth bands around the two spheres
  const sph = SPHERES.map((s, i) => {
    const c = P(s.position);
    return { i, x: c[0], y: c[1], z: c[2], r: (F * s.radius) / Math.sqrt(Math.max(c[2] ** 2 - s.radius ** 2, 0.01)) };
  }).sort((a, b) => b.z - a.z);
  const band = (z: number) => (z > sph[0].z ? 0 : z > sph[1].z ? 1 : 2);
  const segs = [new Map<string, number[]>(), new Map<string, number[]>(), new Map<string, number[]>()];
  const cells: { pts: Pt[]; fill: string }[][] = [[], [], []];
  const add2 = (style: string, a: Pt, b: Pt) => {
    const m = segs[band((a[2] + b[2]) / 2)];
    const list = m.get(style) ?? [];
    if (!list.length) m.set(style, list);
    list.push(a[0], a[1], b[0], b[1]);
  };

  // frustum and plane outline
  const cam = P(CAMERA_POSITION);
  const corners = [planeAt(-1, -1), planeAt(1, -1), planeAt(1, 1), planeAt(-1, 1)].map(P);
  corners.forEach((c, i) => {
    add2('fr', cam, c);
    add2('fr', c, corners[(i + 1) % 4]);
  });

  // traced pixels and their rays
  const cur = count - 1;
  for (let i = 0; i < count; i++) {
    const ray = RAYS[i];
    const pts = cellCorners(ray.x, ray.y).map(P);
    cells[band((pts[0][2] + pts[2][2]) / 2)].push({ pts, fill: ray.hit ? css(ray.hit.color) : '#000' });
    const proj = ray.pts.map(P);
    for (let j = 0; j < proj.length - 1; j++) {
      const t = (j / (proj.length - 1)) * (ray.hit ? ray.hit.t : FAR);
      const style = i === cur ? 'cur' : ray.hit ? `h${ray.hit.sphere}` : t < 2.6 ? 'm0' : t < 5 ? 'm1' : 'm2';
      add2(style, proj[j], proj[j + 1]);
    }
  }

  for (let b = 0; b < 3; b++) {
    for (const c of cells[b]) {
      ctx.fillStyle = c.fill;
      ctx.beginPath();
      c.pts.forEach((p, k) => (k ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1])));
      ctx.closePath();
      ctx.fill();
    }
    for (const style of ['m2', 'm1', 'm0', 'fr', 'h0', 'h1', 'cur']) {
      const list = segs[b].get(style);
      if (!list) continue;
      ctx.strokeStyle = STYLES[style][0];
      ctx.lineWidth = STYLES[style][1];
      ctx.beginPath();
      for (let k = 0; k < list.length; k += 4) {
        ctx.moveTo(list[k], list[k + 1]);
        ctx.lineTo(list[k + 2], list[k + 3]);
      }
      ctx.stroke();
    }
    if (b < 2) {
      const s = sph[b];
      const sphere = SPHERES[s.i];
      const lit = P(add(sphere.position, scale(LIGHT_DIR, -sphere.radius * 0.85)));
      const g = ctx.createRadialGradient(lit[0], lit[1], 0, s.x, s.y, s.r * 1.3);
      g.addColorStop(0, css(sphere.albedo));
      g.addColorStop(0.5, css(scale(sphere.albedo, 0.5)));
      g.addColorStop(1, css(scale(sphere.albedo, 0.05)));
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // the current ray's hit point and surface normal, when that side of the sphere faces us
  const now = RAYS[cur];
  if (now?.hit) {
    const hp = P(now.hit.point);
    const centre = P(SPHERES[now.hit.sphere].position);
    if (hp[2] < centre[2]) {
      const tip = P(add(now.hit.point, scale(now.hit.normal, 0.55)));
      ctx.strokeStyle = '#f2f2ee';
      ctx.fillStyle = '#f2f2ee';
      ctx.lineWidth = 1.5;
      arrow(ctx, hp, tip);
      ctx.beginPath();
      ctx.arc(hp[0], hp[1], 3.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // the light: parallel arrows along its direction
  ctx.strokeStyle = 'rgba(242, 226, 170, 0.75)';
  ctx.fillStyle = 'rgba(242, 226, 170, 0.75)';
  ctx.lineWidth = 1.25;
  for (let k = 0; k < 3; k++) {
    const from: V3 = [2.6 + k * 0.45, 2.7, 1.2 - k * 0.45];
    arrow(ctx, P(from), P(add(from, scale(LIGHT_DIR, 1.1))));
  }

  // camera body
  ctx.fillStyle = '#f2f2ee';
  ctx.fillRect(cam[0] - 4, cam[1] - 4, 8, 8);

  // labels
  ctx.font = `11px ${mono}`;
  const label = (text: string, p: Pt, dx = 0, dy = 0) => {
    const tw = ctx.measureText(text).width;
    const x = Math.max(6, Math.min(w - tw - 6, p[0] + dx - tw / 2)), // kept inside the canvas
      y = p[1] + dy;
    ctx.fillStyle = 'rgba(15, 15, 17, 0.85)';
    ctx.fillRect(x - 4, y - 11, tw + 8, 15);
    ctx.fillStyle = '#a3a39e';
    ctx.fillText(text, x, y);
  };
  label(w < 560 ? 'camera' : 'camera (0, 0, 3)', cam, 0, 22);
  label('image plane', P(planeAt(1, -1)), 0, 20);
  for (const s of SPHERES) label(`r = ${s.radius}`, P(add(s.position, [0, s.radius, 0])), 0, -10);
  label('light', P([3.05, 2.7, 0.75]), 0, -12);

  // the image so far, as the renderer stores it (row 0 at the bottom)
  const cs = w < 480 ? 3 : w < 760 ? 4 : 5;
  const ox = 14,
    oy = 32;
  ctx.fillStyle = '#a3a39e';
  ctx.fillText(`image · ${NX} × ${NY}`, ox, oy - 9);
  ctx.fillStyle = '#000';
  ctx.fillRect(ox, oy, NX * cs, NY * cs);
  for (let i = 0; i < count; i++) {
    const r = RAYS[i];
    if (!r.hit) continue;
    ctx.fillStyle = css(r.hit.color);
    ctx.fillRect(ox + r.x * cs, oy + (NY - 1 - r.y) * cs, cs, cs);
  }
  ctx.strokeStyle = '#3a3a40';
  ctx.lineWidth = 1;
  ctx.strokeRect(ox - 0.5, oy - 0.5, NX * cs + 1, NY * cs + 1);
  if (now) {
    ctx.strokeStyle = '#b4e35a';
    ctx.lineWidth = 1.5;
    ctx.strokeRect(ox + now.x * cs - 1, oy + (NY - 1 - now.y) * cs - 1, cs + 2, cs + 2);
  }
}

function seg(ctx: CanvasRenderingContext2D, a: Pt, b: Pt) {
  ctx.moveTo(a[0], a[1]);
  ctx.lineTo(b[0], b[1]);
}

function arrow(ctx: CanvasRenderingContext2D, a: Pt, b: Pt) {
  const ang = Math.atan2(b[1] - a[1], b[0] - a[0]);
  ctx.beginPath();
  seg(ctx, a, b);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(b[0], b[1]);
  ctx.lineTo(b[0] - 7 * Math.cos(ang - 0.4), b[1] - 7 * Math.sin(ang - 0.4));
  ctx.lineTo(b[0] - 7 * Math.cos(ang + 0.4), b[1] - 7 * Math.sin(ang + 0.4));
  ctx.closePath();
  ctx.fill();
}

export function RayScene() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const view = useRef<View>({ ...START });
  const progress = useRef(0); // rays traced, fractional; runs on past N through the hold
  const countRef = useRef(0);
  const playingRef = useRef(false);
  const dirty = useRef(true);
  const kick = useRef<() => void>(() => {});
  const drag = useRef<{ x: number; y: number; pan: boolean } | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ gap: number; x: number; y: number } | null>(null); // the two fingers at the last move
  const zoomRef = useRef<(factor: number) => void>(() => {});
  const [count, setCount] = useState(0);
  const [playing, setPlaying] = useState(false);

  const setTraced = (c: number) => {
    countRef.current = c;
    setCount(c);
    dirty.current = true;
    kick.current();
  };
  const play = (on: boolean) => {
    playingRef.current = on;
    setPlaying(on);
    kick.current();
  };

  // with reduced motion, open on the finished image and wait for Play
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
      progress.current = N;
      setTraced(N);
    } else play(true);
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const wrap = wrapRef.current!;
    const ctx = canvas.getContext('2d')!;
    const mono = `${getComputedStyle(wrap).getPropertyValue('--font-mono') || ''}, monospace`.replace(/^, /, '');
    let w = 0,
      h = 0,
      raf = 0,
      last = 0,
      held = 0, // seconds spent on the finished image
      onScreen = false;

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth;
      h = Math.round(Math.max(300, Math.min(540, w * 0.58)));
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      dirty.current = true;
    };
    const frame = (time: number) => {
      raf = 0;
      const dt = last ? Math.min(0.05, (time - last) / 1000) : 0;
      last = time;
      if (playingRef.current) {
        if (progress.current < N) {
          progress.current += dt * (RAYS[Math.floor(progress.current)].hit ? HIT_RATE : MISS_RATE);
          held = 0;
        } else if ((held += dt) >= HOLD) progress.current = 0;
        const c = Math.min(N, Math.floor(progress.current));
        if (c !== countRef.current) {
          countRef.current = c;
          setCount(c);
          dirty.current = true;
        }
      }
      if (dirty.current) {
        dirty.current = false;
        paint(ctx, w, h, view.current, countRef.current, mono);
      }
      if (onScreen) raf = requestAnimationFrame(frame);
      else last = 0;
    };
    kick.current = () => {
      if (!raf && onScreen) raf = requestAnimationFrame(frame);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      kick.current();
    });
    ro.observe(wrap);
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      kick.current();
    });
    io.observe(wrap);
    // Ctrl + wheel zooms (a trackpad pinch arrives as one too); a plain wheel keeps scrolling the page. Added by hand
    // because React's wheel listener is passive and can't stop the browser zooming the whole page.
    const wheel = (e: WheelEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      e.preventDefault();
      zoomRef.current(Math.exp(e.deltaY * 0.0025));
    };
    canvas.addEventListener('wheel', wheel, { passive: false });
    return () => {
      canvas.removeEventListener('wheel', wheel);
      ro.disconnect();
      io.disconnect();
      cancelAnimationFrame(raf);
      kick.current = () => {};
    };
  }, []);

  const turn = (dYaw: number, dPitch: number) => {
    view.current.yaw += dYaw;
    view.current.pitch = Math.max(-0.05, Math.min(1.35, view.current.pitch + dPitch));
    dirty.current = true;
    kick.current();
  };
  // factor < 1 moves closer
  const zoom = (factor: number) => {
    view.current.dist = Math.max(MIN_DIST, Math.min(MAX_DIST, view.current.dist * factor));
    dirty.current = true;
    kick.current();
  };
  zoomRef.current = zoom;
  // slides the view sideways and up or down by a screen distance in CSS pixels, so the scene follows the pointer
  const pan = (dx: number, dy: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const { F, r, u } = projector(view.current, canvas.clientWidth, canvas.clientHeight);
    const k = view.current.dist / F; // world units per pixel at the point the view orbits
    const moved = add(view.current.target, add(scale(r, -dx * k), scale(u, dy * k)));
    const clamp = (i: number) => Math.max(TARGET[i] - MAX_PAN, Math.min(TARGET[i] + MAX_PAN, moved[i]));
    view.current.target = [clamp(0), clamp(1), clamp(2)];
    dirty.current = true;
    kick.current();
  };

  // One pointer orbits, or pans with Shift held or the right or middle mouse button. Two fingers on a touch screen
  // pinch to zoom and drag together to pan.
  const twoFingers = () => {
    const [a, b] = [...pointers.current.values()];
    return { gap: Math.hypot(a.x - b.x, a.y - b.y), x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  };
  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    drag.current = { x: e.clientX, y: e.clientY, pan: e.shiftKey || e.button === 1 || e.button === 2 };
    pinch.current = pointers.current.size === 2 ? twoFingers() : null;
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2) {
      const now = twoFingers();
      const last = pinch.current;
      if (last && now.gap > 0) {
        zoom(last.gap / now.gap);
        pan(now.x - last.x, now.y - last.y);
      }
      pinch.current = now;
      return;
    }
    if (!drag.current) return;
    const dx = e.clientX - drag.current.x;
    const dy = e.clientY - drag.current.y;
    if (drag.current.pan) pan(dx, dy);
    else turn(-dx * 0.006, dy * 0.005);
    drag.current = { ...drag.current, x: e.clientX, y: e.clientY };
  };
  const onUp = (e: PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(e.pointerId);
    pinch.current = null;
    // after a pinch, the finger left on the screen carries on orbiting from where it is
    const rest = [...pointers.current.values()][0];
    drag.current = rest ? { ...rest, pan: false } : null;
  };
  const onKey = (e: KeyboardEvent<HTMLCanvasElement>) => {
    if (e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_') {
      e.preventDefault();
      zoom(e.key === '+' || e.key === '=' ? 0.85 : 1 / 0.85);
      return;
    }
    const d = { ArrowLeft: [0.1, 0], ArrowRight: [-0.1, 0], ArrowUp: [0, 0.08], ArrowDown: [0, -0.08] }[e.key];
    if (!d) return;
    e.preventDefault();
    // Shift + arrows pan; the arrow says which way the scene moves
    if (e.shiftKey) pan(-Math.sign(d[0]) * 30, -Math.sign(d[1]) * 30);
    else turn(d[0], d[1]);
  };

  const toggle = () => {
    if (!playing && progress.current >= N) {
      progress.current = 0;
      setTraced(0);
    }
    play(!playing);
  };
  const step = () => {
    play(false);
    const next = countRef.current >= N ? 1 : countRef.current + 1;
    progress.current = next;
    setTraced(next);
  };
  const restart = () => {
    progress.current = 0;
    setTraced(0);
    play(true);
  };
  const reset = () => {
    view.current = { ...START };
    dirty.current = true;
    kick.current();
  };

  const ray = count > 0 ? RAYS[count - 1] : null;
  const name = (i: number) => SPHERES[i].name;

  return (
    <figure className="rt-scene bp-wide">
      <div className="rt-canvas" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          tabIndex={0}
          role="img"
          aria-label="A 3D view of the scene: a camera at (0, 0, 3) looking at a small magenta sphere at the origin and a larger blue sphere behind it. Rays leave the camera through each cell of a 32 by 18 image plane; rays that hit a sphere stop at it and colour their cell, rays that miss fly on and leave their cell black. Drag or use the arrow keys to orbit; Shift and drag, right-drag, drag with two fingers or Shift and the arrow keys to pan; pinch, Ctrl and scroll, or the plus and minus keys to zoom."
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          onKeyDown={onKey}
          onContextMenu={(e) => e.preventDefault()}
        />
      </div>
      <div className="rt-bar">
        <div className="rt-buttons">
          <button type="button" onClick={toggle} aria-pressed={playing}>
            {playing ? 'Pause' : 'Play'}
          </button>
          <button type="button" onClick={step}>
            Next ray
          </button>
          <button type="button" onClick={restart}>
            Restart
          </button>
          <button type="button" onClick={() => zoom(0.8)} aria-label="Zoom in">
            +
          </button>
          <button type="button" onClick={() => zoom(1 / 0.8)} aria-label="Zoom out">
            −
          </button>
          <button type="button" onClick={reset}>
            Reset view
          </button>
        </div>
        <p className="rt-readout">
          {!ray ? (
            <>Rays leave the camera one pixel at a time, bottom row first.</>
          ) : (
            <>
              <b>
                Ray {count} of {N}
              </b>{' '}
              · pixel ({ray.x}, {ray.y}) ·{' '}
              {ray.hit ? (
                <>
                  hits the {name(ray.hit.sphere)} sphere at t = {ray.hit.t.toFixed(2)}, brightness{' '}
                  {ray.hit.brightness.toFixed(2)}
                  {ray.farther.length > 0 &&
                    ` (it also crosses the ${name(ray.farther[0].sphere)} sphere at t = ${ray.farther[0].t.toFixed(2)}, but the nearer hit wins)`}
                </>
              ) : (
                <>misses both spheres, so the pixel stays black</>
              )}
            </>
          )}
        </p>
      </div>
      <figcaption>
        <b>
          Drag to orbit; Shift + drag, right-drag or two fingers to pan; pinch, Ctrl + scroll or the + and − buttons to
          zoom.
        </b>{' '}
        The camera fires one ray through each cell of a 32 × 18 image. A ray that hits a sphere stops there and its cell
        takes the sphere&apos;s shaded colour; a ray that misses flies on and leaves its cell black. The grid underneath
        is only there to show depth.
      </figcaption>
    </figure>
  );
}
