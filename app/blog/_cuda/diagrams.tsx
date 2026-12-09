// Static figures for the CUDA post: SVG diagrams styled by the .dg rules in app/styles/blog/post.css. No client
// JavaScript. The numbers are my laptop's (see data.ts).

function Defs({ id }: { id: string }) {
  return (
    <defs>
      {(['h', 'a'] as const).map((k) => (
        <marker
          key={k}
          id={`${id}-${k}`}
          viewBox="0 0 10 10"
          refX="9"
          refY="5"
          markerWidth="7"
          markerHeight="7"
          orient="auto-start-reverse"
        >
          <path d="M0 0L10 5L0 10z" className={k === 'a' ? 'head acc' : 'head'} />
        </marker>
      ))}
    </defs>
  );
}

function Box({
  x,
  y,
  w,
  h,
  title,
  lines,
  acc
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  title: string;
  lines: string[];
  acc?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={w} height={h} className={acc ? 'dg-box acc' : 'dg-box'} />
      <text x={x + 12} y={y + 21} className="h">
        {title}
      </text>
      {lines.map((l, i) => (
        <text key={i} x={x + 12} y={y + 42 + i * 17} className={i === 0 ? undefined : 's'}>
          {l}
        </text>
      ))}
    </g>
  );
}

/* ---------- host and device, and the link between them ---------- */

export function SystemDiagram() {
  const id = 'cu-sys';
  return (
    <svg className="dg" viewBox="0 0 960 300" role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>The host, the device and their memories</title>
      <desc id={`${id}-d`}>
        The CPU and its system memory on the left form the host. The GPU and its own memory on the right form the
        device. Between them is the PCIe link, much slower than the GPU&apos;s path to its own memory.
      </desc>
      <Defs id={id} />
      <text x={16} y={24} className="lbl acc">
        HOST
      </text>
      <text x={944} y={24} className="lbl acc" textAnchor="end">
        DEVICE
      </text>
      <rect x={8} y={34} width={330} height={258} className="grp" />
      <rect x={622} y={34} width={330} height={258} className="grp" />

      <Box
        x={24}
        y={50}
        w={298}
        h={96}
        title="CPU"
        lines={['a few fast cores', 'runs main() and every', '__host__ function']}
      />
      <Box
        x={24}
        y={182}
        w={298}
        h={96}
        title="SYSTEM MEMORY"
        lines={['std::vector, host_vector', 'one core copies it at', '≈ 15 GB/s on my laptop']}
      />
      <Box
        x={638}
        y={50}
        w={298}
        h={96}
        title="GPU · 46 SMS"
        lines={['5,888 simple cores', 'runs __global__ and', '__device__ functions']}
        acc
      />
      <Box
        x={638}
        y={182}
        w={298}
        h={96}
        title="GPU MEMORY · 12 GB"
        lines={['device_vector', 'feeds the SMs at up to', '672 GB/s']}
        acc
      />

      <path d="M173 146 V182" className="ln" markerEnd={`url(#${id}-h)`} markerStart={`url(#${id}-h)`} />
      <path d="M787 146 V182" className="ln acc" markerEnd={`url(#${id}-a)`} markerStart={`url(#${id}-a)`} />

      <path d="M338 230 H622" className="ln dash" markerEnd={`url(#${id}-h)`} markerStart={`url(#${id}-h)`} />
      <text x={480} y={210} textAnchor="middle" className="h">
        PCIE
      </text>
      <text x={480} y={254} textAnchor="middle" className="s">
        GPU → CPU: ≈ 27 GB/s from pinned memory,
      </text>
      <text x={480} y={271} textAnchor="middle" className="s">
        ≈ 11 GB/s from ordinary memory (measured)
      </text>
    </svg>
  );
}

/* ---------- what a launch is made of, and where it runs ---------- */

export function HierarchyDiagram() {
  const id = 'cu-hier';
  const soft = [
    { t: 'GRID', l: ['every block of one launch', 'gridDim.x blocks'] },
    { t: 'BLOCK', l: ['up to 1,024 threads', 'blockIdx.x, blockDim.x'] },
    { t: 'WARP', l: ['32 threads that issue', 'each instruction together'] },
    { t: 'THREAD', l: ['its own registers', 'threadIdx.x'] }
  ];
  const hard = [
    { t: 'THE GPU', l: ['46 SMs, a 36 MB L2 cache', 'and 12 GB of memory'] },
    { t: 'ONE SM', l: ['up to 1,536 threads: six', 'blocks of 256, or one of 1,024'] },
    { t: 'SM SCHEDULERS', l: ['pick a warp that is ready', 'while others wait on memory'] },
    { t: 'A CORE', l: ['runs one thread’s', 'instruction at a time'] }
  ];
  const y = (i: number) => 46 + i * 92;
  return (
    <svg className="dg" viewBox="0 0 960 420" role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>The thread hierarchy and the hardware it runs on</title>
      <desc id={`${id}-d`}>
        A launch is a grid of blocks; a block is a group of threads, issued 32 at a time as warps. Each block runs on
        one streaming multiprocessor, and the GPU spreads the blocks over all of its SMs.
      </desc>
      <Defs id={id} />
      <text x={16} y={28} className="lbl acc">
        WHAT YOU LAUNCH
      </text>
      <text x={944} y={28} className="lbl acc" textAnchor="end">
        WHERE IT RUNS
      </text>
      {soft.map((b, i) => (
        <Box key={b.t} x={16} y={y(i)} w={300} h={76} title={b.t} lines={b.l} acc={i === 1} />
      ))}
      {hard.map((b, i) => (
        <Box key={b.t} x={644} y={y(i)} w={300} h={76} title={b.t} lines={b.l} acc={i === 1} />
      ))}
      {[0, 1, 2, 3].map((i) => (
        <path
          key={i}
          d={`M316 ${y(i) + 38} H644`}
          className={i === 1 ? 'ln acc' : 'ln'}
          markerEnd={`url(#${id}-${i === 1 ? 'a' : 'h'})`}
        />
      ))}
      <text x={480} y={y(0) + 30} textAnchor="middle" className="s">
        blocks are spread over all 46 SMs
      </text>
      <text x={480} y={y(1) + 30} textAnchor="middle" className="lbl acc">
        a block stays on one SM until it finishes
      </text>
      <text x={480} y={y(2) + 30} textAnchor="middle" className="s">
        warps take turns, cycle by cycle
      </text>
      <text x={480} y={y(3) + 30} textAnchor="middle" className="s">
        each thread runs on a core
      </text>
    </svg>
  );
}
