// number formatting shared by the CUDA post's figures

export const comma = (n: number) => Math.round(n).toLocaleString('en-US');

// bytes as B, KiB, MiB or GiB
export function bytes(n: number) {
  const units = ['B', 'KiB', 'MiB', 'GiB'];
  let i = 0;
  while (n >= 1024 && i < units.length - 1) {
    n /= 1024;
    i++;
  }
  return `${Number.isInteger(n) ? n : n.toFixed(1)} ${units[i]}`;
}

// a duration given in milliseconds, in whichever of ns, µs, ms or s reads best
export function time(ms: number) {
  if (ms >= 1000) return `${(ms / 1000).toFixed(2)} s`;
  if (ms >= 1) return `${ms >= 100 ? Math.round(ms) : ms.toFixed(ms >= 10 ? 1 : 2)} ms`;
  if (ms >= 0.001) return `${(ms * 1000).toFixed(ms >= 0.1 ? 0 : 1)} µs`;
  return `${Math.round(ms * 1e6)} ns`;
}

// a ratio, to two significant figures
export function times(r: number) {
  return `${r >= 100 ? comma(r) : r >= 10 ? r.toFixed(0) : r.toFixed(1)}×`;
}
