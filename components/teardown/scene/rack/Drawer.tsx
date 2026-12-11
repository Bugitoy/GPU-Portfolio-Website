import Face, { cqw } from '../Face';

// Our server drawer, which slides out of the cabinet: its front panel, walls and rails, four GPUs (the third is
// the one that lifts out into layer 1), two CPU heatsinks with their DIMMs, and two power supplies. Units are cqw.
const GPUS = [-11.25, -3.75, 3.75, 11.25];
const PICKED = 2;
// three DIMMs either side of each CPU
const DIMMS = [-14.375, -13.5938, -12.8125, -2.1875, -1.4062, -0.625, 0.625, 1.4062, 2.1875, 12.8125, 13.5938, 14.375];
// how thick a DIMM is, seen from above
const DIMM_EDGE = 0.16;

function ServerGpu({ x, picked }: { x: number; picked: boolean }) {
  const lifts = picked ? ' picked-gpu' : '';
  return (
    <div className="rack-gpu" style={{ transform: `translate3d(${cqw(x)},2.0312cqw,-9.6875cqw)` }}>
      <div
        className={'face gpu-top' + lifts}
        style={{
          width: '14.5cqw',
          height: '7cqw',
          left: '-7.25cqw',
          top: '-3.5cqw',
          transform: 'translate3d(0,-1.55cqw,0) rotateX(90deg) rotateZ(90deg)'
        }}
      >
        <svg viewBox="0 0 580 280">
          <use href="#gtop" />
          {picked && (
            <rect x="40" y="10" width="540" height="243" rx="22" fill="none" stroke="#E39A5C" strokeWidth="9" />
          )}
        </svg>
      </div>
      <Face
        className={'gpu-side' + lifts}
        w={14.5}
        h={1.675}
        x={-7.25}
        y={-0.8375}
        transform="translate3d(-3.5cqw,-0.7125cqw,0) rotateY(90deg)"
      />
      <Face
        className={'gpu-side' + lifts}
        w={14.5}
        h={1.675}
        x={-7.25}
        y={-0.8375}
        transform="translate3d(3.5cqw,-0.7125cqw,0) rotateY(90deg)"
      />
      <Face
        className={'gpu-side' + lifts}
        w={7}
        h={1.675}
        x={-3.5}
        y={-0.8375}
        transform="translate3d(0,-0.7125cqw,7.25cqw)"
      />
      <Face
        className={'gpu-side' + lifts}
        w={7}
        h={1.675}
        x={-3.5}
        y={-0.8375}
        transform="translate3d(0,-0.7125cqw,-7.25cqw)"
      />
    </div>
  );
}

