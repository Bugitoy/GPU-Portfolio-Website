// Benchmarks of the examples from NVIDIA's CUDA C++ course (github.com/NVIDIA/accelerated-computing-hub, under
// tutorials/cuda-cpp), written for my blog post "How CUDA works". Prints one JSON object per line.
//
//   build:  nvcc -O3 -std=c++20 --extended-lambda -arch=native bench.cu -o bench
//           (on Windows, from a Visual Studio developer prompt, and add -Xcompiler "/Zc:preprocessor")
//   run:    bench <folder for the scratch files> [device|copy|heat|async|maxdiff|segsum|atomics|streams|managed]
//
// The streams and managed experiments write files of up to 64 MB into that folder.
#include <algorithm>
#include <chrono>
#include <cstdio>
#include <cstring>
#include <fstream>
#include <string>
#include <vector>

#include <cub/cub.cuh>
#include <cuda/atomic>
#include <cuda/std/atomic>
#include <cuda/std/mdspan>
#include <cuda/std/span>
#include <thrust/copy.h>
#include <thrust/device_vector.h>
#include <thrust/execution_policy.h>
#include <thrust/fill.h>
#include <thrust/functional.h>
#include <thrust/host_vector.h>
#include <thrust/iterator/counting_iterator.h>
#include <thrust/iterator/discard_iterator.h>
#include <thrust/iterator/transform_iterator.h>
#include <thrust/iterator/zip_iterator.h>
#include <thrust/reduce.h>
#include <thrust/sequence.h>
#include <thrust/tabulate.h>
#include <thrust/transform.h>
#include <thrust/tuple.h>
#include <thrust/universal_vector.h>

using clk = std::chrono::high_resolution_clock;
static double ms_since(clk::time_point a) { return std::chrono::duration<double, std::milli>(clk::now() - a).count(); }
#define CK(x)                                                                                                          \
  do {                                                                                                                 \
    cudaError_t e = (x);                                                                                               \
    if (e != cudaSuccess) {                                                                                            \
      std::printf("CUDA error %s at %d\n", cudaGetErrorString(e), __LINE__);                                          \
      std::exit(1);                                                                                                    \
    }                                                                                                                  \
  } while (0)

using grid_f = cuda::std::mdspan<float, cuda::std::dextents<int, 2>>;

__host__ __device__ inline float compute(int id, grid_f t) {
  int h = t.extent(0), w = t.extent(1);
  int c = id % w, r = id / w;
  if (r > 0 && c > 0 && r < h - 1 && c < w - 1) {
    float dx = t(r, c - 1) - 2 * t(r, c) + t(r, c + 1);
    float dy = t(r - 1, c) - 2 * t(r, c) + t(r + 1, c);
    return t(r, c) + 0.2f * (dx + dy);
  }
  return t(r, c);
}

// ---- kernels from section 3.2 -----------------------------------------------------------------------------------
__global__ void single_range(grid_f in, float *out, int begin, int end) {
  for (int id = begin; id < end; id++) out[id] = compute(id, in);
}
__global__ void block_range(grid_f in, float *out, int begin, int end) {
  for (int id = begin + threadIdx.x; id < end; id += blockDim.x) out[id] = compute(id, in);
}
__global__ void grid_kernel(grid_f in, float *out) {
  int i = blockDim.x * blockIdx.x + threadIdx.x, n = blockDim.x * gridDim.x;
  for (int id = i; id < in.size(); id += n) out[id] = compute(id, in);
}
__global__ void noop() {}

struct Timer {
  cudaEvent_t a, b;
  Timer() { cudaEventCreate(&a), cudaEventCreate(&b); }
  void start(cudaStream_t s = 0) { cudaEventRecord(a, s); }
  float stop(cudaStream_t s = 0) {
    cudaEventRecord(b, s);
    cudaEventSynchronize(b);
    float m;
    cudaEventElapsedTime(&m, a, b);
    return m;
  }
};

