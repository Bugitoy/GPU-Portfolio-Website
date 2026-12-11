import Bracket from './card/Bracket';
import Fans from './card/Fans';
import Fins from './card/Fins';
import { BoardLabels, CardLabels, CoolerLabels } from './card/Labels';
import Pcb from './card/Pcb';
import Shroud from './card/Shroud';
import VaporChamber from './card/VaporChamber';

// Layers 1–3: the card as real 3D parts, each a stacked .card-part plane. card.css lifts them apart for the
// exploded view (layer 2) and clears all but the board for layer 3. The labels sit outside the 3D scene.
export default function Card({ pos }: { pos: string }) {
  return (
    <>
      <div className={`layer-card ${pos}`}>
        <div className="card-stage">
          <div className="card-3d">
            <Pcb />
            <Bracket />
            <VaporChamber />
            <Fins />
            <Fans />
            <Shroud />
          </div>
        </div>
      </div>
      <CardLabels />
      <CoolerLabels />
      <BoardLabels />
    </>
  );
}
