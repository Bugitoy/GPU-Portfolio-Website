import { Fragment } from 'react';
import Face, { CQW_PER_UNIT } from '../Face';

// Layer 7's wiring over the standard cells, as 3D bars in world units (the 640×560 grid): power rails along
// every cell row, metal 2 running across with a via down to each wire, and metal 3 running down the page with
// a via wherever it crosses a metal 2 wire. Everything but the rails shows only once the layer settles.
const u = (n: number) => n * CQW_PER_UNIT;

// rails: one every 48 units (a cell row)
const RAILS = Array.from({ length: 12 }, (_, i) => i * 48);

// metal 2 tracks, one per cell row: [y, [x, length] of each wire]. Wires run across, 5 units wide.
// prettier-ignore
const M2: [number, [number, number][]][] = [
  [21.5, [[24, 144], [240, 96], [384, 96], [552, 88]]],
  [69.5, [[0, 96], [144, 240], [456, 96]]],
  [117.5, [[0, 240], [288, 96], [432, 96]]],
  [165.5, [[48, 240], [336, 144], [528, 112]]],
  [213.5, [[24, 144], [264, 96], [456, 184]]],
  [261.5, [[48, 144], [240, 144], [456, 96]]],
  [309.5, [[48, 96], [240, 96], [432, 144]]],
  [357.5, [[48, 240], [360, 240]]],
  [405.5, [[24, 192], [288, 144], [480, 144]]],
  [453.5, [[48, 192], [336, 240]]],
  [501.5, [[48, 240], [360, 96], [504, 136]]],
  [549.5, [[24, 144], [240, 240], [528, 96]]]
];

// metal 3 columns: [x, [y, length, y of each via down to metal 2] of each wire]. Wires run down, 7 units wide.
// prettier-ignore
const M3: [number, [number, number, number[]][]][] = [
  [32.5, [[40, 168, [69.5, 117.5]], [256, 216, []], [496, 72, []]]],
  [128.5, [[40, 216, [117.5, 213.5]], [304, 168, [405.5]], [520, 48, [549.5]]]],
  [224.5, [[-8, 120, []], [136, 216, [165.5]], [400, 168, [453.5, 501.5]]]],
  [320.5, [[-8, 168, [69.5, 117.5]], [208, 216, [309.5, 405.5]], [448, 120, [549.5]]]],
  [416.5, [[40, 120, []], [208, 168, [357.5]], [424, 144, [453.5, 501.5]]]],
  [512.5, [[16, 216, [117.5, 213.5]], [256, 168, [261.5, 309.5, 357.5, 405.5]], [448, 120, [453.5, 501.5]]]],
  [608.5, [[40, 120, []], [184, 168, [213.5]], [376, 120, [405.5]], [520, 48, [549.5]]]]
];

const LATE = ' settled-only';

// a via is a small post between two metal layers, drawn as two of its faces: its front (w wide at x) and its
// side (at sideX)
function Via({ x, sideX, y, w, z }: { x: number; sideX: number; y: number; w: number; z: string }) {
  return (
    <>
      <Face
        className={'via-side' + LATE}
        w={u(w)}
        h={u(9)}
        x={u(x)}
        y={u(y)}
        transform={`translateZ(${z}) rotateX(-90deg)`}
      />
      <Face
        className={'via-side' + LATE}
        w={u(9)}
        h={u(4)}
        x={u(sideX)}
        y={u(y + 0.5)}
        transform={`translateZ(${z}) rotateY(90deg)`}
      />
    </>
  );
}

export default function MetalStack() {
  return (
    <>
      {RAILS.map((y) => [
        <Face
          key={'rail' + y}
          className=""
          w={u(640)}
          h={u(3)}
          x={0}
          y={u(y)}
          transform="translateZ(0.4688cqw)"
          background="#B5B9BF"
        />,
        <Face
          key={'rail-side' + y}
          className=""
          w={u(640)}
          h={u(3)}
          x={0}
          y={u(y + 1.5)}
          transform="translateZ(0.2344cqw) rotateX(-90deg)"
          background="linear-gradient(#8D9095,#5A5C60)"
        />
      ])}
      {M2.flatMap(([y, wires]) =>
        wires.map(([x, len]) => (
          <Fragment key={'m2-' + x + '-' + y}>
            <Face
              className={'metal2-top' + LATE}
              w={u(len)}
              h={u(5)}
              x={u(x)}
              y={u(y)}
              transform="translateZ(2.3438cqw)"
            />
            <Face
              className={'metal2-side' + LATE}
              w={u(len)}
              h={u(3)}
              x={u(x)}
              y={u(y + 3.5)}
              transform="translateZ(2.1094cqw) rotateX(-90deg)"
            />
            <Via x={x + 2} sideX={x + 1.5} y={y} w={4} z="1.1719cqw" />
          </Fragment>
        ))
      )}
      {M3.flatMap(([x, wires]) =>
        wires.map(([y, len, vias]) => (
          <Fragment key={'m3-' + x + '-' + y}>
            <Face
              className={'metal3-top' + LATE}
              w={u(7)}
              h={u(len)}
              x={u(x)}
              y={u(y)}
              transform="translateZ(4.375cqw)"
            />
            <Face
              className={'metal3-side' + LATE}
              w={u(7)}
              h={u(4)}
              x={u(x)}
              y={u(y + len - 2)}
              transform="translateZ(4.0625cqw) rotateX(-90deg)"
            />
            <Face
              className={'metal3-edge' + LATE}
              w={u(4)}
              h={u(len)}
              x={u(x + 5)}
              y={u(y)}
              transform="translateZ(4.0625cqw) rotateY(90deg)"
            />
            {vias.map((vy) => (
              <Via key={vy} x={x + 1} sideX={x + 1.5} y={vy} w={5} z="3.0469cqw" />
            ))}
          </Fragment>
        ))
      )}
    </>
  );
}
