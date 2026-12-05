// The copy beside the illustration: one panel per layer, and only the current layer's panel is mounted.
import AtomsPanel from './panels/AtomsPanel';
import BoardPanel from './panels/BoardPanel';
import CardPanel from './panels/CardPanel';
import CoolerPanel from './panels/CoolerPanel';
import DiePanel from './panels/DiePanel';
import LogicPanel from './panels/LogicPanel';
import PackagePanel from './panels/PackagePanel';
import RackPanel from './panels/RackPanel';
import SMPanel from './panels/SMPanel';
import TransistorPanel from './panels/TransistorPanel';

type Props = {
  level: number;
  // the open/closed state of the two expandable sections lives here, so it survives leaving the layer
  eduHsOpen: boolean;
  toggleEduHs: () => void;
  letterOpen: boolean;
  toggleLetter: () => void;
  restart: () => void;
};

export default function Panels({ level, eduHsOpen, toggleEduHs, letterOpen, toggleLetter, restart }: Props) {
  switch (level) {
    case 0:
      return <RackPanel />;
    case 1:
      return <CardPanel />;
    case 2:
      return <CoolerPanel eduHsOpen={eduHsOpen} toggleEduHs={toggleEduHs} />;
    case 3:
      return <BoardPanel />;
    case 4:
      return <PackagePanel />;
    case 5:
      return <DiePanel />;
    case 6:
      return <SMPanel />;
    case 7:
      return <LogicPanel />;
    case 8:
      return <TransistorPanel />;
    default:
      return <AtomsPanel letterOpen={letterOpen} toggleLetter={toggleLetter} restart={restart} />;
  }
}
