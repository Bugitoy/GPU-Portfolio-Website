import { Note, Stats, Toc } from '../_study-talk/ui';
import { SpecTable } from './figures';
import { HBars, type BarRow } from './HBars';
import { Deeper, Ext, NvNext, NvSeriesNav, Part } from './series';

// Part 4 of the NVIDIA series: CUDA, the CUDA-X libraries, the two Tritons, training and inference software, and
// the alternatives. GitHub stars were read from the GitHub API on December 10, 2026.

const s = (k: string, v: number) => ({ [k]: v });
const STARS: BarRow[] = [
  // serving
  {
    name: 'Ollama',
    group: 'other',
    values: s('serve', 189845),
    detail: 'Runs models on your own computer; started on llama.cpp. MIT.'
  },
  {
    name: 'llama.cpp',
    group: 'other',
    values: s('serve', 138600),
    detail: 'Inference in plain C/C++ on CPUs and any GPU; the GGUF format. MIT.'
  },
  {
    name: 'vLLM',
    group: 'other',
    values: s('serve', 98610),
    detail: 'The most-used open serving engine; PagedAttention. From UC Berkeley, 2023. Apache 2.0.'
  },
  {
    name: 'Ray',
    group: 'other',
    values: s('serve', 44498),
    detail: 'Distributed Python; Ray Serve runs models at scale. Anyscale. Apache 2.0.'
  },
  {
    name: 'SGLang',
    group: 'other',
    values: s('serve', 39662),
    detail: 'Fast serving with RadixAttention prefix caching. From LMSYS, 2024. Apache 2.0.'
  },
  {
    name: 'TensorRT-LLM',
    group: 'nv',
    values: s('serve', 15246),
    detail: 'NVIDIA’s LLM inference library, tuned for its GPUs. Apache 2.0.'
  },
  {
    name: 'TensorRT',
    group: 'nv',
    values: s('serve', 13514),
    detail: 'NVIDIA’s compiler and runtime for fast inference.'
  },
  {
    name: 'Triton Inference Server',
    group: 'nv',
    values: s('serve', 11196),
    detail: 'NVIDIA’s model server since 2018, now Dynamo Triton. BSD-3.'
  },
  {
    name: 'Text Generation Inference',
    group: 'other',
    values: s('serve', 10870),
    detail: 'Hugging Face’s server; archived.'
  },
  {
    name: 'Dynamo',
    group: 'nv',
    values: s('serve', 8657),
    detail: 'NVIDIA’s distributed inference framework, open since March 2025; 1.0 in March 2026. Apache 2.0.'
  },
  { name: 'KServe', group: 'other', values: s('serve', 6310), detail: 'Model serving on Kubernetes. Apache 2.0.' },
  // training and frameworks
  {
    name: 'PyTorch',
    group: 'other',
    values: s('train', 105980),
    detail: 'The framework most AI research and production uses. Meta, now the PyTorch Foundation.'
  },
  {
    name: 'JAX',
    group: 'other',
    values: s('train', 36754),
    detail: 'Google’s array library with automatic differentiation and XLA compilation; runs on TPUs and GPUs.'
  },
  {
    name: 'NeMo (speech)',
    group: 'nv',
    values: s('train', 18831),
    detail: 'The original NeMo repository, now NVIDIA’s speech collection; NeMo’s other parts live in their own repos.'
  },
  {
    name: 'Megatron-LM',
    group: 'nv',
    values: s('train', 18674),
    detail: 'NVIDIA’s library for training transformers across thousands of GPUs.'
  },
  {
    name: 'PhysicsNeMo',
    group: 'nv',
    values: s('train', 3558),
    detail: 'Physics-informed machine learning (formerly Modulus).'
  },
  // kernels and compilers
  {
    name: 'Triton (the language)',
    group: 'other',
    values: s('kernel', 20734),
    detail: 'OpenAI’s Python language for writing GPU kernels; PyTorch’s compiler emits it. MIT.'
  },
  {
    name: 'Modular (Mojo, MAX)',
    group: 'other',
    values: s('kernel', 30273),
    detail: 'Mojo, a Python-like systems language, and MAX, a serving stack for many vendors’ chips.'
  },
  {
    name: 'CUTLASS',
    group: 'nv',
    values: s('kernel', 10828),
    detail: 'C++ templates (and CuTe) for writing fast matrix kernels. BSD-3.'
  },
  {
    name: 'cuDF (RAPIDS)',
    group: 'nv',
    values: s('kernel', 9824),
    detail: 'Dataframes on the GPU; cudf.pandas speeds up pandas code unchanged. Apache 2.0.'
  },
  {
    name: 'NCCL',
    group: 'nv',
    values: s('kernel', 5292),
    detail: 'Collective communication between GPUs: all-reduce and friends.'
  },
  {
    name: 'CUDA Python',
    group: 'nv',
    values: s('kernel', 3433),
    detail: 'Python access to the CUDA driver and runtime.'
  },
  {
    name: 'CCCL',
    group: 'nv',
    values: s('kernel', 2602),
    detail: 'Thrust, CUB and libcu++: the CUDA C++ core libraries.'
  },
  // agents
  {
    name: 'OpenClaw',
    group: 'other',
    values: s('agents', 395967),
    detail: 'An open-source, always-on personal AI assistant, created November 2025. MIT.'
  },
  {
    name: 'NemoClaw',
    group: 'nv',
    values: s('agents', 23186),
    detail: 'NVIDIA’s stack for running OpenClaw assistants safely, March 2026.'
  },
  {
    name: 'OpenShell',
    group: 'nv',
    values: s('agents', 22385),
    detail: 'An open runtime with policy guardrails for agents, started by NVIDIA; now hosted by the CNCF.'
  },
  // simulation and 3D
  { name: 'Isaac Lab', group: 'nv', values: s('sim', 8831), detail: 'Robot learning on Isaac Sim.' },
  { name: 'Isaac GR00T', group: 'nv', values: s('sim', 8464), detail: 'Open foundation models for humanoid robots.' },
  { name: 'glTF', group: 'other', values: s('sim', 7915), detail: 'The Khronos format for delivering 3D assets.' },
  {
    name: 'OpenUSD',
    group: 'other',
    values: s('sim', 7711),
    detail: 'Pixar’s Universal Scene Description, now governed by AOUSD.'
  },
  { name: 'Warp', group: 'nv', values: s('sim', 7431), detail: 'Python for GPU simulation code, differentiable.' },
  {
    name: 'Newton',
    group: 'other',
    values: s('sim', 6103),
    detail: 'Open physics engine started by NVIDIA, Google DeepMind and Disney Research; a Linux Foundation project.'
  },
  { name: 'PhysX', group: 'nv', values: s('sim', 4884), detail: 'NVIDIA’s physics engine for games and simulation.' }
];