template <class F> float median_ms(F f, int reps = 7) {
  f(); // warm up
  std::vector<float> v;
  for (int i = 0; i < reps; i++) v.push_back(f());
  std::sort(v.begin(), v.end());
  return v[v.size() / 2];
}

static void heat_init(std::vector<float> &h, int height, int width, float lo, float hi) {
  std::fill(h.begin(), h.end(), lo);
  std::fill(h.begin(), h.begin() + width, hi);
  std::fill(h.end() - width, h.end(), hi);
}

// ---- E0: the device ---------------------------------------------------------------------------------------------
void device_info() {
  cudaDeviceProp p;
  cudaGetDeviceProperties(&p, 0);
  int clk_khz = 0;
  cudaDeviceGetAttribute(&clk_khz, cudaDevAttrMemoryClockRate, 0);
  std::printf("{\"exp\":\"device\",\"name\":\"%s\",\"sms\":%d,\"warp\":%d,\"maxThreadsPerBlock\":%d,"
              "\"maxThreadsPerSM\":%d,\"smemPerBlockKB\":%zu,\"smemPerSMKB\":%zu,\"l2MB\":%d,\"memGB\":%.1f,"
              "\"peakGBs\":%.1f,\"cc\":\"%d.%d\"}\n",
              p.name, p.multiProcessorCount, p.warpSize, p.maxThreadsPerBlock, p.maxThreadsPerMultiProcessor,
              p.sharedMemPerBlock / 1024, p.sharedMemPerMultiprocessor / 1024, p.l2CacheSize / (1024 * 1024),
              p.totalGlobalMem / 1e9, 2.0 * clk_khz * 1000 * p.memoryBusWidth / 8 / 1e9, p.major, p.minor);
}

// ---- E1: one heat step, from one thread to the whole grid -------------------------------------------------------
void heat_kernels() {
  const int H = 4096, W = 4096, N = H * W;
  std::vector<float> h(N), h_out(N);
  heat_init(h, H, W, 15, 90);
  thrust::device_vector<float> d_in(h.begin(), h.end()), d_out(N);
  grid_f in(thrust::raw_pointer_cast(d_in.data()), H, W);
  float *out = thrust::raw_pointer_cast(d_out.data());
  Timer t;
  auto report = [&](const char *name, double ms) {
    std::printf("{\"exp\":\"heat\",\"name\":\"%s\",\"ms\":%.4f,\"cellsPerSec\":%.4g}\n", name, ms, N / (ms / 1e3));
  };

  { // one CPU core
    grid_f hin(h.data(), H, W);
    auto f = [&] {
      auto a = clk::now();
      for (int id = 0; id < N; id++) h_out[id] = compute(id, hin);
      return (float)ms_since(a);
    };
    report("cpu-1-core", median_ms(f, 3));
  }
  // one GPU thread, and one block of 2 threads: split into launches of 1M cells so no launch trips the watchdog
  auto chunked = [&](int threads) {
    float total = 0;
    for (int b = 0; b < N; b += 1 << 20) {
      t.start();
      if (threads == 1) single_range<<<1, 1>>>(in, out, b, std::min(N, b + (1 << 20)));
      else block_range<<<1, threads>>>(in, out, b, std::min(N, b + (1 << 20)));
      total += t.stop();
    }
    return total;
  };
  report("gpu-1-thread", chunked(1));
  report("gpu-1-block-2", chunked(2));
  for (int threads : {32, 256, 1024}) {
    auto f = [&] {
      t.start();
      block_range<<<1, threads>>>(in, out, 0, N);
      return t.stop();
    };
    std::string n = "gpu-1-block-" + std::to_string(threads);
    report(n.c_str(), median_ms(f, 3));
  }
  { // too many threads in a block
    block_range<<<1, 2048>>>(in, out, 0, N);
    cudaError_t e = cudaGetLastError();
    std::printf("{\"exp\":\"heat-2048\",\"error\":\"%s\",\"name\":\"%s\"}\n", cudaGetErrorString(e),
                cudaGetErrorName(e));
  }
  for (int bs : {256, 1024}) {
    auto f = [&] {
      t.start();
      grid_kernel<<<cuda::ceil_div(N, bs), bs>>>(in, out);
      return t.stop();
    };
    std::string n = "gpu-grid-" + std::to_string(bs);
    report(n.c_str(), median_ms(f));
  }
  for (int bs : {256, 1024}) { // how many blocks of this size fit on one SM at once
    int blocks = 0;
    cudaOccupancyMaxActiveBlocksPerMultiprocessor(&blocks, grid_kernel, bs, 0);
    std::printf("{\"exp\":\"occupancy\",\"blockSize\":%d,\"blocksPerSM\":%d,\"threadsPerSM\":%d}\n", bs, blocks,
                blocks * bs);
  }
  auto op = [in] __host__ __device__(int id) { return compute(id, in); };
  report("thrust-tabulate", median_ms([&] {
           t.start();
           thrust::tabulate(thrust::device, d_out.begin(), d_out.end(), op);
           return t.stop();
         }));
  report("cub-transform", median_ms([&] {
           t.start();
           cub::DeviceTransform::Transform(thrust::make_counting_iterator(0), out, N, op);
           return t.stop();
         }));
  // sanity: the grid kernel matches the CPU
  grid_kernel<<<cuda::ceil_div(N, 256), 256>>>(in, out);
  thrust::host_vector<float> back = d_out;
  int bad = 0;
  for (int i = 0; i < N; i++) bad += std::abs(back[i] - h_out[i]) > 1e-4f;
  std::printf("{\"exp\":\"heat-check\",\"mismatches\":%d}\n", bad);
}

