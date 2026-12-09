// Every timing in the CUDA post, measured on my laptop (an RTX 5070 Ti Laptop GPU, CUDA 13.4, Windows 11) with
// public/blog/cuda/bench.cu, a benchmark program I wrote from the course's examples. GPU work is timed with CUDA
// events and each figure is the median of several runs, unless a comment says otherwise.

export const DEVICE = {
  name: 'RTX 5070 Ti Laptop GPU',
  sms: 46,
  coresPerSm: 128,
  warp: 32,
  maxThreadsPerBlock: 1024,
  maxThreadsPerSm: 1536,
  smemPerSmKb: 100,
  l2Mb: 36,
  memGb: 12,
  peakGbs: 672
};

// copying n bytes: std::memcpy on one CPU core vs cudaMemcpyAsync device to device, timed by the CPU from the call
// until the copy is finished (so the GPU's time includes launching it and waiting for it)
export const COPY: { bytes: number; cpu: number; gpu: number }[] = [
  { bytes: 1, cpu: 0.000001, gpu: 0.008 },
  { bytes: 4, cpu: 0.000001, gpu: 0.008 },
  { bytes: 16, cpu: 0.000001, gpu: 0.0081 },
  { bytes: 64, cpu: 0.000002, gpu: 0.0091 },
  { bytes: 256, cpu: 0.000003, gpu: 0.0106 },
  { bytes: 1024, cpu: 0.000006, gpu: 0.0106 },
  { bytes: 4096, cpu: 0.000024, gpu: 0.0091 },
  { bytes: 16384, cpu: 0.000084, gpu: 0.0097 },
  { bytes: 65536, cpu: 0.000998, gpu: 0.0119 },
  { bytes: 262144, cpu: 0.003956, gpu: 0.0121 },
  { bytes: 1048576, cpu: 0.0366, gpu: 0.0157 },
  { bytes: 4194304, cpu: 0.1127, gpu: 0.0479 },
  { bytes: 16777216, cpu: 0.6924, gpu: 0.1464 },
  { bytes: 67108864, cpu: 4.3201, gpu: 0.7293 },
  { bytes: 268435456, cpu: 17.5238, gpu: 1.8975 },
  { bytes: 1073741824, cpu: 69.7225, gpu: 6.1824 }
];

// one step of the heat simulation on a 4096 × 4096 grid (16,777,216 cells)
export type Rung = { id: string; label: string; launch: string; ms: number; note: string };
export const LADDER: Rung[] = [
  {
    id: 'cpu',
    label: 'CPU, one core',
    launch: 'for (int id = 0; id < N; id++) out[id] = compute(id, in);',
    ms: 40.34,
    note: 'The baseline: an ordinary loop, one cell after another, on one core of the laptop’s CPU.'
  },
  {
    id: 't1',
    label: '1 GPU thread',
    launch: 'single_thread_kernel<<<1, 1>>>(in, out);',
    ms: 2412,
    note: 'The same loop on one GPU thread is 60 times slower than the CPU. A single GPU core is slow and simple; the GPU is only fast when thousands of them work at once.'
  },
  {
    id: 't2',
    label: '1 block × 2',
    launch: 'block_kernel<<<1, 2>>>(in, out);',
    ms: 1541,
    note: 'Two threads, each taking every other cell: 1.6 times faster than one. Both sit in the same warp, and the SM is still almost idle.'
  },
  {
    id: 't32',
    label: '1 block × 32',
    launch: 'block_kernel<<<1, 32>>>(in, out);',
    ms: 235.9,
    note: 'One full warp: 32 threads that issue each instruction together.'
  },
  {
    id: 't256',
    label: '1 block × 256',
    launch: 'block_kernel<<<1, 256>>>(in, out);',
    ms: 30.3,
    note: 'Eight warps. Now the SM can switch to another warp while one waits on memory, and the GPU passes the CPU core.'
  },
  {
    id: 't1024',
    label: '1 block × 1024',
    launch: 'block_kernel<<<1, 1024>>>(in, out);',
    ms: 7.74,
    note: 'The most threads a block can have. But a block runs on one SM, so 45 of the 46 SMs have nothing to do.'
  },
  {
    id: 'g1024',
    label: 'grid, blocks of 1024',
    launch: 'grid_kernel<<<16384, 1024>>>(in, out);',
    ms: 0.359,
    note: 'Enough blocks to cover every cell, so every SM is busy. An SM holds at most 1,536 threads, though, so only one of these big blocks fits on each.'
  },
  {
    id: 'g256',
    label: 'grid, blocks of 256',
    launch: 'grid_kernel<<<65536, 256>>>(in, out);',
    ms: 0.245,
    note: 'Six 256-thread blocks fit on an SM at once, filling all 1,536 thread slots. 165 times faster than the CPU core.'
  },
  {
    id: 'cub',
    label: 'cub::DeviceTransform',
    launch: 'cub::DeviceTransform::Transform(cells, out, N, op);',
    ms: 0.235,
    note: 'NVIDIA’s library version, for comparison. My plain grid kernel gets within 5% of it.'
  }
];