export function NvidiaSoftware() {
  return (
    <>
      <NvSeriesNav current="nvidia-software" />
      <p className="lede">
        NVIDIA says it employs more software engineers than hardware engineers, and most of what they write is free.
        CUDA, its libraries, its compilers, its inference servers and its training frameworks cost nothing to download.
        They are the reason a rival&apos;s chip can be faster on paper and still lose: the software people depend on was
        written, tuned and tested on NVIDIA first.
      </p>
      <p>
        This part goes through that software layer by layer, from CUDA up to the servers that run chatbots, and puts
        each piece next to the alternatives, with their GitHub stars as a rough measure of how many developers care. It
        also untangles a naming collision: there are two unrelated things called Triton.
      </p>

      <Stats
        items={[
          ['2006', 'CUDA’s first release, with the GeForce 8800'],
          ['2', 'unrelated projects called Triton (one is OpenAI’s)'],
          ['98.6k', 'GitHub stars for vLLM, the most popular open LLM server'],
          ['1.0', 'Dynamo, NVIDIA’s inference framework, since March 2026'],
          ['396k', 'stars for OpenClaw, the agent NVIDIA built a stack around']
        ]}
      />

      <Toc
        items={[
          ['cuda', 'CUDA in one page'],
          ['cuda-x', 'CUDA-X: the libraries'],
          ['tritons', 'The two Tritons'],
          ['training', 'Training: Megatron and NeMo'],
          ['inference', 'Inference: TensorRT, Dynamo, NIM'],
          ['stars', 'By the stars'],
          ['alternatives', 'Alternatives to CUDA'],
          ['open', 'What is open and what isn’t']
        ]}
      />

      <h2 id="cuda">CUDA in one page</h2>
      <p>
        CUDA is three things: a way of writing programs (C++ or Python, with functions called kernels that run once per
        thread across thousands of threads), the compiler and runtime that turn those programs into GPU instructions,
        and a promise. The promise is compatibility: code written for a 2012 GPU still runs on a 2026 one, because
        programs are compiled to PTX, an intermediate instruction set that each new GPU&apos;s driver translates for its
        own hardware. That promise is a large part of why CUDA spread.
      </p>
      <p>
        I covered how CUDA works, with measured examples from my own laptop, in <a href="/blog/cuda">How CUDA works</a>.
        The short version: you give the GPU enough independent work to keep its thousands of cores busy, and you keep
        the data close to them. Everything else in this part is software that does that for you.
      </p>

      <h2 id="cuda-x">CUDA-X: the libraries</h2>
      <p>
        Few people write raw CUDA kernels. They call libraries that NVIDIA has tuned for each GPU generation, collected
        under the name CUDA-X. A new GPU arrives with these already fast, which matters as much as the hardware:
      </p>
      <SpecTable
        wide
        head={['Library', 'What it does', 'Compare with']}
        rows={[
          [
            'cuBLAS, cuBLASLt',
            'Matrix multiplication and linear algebra: most of the arithmetic in AI.',
            'AMD rocBLAS and hipBLASLt; Intel oneMKL'
          ],
          [
            'cuDNN',
            'Building blocks for neural networks: convolutions, attention, normalisation.',
            'AMD MIOpen; Intel oneDNN'
          ],
          [
            'CUTLASS and CuTe',
            'Open C++ templates for writing your own fast matrix kernels; the basis of many attention kernels.',
            'Triton (the language); ThunderKittens'
          ],
          [
            'NCCL',
            'Collective communication: all-reduce, all-gather and the rest, across thousands of GPUs.',
            'AMD RCCL; Google’s collectives on TPU'
          ],
          [
            'cuDF, cuML, cuGraph (RAPIDS)',
            'Dataframes, machine learning and graph analytics on the GPU. cudf.pandas runs pandas code unchanged.',
            'pandas, Polars, scikit-learn, Spark'
          ],
          ['cuOpt', 'Route and schedule optimisation; open source since 2025.', 'Gurobi, Google OR-Tools'],
          [
            'CUDA-Q, cuQuantum',
            'Simulating quantum computers and programming hybrid quantum-classical systems.',
            'Qiskit Aer, Google qsim'
          ],
          ['cuLitho', 'Computational lithography for chipmaking, used by TSMC.', 'CPU-based lithography software'],
          ['Warp', 'Write simulation code in Python that compiles to CUDA and is differentiable.', 'Taichi, JAX'],
          [
            'Thrust, CUB, libcu++ (CCCL)',
            'Parallel algorithms and data structures for CUDA C++.',
            'C++ standard parallel algorithms'
          ]
        ]}
      />

      <h2 id="tritons">The two Tritons</h2>
      <p>Two popular projects share the name Triton, and they have nothing to do with each other:</p>
      <SpecTable
        head={['', 'Triton, the language', 'Triton Inference Server']}
        rows={[
          [
            'Made by',
            'OpenAI (Philippe Tillet), open source since 2021',
            'NVIDIA, since 2018 (first as TensorRT Inference Server)'
          ],
          [
            'What it is',
            'A Python-based language and compiler for writing GPU kernels',
            'A server that hosts trained models and answers requests'
          ],
          [
            'Who uses it',
            'Kernel writers, and PyTorch: torch.compile generates Triton code',
            'Teams deploying models of any kind: vision, speech, language'
          ],
          ['Runs on', 'NVIDIA and AMD GPUs, and other back ends', 'NVIDIA GPUs and CPUs'],
          [
            'Status in 2026',
            '20.7k GitHub stars; widely used for custom attention and fused kernels',
            'Renamed NVIDIA Dynamo Triton in March 2025, part of the Dynamo platform; 11.2k stars'
          ]
        ]}
      />
      <p>
        The language matters to NVIDIA because it is a way around CUDA: a kernel written in Triton runs on AMD GPUs too.
        The server matters because it was NVIDIA&apos;s answer to serving any model on its GPUs, and it lives on inside
        Dynamo.
      </p>

      <h2 id="training">Training: Megatron and NeMo</h2>
      <p>
        Training a large model means splitting it across thousands of GPUs in several ways at once: the data (each GPU
        sees different examples), the layers (pipeline parallelism), the matrices inside each layer (tensor parallelism)
        and, for mixture-of-experts models, the experts. <strong>Megatron-LM</strong>, which NVIDIA research released in
        2019, pioneered several of these techniques; its core is now a library many training stacks build on.{' '}
        <strong>NeMo</strong> is NVIDIA&apos;s family of open-source tools around it for building, fine-tuning and
        evaluating models, including NeMo RL for reinforcement learning and NeMo Gym for training environments. NVIDIA
        trains its own Nemotron models with them (<Part to="nvidia-models">part 5</Part>).
      </p>
      <p>
        Most of the world&apos;s training code is written in <strong>PyTorch</strong>, though, not in NVIDIA&apos;s
        frameworks, and Google&apos;s <strong>JAX</strong> is the other major choice, especially on TPUs. NVIDIA&apos;s
        strategy is to make sure both run best on its GPUs, by contributing to them and by supplying the libraries
        underneath.
      </p>

      <h2 id="inference">Inference: TensorRT, Dynamo and NIM</h2>
      <p>
        Serving a model is now the bigger job: every chatbot reply, every agent step and every generated image is
        inference. NVIDIA has three layers for it:
      </p>
      <ul>
        <li>
          <strong>TensorRT</strong> compiles a trained model into an engine tuned for one GPU: it fuses layers, picks
          the fastest kernels and lowers precision where it can. <strong>TensorRT-LLM</strong> does the same for
          language models, with batching of many conversations, a paged KV cache, FP8 and FP4 kernels and speculative
          decoding.
        </li>
        <li>
          <strong>Dynamo</strong> runs inference across many GPUs and many servers. Its main idea is{' '}
          <em>disaggregation</em>: prefill (reading the prompt) and decode (writing the answer) run on different GPUs,
          each sized for its job. It routes each request to the GPU that already holds its KV cache, moves caches
          between GPUs, memory and storage, and works with TensorRT-LLM, vLLM or SGLang underneath. NVIDIA open-sourced
          it at GTC in March 2025, and version 1.0 shipped in March 2026.
        </li>
        <li>
          <strong>NIM</strong> packages a model with a tuned engine into a container with a standard API, so that a
          company can run, say, a Nemotron or Llama model on its own GPUs with one command. It is free for development;
          production use comes with an NVIDIA AI Enterprise licence.
        </li>
      </ul>
      <SpecTable
        wide
        head={['Engine', 'From', 'Best known for', 'GitHub stars']}
        rows={[
          [
            'vLLM',
            'UC Berkeley, now a community project',
            'PagedAttention, the widest model support; the default open choice',
            '98.6k'
          ],
          ['SGLang', 'LMSYS', 'RadixAttention prefix caching and fast structured output', '39.7k'],
          [
            'TensorRT-LLM',
            'NVIDIA',
            'The fastest results on NVIDIA GPUs, first with new formats such as NVFP4',
            '15.2k'
          ],
          ['Dynamo', 'NVIDIA', 'Disaggregated serving across many nodes, on top of any of these engines', '8.7k'],
          [
            'llama.cpp',
            'Georgi Gerganov and community',
            'Running quantised models on laptops, phones and any GPU',
            '138.6k'
          ],
          ['Ollama', 'Ollama', 'One-command local models, originally built on llama.cpp', '189.8k'],
          ['TGI', 'Hugging Face', 'Was Hugging Face’s server; now archived', '10.9k']
        ]}
        caption="Stars as of December 10, 2026. Stars measure attention, not production use: in data centers vLLM, SGLang, TensorRT-LLM and in-house engines carry most of the traffic, while Ollama and llama.cpp are the favourites on personal machines."
      />

      <h2 id="stars">By the stars</h2>
      <p>
        GitHub stars are a crude signal (they count developers who clicked a button, not who runs the code), but they
        show where attention goes. Pick a category:
      </p>
      <HBars
        tabs
        title="GitHub stars, NVIDIA projects and the rest"
        sub="Stars on December 10, 2026 · hover a bar for what the project is"
        groups={[
          { key: 'nv', label: 'NVIDIA', color: '#338ced' },
          { key: 'other', label: 'Everyone else', color: '#e76624' }
        ]}
        measures={[
          { key: 'serve', label: 'Serving', fmt: 'stars', note: 'Inference engines and model servers.' },
          { key: 'train', label: 'Training', fmt: 'stars', note: 'Frameworks for building and training models.' },
          { key: 'kernel', label: 'Kernels & libraries', fmt: 'stars', note: 'Writing and calling fast GPU code.' },
          { key: 'agents', label: 'Agents', fmt: 'stars', note: 'Agent frameworks and runtimes (see part 5).' },
          {
            key: 'sim',
            label: 'Simulation & 3D',
            fmt: 'stars',
            note: 'Robotics, physics and 3D scene formats (see part 6).'
          }
        ]}
        rows={STARS}
      />
      <p>
        The pattern is consistent. In the layers closest to the hardware, NVIDIA&apos;s projects are the standard. In
        the layers people touch directly (serving engines, frameworks, local model runners, agents) community and rival
        projects are far more popular, and NVIDIA&apos;s response is to make them run best on its GPUs, contributing to
        vLLM, SGLang and PyTorch and building Dynamo to sit on top of whichever engine you prefer.
      </p>

      <h2 id="alternatives">Alternatives to CUDA</h2>
      <SpecTable
        wide
        head={['Platform', 'Backed by', 'How it competes']}
        rows={[
          [
            'ROCm and HIP',
            'AMD',
            'AMD’s CUDA equivalent. HIP mirrors CUDA’s API closely, and the HIPIFY tools translate CUDA code. PyTorch, vLLM and SGLang run on it.'
          ],
          [
            'Triton (language)',
            'OpenAI and community',
            'Write a kernel once in Python, run it on NVIDIA or AMD. The most practical escape hatch for new kernels.'
          ],
          ['JAX and XLA', 'Google', 'A compiler stack that targets TPUs and GPUs from the same Python code.'],
          [
            'oneAPI and SYCL',
            'Intel, the UXL Foundation',
            'An open, standards-based programming model across vendors’ CPUs and GPUs.'
          ],
          [
            'Mojo and MAX',
            'Modular',
            'A new language and serving stack designed to be fast on many vendors’ hardware.'
          ],
          [
            'Vulkan, Metal, DirectX',
            'Khronos, Apple, Microsoft',
            'Graphics APIs with compute; how llama.cpp and others reach Apple, Intel and mobile GPUs.'
          ],
          ['Neuron SDK', 'Amazon', 'The software for Trainium and Inferentia, integrated with PyTorch and JAX.']
        ]}
      />
      <p>
        None of these has to replace CUDA everywhere to matter. Most AI code is written in PyTorch or JAX, not CUDA, so
        a rival needs good kernels underneath those frameworks, not a whole ecosystem. That is a much smaller gap to
        close, and it is closing: the largest AI labs now run production work on AMD GPUs and Google TPUs as well as
        NVIDIA.
      </p>

      <h2 id="open">What is open and what isn&apos;t</h2>
      <p>
        The CUDA toolkit and driver are free but proprietary, and CUDA runs only on NVIDIA GPUs. Much of the rest is
        open source: CUTLASS, NCCL, the RAPIDS libraries, Megatron-LM, NeMo, TensorRT-LLM, Dynamo and Triton Inference
        Server are all on GitHub under permissive licences, and NVIDIA&apos;s Linux GPU kernel modules have been open
        source since 2022. NVIDIA&apos;s models come under its Open Model License, which allows commercial use. The
        business model is clear enough: give away everything that makes the hardware more useful, and sell the hardware.
      </p>
      <Note label="Two Tritons, one more time">
        If you read &ldquo;Triton kernels&rdquo;, it is OpenAI&apos;s language. If you read &ldquo;Triton server&rdquo;
        or &ldquo;Dynamo Triton&rdquo;, it is NVIDIA&apos;s server.
      </Note>
      <Deeper
        links={[
          ['https://developer.nvidia.com/cuda', 'CUDA', 'NVIDIA’s developer page: downloads and documentation'],
          ['https://github.com/ai-dynamo/dynamo', 'Dynamo on GitHub'],
          ['https://github.com/triton-lang/triton', 'Triton, the language'],
          ['https://github.com/triton-inference-server/server', 'Triton Inference Server'],
          ['https://github.com/vllm-project/vllm', 'vLLM'],
          ['https://rocm.docs.amd.com/', 'AMD ROCm documentation'],
          ['/blog/cuda', 'How CUDA works', 'my walkthrough of the CUDA course, with timings']
        ]}
      />
      <p>
        <Ext href="https://github.com/NVIDIA">NVIDIA&apos;s GitHub organisation</Ext> lists hundreds more repositories,
        from PhysX to its open GPU kernel modules.
      </p>

      <NvNext to="nvidia-models" />
    </>
  );
}
