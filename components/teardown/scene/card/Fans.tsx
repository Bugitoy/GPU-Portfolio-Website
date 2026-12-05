import Face from '../Face';

// The two axial fans: a static frame (two SVG planes), then for each fan a ring of 20 frame segments and a hub
// of 10, standing on edge to give them depth, and a rotor of seven blades that spins. Units are cqw.
const FANS = [
  { ring: 22.9877, hub: 24.0832, rotor: 25.7812 },
  { ring: 68.3002, hub: 69.3957, rotor: 71.0938 }
];
const TOP = 19.6094;
const DEPTH = 1.875;
const BLADES = 7;

const angles = (n: number) => Array.from({ length: n }, (_, i) => +((i * 360) / n).toFixed(4));

function Fan({ ring, hub, rotor }: (typeof FANS)[number]) {
  return (
    <>
      {angles(20).map((a) => (
        <Face
          key={'ring' + a}
          className="fan-ring"
          w={5.5871}
          h={DEPTH}
          x={ring}
          y={TOP}
          transform={`rotateZ(${a}deg) translateY(-17.1875cqw) translateZ(-0.9375cqw) rotateX(90deg)`}
        />
      ))}
      {angles(10).map((a) => (
        <Face
          key={'hub' + a}
          className="fan-hub"
          w={3.396}
          h={DEPTH}
          x={hub}
          y={TOP}
          transform={`rotateZ(${a}deg) translateY(-5.1562cqw) translateZ(-0.9375cqw) rotateX(90deg)`}
        />
      ))}
      <div
        className="fan-rotor"
        style={{ left: rotor + 'cqw', top: '20.5469cqw', transform: 'translateZ(-0.9375cqw)' }}
      >
        <div className="fan-spin">
          {angles(BLADES).map((a) => (
            <div className="blade" style={{ transform: `rotateZ(${a}deg) rotateX(26deg) scale(.92)` }} key={a}>
              <svg viewBox="0 -45 120 60">
                <path className="blade-path" d="M28 -6 C60 -30 92 -40 112 -18 C96 -8 70 2 30 10 Z" />
              </svg>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}

export default function Fans() {
  return (
    <div className="card-part part-fans">
      <svg viewBox="0 0 580 280">
        <g transform="translate(165 131.5)">
          <circle r="34" fill="#2C2E32" stroke="#5E5A55" className="stroke-1-5" />
          <circle r="28" className="ring" />
          <circle r="22" className="ring" />
          <circle r="16" className="ring" />
          <circle r="10" className="ring" />
        </g>
        <g transform="translate(455 131.5)">
          <circle r="34" fill="#2C2E32" stroke="#5E5A55" className="stroke-1-5" />
          <circle r="28" className="ring" />
          <circle r="22" className="ring" />
          <circle r="16" className="ring" />
          <circle r="10" className="ring" />
        </g>
      </svg>
      <svg className="part-svg" viewBox="0 0 580 280" style={{ transform: 'translateZ(-1.875cqw)' }}>
        <g transform="translate(165 131.5)">
          <circle r="110" fill="none" stroke="#3A3C41" strokeWidth="3" />
          <path
            d="M26 26 L76 76 M-26 26 L-76 76 M-26 -26 L-76 -76 M26 -26 L76 -76"
            stroke="#26282C"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle r="36" fill="#1A1B1E" stroke="#34363A" />
        </g>
        <g transform="translate(455 131.5)">
          <circle r="110" fill="none" stroke="#3A3C41" strokeWidth="3" />
          <path
            d="M26 26 L76 76 M-26 26 L-76 76 M-26 -26 L-76 -76 M26 -26 L76 -76"
            stroke="#26282C"
            strokeWidth="6"
            strokeLinecap="round"
          />
          <circle r="36" fill="#1A1B1E" stroke="#34363A" />
        </g>
      </svg>
      {FANS.map((fan) => (
        <Fan key={fan.ring} {...fan} />
      ))}
    </div>
  );
}
