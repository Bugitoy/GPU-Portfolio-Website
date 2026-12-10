import { Note, Stats, Toc } from '../_study-talk/ui';
import { SpecTable, Timeline, type Moment } from './figures';
import { MoeDemo } from './MoeDemo';
import { Deeper, Ext, NvNext, NvSeriesNav, Part } from './series';

// Part 5 of the NVIDIA series: Nemotron and NVIDIA's other open models, what "open" means for each, the agent stack
// (OpenClaw, NemoClaw, OpenShell) and the pending Hugging Face acquisition.

const NEMOTRON: Moment[] = [
  {
    when: 'Nov 2023',
    title: 'Nemotron-3 8B',
    body: 'A small family of chat and base models for businesses, and the first use of the name. (Not the Nemotron 3 family of 2025.)'
  },
  {
    when: 'Jun 2024',
    title: 'Nemotron-4 340B',
    body: 'Base, instruct and reward models, released mainly so that others could generate synthetic data to train their own models.'
  },
  {
    when: '2025',
    title: 'Llama Nemotron and Nemotron Nano 2',
    body: 'Reasoning models made by further training Meta’s Llama, then small hybrid models of NVIDIA’s own design.'
  },
  {
    when: 'Dec 15, 2025',
    title: 'Nemotron 3 Nano',
    body: '30B parameters, about 3B active per token: a hybrid Mamba-Transformer mixture of experts with a context of a million tokens.'
  },
  { when: 'Mar 11, 2026', title: 'Nemotron 3 Super', body: '120B parameters, 12B active.' },
  {
    when: 'Apr 28, 2026',
    title: 'Nemotron 3 Nano Omni',
    body: 'The Nano model, extended to read images, video and audio as well as text.'
  },
  {
    when: 'Jun 4, 2026',
    title: 'Nemotron 3 Ultra',
    body: '550B parameters, 55B active: the family’s largest. Announced with it at Computex: Nemotron 3.5 speech recognition in 40 locales and a 4B safety model.'
  },
  {
    when: 'Aug 11, 2026',
    title: 'Nemotron 3.5 Lightning',
    body: '30B, 3B active, which NVIDIA calls the fastest 30B mixture of experts. The 3.5 line also has Super VL, a 120B vision-language model.'
  },
  {
    when: 'Dec 15, 2026',
    title: 'Nemotron 3.5 Decision 8B',
    tag: 'next',
    body: 'Announced at GTC Washington, D.C. on December 1.'
  },
  {
    when: 'Early 2027',
    title: 'Nemotron 4 Super',
    tag: 'next',
    body: 'The first Nemotron 4 model, with Ultra and Lightning to follow.'
  }
];

