import type { ReactNode } from 'react';
import { Code, Diagram, Gallery, Note, Stats, Toc } from '../_study-talk/ui';
import { CopyRace } from './CopyRace';
import { ASYNC, MANAGED, MAXDIFF, SEGSUM } from './data';
import { HierarchyDiagram, SystemDiagram } from './diagrams';
import { FusionDemo } from './FusionDemo';
import { HeatSim } from './HeatSim';
import { HistogramLab } from './HistogramLab';
import { KernelLadder } from './KernelLadder';
import { RaceDemo } from './RaceDemo';
import { ReduceSteps } from './ReduceSteps';
import { StreamsTimeline } from './StreamsTimeline';
import { ThreadGrid } from './ThreadGrid';

// How CUDA works, following the NVIDIA course behind my certificate. Every timing was measured on my laptop with
// public/blog/cuda/bench.cu (the numbers live in data.ts). The general post blocks (Toc, Code, Note, Stats, Diagram,
// Gallery) are shared with the other posts.

const HUB = 'https://github.com/NVIDIA/accelerated-computing-hub/tree/main/tutorials/cuda-cpp';
const LECTURES = 'https://www.youtube.com/playlist?list=PL5B692fm6--vWLhYPqLcEu6RF3hXjEyJr';
const MAXWELL = 'https://github.com/Bugitoy/Cuda-Accelerated-Maxwell-Equation-Simulator';

function Shot({ src, w, h, alt, children }: { src: string; w: number; h: number; alt: string; children: ReactNode }) {
  return (
    <figure className="bp-fig">
      <a href={src} data-lightbox aria-label={`${alt} (opens the full-size image)`}>
        <img src={src} alt={alt} width={w} height={h} loading="lazy" decoding="async" />
      </a>
      <figcaption>{children}</figcaption>
    </figure>
  );
}

function Ext({ href, children }: { href: string; children: ReactNode }) {
  return (
    <a href={href} target="_blank" rel="noopener">
      {children}
    </a>
  );
}

