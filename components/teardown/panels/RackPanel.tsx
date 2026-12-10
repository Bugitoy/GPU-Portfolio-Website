import { EMAIL_HREF } from '../../contact';

export default function RackPanel() {
  return (
    <>
      <div className="panel-copy">
        <p className="kicker">Layer 01 / 10 · The rack</p>
        <div className="accent-bar" />
        <h1 className="panel-title">Hi, I'm Lefika.</h1>
        <p className="subtitle">Electrical &amp; Computer Engineering</p>
        <p className="body-text">
          I'm an ECE student at The Ohio State University who works across the full stack, from mobile and web apps
          people use every day, to path tracers and CUDA kernels in the middle, and chip design down to silicon. This
          page takes one GPU apart, layer by layer, and tells you about me on the way down.
        </p>
        <blockquote className="quote">
          <p>"The word I have consistently used to describe Lefika is go-getter."</p>
          <cite>
            Liz Pawley · <span className="cite-role">Assistant Professor, </span>University of Cincinnati
          </cite>
        </blockquote>
        <dl className="meta">
          <dt>Based</dt>
          <dd>Columbus, Ohio, USA</dd>
          <dt>Into</dt>
          <dd>Mobile &amp; web · Graphics · GPU computing · Chip design · AI</dd>
          <dt>Speaks</dt>
          <dd>English · French · Setswana</dd>
        </dl>
        <div className="cta">
          <a className="btn btn-primary" href={EMAIL_HREF} target="_blank" rel="noopener">
            Email me
          </a>
          <a className="btn" href="https://www.linkedin.com/in/lefikamoalosi/" target="_blank" rel="noopener">
            LinkedIn
          </a>
          <a className="btn" href="https://github.com/Bugitoy" target="_blank" rel="noopener">
            GitHub
          </a>
        </div>
        <p className="hint">
          Scroll, swipe, or press <b>Dissect</b> to go one layer deeper.
        </p>
      </div>
    </>
  );
}
