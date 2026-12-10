import { Note, Stats, Toc } from '../_study-talk/ui';
import { ArchCards } from './ArchCards';
import { SpecTable } from './figures';
import { GpuCompare } from './GpuCompare';
import { GpuLab } from './GpuLab';
import { Deeper, NvNext, NvSeriesNav, Part } from './series';

// Part 2 of the NVIDIA series: every GPU NVIDIA has released, in an atlas, an explorer and a comparison. The data
// is public/blog/nvidia/gpus.json (see ./gpus.ts for where it comes from).

export function NvidiaGpus() {
  return (
    <>
      <NvSeriesNav current="nvidia-gpus" />
      <p className="lede">
        Since 1995 NVIDIA has released more than a thousand GPUs: graphics cards for desktops, chips for laptops,
        workstation cards, data center accelerators, the brains of game consoles, robots and cars. This part puts all of
        them in one place, so you can see the whole history at once, then pick out any one and see how it compares.
      </p>
      <p>
        The atlas below holds 1,070 GPUs. The consumer, laptop, workstation and console chips come from Wikipedia&apos;s
        list of NVIDIA GPUs, which collects the specifications of every model and variant; I parsed its tables and
        cleaned them up. The data center accelerators and the Tegra, Jetson and DRIVE chips I added by hand from
        NVIDIA&apos;s datasheets, because those tables are patchier. Before the atlas, a short guide to what the numbers
        on a spec sheet mean and how NVIDIA names its chips.
      </p>

      <Stats
        items={[
          ['1,070', 'GPUs, from the 1995 NV1 to the 2026 Rubin'],
          ['19', 'architectures, from NV1 to the coming Feynman'],
          ['336,000×', 'the transistors of NV1, in one Rubin GPU'],
          ['575 W', 'for the RTX 5090, the most power-hungry GeForce yet'],
          ['288 GB', 'of memory on a Rubin GPU; the RIVA 128 had 4 MB']
        ]}
      />

      <Toc
        items={[
          ['specs', 'How to read a spec sheet'],
          ['lines', 'The product lines'],
          ['names', 'Decoding the names'],
          ['archs', 'Nineteen architectures'],
          ['lab', 'The atlas and explorer'],
          ['trends', 'What the atlas shows'],
          ['compare-sec', 'Compare any GPUs'],
          ['firsts', 'Firsts, flops and oddities'],
          ['more', 'Where the data comes from']
        ]}
      />

      <h2 id="specs">How to read a spec sheet</h2>
      <p>
        A GPU&apos;s spec sheet is a list of capacities: how many operations it can do per second, how much memory it
        has and how fast it can reach it, how much power it draws. They are all <em>peaks</em>, what the chip could do
        if every unit were busy every cycle, which real programs never manage. Still, they&apos;re the best common
        ground there is. These are the ones the atlas uses:
      </p>
      <SpecTable
        head={['Figure', 'What it means', 'Watch out for']}
        rows={[
          [
            'Shader (CUDA) cores',
            'The simple arithmetic units that run your shaders or CUDA threads, grouped into streaming multiprocessors (SMs).',
            'What counts as a core changed between architectures. Ampere doubled the count per SM without doubling speed. Compare within a generation.'
          ],
          [
            'FP32 compute',
            'Cores × 2 operations (a fused multiply-add) × boost clock. The classic measure of shader speed.',
            'Assumes perfect use of every unit at the highest clock.'
          ],
          [
            'Tensor, FP8, FP4',
            'Matrix throughput of the Tensor Cores, which is where AI work runs. Each halving of precision roughly doubles it.',
            'Marketing often quotes the sparse figure, double the dense one, and the lowest precision available.'
          ],
          [
            'Memory and bandwidth',
            'How much the GPU can hold, and how many bytes per second it can read. Bandwidth = bus width × data rate.',
            'Many programs are limited by bandwidth, not compute: the GPU waits for data.'
          ],
          [
            'Transistors and die size',
            'How big and complex the chip is. A die can’t be much larger than about 800 mm², the limit of the lithography machines.',
            'Blackwell and Rubin join two dies; their counts cover both.'
          ],
          [
            'Power (TDP)',
            'How much power the board is designed to draw, which decides the cooling it needs.',
            'Laptop GPUs run across a range set by the laptop maker, so the same name can mean very different speeds.'
          ]
        ]}
      />
      <p>
        One rule of thumb is worth keeping. Work that does lots of arithmetic on each byte it reads, like multiplying
        big matrices, is limited by compute. Work that touches each byte once or twice, like most image filters and the
        generation step of a language model, is limited by bandwidth. My{' '}
        <a href="/blog/cuda#fusion">CUDA post measures that difference</a> on a real GPU.
      </p>

      <h2 id="lines">The product lines</h2>
      <p>NVIDIA&apos;s GPUs fall into a handful of families, and the atlas colours them by family:</p>
      <ul>
        <li>
          <strong>GeForce</strong> is the consumer line, for gaming and creative work, since the GeForce 256 in 1999.
          Before it came the RIVA cards. Laptop chips carried an &ldquo;M&rdquo; or &ldquo;Go&rdquo; in their names
          until 2016. Since the GTX 10 series they share the desktop names (today with &ldquo;Laptop GPU&rdquo; after
          them), though a laptop chip is usually smaller and slower than the desktop card of the same name.
        </li>
        <li>
          <strong>Workstation cards</strong> were called Quadro from 1999 to 2020, then the RTX A series, the RTX Ada
          generation and, since 2025, RTX PRO. They use the same chips as GeForce, with more memory, certified drivers
          for design and engineering software, and often lower clocks for reliability.
        </li>
        <li>
          <strong>Data center</strong> GPUs were called Tesla from 2007 until 2020, when NVIDIA retired the name. Today
          they go by the chip: A100, H100, B200, Rubin. The biggest ones use their own chips, not shared with GeForce,
          with HBM memory and fast FP64 for science.
        </li>
        <li>
          <strong>Tegra, Jetson and DRIVE</strong> are systems-on-chip: a CPU and GPU on one die, for tablets, then
          robots and cars. The Grace Blackwell chips in DGX Spark and the RTX Spark laptops continue the idea.
        </li>
        <li>
          <strong>Game consoles.</strong> NVIDIA designed the graphics of the original Xbox (2001) and the PlayStation 3
          (2006), and the chips in both Nintendo Switches (2017 and 2025).
        </li>
      </ul>
      <p>
        The atlas also has the graphics built into NVIDIA&apos;s nForce motherboard chipsets of the 2000s, back when it
        made chipsets for AMD and Intel PCs.
      </p>

      <h2 id="names">Decoding the names</h2>
      <p>
        Take the <strong>GeForce RTX 5090</strong>. <em>RTX</em> means it has ray tracing hardware (since 2018; cards
        without it were GTX). The first digits, <em>50</em>, are the generation, and the last two are the tier, from 50
        for entry level to 90 for the flagship. <em>Ti</em> and <em>Super</em> mark faster versions released later, and
        a <em>D</em> at the end marks a version cut down to meet US export rules for China.
      </p>
      <p>
        The chip inside has a name of its own: <strong>GB202-300-A1</strong>. The letters name the architecture: GB is
        Blackwell, AD Ada, GA Ampere, TU Turing, GP Pascal. The number is the size: 100 is the big data center die where
        one exists, 102 is the biggest consumer die, and higher numbers are smaller. The suffix says how much of the die
        is switched on and which revision of the silicon it is. Most GPUs ship with some units disabled, so that dies
        with a manufacturing defect can still be sold.
      </p>
      <SpecTable
        head={['Name', 'Chip', 'Same chip, other names']}
        rows={[
          ['GeForce RTX 5090', 'GB202', 'RTX PRO 6000 Blackwell (more of it switched on, three times the memory)'],
          ['GeForce RTX 4090', 'AD102', 'RTX 6000 Ada, L40S data center card'],
          ['GeForce RTX 3090', 'GA102', 'RTX A6000, A40, A10'],
          ['GeForce GTX 1080 Ti', 'GP102', 'Titan Xp, Quadro P6000, Tesla P40']
        ]}
        caption="One die, many products: the same chip becomes gaming, workstation and data center cards. The explorer’s detail card lists every GPU built on the same die."
      />

      <h2 id="archs">Nineteen architectures</h2>
      <p>
        Each generation of NVIDIA chips shares an architecture, the design of its SMs, caches and memory system. Since
        Fahrenheit in 1997 they&apos;ve been named after scientists. Scroll the strip to see what each one brought, and
        press <em>Show its GPUs</em> to filter the atlas to that generation.
      </p>
      <ArchCards />

      <h2 id="lab">The atlas and explorer</h2>
      <p>
        Every dot is a GPU, placed by launch date and by the figure you choose (on a log scale, so each gridline is ten
        times the one below). Colours are the product lines; hollow dots are laptop and mobile chips. Hover over a dot
        to see what it is and click to open it in the explorer, where the list can be sorted by any figure and the card
        shows every specification, where the GPU ranks, and which other GPUs use the same chip. The filters at the top
        apply to both. Press <strong>+</strong> beside a GPU to add it to the comparison further down.
      </p>
      <section id="lab-figure" aria-label="GPU atlas and explorer">
        <GpuLab />
      </section>
      <p className="nv-small">
        You can link straight to a GPU: the address bar updates as you pick one, and the card&apos;s{' '}
        <em>Copy a link</em> button copies it.
      </p>

      <h2 id="trends">What the atlas shows</h2>
      <p>
        Switch the atlas between figures and the history of the industry appears. With <strong>Transistors</strong>{' '}
        picked, the count in the year&apos;s largest GPU has doubled about every two years since 1995, the pace Gordon
        Moore predicted in 1975, from a million in NV1 to 92 billion in the RTX 5090 and 336 billion across Rubin&apos;s
        two dies. <strong>FP32 compute</strong> has doubled roughly every two and a half years since unified shaders
        arrived in 2006.
      </p>
      <p>
        <strong>Memory bandwidth</strong> has grown more slowly than compute. From the 8800 GTX to the RTX 5090, FP32
        rose about 200 times and bandwidth about 21 times, so each generation needs more arithmetic per byte to keep its
        cores busy. That is why NVIDIA moved its biggest chips to HBM. <strong>Power</strong> tells the other half of
        the story: growth that once came free with smaller transistors now partly comes from drawing more power. A
        flagship GeForce went from tens of watts in the early 2000s to 575 W for the RTX 5090, and a Rubin GPU can draw
        1,800 W. <strong>FP32 per watt</strong> still climbs steadily, so each watt does more than it used to.
      </p>
      <p>
        Pick <strong>Process</strong> to see the manufacturing node shrink from 500 nm to 4 nm, and{' '}
        <strong>Launch price</strong> to see flagship prices climb from a few hundred dollars to $1,999 for the RTX 5090
        (and up to $2,999 for some Titans). The dashed line is a straight-line fit through each year&apos;s top GPU; the
        readout gives its doubling time.
      </p>

      <h2 id="compare-sec">Compare any GPUs</h2>
      <p>
        The comparison takes up to four GPUs, from the explorer&apos;s <strong>+</strong> buttons, by typing a name, or
        from the presets. Ratios are against the first column, so put the oldest or the one you own first.
      </p>
      <GpuCompare />
      <p>Some comparisons worth trying:</p>
      <ul>
        <li>
          <strong>25 years of flagships.</strong> From the GeForce 256 to the RTX 5090: about 5,400 times the
          transistors and 680 times the memory bandwidth.
        </li>
        <li>
          <strong>Desktop vs laptop.</strong> The RTX 5090 Laptop GPU uses a smaller chip (GB203) than the desktop RTX
          5090 (GB202), with about half the cores and a quarter of the power. Laptop names promise more than desktop
          ones.
        </li>
        <li>
          <strong>Gaming vs workstation.</strong> The RTX PRO 6000 Blackwell uses the same die as the RTX 5090 with more
          of it enabled and 96 GB of memory instead of 32, for about four times the price.
        </li>
        <li>
          <strong>V100 to Rubin.</strong> In nine years the headline AI figure went from 125 TFLOPS of FP16 to 35 PFLOPS
          of dense FP4, partly from more transistors and partly from smaller number formats.
        </li>
      </ul>

      <h2 id="firsts">Firsts, flops and oddities</h2>
      <ul>
        <li>
          <strong>NV1 (1995)</strong> had a sound chip and a port for Sega Saturn controllers on the card, and was built
          around curved surfaces. It sold poorly and nearly ended the company.
        </li>
        <li>
          <strong>GeForce 256 (1999)</strong> was marketed as the first GPU: it did the transform and lighting maths
          that had been the CPU&apos;s job.
        </li>
        <li>
          <strong>GeForce FX 5800 Ultra (2003)</strong> was so loud that it was nicknamed the dustbuster, and NVIDIA
          made a video mocking its own cooler.
        </li>
        <li>
          <strong>GeForce 8800 GTX (2006)</strong> was the first unified-shader GPU and the first to run CUDA. It stayed
          competitive for years.
        </li>
        <li>
          <strong>GTX Titan (2013)</strong> created the $999 prosumer card: the big GK110 data center chip, fast FP64
          included, in a GeForce.
        </li>
        <li>
          <strong>GTX 970 (2014)</strong> was sold as a 4 GB card, but its last 0.5 GB sat behind a slower path, which
          ended in a class-action settlement.
        </li>
        <li>
          <strong>RTX 4080 12 GB (2022)</strong> was &ldquo;unlaunched&rdquo; after criticism that it was a smaller chip
          than the RTX 4080 16 GB. It came back months later as the RTX 4070 Ti.
        </li>
        <li>
          <strong>B200 (2024)</strong> was the first NVIDIA GPU made of two dies, joined by a 10 TB/s link so that
          software sees one GPU.
        </li>
      </ul>

      <h2 id="more">Where the data comes from</h2>
      <p>
        The consumer, workstation and console figures are from Wikipedia&apos;s list as of December 2026, which cites
        NVIDIA&apos;s pages and reviews; some older entries have gaps, and where a table lacked a launch date I used the
        year its chip appeared, marked as approximate. Its 81 names that cover several variants (different memory, a
        different chip, PCI or AGP) are labelled with what tells them apart. Data center, Jetson, Tegra and DRIVE
        figures are from NVIDIA&apos;s datasheets, with tensor, FP8 and FP4 halved to dense where NVIDIA quotes the
        sparse figure.
      </p>
      <Note label="Why some figures are missing">
        Older GPUs have no FP32 figure because their shaders weren&apos;t general-purpose, and NVIDIA doesn&apos;t
        publish data center prices or the core counts of every SoC. A blank is better than a guess.
      </Note>
      <Deeper
        links={[
          [
            'https://en.wikipedia.org/wiki/List_of_Nvidia_graphics_processing_units',
            'List of Nvidia graphics processing units',
            'Wikipedia; the source tables'
          ],
          ['https://www.techpowerup.com/gpu-specs/', 'TechPowerUp GPU database', 'board-level detail for every card'],
          [
            'https://www.nvidia.com/en-us/technologies/',
            'NVIDIA architecture pages',
            'whitepapers for Blackwell, Hopper, Ada and earlier'
          ],
          ['https://chipsandcheese.com/', 'Chips and Cheese', 'microbenchmarks that test what the spec sheets claim']
        ]}
      />
      <p>
        For the systems these chips go into, read <Part to="nvidia-data-center">part 3</Part>; for gaming features such
        as DLSS, <Part to="nvidia-gaming">part 7</Part>.
      </p>

      <NvNext to="nvidia-data-center" />
    </>
  );
}