// ---- E2: Thrust is synchronous, CUB is not (section 2.2) ---------------------------------------------------------
void sync_vs_async() {
  for (int size = 1024; size <= 16384; size *= 2) {
    thrust::device_vector<float> a((size_t)size * size, 15.f), b((size_t)size * size);
    grid_f in(thrust::raw_pointer_cast(a.data()), size, size);
    auto op = [in] __host__ __device__(int id) { return compute(id, in); };
    // warm up both
    thrust::tabulate(thrust::device, b.begin(), b.end(), op);
    cub::DeviceTransform::Transform(thrust::make_counting_iterator(0), b.begin(), size * size, op);
    cudaDeviceSynchronize();
    auto t0 = clk::now();
    thrust::tabulate(thrust::device, b.begin(), b.end(), op);
    double thrust_ms = ms_since(t0);
    t0 = clk::now();
    cub::DeviceTransform::Transform(thrust::make_counting_iterator(0), b.begin(), size * size, op);
    double cub_ms = ms_since(t0);
    cudaDeviceSynchronize();
    double cub_sync_ms = ms_since(t0);
    std::printf("{\"exp\":\"async\",\"size\":%d,\"thrust\":%.4f,\"cub\":%.4f,\"cubSync\":%.4f}\n", size, thrust_ms,
                cub_ms, cub_sync_ms);
  }
}

