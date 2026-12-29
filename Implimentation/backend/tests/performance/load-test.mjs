/**
 * Built-in Node.js concurrent performance benchmark script.
 * Measures actual response times, throughput, and error rate across:
 * 1) Normal concurrent requests (10 concurrent, 100 total)
 * 2) Increasing user load (25 concurrent, 150 total)
 * 3) Stress test (50 concurrent, 200 total)
 *
 * Usage: node tests/performance/load-test.mjs [BASE_URL]
 */

import { performance } from 'node:perf_hooks';

const BASE_URL = process.argv[2] || 'http://127.0.0.1:5000';

const percentile = (sorted, p) => {
  if (sorted.length === 0) return 0;
  const idx = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, Math.min(idx, sorted.length - 1))];
};

const runScenario = async ({ name, path, totalRequests, concurrency }) => {
  const durations = [];
  let succeeded = 0;
  let failed = 0;
  let launched = 0;

  const startAll = performance.now();

  const worker = async () => {
    while (true) {
      const current = launched;
      if (current >= totalRequests) break;
      launched += 1;

      const t0 = performance.now();
      try {
        const res = await fetch(`${BASE_URL}${path}`);
        await res.text();
        if (res.ok) succeeded += 1;
        else failed += 1;
      } catch {
        failed += 1;
      } finally {
        durations.push(performance.now() - t0);
      }
    }
  };

  await Promise.all(Array.from({ length: concurrency }, () => worker()));
  const totalMs = performance.now() - startAll;
  durations.sort((a, b) => a - b);

  const avg = durations.reduce((acc, v) => acc + v, 0) / (durations.length || 1);
  const p50 = percentile(durations, 50);
  const p95 = percentile(durations, 95);
  const p99 = percentile(durations, 99);
  const rps = (totalRequests / (totalMs / 1000)).toFixed(1);
  const failRate = ((failed / totalRequests) * 100).toFixed(2);

  return {
    name,
    path,
    totalRequests,
    concurrency,
    succeeded,
    failed,
    failRatePct: `${failRate}%`,
    avgMs: Number(avg.toFixed(1)),
    p50Ms: Number(p50.toFixed(1)),
    p95Ms: Number(p95.toFixed(1)),
    p99Ms: Number(p99.toFixed(1)),
    rps: Number(rps),
    totalDurationMs: Number(totalMs.toFixed(0)),
  };
};

const main = async () => {
  console.log(`Running Weather-Based Crop Advisory performance tests against ${BASE_URL}\n`);
  const scenarios = [
    { name: 'Normal Load — Health API', path: '/api/health', totalRequests: 100, concurrency: 10 },
    { name: 'Normal Load — Crops API', path: '/api/crops', totalRequests: 100, concurrency: 10 },
    { name: 'Increasing Load — Crops API', path: '/api/crops', totalRequests: 150, concurrency: 25 },
    { name: 'Stress Test — Crops API', path: '/api/crops', totalRequests: 200, concurrency: 50 },
  ];

  const results = [];
  for (const s of scenarios) {
    const r = await runScenario(s);
    results.push(r);
  }
  console.table(results);
};

main().catch((err) => {
  console.error('Performance test failed:', err);
  process.exit(1);
});
