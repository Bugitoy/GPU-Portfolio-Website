// The illustration: the 3D rack and card (layers 0–3) and the matched-geometry zoom layers (4–9), all drawn at
// once and stacked inside the world box. `pos` holds each drawn layer's position classes (see layerPositions).
import { memo } from 'react';
import Atoms from './scene/Atoms';
import Card from './scene/Card';
import Die from './scene/Die';
import Logic from './scene/Logic';
import Package from './scene/Package';
import Rack from './scene/Rack';
import SM from './scene/SM';
import Transistor from './scene/Transistor';

// A step changes the classes on the world box and on a layer or two, never a layer's insides, so each layer
// re-renders only when its own classes change. Re-rendering every layer (some 2,600 elements) on each step held
// up the step's first frame
const RackLayer = memo(Rack);
const CardLayer = memo(Card);
const PackageLayer = memo(Package);
const DieLayer = memo(Die);
const SMLayer = memo(SM);
const LogicLayer = memo(Logic);
const TransistorLayer = memo(Transistor);
const AtomsLayer = memo(Atoms);

export default function Scene({ pos }: { pos: Record<string, string> }) {
  return (
    <>
      <RackLayer />
      <CardLayer pos={pos.card} />
      <PackageLayer pos={pos.package} />
      <DieLayer pos={pos.die} />
      <SMLayer pos={pos.sm} />
      <LogicLayer pos={pos.logic} />
      <TransistorLayer pos={pos.transistor} />
      <AtomsLayer pos={pos.atoms} />
    </>
  );
}
