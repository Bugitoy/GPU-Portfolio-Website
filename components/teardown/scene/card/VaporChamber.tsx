// The vapor chamber over the GPU and the heatpipes that leave it.
export default function VaporChamber() {
  return (
    <div className="card-part part-vapor">
      <svg viewBox="0 0 580 280">
        <path d="M60 76 H560 M70 98 H550 M80 120 H540 M70 142 H550 M60 164 H560" className="heatpipe-line" />
        <path d="M60 74 H560 M70 96 H550 M80 118 H540 M70 140 H550 M60 162 H560" className="heatpipe-shine" />
        <rect x="230" y="50" width="160" height="162" rx="4" fill="#3A3C41" stroke="#5E6168" className="stroke-1-5" />
        <rect x="268" y="92" width="84" height="78" rx="2" fill="#B87650" />
        <rect x="276" y="100" width="68" height="62" fill="none" stroke="#D69A6E" opacity=".6" />
        <circle cx="242" cy="62" r="3.5" fill="#8A8D93" />
        <circle cx="378" cy="62" r="3.5" fill="#8A8D93" />
        <circle cx="242" cy="200" r="3.5" fill="#8A8D93" />
        <circle cx="378" cy="200" r="3.5" fill="#8A8D93" />
      </svg>
      <div
        className="face vapor-edge"
        style={{
          width: '25cqw',
          height: '0.9375cqw',
          left: '35.9375cqw',
          top: '7.3438cqw',
          transform: 'translateZ(-0.4688cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face vapor-edge"
        style={{
          width: '25cqw',
          height: '0.9375cqw',
          left: '35.9375cqw',
          top: '32.6562cqw',
          transform: 'translateZ(-0.4688cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face vapor-edge"
        style={{
          width: '0.9375cqw',
          height: '25.3125cqw',
          left: '35.4688cqw',
          top: '7.8125cqw',
          transform: 'translateZ(-0.4688cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face vapor-edge"
        style={{
          width: '0.9375cqw',
          height: '25.3125cqw',
          left: '60.4688cqw',
          top: '7.8125cqw',
          transform: 'translateZ(-0.4688cqw) rotateY(90deg)'
        }}
      />
      <div
        className="face heatpipe"
        style={{
          width: '78.125cqw',
          height: '0.9375cqw',
          left: '9.375cqw',
          top: '11.4062cqw',
          transform: 'translateZ(-0.4688cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face heatpipe"
        style={{
          width: '75cqw',
          height: '0.9375cqw',
          left: '10.9375cqw',
          top: '14.8438cqw',
          transform: 'translateZ(-0.4688cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face heatpipe"
        style={{
          width: '71.875cqw',
          height: '0.9375cqw',
          left: '12.5cqw',
          top: '18.2812cqw',
          transform: 'translateZ(-0.4688cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face heatpipe"
        style={{
          width: '75cqw',
          height: '0.9375cqw',
          left: '10.9375cqw',
          top: '21.7188cqw',
          transform: 'translateZ(-0.4688cqw) rotateX(90deg)'
        }}
      />
      <div
        className="face heatpipe"
        style={{
          width: '78.125cqw',
          height: '0.9375cqw',
          left: '9.375cqw',
          top: '25.1562cqw',
          transform: 'translateZ(-0.4688cqw) rotateX(90deg)'
        }}
      />
    </div>
  );
}
