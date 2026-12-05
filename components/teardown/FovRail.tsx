import { LEVELS } from './levels';

// the rail is a log scale from 10 m at the top to 0.1 nm at the bottom: eleven decades, one tick each
const TICKS = ['10 m', '1 m', '10 cm', '1 cm', '1 mm', '100 µm', '10 µm', '1 µm', '100 nm', '10 nm', '1 nm', '0.1 nm'];
const DECADES = TICKS.length - 1;

// The field-of-view rail beside the panel; its marker slides to the current layer's field of view.
export default function FovRail({ level }: { level: number }) {
  const { fov, m } = LEVELS[level];
  const marker = Math.max(0, Math.min(100, ((1 - Math.log10(m)) / DECADES) * 100)).toFixed(2);
  return (
    <aside className="fov-rail" aria-hidden="true">
      <p className="fov-heading">
        FIELD
        <br />
        OF VIEW
      </p>
      <div className="fov-scale">
        {TICKS.map((label, i) => (
          <span className="fov-tick" style={{ top: +((i * 100) / DECADES).toFixed(2) + '%' }} key={label}>
            {label}
          </span>
        ))}
        <span className="fov-marker" style={{ top: `${marker}%` }}>
          {fov}
        </span>
      </div>
    </aside>
  );
}
