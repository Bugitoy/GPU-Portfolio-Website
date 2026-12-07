import { Diagram } from '../_study-talk/ui';

// The computation graph from section 2.4 of the PyTorch post (a mermaid graph in the original README), drawn as an
// SVG styled by the .dg rules in app/styles/blog/post.css. No client JavaScript.

const ID = 'cg';

function Node({ x, y, w, lines }: { x: number; y: number; w: number; lines: string[] }) {
  const h = 22 + lines.length * 18;
  return (
    <g>
      <rect x={x} y={y - h / 2} width={w} height={h} className="dg-box" />
      {lines.map((l, i) => (
        <text
          key={i}
          x={x + w / 2}
          y={y - h / 2 + 26 + i * 18}
          textAnchor="middle"
          className={i === 0 ? undefined : 's'}
        >
          {l}
        </text>
      ))}
    </g>
  );
}

function Op({ cx, cy, hw, label }: { cx: number; cy: number; hw: number; label: string }) {
  const hh = 28;
  return (
    <g>
      <path d={`M${cx - hw} ${cy}L${cx} ${cy - hh}L${cx + hw} ${cy}L${cx} ${cy + hh}z`} className="dg-box acc" />
      <text x={cx} y={cy + 4} textAnchor="middle" className="h">
        {label}
      </text>
    </g>
  );
}

function Arrow({ d }: { d: string }) {
  return <path d={d} className="ln" markerEnd={`url(#${ID}-h)`} />;
}

function EdgeLabel({ x, y, children }: { x: number; y: number; children: string }) {
  return (
    <text x={x} y={y} textAnchor="middle" className="lbl acc">
      {children}
    </text>
  );
}

export function ComputationGraph() {
  return (
    <Diagram
      caption={
        <>
          The computation graph for <b>z = x * y</b>, where <b>y = a + b</b>.
        </>
      }
    >
      <svg
        className="dg"
        viewBox="0 0 1040 260"
        role="img"
        aria-label="Tensors a=2.0 and b=3.0 feed an Add, giving tensor y=5.0 with grad_fn AddBackward0. Tensor y and tensor x=4.0 feed a Multiply, giving tensor z=20.0 with grad_fn MulBackward0."
      >
        <defs>
          <marker
            id={`${ID}-h`}
            viewBox="0 0 10 10"
            refX="9"
            refY="5"
            markerWidth="7"
            markerHeight="7"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10z" className="head" />
          </marker>
        </defs>

        <Node x={20} y={62} w={140} lines={['Tensor a=2.0']} />
        <Node x={20} y={178} w={140} lines={['Tensor b=3.0']} />
        <Arrow d="M160 62L208 103" />
        <Arrow d="M160 178L208 137" />
        <Op cx={230} cy={120} hw={40} label="Add" />

        <Arrow d="M270 120L368 120" />
        <EdgeLabel x={319} y={110}>
          y = a + b
        </EdgeLabel>
        <Node x={370} y={120} w={200} lines={['Tensor y=5.0', 'grad_fn=<AddBackward0>']} />

        <Arrow d="M570 120L628 120" />
        <Op cx={680} cy={120} hw={52} label="Multiply" />
        <Node x={610} y={222} w={140} lines={['Tensor x=4.0']} />
        <Arrow d="M680 202L680 150" />

        <Arrow d="M732 120L818 120" />
        <EdgeLabel x={775} y={110}>
          z = x * y
        </EdgeLabel>
        <Node x={820} y={120} w={200} lines={['Tensor z=20.0', 'grad_fn=<MulBackward0>']} />
      </svg>
    </Diagram>
  );
}
