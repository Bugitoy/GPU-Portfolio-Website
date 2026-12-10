// The GPU dataset behind the NVIDIA series: every GPU in Wikipedia's "List of Nvidia graphics processing units"
// (GeForce desktop and laptop, Quadro and RTX PRO, consoles), plus data center accelerators, Tegra, Jetson and DRIVE
// chips curated by hand from NVIDIA's datasheets. public/blog/nvidia/gpus.json is columnar, one array per GPU in the
// order of `fields`, to keep it small; parse() turns it back into objects.
//
// Units: tr millions of transistors · area mm² · mem MB · gbs GB/s · fp32/fp16/fp64/tensor/fp8/fp4 GFLOPS (tensor,
// fp8 and fp4 are dense, without sparsity) · int8 GOPS · ai the headline AI TOPS as marketed (aiS says what it
// counts) · nvl NVLink GB/s · tdp W · price launch USD · clk/boost MHz · px/tx Gpixel/s and Gtexel/s.

export type Seg = 'desktop' | 'laptop' | 'workstation' | 'mobile-workstation' | 'datacenter' | 'soc' | 'console';

export type Gpu = {
  id: string;
  n: string; // name
  v?: string; // what tells it apart from other GPUs sold under the same name
  seg: Seg;
  ser?: string; // series, e.g. "GeForce 50 series"
  arch: string;
  die?: string;
  code?: string;
  fab?: string;
  nm?: number;
  d?: string; // YYYY, YYYY-MM or YYYY-MM-DD
  dA?: boolean; // the year is approximate
  y?: number; // launch as a fractional year, for plotting
  tr?: number;
  area?: number;
  bus?: string;
  form?: string;
  gpus?: number;
  dies?: number;
  cores?: number;
  tmu?: number;
  rop?: number;
  sm?: number;
  tc?: number;
  rt?: number;
  clk?: number;
  boost?: number;
  mem?: number;
  mt?: string;
  bw?: number;
  gbs?: number;
  px?: number;
  tx?: number;
  fp32?: number;
  fp16?: number;
  fp64?: number;
  tensor?: number;
  fp8?: number;
  fp4?: number;
  int8?: number;
  ai?: number;
  aiS?: string;
  nvl?: number;
  tdp?: number;
  tdpS?: string;
  price?: number;
  src?: 'nv';
  note?: string;
};

type Raw = { updated: string; fields: (keyof Gpu)[]; rows: unknown[][] };

export function parse(raw: Raw): Gpu[] {
  return raw.rows.map((row) => {
    const g: Record<string, unknown> = {};
    row.forEach((v, i) => {
      if (v !== null) g[raw.fields[i]] = v;
    });
    return g as Gpu;
  });
}

// ---------------------------------------------------------------------------------------------- segments and lines

export const SEGS: Record<Seg, { label: string; line: Line; mobile?: boolean }> = {
  desktop: { label: 'GeForce desktop', line: 'geforce' },
  laptop: { label: 'GeForce laptop', line: 'geforce', mobile: true },
  workstation: { label: 'Workstation', line: 'pro' },
  'mobile-workstation': { label: 'Mobile workstation', line: 'pro', mobile: true },
  datacenter: { label: 'Data center', line: 'dc' },
  soc: { label: 'Tegra, Jetson & DRIVE', line: 'other' },
  console: { label: 'Game consoles', line: 'other' }
};
export const SEG_ORDER = Object.keys(SEGS) as Seg[];

// the atlas colours by product line: three hues that stay distinct for colour-blind readers, plus grey for the rest
export type Line = 'geforce' | 'pro' | 'dc' | 'other';
export const LINES: Record<Line, { label: string; color: string }> = {
  geforce: { label: 'GeForce', color: '#338ced' },
  pro: { label: 'Workstation (Quadro, RTX PRO)', color: '#e76624' },
  dc: { label: 'Data center', color: '#00a888' },
  other: { label: 'SoCs and consoles', color: '#8b8b92' }
};

// ---------------------------------------------------------------------------------------------- architectures

export type Arch = {
  name: string;
  years: string;
  after: string; // the scientist it is named after
  brought: string;
  chips: string;
  plan?: boolean; // announced, not shipped
};

