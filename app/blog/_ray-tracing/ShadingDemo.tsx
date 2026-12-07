'use client';

import { useEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';

// The magenta sphere seen head-on, shaded the way TraceRay shades it: brightness = max(n · −L, 0). Drag the light to
// move it; touch the sphere to read the numbers at one point.

type XY = [number, number];
const ALBEDO = [1, 0, 1] as const;
const START_SUN: XY = [1, 1]; // with z = 1 this is (1, 1, 1): the direction back towards the light in the code
const START_PROBE: XY = [0.35, 0.3];

const f2 = (v: number) => (Math.abs(v) < 0.005 ? '0.00' : v.toFixed(2)).replace('-', '−');
const v3 = (v: number[]) => `(${v.map(f2).join(', ')})`;

// −L, the unit vector from the surface towards the light
const toLight = ([sx, sy]: XY) => {
  const l = Math.hypot(sx, sy, 1);
  return [sx / l, sy / l, 1 / l];
};
// the normal at a point of the disc, in sphere radii (the sphere's front faces the viewer, +z)
const normalAt = ([x, y]: XY) => {
  const z2 = 1 - x * x - y * y;
  return z2 < 0 ? null : [x, y, Math.sqrt(z2)];
};

export function ShadingDemo() {
  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [sun, setSun] = useState<XY>(START_SUN);
  const [probe, setProbe] = useState<XY>(START_PROBE);
  const [size, setSize] = useState(300);
  const grab = useRef<'sun' | 'probe' | null>(null);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([e]) => setSize(Math.round(Math.min(340, e.contentRect.width))));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  const R = size * 0.33;
  const toScreen = ([x, y]: XY): XY => [size / 2 + x * R, size / 2 - y * R];
  const fromScreen = (px: number, py: number): XY => [(px - size / 2) / R, (size / 2 - py) / R];
  const LIM = (size / 2 - 14) / R;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const px = Math.round(size * dpr);
    canvas.width = px;
    canvas.height = px;
    const ctx = canvas.getContext('2d')!;
    const img = ctx.createImageData(px, px);
    const s = toLight(sun);
    const rr = R * dpr,
      c = px / 2;
    for (let j = 0; j < px; j++) {
      for (let i = 0; i < px; i++) {
        const x = (i + 0.5 - c) / rr,
          y = (c - j - 0.5) / rr;
        const d2 = x * x + y * y;
        const edge = (1 - Math.sqrt(d2)) * rr; // pixels inside the outline, for a soft edge
        if (edge <= -0.5) continue;
        const nz = Math.sqrt(Math.max(0, 1 - d2));
        const b = Math.max(x * s[0] + y * s[1] + nz * s[2], 0);
        const k = (j * px + i) * 4;
        img.data[k] = ALBEDO[0] * b * 255;
        img.data[k + 1] = ALBEDO[1] * b * 255;
        img.data[k + 2] = ALBEDO[2] * b * 255;
        img.data[k + 3] = Math.min(1, edge + 0.5) * 255;
      }
    }
    ctx.putImageData(img, 0, 0);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    // outline, so the unlit side still reads as part of the sphere
    ctx.strokeStyle = 'rgba(242, 242, 238, 0.18)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(size / 2, size / 2, R, 0, Math.PI * 2);
    ctx.stroke();

    // the terminator: where n · −L = 0 on the side we can see
    const e1 = normalize3(cross3(s, Math.abs(s[2]) < 0.9 ? [0, 0, 1] : [1, 0, 0]));
    const e2 = cross3(s, e1);
    ctx.setLineDash([4, 4]);
    ctx.strokeStyle = 'rgba(242, 242, 238, 0.45)';
    ctx.beginPath();
    let pen = false;
    for (let a = 0; a <= 360; a += 2) {
      const r = (a * Math.PI) / 180;
      const n = [0, 1, 2].map((q) => Math.cos(r) * e1[q] + Math.sin(r) * e2[q]);
      if (n[2] < 0) {
        pen = false;
        continue;
      }
      const [sx, sy] = toScreen([n[0], n[1]]);
      if (pen) ctx.lineTo(sx, sy);
      else ctx.moveTo(sx, sy);
      pen = true;
    }
    ctx.stroke();
    ctx.setLineDash([]);

    // the probe: its normal and the way to the light, seen from the front
    const n = normalAt(probe);
    if (n) {
      const [px0, py0] = toScreen(probe);
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = ctx.fillStyle = '#f2f2ee';
      arrow(ctx, px0, py0, px0 + n[0] * R * 0.55, py0 - n[1] * R * 0.55);
      ctx.strokeStyle = ctx.fillStyle = '#e76624';
      arrow(ctx, px0, py0, px0 + s[0] * R * 0.55, py0 - s[1] * R * 0.55);
      ctx.fillStyle = '#f2f2ee';
      ctx.beginPath();
      ctx.arc(px0, py0, 3.5, 0, Math.PI * 2);
      ctx.fill();
    }

    // the light
    const [lx, ly] = toScreen(sun);
    ctx.fillStyle = '#f2e2aa';
    ctx.strokeStyle = 'rgba(242, 226, 170, 0.6)';
    ctx.beginPath();
    ctx.arc(lx, ly, 7, 0, Math.PI * 2);
    ctx.fill();
    for (let k = 0; k < 8; k++) {
      const a = (k * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(lx + Math.cos(a) * 10, ly + Math.sin(a) * 10);
      ctx.lineTo(lx + Math.cos(a) * 14, ly + Math.sin(a) * 14);
      ctx.stroke();
    }
  }, [sun, probe, size, R]);

  const pos = (e: PointerEvent<HTMLCanvasElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    return fromScreen(((e.clientX - r.left) / r.width) * size, ((e.clientY - r.top) / r.height) * size);
  };
  const clampSun = ([x, y]: XY): XY => [Math.max(-LIM, Math.min(LIM, x)), Math.max(-LIM, Math.min(LIM, y))];
  const onDown = (e: PointerEvent<HTMLCanvasElement>) => {
    const q = pos(e);
    const nearSun = Math.hypot((q[0] - sun[0]) * R, (q[1] - sun[1]) * R) < 22;
    grab.current = !nearSun && normalAt(q) ? 'probe' : 'sun';
    e.currentTarget.setPointerCapture(e.pointerId);
    if (grab.current === 'probe') setProbe(q);
    else setSun(clampSun(q));
  };
  const onMove = (e: PointerEvent<HTMLCanvasElement>) => {
    if (!grab.current) return;
    const q = pos(e);
    if (grab.current === 'sun') setSun(clampSun(q));
    else if (normalAt(q)) setProbe(q);
  };
  const onKey = (e: KeyboardEvent<HTMLCanvasElement>) => {
    const d = { ArrowLeft: [-0.1, 0], ArrowRight: [0.1, 0], ArrowUp: [0, 0.1], ArrowDown: [0, -0.1] }[e.key];
    if (!d) return;
    e.preventDefault();
    setSun(clampSun([sun[0] + d[0], sun[1] + d[1]]));
  };

  const s = toLight(sun);
  const n = normalAt(probe)!;
  const cos = n[0] * s[0] + n[1] * s[1] + n[2] * s[2];
  const b = Math.max(cos, 0);

  return (
    <figure className="bp-chart rt-shade">
      <h4>Lambert shading</h4>
      <p className="bc-sub">Drag the light · touch the sphere to read one point</p>
      <div className="rt-shade-grid">
        <div ref={wrapRef} className="rt-shade-canvas">
          <canvas
            ref={canvasRef}
            style={{ width: size, height: size }}
            tabIndex={0}
            role="img"
            aria-label={`A magenta sphere lit by a light in direction ${v3(s)}. Brightness falls from full where the surface faces the light to black beyond the dashed line, where it turns away. Use the arrow keys to move the light.`}
            onPointerDown={onDown}
            onPointerMove={onMove}
            onPointerUp={() => (grab.current = null)}
            onPointerCancel={() => (grab.current = null)}
            onKeyDown={onKey}
          />
        </div>
        <div className="rt-shade-read">
          <dl className="rt-quad">
            <dt>
              <span className="sw" style={{ background: '#e76624' }} />
              towards the light, −L
            </dt>
            <dd>{v3(s)}</dd>
            <dt>
              <span className="sw" style={{ background: '#f2f2ee' }} />
              normal at the point, n
            </dt>
            <dd>{v3(n)}</dd>
            <dt>n · (−L) = cos θ</dt>
            <dd>{f2(cos)}</dd>
            <dt>brightness = max(cos θ, 0)</dt>
            <dd>{f2(b)}</dd>
            <dt>colour = albedo × brightness</dt>
            <dd>{v3(ALBEDO.map((a) => a * b))}</dd>
          </dl>
          <p className="rt-verdict">
            {cos > 0.97
              ? 'The surface faces the light almost head-on: full colour.'
              : cos > 0
                ? `The surface is tilted ${Math.round((Math.acos(cos) * 180) / Math.PI)}° away from the light, so it catches ${Math.round(cos * 100)}% as much.`
                : 'The surface faces away from the light: the dot product is negative, and max() clamps it to black.'}
          </p>
          <button
            type="button"
            className="rt-btn"
            onClick={() => {
              setSun(START_SUN);
              setProbe(START_PROBE);
            }}
          >
            Reset to the code&apos;s light
          </button>
        </div>
      </div>
    </figure>
  );
}

function cross3(a: number[], b: number[]) {
  return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}
function normalize3(a: number[]) {
  const l = Math.hypot(a[0], a[1], a[2]);
  return a.map((v) => v / l);
}
function arrow(ctx: CanvasRenderingContext2D, x0: number, y0: number, x1: number, y1: number) {
  const ang = Math.atan2(y1 - y0, x1 - x0);
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x1 - 7 * Math.cos(ang - 0.4), y1 - 7 * Math.sin(ang - 0.4));
  ctx.lineTo(x1 - 7 * Math.cos(ang + 0.4), y1 - 7 * Math.sin(ang + 0.4));
  ctx.closePath();
  ctx.fill();
}
