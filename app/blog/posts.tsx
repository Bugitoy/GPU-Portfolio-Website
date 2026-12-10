import type { ReactNode } from 'react';
import { CudaPost } from './_cuda/Cuda';
import { GptPost } from './_gpt/Gpt';
import { NvidiaDataCenter } from './_nvidia/DataCenter';
import { NvidiaGpus } from './_nvidia/EveryGpu';
import { NvidiaGaming } from './_nvidia/Gaming';
import { NvidiaHub } from './_nvidia/Hub';
import { NvidiaModels } from './_nvidia/Models';
import { NvidiaNews } from './_nvidia/News';
import { NvidiaPhysicalAi } from './_nvidia/PhysicalAi';
import { NV_SERIES } from './_nvidia/series';
import { NvidiaSoftware } from './_nvidia/Software';
import { PytorchTutorialPost } from './_pytorch/PytorchTutorial';
import { RayTracingPost } from './_ray-tracing/RayTracing';
import { StudyTalkCodebase } from './_study-talk/Codebase';
import { StudyTalkFeatures } from './_study-talk/Features';
import { StudyTalkOverview } from './_study-talk/Overview';
import { StudyTalkSetup } from './_study-talk/Setup';
import { SERIES } from './_study-talk/ui';

export type Post = {
  slug: string; // becomes the URL: /blog/<slug>
  title: string;
  date: string; // YYYY-MM-DD
  summary: string; // one or two sentences, shown on /blog and in link previews
  // image in public/, e.g. '/blog/my-post.png'; best at 1200×630. `card` is an optional squarer version (about
  // 5:4) for the /blog list, where the thumbnail sits beside the text and is as tall as it (taller than 5:4 for a
  // long series: the NVIDIA guide's entry, with its eight parts, is about 280×435, so its card is 840×1240)
  thumbnail?: { src: string; alt: string; card?: string };
  series?: readonly { slug: string; title: string }[]; // a series' parts, linked from its one card on /blog
  unlisted?: boolean; // left off /blog (later parts of a series), but still published at its URL
  body: ReactNode;
};