export const ARCHS: Arch[] = [
  {
    name: 'NV1',
    years: '1995',
    after: '',
    brought: 'Graphics, sound and a game port on one card, drawing curved quadratic patches instead of triangles.',
    chips: 'NV1 (Diamond Edge 3D)'
  },
  {
    name: 'Fahrenheit',
    years: '1997–1999',
    after: 'Daniel Gabriel Fahrenheit',
    brought: 'Fast triangle rendering for Direct3D, then two pixels per clock (“TwiN Texel”) with the TNT.',
    chips: 'RIVA 128, RIVA TNT, TNT2'
  },
  {
    name: 'Celsius',
    years: '1999–2001',
    after: 'Anders Celsius',
    brought:
      'Hardware transform and lighting: the geometry work moved off the CPU, and NVIDIA called it the first GPU.',
    chips: 'GeForce 256, GeForce2'
  },
  {
    name: 'Kelvin',
    years: '2001–2003',
    after: 'William Thomson, Lord Kelvin',
    brought: 'Programmable vertex and pixel shaders (DirectX 8). The original Xbox ran on one.',
    chips: 'GeForce3, GeForce4 Ti, Xbox NV2A'
  },
  {
    name: 'Rankine',
    years: '2003–2004',
    after: 'William Rankine',
    brought: 'Floating-point shaders for DirectX 9 and the Cg shading language, in the loud GeForce FX.',
    chips: 'GeForce FX 5800, FX 5900'
  },
  {
    name: 'Curie',
    years: '2004–2006',
    after: 'Marie Curie',
    brought: 'Shader Model 3.0, SLI for pairing two cards, PureVideo decoding. The PlayStation 3’s RSX is one.',
    chips: 'GeForce 6800, 7800, 7900, PS3 RSX'
  },
  {
    name: 'Tesla',
    years: '2006–2010',
    after: 'Nikola Tesla',
    brought: 'Unified shaders: one kind of core for every stage. That made general-purpose computing possible: CUDA.',
    chips: 'GeForce 8800 (G80), GTX 280 (GT200), Tesla C870'
  },
  {
    name: 'Fermi',
    years: '2010–2012',
    after: 'Enrico Fermi',
    brought: 'Real caches, ECC memory and fast double precision: the GPU became a serious supercomputer part.',
    chips: 'GTX 480, GTX 580, Tesla C2050'
  },
  {
    name: 'Kepler',
    years: '2012–2014',
    after: 'Johannes Kepler',
    brought: 'Far better performance per watt, GPU Boost clocks and dynamic parallelism (kernels launching kernels).',
    chips: 'GTX 680, GTX Titan, Tesla K20X, K80'
  },
  {
    name: 'Maxwell',
    years: '2014–2016',
    after: 'James Clerk Maxwell',
    brought: 'Another big step in efficiency, which made the Tegra X1 and the Nintendo Switch possible.',
    chips: 'GTX 750 Ti, GTX 970, GTX 980 Ti, Tegra X1'
  },
  {
    name: 'Pascal',
    years: '2016–2018',
    after: 'Blaise Pascal',
    brought: 'HBM2 memory and NVLink on the P100, 16 nm FinFET, and the long-lived GTX 1080 Ti.',
    chips: 'GTX 1080, GTX 1080 Ti, Tesla P100'
  },
  {
    name: 'Volta',
    years: '2017–2018',
    after: 'Alessandro Volta',
    brought: 'Tensor Cores: units that multiply small matrices in one step, built for deep learning.',
    chips: 'Tesla V100, Titan V'
  },
  {
    name: 'Turing',
    years: '2018–2020',
    after: 'Alan Turing',
    brought: 'RT cores for real-time ray tracing, Tensor Cores in GeForce, and DLSS.',
    chips: 'RTX 2080 Ti, GTX 1660, Tesla T4'
  },
  {
    name: 'Ampere',
    years: '2020–2022',
    after: 'André-Marie Ampère',
    brought: 'A100 added TF32, BF16, sparsity and MIG; GeForce doubled its FP32 units per SM.',
    chips: 'A100, RTX 3080, RTX 3090, Jetson Orin'
  },
  {
    name: 'Hopper',
    years: '2022–2024',
    after: 'Grace Hopper',
    brought: 'FP8 and the Transformer Engine, which picks the precision layer by layer. The workhorse of the AI boom.',
    chips: 'H100, H200, GH200'
  },
  {
    name: 'Ada Lovelace',
    years: '2022–2024',
    after: 'Ada Lovelace',
    brought: 'DLSS 3 frame generation, shader execution reordering, and a huge L2 cache.',
    chips: 'RTX 4090, RTX 4060, L40S, L4'
  },
  {
    name: 'Blackwell',
    years: '2024–2026',
    after: 'David Blackwell',
    brought: 'Two dies acting as one GPU, FP4 and FP6, NVLink 5 for 72-GPU racks, DLSS 4 multi-frame generation.',
    chips: 'B200, GB200, B300, RTX 5090, DGX Spark'
  },
  {
    name: 'Rubin',
    years: '2026–',
    after: 'Vera Rubin',
    brought: 'HBM4 memory, NVLink 6, NVFP4 at 35 PF dense per GPU, paired with the 88-core Vera CPU.',
    chips: 'Rubin, Vera Rubin NVL72'
  },
  {
    name: 'Feynman',
    years: '2028 (planned)',
    after: 'Richard Feynman',
    brought: 'Announced at GTC 2026 with a new CPU (Rosa), the LP40 LPU and BlueField-5. Few details yet.',
    chips: 'not yet shipped',
    plan: true
  }
];

