import { LAST, LEVELS } from './levels';

type Props = { level: number; go: (n: number) => void; step: (d: number) => void; nudge: boolean };

// Under the teardown: the legend, a dot per layer, and the Back / Dissect buttons. nudge makes Dissect pulse
// (phones and tablets only) until the visitor first goes a layer deeper.
export default function Footer({ level, go, step, nudge }: Props) {
  const num = String(level + 1).padStart(2, '0');
  return (
    <footer className="site-footer">
      <div className="legend">
        <span>
          <i className="legend-box" />
          Next layer
        </span>
        <span>
          <i className="legend-line" />
          Callout
        </span>
        <span>Illustrative · proportions approximate</span>
      </div>
      <nav className="layer-dots" aria-label="Layers">
        {LEVELS.map((l, i) => (
          <button
            className={i === level ? 'layer-dot is-current' : 'layer-dot'}
            type="button"
            onClick={() => go(i)}
            aria-label={'Layer ' + (i + 1) + ': ' + l.name}
            aria-current={i === level ? 'step' : 'false'}
            key={i}
          >
            {String(i + 1).padStart(2, '0')}
          </button>
        ))}
      </nav>
      <div className="step-nav">
        <span className="step-count">{num} / 10</span>
        <button
          className="btn"
          type="button"
          onClick={() => step(-1)}
          disabled={level === 0}
          aria-label="Back up one layer"
        >
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 19V5M5 12l7-7 7 7" />
          </svg>
          Back
        </button>
        <button
          className={'btn btn-primary' + (nudge ? ' is-nudge' : '')}
          type="button"
          onClick={() => (level === LAST ? go(0) : step(1))}
        >
          {level === LAST ? 'Reassemble' : 'Dissect'}
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M12 5v14M5 12l7 7 7-7" />
          </svg>
        </button>
      </div>
    </footer>
  );
}
