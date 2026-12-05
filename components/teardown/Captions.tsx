import { LEVELS, positionClass } from './levels';

// "this is a [datacenter]" above the illustration: one caption per layer, sliding in as the layer changes
export default function Captions({ level }: { level: number }) {
  return (
    <div className="captions" aria-hidden="true">
      {LEVELS.map((l, i) => (
        <p className={'caption ' + positionClass(i, level)} key={i}>
          {l.pre}{' '}
          <span className="caption-selection">
            {l.key}
            <i />
            <i />
          </span>
        </p>
      ))}
    </div>
  );
}
