// The callouts drawn over the card on layers 1–3; card.css fades each in once its layer settles.

// layer 1: the card from the front
export function CardLabels() {
  return (
    <svg className="overlay overlay-card" viewBox="0 0 640 560">
      <rect x="62" y="142" width="556" height="259" rx="26" className="target-ring" />
      <text x="20" y="104" className="label-title">
        I/O BRACKET
      </text>
      <text x="20" y="120" className="label-sub">
        3× DisplayPort · 1× HDMI
      </text>
      <polyline points="58,146 58,128" className="leader" />
      <text x="340" y="104" className="label-title text-middle">
        12V-2×6 POWER
      </text>
      <polyline points="340,112 340,140" className="leader" />
      <circle cx="340" cy="140" r="3" fill="#F2F2EE" />
      <text x="610" y="104" className="label-title text-end">
        AXIAL FAN × 2
      </text>
      <polyline points="560,112 520,166" className="leader" />
      <circle cx="520" cy="166" r="3" fill="#F2F2EE" />
      <path d="M70 432 V448 M610 432 V448 M70 440 H610" className="dimension" />
      <text x="340" y="456" className="label-sub text-middle">
        304 mm
      </text>
      <path d="M618 150 H630 M618 393 H630 M626 150 V393" className="dimension" />
      <text x="0" y="0" className="label-sub text-middle" transform="translate(638 271) rotate(90)">
        137 mm
      </text>
      <polyline points="200,416 200,490" className="leader" />
      <text x="120" y="506" className="label-title">
        PCIe 5.0 ×16
      </text>
      <polyline points="412,372 520,486" className="leader" />
      <circle cx="412" cy="372" r="3" fill="#F2F2EE" />
      <text x="610" y="506" className="label-title text-end">
        X-FRAME · FLOW-THROUGH
      </text>
      <text x="610" y="524" className="label-sub text-end">
        take it apart · next layer ↓
      </text>
    </svg>
  );
}

// layer 2: the exploded view (positions are the projected 3D anchor points)
export function CoolerLabels() {
  return (
    <svg className="overlay overlay-cooler" viewBox="0 0 640 560">
      <text x="20" y="120" className="label-title">
        SHROUD · X-FRAME
      </text>
      <polyline points="182,135 152,128 20,128" className="leader" />
      <circle cx="182" cy="135" r="3" fill="#F2F2EE" />
      <text x="620" y="124" className="label-title text-end">
        AXIAL FANS × 2
      </text>
      <polyline points="459,145 482,132 620,132" className="leader" />
      <circle cx="459" cy="145" r="3" fill="#F2F2EE" />
      <text x="620" y="222" className="label-title text-end">
        FIN STACKS
      </text>
      <polyline points="483,236 500,230 620,230" className="leader" />
      <circle cx="483" cy="236" r="3" fill="#F2F2EE" />
      <text x="620" y="294" className="label-title text-end">
        VAPOR CHAMBER
      </text>
      <text x="620" y="320" className="label-sub text-end">
        + 5 heatpipes
      </text>
      <polyline points="447,302 620,302" className="leader" />
      <circle cx="447" cy="302" r="3" fill="#F2F2EE" />
      <text x="20" y="512" className="label-title text-accent">
        PCB
      </text>
      <text x="20" y="528" className="label-sub">
        next layer ↓
      </text>
      <polyline points="267,426 60,498" className="leader-accent" />
      <circle cx="267" cy="426" r="3" className="text-accent" />
      <text x="320" y="552" className="label-title text-middle">
        EXPLODED · DOUBLE FLOW-THROUGH
      </text>
    </svg>
  );
}

// layer 3: the board from above
export function BoardLabels() {
  return (
    <svg className="overlay overlay-board" viewBox="0 0 640 560">
      <rect x="244" y="142" width="132" height="132" rx="4" className="target-ring" />
      <rect x="40" y="46" width="152" height="22" rx="3" className="label-box" />
      <text x="50" y="61" className="label-text">
        Power stages · VRM
      </text>
      <line x1="92" y1="68" x2="92" y2="90" className="leader" />
      <rect x="236" y="46" width="168" height="22" rx="3" className="label-box" />
      <text x="246" y="61" className="label-text">
        GDDR7 × 16 · 32 GB
      </text>
      <line x1="320" y1="68" x2="320" y2="112" className="leader" />
      <rect x="470" y="46" width="130" height="22" rx="3" className="label-box" />
      <text x="480" y="61" className="label-text">
        12V-2×6 power
      </text>
      <line x1="574" y1="68" x2="574" y2="84" className="leader" />
      <rect x="4" y="430" width="140" height="22" rx="3" className="label-box" />
      <text x="14" y="445" className="label-text">
        3× DP · 1× HDMI
      </text>
      <line x1="26" y1="430" x2="26" y2="298" className="leader" />
      <rect x="200" y="430" width="120" height="22" rx="3" className="label-box" />
      <text x="210" y="445" className="label-text">
        PCIe 5.0 ×16
      </text>
      <line x1="256" y1="430" x2="256" y2="412" className="leader" />
      <rect x="344" y="430" width="232" height="22" rx="3" className="label-box-accent" />
      <text x="354" y="445" className="label-text text-accent">
        GPU under the shim · next ↓
      </text>
      <polyline points="372,430 372,274" className="leader-accent" />
      <rect x="470" y="470" width="150" height="22" rx="3" className="label-box" />
      <text x="480" y="485" className="label-text">
        Polymer caps
      </text>
      <polyline points="494,470 494,370" className="leader" />
    </svg>
  );
}