// ---- E3: fusing with fancy iterators (section 1.3) --------------------------------------------------------------
void max_diff() {
  const size_t n = 1u << 28;
  thrust::device_vector<float> a(n), b(n), diff(n);
  thrust::sequence(a.begin(), a.end());
  thrust::sequence(b.rbegin(), b.rend());
  Timer t;
  auto absdiff = [] __host__ __device__(float x, float y) { return fabsf(x - y); };
  float naive_alloc = median_ms([&] {
    t.start();
    thrust::device_vector<float> tmp(n);
    thrust::transform(thrust::device, a.begin(), a.end(), b.begin(), tmp.begin(), absdiff);
    thrust::reduce(thrust::device, tmp.begin(), tmp.end(), 0.f, cuda::maximum<float>{});
    return t.stop();
  }, 3);
  float naive = median_ms([&] {
    t.start();
    thrust::transform(thrust::device, a.begin(), a.end(), b.begin(), diff.begin(), absdiff);
    thrust::reduce(thrust::device, diff.begin(), diff.end(), 0.f, cuda::maximum<float>{});
    return t.stop();
  });
  float result = 0;
  float fused = median_ms([&] {
    t.start();
    auto zip = thrust::make_zip_iterator(a.begin(), b.begin());
    auto tr = thrust::make_transform_iterator(
        zip, [] __host__ __device__(thrust::tuple<float, float> p) { return fabsf(thrust::get<0>(p) - thrust::get<1>(p)); });
    result = thrust::reduce(thrust::device, tr, tr + n, 0.f, cuda::maximum<float>{});
    return t.stop();
  });
  std::printf("{\"exp\":\"maxdiff\",\"n\":%zu,\"naiveWithAlloc\":%.3f,\"naive\":%.3f,\"fused\":%.3f,\"result\":%g}\n", n,
              naive_alloc, naive, fused, result);
}

// ---- E4: serial work hiding inside a parallel algorithm (section 1.5) -------------------------------------------
void segmented_sum() {
  const int H = 16, W = 16777216;
  const size_t N = (size_t)H * W;
  thrust::device_vector<float> temp(N, 15.f);
  thrust::fill(temp.begin(), temp.begin() + W, 90.f);
  thrust::device_vector<float> sums(H);
  thrust::device_vector<int> keys(N);
  thrust::tabulate(keys.begin(), keys.end(), [W] __host__ __device__(int i) { return i / W; });
  const float *p = thrust::raw_pointer_cast(temp.data());
  Timer t;
  double gb = N * sizeof(float) / 1e9;
  auto rep = [&](const char *name, float ms) {
    std::printf("{\"exp\":\"segsum\",\"name\":\"%s\",\"ms\":%.3f,\"GBs\":%.2f}\n", name, ms, gb / (ms / 1e3));
  };
  rep("tabulate-loop", median_ms([&] {
        t.start();
        thrust::tabulate(thrust::device, sums.begin(), sums.end(), [=] __host__ __device__(int row) {
          float s = 0;
          for (int i = 0; i < W; i++) s += p[(size_t)row * W + i];
          return s;
        });
        return t.stop();
      }, 3));
  rep("reduce-by-key", median_ms([&] {
        t.start();
        thrust::reduce_by_key(thrust::device, keys.begin(), keys.end(), temp.begin(), thrust::make_discard_iterator(),
                              sums.begin());
        return t.stop();
      }));
  rep("reduce-by-key-iterator", median_ms([&] {
        t.start();
        auto k = thrust::make_transform_iterator(thrust::make_counting_iterator(0),
                                                 [W] __host__ __device__(int i) { return i / W; });
        thrust::reduce_by_key(thrust::device, k, k + N, temp.begin(), thrust::make_discard_iterator(), sums.begin());
        return t.stop();
      }));
  thrust::host_vector<float> s = sums;
  std::printf("{\"exp\":\"segsum-check\",\"row0\":%g,\"row1\":%g}\n", s[0], s[1]);
}

// ---- E5: atomics and the histogram (sections 3.3 to 3.6) --------------------------------------------------------
__global__ void count_racy(int *c) {
  int old = c[0];
  c[0] = old + 1;
}
__global__ void count_atomic(int *c) { cuda::std::atomic_ref<int>(c[0]).fetch_add(1); }

