import { Note, Stats, Toc } from '../_study-talk/ui';
import { StackDiagram, Timeline, type Moment } from './figures';
import { RevenueChart } from './RevenueChart';
import { Deeper, Ext, NvNext, NvSeriesNav, Part, PartCards } from './series';

// Part 1 of the NVIDIA series: the map. What the company makes, how the layers fit, its history and its money.

const HISTORY: Moment[] = [
  {
    when: '1993',
    title: 'Three engineers start a graphics company',
    body: 'Jensen Huang, Chris Malachowsky and Curtis Priem found NVIDIA on April 5, after planning it over meals at a Denny’s in San Jose. Huang has led it ever since.'
  },
  {
    when: '1995',
    title: 'The first chip, NV1, misses',
    body: 'It drew curved surfaces when the rest of the industry, and Microsoft’s new Direct3D, settled on triangles. The company came close to running out of money.'
  },
  {
    when: '1997',
    title: 'RIVA 128 saves it',
    body: 'A fast, cheap triangle renderer for Direct3D. It sold about a million units in its first four months.'
  },
  {
    when: '1999',
    title: 'IPO, then the “first GPU”',
    body: 'NVIDIA goes public in January. In October the GeForce 256 moves transform and lighting onto the graphics chip, and NVIDIA markets it as the world’s first GPU.'
  },
  {
    when: '2000–01',
    title: 'The Xbox, and 3dfx',
    body: 'Microsoft picks NVIDIA to design the original Xbox’s graphics. NVIDIA buys the assets of 3dfx, its biggest rival of the 1990s.'
  },
  {
    when: '2006',
    title: 'GeForce 8800 and CUDA',
    body: 'The G80 chip replaces fixed graphics stages with one kind of programmable core, and CUDA lets anyone program those cores in C. This is the bet everything after rests on.'
  },
  {
    when: '2012',
    title: 'AlexNet',
    body: 'A neural network trained on two GeForce GTX 580s wins the ImageNet competition by a wide margin. Deep learning, and its demand for GPUs, takes off.'
  },
  {
    when: '2016',
    title: 'The DGX-1',
    body: 'NVIDIA’s first AI supercomputer in a box: eight P100 GPUs joined by NVLink. Huang delivers the first one to OpenAI, then a small research lab.'
  },
  {
    when: '2017–18',
    title: 'Tensor Cores, then RTX',
    body: 'Volta adds Tensor Cores for deep learning. Turing brings real-time ray tracing and DLSS to GeForce.'
  },
  {
    when: '2019–22',
    title: 'Mellanox in, Arm out',
    body: 'NVIDIA buys Mellanox, the InfiniBand networking company, for $6.9 billion (closed in 2020). Its $40 billion bid for Arm, announced in 2020, is abandoned in February 2022 after regulators object.'
  },
  {
    when: '2022–23',
    title: 'ChatGPT and the H100',
    body: 'ChatGPT arrives in November 2022, trained on NVIDIA GPUs, just as the H100 ships. Every large AI lab wants as many as it can get. NVIDIA passes $1 trillion in market value on May 30, 2023.'
  },
  {
    when: '2024',
    title: 'Blackwell, and $3 trillion',
    body: 'Blackwell (March) joins two dies into one GPU and 72 GPUs into one rack. NVIDIA passes $2 trillion in February and $3 trillion on June 5.'
  },
  {
    when: '2025',
    title: '$4 and $5 trillion',
    body: 'RTX 50 and DLSS 4 in January. $4 trillion on July 9, $5 trillion on October 29. A $5 billion stake in Intel to build chips together (announced September), and a licence for Groq’s inference technology (December).'
  },
  {
    when: '2026',
    title: 'Vera Rubin',
    body: (
      <>
        Rubin enters full production, and racks ship from the third quarter. Quarterly revenue reaches $115.8 billion.
        NVIDIA agrees to buy Hugging Face. In November Huang resigns as CEO, and the board reinstates him eleven days
        later. <Part to="nvidia-news">Part 8 covers the year.</Part>
      </>
    )
  }
];

