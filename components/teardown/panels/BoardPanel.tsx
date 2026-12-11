export default function BoardPanel() {
  return (
    <>
      <div className="panel-copy">
        <p className="kicker">Layer 04 / 10 · The PCB</p>
        <div className="accent-bar" />
        <h2 className="panel-title">Experience</h2>
        <p className="subtitle">The traces everything else runs on</p>
        <div className="entry">
          <div className="entry-head">
            <h3>Undergraduate Researcher</h3>
            <span className="entry-date">Dec 2026 – Present</span>
          </div>
          <p className="entry-org">Interactive Visual Computing Lab · The Ohio State University</p>
          <ul className="bullets">
            <li>
              Research in scientific visualization, 3D reconstruction and applied AI under Dr. Jian Chen.
            </li>
            <li>
              Evaluating and quantifying 3D generative reconstruction algorithms, such as Meshy, on scientific vector field
              visualizations.
            </li>
            <li>Collaborating on AI-based image similarity methods using the VisImageNavigator dataset.</li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Graphics Engineer</h3>
            <span className="entry-date">Jan – May 2026</span>
          </div>
          <p className="entry-org">Experiential Exploratory Program · University of Cincinnati</p>
          <ul className="bullets">
            <li>
              Architected a high-performance, multithreaded CPU path tracer in C++ with Vulkan/Walnut, using a Surface
              Area Heuristic (SAH) BVH to accelerate ray–primitive intersections on complex polygon meshes.
            </li>
            <li>
              Engineered a physically based stochastic integrator with Next-Event Estimation, Russian Roulette path
              termination and 8-bounce global illumination for unbiased rendering.
            </li>
            <li>
              Restructured the per-pixel pipeline for L1 cache locality, with SIMD vectorization and C++17 parallel
              algorithms.
            </li>
            <li>Built Dear ImGui controls for camera and scene editing, with progressive frame accumulation.</li>
          </ul>
          <div className="stats">
            <div className="stat">
              <b>8 ms</b>
              <span>frame time</span>
            </div>
            <div className="stat">
              <b>120+</b>
              <span>frames per second</span>
            </div>
            <div className="stat">
              <b>45M</b>
              <span>rays per second</span>
            </div>
          </div>
          <a className="entry-link" href="https://github.com/Bugitoy/RayTracing" target="_blank" rel="noopener">
            View code ↗
          </a>
          <blockquote className="quote">
            <p>
              "He independently worked through the mathematics, graphics concepts, and programming involved in creating
              virtual cameras, lighting, materials, antialiasing, and realistic light behavior."
            </p>
            <cite>Liz Pawley · his instructor for the program</cite>
          </blockquote>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>NVIDIA Summer Bridge Program</h3>
            <span className="entry-date">Jun – Aug 2025</span>
          </div>
          <p className="entry-org">NVIDIA · Remote</p>
          <ul className="bullets">
            <li>Selected for NVIDIA's early-talent program exploring its products, technologies and culture.</li>
            <li>Studied the chip design cycle, from architecture through fabrication to productization.</li>
          </ul>
        </div>
      </div>
    </>
  );
}