constexpr float bin_width = 10;
__global__ void hist_racy(cuda::std::span<float> t, cuda::std::span<int> h) {
  int cell = blockIdx.x * blockDim.x + threadIdx.x;
  int bin = (int)(t[cell] / bin_width);
  int old = h[bin];
  h[bin] = old + 1;
}
__global__ void hist_global_atomic(cuda::std::span<float> t, cuda::std::span<int> h) {
  int cell = blockIdx.x * blockDim.x + threadIdx.x;
  int bin = (int)(t[cell] / bin_width);
  cuda::std::atomic_ref<int>(h[bin]).fetch_add(1);
}
template <cuda::thread_scope Scope>
__global__ void hist_private_global(cuda::std::span<float> t, cuda::std::span<int> blocks, cuda::std::span<int> h) {
  auto mine = blocks.subspan(blockIdx.x * h.size(), h.size());
  int cell = blockIdx.x * blockDim.x + threadIdx.x;
  int bin = (int)(t[cell] / bin_width);
  cuda::atomic_ref<int, Scope>(mine[bin]).fetch_add(1);
  __syncthreads();
  if (threadIdx.x < 10) cuda::atomic_ref<int, cuda::thread_scope_device>(h[threadIdx.x]).fetch_add(mine[threadIdx.x]);
}
__global__ void hist_shared(cuda::std::span<float> t, cuda::std::span<int> h) {
  __shared__ int bh[10];
  if (threadIdx.x < 10) bh[threadIdx.x] = 0;
  __syncthreads();
  int cell = blockIdx.x * blockDim.x + threadIdx.x;
  int bin = (int)(t[cell] / bin_width);
  cuda::atomic_ref<int, cuda::thread_scope_block>(bh[bin]).fetch_add(1);
  __syncthreads();
  if (threadIdx.x < 10) cuda::atomic_ref<int, cuda::thread_scope_device>(h[threadIdx.x]).fetch_add(bh[threadIdx.x]);
}
__global__ void hist_shared_relaxed(cuda::std::span<float> t, cuda::std::span<int> h) {
  __shared__ int bh[10];
  if (threadIdx.x < 10) bh[threadIdx.x] = 0;
  __syncthreads();
  int cell = blockIdx.x * blockDim.x + threadIdx.x;
  int bin = (int)(t[cell] / bin_width);
  cuda::atomic_ref<int, cuda::thread_scope_block>(bh[bin]).fetch_add(1, cuda::std::memory_order_relaxed);
  __syncthreads();
  if (threadIdx.x < 10)
    cuda::atomic_ref<int, cuda::thread_scope_device>(h[threadIdx.x])
        .fetch_add(bh[threadIdx.x], cuda::std::memory_order_relaxed);
}
__global__ void hist_cub(cuda::std::span<float> t, cuda::std::span<int> h) {
  __shared__ int bh[10];
  int cell = blockIdx.x * blockDim.x + threadIdx.x;
  int bins[1] = {(int)(t[cell] / bin_width)};
  using hist_t = cub::BlockHistogram<int, 256, 1, 10, cub::BLOCK_HISTO_ATOMIC>;
  __shared__ typename hist_t::TempStorage tmp;
  hist_t(tmp).Histogram(bins, bh);
  __syncthreads();
  if (threadIdx.x < 10) cuda::atomic_ref<int, cuda::thread_scope_device>(h[threadIdx.x]).fetch_add(bh[threadIdx.x]);
}

