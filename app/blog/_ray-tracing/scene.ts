// The scene from WalnutApp.cpp and ports of Camera::RecalculateRayDirections and Renderer::TraceRay, shared by the
// interactive figures so they trace exactly what the C++ traces. Plain functions, no React: safe on either side.

export type V3 = readonly [number, number, number];

export const add = (a: V3, b: V3): V3 => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
export const sub = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
export const scale = (a: V3, s: number): V3 => [a[0] * s, a[1] * s, a[2] * s];
export const dot = (a: V3, b: V3) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
export const cross = (a: V3, b: V3): V3 => [
  a[1] * b[2] - a[2] * b[1],
  a[2] * b[0] - a[0] * b[2],
  a[0] * b[1] - a[1] * b[0]
];
export const normalize = (a: V3): V3 => scale(a, 1 / Math.hypot(a[0], a[1], a[2]));

export type Sphere = { name: string; position: V3; radius: number; albedo: V3 };

export const SPHERES: readonly Sphere[] = [
  { name: 'magenta', position: [0, 0, 0], radius: 0.5, albedo: [1, 0, 1] },
  { name: 'blue', position: [1, 0, -5], radius: 1.5, albedo: [0.2, 0.3, 1] }
];

export const CAMERA_POSITION: V3 = [0, 0, 3];
export const VERTICAL_FOV = 45; // degrees
export const LIGHT_DIR = normalize([-1, -1, -1]); // the way the light travels

// Camera::RecalculateRayDirections for the starting view (looking down -z): the inverse projection comes down to
// scaling by tan(fov / 2) and the aspect ratio, and the inverse view is the identity
export function rayDirection(x: number, y: number, width: number, height: number): V3 {
  const u = (x / width) * 2 - 1;
  const v = (y / height) * 2 - 1;
  const k = Math.tan((VERTICAL_FOV * Math.PI) / 360);
  return normalize([u * k * (width / height), v * k, -1]);
}

// the nearer root for every sphere the ray's line meets, before TraceRay keeps the smallest
export function sphereHits(origin: V3, dir: V3): { sphere: number; t: number }[] {
  const hits: { sphere: number; t: number }[] = [];
  SPHERES.forEach((s, i) => {
    const o = sub(origin, s.position);
    const a = dot(dir, dir);
    const b = 2 * dot(o, dir);
    const c = dot(o, o) - s.radius * s.radius;
    const discriminant = b * b - 4 * a * c;
    if (discriminant < 0) return;
    hits.push({ sphere: i, t: (-b - Math.sqrt(discriminant)) / (2 * a) });
  });
  return hits;
}

export type Hit = { sphere: number; t: number; point: V3; normal: V3; brightness: number; color: V3 };

// Renderer::TraceRay, line for line (including the missing t > 0 check); null is a miss, which the C++ returns as black
export function traceRay(origin: V3, dir: V3): Hit | null {
  let closest = -1;
  let hitDistance = Number.MAX_VALUE;
  for (const { sphere, t } of sphereHits(origin, dir)) {
    if (t < hitDistance) {
      hitDistance = t;
      closest = sphere;
    }
  }
  if (closest < 0) return null;

  const s = SPHERES[closest];
  const local = add(sub(origin, s.position), scale(dir, hitDistance));
  const normal = normalize(local);
  const brightness = Math.max(dot(normal, scale(LIGHT_DIR, -1)), 0);
  return {
    sphere: closest,
    t: hitDistance,
    point: add(s.position, local),
    normal,
    brightness,
    color: scale(s.albedo, brightness)
  };
}

// 0–1 colour to a CSS colour
export const css = (c: V3, alpha = 1) =>
  `rgba(${Math.round(c[0] * 255)}, ${Math.round(c[1] * 255)}, ${Math.round(c[2] * 255)}, ${alpha})`;
