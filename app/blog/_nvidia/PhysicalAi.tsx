import Link from 'next/link';
import { Stats, Toc } from '../_study-talk/ui';
import { SpecTable } from './figures';
import { Deeper, NvNext, NvSeriesNav, Part } from './series';
import { UsdLayers } from './UsdLayers';

// Part 6 of the NVIDIA series: physical AI. OpenUSD (with a composition demo) and how it compares with other 3D
// formats, Omniverse, Cosmos, the robotics stack (Isaac, Newton, GR00T, Jetson Thor) against other simulators,
// self-driving (DRIVE, Hyperion, Alpamayo) and Earth-2.

function ThreeComputers() {
  return (
    <figure className="nv-three bp-wide">
      <ol>
        <li>
          <small>1 · Train</small>
          <b>DGX and HGX in a data center</b>
          <span>Train the model that will control the robot or car, on real and synthetic data.</span>
        </li>
        <li>
          <small>2 · Simulate</small>
          <b>Omniverse and Cosmos on RTX PRO servers</b>
          <span>Generate training data, and test the model in a virtual world, thousands of copies at once.</span>
        </li>
        <li>
          <small>3 · Run</small>
          <b>Jetson AGX Thor in a robot, DRIVE AGX Thor in a car</b>
          <span>Run the model on the machine itself, in real time.</span>
        </li>
      </ol>
      <figcaption>
        NVIDIA&apos;s &ldquo;three computers&rdquo; for physical AI. What the machines meet in the real world goes back
        to the first computer, and the loop repeats.
      </figcaption>
    </figure>
  );
}