void atomics() {
  thrust::device_vector<int> c(1);
  for (int racy = 1; racy >= 0; racy--) {
    c[0] = 0;
    if (racy) count_racy<<<42, 256>>>(thrust::raw_pointer_cast(c.data()));
    else count_atomic<<<42, 256>>>(thrust::raw_pointer_cast(c.data()));
    cudaDeviceSynchronize();
    std::printf("{\"exp\":\"counter\",\"racy\":%d,\"expected\":%d,\"observed\":%d}\n", racy, 42 * 256, (int)c[0]);
  }

  // the course's grid: 1024 x 4096, rows 0 and 1023 at 99, the rest at 0, then 1200 heat steps
  const int H = 1024, W = 4096, N = H * W;
  std::vector<float> h0(N);
  heat_init(h0, H, W, 0, 99);
  thrust::device_vector<float> a(h0.begin(), h0.end()), b(N);
  for (int s = 0; s < 1200; s++) {
    grid_kernel<<<cuda::ceil_div(N, 256), 256>>>(grid_f(thrust::raw_pointer_cast(a.data()), H, W),
                                                 thrust::raw_pointer_cast(b.data()));
    a.swap(b);
  }
  cudaDeviceSynchronize();
  cuda::std::span<float> temps(thrust::raw_pointer_cast(a.data()), N);
  thrust::device_vector<int> hist(10);
  cuda::std::span<int> hs(thrust::raw_pointer_cast(hist.data()), 10);
  const int grid = N / 256;
  thrust::device_vector<int> blocks(grid * 10);
  cuda::std::span<int> bs(thrust::raw_pointer_cast(blocks.data()), grid * 10);
  Timer t;
  auto run = [&](const char *name, auto launch) {
    float ms = median_ms([&] {
      thrust::fill(hist.begin(), hist.end(), 0);
      thrust::fill(blocks.begin(), blocks.end(), 0);
      cudaDeviceSynchronize();
      t.start();
      launch();
      return t.stop();
    });
    thrust::host_vector<int> r = hist;
    long total = 0;
    std::printf("{\"exp\":\"hist\",\"name\":\"%s\",\"ms\":%.4f,\"bins\":[", name, ms);
    for (int i = 0; i < 10; i++) std::printf("%s%d", i ? "," : "", r[i]), total += r[i];
    std::printf("],\"total\":%ld,\"expected\":%d}\n", total, N);
  };
  run("racy", [&] { hist_racy<<<grid, 256>>>(temps, hs); });
  run("global-atomic", [&] { hist_global_atomic<<<grid, 256>>>(temps, hs); });
  run("private-system", [&] { hist_private_global<cuda::thread_scope_system><<<grid, 256>>>(temps, bs, hs); });
  run("private-block", [&] { hist_private_global<cuda::thread_scope_block><<<grid, 256>>>(temps, bs, hs); });
  run("shared", [&] { hist_shared<<<grid, 256>>>(temps, hs); });
  run("shared-relaxed", [&] { hist_shared_relaxed<<<grid, 256>>>(temps, hs); });
  run("cub-block-histogram", [&] { hist_cub<<<grid, 256>>>(temps, hs); });
}

