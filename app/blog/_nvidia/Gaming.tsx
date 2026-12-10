import Link from 'next/link';
import { Stats, Toc } from '../_study-talk/ui';
import { DlssPixels } from './DlssPixels';
import { SpecTable, Timeline, type Moment } from './figures';
import { HBars, type BarRow } from './HBars';
import { Deeper, NvNext, NvSeriesNav, Part } from './series';

// Part 7 of the NVIDIA series: GeForce. RT and Tensor cores, every version of DLSS (with a demo of how few pixels
// are rendered), how it compares with AMD's and Intel's upscalers, latency, GeForce NOW, what to buy in 2026,
// laptops and RTX Spark, and gaming's share of NVIDIA's revenue.

const DLSS: Moment[] = [
  {
    when: 'Feb 2019',
    title: 'DLSS 1.0',
    body: 'Renders at a lower resolution and has a neural network, trained separately for each game, upscale the result. Often blurry, and in few games.'
  },
  {
    when: 'Mar 2020',
    title: 'DLSS 2.0',
    body: 'One network for every game, fed with motion vectors and earlier frames. The version that made DLSS worth turning on.'
  },
  {
    when: 'Sep 2022',
    title: 'DLSS 3: frame generation',
    body: 'Announced with the RTX 40 series: an AI-generated frame between every two rendered ones.'
  },
  {
    when: 'Aug 2023',
    title: 'DLSS 3.5: Ray Reconstruction',
    body: 'An AI model replaces the hand-tuned filters that clean up noisy ray-traced lighting.'
  },
  {
    when: 'Jan 2025',
    title: 'DLSS 4: multi frame generation',
    body: 'Up to three generated frames per rendered one (4×) on the RTX 50 series, and transformer models instead of convolutional networks for upscaling, on every RTX card.'
  },
  {
    when: 'Jan 2026',
    title: 'DLSS 4.5',
    body: 'A second-generation transformer for upscaling, for every RTX card; 6× and “dynamic” frame generation for the RTX 50 series, released that spring.'
  },
  {
    when: 'Sep 2026',
    title: 'DLSS 5: neural rendering',
    body: 'An AI model that relights each frame with photoreal lighting and materials. First in NBA 2K27, then Hogwarts Legacy.'
  }
];

// NVIDIA's 10-K figures, $ millions: [fiscal year, total revenue, gaming revenue, what happened]
const GAMING: [number, number, number, string][] = [
  [2016, 5010, 2818, 'Maxwell: the GTX 900 series.'],
  [2017, 6910, 4060, 'Pascal: the GTX 10 series.'],
  [2018, 9714, 5513, 'Pascal sells on, helped by crypto mining.'],
  [2019, 11716, 6246, 'Turing: the first RTX cards, then a crypto hangover.'],
  [2020, 10918, 5518, 'A slower year after the crypto boom.'],
  [2021, 16675, 7759, 'Ampere: the RTX 30 series, and pandemic demand.'],
  [2022, 26914, 12462, 'Pandemic demand and crypto mining at their peak.'],
  [2023, 26974, 9067, 'Down 27% as both ended.'],
  [2024, 60922, 10447, 'The RTX 40 series fills out.'],
  [2025, 130497, 11350, 'Up 9%, while data centers more than double.'],
  [2026, 215900, 16000, 'A record, up 41%, with the RTX 50 series.']
];

const GAMING_ROWS: BarRow[] = GAMING.map(([fy, total, g, what]) => ({
  name: `FY${fy}`,
  group: 'gaming',
  values: { rev: g / 1000, share: (g / total) * 100 },
  detail: `${what} Gaming $${(g / 1000).toFixed(1)}B of $${(total / 1000).toFixed(1)}B in all.`
}));

