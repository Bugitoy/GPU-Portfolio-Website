'use client';

import { useEffect, useRef, useState } from 'react';
import SiteHeader from '../SiteHeader';
import Captions from './Captions';
import Footer from './Footer';
import FovRail from './FovRail';
import Panels from './Panels';
import Scene from './Scene';
import { LEVELS, layerPositions } from './levels';
import { useLayerSteps } from './useLayerSteps';
import { useStepGestures } from './useStepGestures';

// The home page: a GPU taken apart one layer at a time, from a datacenter rack down to atoms, with a panel of
// portfolio copy beside each layer.
export default function Teardown() {
  const { level, from, dir, worldRef, go, step } = useLayerSteps();
  const { onWheel, onTouchStart, onTouchEnd } = useStepGestures(step);
  const [eduHsOpen, setEduHsOpen] = useState(false);
  const [letterOpen, setLetterOpen] = useState(false);
  // until the visitor first goes a layer deeper, the Dissect button pulses (phones and tablets) to show the way on
  const [dissected, setDissected] = useState(false);
  if (level > 0 && !dissected) setDissected(true);

  // phones and tablets scroll the whole page, so a step taken from further down (Dissect, Back, Reassemble, or
  // Restart at the end of the copy) brings the page back to the top, where the scene plays it
  const shownLevel = useRef(level);
  useEffect(() => {
    if (shownLevel.current === level) return;
    shownLevel.current = level;
    if (window.scrollY <= 0 || !window.matchMedia('(max-width: 980px)').matches) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' });
  }, [level]);

  return (
    <div className="teardown" onWheel={onWheel}>
      <SiteHeader page="home" />
      <div className="teardown-grid">
        <section className="visual" aria-label="GPU teardown illustration">
          <Captions level={level} />
          {/* on the caption's row, outside the viewport so its clipping doesn't hide it (phones and tablets only) */}
          <div className="fov-badge" aria-hidden="true">
            FOV {LEVELS[level].fov}
          </div>
          <div className="viewport" onTouchStart={onTouchStart} onTouchEnd={onTouchEnd}>
            <div ref={worldRef} className={'world level-' + level + ' from-' + from + ' dir-' + dir} aria-hidden="true">
              <Scene pos={layerPositions(level, from)} />
            </div>
          </div>
        </section>
        <section className="panel" aria-live="polite">
          <Panels
            level={level}
            eduHsOpen={eduHsOpen}
            toggleEduHs={() => setEduHsOpen((open) => !open)}
            letterOpen={letterOpen}
            toggleLetter={() => setLetterOpen((open) => !open)}
            restart={() => go(0)}
          />
        </section>
        <FovRail level={level} />
      </div>
      <Footer level={level} go={go} step={step} nudge={!dissected} />
    </div>
  );
}