export function NvidiaModels() {
  return (
    <>
      <NvSeriesNav current="nvidia-models" />
      <p className="lede">
        NVIDIA trains its own AI models and gives them away. Its Nemotron language models run from 30 billion
        parameters, small enough for a desk, to 550 billion for a data center. NVIDIA publishes not just their weights
        but much of the data and the recipes used to train them, which few model makers do.
      </p>
      <p>
        Why would a chip company spend so much compute on models it doesn&apos;t sell? This part explains why, what the
        Nemotron models are, how &ldquo;open&rdquo; compares across the industry, and the agent software NVIDIA built
        around OpenClaw in 2026. It ends with NVIDIA&apos;s pending purchase of Hugging Face.
      </p>

      <Stats
        items={[
          ['550B', 'parameters in Nemotron 3 Ultra, 55B of them active per token'],
          ['1M', 'tokens of context in Nemotron 3 Nano'],
          ['12T+', 'tokens of pretraining data NVIDIA has published'],
          ['6', 'open model families: Nemotron, Cosmos, GR00T, Alpamayo, BioNeMo, Earth-2'],
          ['~$12.9B', 'for Hugging Face, with pay to keep its staff (pending)']
        ]}
      />

      <Toc
        items={[
          ['why', 'Why NVIDIA makes models'],
          ['nemotron', 'The Nemotron family'],
          ['architecture', 'Hybrid Mamba-Transformer experts'],
          ['open', 'How open is open?'],
          ['families', 'The six model families'],
          ['agents', 'Agents: OpenClaw, NemoClaw, OpenShell'],
          ['hugging-face', 'Buying Hugging Face']
        ]}
      />

      <h2 id="why">Why NVIDIA makes models</h2>
      <p>None of the reasons is selling them. As I read it, there are three.</p>
      <ul>
        <li>
          <strong>To keep open models strong.</strong> If the best AI came only from a few closed labs, those labs, some
          of which design their own chips, would decide what hardware AI runs on. Good open models let thousands of
          companies, universities and governments build their own AI, and most of them build it on NVIDIA GPUs.
        </li>
        <li>
          <strong>To test its own stack.</strong> Training a model at this scale exercises NVIDIA&apos;s GPUs, number
          formats and training software (Megatron and NeMo) before customers depend on them.
        </li>
        <li>
          <strong>To fill gaps.</strong> The big labs make chatbots. Few make models for robots, cars, biology or
          weather, which are the markets NVIDIA wants to grow next.
        </li>
      </ul>

      <h2 id="nemotron">The Nemotron family</h2>
      <Timeline items={NEMOTRON} label="Nemotron releases" wide />
      <p>
        Nemotron 3 comes in three sizes. <strong>Nano</strong> (30B) fits, at 4-bit precision, in the memory of a
        high-end GeForce card or a DGX Spark, and is built for agents that make many quick, cheap calls.{' '}
        <strong>Super</strong> (120B) is sized for a single data center GPU. <strong>Ultra</strong> (550B) is for the
        hardest reasoning and needs several GPUs. All three are mixtures of experts that use about a tenth of their
        parameters for each token, so each runs far faster than a dense model of the same size.
      </p>

      <h2 id="architecture">Hybrid Mamba-Transformer experts</h2>
      <p>
        Two ideas let Nemotron 3 be large and fast at once. The first is the <strong>mixture of experts</strong>. Each
        layer&apos;s feed-forward block is split into many smaller &ldquo;experts&rdquo;, and a small router sends each
        token to only a few of them. The model holds the knowledge of its full parameter count but does only a fraction
        of the arithmetic per token:
      </p>
      <MoeDemo />
      <p>
        The second is the <strong>hybrid of Mamba and attention</strong>. A Transformer&apos;s attention layers compare
        every token with every token before it, so their cost grows with the square of the context, and the memory they
        need (the KV cache) grows with every token. Mamba layers, a kind of state-space model, carry a fixed-size
        summary forward instead, so their cost grows only in step with the context. Nemotron 3 uses mostly Mamba layers,
        with a few attention layers mixed in for precise recall, which helps Nano handle a million tokens. The cost is
        that the design is unusual, so every serving engine needs specific support for it.
      </p>
      <p>
        If attention is new to you, my <a href="/blog/gpt-from-scratch#attention">post on how GPT works</a> builds it up
        from scratch, with figures from a small model&apos;s real weights.
      </p>

      <h2 id="open">How open is open?</h2>
      <p>
        &ldquo;Open model&rdquo; can mean very different things. Most companies release only the trained weights: you
        can run the model and fine-tune it, but not see what it learned from or rebuild it. To do that you also need the
        training data and the training code. For Nemotron NVIDIA releases the weights, much of the training data (it
        says more than 12 trillion tokens for pretraining and more than 60 million samples for post-training), the
        training recipes and technical reports, under the NVIDIA Open Model License, which allows commercial use and
        derivatives.
      </p>
      <SpecTable
        wide
        head={['Family', 'Made by', 'Weights', 'Training data', 'Recipes and code', 'Licence']}
        rows={[
          ['Nemotron', 'NVIDIA', 'Yes', 'Much of it', 'Yes', 'NVIDIA Open Model License'],
          ['OLMo', 'Ai2', 'Yes', 'Yes', 'Yes', 'Apache 2.0'],
          ['gpt-oss', 'OpenAI', 'Yes', 'No', 'No', 'Apache 2.0'],
          ['Qwen', 'Alibaba', 'Yes', 'No', 'Technical reports', 'Mostly Apache 2.0'],
          ['DeepSeek', 'DeepSeek', 'Yes', 'No', 'Reports and some code', 'MIT for recent models'],
          ['Mistral', 'Mistral AI', 'Many models', 'No', 'Technical reports', 'Apache 2.0 for many'],
          ['Llama', 'Meta', 'Yes', 'No', 'Technical reports', 'Llama licence, with limits for very large companies']
        ]}
        caption="By family rather than model: each family has released many models, and the best of them changes every few months. Of these, only Nemotron and OLMo publish much of their training data."
      />
      <Note label="Benchmarks">
        I&apos;ve left benchmark scores out on purpose. Each release comes with charts showing it ahead on the
        benchmarks its maker chose, and within months a newer model passes it. For a current, independent comparison,
        look at <Ext href="https://artificialanalysis.ai/">Artificial Analysis</Ext> or{' '}
        <Ext href="https://arena.ai/">Arena</Ext> (formerly LMArena).
      </Note>
      <p>
        At GTC 2026 NVIDIA formed the <strong>Nemotron Coalition</strong> to build the next generation with other
        companies: Black Forest Labs, Cursor, LangChain, Mistral AI, Perplexity, Reflection AI, Sarvam AI and Thinking
        Machines Lab, joined in June by H Company, NAVER Cloud, Nous Research and Prime Intellect. Its first project is
        a base model, built with Mistral, for Nemotron 4.
      </p>

      <h2 id="families">The six model families</h2>
      <p>
        Nemotron is one of six &ldquo;open frontier model families&rdquo; NVIDIA presented at GTC 2026. The other five
        are about the physical world and science, where NVIDIA has less competition:
      </p>
      <SpecTable
        head={['Family', 'For', 'More']}
        rows={[
          ['Nemotron', 'Language, reasoning, speech, safety and agents', 'this part'],
          [
            'Cosmos',
            'World models that generate and predict video of physical scenes, to train robots and cars',
            <Part key="c" to="nvidia-physical-ai" at="cosmos">
              part 6
            </Part>
          ],
          [
            'Isaac GR00T',
            'Foundation models for humanoid robots: see, understand an instruction, act',
            <Part key="g" to="nvidia-physical-ai" at="robots">
              part 6
            </Part>
          ],
          [
            'Alpamayo',
            'Reasoning models for self-driving cars, which explain the action they choose',
            <Part key="a" to="nvidia-physical-ai" at="cars">
              part 6
            </Part>
          ],
          [
            'BioNeMo',
            'Models for biology and drug discovery: proteins, molecules, cells',
            <Ext key="b" href="https://docs.nvidia.com/bionemo-framework/latest/">
              BioNeMo docs
            </Ext>
          ],
          [
            'Earth-2',
            'AI weather and climate models, far faster than physics-based simulation',
            <Part key="e" to="nvidia-physical-ai" at="earth-2">
              part 6
            </Part>
          ]
        ]}
      />

      <h2 id="agents">Agents: OpenClaw, NemoClaw, OpenShell</h2>
      <p>
        The surprise software story of 2026 was <strong>OpenClaw</strong>, an open-source personal AI assistant that
        runs all the time on your own machine, reads your messages and files, and acts for you. It was created in
        November 2025 and had nearly 400,000 GitHub stars by December 2026, more than PyTorch, vLLM and llama.cpp
        combined. At GTC Jensen Huang called it &ldquo;the most popular open source project in the history of
        humanity&rdquo;. An always-on agent with access to everything is also a security problem, and NVIDIA built its
        agent products around that:
      </p>
      <ul>
        <li>
          <strong>NemoClaw</strong>: an open stack for running always-on OpenClaw assistants safely.
        </li>
        <li>
          <strong>OpenShell</strong>: an open runtime that puts policy guardrails around agents (NVIDIA calls them
          &ldquo;claws&rdquo;), deciding which files, networks and tools each one may use. NVIDIA started it, and by
          December 2026 it was hosted by the Cloud Native Computing Foundation.
        </li>
        <li>
          <strong>Agent Toolkit</strong>: Nemotron models, the AI-Q research-agent blueprint, cuOpt for optimization
          problems such as routing, and OpenShell, packaged for businesses building their own agents.
        </li>
      </ul>
      <p>
        The hardware angle is simple: an agent that works all day makes thousands of model calls, and every one runs on
        someone&apos;s GPU, whether an RTX laptop, a DGX Spark on a desk or a rack in a data center. The{' '}
        <Part to="nvidia-software" at="stars">
          GitHub stars chart in part 4
        </Part>{' '}
        puts these projects next to the rest of the AI software world.
      </p>

      <h2 id="hugging-face">Buying Hugging Face</h2>
      <p>
        On September 3, 2026 NVIDIA announced an agreement to buy <strong>Hugging Face</strong>, the site where most
        open models, Nemotron included, are published and downloaded. The price is about $11.9 billion, plus up to about
        $1.0 billion to keep its staff. The deal needs regulatory approval, which NVIDIA expects in the first half of
        2027. NVIDIA&apos;s filing says Hugging Face will keep letting anyone upload and download models and will keep
        supporting other companies&apos; chips.
      </p>
      <Deeper
        links={[
          ['https://huggingface.co/nvidia', 'NVIDIA on Hugging Face', 'every Nemotron model and dataset'],
          ['https://developer.nvidia.com/topics/ai/nemotron', 'Nemotron', 'NVIDIA’s developer page'],
          ['https://github.com/openclaw/openclaw', 'OpenClaw', 'GitHub'],
          ['https://github.com/NVIDIA/NemoClaw', 'NemoClaw', 'GitHub'],
          ['https://github.com/ai-openshell/openshell', 'OpenShell', 'GitHub'],
          [
            'https://blogs.nvidia.com/blog/nvidia-to-acquire-hugging-face/',
            'NVIDIA to acquire Hugging Face',
            'NVIDIA blog'
          ]
        ]}
      />

      <NvNext to="nvidia-physical-ai" />
    </>
  );
}