export default function Drawer() {
  return (
    <div className="rack-drawer">
      <div
        className="face"
        style={{
          width: '31.25cqw',
          height: '4.6875cqw',
          left: '-15.625cqw',
          top: '-2.3438cqw',
          transform: 'translate3d(0,0,0.2344cqw)'
        }}
      >
        <svg viewBox="0 0 200 30">
          <rect width="200" height="30" rx="2" fill="#1A1B1E" stroke="#4A4B50" />
          <rect x="4" y="6" width="8" height="18" rx="1.5" fill="#6A6D73" />
          <rect x="188" y="6" width="8" height="18" rx="1.5" fill="#6A6D73" />
          <rect x="22" y="8" width="120" height="14" fill="url(#dcv)" />
          <circle cx="156" cy="15" r="2.5" fill="#7CD957" className="blink" />
          <circle cx="166" cy="15" r="2.5" fill="#E39A5C" />
          <rect x="174" y="10" width="8" height="10" rx="1" fill="#2A2B2F" />
        </svg>
      </div>
      <div
        className="face drawer-front"
        style={{
          width: '30.625cqw',
          height: '37.5cqw',
          left: '-15.3125cqw',
          top: '-18.75cqw',
          transform: 'translate3d(0,2.3438cqw,-18.75cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face drawer-wall"
        style={{
          width: '37.5cqw',
          height: '4.6875cqw',
          left: '-18.75cqw',
          top: '-2.3438cqw',
          transform: 'translate3d(-15.3125cqw,0,-18.75cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face drawer-wall"
        style={{
          width: '37.5cqw',
          height: '4.6875cqw',
          left: '-18.75cqw',
          top: '-2.3438cqw',
          transform: 'translate3d(15.3125cqw,0,-18.75cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face drawer-wall"
        style={{
          width: '30.625cqw',
          height: '4.6875cqw',
          left: '-15.3125cqw',
          top: '-2.3438cqw',
          transform: 'translate3d(0,0,-37.5cqw)'
        }}
      />
      <div
        className="face drawer-rail"
        style={{
          width: '45.3125cqw',
          height: '0.7812cqw',
          left: '-22.6562cqw',
          top: '-0.3906cqw',
          transform: 'translate3d(-15.7812cqw,0.4688cqw,-22.6562cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face drawer-rail"
        style={{
          width: '45.3125cqw',
          height: '0.7812cqw',
          left: '-22.6562cqw',
          top: '-0.3906cqw',
          transform: 'translate3d(15.7812cqw,0.4688cqw,-22.6562cqw) rotateY(90deg)'
        }}
      />
      {GPUS.map((x, i) => (
        <ServerGpu key={x} x={x} picked={i === PICKED} />
      ))}
      <div
        className="face heatsink-top"
        style={{
          width: '7.1875cqw',
          height: '7.1875cqw',
          left: '-3.5938cqw',
          top: '-3.5938cqw',
          transform: 'translate3d(-7.5cqw,-1.4062cqw,-25.7812cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face heatsink-side"
        style={{
          width: '7.1875cqw',
          height: '3.75cqw',
          left: '-3.5938cqw',
          top: '-1.875cqw',
          transform: 'translate3d(-7.5cqw,0.4688cqw,-22.1875cqw)'
        }}
      />
      <div
        className="face heatsink-side"
        style={{
          width: '7.1875cqw',
          height: '3.75cqw',
          left: '-3.5938cqw',
          top: '-1.875cqw',
          transform: 'translate3d(-7.5cqw,0.4688cqw,-29.375cqw)'
        }}
      />
      <div
        className="face heatsink-side"
        style={{
          width: '7.1875cqw',
          height: '3.75cqw',
          left: '-3.5938cqw',
          top: '-1.875cqw',
          transform: 'translate3d(-11.0938cqw,0.4688cqw,-25.7812cqw) rotateY(-90deg)'
        }}
      />
      <div
        className="face heatsink-side"
        style={{
          width: '7.1875cqw',
          height: '3.75cqw',
          left: '-3.5938cqw',
          top: '-1.875cqw',
          transform: 'translate3d(-3.9062cqw,0.4688cqw,-25.7812cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face heatsink-top"
        style={{
          width: '7.1875cqw',
          height: '7.1875cqw',
          left: '-3.5938cqw',
          top: '-3.5938cqw',
          transform: 'translate3d(7.5cqw,-1.4062cqw,-25.7812cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face heatsink-side"
        style={{
          width: '7.1875cqw',
          height: '3.75cqw',
          left: '-3.5938cqw',
          top: '-1.875cqw',
          transform: 'translate3d(7.5cqw,0.4688cqw,-22.1875cqw)'
        }}
      />
      <div
        className="face heatsink-side"
        style={{
          width: '7.1875cqw',
          height: '3.75cqw',
          left: '-3.5938cqw',
          top: '-1.875cqw',
          transform: 'translate3d(7.5cqw,0.4688cqw,-29.375cqw)'
        }}
      />
      <div
        className="face heatsink-side"
        style={{
          width: '7.1875cqw',
          height: '3.75cqw',
          left: '-3.5938cqw',
          top: '-1.875cqw',
          transform: 'translate3d(3.9062cqw,0.4688cqw,-25.7812cqw) rotateY(-90deg)'
        }}
      />
      <div
        className="face heatsink-side"
        style={{
          width: '7.1875cqw',
          height: '3.75cqw',
          left: '-3.5938cqw',
          top: '-1.875cqw',
          transform: 'translate3d(11.0938cqw,0.4688cqw,-25.7812cqw) rotateY(90deg)'
        }}
      />
      {DIMMS.map((x) => (
        <Face
          key={x}
          className="dimm"
          w={8.125}
          h={2.5}
          x={-4.0625}
          y={-1.25}
          transform={`translate3d(${cqw(x)},1.0938cqw,-25.7812cqw) rotateY(90deg)`}
        />
      ))}
      {/* each DIMM's top edge. A stick is one flat face, and the camera passes straight over the sticks as it
          comes down on the drawer: without an edge to look at, they thin to nothing for a few frames */}
      {DIMMS.map((x) => (
        <Face
          key={x}
          className="dimm-edge"
          w={DIMM_EDGE}
          h={8.125}
          x={0}
          y={-4.0625}
          transform={`translate3d(${cqw(x)},-0.1562cqw,-25.7812cqw) rotateX(90deg)`}
        />
      ))}
      <div
        className="face psu-top"
        style={{
          width: '11.25cqw',
          height: '5.3125cqw',
          left: '-5.625cqw',
          top: '-2.6562cqw',
          transform: 'translate3d(-8.125cqw,-1.0938cqw,-33.75cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face psu-side"
        style={{
          width: '11.25cqw',
          height: '3.4375cqw',
          left: '-5.625cqw',
          top: '-1.7188cqw',
          transform: 'translate3d(-8.125cqw,0.625cqw,-31.0938cqw)'
        }}
      />
      <div
        className="face psu-side"
        style={{
          width: '11.25cqw',
          height: '3.4375cqw',
          left: '-5.625cqw',
          top: '-1.7188cqw',
          transform: 'translate3d(-8.125cqw,0.625cqw,-36.4062cqw)'
        }}
      />
      <div
        className="face psu-side"
        style={{
          width: '5.3125cqw',
          height: '3.4375cqw',
          left: '-2.6562cqw',
          top: '-1.7188cqw',
          transform: 'translate3d(-13.75cqw,0.625cqw,-33.75cqw) rotateY(-90deg)'
        }}
      />
      <div
        className="face psu-side"
        style={{
          width: '5.3125cqw',
          height: '3.4375cqw',
          left: '-2.6562cqw',
          top: '-1.7188cqw',
          transform: 'translate3d(-2.5cqw,0.625cqw,-33.75cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face psu-top"
        style={{
          width: '11.25cqw',
          height: '5.3125cqw',
          left: '-5.625cqw',
          top: '-2.6562cqw',
          transform: 'translate3d(8.125cqw,-1.0938cqw,-33.75cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face psu-side"
        style={{
          width: '11.25cqw',
          height: '3.4375cqw',
          left: '-5.625cqw',
          top: '-1.7188cqw',
          transform: 'translate3d(8.125cqw,0.625cqw,-31.0938cqw)'
        }}
      />
      <div
        className="face psu-side"
        style={{
          width: '11.25cqw',
          height: '3.4375cqw',
          left: '-5.625cqw',
          top: '-1.7188cqw',
          transform: 'translate3d(8.125cqw,0.625cqw,-36.4062cqw)'
        }}
      />
      <div
        className="face psu-side"
        style={{
          width: '5.3125cqw',
          height: '3.4375cqw',
          left: '-2.6562cqw',
          top: '-1.7188cqw',
          transform: 'translate3d(2.5cqw,0.625cqw,-33.75cqw) rotateY(-90deg)'
        }}
      />
      <div
        className="face psu-side"
        style={{
          width: '5.3125cqw',
          height: '3.4375cqw',
          left: '-2.6562cqw',
          top: '-1.7188cqw',
          transform: 'translate3d(13.75cqw,0.625cqw,-33.75cqw) rotateY(90deg)'
        }}
      />
    </div>
  );
}
