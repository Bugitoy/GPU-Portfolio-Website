import { Note, Stats, Toc } from '../_study-talk/ui';
import { SpecTable, Timeline } from './figures';
import { HBars, type BarRow } from './HBars';
import { RackExplorer } from './RackExplorer';
import { Deeper, NvNext, NvSeriesNav, Part } from './series';

// Part 3 of the NVIDIA series: data center GPUs, the NVL72 rack, NVLink and networking, CPUs, systems, inference
// chips, rivals, power and the roadmap. Figures are NVIDIA's (Vera Rubin datasheet, October 2026; product pages)
// unless a row says otherwise; rivals' figures are their own published peaks.

const ACCEL: BarRow[] = [
  {
    name: 'V100 (2017)',
    group: 'nv',
    values: { peak: 0.125, mem: 16, bw: 0.9 },
    tags: { peak: 'FP16' },
    detail: 'The first GPU with Tensor Cores.'
  },
  {
    name: 'A100 (2020)',
    group: 'nv',
    values: { peak: 0.312, mem: 80, bw: 2.04 },
    tags: { peak: 'BF16' },
    detail: 'The 80 GB version. Trained much of the first wave of large language models, including GPT-3-era work.'
  },
  {
    name: 'H100 (2022)',
    group: 'nv',
    values: { peak: 1.98, mem: 80, bw: 3.35 },
    tags: { peak: 'FP8' },
    detail: 'SXM version. The workhorse of 2023 and 2024.'
  },
  {
    name: 'H200 (2024)',
    group: 'nv',
    values: { peak: 1.98, mem: 141, bw: 4.8 },
    tags: { peak: 'FP8' },
    detail: 'The H100 chip with more and faster memory.'
  },
  {
    name: 'B200 (2024)',
    group: 'nv',
    values: { peak: 9, mem: 180, bw: 8 },
    tags: { peak: 'FP4' },
    detail: 'In an 8-GPU HGX board. Two dies as one GPU.'
  },
  {
    name: 'B300 (2025)',
    group: 'nv',
    values: { peak: 15, mem: 288, bw: 8 },
    tags: { peak: 'FP4' },
    detail: 'Blackwell Ultra.'
  },
  {
    name: 'Rubin (2026)',
    group: 'nv',
    values: { peak: 35, mem: 288, bw: 19.2 },
    tags: { peak: 'NVFP4' },
    detail: '50 PF NVFP4 for inference, which NVIDIA quotes with sparsity.'
  },
  {
    name: 'AMD MI455X (2026)',
    group: 'amd',
    values: { peak: 40, mem: 432, bw: 23.3 },
    tags: { peak: 'FP4' },
    detail: 'AMD’s figures. 72 of them make the Helios rack, ramping in the second half of 2026.'
  },
  {
    name: 'Google Ironwood (2025)',
    group: 'google',
    values: { peak: 4.61, mem: 192, bw: 7.37 },
    tags: { peak: 'FP8' },
    detail: 'TPU7x, generally available since November 2025. Up to 9,216 in one pod.'
  },
  {
    name: 'Google TPU 8t (2026)',
    group: 'google',
    values: { peak: 12.6, mem: 216 },
    tags: { peak: 'FP4' },
    detail: 'Announced April 2026, for training.'
  },
  {
    name: 'Google TPU 8i (2026)',
    group: 'google',
    values: { peak: 10.1, mem: 288 },
    tags: { peak: 'FP4' },
    detail: 'Announced April 2026, for inference.'
  },
  {
    name: 'AWS Trainium3 (2025)',
    group: 'aws',
    values: { peak: 2.52, mem: 144, bw: 4.9 },
    tags: { peak: 'FP8' },
    detail: 'Amazon’s own chip, on a 3 nm process; 144 in one UltraServer.'
  }
];

