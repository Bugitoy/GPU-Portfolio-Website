// Static figures for the ray tracing post: SVG diagrams styled by the .dg rules in app/styles/blog/post.css, and two
// small HTML figures styled in app/styles/blog/ray-tracing.css. No client JavaScript.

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

function Arrow({ id, d, acc, dash }: { id: string; d: string; acc?: boolean; dash?: boolean }) {
  return (
    <path
      d={d}
      className={['ln', acc && 'acc', dash && 'dash'].filter(Boolean).join(' ')}
      markerEnd={`url(#${id}-${acc ? 'a' : 'h'})`}
    />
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

/* ---------- one frame ---------- */

const STEPS: { title: string; lines: string[]; acc?: boolean }[] = [
  { title: 'ONUPDATE', lines: ['Camera::OnUpdate', 'WASD and the mouse', 'move the camera; if', 'it moved, new rays'] },
  { title: 'ONUIRENDER', lines: ['ImGui panels', 'Viewport shows the', 'last image and', 'reads its own size'] },
  { title: 'RENDER()', lines: ['OnResize: image +', 'camera, if the', 'viewport changed,', 'then trace'] },
  {
    title: 'RENDERER::RENDER',
    lines: ['for each y, each x', 'ray = camera pos +', 'cached direction', 'TraceRay → RGBA'],
    acc: true
  },
  { title: 'IMAGE::SETDATA', lines: ['copies all pixels', 'to a GPU texture;', 'ImGui::Image draws', 'it next frame'] }
];

export function FrameDiagram() {
  const id = 'rt-frame';
  const w = 168,
    gap = 24,
    x0 = 16,
    y = 40,
    h = 112;
  return (
    <svg className="dg" viewBox="0 0 960 232" role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>One frame of the ray tracer</title>
      <desc id={`${id}-d`}>
        Each frame, OnUpdate lets the camera move. OnUIRender draws the panels and calls Render, which resizes the image
        and camera if needed, then Renderer::Render traces one ray per pixel. SetData uploads the pixels to the GPU, and
        the next frame shows them.
      </desc>
      <Defs id={id} />
      <text x={x0} y={24} className="h">
        EVERY FRAME, IN ORDER
      </text>
      {STEPS.map((s, i) => {
        const x = x0 + i * (w + gap);
        return (
          <g key={s.title}>
            <Box x={x} y={y} w={w} h={h} title={s.title} lines={s.lines} acc={s.acc} />
            {i < STEPS.length - 1 && <Arrow id={id} d={`M${x + w + 2} ${y + h / 2}H${x + w + gap - 3}`} />}
          </g>
        );
      })}
      <Arrow
        id={id}
        d={`M${x0 + 4 * (w + gap) + w / 2} ${y + h + 2}V${y + h + 38}H${x0 + w / 2}V${y + h + 5}`}
        acc
        dash
      />
      <text x={480} y={y + h + 32} textAnchor="middle" className="lbl acc">
        next frame: the image traced now is on screen
      </text>
    </svg>
  );
}

/* ---------- from pixel to ray ---------- */

export function PixelToRayDiagram() {
  const id = 'rt-p2r';
  const cols = 8,
    rows = 5,
    cs = 26;
  const gx = 28,
    gy = 70; // grid's top-left
  const px = 6,
    py = 3; // the example pixel
  // panel 2: the -1..1 rectangle, same 8:5 shape
  const nx = 372,
    ny = 70,
    nw = 208,
    nh = 130;
  const u = (px / cols) * 2 - 1,
    v = (py / rows) * 2 - 1;
  // panel 3: seen from above, the camera looks up the page (-z)
  const cx = 800,
    cy = 236,
    dist = 110,
    half = 0.4142 * (cols / rows) * dist; // tan 22.5° × aspect × distance
  return (
    <svg className="dg" viewBox="0 0 960 300" role="img" aria-labelledby={`${id}-t ${id}-d`}>
      <title id={`${id}-t`}>From a pixel to a ray direction</title>
      <desc id={`${id}-d`}>
        Pixel (6, 3) of an 8 by 5 image, counted from the bottom left, maps to u = 0.5 and v = 0.2 in a square running
        from minus 1 to 1. The inverse projection and inverse view turn that into a direction from the camera, through
        the matching point of the image plane.
      </desc>
      <Defs id={id} />

      <text x={gx} y={30} className="h">
        1 · PIXEL (x, y)
      </text>
      <text x={gx} y={48} className="s">
        8 × 5 image, row 0 at the bottom
      </text>
      {Array.from({ length: cols * rows }, (_, i) => {
        const x = i % cols,
          y = Math.floor(i / cols);
        const on = x === px && y === py;
        return (
          <rect
            key={i}
            x={gx + x * cs}
            y={gy + (rows - 1 - y) * cs}
            width={cs}
            height={cs}
            className={on ? 'rt-cell on' : 'rt-cell'}
          />
        );
      })}
      <text x={gx + px * cs + cs / 2} y={gy + (rows - 1 - py) * cs + 17} textAnchor="middle" className="rt-oncell">
        6,3
      </text>
      <text x={gx} y={gy + rows * cs + 18} className="s">
        x → 0 … 7
      </text>
      <text x={gx + cols * cs} y={gy + rows * cs + 18} textAnchor="end" className="s">
        y ↑ 0 … 4
      </text>
      <text x={gx} y={gy + rows * cs + 44}>
        index = x + y × width = 30
      </text>

      <Arrow id={id} d={`M${gx + cols * cs + 14} 135H${nx - 14}`} acc />
      <text x={(gx + cols * cs + nx) / 2} y={124} textAnchor="middle" className="lbl acc">
        ÷ size, × 2, − 1
      </text>

      <text x={nx} y={30} className="h">
        2 · FROM −1 TO 1
      </text>
      <text x={nx} y={48} className="s">
        the whole view, whatever its size
      </text>
      <rect x={nx} y={ny} width={nw} height={nh} className="inner" />
      <path d={`M${nx + nw / 2} ${ny}V${ny + nh}M${nx} ${ny + nh / 2}H${nx + nw}`} className="ln" />
      <circle cx={nx + ((u + 1) / 2) * nw} cy={ny + nh - ((v + 1) / 2) * nh} r={5} className="rt-dotacc" />
      <text x={nx + ((u + 1) / 2) * nw + 9} y={ny + nh - ((v + 1) / 2) * nh - 8} className="lbl acc">
        (0.5, 0.2)
      </text>
      <text x={nx - 6} y={ny + nh / 2 + 4} textAnchor="end" className="s">
        −1
      </text>
      <text x={nx + nw + 6} y={ny + nh / 2 + 4} className="s">
        1
      </text>
      <text x={nx} y={gy + rows * cs + 18}>
        u = 6 / 8 × 2 − 1 = 0.5
      </text>
      <text x={nx} y={gy + rows * cs + 38}>
        v = 3 / 5 × 2 − 1 = 0.2
      </text>

      <Arrow id={id} d={`M${nx + nw + 30} 135H${cx - half - 34}`} acc />
      <text x={(nx + nw + cx - half) / 2} y={124} textAnchor="middle" className="lbl acc">
        P⁻¹, then V⁻¹
      </text>

      <text x={cx - half - 18} y={30} className="h">
        3 · RAY DIRECTION
      </text>
      <text x={cx - half - 18} y={48} className="s">
        seen from above
      </text>
      <path
        d={`M${cx} ${cy}L${cx - half * 1.55} ${cy - dist * 1.55}M${cx} ${cy}L${cx + half * 1.55} ${cy - dist * 1.55}`}
        className="ln dash"
      />
      <path d={`M${cx - half} ${cy - dist}H${cx + half}`} className="ln" />
      <text x={cx + half + 8} y={cy - dist + 4} className="s">
        image plane
      </text>
      <Arrow id={id} d={`M${cx} ${cy}L${cx + u * half * 1.5} ${cy - dist * 1.5}`} acc />
      <circle cx={cx + u * half} cy={cy - dist} r={4} className="rt-dotacc" />
      <rect x={cx - 7} y={cy - 4} width={14} height={14} className="dg-box" />
      <text x={cx} y={cy + 30} textAnchor="middle" className="s">
        camera, looking along −z
      </text>
    </svg>
  );
}

/* ---------- packing a colour into 32 bits ---------- */

export function RgbaBytes() {
  const word = [
    ['A', '31–24', 'FF'],
    ['B', '23–16', 'FF'],
    ['G', '15–8', '00'],
    ['R', '7–0', 'FF']
  ];
  return (
    <figure className="rt-bytes">
      <div className="rt-bytes-row">
        <span className="rt-bytes-k">as a uint32_t</span>
        <ol>
          {word.map(([c, bits, hex]) => (
            <li key={c} className={`ch-${c}`}>
              <b>{c}</b>
              <span>{hex}</span>
              <small>bits {bits}</small>
            </li>
          ))}
        </ol>
      </div>
      <div className="rt-bytes-row">
        <span className="rt-bytes-k">in memory</span>
        <ol>
          {[...word].reverse().map(([c, , hex], i) => (
            <li key={c} className={`ch-${c}`}>
              <b>{c}</b>
              <span>{hex}</span>
              <small>byte {i}</small>
            </li>
          ))}
        </ol>
      </div>
      <figcaption>
        <b>The magenta sphere&apos;s brightest pixel,</b> colour (1, 0, 1, 1), packs to 0xFFFF00FF. x86 stores the
        lowest byte first, so in memory the bytes read R, G, B, A: the RGBA format the image was created with.
      </figcaption>
    </figure>
  );
}

/* ---------- the files ---------- */

const FILES: [name: string, lines: string, what: string][] = [
  [
    'WalnutApp.cpp',
    '122',
    'The app: builds the two-sphere scene, draws the Settings, Scene and Viewport panels, and calls Render() every frame'
  ],
  [
    'Camera.h · Camera.cpp',
    '48 + 136',
    'Flies with WASD and the mouse; works out one ray direction per pixel and keeps them until the view changes'
  ],
  [
    'Renderer.h · Renderer.cpp',
    '25 + 113',
    'Owns the image; traces a ray for every pixel, shades the hit and packs the colour into 32 bits'
  ],
  ['Ray.h', '8', 'A ray: an origin and a direction'],
  ['Scene.h', '17', 'A sphere (position, radius, colour) and a scene: a list of spheres']
];

export function RtFileTree() {
  return (
    <div className="bp-tree rt-tree">
      <ul>
        <li>
          <details open>
            <summary>
              <span className="n">RayTracing/src/</span>
              <span className="d">My code: 7 files, 469 lines</span>
            </summary>
            <ul>
              {FILES.map(([n, l, d]) => (
                <li key={n}>
                  <div className="bt-file">
                    <span className="n">
                      {n} <small>{l}</small>
                    </span>
                    <span className="d">{d}</span>
                  </div>
                </li>
              ))}
            </ul>
          </details>
        </li>
        <li>
          <details>
            <summary>
              <span className="n">Walnut/</span>
              <span className="d">The app framework, as a git submodule</span>
            </summary>
            <ul>
              <li>
                <div className="bt-file">
                  <span className="n">Walnut/src/</span>
                  <span className="d">The window, the Vulkan setup, the frame loop, input and the Image class</span>
                </div>
              </li>
              <li>
                <div className="bt-file">
                  <span className="n">vendor/</span>
                  <span className="d">
                    GLFW (windows and input), Dear ImGui (the panels), glm (vectors and matrices), stb_image, and
                    premake in bin/
                  </span>
                </div>
              </li>
            </ul>
          </details>
        </li>
        <li>
          <div className="bt-file">
            <span className="n">premake5.lua · scripts/Setup.bat</span>
            <span className="d">Generate the Visual Studio solution</span>
          </div>
        </li>
      </ul>
    </div>
  );
}
