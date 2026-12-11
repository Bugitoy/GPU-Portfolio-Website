import Face, { cqw } from '../Face';

// The row of server cabinets on the datacenter floor: ours in the middle (x = 0) and three dimmed neighbours to
// its right. Each cabinet is a front (the rack-unit artwork), a top and two sides. Units are cqw.
const NEIGHBOURS = [36.25, 72.5, 108.75];
const HALF_W = 17.1875; // half the cabinet's width
const HALF_D = 23.4375; // half its depth
const HALF_H = 36.7188; // half its height

function Cabinet({ x, neighbour }: { x: number; neighbour: boolean }) {
  const dim = neighbour ? ' neighbor' : '';
  return (
    <>
      <div
        className={'face rack-front' + dim}
        style={{
          width: '34.375cqw',
          height: '73.4375cqw',
          left: '-17.1875cqw',
          top: '-36.7188cqw',
          transform: `translate3d(${cqw(x)},0,0)`
        }}
      >
        <svg viewBox="0 0 220 470" preserveAspectRatio="none">
          {neighbour ? (
            <use href="#dcrf" />
          ) : (
            // The slot our server drawer slides out of: a black surround with a real opening in it (the #dcslot
            // clip in Rack.tsx), so the drawer's contents are seen through it as they come out from under the
            // unit above. Painted solid, the front hid them until they crossed it and then sliced them where they
            // crossed, so for a few frames the heatsinks and DIMMs came out in pieces.
            <g clipPath="url(#dcslot)">
              <use href="#dcrf" />
              <rect x="9" y="243" width="202" height="32" fill="#040405" />
            </g>
          )}
        </svg>
      </div>
      <Face
        className={'rack-top' + dim}
        w={2 * HALF_W}
        h={2 * HALF_D}
        x={-HALF_W}
        y={-HALF_D}
        transform={`translate3d(${cqw(x)},-${HALF_H}cqw,-${HALF_D}cqw) rotateX(90deg)`}
      />
      <Face
        className={'rack-side' + dim}
        w={2 * HALF_D}
        h={73.4375}
        x={-HALF_D}
        y={-HALF_H}
        transform={`translate3d(${cqw(x - HALF_W)},0,-${HALF_D}cqw) rotateY(-90deg)`}
      />
      <Face
        className={'rack-side' + dim}
        w={2 * HALF_D}
        h={73.4375}
        x={-HALF_D}
        y={-HALF_H}
        transform={`translate3d(${cqw(x + HALF_W)},0,-${HALF_D}cqw) rotateY(90deg)`}
      />
    </>
  );
}

export default function Cabinets() {
  return (
    <>
      <div
        className="face floor"
        style={{
          width: '265.625cqw',
          height: '171.875cqw',
          left: '-132.8125cqw',
          top: '-85.9375cqw',
          transform: 'translate3d(0,36.7188cqw,-39.0625cqw) rotateX(90deg)'
        }}
      />
      {NEIGHBOURS.map((x) => (
        <Cabinet key={x} x={x} neighbour />
      ))}
      <Cabinet x={0} neighbour={false} />
      {/* the green outline around our server's slot */}
      <div
        className="face rack-target"
        style={{
          width: '33.4375cqw',
          height: '6.25cqw',
          left: '-16.7188cqw',
          top: '-3.125cqw',
          transform: 'translate3d(0,3.75cqw,0.625cqw)'
        }}
      />
    </>
  );
}
