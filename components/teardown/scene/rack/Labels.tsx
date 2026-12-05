// The two callouts on layer 0, drawn flat over the 3D scene.
export default function RackLabels() {
  return (
    <svg className="rack-labels" viewBox="0 0 640 560" preserveAspectRatio="xMidYMid meet">
      <polyline points="152,66 196,66 224,110" className="leader" />
      <circle cx="226" cy="116" r="3" fill="#F2F2EE" />
      <text x="40" y="70" className="label-title">
        SERVER RACK
      </text>
      <rect x="476" y="236" width="134" height="52" rx="3" fill="#0B0B0C" opacity=".82" />
      <polyline points="356,316 404,262 600,262" className="leader-accent" />
      <circle cx="353" cy="318" r="3" className="text-accent" />
      <text x="600" y="254" className="label-title text-accent text-end">
        GPU SERVER
      </text>
      <text x="600" y="280" className="label-sub text-end">
        next layer ↓
      </text>
    </svg>
  );
}