export function NvidiaHub() {
  return (
    <>
      <NvSeriesNav current="nvidia" />
      <p className="lede">
        NVIDIA started out making chips that drew triangles for video games. Thirty-three years later it sells most of
        the computers that train and run artificial intelligence, and for a while in 2025 and 2026 it was the most
        valuable company in the world. This series is a guide to all of it: every GPU it has made, the systems and
        software around them, the models it trains, and what it has announced for the years ahead.
      </p>
      <p>
        It&apos;s eight parts. This first one is the map: what NVIDIA makes, how the pieces fit together, and where the
        money comes from. Every part stands on its own, and each section ends with links for going deeper. The
        centrepiece is <Part to="nvidia-gpus">part 2</Part>, an atlas of all 1,070 GPUs NVIDIA has released, which you
        can filter, sort and compare.
      </p>
      <p>
        I came to NVIDIA from the programming side. I learned CUDA through its Deep Learning Institute and wrote about
        it in <a href="/blog/cuda">How CUDA works</a>, and my laptop runs an RTX 5070 Ti. The research here comes from
        NVIDIA&apos;s own announcements, datasheets and financial filings wherever possible; where something is only
        reported, or is a rival&apos;s claim, I say so.
      </p>

      <Stats
        items={[
          ['$115.8B', 'revenue in the quarter to October 2026'],
          ['93%', 'of it from data centers'],
          ['1,070', 'GPUs in this series’ atlas, 1995 to 2026'],
          ['20', 'years of CUDA, marked at GTC 2026'],
          ['72', 'GPUs that act as one in a Vera Rubin rack']
        ]}
      />

      <Toc
        items={[
          ['what', 'What NVIDIA is'],
          ['stack', 'The stack, layer by layer'],
          ['why', 'Three reasons it won'],
          ['history', 'Thirty-three years in fourteen moments'],
          ['money', 'Where the money comes from'],
          ['supply', 'Who actually builds the chips'],
          ['words', 'Words this series uses'],
          ['parts', 'The eight parts']
        ]}
      />

      <h2 id="what">What NVIDIA is</h2>
      <p>
        NVIDIA designs processors and the software that runs on them. It doesn&apos;t manufacture anything itself: TSMC
        in Taiwan makes nearly all its chips, memory makers supply the stacked memory that sits beside them, and
        contract manufacturers assemble the boards and servers. What NVIDIA owns is the design, the software and,
        increasingly, the blueprint for an entire data center.
      </p>
      <p>
        Its best-known product is the <strong>GPU</strong>, the graphics processing unit. A CPU has a few dozen large
        cores designed to finish one task quickly; a GPU has thousands of small ones designed to finish a huge number of
        similar tasks at once. That was built for colouring millions of pixels sixty times a second. It turned out to
        suit anything made of the same arithmetic done to lots of data, which describes physics simulations, and above
        all the matrix multiplications at the heart of neural networks.
      </p>
      <p>
        Today the company sells that idea at every size: a GeForce card for a gaming PC, a laptop chip, a{' '}
        <Part to="nvidia-physical-ai" at="robots">
          Jetson board for a robot
        </Part>
        , a <Part to="nvidia-gpus">workstation card</Part>, a desk-sized AI computer, and a{' '}
        <Part to="nvidia-data-center" at="rack">
          rack of 72 GPUs
        </Part>{' '}
        that draws more than 200 kilowatts. NVIDIA now calls these big systems <em>AI factories</em>: the raw material
        is electricity and data, the product is tokens, the pieces of text, image or action that an AI model produces.
      </p>

      <h2 id="stack">The stack, layer by layer</h2>
      <p>
        The easiest way to see NVIDIA whole is as a stack. Chips at the bottom; networking that joins them; complete
        systems; CUDA, the programming platform; libraries for particular kinds of maths; AI software for training and
        serving models; platforms for whole industries; and, at the top, NVIDIA&apos;s own AI models. Rivals compete
        with one or two layers. NVIDIA sells all of them, and designs each layer knowing what the others will do.
      </p>

      <StackDiagram />

      <p>
        Most of the layers are free. CUDA, the libraries, most of the AI software and the models cost nothing to
        download; they exist to make NVIDIA&apos;s hardware the easiest place to run them. The money is in the bottom
        three layers.
      </p>

      <h2 id="why">Three reasons it won</h2>
      <p>
        <strong>It bet on general-purpose GPUs early, and kept betting.</strong> CUDA launched in 2006, when almost
        nobody asked for it. NVIDIA put it in every GeForce, so every student with a gaming PC had a parallel computer
        to learn on, and it spent a decade building libraries for scientists before deep learning made them valuable.
        When researchers needed hardware for neural networks around 2012, the GPUs, the tools and the people who knew
        them were already there.
      </p>
      <p>
        <strong>Software that rivals have to match.</strong> Twenty years of CUDA means thousands of libraries,
        frameworks and research projects written for NVIDIA first. A competitor&apos;s chip can be faster on paper and
        still lose if the software people rely on doesn&apos;t run well on it. AMD, Google, Amazon and others are
        closing that gap, and <Part to="nvidia-software">part 4</Part> compares where they stand.
      </p>
      <p>
        <strong>It sells systems, not just chips.</strong> Training a large model takes thousands of GPUs working as
        one, so the speed of the connections between them matters as much as the GPUs themselves. NVIDIA built NVLink
        for links inside a server, bought Mellanox for the network between servers, and now designs the whole rack: the
        GPUs, CPUs, switches, cables and cooling of a{' '}
        <Part to="nvidia-data-center" at="rack">
          Vera Rubin NVL72
        </Part>
        . Customers buy a working AI factory rather than parts.
      </p>

      <h2 id="history">Thirty-three years in fourteen moments</h2>
      <Timeline items={HISTORY} label="NVIDIA’s history" />
      <Deeper
        links={[
          ['https://www.nvidia.com/en-us/about-nvidia/corporate-timeline/', 'NVIDIA’s corporate timeline', 'official'],
          [
            'https://en.wikipedia.org/wiki/Nvidia',
            'Nvidia on Wikipedia',
            'well sourced on the early years and the acquisitions'
          ],
          [
            'https://www.acquired.fm/episodes/nvidia-the-machine-learning-company-2006-2022',
            'Acquired: NVIDIA, parts I to III',
            'long podcast history of the company'
          ]
        ]}
      />

      <h2 id="money">Where the money comes from</h2>
      <p>
        NVIDIA&apos;s fiscal year ends in late January, so its fiscal 2026 is roughly calendar 2025. For most of its
        history it was a gaming company: in fiscal 2016 data centers brought in $339 million, about 7% of revenue. By
        fiscal 2026 they brought in $193.7 billion, about 90%. Toggle to <em>Share</em> to watch the balance flip.
      </p>

      <RevenueChart />

      <p>
        Two things stand out. The jump starts in fiscal 2024, the year after ChatGPT, when data center revenue more than
        tripled. And the rest of the business didn&apos;t shrink: gaming had a record year in fiscal 2026 at $16.0
        billion. It just became small next to data centers. Since the start of fiscal 2027 NVIDIA reports only two
        segments, <strong>Data Center</strong> and <strong>Edge Computing</strong>, which gathers gaming, workstations,
        cars, robotics and PCs. In the quarter to October 2026 they brought in $107.6 billion and $8.2 billion.
      </p>
      <p>
        The stock market followed. NVIDIA passed $1 trillion in market value in May 2023, $2 trillion in February 2024,
        $3 trillion in June 2024, $4 trillion in July 2025 and $5 trillion in October 2025, the first company to reach
        the last two. In May 2026 it became the first to pass $5.5 trillion.
      </p>
      <Note label="Reading the numbers">
        Revenue figures here are NVIDIA&apos;s own, from its 10-K filings and quarterly press releases. Market values
        move every day; the milestone dates are when each threshold was first crossed. Nothing here is investment
        advice.
      </Note>
      <Deeper
        links={[
          [
            'https://investor.nvidia.com/financial-info/financial-reports/',
            'NVIDIA financial reports',
            '10-Ks and 10-Qs'
          ],
          [
            'https://nvidianews.nvidia.com/news/nvidia-announces-financial-results-for-third-quarter-fiscal-2027',
            'Results for the third quarter of fiscal 2027',
            'Nov 17, 2026'
          ],
          ['/blog/nvidia-news#results', 'Part 8: the 2026 results quarter by quarter']
        ]}
      />

      <h2 id="supply">Who actually builds the chips</h2>
      <p>
        Because NVIDIA is <em>fabless</em>, its products depend on a chain of other companies, and the tightest link in
        that chain often decides how much it can sell:
      </p>
      <ul>
        <li>
          <strong>TSMC</strong> manufactures the GPU and CPU dies, and packages them with their memory using a process
          called CoWoS, which places chips side by side on a slab of silicon. Packaging capacity limited how many H100s
          and Blackwells could ship.
        </li>
        <li>
          <strong>SK hynix, Samsung and Micron</strong> make the high-bandwidth memory (HBM): stacks of DRAM dies that
          sit next to the GPU. A Rubin GPU carries 288 GB of HBM4. The scramble for memory also pushed up the price of
          ordinary DRAM and graphics memory in 2026, which reached gaming cards too.
        </li>
        <li>
          <strong>Foxconn, Quanta, Wistron and other manufacturers</strong> build the servers and racks;{' '}
          <strong>Dell, HPE, Supermicro, Lenovo</strong> and others sell them; and{' '}
          <strong>ASUS, MSI, Gigabyte, Zotac, PNY</strong> and others build most GeForce cards around NVIDIA&apos;s
          chips.
        </li>
        <li>
          <strong>Cloud providers</strong> (AWS, Microsoft Azure, Google Cloud, Oracle) and newer GPU clouds such as
          CoreWeave and Nebius are its largest customers, and several of them design their own AI chips as well.
        </li>
      </ul>

      <h2 id="words">Words this series uses</h2>
      <dl className="nv-terms">
        <div>
          <dt>GPU</dt>
          <dd>A processor with thousands of simple cores that run the same instructions on different data.</dd>
        </div>
        <div>
          <dt>SM</dt>
          <dd>
            Streaming multiprocessor, the GPU&apos;s building block. An RTX 5090 has 170; each holds 128 CUDA cores,
            four Tensor Cores and an RT core.
          </dd>
        </div>
        <div>
          <dt>Tensor Core</dt>
          <dd>A unit that multiplies small matrices in one step. Nearly all of an AI GPU&apos;s headline speed.</dd>
        </div>
        <div>
          <dt>FLOPS</dt>
          <dd>
            Floating-point operations per second. A teraflop is 10¹², a petaflop 10¹⁵, an exaflop 10¹⁸. Always ask at
            which precision.
          </dd>
        </div>
        <div>
          <dt>FP32, FP16, FP8, FP4</dt>
          <dd>
            Number formats of 32, 16, 8 and 4 bits. Fewer bits are less precise but faster and smaller; AI has moved
            steadily down the list.
          </dd>
        </div>
        <div>
          <dt>Dense and sparse</dt>
          <dd>
            Sparse figures assume half the weights are zero and skipped, which doubles the number. This series uses
            dense figures unless it says otherwise.
          </dd>
        </div>
        <div>
          <dt>HBM</dt>
          <dd>High-bandwidth memory: DRAM stacked in towers right beside the GPU, for terabytes per second.</dd>
        </div>
        <div>
          <dt>NVLink</dt>
          <dd>NVIDIA&apos;s own GPU-to-GPU connection, many times faster than PCIe.</dd>
        </div>
        <div>
          <dt>Training and inference</dt>
          <dd>Training teaches a model from data. Inference is using the trained model: every chatbot reply.</dd>
        </div>
        <div>
          <dt>Token</dt>
          <dd>A piece of a word, or of an image or action, that a model reads or writes. AI work is priced in them.</dd>
        </div>
      </dl>

      <h2 id="parts">The eight parts</h2>
      <PartCards />

      <NvNext to="nvidia-gpus" />
    </>
  );
}
