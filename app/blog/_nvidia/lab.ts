import { useEffect, useState, useSyncExternalStore } from 'react';
import { parse, type Gpu, type MetricKey, type Seg } from './gpus';

// State shared by the GPU figures in "Every NVIDIA GPU": the atlas, the explorer, the architecture cards and the
// comparison sit in different places in the post but read and write one small store, so picking a GPU anywhere
// shows it everywhere. The dataset is fetched once, when the first figure mounts.

export type Data = { list: Gpu[]; byId: Map<string, Gpu> };

let loading: Promise<Data> | null = null;

function load() {
  loading ??= fetch('/blog/nvidia/gpus.json')
    .then((r) => {
      if (!r.ok) throw new Error(`gpus.json: ${r.status}`);
      return r.json();
    })
    .then((raw) => {
      const list = parse(raw);
      return { list, byId: new Map(list.map((g) => [g.id, g])) };
    });
  loading.catch(() => (loading = null)); // let a later mount try again
  return loading;
}

// null while loading, 'error' if the request failed. The first render is always null, on the server and in the
// browser alike, so hydration matches.
export function useGpus(): Data | null | 'error' {
  const [data, setData] = useState<Data | null | 'error'>(null);
  useEffect(() => {
    let live = true;
    load().then(
      (d) => live && setData(d),
      () => live && setData('error')
    );
    return () => {
      live = false;
    };
  }, []);
  return data;
}

export type Lab = {
  sel: string; // the GPU shown in the detail card
  cmp: string[]; // up to four GPUs in the comparison
  segs: Seg[]; // empty: every segment
  arch: string; // '' : every architecture
  q: string; // search text
  sort: MetricKey | 'date' | 'name';
  desc: boolean;
};

const INITIAL: Lab = {
  sel: 'geforce-rtx-5090',
  cmp: ['geforce-gtx-1080-ti', 'geforce-rtx-4090', 'geforce-rtx-5090'],
  segs: [],
  arch: '',
  q: '',
  sort: 'date',
  desc: true
};

let lab = INITIAL;
const subs = new Set<() => void>();

export function setLab(patch: Partial<Lab>) {
  lab = { ...lab, ...patch };
  subs.forEach((f) => f());
}

function subscribe(f: () => void) {
  subs.add(f);
  return () => void subs.delete(f);
}

export const useLab = () =>
  useSyncExternalStore(
    subscribe,
    () => lab,
    () => INITIAL
  );

export const MAX_COMPARE = 4;

export function toggleCompare(id: string) {
  const cmp = lab.cmp.includes(id) ? lab.cmp.filter((x) => x !== id) : [...lab.cmp, id].slice(-MAX_COMPARE); // a fifth pushes out the oldest
  setLab({ cmp });
}

// pick a GPU and put it in the address bar (#gpu=<id>), so the view can be shared
export function select(id: string) {
  setLab({ sel: id });
  history.replaceState(null, '', `#gpu=${id}`);
}

// a link such as /blog/nvidia-gpus#gpu=geforce-gtx-1080-ti or #compare=a,b,c opens with that GPU picked
export function useHashLink(data: Data | null | 'error', onGpu: () => void) {
  useEffect(() => {
    if (!data || data === 'error') return;
    const m = /^#(gpu|compare)=([\w,.-]+)$/.exec(location.hash);
    if (!m) return;
    const ids = m[2].split(',').filter((id) => data.byId.has(id));
    if (!ids.length) return;
    if (m[1] === 'gpu') {
      setLab({ sel: ids[0] });
      onGpu();
    } else {
      setLab({ cmp: ids.slice(0, MAX_COMPARE) });
      document.getElementById('compare-sec')?.scrollIntoView({ block: 'start' });
    }
  }, [data]); // once, when the data arrives
}

// the GPUs that pass the shared filters
export function matches(g: Gpu, f: Pick<Lab, 'segs' | 'arch' | 'q'>) {
  if (f.segs.length && !f.segs.includes(g.seg)) return false;
  if (f.arch && g.arch !== f.arch) return false;
  if (f.q) {
    const hay = `${g.n} ${g.v ?? ''} ${g.die ?? ''} ${g.code ?? ''} ${g.ser ?? ''} ${g.arch}`.toLowerCase();
    return f.q
      .toLowerCase()
      .split(/\s+/)
      .every((w) => hay.includes(w));
  }
  return true;
}