// ---- E6: overlapping compute, copies and disk writes (sections 2.2 to 2.4) --------------------------------------
struct Seg {
  const char *lane, *what;
  double a, b;
};
void streams(const char *dir) {
  const int H = 2048, W = 8192, N = H * W, writes = 3, steps = 750;
  const size_t bytes = (size_t)N * sizeof(float);
  std::vector<float> h0(N);
  heat_init(h0, H, W, 15, 90);
  thrust::device_vector<float> d_prev(h0.begin(), h0.end()), d_next(N), d_buf(N);
  thrust::host_vector<float> h_pageable(N);
  float *h_pinned;
  CK(cudaMallocHost(&h_pinned, bytes));
  cudaStream_t compute_s, copy_s;
  cudaStreamCreate(&compute_s);
  cudaStreamCreate(&copy_s);
  auto store = [&](int step, const float *data) {
    std::ofstream f(std::string(dir) + "/heat_" + std::to_string(step) + ".bin", std::ios::binary);
    f.write((const char *)&H, 4);
    f.write((const char *)&W, 4);
    f.write((const char *)data, bytes);
  };
  auto launch = [&](cudaStream_t s) {
    grid_f in(thrust::raw_pointer_cast(d_prev.data()), H, W);
    cub::DeviceTransform::Transform(thrust::make_counting_iterator(0), thrust::raw_pointer_cast(d_next.data()), N,
                                    [in] __host__ __device__(int id) { return compute(id, in); }, s);
    d_prev.swap(d_next);
  };

  // the variants take turns, so a laptop warming up and slowing down affects them all alike
  for (int rep = 0; rep < 6; rep++) { // the first pass warms up the disk cache and the allocator
    const char *names[] = {"thrust-sync", "cub-async", "streams-pageable", "streams-pinned"};
    for (int variant = 0; variant < 4; variant++) {
      std::vector<Seg> segs;
      std::vector<std::pair<cudaEvent_t, cudaEvent_t>> evs;
      std::vector<Seg> gpu_pending;
      cudaDeviceSynchronize();
      cudaEvent_t e0;
      cudaEventCreate(&e0);
      cudaEventRecord(e0);
      cudaEventSynchronize(e0);
      auto t0 = clk::now();
      auto now = [&] { return ms_since(t0); };
      auto gpu_seg = [&](const char *lane, const char *what, cudaStream_t s, auto fn) {
        cudaEvent_t a, b;
        cudaEventCreate(&a), cudaEventCreate(&b);
        cudaEventRecord(a, s);
        fn();
        cudaEventRecord(b, s);
        evs.push_back({a, b});
        gpu_pending.push_back({lane, what, 0, 0});
      };
      for (int w = 0; w < writes; w++) {
        if (variant == 0) {
          double a = now();
          thrust::copy(d_prev.begin(), d_prev.end(), h_pageable.begin());
          segs.push_back({"copy", "copy to CPU", a, now()});
          a = now();
          store(w, h_pageable.data());
          segs.push_back({"cpu", "write to disk", a, now()});
          a = now();
          for (int s = 0; s < steps; s++) {
            grid_f in(thrust::raw_pointer_cast(d_prev.data()), H, W);
            thrust::tabulate(thrust::device, d_next.begin(), d_next.end(),
                             [in] __host__ __device__(int id) { return compute(id, in); });
            d_prev.swap(d_next);
          }
          segs.push_back({"gpu", "750 steps", a, now()});
        } else if (variant == 1) {
          double a = now();
          thrust::copy(d_prev.begin(), d_prev.end(), h_pageable.begin());
          segs.push_back({"copy", "copy to CPU", a, now()});
          gpu_seg("gpu", "750 steps", 0, [&] {
            for (int s = 0; s < steps; s++) launch(0);
          });
          a = now();
          store(w, h_pageable.data());
          segs.push_back({"cpu", "write to disk", a, now()});
          cudaDeviceSynchronize();
        } else {
          float *host = variant == 2 ? h_pageable.data() : h_pinned;
          gpu_seg("gpu", "copy to buffer", compute_s, [&] {
            cudaMemcpyAsync(thrust::raw_pointer_cast(d_buf.data()), thrust::raw_pointer_cast(d_prev.data()), bytes,
                            cudaMemcpyDeviceToDevice, compute_s);
          });
          cudaStreamSynchronize(compute_s);
          gpu_seg("copy", "copy to CPU", copy_s, [&] {
            cudaMemcpyAsync(host, thrust::raw_pointer_cast(d_buf.data()), bytes, cudaMemcpyDeviceToHost, copy_s);
          });
          gpu_seg("gpu", "750 steps", compute_s, [&] {
            for (int s = 0; s < steps; s++) launch(compute_s);
          });
          cudaStreamSynchronize(copy_s);
          double a = now();
          store(w, host);
          segs.push_back({"cpu", "write to disk", a, now()});
          cudaStreamSynchronize(compute_s);
        }
      }
      cudaDeviceSynchronize();
      double total = now();
      for (size_t i = 0; i < evs.size(); i++) {
        float a, b;
        cudaEventElapsedTime(&a, e0, evs[i].first);
        cudaEventElapsedTime(&b, e0, evs[i].second);
        gpu_pending[i].a = a, gpu_pending[i].b = b;
        segs.push_back(gpu_pending[i]);
      }
      if (rep == 0) continue;
      std::printf("{\"exp\":\"streams\",\"rep\":%d,\"name\":\"%s\",\"total\":%.2f,\"segs\":[", rep, names[variant], total);
      for (size_t i = 0; i < segs.size(); i++)
        std::printf("%s[\"%s\",\"%s\",%.2f,%.2f]", i ? "," : "", segs[i].lane, segs[i].what, segs[i].a, segs[i].b);
      std::printf("]}\n");
    }
  }
  cudaFreeHost(h_pinned);
}