const ROADMAP = [
  { when: '2022', title: 'Hopper (H100)', body: 'FP8 and the Transformer Engine; 8 GPUs per NVLink domain.' },
  {
    when: '2024',
    title: 'Blackwell (B200, GB200 NVL72)',
    body: 'Two dies per GPU, FP4, and 72 GPUs per NVLink domain.'
  },
  {
    when: '2025',
    title: 'Blackwell Ultra (B300, GB300 NVL72)',
    body: '288 GB of HBM3e and 1.5 times the FP4 of Blackwell.'
  },
  {
    when: '2026',
    title: 'Vera Rubin (NVL72)',
    body: 'Rubin GPU, Vera CPU, NVLink 6, ConnectX-9, BlueField-4, Spectrum-6 and the Groq 3 LPU. Shipping since the third quarter.'
  },
  {
    when: '2027',
    title: 'Rubin Ultra, in Kyber racks',
    tag: 'next',
    body: 'Announced in 2025 with four GPU dies per package and a denser, vertical rack called Kyber. NVIDIA’s target is 2027; SemiAnalysis reported in July 2026 that it could slip to 2028, and NVIDIA says its roadmap is on track.'
  },
  {
    when: '2028',
    title: 'Feynman',
    tag: 'next',
    body: 'The next architecture, with a new CPU called Rosa, the LP40 LPU, BlueField-5, ConnectX-10 and Kyber racks joined by copper and co-packaged optics.'
  }
];