export function CudaPost() {
  return (
    <>
      <p className="lede">
        CUDA is NVIDIA&apos;s way of running your own C++ on a graphics card. A GPU has thousands of small, simple cores
        where a CPU has a few big, clever ones, so getting speed out of it comes down to two things: giving it enough
        independent work to keep all those cores busy, and keeping the data they need close to them.
      </p>
      <p>
        I learned CUDA through NVIDIA&apos;s Deep Learning Institute, and in September 2025 I earned its certificate of
        competency in <strong>Accelerated Computing in Modern CUDA C++</strong>. The course&apos;s notebooks are public,
        in the <Ext href={HUB}>CUDA C++ tutorial of NVIDIA&apos;s Accelerated Computing Hub</Ext>, and NVIDIA has posted{' '}
        <Ext href={LECTURES}>lectures to go with them</Ext>. This post follows the course in its order: one heat
        simulation, made faster one idea at a time, ending with the assessment I passed for the certificate.
      </p>
      <p>
        Rather than repeat the course&apos;s numbers, I ran every example again on my own laptop, which has an RTX 5070
        Ti Laptop GPU. Every timing below was measured on it, by a{' '}
        <a href="/blog/cuda/bench.cu">benchmark program I wrote from the course&apos;s examples</a>. The figures are
        interactive: you can run the simulation, step through the algorithms and pick apart the measurements.
      </p>

      <Stats
        items={[
          ['46', 'streaming multiprocessors on my laptop’s GPU'],
          ['5,888', 'CUDA cores across them'],
          ['165×', 'one heat step, one CPU core vs the whole GPU'],
          ['50×', 'faster histogram after the course’s fixes'],
          ['25×', 'my Maxwell simulator, GPU vs CPU']
        ]}
      />

      <Toc
        items={[
          ['why', 'A car or a bus?'],
          ['heat', 'The running example: a heat simulation'],
          ['host', 'Where code runs: host and device'],
          ['memory', 'Where data lives'],
          ['fusion', 'Moving fewer bytes'],
          ['parallel', 'Parallel isn’t automatic'],
          ['async', 'Not waiting: asynchrony and streams'],
          ['kernels', 'Writing a kernel'],
          ['hardware', 'How a launch meets the hardware'],
          ['atomics', 'When threads collide'],
          ['shared', 'Private histograms and shared memory'],
          ['cooperative', 'Cooperative algorithms'],
          ['maxwell', 'The assessment: Maxwell’s equations'],
          ['summary', 'What I took from it']
        ]}
      />

      <h2 id="why">A car or a bus?</h2>
      <p>
        The course opens with a question: which is faster, a car or a bus? It depends on the job. A car gets four people
        there sooner; a bus gets forty there sooner. A CPU is the car. Its few cores are built for{' '}
        <strong>latency</strong>: finishing one task as soon as possible, with big caches and tricks like running
        instructions ahead of time. A GPU is the bus. It is built for <strong>throughput</strong>: thousands of simple
        cores and very wide memory, so it gets through a huge amount of work per second even though each piece of it is
        slow to start and slow to finish.
      </p>
      <p>
        You can see both sides in something as simple as copying memory. Here is one CPU core copying a block of memory,
        against the GPU copying the same amount within its own memory, from a single byte up to a gibibyte:
      </p>

      <CopyRace />

      <p>
        Below about half a mebibyte the car wins easily. Starting a copy on the GPU and waiting for it to finish costs
        about 10 µs however little it copies, while a CPU core copies a few bytes in a nanosecond. But as the copies
        grow, the GPU&apos;s width takes over: at 1 GiB it copies 11 times faster, in 6.2 ms against 70. Everything in
        this post is about putting that trade-off to work. Give the GPU big jobs, keep its many cores fed, and
        don&apos;t make it wait.
      </p>

      <h2 id="heat">The running example: a heat simulation</h2>
      <p>
        The whole course is built around one program. It starts as a few objects cooling towards the temperature of the
        room, each one closing half the gap every step:
      </p>
      <Code file="the course · cpu-cooling.cpp" lang="cpp">{`float k = 0.5;
float ambient_temp = 20;
std::vector<float> temp{ 42, 24, 50 };

for (int step = 0; step < 3; step++) {
    for (int i = 0; i < temp.size(); i++) {
        float diff = ambient_temp - temp[i];
        temp[i] = temp[i] + k * diff;
    }
}`}</Code>
      <p>
        It soon grows into a 2D plate. The plate is a grid of cells, and each step every cell moves towards the average
        of its four neighbours, so heat flows from hot cells into cool ones. This is the heat equation, done the
        simplest way: the difference between a cell and its neighbours on either side approximates the second derivative
        of the temperature, in each direction. Cells on the edge of the plate are left as they are:
      </p>
      <Code file="the course · compute(), the update for one cell" lang="cpp">{`int column = cell_id % width;
int row = cell_id / width;

if (row > 0 && column > 0 && row < height - 1 && column < width - 1) {
    float d2tdx2 = temp(row, column - 1) - 2 * temp(row, column) + temp(row, column + 1);
    float d2tdy2 = temp(row - 1, column) - 2 * temp(row, column) + temp(row + 1, column);

    return temp(row, column) + 0.2f * (d2tdx2 + d2tdy2);
} else {
    return temp(row, column);
}`}</Code>
      <p>
        The 0.2 sets how fast heat spreads. It has to stay below 0.25, or the simulation becomes unstable and the
        numbers blow up. Here it is running, with the edges held hot the way the course sets it up:
      </p>

      <HeatSim />

      <p>
        The important thing about this update is what it <em>doesn&apos;t</em> need. Each cell&apos;s next value depends
        only on the grid as it was at the start of the step, never on another cell&apos;s new value. So all the cells of
        a step can be computed at the same time, in any order. That is exactly the kind of work a GPU is for: one small,
        identical job per cell, millions of times over.
      </p>

      <h2 id="host">Where code runs: host and device</h2>
      <p>
        NVIDIA&apos;s compiler, <code>nvcc</code>, compiles C++ for the GPU. But compile the cooling program with it and
        nothing at all runs on the GPU. That is the first lesson of the course: a CUDA program always starts on the CPU,
        and nothing moves to the GPU unless you say so. The CPU side is called the <strong>host</strong>, the GPU the{' '}
        <strong>device</strong>, and where a piece of code runs is its <strong>execution space</strong>.
      </p>
      <p>
        The easiest way to put work on the device is a parallel algorithm from NVIDIA&apos;s libraries. Write the update
        as <code>std::transform</code>, and the GPU version is nearly the same code using <strong>Thrust</strong>, the
        CUDA library of standard algorithms:
      </p>
      <Code file="the course · thrust-cooling.cpp" lang="cpp">{`thrust::universal_vector<float> temp{ 42, 24, 50 };
auto transformation = [=] __host__ __device__ (float temp) {
    return temp + k * (ambient_temp - temp);
};

for (int step = 0; step < 3; step++) {
    thrust::transform(thrust::device, temp.begin(), temp.end(), temp.begin(), transformation);
}`}</Code>
      <p>Three things changed:</p>
      <ul>
        <li>
          <strong>
            <code>__host__ __device__</code>
          </strong>{' '}
          tells <code>nvcc</code> to compile the lambda for both the CPU and the GPU. Every function is{' '}
          <code>__host__</code> unless you say otherwise; <code>__device__</code> is what makes GPU code exist at all.
        </li>
        <li>
          <strong>
            <code>thrust::device</code>
          </strong>{' '}
          is an <em>execution policy</em>: it tells this one call to run on the GPU. Pass <code>thrust::host</code>{' '}
          instead and the same call runs on the CPU.
        </li>
        <li>
          <strong>
            <code>thrust::universal_vector</code>
          </strong>{' '}
          replaces <code>std::vector</code>, so the GPU can reach the data. More on that in the next section.
        </li>
      </ul>
      <p>
        The rule underneath is simple, and the course calls it &ldquo;no magic&rdquo;: code that starts on the host
        stays on the host, and code running on the device stays on the device. Even ordinary library code is affected.{' '}
        <code>std::pair</code> only exists on the host, so the course swaps it for <code>cuda::std::pair</code> from
        libcu++, NVIDIA&apos;s version of the standard library that works on both sides. The same library supplies{' '}
        <code>cuda::std::mdspan</code>, which lets the plate be indexed as <code>temp(row, column)</code> instead of
        working out <code>row * width + column</code> by hand.
      </p>

      <h2 id="memory">Where data lives</h2>
      <p>
        Execution has two spaces, and so does memory. The CPU has the system&apos;s memory, and the GPU has its own,
        built for bandwidth: on my laptop, 12 GB that can feed the GPU at up to 672 GB/s. Between the two is the PCIe
        link, much narrower than either.
      </p>
      <Diagram
        caption={
          <>
            The host and the device each have their own memory. The bandwidths are my laptop&apos;s: the GPU memory
            figure is its rated peak, the PCIe figures are copies I timed.
          </>
        }
      >
        <SystemDiagram />
      </Diagram>
      <p>
        <code>thrust::universal_vector</code> hides that split. It lives in <em>managed</em> memory, which the CUDA
        driver moves to whichever side touches it. That is convenient, and the course shows how it bites. The simulator
        writes its grid to disk every few steps, which means the CPU reads it, which means the driver moves it back to
        the CPU, and then back to the GPU for the next step. On my laptop the first step took {MANAGED.first} ms, while
        the data moved over for the first time. After that a step took about a millisecond or less, but the step after
        each disk write took about {MANAGED.afterCpuRead[0]} ms: more than ten times longer, purely from moving data the
        CPU had only read.
      </p>
      <Note label="Windows">
        The course measured a 100-fold slowdown at that point. My laptop runs Windows, where managed memory is moved
        differently than on the course&apos;s Linux machines (the GPU can&apos;t pull it over page by page, as it needs
        it), so the cost there is different. It is still a cost worth avoiding.
      </Note>
      <p>
        The fix is to say where the data lives. <code>thrust::host_vector</code> is in host memory,{' '}
        <code>thrust::device_vector</code> is in device memory, and <code>thrust::copy</code> moves data between them
        only when you ask. Device memory is reachable from the device, host memory from the host, and copying is one of
        the few things that crosses over:
      </p>
      <Code file="the course · memory spaces" lang="cpp">{`thrust::host_vector<float> h_prev(height * width);
thrust::device_vector<float> d_prev = init(height, width);

thrust::copy(d_prev.begin(), d_prev.end(), h_prev.begin()); // GPU → CPU, only before a disk write
store(write_step, height, width, h_prev);`}</Code>

      <h2 id="fusion">Moving fewer bytes</h2>
      <p>
        Most of the course&apos;s algorithms do very little arithmetic for each byte they touch. A heat step does about
        ten operations per cell and reads and writes the cell&apos;s 4 bytes, and the GPU can do arithmetic far faster
        than its memory can deliver bytes. Programs like this are <strong>memory bound</strong>: their speed is set by
        how many bytes they move, so the way to make them faster is to move fewer.
      </p>
      <p>
        The course shows this with a small job: find the biggest change in temperature between two steps, the largest{' '}
        <code>|a[i] − b[i]|</code>. The obvious version uses two library calls, one to compute all the differences and
        one to find the largest:
      </p>
      <Code
        file="the course · naive-max-diff.cpp"
        lang="cpp"
      >{`thrust::universal_vector<float> unnecessarily_materialized_diff(a.size());

thrust::transform(thrust::device, a.begin(), a.end(), b.begin(),
                  unnecessarily_materialized_diff.begin(),
                  [] __host__ __device__ (float x, float y) { return abs(x - y); });

return thrust::reduce(thrust::device, unnecessarily_materialized_diff.begin(),
                      unnecessarily_materialized_diff.end(), 0.0f, thrust::maximum<float>{});`}</Code>
      <p>
        The variable&apos;s name gives the problem away. Every difference is written to memory and then read straight
        back, so the job makes 4 memory accesses per element when 2 would do. The fix is an <strong>iterator</strong>{' '}
        that works the values out as they are asked for, so they never touch memory. A <code>zip_iterator</code> pairs
        up <code>a[i]</code> and <code>b[i]</code>, a <code>transform_iterator</code> turns each pair into its
        difference, and <code>reduce</code> reads from that as if it were an array:
      </p>
      <Code
        file="the course · optimized-max-diff.cpp"
        lang="cpp"
      >{`auto zip = thrust::make_zip_iterator(a.begin(), b.begin());
auto transform = thrust::make_transform_iterator(zip, [] __host__ __device__ (thrust::tuple<float, float> t) {
    return abs(thrust::get<0>(t) - thrust::get<1>(t));
});

return thrust::reduce(thrust::device, transform, transform + a.size(), 0.0f, thrust::maximum<float>{});`}</Code>

      <FusionDemo />

      <p>
        Since the job is memory bound, half the bytes should take half the time, and it does. On 2<sup>28</sup> floats
        the two-pass version took {MAXDIFF.naive} ms and the fused one {MAXDIFF.fused} ms: a speed-up of{' '}
        {(MAXDIFF.naive / MAXDIFF.fused).toFixed(2)}×, just what counting the accesses predicts. (If the temporary array
        is allocated inside the timing, as in the course&apos;s version, the two-pass time is {MAXDIFF.naiveWithAlloc}{' '}
        ms.) Combining steps so that intermediate results never reach memory is called <strong>kernel fusion</strong>,
        and it comes back in my assessment. Thrust has more of these iterators: a <code>counting_iterator</code>{' '}
        produces 0, 1, 2, … without storing them, and a <code>discard_iterator</code> throws away output you don&apos;t
        need.
      </p>

      <h2 id="parallel">Parallel isn&apos;t automatic</h2>
      <p>
        Using a parallel algorithm doesn&apos;t make everything inside it parallel. The course shows this by summing
        each row of a grid of 16 very long rows, 16,777,216 cells each. A first attempt uses{' '}
        <code>thrust::tabulate</code>, which calls a function once per output, so once per row:
      </p>
      <Code
        file="the course · naive-segmented-sum.cpp"
        lang="cpp"
      >{`thrust::tabulate(thrust::device, sums.begin(), sums.end(), [=] __host__ __device__ (int row_id) {
    float sum = 0;
    for (int i = 0; i < width; i++) {
        sum += d_temp_ptr[row_id * width + i];
    }
    return sum;
});`}</Code>
      <p>
        That makes 16 GPU threads, each running a loop of 16.7 million steps one after another, while thousands of cores
        sit idle. A better measure than time here is <strong>throughput</strong>: the bytes processed per second,
        compared with the 672 GB/s the memory can deliver. <code>thrust::reduce_by_key</code> sums runs of values that
        share a key, and spreads the whole grid over the GPU. Its first version stores a row number for every cell,
        which means reading those keys too; the course&apos;s exercise computes them with a{' '}
        <code>transform_iterator</code> over a <code>counting_iterator</code> instead (<code>i / width</code>):
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Row sums of a 1 GiB grid</th>
              <th>Time</th>
              <th>Throughput</th>
              <th>Of the peak</th>
            </tr>
          </thead>
          <tbody>
            {SEGSUM.map((s) => (
              <tr key={s.id}>
                <td>{s.label}</td>
                <td>{s.ms} ms</td>
                <td>{s.gbs} GB/s</td>
                <td>{((s.gbs / 672) * 100).toFixed(s.gbs < 10 ? 1 : 0)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        The same sums went from using less than half a percent of the GPU&apos;s memory bandwidth to 71% of it, almost
        200 times faster, without writing anything more complicated than a library call.
      </p>

      <h2 id="async">Not waiting: asynchrony and streams</h2>
      <p>
        The second part of the course is about time instead of space. Parallelism keeps the GPU&apos;s cores busy; the
        question now is whether the CPU and GPU are ever both busy at once. Every Thrust algorithm waits for the GPU to
        finish before it returns, so while the GPU computes, the CPU does nothing. <strong>CUB</strong>, the library
        Thrust is built on, can return as soon as the work is queued. Timing one heat step from the CPU shows the
        difference plainly:
      </p>
      <div className="bp-table">
        <table>
          <thead>
            <tr>
              <th>Grid</th>
              <th>Thrust</th>
              <th>CUB</th>
              <th>CUB + cudaDeviceSynchronize()</th>
            </tr>
          </thead>
          <tbody>
            {ASYNC.map((a) => (
              <tr key={a.size}>
                <td>{a.size.toLocaleString('en-US')}²</td>
                <td>{a.thrust} ms</td>
                <td>{a.cub} ms</td>
                <td>{a.cubSync} ms</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Thrust&apos;s time grows with the grid. CUB&apos;s stays in the microseconds, because the CPU&apos;s timer stops
        as soon as the work is queued, long before the GPU finishes it. <code>cudaDeviceSynchronize()</code> makes the
        CPU wait for the GPU, and with it CUB takes about as long as Thrust. Being able to separate <em>starting</em>{' '}
        work from <em>waiting</em> for it is what lets the CPU do something useful in between.
      </p>
      <p>
        The simulator&apos;s main loop is a good place to use that. Each time round, it copies the grid to the CPU,
        writes it to disk, and runs 750 steps on the GPU. With CUB, the disk write can happen while the GPU runs the
        next steps. Then two more pieces finish the job:
      </p>
      <ul>
        <li>
          <strong>Streams.</strong> A <em>CUDA stream</em> is a queue of GPU work that runs in order. Everything so far
          went into the default stream, so a copy and the steps after it ran strictly one after the other. Work in two
          different streams can overlap, so the copy to the CPU goes into a stream of its own with{' '}
          <code>cudaMemcpyAsync</code>, which takes raw pointers, a size in bytes and a direction. The grid is first
          copied into a spare GPU buffer, which takes a fraction of a millisecond, so the next steps can carry on
          changing the grid while the buffer crosses to the CPU.
        </li>
        <li>
          <strong>Pinned memory.</strong> The operating system can move ordinary memory around, or out to disk, at any
          moment, so the GPU can&apos;t copy into it directly. CUDA copies through a small <em>pinned</em> buffer, one
          the OS has promised not to move, piece by piece, and the call doesn&apos;t return until it has finished. Put
          the destination in pinned memory to begin with (<code>cudaMallocHost</code>, or the course&apos;s{' '}
          <code>thrust::universal_host_pinned_vector</code>) and the copy really runs alongside the compute.
        </li>
      </ul>

      <StreamsTimeline />

      <p>
        Overlapping the disk write is the big win: it saved between 100 and 245 ms in each of five runs. The last two
        steps are real too (zoom in to see the copy slide under the compute), but on my laptop the copy they hide takes
        only 5 to 9 ms a time, less than the run-to-run variation in how long the GPU takes over its 750 steps, so the
        two stream versions weren&apos;t reliably faster overall than plain CUB. That is worth knowing: once the slow
        parts are hidden, the longest remaining job sets the pace. The course has you look at the same picture with{' '}
        <Ext href="https://developer.nvidia.com/nsight-systems">Nsight Systems</Ext>, NVIDIA&apos;s timeline profiler,
        with NVTX labels marking each phase; I drew mine from CUDA event timestamps instead.
      </p>
      <Code
        file="the simulator loop with two streams and pinned memory, adapted from the course"
        lang="cpp"
      >{`cudaStream_t compute_stream, copy_stream;
cudaStreamCreate(&compute_stream);
cudaStreamCreate(&copy_stream);

for (int write_step = 0; write_step < write_steps; write_step++) {
    thrust::copy(d_prev.begin(), d_prev.end(), d_buffer.begin());     // GPU → GPU: fast
    cudaMemcpyAsync(h_pinned, thrust::raw_pointer_cast(d_buffer.data()),
                    height * width * sizeof(float), cudaMemcpyDeviceToHost, copy_stream);

    for (int compute_step = 0; compute_step < compute_steps; compute_step++) {
        simulate(width, height, d_prev, d_next, compute_stream);       // queued, returns at once
        d_prev.swap(d_next);
    }

    cudaStreamSynchronize(copy_stream);                                // the copy is done...
    store(write_step, height, width, h_pinned);                        // ...so write it while the GPU computes
    cudaStreamSynchronize(compute_stream);
}`}</Code>

      <h2 id="kernels">Writing a kernel</h2>
      <p>
        The third part of the course opens up the libraries. What does CUB actually do to run something on the GPU? It
        launches <strong>kernels</strong>: functions marked <code>__global__</code>, which are called from the host and
        run on the device. A kernel is launched with an extra pair of numbers in triple angle brackets: how many{' '}
        <em>blocks</em> of threads to start, and how many threads in each. Launching is asynchronous, like CUB.
      </p>
      <p>
        The course builds the heat step as a kernel in stages. The first runs on a single thread, which loops over every
        cell. To use more threads, each needs to know which cells are its own, and CUDA gives every thread built-in
        variables to work that out: <code>threadIdx.x</code>, its number within its block; <code>blockIdx.x</code>, its
        block&apos;s number; <code>blockDim.x</code>, the threads per block; and <code>gridDim.x</code>, the number of
        blocks. The final version uses all four:
      </p>
      <Code
        file="the course · grid-kernel.cpp"
        lang="cpp"
      >{`__global__ void grid_kernel(ach::temperature_grid_f in, float *out)
{
    int thread_index = blockDim.x * blockIdx.x + threadIdx.x;
    int number_of_threads = blockDim.x * gridDim.x;

    for (int id = thread_index; id < in.size(); id += number_of_threads) {
        out[id] = ach::compute(id, in);
    }
}

void simulate(ach::temperature_grid_f temp_in, float *temp_out, cudaStream_t stream)
{
    int block_size = 1024;
    int grid_size = cuda::ceil_div(temp_in.size(), block_size);

    grid_kernel<<<grid_size, block_size, 0, stream>>>(temp_in, temp_out);
}`}</Code>
      <p>
        <code>blockDim.x * blockIdx.x + threadIdx.x</code> gives every thread in the launch its own number, and the loop
        makes it step through the cells that many apart. When there are as many threads as cells, each thread does
        exactly one; when there are fewer, it works through several. That pattern is called a{' '}
        <strong>grid-stride loop</strong>. The number of blocks is the cells divided by the block size, rounded{' '}
        <em>up</em> with <code>ceil_div</code>; plain integer division rounds down and leaves the last cells with no
        thread at all. Try all three here:
      </p>

      <ThreadGrid />

      <h2 id="hardware">How a launch meets the hardware</h2>
      <p>
        Why blocks at all, instead of one big pile of threads? Because of how the hardware is built. My laptop&apos;s
        GPU is 46 <strong>streaming multiprocessors</strong> (SMs), each with 128 cores. When a kernel launches, its
        blocks are handed out to the SMs, and a block stays on one SM until all its threads finish. Inside the SM,
        threads are issued in groups of 32 called <strong>warps</strong>, all 32 running the same instruction at once.
        An SM can hold up to 1,536 threads at a time, and while some warps wait for data from memory, it runs others
        that are ready. That is how a GPU hides memory&apos;s slowness: not with big caches, but by always having other
        work to switch to.
      </p>
      <Diagram caption={<>What a launch is made of, and where each part runs, with my laptop&apos;s numbers.</>}>
        <HierarchyDiagram />
      </Diagram>
      <p>
        That explains every step of the course&apos;s progression, which I timed on a 4,096 × 4,096 grid. Pick a row to
        see how it was launched:
      </p>

      <KernelLadder />

      <p>
        A single GPU thread is 60 times slower than one CPU core: on its own, a GPU core is simple and spends most of
        its time waiting for memory. A block of 1,024 threads is 300 times faster than that, but it is still one block,
        on one SM, with the other 45 idle. Only a grid with enough blocks to cover the whole plate reaches every SM.
        Blocks of 256 beat blocks of 1,024 for a reason the occupancy calculator in the CUDA runtime confirms: six
        256-thread blocks fit on an SM at once and fill all 1,536 slots, but only one 1,024-thread block fits, leaving a
        third of them empty. The course suggests starting with 256 threads per block, a multiple of the warp size, and
        this is why. A block can&apos;t have more than 1,024 threads at all; when I asked for 2,048, the launch failed
        with <code>cudaErrorInvalidValue</code>.
      </p>

      <h2 id="atomics">When threads collide</h2>
      <p>
        So far every thread wrote to its own cell. The course&apos;s next job breaks that. A <strong>histogram</strong>{' '}
        of the plate counts how many cells fall in each 10° band, so many threads add to the same few counters. The
        first kernel does it the obvious way, one thread per cell:
      </p>
      <Code
        file="the course · histogram-bug.cpp"
        lang="cpp"
      >{`__global__ void histogram_kernel(cuda::std::span<float> temperatures,
                                 cuda::std::span<int> histogram)
{
    int cell = blockIdx.x * blockDim.x + threadIdx.x;
    int bin = static_cast<int>(temperatures[cell] / bin_width);

    int old_count = histogram[bin];
    int new_count = old_count + 1;
    histogram[bin] = new_count;
}`}</Code>
      <p>
        On the course&apos;s grid of 4,194,304 cells, my run of this kernel counted 594 of them. Adding one is three
        steps, read, add and write, and when two threads do them at the same time, both can read the same old value and
        one increment is lost. This is a <strong>data race</strong>. Try it:
      </p>

      <RaceDemo />

      <p>
        The fix is an <strong>atomic</strong> operation: one the hardware carries out as a single, indivisible step.
        Wrapping the counter in <code>cuda::std::atomic_ref</code> and calling <code>fetch_add(1)</code> reads it, adds
        one and writes it back with no chance for another thread to get in between. With that, the histogram adds up to
        exactly 4,194,304.
      </p>

      <h2 id="shared">Private histograms and shared memory</h2>
      <p>
        Correct, but slow: millions of atomics on the same ten counters have to take turns, and on this plate 93% of the
        cells fall in the same bin. The course&apos;s answer is to give each block its own private histogram, counted by
        just its 256 threads, and merge the blocks&apos; histograms at the end. That brings two new ideas.
      </p>
      <p>
        <strong>Synchronizing a block.</strong> The merge reads the block&apos;s histogram, so every thread in the block
        must have finished counting first. Nothing guarantees that: threads in a block run independently, and some can
        finish the whole kernel before others start. <code>__syncthreads()</code> is a barrier; no thread in the block
        passes it until every thread has reached it. Atomics also have a <strong>scope</strong>: who can see them. The
        default, system scope, covers the CPU and other GPUs. A block&apos;s private histogram is only ever touched by
        that block, so <code>cuda::thread_scope_block</code> promises enough, for less.
      </p>
      <p>
        <strong>Shared memory.</strong> Each SM has a small, fast memory next to its cores, which it shares with its L1
        cache: 100 KB per SM on my laptop. A variable declared <code>__shared__</code> lives there, one copy per block,
        visible to all of that block&apos;s threads. The private histograms never need to leave the SM, so that is where
        they belong:
      </p>
      <Code
        file="the course · the shared-memory histogram"
        lang="cpp"
      >{`__global__ void histogram_kernel(cuda::std::span<float> temperatures, cuda::std::span<int> histogram)
{
    __shared__ int block_histogram[10];
    if (threadIdx.x < 10) block_histogram[threadIdx.x] = 0;
    __syncthreads();

    int cell = blockIdx.x * blockDim.x + threadIdx.x;
    int bin = static_cast<int>(temperatures[cell] / 10);
    cuda::atomic_ref<int, cuda::thread_scope_block> block_ref(block_histogram[bin]);
    block_ref.fetch_add(1);
    __syncthreads();

    if (threadIdx.x < 10) {
        cuda::atomic_ref<int, cuda::thread_scope_device> ref(histogram[threadIdx.x]);
        ref.fetch_add(block_histogram[threadIdx.x]);
    }
}`}</Code>

      <HistogramLab />

      <p>
        Each idea pays off. A private histogram per block cuts the time by eight, because 256 threads contend for a
        counter instead of four million. Keeping it in shared memory cuts it by three again. One more detail I found
        while measuring: <code>atomic_ref</code> defaults to the strictest memory ordering, and asking for{' '}
        <code>memory_order_relaxed</code> instead, which is all a counter needs, made the shared-memory version about
        20% faster. CUB&apos;s block histogram is faster still.
      </p>

      <h2 id="cooperative">Cooperative algorithms</h2>
      <p>
        That last step is the course&apos;s final point. Once I started writing kernels, I wrote everything in them from
        scratch, but NVIDIA has libraries for <em>inside</em> kernels too. The course sorts algorithms into three kinds.
        A <strong>sequential</strong> algorithm, like <code>std::transform</code>, is called by one thread and run by
        it. A <strong>parallel</strong> algorithm, like Thrust&apos;s and CUB&apos;s, is called by one thread and run by
        many. A <strong>cooperative</strong> algorithm is called by many threads together, each bringing part of the
        input, and they work it out as a team. CUB&apos;s block-level algorithms are cooperative. Here is a block of
        threads summing their numbers:
      </p>
      <Code file="the course · block-sum.cpp" lang="cpp">{`constexpr int block_threads = 128;

__global__ void block_sum()
{
    using block_reduce_t = cub::BlockReduce<int, block_threads>;
    using storage_t = block_reduce_t::TempStorage;

    __shared__ storage_t storage;
    int block_sum = block_reduce_t(storage).Sum(threadIdx.x);

    if (threadIdx.x == 0) {
        printf("block sum = %d\\n", block_sum);
    }
}`}</Code>
      <p>
        The threads need somewhere to pass values to each other, so the algorithm takes temporary storage, which the
        kernel puts in shared memory. Two rules come with it. Every thread in the block must make the call, since it has
        barriers inside and one missing thread would leave the rest waiting forever. And only thread 0 gets the answer.
        The course draws what happens inside as a tree, and this is that model:
      </p>

      <ReduceSteps />

      <p>
        CUB&apos;s real implementation is cleverer than this (it sums within each warp first, by passing values directly
        between the threads&apos; registers), but the shape of the work is the same: half the threads drop out each
        round, so a block of 256 needs only eight rounds to sum 256 values.
      </p>

      <h2 id="maxwell">The assessment: Maxwell&apos;s equations</h2>
      <p>
        The certificate comes from a coding assessment at the end of the course. Mine was a simulator of Maxwell&apos;s
        equations, which describe how electric and magnetic fields change each other and so how electromagnetic waves
        travel. The simulator follows a wave spreading out across a 2D grid, and it came with a working CPU version that
        processed about 197 million cells a second. The job was to move it to the GPU and beat a throughput target of
        about 4.15 billion cells a second. <Ext href={MAXWELL}>My solution is on GitHub</Ext>.
      </p>
      <p>
        Every step of the simulation updates four fields, each cell from its neighbours, much like the heat step: the
        magnetic field from differences in the electric field, then the electric field from differences in the magnetic
        one. Each update became a Thrust algorithm, and the differences are worked out with exactly the
        zip-and-transform iterators from the fusion section, so they never go to memory:
      </p>
      <Code
        file="maxwell.cu"
        lang="cpp"
      >{`void update_hx(int n, float dx, float dy, float dt, thrust::device_vector<float> &hx,
               thrust::device_vector<float> &ez) {

  auto ez_zip = thrust::make_zip_iterator(ez.begin() + n, ez.begin());
  auto ez_transform = thrust::make_transform_iterator(ez_zip, []__host__ __device__(thrust::tuple<float, float> t){
    return thrust::get<0>(t) - thrust::get<1>(t);
  });

  thrust::transform(thrust::device, hx.begin(), hx.end() - n, ez_transform, hx.begin(),
  [dt, dx, dy] __host__ __device__ (float h, float cex) {
    return h - dli::C0 * dt / 1.3f * cex / dy;
  });
}`}</Code>
      <p>
        <code>ez.begin() + n</code> is the same array shifted by one row, since the grid is <code>n</code> cells wide.
        Zipping it with the unshifted array pairs every cell with the one below it, so the transform iterator yields the
        change in the electric field from row to row. The other updates follow the same pattern, and the electric field
        update uses <code>thrust::for_each</code> over a <code>counting_iterator</code> of cell numbers, since it needs
        neighbours in both directions. All four run in a loop for every time step.
      </p>
      <p>
        My version reached about <strong>4.89 billion cells a second</strong>, against the target of 4.15 billion: about
        25 times the CPU version. Those runs were on the course&apos;s own cloud GPU, not my laptop.
      </p>
      <p>
        The last piece used a cooperative algorithm. Writing the whole grid to disk at full resolution is more detail
        than a picture needs, so the simulator shrinks it first: it splits the grid into square tiles and stores each
        tile&apos;s average. I gave each tile one block, with one thread per cell, and averaged with{' '}
        <code>cub::BlockReduce</code>:
      </p>
      <Code file="coarse.cu" lang="cpp">{`__global__ void kernel(dli::temperature_grid_f fine,
                       dli::temperature_grid_f coarse) {
  int coarse_row = blockIdx.x / coarse.extent(1);
  int coarse_col = blockIdx.x % coarse.extent(1);
  int row = threadIdx.x / dli::tile_size;
  int col = threadIdx.x % dli::tile_size;
  int fine_row = coarse_row * dli::tile_size + row;
  int fine_col = coarse_col * dli::tile_size + col;

  float thread_value = fine(fine_row, fine_col);

  using block_reduce_t = cub::BlockReduce<float, dli::block_threads>;
  using storage_t = block_reduce_t::TempStorage;
  __shared__ storage_t storage;
  float block_sum = block_reduce_t(storage).Sum(thread_value);
  float block_average = block_sum / (dli::tile_size * dli::tile_size);

  if (threadIdx.x == 0) {
    coarse(coarse_row, coarse_col) = block_average;
  }
}`}</Code>
      <p>
        <code>blockIdx.x</code> picks the tile and <code>threadIdx.x</code> the cell within it; the block sums its tile
        cooperatively, and thread 0, the only one holding the sum, writes the average. With the averaging included, the
        simulator ran at about 4.90 billion cells a second.
      </p>
      <Gallery>
        <Shot
          src="/blog/cuda/maxwell-fine.png"
          w={744}
          h={660}
          alt="A red and blue ring, sharply drawn, spreading out from the centre of a square grid about 1,000 cells across"
        >
          <b>My simulator, full resolution</b> · the wave as a ring spreading from the centre of the grid.
        </Shot>
        <Shot
          src="/blog/cuda/maxwell-coarse.png"
          w={685}
          h={646}
          alt="The same ring drawn in coarse square blocks on a grid 64 cells across"
        >
          <b>After the coarsening kernel</b> · the same ring, 64 tiles across: one block of threads per tile.
        </Shot>
      </Gallery>

      <h2 id="summary">What I took from it</h2>
      <p>The course&apos;s ideas fit on one list, and every one of them showed up in the measurements:</p>
      <ul>
        <li>
          <strong>Say where code runs and where data lives.</strong> Nothing reaches the GPU by itself, and data that
          drifts between CPU and GPU memory costs more than the work done on it.
        </li>
        <li>
          <strong>Start from the libraries.</strong> Thrust and CUB turned the heat step into a one-line GPU call, and
          my hand-written kernel only just matched CUB&apos;s.
        </li>
        <li>
          <strong>Count the bytes.</strong> Most GPU code is memory bound. Fusing two passes into one halved the time,
          exactly as counting the accesses said it would.
        </li>
        <li>
          <strong>Look for hidden serial work.</strong> A parallel call around a serial loop used less than half a
          percent of the GPU.
        </li>
        <li>
          <strong>Don&apos;t wait.</strong> Asynchronous launches and streams let the CPU, the GPU and the copies work
          at the same time.
        </li>
        <li>
          <strong>Give the hardware enough threads, in the right shape.</strong> One block can only ever use one SM;
          blocks of 256 filled each SM where blocks of 1,024 couldn&apos;t.
        </li>
        <li>
          <strong>Keep shared data close and contention low.</strong> Atomics fix races, private copies in shared memory
          make them cheap, and cooperative algorithms do it for you.
        </li>
      </ul>
      <p>
        If you want to learn it the same way, <Ext href={HUB}>the notebooks are free to run</Ext> on Google Colab or on
        your own NVIDIA GPU, and <a href="/blog/cuda/bench.cu">my benchmark program</a> will time each example on your
        hardware.
      </p>
    </>
  );
}