// architectures in the dataset that have no card of their own
export const OTHER_ARCHS = ['ULP GeForce'];

// ---------------------------------------------------------------------------------------------- formatting

const num = (v: number, digits = 0) =>
  v.toLocaleString('en-US', { minimumFractionDigits: digits, maximumFractionDigits: digits });

// about four significant figures, without trailing zeros: 104.8, 19.4, 1.79, 1,400
function sig3(v: number) {
  if (v >= 1000) return num(v);
  if (v >= 10) {
    const r = Math.round(v * 10) / 10;
    return Number.isInteger(r) ? num(r) : num(r, 1);
  }
  return String(Math.round(v * 100) / 100);
}

export function flops(g: number) {
  if (g >= 1e6) return `${sig3(g / 1e6)} PFLOPS`;
  if (g >= 1e3) return `${sig3(g / 1e3)} TFLOPS`;
  return `${sig3(g)} GFLOPS`;
}
export function mem(mb: number) {
  if (mb >= 1024 * 1024) return `${sig3(mb / 1024 / 1024)} TB`;
  if (mb >= 1024) return `${sig3(mb / 1024)} GB`;
  return `${sig3(mb)} MB`;
}
export const bandwidth = (gbs: number) => (gbs >= 1000 ? `${sig3(gbs / 1000)} TB/s` : `${sig3(gbs)} GB/s`);
export const transistors = (m: number) => (m >= 1000 ? `${sig3(m / 1000)} billion` : `${sig3(m)} million`);
export const usd = (v: number) => `$${num(v)}`;
export const comma = (v: number) => num(v);

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function when(g: Pick<Gpu, 'd' | 'dA'>) {
  if (!g.d) return 'date not listed';
  const [y, m, d] = g.d.split('-');
  if (g.dA) return `about ${y}`;
  if (!m) return y;
  if (!d) return `${MONTHS[+m - 1]} ${y}`;
  return `${MONTHS[+m - 1]} ${+d}, ${y}`;
}

export const label = (g: Pick<Gpu, 'n' | 'v'>) => (g.v ? `${g.n} (${g.v})` : g.n);

// ---------------------------------------------------------------------------------------------- metrics

export type MetricKey =
  | 'fp32'
  | 'tensor'
  | 'fp8'
  | 'fp4'
  | 'fp64'
  | 'gbs'
  | 'mem'
  | 'tr'
  | 'area'
  | 'nm'
  | 'cores'
  | 'px'
  | 'tdp'
  | 'price'
  | 'eff'
  | 'value';

export type Metric = {
  label: string;
  get: (g: Gpu) => number | undefined;
  fmt: (v: number) => string;
  more?: 'better' | 'worse'; // whether a larger value is an advantage, where that is clear-cut
  about: string;
};