export function NvidiaDataCenter() {
  return (
    <>
      <NvSeriesNav current="nvidia-data-center" />
      <p className="lede">
        Data centers bring in 93 cents of every dollar NVIDIA earns. What it sells there is no longer a graphics card
        you slot into a server: it is a rack of 72 GPUs, 36 CPUs and the switches between them, designed to behave as
        one enormous GPU, and increasingly the plan for the whole building around it. NVIDIA calls these buildings AI
        factories.
      </p>
      <p>
        This part follows that system from the chip up: the data center GPUs from Volta to Rubin, the inside of a Vera
        Rubin NVL72 rack, the networks that join racks into clusters, NVIDIA&apos;s CPUs, the products you can actually
        buy, and how AMD, Google and Amazon compare. It ends with the roadmap to 2028.
      </p>

      <Stats
        items={[
          ['72', 'GPUs joined into one NVLink domain'],
          ['216 TB/s', 'of NVLink bandwidth inside a Vera Rubin rack'],
          ['20.7 TB', 'of HBM4 memory per rack'],
          ['227 kW', 'the most one Vera Rubin rack draws'],
          ['1,000+', 'Vera Rubin racks shipped a month (Dec 2026)']
        ]}
      />

      <Toc
        items={[
          ['scale', 'From one GPU to a factory'],
          ['gens', 'Volta to Rubin'],
          ['rack', 'Inside the rack'],
          ['nvlink', 'NVLink, the scale-up network'],
          ['network', 'Networking between racks'],
          ['cpus', 'Grace and Vera'],
          ['systems', 'What you can buy'],
          ['lpu', 'Inference chips: the Groq 3 LPU'],
          ['rivals', 'How the rivals compare'],
          ['power', 'Power is the real limit'],
          ['roadmap', 'The roadmap']
        ]}
      />

      <h2 id="scale">From one GPU to a factory</h2>
      <p>
        Training a frontier model means multiplying matrices on tens of thousands of GPUs for months, with every GPU
        swapping results with the others many times a second. Serving it to millions of people means holding its weights
        and the memory of every conversation (the KV cache) across many GPUs at once. Either way the GPUs spend much of
        their time talking, so the system is built in layers, each with its own kind of connection:
      </p>
      <SpecTable
        head={['Level', 'What it is', 'Joined by']}
        rows={[
          ['GPU', 'One Rubin: two dies, 288 GB of HBM4', 'a die-to-die link inside the package (10 TB/s on Blackwell)'],
          ['Tray', 'Four GPUs and two CPUs on one liquid-cooled board', 'NVLink-C2C between CPU and GPU'],
          ['Rack', '18 trays, 72 GPUs, one NVLink domain', 'NVLink switches: scale-up'],
          ['Cluster', 'Hundreds or thousands of racks', 'InfiniBand or Spectrum-X Ethernet: scale-out'],
          [
            'AI factory',
            'A building or campus drawing hundreds of megawatts to gigawatts',
            'the same networks, plus power and cooling plants'
          ]
        ]}
      />
      <p>
        <strong>Scale-up</strong> means making one computer bigger: inside an NVLink domain every GPU can read every
        other GPU&apos;s memory directly, as if it were its own. <strong>Scale-out</strong> means adding more computers
        joined by a network, which is cheaper per link but slower and needs software to split the work. A bigger
        scale-up domain lets a large model, and its traffic, stay inside the fast part; that is the main thing
        NVIDIA&apos;s racks have that a pile of GPU servers doesn&apos;t.
      </p>

      <h2 id="gens">Volta to Rubin</h2>
      <p>
        Six generations of data center GPU, each about a year or two apart. The headline AI figure rose about 280 times
        from V100 to Rubin. Some of that came from more transistors and some from smaller number formats: Volta
        multiplied in 16-bit floating point, Hopper added 8-bit and Blackwell 4-bit.
      </p>
      <SpecTable
        wide
        head={['GPU', 'Year', 'Transistors', 'Memory', 'Bandwidth', 'Peak AI (dense)', 'NVLink per GPU']}
        rows={[
          ['V100', '2017', '21.1 billion', '16–32 GB HBM2', '0.9 TB/s', '125 TF FP16', '300 GB/s'],
          ['A100', '2020', '54.2 billion', '40–80 GB HBM2/2e', '2.0 TB/s', '312 TF BF16', '600 GB/s'],
          ['H100', '2022', '80 billion', '80 GB HBM3', '3.35 TB/s', '1.98 PF FP8', '900 GB/s'],
          ['H200', '2023', '80 billion', '141 GB HBM3e', '4.8 TB/s', '1.98 PF FP8', '900 GB/s'],
          ['B200', '2024', '208 billion, 2 dies', '180 GB HBM3e', '8 TB/s', '9 PF FP4', '1.8 TB/s'],
          ['B300', '2025', '208 billion, 2 dies', '288 GB HBM3e', '8 TB/s', '15 PF FP4', '1.8 TB/s'],
          ['Rubin', '2026', '336 billion, 2 dies', '288 GB HBM4', '19.2 TB/s', '35 PF NVFP4', '3 TB/s']
        ]}
        caption="Peak figures without sparsity; NVIDIA often quotes twice these, with it. Years are announcements. Every GPU here is in the atlas in part 2, with more detail."
      />
      <p>
        <strong>NVFP4</strong>, Rubin&apos;s headline format, stores each number in four bits (a sign, two exponent bits
        and one mantissa bit), so it can only represent a handful of values. What makes it usable is scaling: every
        block of 16 numbers shares an 8-bit scale factor, so each block can sit at its own range. That lets models be
        trained and served at 4 bits with little loss of accuracy, which halves memory and roughly doubles throughput
        compared with FP8.
      </p>
      <p>
        You can explore all of these in <Part to="nvidia-gpus">the atlas in part 2</Part>: pick Data center in its
        filters, or try the <em>V100 to Rubin</em> preset in the comparison.
      </p>

      <h2 id="rack">Inside the rack</h2>
      <p>
        The GB200 NVL72, shipped from late 2024, set the design that Vera Rubin keeps: 18 compute trays (ten above,
        eight below) around nine NVLink switch trays, all liquid-cooled, with a spine of copper cables at the back. Pick
        a part, and switch between the two generations to see what changed.
      </p>
      <RackExplorer />
      <SpecTable
        head={['Whole rack', 'GB200 NVL72', 'Vera Rubin NVL72', 'Change']}
        rows={[
          ['GPUs, CPUs', '72 Blackwell, 36 Grace', '72 Rubin, 36 Vera', ''],
          ['FP4, dense', '720 PF', '2,520 PF', '3.5×'],
          ['FP4 for inference, with sparsity', '1,440 PF', '3,600 PF', '2.5×'],
          ['FP8, dense', '360 PF', '1,260 PF', '3.5×'],
          ['GPU memory', '13.4 TB HBM3e', '20.7 TB HBM4', '1.5×'],
          ['GPU memory bandwidth', '576 TB/s', '1,400 TB/s', '2.4×'],
          ['NVLink', '130 TB/s', '216 TB/s', '1.7×'],
          ['CPU cores', '2,592', '3,168', '1.2×'],
          ['CPU memory', 'up to 17 TB LPDDR5X', '54 TB LPDDR5X', '3.2×']
        ]}
        caption="NVIDIA’s figures for each rack. NVIDIA says Vera Rubin trains a large mixture-of-experts model with a quarter as many GPUs as GB200, and serves it at a tenth of the cost per million tokens."
      />

      <h2 id="nvlink">NVLink, the scale-up network</h2>
      <p>
        NVLink is NVIDIA&apos;s own link between GPUs. PCIe, the standard way to plug a card into a computer, tops out
        at 128 GB/s in both directions for a PCIe 5.0 ×16 slot; NVLink 5 gives each Blackwell GPU 1.8 TB/s. Since 2018
        NVLink has also had its own switch chips, so that many GPUs can talk at full speed at once instead of being
        wired in a fixed pattern.
      </p>
      <SpecTable
        head={['Generation', 'First GPU', 'Per GPU', 'Largest NVLink domain']}
        rows={[
          ['NVLink 1', 'P100 (2016)', '160 GB/s', '8 GPUs (DGX-1)'],
          ['NVLink 2', 'V100 (2017)', '300 GB/s', '16 GPUs (DGX-2, with the first NVSwitch)'],
          ['NVLink 3', 'A100 (2020)', '600 GB/s', '8 GPUs'],
          ['NVLink 4', 'H100 (2022)', '900 GB/s', '8 GPUs; 256 with external NVLink switches'],
          ['NVLink 5', 'Blackwell (2024)', '1.8 TB/s', '72 GPUs (NVL72)'],
          ['NVLink 6', 'Rubin (2026)', '3 TB/s', '72 GPUs (NVL72)']
        ]}
        caption="Bandwidth in both directions combined, as NVIDIA quotes it. NVIDIA’s January 2026 technical blog gave NVLink 6 as 3.6 TB/s; the shipping datasheet says 3 TB/s per GPU and 216 TB/s per rack."
      />
      <p>
        In 2025 NVIDIA began licensing NVLink to other companies as <strong>NVLink Fusion</strong>, so that custom CPUs
        and accelerators can join an NVLink rack. It is a sign of how central the scale-up network has become: rival
        chips are welcome, as long as they plug into NVIDIA&apos;s fabric.
      </p>

      <h2 id="network">Networking between racks</h2>
      <p>Outside the rack, NVIDIA sells two complete networks, both from its 2020 purchase of Mellanox:</p>
      <ul>
        <li>
          <strong>InfiniBand</strong> (Quantum switches), the network supercomputers have used for decades: low latency,
          lossless, with in-network computing that can add up results inside the switches. It was the default for AI
          training clusters through the H100 era.
        </li>
        <li>
          <strong>Spectrum-X</strong>, Ethernet tuned for AI. Ordinary Ethernet drops and reorders packets under heavy
          load, which stalls training; Spectrum-X switches and SuperNICs add congestion control and adaptive routing to
          avoid that, while fitting the Ethernet tools data centers already use.
        </li>
      </ul>
      <p>
        Each GPU gets its own network card. <strong>ConnectX SuperNICs</strong> (ConnectX-9 runs at 1.6 Tb/s) move data
        between GPUs in different racks without involving the CPU, and <strong>BlueField DPUs</strong> are network cards
        with their own Arm cores that run storage, security and virtualisation, so the host CPU doesn&apos;t. The next
        step is <strong>co-packaged optics</strong>: putting the optical engines inside the switch package rather than
        in pluggable transceivers, which NVIDIA says cuts power and failures. Spectrum-X Photonics switches entered full
        production in 2026.
      </p>

      <h2 id="cpus">Grace and Vera</h2>
      <p>
        NVIDIA has made its own Arm CPUs for data centers since <strong>Grace</strong> (72 Neoverse V2 cores, up to 480
        GB of LPDDR5X memory at 512 GB/s), which shipped in 2023. Its job is to keep the GPUs fed and to give them a
        large pool of slower memory, joined by NVLink-C2C at 900 GB/s, seven times PCIe 5.0. <strong>Vera</strong>,
        announced as a product in its own right at GTC 2026, has 88 custom cores (NVIDIA calls them Olympus) with two
        threads each, up to 1.5 TB of memory at 1.2 TB/s and a 1.8 TB/s link to its GPUs. NVIDIA also sells Vera on its
        own, in racks of 256 CPUs, for the general-purpose work around AI agents.
      </p>

      <h2 id="systems">What you can buy</h2>
      <SpecTable
        head={['Product', 'What it is']}
        rows={[
          [
            'HGX',
            'A board of eight GPUs joined by NVLink, sold to server makers (Dell, HPE, Supermicro, Lenovo and others), who build it into their own servers. HGX Rubin NVL8 has 2 TB of HBM4.'
          ],
          [
            'NVL72 racks',
            'The whole rack (GB200, GB300 and Vera Rubin NVL72), built by manufacturers to NVIDIA’s design and sold by server makers and cloud providers.'
          ],
          [
            'DGX',
            'NVIDIA’s own branded systems and racks, with its software and support. A DGX SuperPOD is a reference design for a whole cluster.'
          ],
          ['MGX', 'A modular reference design that lets server makers mix CPUs, GPUs and DPUs in standard chassis.'],
          [
            'DSX POD',
            'Seven liquid-cooled Vera Rubin racks as one unit, which NVIDIA says can be running in as little as 14 days (Dec 2026).'
          ],
          [
            'DGX Spark',
            'A 1-litre desktop with the GB10 chip: 20 Arm cores, a Blackwell GPU and 128 GB of shared memory, for $3,999. A 64 GB model followed in 2026.'
          ],
          [
            'DGX Station',
            'A desk-side workstation built around a GB300 Grace Blackwell Ultra chip, with 784 GB of memory in one address space.'
          ],
          [
            'Cloud',
            'Most people rent rather than buy: every big cloud offers NVIDIA GPUs, and AWS’s EC2 P7 instances with Vera Rubin became generally available on December 1, 2026.'
          ]
        ]}
      />

      <h2 id="lpu">Inference chips: the Groq 3 LPU</h2>
      <p>
        Generating text happens in two phases. <em>Prefill</em> reads the whole prompt at once and is limited by
        compute. <em>Decode</em> then produces one token at a time, rereading the model&apos;s weights for every token,
        and is limited by memory bandwidth. GPUs are built for the first. Chips that keep the model in on-chip SRAM,
        which is far faster than HBM but holds far less, are built for the second.
      </p>
      <p>
        Groq made such chips, its LPUs. In December 2025 NVIDIA took a non-exclusive licence to Groq&apos;s technology,
        and Groq&apos;s founder Jonathan Ross and president Sunny Madra joined NVIDIA; the reported price was about $20
        billion, which neither company confirmed. At GTC 2026 the <strong>Groq 3 LPU</strong> became one of the seven
        chips of the Vera Rubin platform. A Groq 3 LPX rack holds 256 LPUs with 128 GB of SRAM between them, and NVIDIA
        claims up to 35 times the inference throughput per megawatt when paired with Vera Rubin. LPX racks entered full
        production in December 2026. NVIDIA is also working with Cerebras, whose wafer-sized chips will take decode work
        from GB300 racks, coordinated by NVIDIA&apos;s Dynamo software (see{' '}
        <Part to="nvidia-software" at="inference">
          part 4
        </Part>
        ).
      </p>

      <h2 id="rivals">How the rivals compare</h2>
      <p>
        NVIDIA&apos;s largest customers are also its most serious competitors: Google has built TPUs since 2015, Amazon
        builds Trainium, and AMD sells Instinct GPUs. Here is each one&apos;s published peak per chip. Read the
        precision tags: a 4-bit figure is not comparable with an 8-bit one, and each vendor counts a little differently.
      </p>
      <HBars
        title="Accelerators per chip, as their makers publish them"
        sub="Peak AI throughput is each vendor’s headline figure, at the precision shown · hover a bar"
        groups={[
          { key: 'nv', label: 'NVIDIA', color: '#338ced' },
          { key: 'amd', label: 'AMD', color: '#e76624' },
          { key: 'google', label: 'Google', color: '#00a888' },
          { key: 'aws', label: 'Amazon (AWS)', color: '#d28e05' }
        ]}
        measures={[
          {
            key: 'peak',
            label: 'Peak AI',
            fmt: 'pf',
            note: 'Petaflops at the precision shown, dense where the vendor says so. Halve FP4 to compare with FP8.'
          },
          { key: 'mem', label: 'Memory', fmt: 'gb', note: 'High-bandwidth memory on each chip.' },
          {
            key: 'bw',
            label: 'Bandwidth',
            fmt: 'tbs',
            note: 'Memory bandwidth per chip: how fast weights can be read during decode.'
          }
        ]}
        rows={ACCEL}
      />
      <SpecTable
        head={['System', 'Chips', 'Peak (vendor)', 'Memory']}
        rows={[
          ['NVIDIA Vera Rubin NVL72', '72 Rubin + 36 Vera', '3.6 EF NVFP4 inference', '20.7 TB HBM4'],
          ['AMD Helios', '72 MI455X', '~2.9 EF FP4', '31 TB HBM4'],
          ['Google Ironwood superpod', '9,216 TPUs', '42.5 EF FP8', '1.77 PB HBM'],
          ['AWS Trainium3 UltraServer', '144 Trainium3', '362 PF FP8', '~20.7 TB HBM3e']
        ]}
        caption="Rack- and pod-scale systems. Google’s pod is far larger because its ICI network joins thousands of TPUs directly; NVIDIA’s NVLink domain is smaller but faster per chip."
      />
      <p>
        On paper the rivals have caught up chip for chip. AMD&apos;s MI455X carries more memory than Rubin, and its
        Helios rack is a direct answer to NVL72; OpenAI and Oracle have both signed on for it. Google runs its own
        models on TPUs and rents them out, and its pods join thousands of chips in one network. What NVIDIA keeps is the
        combination: the most mature software (<Part to="nvidia-software">part 4</Part>), a product every cloud offers,
        a yearly cadence, and the supply contracts to ship more than a thousand racks a month.
      </p>

      <h2 id="power">Power is the real limit</h2>
      <p>
        A Vera Rubin rack draws up to 227 kW. A thousand of them need about a quarter of a gigawatt, the output of a
        sizeable power station, and that is the scale AI companies now plan in: the question has become how many
        gigawatts a site can get, not how many GPUs a company can buy. That is why NVIDIA&apos;s pitch has shifted to
        tokens per watt, and why Vera Rubin racks are cooled with water as warm as 45 °C, which needs no chillers, and
        come in three power modes so that a site can trade peak speed for more racks.
      </p>
      <Note label="An AI factory in a box">
        NVIDIA&apos;s DSX blueprints cover the building as well as the computers: power, cooling and the digital twin
        used to design both, made in Omniverse (<Part to="nvidia-physical-ai">part 6</Part>).
      </Note>

      <h2 id="roadmap">The roadmap</h2>
      <p>
        Since 2024 NVIDIA has kept a one-year rhythm: a new architecture every other year, with an &ldquo;Ultra&rdquo;
        version in between, and the same rack design carried across several generations where it can be.
      </p>
      <Timeline items={ROADMAP} label="NVIDIA’s data center roadmap" />
      <Deeper
        links={[
          [
            'https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/',
            'Vera Rubin NVL72',
            'NVIDIA’s product page and datasheet'
          ],
          ['https://www.nvidia.com/en-us/data-center/gb200-nvl72/', 'GB200 NVL72', 'the Blackwell rack'],
          ['https://developer.nvidia.com/blog/', 'NVIDIA Technical Blog', 'deep dives on NVFP4, NVLink and each GPU'],
          [
            'https://semianalysis.com/',
            'SemiAnalysis',
            'independent analysis of supply chains and roadmaps (partly paid)'
          ],
          ['/blog/nvidia-news#events', 'Part 8: the 2026 events where all this was announced']
        ]}
      />

      <NvNext to="nvidia-software" />
    </>
  );
}
