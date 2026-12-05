// The illustration: the 3D rack and card (layers 0–3) and the matched-geometry zoom layers (4–9), all drawn at
// once and stacked inside the world box. `pos` holds each drawn layer's position classes (see layerPositions).
import Atoms from './scene/Atoms';
import Card from './scene/Card';
import Die from './scene/Die';
import Logic from './scene/Logic';
import Package from './scene/Package';
import Rack from './scene/Rack';
import SM from './scene/SM';
import Transistor from './scene/Transistor';

export default function Scene({ pos }: { pos: Record<string, string> }) {
  return (
    <>
      <Rack />
      <Card pos={pos.card} />
      <Package pos={pos.package} />
      <Die pos={pos.die} />
      <SM pos={pos.sm} />
      <Logic pos={pos.logic} />
      <Transistor pos={pos.transistor} />
      <Atoms pos={pos.atoms} />
    </>
  );
}