// the CPU's timer around one heat step on an n × n grid: Thrust waits for the GPU, CUB returns at once
export const ASYNC: { size: number; thrust: number; cub: number; cubSync: number }[] = [
  { size: 2048, thrust: 0.039, cub: 0.0038, cubSync: 0.0434 },
  { size: 4096, thrust: 0.3757, cub: 0.0313, cubSync: 0.3925 },
  { size: 8192, thrust: 1.5727, cub: 0.0112, cubSync: 1.4073 },
  { size: 16384, thrust: 7.3557, cub: 0.028, cubSync: 5.641 }
];

// max |a[i] − b[i]| over 2^28 floats
export const MAXDIFF = { n: 268435456, naiveWithAlloc: 24.35, naive: 8.77, fused: 4.36 };

// the sum of each row of a 16 × 16,777,216 grid (1 GiB of floats); GB/s counts the grid's bytes once
export const SEGSUM = [
  { id: 'loop', label: 'tabulate, a loop per row', ms: 437.9, gbs: 2.45 },
  { id: 'keys', label: 'reduce_by_key, stored keys', ms: 3.88, gbs: 276.8 },
  { id: 'iter', label: 'reduce_by_key, computed keys', ms: 2.24, gbs: 478.8 }
];

// thrust::universal_vector on a 4096 × 4096 grid: one heat step, timed on the CPU, after the CPU has read the data
export const MANAGED = { first: 39.7, afterCpuRead: [10.7, 11.5], steady: [0.56, 1.02] };

// the course's histogram: a 1024 × 4096 grid, top and bottom rows at 99°, the rest at 0°, after 1,200 heat steps;
// ten bins of 10°
export const HIST_BINS = [3900420, 65456, 40912, 32700, 32580, 24488, 24456, 24412, 24412, 24468];
export const HIST_CELLS = 4194304;

// 10,752 threads (42 blocks of 256) each adding 1 to the same counter
export const COUNTER = { expected: 10752, racy: 1, atomic: 10752 };

// a heat step, a disk write and copies, three times over: the course's simulator loop at 2048 × 8192 cells with 750
// steps between writes. One run of each version (the first after a warm-up). [lane, label, start ms, end ms]
export type Seg = [lane: 'cpu' | 'copy' | 'gpu', label: string, a: number, b: number];
export const STREAMS: { id: string; label: string; total: number; segs: Seg[] }[] = [
  {
    id: 'sync',
    label: 'Thrust, synchronous',
    total: 856.09,
    segs: [
      ['copy', 'copy to CPU', 0.0, 5.06],
      ['cpu', 'write to disk', 5.06, 70.11],
      ['gpu', '750 steps', 70.12, 288.33],
      ['copy', 'copy to CPU', 288.33, 296.07],
      ['cpu', 'write to disk', 296.07, 361.44],
      ['gpu', '750 steps', 361.44, 573.52],
      ['copy', 'copy to CPU', 573.52, 579.88],
      ['cpu', 'write to disk', 579.88, 642.64],
      ['gpu', '750 steps', 642.64, 856.09]
    ]
  },
  {
    id: 'cub',
    label: 'CUB, asynchronous',
    total: 754.38,
    segs: [
      ['copy', 'copy to CPU', 0.0, 8.61],
      ['gpu', '750 steps', 8.65, 258.53],
      ['cpu', 'write to disk', 12.48, 71.52],
      ['copy', 'copy to CPU', 258.54, 264.73],
      ['gpu', '750 steps', 264.77, 517.13],
      ['cpu', 'write to disk', 269.65, 342.5],
      ['copy', 'copy to CPU', 517.15, 525.19],
      ['gpu', '750 steps', 525.23, 754.34],
      ['cpu', 'write to disk', 530.52, 597.47]
    ]
  },
  {
    id: 'pageable',
    label: 'Two streams',
    total: 697.03,
    segs: [
      ['gpu', 'copy to buffer', 0.02, 0.38],
      ['copy', 'copy to CPU', 0.43, 5.96],
      ['gpu', '750 steps', 5.96, 220.48],
      ['cpu', 'write to disk', 9.88, 78.36],
      ['gpu', 'copy to buffer', 220.67, 220.93],
      ['copy', 'copy to CPU', 220.98, 227.09],
      ['gpu', '750 steps', 227.28, 454.76],
      ['cpu', 'write to disk', 231.6, 301.79],
      ['gpu', 'copy to buffer', 454.82, 455.13],
      ['copy', 'copy to CPU', 455.22, 462.56],
      ['gpu', '750 steps', 462.71, 697.0],
      ['cpu', 'write to disk', 467.21, 532.76]
    ]
  },
  {
    id: 'pinned',
    label: 'Two streams + pinned',
    total: 691.1,
    segs: [
      ['gpu', 'copy to buffer', 0.03, 0.35],
      ['gpu', '750 steps', 0.42, 236.39],
      ['copy', 'copy to CPU', 0.5, 2.98],
      ['cpu', 'write to disk', 3.56, 75.71],
      ['gpu', 'copy to buffer', 236.46, 236.79],
      ['gpu', '750 steps', 236.82, 460.23],
      ['copy', 'copy to CPU', 236.94, 239.72],
      ['cpu', 'write to disk', 240.93, 310.22],
      ['gpu', 'copy to buffer', 460.67, 460.94],
      ['gpu', '750 steps', 460.96, 691.06],
      ['copy', 'copy to CPU', 461.06, 463.58],
      ['cpu', 'write to disk', 463.92, 527.17]
    ]
  }
];
