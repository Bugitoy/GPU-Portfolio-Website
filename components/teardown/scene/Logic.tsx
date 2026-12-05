import MetalStack from './logic/MetalStack';

export default function Logic({ pos }: { pos: string }) {
  return (
    <>
      {/* ═════ 7 · standard cells under their metal stack (start inside the SM's highlighted cores) ═════ */}
      <div className={`zoom-layer layer-logic ${pos}`}>
        <svg className="svg-defs" width="0" height="0" aria-hidden="true">
          <defs>
            <pattern id="cell" width="24" height="48" patternUnits="userSpaceOnUse">
              <rect width="24" height="48" fill="#2E3034" />
              <rect width="24" height="3" fill="#B5B9BF" />
              <rect x="3" y="7" width="3" height="36" fill="#8E9298" />
              <rect x="10" y="7" width="3" height="36" fill="#8E9298" />
              <rect x="17" y="7" width="3" height="36" fill="#6C7076" />
              <rect y="22" width="24" height="3" fill="#55595F" />
              <rect x="22" y="3" width="2" height="45" fill="#1E2023" />
            </pattern>
            <pattern id="cell2" width="48" height="48" patternUnits="userSpaceOnUse">
              <rect width="48" height="48" fill="#2B2D31" />
              <rect width="48" height="3" fill="#B5B9BF" />
              <rect x="4" y="7" width="3" height="36" fill="#7E8288" />
              <rect x="14" y="7" width="3" height="16" fill="#9A9EA4" />
              <rect x="14" y="27" width="3" height="16" fill="#9A9EA4" />
              <rect x="26" y="7" width="3" height="36" fill="#7E8288" />
              <rect x="36" y="7" width="3" height="36" fill="#6C7076" />
              <rect y="30" width="48" height="3" fill="#55595F" />
              <rect x="46" y="3" width="2" height="45" fill="#1E2023" />
            </pattern>
            <pattern id="rt" width="48" height="8" patternUnits="userSpaceOnUse">
              <rect width="48" height="8" fill="#18191C" />
              <rect y="3" width="48" height="2" fill="#3E4147" />
            </pattern>
          </defs>
        </svg>
        <div className="layer-art">
          <div className="tilt-stage">
            <div
              className="face settled-only edge-fade"
              style={{
                width: '200cqw',
                height: '175cqw',
                left: '-50cqw',
                top: '-43.75cqw',
                transform: 'translateZ(-0.1562cqw)'
              }}
            >
              <svg viewBox="-320 -280 1280 1120" preserveAspectRatio="none">
                <rect x="-320" y="-280" width="1280" height="1120" fill="url(#cell)" />
                <rect x="-320" y="-336" width="1280" height="48" fill="url(#cell2)" />
                <rect x="-320" y="-144" width="1280" height="48" fill="url(#cell2)" />
                <rect x="-320" y="48" width="1280" height="48" fill="url(#cell2)" />
                <rect x="-320" y="240" width="1280" height="48" fill="url(#cell2)" />
                <rect x="-320" y="432" width="1280" height="48" fill="url(#cell2)" />
                <rect x="-320" y="624" width="1280" height="48" fill="url(#cell2)" />
                <rect x="-320" y="816" width="1280" height="48" fill="url(#cell2)" />
                <rect x="456" y="-280" width="48" height="1120" fill="url(#rt)" />
              </svg>
            </div>
            <div
              className="face"
              style={{ width: '100cqw', height: '87.5cqw', left: '0', top: '0', transform: 'translateZ(0)' }}
            >
              <svg viewBox="0 0 640 560" preserveAspectRatio="none">
                <rect width="640" height="560" fill="url(#cell)" />
                <rect y="48" width="640" height="48" fill="url(#cell2)" />
                <rect y="240" width="640" height="48" fill="url(#cell2)" />
                <rect y="432" width="640" height="48" fill="url(#cell2)" />
                <rect x="72" y="147" width="96" height="45" fill="#1F2124" opacity=".7" />
                <rect x="528" y="339" width="72" height="45" fill="#1F2124" opacity=".7" />
                <rect x="24" y="387" width="48" height="45" fill="#1F2124" opacity=".7" />
                <rect x="456" y="0" width="48" height="560" fill="url(#rt)" />
              </svg>
            </div>
            <MetalStack />
            <div
              className="face"
              style={{ width: '100cqw', height: '87.5cqw', left: '0', top: '0', transform: 'translateZ(6.25cqw)' }}
            >
              <svg viewBox="0 0 640 560" preserveAspectRatio="none">
                <g className="parent-copy">
                  <g transform="scale(11.5628) translate(-232.975 -111.785)">
                    <g transform="translate(205.3 40)">
                      <rect x="-10" y="40" width="130" height="112" fill="#181A1D" />
                      <rect y="48" width="110.7" height="96" fill="url(#cc2)" />
                    </g>
                  </g>
                </g>
              </svg>
            </div>
            <div
              className="face target"
              style={{
                width: '26.25cqw',
                height: '22.5cqw',
                left: '33.75cqw',
                top: '30cqw',
                transform: 'translateZ(4.8438cqw)'
              }}
            >
              <svg viewBox="216 192 168 144" preserveAspectRatio="none">
                <rect x="216" y="192" width="168" height="144" rx="0" className="target-ring" />
              </svg>
            </div>
          </div>
        </div>
        <svg className="label-layer" viewBox="0 0 640 560">
          <g className="labels">
            <rect x="452" y="208" width="178" height="22" rx="3" className="label-box-accent" />
            <text x="462" y="223" className="label-text text-accent">
              Full-adder tile · next ↓
            </text>
            <line x1="452" y1="219" x2="357" y2="219" className="leader-accent" />
            <circle cx="357" cy="219" r="2.5" className="text-accent" />
            <rect x="10" y="236" width="86" height="22" rx="3" className="label-box" />
            <text x="20" y="251" className="label-text">
              Power rail
            </text>
            <line x1="96" y1="247" x2="150" y2="246" className="leader" />
            <circle cx="150" cy="246" r="2.5" fill="#F2F2EE" />
            <rect x="10" y="451" width="112" height="22" rx="3" className="label-box" />
            <text x="20" y="466" className="label-text">
              Standard cells
            </text>
            <line x1="122" y1="462" x2="180" y2="432" className="leader" />
            <circle cx="180" cy="432" r="2.5" fill="#F2F2EE" />
            <rect x="518" y="392" width="112" height="22" rx="3" className="label-box" />
            <text x="528" y="407" className="label-text">
              Wiring channel
            </text>
            <line x1="544" y1="392" x2="544" y2="363" className="leader" />
            <circle cx="544" cy="363" r="2.5" fill="#F2F2EE" />
            <rect x="478" y="91" width="152" height="22" rx="3" className="label-box" />
            <text x="488" y="106" className="label-text">
              M2 / M3 metal · vias
            </text>
            <line x1="478" y1="102" x2="472" y2="146" className="leader" />
            <circle cx="472" cy="146" r="2.5" fill="#F2F2EE" />
          </g>
        </svg>
      </div>
    </>
  );
}