export function NvidiaGaming() {
  return (
    <>
      <NvSeriesNav current="nvidia-gaming" />
      <p className="lede">
        GeForce is where NVIDIA started and the name most people know. In 2018 it bet that games would be drawn with ray
        tracing and AI, and added hardware for both. Today most of the pixels on an RTX gamer&apos;s screen can be
        produced by AI rather than rendered, and the newest version of DLSS changes how they look, not just how many
        there are.
      </p>
      <p>
        This part covers the hardware, every version of DLSS with a demo of the arithmetic behind it, how it compares
        with AMD&apos;s and Intel&apos;s answers, latency and cloud gaming, and what buying a GeForce card in 2026 was
        actually like.
      </p>

      <Stats
        items={[
          ['2018', 'the first RTX cards, with RT and Tensor cores'],
          ['750+', 'games with DLSS by March 2026'],
          ['1 in 24', 'pixels rendered the usual way with DLSS Performance and 6× frame generation'],
          ['$16.0B', 'gaming revenue in fiscal 2026: a record, and 7% of NVIDIA’s total'],
          ['$1,999', 'the RTX 5090’s launch price; in mid-2026 it sold for more than twice that']
        ]}
      />

      <Toc
        items={[
          ['rtx', 'What RTX means'],
          ['rt-cores', 'Four generations of RT cores'],
          ['dlss', 'DLSS, version by version'],
          ['pixels', 'How much of a frame is rendered?'],
          ['dlss5', 'DLSS 5 and neural rendering'],
          ['rivals', 'DLSS against FSR, XeSS and PSSR'],
          ['latency', 'Reflex, G-SYNC and latency'],
          ['cloud', 'GeForce NOW'],
          ['buy', 'Buying a GeForce card in 2026'],
          ['laptops', 'Laptops, RTX Spark and consoles'],
          ['money', 'How much gaming matters now']
        ]}
      />

      <h2 id="rtx">What RTX means</h2>
      <p>
        In 2018 the GeForce RTX 20 series added two new kinds of core to the GPU. <strong>RT cores</strong> speed up ray
        tracing: following rays of light through a scene to find what each one hits, which gives true reflections,
        shadows and lighting but is far too slow for games on ordinary shader cores. <strong>Tensor cores</strong>,
        built for AI in data centers, run the neural networks behind DLSS. The two go together: ray tracing makes each
        pixel expensive, and DLSS lets the GPU render fewer of them.
      </p>
      <p>
        Tracing every path light can take, called <em>path tracing</em>, used to take minutes or hours per frame in
        film. Games such as Cyberpunk 2077 (in its Overdrive mode), Alan Wake 2 and Indiana Jones and the Great Circle
        now do it in real time on RTX cards, with a lot of help from DLSS. If you want to see what a ray tracer actually
        does, my <Link href="/blog/ray-tracing">post on ray tracing</Link> builds one in C++, with figures you can drag.
      </p>

      <h2 id="rt-cores">Four generations of RT cores</h2>
      <SpecTable
        wide
        head={['RT cores', 'Architecture', 'What they added', 'In the top GeForce card']}
        rows={[
          [
            '1st generation',
            'Turing, 2018',
            'Hardware for the two slowest steps of ray tracing: walking the tree of boxes around the scene’s triangles (the BVH), and testing rays against triangles',
            '68 in the RTX 2080 Ti'
          ],
          [
            '2nd generation',
            'Ampere, 2020',
            'Twice the ray-triangle test rate, and hardware for motion blur',
            '82 in the RTX 3090'
          ],
          [
            '3rd generation',
            'Ada Lovelace, 2022',
            'Opacity micromaps (fast foliage and fences), displaced micro-meshes, and shader execution reordering in the SM',
            '128 in the RTX 4090'
          ],
          [
            '4th generation',
            'Blackwell, 2025',
            'Triangle cluster intersection for “Mega Geometry” (scenes with enormous detail), and swept spheres for hair',
            '170 in the RTX 5090'
          ]
        ]}
        caption="One RT core per SM, so the count tracks the size of the chip. Each generation’s Tensor cores also grew: FP8 arrived with Ada, FP4 with Blackwell."
      />

      <h2 id="dlss">DLSS, version by version</h2>
      <p>
        DLSS (Deep Learning Super Sampling) does two separate jobs. <strong>Super resolution</strong> renders each frame
        at a lower resolution and has a neural network, fed with the frame&apos;s motion vectors and earlier frames,
        rebuild it at full resolution. <strong>Frame generation</strong> renders two frames and has a network create the
        ones in between. The upscaling modes set the internal resolution: Quality renders at two-thirds of the width and
        height, Performance at half, so only a quarter of the pixels.
      </p>
      <Timeline items={DLSS} label="DLSS versions" />

      <h2 id="pixels">How much of a frame is rendered?</h2>
      <p>
        Put the two together and the share of pixels the GPU renders the traditional way shrinks fast. NVIDIA&apos;s own
        line for DLSS 4 was that with Performance mode and 4× frame generation, 15 of every 16 pixels are generated by
        AI. Try the combinations:
      </p>
      <DlssPixels />

      <h2 id="dlss5">DLSS 5 and neural rendering</h2>
      <p>
        DLSS 5, announced at GTC in March 2026, does something different. Instead of producing more pixels, it changes
        how they look: NVIDIA calls it a &ldquo;real-time neural rendering model&rdquo; that takes each frame&apos;s
        colours and motion vectors and adds photoreal lighting and materials. Developers control its strength, colour
        grading and where it applies. Jensen Huang called it &ldquo;the GPT moment for graphics&rdquo;.
      </p>
      <p>
        It launched in NBA 2K27 on September 3, 2026, then in Hogwarts Legacy, on RTX 50 GPUs and GeForce NOW, with
        support for the RTX 40 series promised. Reaction was split: some players liked the lighting, others felt it
        changed how the games were meant to look, and early tests found it expensive. NVIDIA has since released a faster
        version of the model.
      </p>

      <h2 id="rivals">DLSS against FSR, XeSS and PSSR</h2>
      <SpecTable
        wide
        head={['Technology', 'Company', 'Upscaling', 'Frame generation', 'Runs on']}
        rows={[
          [
            'DLSS 4.5',
            'NVIDIA',
            'AI: a transformer model on the Tensor cores',
            'Up to 6× on the RTX 50 series; 2× on the RTX 40',
            'GeForce RTX only'
          ],
          [
            'FSR “Redstone”',
            'AMD',
            'AI on the Radeon RX 9000 series (and RX 7000 for upscaling); a non-AI version for older GPUs',
            '2×, AI-based on the RX 9000 series',
            'The non-AI versions run on most GPUs'
          ],
          [
            'XeSS 3',
            'Intel',
            'AI on Arc’s XMX units, with a slower path for other GPUs',
            'Up to 4× on Arc GPUs, since January 2026',
            'Upscaling runs on most GPUs'
          ],
          ['PSSR', 'Sony', 'AI', 'None', 'PlayStation 5 Pro']
        ]}
        caption="As of early 2026. DLSS came first (AI upscaling in 2019, against 2025 for AMD's) and does the most, but it runs only on NVIDIA cards."
      />

      <h2 id="latency">Reflex, G-SYNC and latency</h2>
      <p>
        Frame rate isn&apos;t all that matters. In a fast game, so does <strong>latency</strong>, the time from a click
        to its result on screen. <strong>Reflex</strong> (2020) cuts it by stopping the CPU from queuing frames ahead of
        the GPU, and Reflex 2, announced in 2025, adds Frame Warp, which shifts the finished frame to match the newest
        mouse movement just before it&apos;s shown. Frame generation adds latency, because a generated frame can only be
        made once the next real one exists, which is why DLSS frame generation always turns Reflex on.
      </p>
      <p>
        <strong>G-SYNC</strong> (2013) deals with stutter and tearing: the monitor refreshes when the GPU delivers a
        frame instead of on a fixed clock. G-SYNC Compatible extended that to ordinary adaptive-sync monitors in 2019,
        and G-SYNC Pulsar, whose monitors NVIDIA featured at CES 2026, also pulses the backlight in step with each frame
        for sharper motion.
      </p>

      <h2 id="cloud">GeForce NOW</h2>
      <p>
        <strong>GeForce NOW</strong> streams games you already own, from stores such as Steam, running on NVIDIA&apos;s
        servers, to almost any screen. It left beta in February 2020. Its top tier, Ultimate, at $19.99 a month, moved
        to RTX 5080-class Blackwell servers from September 2025, streaming at up to 5K and 120 frames a second or 360 at
        1080p, and it was one of the first places DLSS 5 ran.
      </p>

      <h2 id="buy">Buying a GeForce card in 2026</h2>
      <p>The RTX 50 series, launched through 2025, was still the whole desktop range at the end of 2026:</p>
      <SpecTable
        wide
        head={['Card', 'Launched', 'Launch price', 'Memory', 'Bandwidth', 'FP32', 'Power']}
        rows={[
          ['RTX 5090', 'Jan 2025', '$1,999', '32 GB GDDR7', '1,792 GB/s', '104.8 TFLOPS', '575 W'],
          ['RTX 5080', 'Jan 2025', '$999', '16 GB GDDR7', '960 GB/s', '56.3 TFLOPS', '360 W'],
          ['RTX 5070 Ti', 'Feb 2025', '$749', '16 GB GDDR7', '896 GB/s', '43.9 TFLOPS', '300 W'],
          ['RTX 5070', 'Mar 2025', '$549', '12 GB GDDR7', '672 GB/s', '30.7 TFLOPS', '250 W'],
          [
            'RTX 5060 Ti',
            'Apr 2025',
            '$379 (8 GB), $429 (16 GB)',
            '8 or 16 GB GDDR7',
            '448 GB/s',
            '23.7 TFLOPS',
            '180 W'
          ],
          ['RTX 5060', 'May 2025', '$299', '8 GB GDDR7', '448 GB/s', '19.2 TFLOPS', '145 W'],
          ['RTX 5050', 'Jul 2025', '$249', '8 GB GDDR6', '320 GB/s', '13.2 TFLOPS', '130 W']
        ]}
        caption={
          <>
            US launch prices.{' '}
            <Link href="/blog/nvidia-gpus#compare=geforce-rtx-5090,geforce-rtx-5080,geforce-rtx-5070-ti,geforce-rtx-5070">
              Compare the top four in part 2
            </Link>
            , or set them against older cards.
          </>
        }
      />
      <p>
        2026 was a hard year to buy one. AI servers soaked up the world&apos;s memory chips, so the GDDR7 on graphics
        cards became scarce and expensive, and prices rose instead of falling. By the middle of the year an RTX 5090
        typically sold for more than twice its launch price, and an RTX 5070, launched at $549, for around $900 by
        September (Newegg medians, compiled by Tom&apos;s Hardware). NVIDIA announced no new desktop GeForce cards all
        year. An RTX 50 Super refresh was reported to be ready but on hold because 3 GB GDDR7 chips had become so
        expensive; NVIDIA hasn&apos;t confirmed it.
      </p>

      <h2 id="laptops">Laptops, RTX Spark and consoles</h2>
      <p>
        Laptop GPUs share names with desktop cards, but not their performance. The RTX 5090 Laptop GPU uses the chip of
        the desktop RTX 5080 (GB203), with 24 GB of memory and a power limit of 95 to 150 W against the desktop RTX
        5090&apos;s 575 W, so it has well under half the desktop card&apos;s FP32 throughput (45 against 105 TFLOPS).
        The same laptop GPU can also be set anywhere in its power range, so check the laptop&apos;s figure before
        buying.
      </p>
      <p>
        <strong>RTX Spark</strong>, announced at Computex in June 2026 and shipping since the fall, is a new kind of
        laptop chip: a 20-core Grace CPU and a Blackwell GPU with 6,144 CUDA cores in one package, sharing up to 128 GB
        of memory. It is the design of the DGX Spark desktop shrunk into laptops as slim as 14 mm, from ASUS, Dell, HP,
        Lenovo, Microsoft Surface and MSI. It&apos;s pitched at AI and creative work as much as games, and because the
        CPU is Arm-based, the laptops run Windows on Arm.
      </p>
      <p>
        NVIDIA also supplies consoles: the graphics in the original Xbox (2001) and the PlayStation 3 (2006), and the
        chips in both Nintendo Switches. The Switch 2 (June 2025) uses a custom chip with an Ampere GPU, and its games
        can use DLSS.{' '}
        <Link href="/blog/nvidia-gpus#compare=nintendo-switch-gpu,nintendo-switch-2-gpu">Compare the two Switches</Link>
        .
      </p>

      <h2 id="money">How much gaming matters now</h2>
      <HBars
        title="Gaming revenue by fiscal year"
        sub="NVIDIA’s fiscal year ends in late January, so FY2026 is roughly calendar 2025 · hover a bar"
        groups={[{ key: 'gaming', label: 'Gaming', color: '#338ced' }]}
        measures={[
          { key: 'rev', label: 'Revenue', fmt: 'usdb', note: 'Gaming revenue, in billions of dollars.' },
          {
            key: 'share',
            label: 'Share of NVIDIA',
            fmt: 'pct',
            note: 'Gaming as a share of all of NVIDIA’s revenue.'
          }
        ]}
        rows={GAMING_ROWS}
        sort={false}
        foot="From NVIDIA’s annual reports. From fiscal 2027 NVIDIA no longer reports gaming on its own."
      />
      <p>
        Gaming made NVIDIA, and it still grows: fiscal 2026 brought a record $16.0 billion, up 41%. But data centers
        grew so much faster that gaming fell from more than half of NVIDIA&apos;s revenue to 7%. Since fiscal 2027
        NVIDIA has reported GeForce inside Edge Computing, alongside workstations, cars and robots (
        <Part to="nvidia-news" at="results">
          part 8 has the numbers
        </Part>
        ).
      </p>

      <Deeper
        links={[
          ['/blog/ray-tracing', 'How ray tracing works', 'my C++ ray tracer, with figures you can drag'],
          ['https://www.nvidia.com/en-us/geforce/news/', 'GeForce news', 'every DLSS, driver and game announcement'],
          ['https://www.nvidia.com/en-us/geforce/news/dlss-5-3d-guided-neural-rendering/', 'DLSS 5', 'NVIDIA'],
          ['https://developer.nvidia.com/rtx/dlss', 'DLSS for developers', 'NVIDIA'],
          ['https://gpuopen.com/learn/amd-fsr-redstone-developers-neural-rendering/', 'FSR Redstone', 'AMD GPUOpen'],
          [
            'https://www.tomshardware.com/pc-components/gpus/gpu-prices-for-current-gen-nvidia-and-amd-price-increases-why-have-the-prices-not-dropped-and-can-you-still-buy-a-cheap-gpu',
            'GPU prices in 2026',
            'Tom’s Hardware'
          ]
        ]}
      />

      <NvNext to="nvidia-news" />
    </>
  );
}