export function NvidiaPhysicalAi() {
  return (
    <>
      <NvSeriesNav current="nvidia-physical-ai" />
      <p className="lede">
        NVIDIA calls its next market &ldquo;physical AI&rdquo;: models that understand the physical world and act in it,
        in robots, cars, factories and weather forecasts. Real-world practice is slow, costly and sometimes dangerous,
        so most of NVIDIA&apos;s work here goes into virtual worlds accurate enough to practise in, and those worlds are
        described in OpenUSD.
      </p>
      <p>
        This part starts with OpenUSD, the format for 3D worlds that Pixar made for its films, with a demo of the idea
        at its heart. Then it follows the pipeline: Omniverse for digital twins, Cosmos world models, the robot stack
        and how it compares with other simulators, self-driving cars, and Earth-2 for the weather.
      </p>

      <Stats
        items={[
          ['2016', 'the year Pixar open-sourced USD, the format it built for its films'],
          ['64B', 'parameters in Cosmos 3 Super, an open world model'],
          ['2,070', 'teraflops of FP4 (sparse) in Jetson AGX Thor, a robot’s computer'],
          ['28', 'markets where Uber plans robotaxis on NVIDIA’s platform by 2028'],
          ['15 days', 'how far ahead Earth-2’s open forecast model looks']
        ]}
      />

      <Toc
        items={[
          ['what', 'What physical AI is'],
          ['three', 'Three computers'],
          ['openusd', 'OpenUSD'],
          ['formats', 'OpenUSD and other 3D formats'],
          ['omniverse', 'Omniverse and digital twins'],
          ['cosmos', 'Cosmos world models'],
          ['robots', 'Robots: Isaac, Newton, GR00T, Thor'],
          ['sims', 'Robot simulators compared'],
          ['cars', 'Self-driving: DRIVE, Hyperion, Alpamayo'],
          ['earth-2', 'Earth-2: weather and climate']
        ]}
      />

      <h2 id="what">What physical AI is</h2>
      <p>
        A chatbot learns from text, and there is a great deal of text. A robot has to learn how objects feel, fall and
        break, and there is very little data of that kind: every example needs a real robot working in real time, and
        the rare situations that matter most, such as a child running into the road, are the ones nobody can stage.
      </p>
      <p>
        NVIDIA&apos;s answer is simulation. Build a virtual copy of the world that obeys physics and looks real, let the
        robot practise in it thousands of times in parallel, and generate the rare situations on demand. Then test the
        result in the same virtual world before it touches anything real.
      </p>

      <h2 id="three">Three computers</h2>
      <p>NVIDIA describes physical AI as needing three computers, and it sells all three:</p>
      <ThreeComputers />

      <h2 id="openusd">OpenUSD</h2>
      <p>
        A virtual world has to be written down somehow: its shapes, materials, lights, cameras and physical properties,
        and how they fit together. NVIDIA&apos;s choice is <strong>OpenUSD</strong>, short for Universal Scene
        Description. Pixar built it to make films in which hundreds of artists work on the same scenes at once, and
        open-sourced it in 2016.
      </p>
      <p>
        Its central idea is <strong>composition</strong>. A USD scene isn&apos;t one file but a stack of layers, and
        each layer holds only the values it sets, which USD calls <em>opinions</em>. One layer says the robot is grey,
        another says where it stands, another how its arm moved. When two layers set the same value, the stronger layer
        wins. Nothing is overwritten, so each team edits its own layer without touching anyone else&apos;s, and any
        layer can be switched off to see the scene without it. Try it:
      </p>
      <UsdLayers />
      <p>
        Real USD has more ways to combine scenes than a stack of layers. <em>References</em> pull one file into another
        (one robot model, placed fifty times), <em>variants</em> hold alternatives (the same robot in three colours),
        and <em>payloads</em> load heavy parts only when they&apos;re needed. All of them follow the same rule of
        stronger and weaker opinions, which is what lets one scene grow to a whole factory or city. USD files come as
        text (.usda), as a fast binary (.usdc) and as a zipped package (.usdz), which Apple uses for 3D and augmented
        reality on its devices.
      </p>
      <p>
        In 2023 Pixar, Adobe, Apple, Autodesk and NVIDIA founded the <strong>Alliance for OpenUSD</strong> (AOUSD) under
        the Linux Foundation, to turn USD from Pixar&apos;s software into a standard anyone can implement. Its Core
        Specification 1.0, published in December 2025, defines what software must do to claim OpenUSD compliance: the
        file formats, composition and how values are resolved. Materials, animation, physics and rendering are left to
        later specifications, and a version 1.1 was planned for 2026.
      </p>

      <h2 id="formats">OpenUSD and other 3D formats</h2>
      <SpecTable
        wide
        head={['Format', 'From', 'Openness', 'Best at', 'Layers and overrides']}
        rows={[
          [
            'OpenUSD',
            'Pixar, 2016; specified by AOUSD',
            'Open source and an open specification',
            'Assembling huge scenes from many files, tools and people',
            'Yes: it is the core idea'
          ],
          [
            'glTF 2.0',
            'Khronos Group, 2017',
            'Open standard (ISO/IEC 12113)',
            'Delivering finished models to the web, apps and games',
            'No'
          ],
          [
            'FBX',
            'Kaydara, 1996; Autodesk since 2006',
            'Proprietary, with a closed SDK',
            'Moving animated models between 3D tools and game engines',
            'No'
          ],
          [
            'Alembic',
            'Sony Imageworks and ILM, 2011',
            'Open source',
            'Storing animation that has already been computed, frame by frame',
            'No'
          ]
        ]}
        caption="They are less rivals than tools for different jobs. glTF is often called the JPEG of 3D, a compact format for finished assets, while USD is closer to the project file for a whole production. Many pipelines use several, and USD plugins can read the others."
      />

      <h2 id="omniverse">Omniverse and digital twins</h2>
      <p>
        <strong>Omniverse</strong> is NVIDIA&apos;s platform for building those virtual worlds: libraries and cloud
        services that load OpenUSD scenes, render them with RTX ray tracing and simulate their physics, so that people,
        software and AI can work in the same scene at once. Its main use is the <strong>digital twin</strong>, a virtual
        copy of a real factory, warehouse or power grid accurate enough to plan and test changes in before making them.
        BMW and Foxconn are among the companies that have shown factory twins built on it, and NVIDIA&apos;s DSX
        blueprints plan AI data centers the same way (
        <Part to="nvidia-data-center" at="power">
          part 3
        </Part>
        ).
      </p>

      <h2 id="cosmos">Cosmos world models</h2>
      <p>
        A <strong>world model</strong> learns how the physical world behaves from video, and can then generate what
        happens next or turn a rough simulation into realistic footage. For robots and cars that means training data on
        demand: the same street in rain, at night, with a cyclist cutting across, without driving another mile.
      </p>
      <p>
        NVIDIA launched <strong>Cosmos</strong> at CES in January 2025 as three kinds of model: Predict, which generates
        future video; Transfer, which turns simulated or 3D scenes into realistic video; and Reason, a vision-language
        model that reasons about what it sees. At Computex in June 2026, <strong>Cosmos 3</strong> merged them into one
        open &ldquo;omni-model&rdquo; that reasons and generates text, images, video, sound and robot actions. It comes
        as Super (64B parameters) and Nano (16B), with a 4B Edge model for running in real time, under the Linux
        Foundation&apos;s OpenMDW licence. Like Nemotron it has a coalition of companies building on it, among them
        Black Forest Labs, Runway and Skild AI.
      </p>

      <h2 id="robots">Robots: Isaac, Newton, GR00T, Thor</h2>
      <p>
        NVIDIA doesn&apos;t build robots. It sells the companies that do the computer, the simulator, the training tools
        and, more and more, the model:
      </p>
      <ul>
        <li>
          <strong>Isaac Sim</strong> is a robot simulator built on Omniverse, with RTX-rendered cameras and GPU physics.
          Its source has been on GitHub since 2025 (version 6.0 came in 2026), though building it still needs some
          NVIDIA-licensed parts.
        </li>
        <li>
          <strong>Isaac Lab</strong> trains robot skills by reinforcement learning and imitation, running thousands of
          copies of a robot at once on one GPU. It is open source, and reached version 3.0 in 2026.
        </li>
        <li>
          <strong>Newton</strong> is an open-source physics engine started in 2025 by NVIDIA, Google DeepMind and Disney
          Research, now a Linux Foundation project, with version 1.0 at GTC 2026. It runs on NVIDIA&apos;s Warp and
          includes MuJoCo Warp, a GPU version of DeepMind&apos;s MuJoCo. Disney Research uses it for its walking BDX
          droids.
        </li>
        <li>
          <strong>Isaac GR00T</strong> is NVIDIA&apos;s family of foundation models for humanoid robots: they take in
          camera images and an instruction in words, and output the robot&apos;s movements. GR00T N1 (March 2025, 2B
          parameters) was, NVIDIA said, the first open model of its kind; N1.5, N1.6 and N1.7 followed, and in December
          2026 NVIDIA announced GR00T 2, a &ldquo;world action model&rdquo; built on Cosmos.
        </li>
        <li>
          <strong>Jetson AGX Thor</strong> is the computer inside the robot: a Blackwell GPU with 2,070 teraflops of FP4
          (sparse) and 128 GB of memory in up to 130 W, launched in August 2025 as a $3,499 developer kit. IGX Thor, a
          version for industrial and medical machines, followed at GTC 2026.
        </li>
      </ul>
      <SpecTable
        head={['Jetson', 'Year', 'GPU architecture', 'Memory', 'Power', 'AI, as NVIDIA states it', 'Kit price']}
        rows={[
          ['TK1', '2014', 'Kepler', '2 GB', '10 W', '—', '$192'],
          ['TX1', '2015', 'Maxwell', '4 GB', '—', '—', '$599'],
          ['TX2', '2017', 'Pascal', '8 GB', '15 W', '—', '$599'],
          ['AGX Xavier', '2018', 'Volta', '16 GB', '30 W', '32 TOPS (INT8)', '—'],
          ['Nano', '2019', 'Maxwell', '4 GB', '10 W', '—', '$99'],
          ['AGX Orin', '2022', 'Ampere', '64 GB', '60 W', '275 TOPS (INT8, sparse)', '$1,999'],
          ['Orin Nano Super', '2024', 'Ampere', '8 GB', '25 W', '67 TOPS (INT8, sparse)', '$249'],
          ['AGX Thor', '2025', 'Blackwell', '128 GB', '130 W', '2,070 TFLOPS (FP4, sparse)', '$3,499']
        ]}
        caption={
          <>
            Each generation&apos;s main developer kit. AI figures use different number formats, so they don&apos;t
            compare directly.{' '}
            <Link href="/blog/nvidia-gpus#compare=jetson-nano,jetson-agx-orin,jetson-agx-thor">
              Compare them in part 2
            </Link>
            .
          </>
        }
      />

      <h2 id="sims">Robot simulators compared</h2>
      <p>
        NVIDIA&apos;s simulators compete with open-source ones that are popular in research, some of them on NVIDIA GPUs
        anyway:
      </p>
      <SpecTable
        wide
        head={['Simulator', 'Made by', 'Licence', 'Physics runs on', 'GitHub stars', 'Known for']}
        rows={[
          [
            'Isaac Sim',
            'NVIDIA',
            'Apache 2.0, plus NVIDIA-licensed parts',
            'GPU (PhysX or Newton)',
            '4,616',
            'Photoreal cameras and sensors, OpenUSD scenes'
          ],
          ['Isaac Lab', 'NVIDIA', 'BSD-3-Clause', 'GPU', '8,831', 'Training thousands of robots in parallel'],
          [
            'Newton',
            'Linux Foundation (NVIDIA, DeepMind, Disney)',
            'Apache 2.0',
            'GPU (Warp)',
            '6,103',
            'Differentiable physics, several solvers'
          ],
          [
            'MuJoCo',
            'Google DeepMind',
            'Apache 2.0',
            'CPU; GPU through MJX or MuJoCo Warp',
            '18,893',
            'A standard in robot-learning research'
          ],
          [
            'Genesis',
            'Genesis-Embodied-AI',
            'Apache 2.0',
            'GPU',
            '30,404',
            'A fast Python simulator, released in 2024'
          ],
          ['Gazebo', 'Open Robotics', 'Apache 2.0', 'CPU', '1,614', 'The long-standing simulator for ROS robots']
        ]}
        caption="Stars counted on December 10, 2026. They measure attention, not quality or use, and Gazebo's code is spread over many repositories (the count is for gz-sim alone)."
      />
      <p>
        One more name to know: Hugging Face&apos;s <strong>LeRobot</strong> (29,381 stars), a library of models,
        datasets and tools for real robots, would come under NVIDIA&apos;s roof if the{' '}
        <Part to="nvidia-models" at="hugging-face">
          Hugging Face deal
        </Part>{' '}
        closes.
      </p>

      <h2 id="cars">Self-driving: DRIVE, Hyperion, Alpamayo</h2>
      <p>
        Cars are NVIDIA&apos;s oldest physical AI business: its first DRIVE computer was announced in 2015. It sells the
        business in layers, and a carmaker can buy any of them:
      </p>
      <ul>
        <li>
          <strong>DRIVE AGX</strong>, the computer: Orin, in many cars since 2022, and Thor, a Blackwell chip, in
          production since 2025.
        </li>
        <li>
          <strong>Hyperion</strong>, the reference design: the computer plus a tested set of cameras, radars and lidars,
          so a carmaker doesn&apos;t start from scratch. At GTC 2026 BYD, Geely, Isuzu and Nissan said they were
          building level 4 vehicles on it. (It was called DRIVE Hyperion until September 2026.)
        </li>
        <li>
          <strong>DRIVE AV</strong>, NVIDIA&apos;s own driving software. It made its debut in the new Mercedes-Benz CLA,
          whose point-to-point driving assistance Mercedes announced for the US in 2026.
        </li>
        <li>
          <strong>Alpamayo</strong>, the models. Alpamayo 1, released openly at CES 2026, is a 10-billion parameter
          vision-language-action model: it watches the cameras, picks a path and writes out its reasoning, so engineers
          can see why it chose what it did. It came with AlpaSim, a simulator for testing it, and driving datasets.
        </li>
      </ul>
      <p>
        The biggest bet is robotaxis. Uber plans robotaxis running NVIDIA&apos;s full stack in 28 markets by 2028,
        starting with Los Angeles and San Francisco in the first half of 2027. The levels in all this come from the SAE
        scale:
      </p>
      <SpecTable
        head={['Level', 'Who drives', 'Examples']}
        rows={[
          [
            'Level 2',
            'The car steers, brakes and can follow a route; the driver must watch the road at all times',
            'Mercedes CLA with DRIVE AV; Tesla FSD (Supervised)'
          ],
          [
            'Level 3',
            'The car drives itself in set conditions; the driver must take over when asked',
            'Mercedes DRIVE PILOT, on some motorways'
          ],
          [
            'Level 4',
            'The car drives itself within a defined area, with no driver needed',
            'Waymo’s robotaxis; the Hyperion level 4 programs'
          ]
        ]}
      />

      <h2 id="earth-2">Earth-2: weather and climate</h2>
      <p>
        <strong>Earth-2</strong> began in 2021 as Jensen Huang&apos;s plan for a &ldquo;digital twin&rdquo; of the Earth
        to predict climate change. It is now a set of AI weather and climate models and tools. In January 2026 NVIDIA
        released three open models covering the whole forecasting chain: Global Data Assimilation (HealDA), which turns
        observations into the starting state of the atmosphere; Medium Range (Atlas), which forecasts up to 15 days
        ahead across more than 70 variables; and Nowcasting (StormScope), for storms in the next few hours.
      </p>
      <p>
        AI weather models typically produce a forecast in minutes on a single GPU, where a traditional physics-based
        model needs hours on a supercomputer, which is why weather services are testing them. The US National Weather
        Service is evaluating Earth-2&apos;s.
      </p>

      <Deeper
        links={[
          ['https://openusd.org/', 'OpenUSD', 'Pixar’s documentation, including a glossary of every term'],
          ['https://aousd.org/', 'Alliance for OpenUSD', 'the specification'],
          ['https://www.nvidia.com/en-us/omniverse/', 'NVIDIA Omniverse'],
          ['https://github.com/isaac-sim/IsaacLab', 'Isaac Lab', 'GitHub'],
          ['https://github.com/newton-physics/newton', 'Newton', 'GitHub'],
          ['https://github.com/NVIDIA/Isaac-GR00T', 'Isaac GR00T', 'GitHub'],
          [
            'https://nvidianews.nvidia.com/news/nvidia-launches-cosmos-3-the-open-frontier-foundation-model-for-physical-ai',
            'Cosmos 3',
            'NVIDIA newsroom'
          ],
          ['https://nvidianews.nvidia.com/news/alpamayo-autonomous-vehicle-development', 'Alpamayo', 'NVIDIA newsroom'],
          ['https://blogs.nvidia.com/blog/nvidia-earth-2-open-models/', 'Earth-2 open models', 'NVIDIA blog']
        ]}
      />

      <NvNext to="nvidia-gaming" />
    </>
  );
}