// ---- E7: universal_vector migrating between CPU and GPU (section 1.6) -------------------------------------------
void managed(const char *dir) {
  const int H = 4096, W = 4096, N = H * W;
  thrust::universal_vector<float> prev(N), next(N);
  for (int i = 0; i < N; i++) prev[i] = (i < W || i >= N - W) ? 90.f : 15.f;
  for (int w = 0; w < 3; w++) {
    { // store: read on the CPU
      std::ofstream f(std::string(dir) + "/managed.bin", std::ios::binary);
      f.write((const char *)thrust::raw_pointer_cast(prev.data()), (size_t)N * 4);
    }
    for (int s = 0; s < 3; s++) {
      auto a = clk::now();
      grid_f in(thrust::raw_pointer_cast(prev.data()), H, W);
      thrust::tabulate(thrust::device, next.begin(), next.end(), [in] __host__ __device__(int id) { return compute(id, in); });
      double ms = ms_since(a);
      std::printf("{\"exp\":\"managed\",\"write\":%d,\"step\":%d,\"ms\":%.3f}\n", w, s, ms);
      prev.swap(next);
    }
  }
}

// ---- E8: the car and the bus: copying on the CPU vs the GPU (section 1.1) ---------------------------------------
void copy_sweep() {
  const size_t maxb = 1u << 30;
  std::vector<char> hs(maxb, 1), hd(maxb);
  char *ds, *dd;
  CK(cudaMalloc(&ds, maxb));
  CK(cudaMalloc(&dd, maxb));
  cudaMemset(ds, 1, maxb);
  for (size_t b = 1; b <= maxb; b *= 4) {
    int reps = b < (1 << 20) ? 200 : (b < (1 << 26) ? 20 : 5);
    std::vector<double> c, g;
    for (int r = 0; r < reps + 1; r++) {
      // small copies are timed in batches: one is shorter than the clock's tick
      int batch = b < (1 << 20) ? (int)std::min<size_t>(10000, (1 << 22) / b) : 1;
      volatile char sink = 0;
      auto a = clk::now();
      for (int k = 0; k < batch; k++) {
        std::memcpy(hd.data() + (k & 1), hs.data(), b);
        sink = sink + hd[b - 1];
      }
      c.push_back(ms_since(a) / batch);
      a = clk::now();
      cudaMemcpyAsync(dd, ds, b, cudaMemcpyDeviceToDevice);
      cudaStreamSynchronize(0);
      g.push_back(ms_since(a));
    }
    std::sort(c.begin() + 1, c.end());
    std::sort(g.begin() + 1, g.end());
    std::printf("{\"exp\":\"copy\",\"bytes\":%zu,\"cpuMs\":%.6f,\"gpuMs\":%.6f}\n", b, c[1 + reps / 2], g[1 + reps / 2]);
  }
  cudaFree(ds), cudaFree(dd);
}

int main(int argc, char **argv) {
  const char *dir = argc > 1 ? argv[1] : ".";
  std::string only = argc > 2 ? argv[2] : "";
  auto want = [&](const char *n) { return only.empty() || only == n; };
  noop<<<1, 1>>>();
  cudaDeviceSynchronize();
  if (want("device")) device_info();
  if (want("copy")) copy_sweep();
  if (want("heat")) heat_kernels();
  if (want("async")) sync_vs_async();
  if (want("maxdiff")) max_diff();
  if (want("segsum")) segmented_sum();
  if (want("atomics")) atomics();
  if (want("streams")) streams(dir);
  if (want("managed")) managed(dir);
  CK(cudaGetLastError());
}