// To publish a post, add an entry here, newest first. A series is listed once: its first part carries `series`,
// and the later parts are `unlisted`.
export const posts: Post[] = [
  {
    slug: 'nvidia',
    title: 'A guide to NVIDIA: every GPU, the software, the models and what comes next',
    date: '2026-12-10',
    summary:
      'An eight-part guide to NVIDIA: what it makes and how the pieces fit, an atlas of all 1,070 GPUs it has released that you can filter, sort and compare, its AI racks, CUDA and its AI software set against the alternatives, Nemotron and its open models, physical AI and OpenUSD, GeForce and DLSS, and every major announcement of 2026.',
    thumbnail: {
      src: '/blog/nvidia.jpg',
      card: '/blog/nvidia-card.jpg',
      alt: 'A scatter plot of 936 NVIDIA GPUs by launch year and transistor count, rising from NV1 at 1 million to Rubin at 336 billion, beside the title A guide to NVIDIA'
    },
    series: NV_SERIES,
    body: <NvidiaHub />
  },
  {
    slug: 'nvidia-gpus',
    title: 'NVIDIA, part 2: every GPU from NV1 to Rubin',
    date: '2026-12-10',
    summary:
      'All 1,070 GPUs NVIDIA has released, from the 1995 NV1 to the 2026 Rubin, in an atlas you can filter and sort, with a detail card for each GPU, a side-by-side comparison, and the nineteen architectures behind them.',
    unlisted: true,
    body: <NvidiaGpus />
  },
  {
    slug: 'nvidia-data-center',
    title: 'NVIDIA, part 3: AI factories, racks and the chips inside them',
    date: '2026-12-10',
    summary:
      'How NVIDIA’s data center GPUs grew from the V100 to Rubin, a 72-GPU Vera Rubin rack you can explore part by part, NVLink and networking, the Groq 3 LPU, power, and how AMD’s, Google’s and Amazon’s chips compare.',
    unlisted: true,
    body: <NvidiaDataCenter />
  },
  {
    slug: 'nvidia-software',
    title: 'NVIDIA, part 4: CUDA and the software stack',
    date: '2026-12-10',
    summary:
      'CUDA and the CUDA-X libraries, the two unrelated Tritons, TensorRT-LLM, Dynamo, NeMo and NIM, set against PyTorch, vLLM, SGLang, ROCm and the rest, with GitHub stars for each.',
    unlisted: true,
    body: <NvidiaSoftware />
  },
  {
    slug: 'nvidia-models',
    title: 'NVIDIA, part 5: Nemotron, open models and agents',
    date: '2026-12-10',
    summary:
      'NVIDIA’s Nemotron models from 8B to 550B parameters, how a hybrid Mamba-Transformer mixture of experts works, how open each family of open models really is, the agent stack around OpenClaw, and the Hugging Face deal.',
    unlisted: true,
    body: <NvidiaModels />
  },
  {
    slug: 'nvidia-physical-ai',
    title: 'NVIDIA, part 6: physical AI and OpenUSD',
    date: '2026-12-10',
    summary:
      'How OpenUSD builds a scene from layers, with a demo, Omniverse digital twins, Cosmos world models, the Isaac and GR00T robot stack against other simulators, self-driving with DRIVE and Alpamayo, and Earth-2.',
    unlisted: true,
    body: <NvidiaPhysicalAi />
  },
  {
    slug: 'nvidia-gaming',
    title: 'NVIDIA, part 7: GeForce, RTX and DLSS',
    date: '2026-12-10',
    summary:
      'RT and Tensor cores, every version of DLSS with a demo of how few pixels are really rendered, DLSS against FSR and XeSS, latency, GeForce NOW, and what buying a graphics card in 2026 was like.',
    unlisted: true,
    body: <NvidiaGaming />
  },
  {
    slug: 'nvidia-news',
    title: 'NVIDIA, part 8: 2026 and what comes next',
    date: '2026-12-10',
    summary:
      'NVIDIA’s 2026 event by event, its quarterly results, the eleven days in November when Jensen Huang was not its CEO, its deals and roadmap, and the dates to watch in 2027.',
    unlisted: true,
    body: <NvidiaNews />
  },
  {
    slug: 'cuda',
    title: 'How CUDA works, through the NVIDIA course behind my certificate',
    date: '2026-12-09',
    summary:
      'How CUDA runs C++ on a GPU, following NVIDIA’s course from parallel algorithms to streams, kernels, atomics and shared memory, with every example re-run and timed on my laptop’s RTX 5070 Ti, and the Maxwell’s equations simulator I wrote for the certificate.',
    thumbnail: {
      src: '/blog/cuda.jpg',
      card: '/blog/cuda-card.jpg',
      alt: 'A heat map of a plate warming from its top and bottom edges, divided into blocks of threads, beside the title How CUDA works'
    },
    body: <CudaPost />
  },
  {
    slug: 'ray-tracing',
    title: 'How ray tracing works, through a ray tracer I built in C++',
    date: '2025-11-10',
    summary:
      'How a small C++ ray tracer turns every pixel into a ray, finds where it meets a sphere and shades the hit, with the maths written out and figures you can drag.',
    thumbnail: {
      src: '/blog/ray-tracing.jpg',
      card: '/blog/ray-tracing-card.jpg',
      alt: 'A glowing yellow sphere lighting the floor and the side of a dark sphere beside it'
    },
    body: <RayTracingPost />
  },
  {
    slug: 'pytorch-tutorial',
    title: 'Give Me 1 Hour, You Will Build and Train a Neural Network From Scratch',
    date: '2025-11-08',
    summary:
      'A brief overview of how PyTorch works: tensors, autograd, the operations you need, a training loop written from scratch, then the same model rebuilt with torch.nn and torch.optim, and how it all connects to an LLM.',
    body: <PytorchTutorialPost />
  },
  {
    slug: 'gpt-from-scratch',
    title: 'How GPT works, through a small one I trained on Shakespeare',
    date: '2025-10-05',
    summary:
      'How a GPT turns text into numbers, lets each character look back at the ones before it, and learns to write in the style of Shakespeare, explained line by line through a 10.8M-parameter model I trained, with figures built from its real weights.',
    thumbnail: {
      src: '/blog/gpt.jpg',
      card: '/blog/gpt-card.jpg',
      alt: 'The Transformer architecture diagram from Attention Is All You Need beside the title A GPT from scratch'
    },
    body: <GptPost />
  },
  {
    slug: 'study-talk',
    title: 'Building Study-Talk: a social study platform',
    date: '2025-08-06',
    summary:
      'A tour of Study-Talk, my Next.js app for studying together on video, quiz battles, campus confessions and random video chat, and how each piece works underneath.',
    thumbnail: {
      src: '/blog/study-talk.jpg',
      card: '/blog/study-talk-card.jpg',
      alt: 'Screenshots of Study-Talk: a quiz question with four answers, a study room on video, and the confessions feed'
    },
    series: SERIES,
    body: <StudyTalkOverview />
  },
  {
    slug: 'study-talk-codebase',
    title: 'Study-Talk, part 2: a field guide to the codebase',
    date: '2025-08-06',
    summary:
      'Where everything lives in Study-Talk, how a request moves from page to hook to API route to database, the 29-model schema, and three features traced end to end.',
    thumbnail: {
      src: '/blog/study-talk-codebase.jpg',
      alt: 'The Study-Talk folder tree: src/app, components, hooks, lib, prisma, scripts and websocket'
    },
    unlisted: true,
    body: <StudyTalkCodebase />
  },
  {
    slug: 'study-talk-features',
    title: 'Study-Talk, part 3: how each feature works',
    date: '2025-08-06',
    summary:
      'Every Study-Talk feature explained from the code: sign-in, study rooms and the study clock, quiz battles, confessions, Talk, payments, moderation and reputation, step by step and with their edge cases.',
    thumbnail: {
      src: '/blog/study-talk.jpg',
      alt: 'Screenshots of Study-Talk: a quiz question with four answers, a study room on video, and the confessions feed'
    },
    unlisted: true,
    body: <StudyTalkFeatures />
  },
  {
    slug: 'study-talk-setup',
    title: 'Study-Talk, part 4: running it locally',
    date: '2025-08-06',
    summary:
      'Every account, environment variable and command needed to run Study-Talk on your own machine, including the webhooks, plus fixes for the problems you are most likely to hit.',
    thumbnail: {
      src: '/blog/study-talk-setup.jpg',
      alt: 'A terminal running the Study-Talk setup commands, ending with ready on port 8080'
    },
    unlisted: true,
    body: <StudyTalkSetup />
  }
];

export function getPost(slug: string): Post | undefined {
  return posts.find((p) => p.slug === slug);
}

export function formatDate(date: string): string {
  return new Date(date + 'T00:00:00Z').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    timeZone: 'UTC'
  });
}
