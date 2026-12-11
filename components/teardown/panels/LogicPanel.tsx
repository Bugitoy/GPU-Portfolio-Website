export default function LogicPanel() {
  return (
    <>
      <div className="panel-copy">
        <p className="kicker">Layer 08 / 10 · Logic cells</p>
        <div className="accent-bar" />
        <h2 className="panel-title">Leadership</h2>
        <p className="subtitle">Small blocks, wired together, doing more</p>
        <div className="entry">
          <div className="entry-head">
            <h3>Buckeye Silicon — President</h3>
            <span className="entry-date">Aug 2026 – Present</span>
          </div>
          <ul className="bullets">
            <li>
              Lead the executive board of a semiconductor and chip design club, running workshops and hardware projects.
            </li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Artificial Intelligence Club — Vice President</h3>
            <span className="entry-date">Aug 2026 – Present</span>
          </div>
          <ul className="bullets">
            <li>Co-lead club operations, organizing industry speaker events and hands-on AI workshops for students.</li>
          </ul>
        </div>
        <div className="entry">
          <p className="field-label">Member</p>
          <ul className="chips">
            <li className="chip">Code4Community</li>
            <li className="chip">ColorStack</li>
            <li className="chip">Software Engineering Club</li>
            <li className="chip">Game Creation Club</li>
            <li className="chip">OSU Club Tennis</li>
          </ul>
        </div>
        <h2 className="panel-title is-section">Competitions</h2>
        <p className="subtitle">Switching ideas on, fast</p>
        <div className="entry">
          <div className="entry-head">
            <h3>FINAL CUT: The Escape</h3>
            <span className="entry-date">Nov 2026</span>
          </div>
          <p className="entry-org">Epic Games MegaJam 2026 · Unreal Engine 5</p>
          <ul className="bullets">
            <li>
              A voxel true-crime mystery: cut prison security footage on a timeline, then hit RTX ENHANCE to reveal what
              hardware ray-traced reflections and shadows are hiding.
            </li>
            <li>Built in UE5 and C++, with DLSS Super Resolution, Ray Reconstruction, Frame Generation and NVIDIA Reflex.</li>
          </ul>
          <a className="entry-link" href="https://github.com/Bugitoy/FinalCut" target="_blank" rel="noopener">
            View code ↗
          </a>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Jackpot Derby</h3>
            <span className="entry-date">Nov 2026</span>
          </div>
          <p className="entry-org">Unity Game Jam 2026 · Unity 6</p>
          <ul className="bullets">
            <li>
              A cartoon car-combat racer where your odometer is a slot machine: match a chest's lucky number to unlock
              blasters and be the last car standing.
            </li>
            <li>Built in C# with AI rivals, and shipped as a WebGL build playable in the browser.</li>
          </ul>
          <a className="entry-link" href="https://github.com/Bugitoy/jackpot-derby" target="_blank" rel="noopener">
            View code ↗
          </a>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>RevolutionUC Hackathon</h3>
            <span className="entry-date">Mar 2026</span>
          </div>
          <p className="entry-org">1st Place · Best Social Impact · University of Cincinnati</p>
          <ul className="bullets">
            <li>
              Built a location-aware, gamified productivity app with live map navigation — the prototype that became{' '}
              <b>Luarly</b>.
            </li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Smart Sorting Trash Can</h3>
            <span className="entry-date">Sep 2024</span>
          </div>
          <p className="entry-org">CEAS Innovation Challenge · University of Cincinnati</p>
          <ul className="bullets">
            <li>Sorts waste from images captured by an ESP32-CAM wired to an Arduino Uno.</li>
            <li>
              Collected and labelled the image dataset; trained an Edge Impulse object-detection model to 95% accuracy.
            </li>
          </ul>
        </div>
      </div>
    </>
  );
}