export const METRICS: Record<MetricKey, Metric> = {
  fp32: {
    label: 'FP32 compute',
    get: (g) => g.fp32,
    fmt: flops,
    more: 'better',
    about: 'Peak 32-bit floating-point operations per second at boost clock: the classic measure of shader throughput.'
  },
  tensor: {
    label: 'Tensor FP16',
    get: (g) => g.tensor,
    fmt: flops,
    more: 'better',
    about: 'Peak 16-bit matrix throughput on the Tensor Cores, without sparsity. Only GPUs from Volta (2017) on.'
  },
  fp8: {
    label: 'FP8',
    get: (g) => g.fp8,
    fmt: flops,
    more: 'better',
    about: 'Peak 8-bit floating-point matrix throughput, without sparsity. Hopper (2022) and later data center parts.'
  },
  fp4: {
    label: 'FP4',
    get: (g) => g.fp4,
    fmt: flops,
    more: 'better',
    about: 'Peak 4-bit floating-point matrix throughput, without sparsity. Blackwell (2024) and later.'
  },
  fp64: {
    label: 'FP64 compute',
    get: (g) => g.fp64,
    fmt: flops,
    more: 'better',
    about: 'Peak 64-bit throughput, the precision scientific simulation needs. Gaming chips run it at a small fraction.'
  },
  gbs: {
    label: 'Memory bandwidth',
    get: (g) => g.gbs,
    fmt: bandwidth,
    more: 'better',
    about: 'How many bytes per second the GPU can read from its own memory. Often the real limit on speed.'
  },
  mem: {
    label: 'Memory',
    get: (g) => g.mem,
    fmt: mem,
    more: 'better',
    about: 'The largest memory configuration sold. It decides how big a model or scene fits on the card.'
  },
  tr: {
    label: 'Transistors',
    get: (g) => g.tr,
    fmt: transistors,
    about: 'Transistors on the GPU die (both dies for Blackwell and Rubin).'
  },
  area: {
    label: 'Die size',
    get: (g) => g.area,
    fmt: (v) => `${comma(v)} mm²`,
    about: 'Area of the silicon die. Around 800 mm² is the most a single chip can be made at.'
  },
  nm: {
    label: 'Process',
    get: (g) => g.nm,
    fmt: (v) => `${v} nm`,
    more: 'worse',
    about: 'The manufacturing node’s name in nanometres. Smaller means denser, though the names stopped being literal.'
  },
  cores: {
    label: 'Shader cores',
    get: (g) => g.cores,
    fmt: comma,
    more: 'better',
    about: 'CUDA cores (unified shaders) from 2006; pixel shaders before. Not comparable across architectures.'
  },
  px: {
    label: 'Pixel fill rate',
    get: (g) => g.px,
    fmt: (v) => `${sig3(v)} Gpixel/s`,
    more: 'better',
    about: 'Pixels the GPU can write per second, from its ROPs and clock. Most meaningful for older cards.'
  },
  tdp: {
    label: 'Power',
    get: (g) => g.tdp,
    fmt: (v) => `${comma(v)} W`,
    about: 'Board power or TDP. For laptops and Jetsons the top of the configurable range.'
  },
  price: {
    label: 'Launch price',
    get: (g) => g.price,
    fmt: usd,
    about: 'US launch price, not adjusted for inflation. NVIDIA does not publish data center prices.'
  },
  eff: {
    label: 'FP32 per watt',
    get: (g) => (g.fp32 && g.tdp ? g.fp32 / g.tdp : undefined),
    fmt: (v) => `${sig3(v)} GFLOPS/W`,
    more: 'better',
    about: 'FP32 compute divided by power: how efficiency improved generation by generation.'
  },
  value: {
    label: 'FP32 per dollar',
    get: (g) => (g.fp32 && g.price ? g.fp32 / g.price : undefined),
    fmt: (v) => `${sig3(v)} GFLOPS/$`,
    more: 'better',
    about: 'FP32 compute per launch dollar, not adjusted for inflation.'
  }
};

export const ATLAS_METRICS: MetricKey[] = ['fp32', 'gbs', 'mem', 'tr', 'tdp', 'price', 'eff', 'nm', 'tensor'];
export const COMPARE_ROWS: MetricKey[] = [
  'fp32',
  'tensor',
  'fp8',
  'fp4',
  'fp64',
  'gbs',
  'mem',
  'cores',
  'tr',
  'area',
  'nm',
  'tdp',
  'price',
  'eff',
  'value'
];
