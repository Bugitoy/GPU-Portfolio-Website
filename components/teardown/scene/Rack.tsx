import Cabinets from './rack/Cabinets';
import Drawer from './rack/Drawer';
import RackLabels from './rack/Labels';

// Layer 0: a real 3D server rack in a row of cabinets. The drawer slides out on its rails while the camera
// dollies over it, then one GPU lifts out (rack.css). The shapes the faces reuse are defined once, here.
export default function Rack() {
  return (
    <>
      <div className="rack-scene">
        <svg className="svg-defs" width="0" height="0" aria-hidden="true">
          <defs>
            <pattern id="dcv" width="5" height="4" patternUnits="userSpaceOnUse">
              <rect width="3" height="2" fill="#2A2B2F" />
            </pattern>
            <pattern id="dchl" width="7" height="9" patternUnits="userSpaceOnUse">
              <rect x="2" y="2" width="3" height="4" fill="#050506" />
            </pattern>
            <g id="dcu">
              <rect width="200" height="30" rx="2" fill="#141517" stroke="#2A2B2F" />
              <rect x="8" y="7" width="118" height="16" fill="url(#dcv)" />
              <circle cx="146" cy="15" r="2" fill="#7CD957" />
              <circle cx="156" cy="15" r="2" fill="#7CD957" className="blink" />
              <circle cx="166" cy="15" r="2" fill="#4C86FF" />
              <rect x="180" y="8" width="12" height="14" rx="1" fill="#1D1E21" />
              <rect x="0" y="0" width="200" height="2" fill="#24252A" />
            </g>
            <g id="dcrf">
              <rect width="220" height="470" fill="#0E0F10" />
              <rect width="220" height="14" fill="#18191B" />
              <rect x="1" y="14" width="8" height="456" fill="#141518" />
              <rect x="211" y="14" width="8" height="456" fill="#141518" />
              <rect x="2" y="16" width="7" height="452" fill="url(#dchl)" />
              <rect x="211" y="16" width="7" height="452" fill="url(#dchl)" />
              <use href="#dcu" x="10" y="22" />
              <use href="#dcu" x="10" y="59" />
              <use href="#dcu" x="10" y="96" />
              <use href="#dcu" x="10" y="133" />
              <use href="#dcu" x="10" y="170" />
              <use href="#dcu" x="10" y="207" />
              <use href="#dcu" x="10" y="244" />
              <use href="#dcu" x="10" y="281" />
              <use href="#dcu" x="10" y="318" />
              <use href="#dcu" x="10" y="355" />
              <use href="#dcu" x="10" y="392" />
              <use href="#dcu" x="10" y="429" />
              <rect x="1" y="1" width="218" height="468" fill="none" stroke="#2C2D31" strokeWidth="2" />
            </g>
            {/* our cabinet's front with the drawer's slot cut out of it. The opening is the inside of the drawer
                (between its side walls, from its floor to just under its rim) and no bigger, so the closed drawer's
                front panel covers it from every angle the camera takes and nothing but the drawer shows through */}
            <clipPath id="dcslot">
              <path clipRule="evenodd" d="M0 0H220V470H0Z M12 245H208V274H12Z" />
            </clipPath>
            <g id="gbl">
              <path d="M28 -6 C60 -30 92 -40 112 -18 C96 -8 70 2 30 10 Z" fill="#3E4146" transform="rotate(0)" />
              <path d="M28 -6 C60 -30 92 -40 112 -18 C96 -8 70 2 30 10 Z" fill="#3E4146" transform="rotate(51.4286)" />
              <path d="M28 -6 C60 -30 92 -40 112 -18 C96 -8 70 2 30 10 Z" fill="#3E4146" transform="rotate(102.8571)" />
              <path d="M28 -6 C60 -30 92 -40 112 -18 C96 -8 70 2 30 10 Z" fill="#3E4146" transform="rotate(154.2857)" />
              <path d="M28 -6 C60 -30 92 -40 112 -18 C96 -8 70 2 30 10 Z" fill="#3E4146" transform="rotate(205.7143)" />
              <path d="M28 -6 C60 -30 92 -40 112 -18 C96 -8 70 2 30 10 Z" fill="#3E4146" transform="rotate(257.1429)" />
              <path d="M28 -6 C60 -30 92 -40 112 -18 C96 -8 70 2 30 10 Z" fill="#3E4146" transform="rotate(308.5714)" />
            </g>
            <g id="gfan">
              <circle r="108" fill="#141517" stroke="#4A4C51" strokeWidth="3" />
              <use href="#gbl" transform="scale(.92)" />
              <circle r="34" fill="#2C2E32" stroke="#5E5A55" strokeWidth="3" />
            </g>
            <g id="gtop">
              <rect x="46" y="6" width="488" height="244" rx="3" fill="#0F1412" stroke="#26332B" strokeWidth="3" />
              <rect x="22" y="8" width="14" height="272" fill="#5A5D62" />
              <path
                className="evenodd"
                d="M62 10 H558 A22 22 0 0 1 580 32 V231 A22 22 0 0 1 558 253 H62 A22 22 0 0 1 40 231 V32 A22 22 0 0 1 62 10 Z M55 131.5 A110 110 0 1 0 275 131.5 A110 110 0 1 0 55 131.5 Z M345 131.5 A110 110 0 1 0 565 131.5 A110 110 0 1 0 345 131.5 Z"
                fill="#232427"
                stroke="#6A655F"
                strokeWidth="3"
              />
              <use href="#gfan" transform="translate(165 131.5)" />
              <use href="#gfan" transform="translate(455 131.5)" />
              <path d="M232 20 L388 243 M388 20 L232 243" className="xframe" />
            </g>
          </defs>
        </svg>
        <div className="rack-world">
          <Cabinets />
          <Drawer />
        </div>
      </div>
      <RackLabels />
    </>
  );
}
