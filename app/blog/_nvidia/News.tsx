import { Note, Stats, Toc } from '../_study-talk/ui';
import { Timeline, type Moment } from './figures';
import { HBars, type BarRow } from './HBars';
import { Deeper, NvSeriesNav, Part } from './series';

// Part 8 of the NVIDIA series: 2026 event by event, the quarterly results, the leadership episode (kept to what
// NVIDIA itself said), deals, the roadmap and the dates ahead. Written on December 10, 2026.

const YEAR: Moment[] = [
  {
    when: 'Jan 5',
    title: 'CES, Las Vegas',
    body: 'Vera Rubin is in full production. Alpamayo, open models for self-driving cars. DLSS 4.5. No new GeForce card.'
  },
  {
    when: 'Feb 25',
    title: 'Fiscal 2026 results',
    body: 'Revenue of $215.9 billion for the year, up 65%; $68.1 billion in the last quarter.'
  },
  {
    when: 'Mar 16',
    title: 'GTC, San Jose',
    body: 'Seven Vera Rubin chips, including the Groq 3 LPU, and five kinds of rack. DLSS 5. NemoClaw and OpenShell for agents, the Nemotron Coalition, Newton 1.0, and BYD, Geely, Isuzu, Nissan and Uber on the self-driving platform.'
  },
  {
    when: 'May 20',
    title: 'First-quarter results',
    body: '$81.6 billion, up 85%, reported in two new segments: Data Center and Edge Computing.'
  },
  {
    when: 'Jun 1',
    title: 'Computex and GTC Taipei',
    body: 'RTX Spark laptops, Cosmos 3, Isaac Sim 6.0 and GR00T N1.7; Nemotron 3 Ultra follows on June 4.'
  },
  { when: 'Aug 26', title: 'Second-quarter results', body: '$96.2 billion, up 106%.' },
  {
    when: 'Sep 3',
    title: 'Hugging Face, and DLSS 5',
    body: 'NVIDIA agrees to buy Hugging Face for about $11.9 billion. DLSS 5 launches in NBA 2K27.'
  },
  {
    when: 'Oct 5',
    title: 'A peak near $5.8 trillion',
    body: 'NVIDIA’s market value touches about $5.8 trillion during trading.'
  },
  {
    when: 'Nov 12',
    title: 'Jensen Huang resigns',
    body: 'Colette Kress, the CFO, becomes interim CEO. See below.'
  },
  {
    when: 'Nov 17',
    title: 'Third-quarter results',
    body: '$115.8 billion, up 103%. Vera Rubin, NVIDIA says, is the fastest product ramp in its history.'
  },
  { when: 'Nov 23', title: 'Huang reinstated', body: 'The board reinstates him as president and CEO.' },
  {
    when: 'Dec 1',
    title: 'GTC Washington, D.C.',
    body: 'Kyber Galaxy, a Vera Rubin rack for data centers in orbit, with SpaceX. Work with Cerebras. Nemotron 4 Super for early 2027, GR00T 2, and Groq 3 LPX racks in full production.'
  }
];

const AHEAD: Moment[] = [
  { when: 'Dec 15, 2026', title: 'Nemotron 3.5 Decision 8B', tag: 'next' },
  { when: 'Jan 6–9, 2027', title: 'CES 2027, Las Vegas', tag: 'next', body: 'No NVIDIA keynote confirmed yet.' },
  {
    when: 'Late Feb 2027',
    title: 'Fourth-quarter and fiscal 2027 results',
    tag: 'next',
    body: 'Against an outlook of $130.0 billion for the quarter, plus or minus 3%.'
  },
  { when: 'Early 2027', title: 'Nemotron 4 Super', tag: 'next', body: 'With Ultra and Lightning to follow.' },
  {
    when: 'Mid-March 2027',
    title: 'GTC 2027, San Jose',
    tag: 'next',
    body: 'Listed by NVIDIA for March 15–18. Where NVIDIA usually shows its next chips and roadmap.'
  },
  {
    when: 'By mid-2027',
    title: 'Hugging Face, Vera RTX PRO servers, robotaxis',
    tag: 'next',
    body: 'The Hugging Face deal is expected to close; Vera RTX PRO servers ship; Uber’s NVIDIA-based robotaxis start in Los Angeles and San Francisco.'
  },
  {
    when: '2027',
    title: 'Rubin Ultra and Kyber Galaxy',
    tag: 'next',
    body: 'NVIDIA’s target for Rubin Ultra in Kyber racks, and the launch of Kyber Galaxy into orbit.'
  },
  { when: '2028', title: 'Feynman', tag: 'next', body: 'The architecture after Rubin.' }
];

