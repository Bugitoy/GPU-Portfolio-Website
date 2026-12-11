import Bracket from './card/Bracket';
import Fans from './card/Fans';
import Fins from './card/Fins';
import { BoardLabels, CardLabels, CoolerLabels } from './card/Labels';
import Pcb from './card/Pcb';
import Shroud from './card/Shroud';
import VaporChamber from './card/VaporChamber';

// Layers 1–3: the card as real 3D parts, each a stacked .card-part plane. card.css lifts them apart for the
// exploded view (layer 2) and clears all but the board for layer 3. The labels sit outside the 3D scene.
//
// The parts are drawn in five .card-3d scenes, one on top of the next, instead of one. They are the same box under
// the same camera and move as one, so the picture is the same, but each scene depth-sorts only its own faces. A
// browser sorts a 3D scene by cutting every face along the plane of every other face: with all 181 faces in one
// scene that came to about 12,000 pieces to draw on every frame, which phones could not keep up with. The camera
// is always above the card, so stacking the scenes bottom part first puts them in the right order without sorting
// (card.css restacks them for the one flight where the parts pass each other).
export default function Card({ pos }: { pos: string }) {
  return (
    <>
      <div className={`layer-card ${pos}`}>
        <div className="card-stage">
          {/* the bracket stands on the board's edge, so those two are sorted together */}
          <div className="card-3d scene-board">
            <Pcb />
            <Bracket />
          </div>
          <div className="card-3d scene-vapor">
            <VaporChamber />
          </div>
          <div className="card-3d scene-fins">
            <Fins />
          </div>
          <div className="card-3d scene-fans">
            <Fans />
          </div>
          <div className="card-3d scene-shroud">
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
