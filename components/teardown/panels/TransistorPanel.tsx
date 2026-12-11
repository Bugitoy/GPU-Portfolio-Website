export default function TransistorPanel() {
  return (
    <>
      <div className="panel-copy">
        <p className="kicker">Layer 09 / 10 · One transistor</p>
        <div className="accent-bar" />
        <h2 className="panel-title">Honors</h2>
        <p className="subtitle">Selected recognition</p>
        <div className="entry featured">
          <p className="featured-kicker">Highest honor</p>
          <div className="entry-head">
            <h3>National Top Achiever</h3>
            <span className="entry-date">Jan 2022</span>
          </div>
          <p className="entry-org">Government of Botswana</p>
          <ul className="bullets">
            <li>
              Awarded to the highest performing high school students nationwide in Botswana. This recognition is
              reserved for the top academic candidates in the country, granting benefits that include fully funded
              college tuition.
            </li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>3× Dean's List Scholar</h3>
            <span className="entry-date">Aug 2024 – May 2026</span>
          </div>
          <p className="entry-org">University of Cincinnati · College of Engineering &amp; Applied Science</p>
          <ul className="bullets">
            <li>Dean's List each semester for outstanding academic performance in the college.</li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>International Outreach Scholarship</h3>
            <span className="entry-date">Apr 2024</span>
          </div>
          <p className="entry-org">University of Cincinnati · College of Engineering &amp; Applied Science</p>
          <ul className="bullets">
            <li>Merit scholarship for academically qualified international students in CEAS programs.</li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Sports Standard Award</h3>
            <span className="entry-date">Mar 2024</span>
          </div>
          <p className="entry-org">Legae Academy · tennis</p>
          <ul className="bullets">
            <li>1st in Doubles and 3rd in Singles at the 2023 ISSSA Doubles Tennis Championships.</li>
            <li>2nd in Singles, Mixed Doubles and Doubles at the 2023 ISSSA Schools Tennis Cup.</li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Full Colours for Academic Excellence</h3>
            <span className="entry-date">Jun 2022</span>
          </div>
          <p className="entry-org">Legae Academy · IGCSE</p>
          <ul className="bullets">
            <li>Outstanding academic performance across high school coursework during the 2021 academic year.</li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Sports Standard Award</h3>
            <span className="entry-date">Feb 2020</span>
          </div>
          <p className="entry-org">Legae Academy · tennis</p>
          <ul className="bullets">
            <li>
              1st in Singles and 2nd in Doubles at the 2019 Independent Schools Sports Association (ISSSA) Tennis
              Championships.
            </li>
          </ul>
        </div>
        <h2 className="panel-title is-section">Certificates</h2>
        <p className="subtitle">Formal training credentials</p>
        <div className="entry">
          <div className="entry-head">
            <h3>Neural Network Architectures</h3>
            <span className="entry-date">Dec 2026</span>
          </div>
          <p className="entry-org">Massachusetts Institute of Technology</p>
          <ul className="bullets">
            <li>
              Built and compared convolutional networks, transformers and graph neural networks in PyTorch, matching
              each architecture to image, sequence and graph data.
            </li>
            <li>Ran model comparisons to judge where each architecture works well, where it falls short, and why.</li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Diffusion and Autoregressive Models</h3>
            <span className="entry-date">Dec 2026</span>
          </div>
          <p className="entry-org">Massachusetts Institute of Technology</p>
          <ul className="bullets">
            <li>
              Built and compared VAEs, GANs, diffusion and flow-matching models, and autoregressive models, weighing
              diffusion sampling steps against sample quality and compute cost.
            </li>
            <li>Designed, ran and wrote up an original controlled experiment as the course capstone.</li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>Accelerated Computing in Modern CUDA C++</h3>
            <span className="entry-date">Sep 2025</span>
          </div>
          <p className="entry-org">NVIDIA</p>
          <ul className="bullets">
            <li>
              Ported C++ code to the GPU with parallel algorithms, then wrote custom CUDA kernels, using atomics, shared
              memory and cooperative algorithms to optimize a parallel histogram.
            </li>
            <li>
              Overlapped compute with data transfers using CUDA streams and pinned memory, and profiled the results with
              Nsight Systems and NVTX.
            </li>
            <li>
              GPU-accelerated heat-conduction and Maxwell's-equations simulators — the Maxwell work is on Layer 06.
            </li>
          </ul>
        </div>
        <div className="entry">
          <div className="entry-head">
            <h3>AWS re/Start Graduate</h3>
            <span className="entry-date">Apr – Jun 2024</span>
          </div>
          <p className="entry-org">Amazon Web Services</p>
          <ul className="chips" style={{ marginTop: '8px' }}>
            <li className="chip">EC2</li>
            <li className="chip">Lambda</li>
            <li className="chip">RDS</li>
            <li className="chip">DynamoDB</li>
            <li className="chip">IAM</li>
            <li className="chip">AWS CLI &amp; SDKs</li>
            <li className="chip">SQL</li>
            <li className="chip">Bash</li>
            <li className="chip">Linux</li>
          </ul>
        </div>
      </div>
    </>
  );
}