// $ billions, from NVIDIA's results; Edge Computing is everything outside Data Center, as NVIDIA now reports it
const QUARTERS: [name: string, months: string, total: number, dc?: number][] = [
  ['Q1 FY26', 'February to April 2025', 44.1, 39.1],
  ['Q2 FY26', 'May to July 2025', 46.7, 41.1],
  ['Q3 FY26', 'August to October 2025', 57.0, 51.2],
  ['Q4 FY26', 'November 2025 to January 2026', 68.1, 62.3],
  ['Q1 FY27', 'February to April 2026', 81.6, 75.2],
  ['Q2 FY27', 'May to July 2026', 96.2, 89.0],
  ['Q3 FY27', 'August to October 2026', 115.8, 107.6],
  ['Q4 FY27', 'November 2026 to January 2027: NVIDIA’s outlook, plus or minus 3%', 130.0]
];

const QUARTER_ROWS: BarRow[] = QUARTERS.map(([name, months, total, dc]) => ({
  name: dc === undefined ? `${name} (outlook)` : name,
  group: dc === undefined ? 'outlook' : 'reported',
  values: { total, dc, edge: dc === undefined ? undefined : total - dc },
  detail: `${months}.`
}));

export function NvidiaNews() {
  return (
    <>
      <NvSeriesNav current="nvidia-news" />
      <p className="lede">
        NVIDIA&apos;s 2026 had record results every quarter, a new rack generation, an agreed $12 billion acquisition,
        and, in November, eleven days in which it had no permanent chief executive. This part goes through the year
        event by event, then the results, the deals and the roadmap, and ends with the dates to watch.
      </p>
      <p className="nv-small">
        Written on December 10, 2026. Everything after that date is a plan or an outlook, and plans change.
      </p>

      <Stats
        items={[
          ['$115.8B', 'revenue in the quarter to October 2026, double a year earlier'],
          ['$130B', 'NVIDIA’s outlook for the quarter to January 2027'],
          ['1,000+', 'Vera Rubin racks shipped a month, NVIDIA said in December'],
          ['~$5.8T', 'NVIDIA’s highest market value, during trading in October'],
          ['11 days', 'between Jensen Huang’s resignation and his reinstatement']
        ]}
      />

      <Toc
        items={[
          ['events', '2026, event by event'],
          ['results', 'The results'],
          ['ceo', 'The leadership episode'],
          ['deals', 'Deals and partners'],
          ['roadmap', 'The roadmap'],
          ['ahead', 'Dates ahead'],
          ['follow', 'How to follow NVIDIA']
        ]}
      />

      <h2 id="events">2026, event by event</h2>
      <p>
        NVIDIA announces most things at a few big events: CES in January, its own GTC conference in San Jose in March,
        Computex in Taipei in June, and smaller GTCs elsewhere. Its results come out about a month after each quarter
        ends; its fiscal year runs to late January.
      </p>
      <Timeline items={YEAR} label="NVIDIA in 2026" />

      <h2 id="results">The results</h2>
      <HBars
        title="Revenue by quarter"
        sub="Billions of dollars · hover a bar for the months each quarter covers"
        groups={[
          { key: 'reported', label: 'Reported', color: '#338ced' },
          { key: 'outlook', label: 'Outlook', color: '#8b8b92' }
        ]}
        measures={[
          { key: 'total', label: 'Total', fmt: 'usdb', note: 'All of NVIDIA’s revenue.' },
          {
            key: 'dc',
            label: 'Data Center',
            fmt: 'usdb',
            note: 'GPUs, CPUs, networking and systems for data centers.'
          },
          {
            key: 'edge',
            label: 'Edge Computing',
            fmt: 'usdb',
            note: 'Everything else: GeForce, workstations, consoles, cars, robots and AI-RAN.'
          }
        ]}
        rows={QUARTER_ROWS}
        sort={false}
        foot="From NVIDIA’s quarterly results. NVIDIA gives an outlook only for total revenue."
      />
      <p>
        Revenue roughly doubled again. In the quarter to October it was $115.8 billion, up 103% on a year earlier, and
        93% of it came from data centers. NVIDIA beat its own outlook each time: $81.6 billion against $78.0 billion in
        the first quarter, $115.8 billion against $108.0 billion in the third, with gross margins around 75%. The
        third-quarter outlook assumed no data center compute sales to China at all. For the quarter to January 2027,
        which has an extra week, NVIDIA expects $130.0 billion, plus or minus 3%.
      </p>
      <p>
        From fiscal 2027 NVIDIA sorts its revenue into two market platforms instead of five:{' '}
        <strong>Data Center</strong>, split into the big cloud companies and everyone else (AI clouds, industry and
        enterprises), and <strong>Edge Computing</strong>, which holds GeForce, workstations, consoles, cars, robots and
        AI-RAN. The longer history is in{' '}
        <Part to="nvidia" at="money">
          part 1
        </Part>
        .
      </p>

      <h2 id="ceo">The leadership episode</h2>
      <p>
        On November 12, 2026 NVIDIA announced that Jensen Huang, who co-founded the company in 1993 and had led it ever
        since, had resigned as president, chief executive and director, effective immediately. It gave no reason.
        Colette Kress, the chief financial officer, became interim CEO, and the board named Harvey C. Jones its
        first-ever chair. The third-quarter results, five days later, were presented under Kress.
      </p>
      <p>
        On November 23 the board unanimously reinstated Huang as president, CEO and director, saying it was
        &ldquo;satisfied with respect to Mr. Huang&apos;s candor and ability to lead&rdquo;. It said an independent
        committee&apos;s investigation would continue &ldquo;in light of recent reporting that Mr. Huang has been the
        target of a foreign intelligence effort&rdquo;, and it created a National Security and Export Control Committee.
      </p>
      <Note label="On sources">
        I&apos;ve kept this to what NVIDIA itself announced and filed. Much more has been reported, but the
        investigation hasn&apos;t published anything, and this guide isn&apos;t the place to repeat claims it can&apos;t
        check.
      </Note>

      <h2 id="deals">Deals and partners</h2>
      <ul>
        <li>
          <strong>Hugging Face</strong> (September): about $11.9 billion, plus up to about $1.0 billion to keep its
          staff, awaiting regulators.{' '}
          <Part to="nvidia-models" at="hugging-face">
            More in part 5.
          </Part>
        </li>
        <li>
          <strong>Groq</strong> (December 2025): a non-exclusive licence to Groq&apos;s inference-chip technology and
          the hiring of its founder and president; at GTC 2026 the Groq 3 LPU joined the Vera Rubin platform.{' '}
          <Part to="nvidia-data-center" at="lpu">
            More in part 3.
          </Part>
        </li>
        <li>
          <strong>Cerebras</strong> (December): GB300 NVL72 racks process prompts while Cerebras CS-3 systems generate
          the answers, coordinated by Dynamo, with Vera Rubin and newer Cerebras systems to follow in 2027.
        </li>
        <li>
          <strong>SpaceX</strong> (December): Kyber Galaxy, a Vera Rubin NVL72 built for data centers in orbit, which
          NVIDIA says has the same compute density in a third of the size, to launch in 2027.
        </li>
        <li>
          <strong>Clouds</strong>: NVIDIA&apos;s November results named CoreWeave, Google Cloud, Microsoft Azure, Oracle
          and Nebius among the clouds receiving Vera Rubin NVL72, and AWS&apos;s Vera Rubin servers (EC2 P7) became
          generally available on December 1.
        </li>
      </ul>

      <h2 id="roadmap">The roadmap</h2>
      <p>
        Vera Rubin is shipping: in December NVIDIA&apos;s Ian Buck said it &ldquo;ships more than 1,000 racks a
        month&rdquo;. Next come Rubin Ultra in the denser Kyber rack, which NVIDIA targets for 2027, and the Feynman
        architecture in 2028. Rubin CPX, a GPU for processing long prompts announced in September 2025 for the end of
        2026, wasn&apos;t among the seven Vera Rubin chips at GTC 2026, and I couldn&apos;t find an update on it since.
        On the gaming side NVIDIA hasn&apos;t announced a successor to the RTX 50 series.{' '}
        <Part to="nvidia-data-center" at="roadmap">
          Part 3 has the roadmap in detail.
        </Part>
      </p>

      <h2 id="ahead">Dates ahead</h2>
      <Timeline items={AHEAD} label="Dates ahead" wide />

      <h2 id="follow">How to follow NVIDIA</h2>
      <p>
        NVIDIA publishes almost everything itself, so the primary sources are the best ones: the newsroom for
        announcements, the investor site for results and filings, and the keynotes, which are streamed and kept on
        YouTube. For independent analysis of chips and supply chains, SemiAnalysis is the most detailed (partly paid).
      </p>
      <Deeper
        links={[
          ['https://nvidianews.nvidia.com/', 'NVIDIA Newsroom', 'every announcement'],
          ['https://investor.nvidia.com/', 'NVIDIA Investor Relations', 'results, outlooks and filings'],
          ['https://blogs.nvidia.com/', 'The NVIDIA Blog', 'longer explanations of each launch'],
          ['https://www.nvidia.com/gtc/', 'GTC', 'the conference, with keynotes on demand'],
          ['https://www.youtube.com/@NVIDIA', 'NVIDIA on YouTube', 'every keynote'],
          ['https://semianalysis.com/', 'SemiAnalysis', 'independent analysis'],
          ['/blog/nvidia', 'Back to the start', 'part 1: the map']
        ]}
      />
      <p className="nv-next">
        <strong>That&apos;s the series.</strong> Thanks for reading. If you only came for one part,{' '}
        <Part to="nvidia">the map</Part> links to all eight.
      </p>
    </>
  );
}
