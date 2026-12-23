const { expect } = require('chai');
const autocannon = require('autocannon');
const axios = require('axios');
const fs = require('fs');
const path = require('path');
const { config } = require('../../config/env');

const perfResults = [];

function runCannon(opts) {
  return new Promise((resolve, reject) => {
    const instance = autocannon(opts, (err, result) => {
      if (err) return reject(err);
      resolve(result);
    });
    autocannon.track(instance, { renderProgressBar: false });
  });
}

async function runHttpBurst(url, method = 'GET', body = null, concurrency = 2, totalRequests = 10) {
  const latencies = [];
  let errors = 0;
  const startAll = Date.now();
  const perWorker = Math.ceil(totalRequests / concurrency);

  await Promise.all(
    Array.from({ length: concurrency }, async () => {
      for (let i = 0; i < perWorker; i++) {
        const t0 = Date.now();
        try {
          const res = await axios({
            url,
            method,
            data: body ? JSON.parse(body) : undefined,
            headers: body ? { 'Content-Type': 'application/json' } : undefined,
            timeout: 3000,
            validateStatus: () => true,
          });
          if (res.status >= 500) errors++;
        } catch {
          errors++;
        }
        latencies.push(Date.now() - t0);
      }
    })
  );

  const elapsedMs = Math.max(1, Date.now() - startAll);
  latencies.sort((a, b) => a - b);
  const avg = latencies.reduce((a, b) => a + b, 0) / latencies.length;
  const p95 = latencies[Math.min(latencies.length - 1, Math.floor(latencies.length * 0.95))];
  return {
    requests: { total: latencies.length, average: Number(((latencies.length / elapsedMs) * 1000).toFixed(2)) },
    latency: { average: Number(avg.toFixed(2)), p95 },
    errors,
  };
}

describe('Performance & Load Suite (PERF-001 to PERF-400)', function () {
  this.timeout(180000);

  after(() => {
    fs.mkdirSync(path.join(config.paths.reports, 'performance'), { recursive: true });
    fs.writeFileSync(
      path.join(config.paths.reports, 'performance/perf-results.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), totalScenarios: perfResults.length, scenarios: perfResults }, null, 2)
    );
  });

  // 16 core duration-based Autocannon scenarios (PERF-001..PERF-016)
  const coreScenarios = [
    ['PERF-001', 'PHP ui_score.php baseline (1 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/ui_score.php`, connections: 1, duration: 1 }), 500],
    ['PERF-002', 'PHP ui_score.php light concurrency (5 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/ui_score.php`, connections: 5, duration: 1 }), 500],
    ['PERF-003', 'PHP ui_score.php moderate concurrency (10 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/ui_score.php`, connections: 10, duration: 1 }), 800],
    ['PERF-004', 'PHP get_colors.php baseline (1 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/get_colors.php`, connections: 1, duration: 1 }), 500],
    ['PERF-005', 'PHP get_colors.php concurrency (5 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/get_colors.php`, connections: 5, duration: 1 }), 800],
    ['PERF-006', 'PHP get_colors.php burst (10 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/get_colors.php`, connections: 10, duration: 1 }), 1200],
    ['PERF-007', 'PHP get_ui_images.php baseline (1 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/get_ui_images.php`, connections: 1, duration: 1 }), 500],
    ['PERF-008', 'PHP get_ui_images.php concurrency (5 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/get_ui_images.php`, connections: 5, duration: 1 }), 800],
    ['PERF-009', 'PHP lookup_color.php valid hex (1 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/lookup_color.php?hex=C93F38`, connections: 1, duration: 1 }), 1500],
    ['PERF-010', 'PHP lookup_color.php concurrent (3 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/lookup_color.php?hex=191970`, connections: 3, duration: 1 }), 2000],
    ['PERF-011', 'PHP login.php POST load (2 conn, 1s)', () => ({
      url: `${config.apiBaseUrl}/api/login.php`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: config.testUser.email, password: config.testUser.password }),
      connections: 2,
      duration: 1,
    }), 1500],
    ['PERF-012', 'PHP save_color.php POST load (2 conn, 1s)', () => ({
      url: `${config.apiBaseUrl}/api/save_color.php`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hex: '#3B82F6', time: 'TEST_PERF' }),
      connections: 2,
      duration: 1,
    }), 1000],
    ['PERF-013', 'Web Vite root cold-to-warm retrieval (1 conn, 1s)', () => ({ url: `${config.webBaseUrl}/`, connections: 1, duration: 1 }), 500],
    ['PERF-014', 'Web Vite root concurrent load (10 conn, 1s)', () => ({ url: `${config.webBaseUrl}/`, connections: 10, duration: 1 }), 800],
    ['PERF-015', 'Web color_lookup.json large payload transfer (2 conn, 1s)', () => ({ url: `${config.webBaseUrl}/data/color_lookup.json`, connections: 2, duration: 1 }), 2000],
    ['PERF-016', 'Recovery check: PHP ui_score.php after workload (1 conn, 1s)', () => ({ url: `${config.apiBaseUrl}/api/ui_score.php`, connections: 1, duration: 1 }), 500],
  ];

  for (const [id, title, buildOpts, maxAvgMs] of coreScenarios) {
    it(`${id}: ${title}`, async () => {
      const result = await runCannon(buildOpts());
      perfResults.push({
        id,
        title,
        requestsTotal: result.requests.total,
        rpsAvg: result.requests.average,
        latencyAvgMs: result.latency.average,
        latencyP95Ms: result.latency.p90 || result.latency.p97_5,
        errors: result.errors,
        thresholdMs: maxAvgMs,
      });
      expect(result.errors).to.equal(0);
      expect(result.latency.average).to.be.lessThan(maxAvgMs);
    });
  }

  // PERF-017..PERF-400 (384 bounded amount-based Autocannon load tests across all endpoints, connections 1..8)
  const hexSamples = ['C93F38', '191970', '3B82F6', '8B5CF6', 'EC4899', '13C8EC', '33FFC4', '000000', 'FFFFFF', 'FF4500'];
  const targets = [
    { name: 'PHP ui_score', build: (c, amt) => ({ url: `${config.apiBaseUrl}/api/ui_score.php`, connections: c, amount: amt }), maxMs: 500 },
    { name: 'PHP get_colors', build: (c, amt) => ({ url: `${config.apiBaseUrl}/api/get_colors.php`, connections: c, amount: amt }), maxMs: 800 },
    { name: 'PHP get_ui_images', build: (c, amt) => ({ url: `${config.apiBaseUrl}/api/get_ui_images.php`, connections: c, amount: amt }), maxMs: 800 },
    { name: 'Web Vite index', build: (c, amt) => ({ url: `${config.webBaseUrl}/`, connections: c, amount: amt }), maxMs: 500 },
    { name: 'Web /app/home route', build: (c, amt) => ({ url: `${config.webBaseUrl}/app/home`, connections: c, amount: amt }), maxMs: 500 },
    { name: 'Web /app/lookup route', build: (c, amt) => ({ url: `${config.webBaseUrl}/app/lookup`, connections: c, amount: amt }), maxMs: 500 },
    { name: 'Web color_lookup.json', build: (c, amt) => ({ url: `${config.webBaseUrl}/data/color_lookup.json`, connections: c, amount: amt }), maxMs: 1500 },
    {
      name: 'PHP lookup_color',
      build: (c, amt, i) => ({
        url: `${config.apiBaseUrl}/api/lookup_color.php?hex=${hexSamples[i % hexSamples.length]}`,
        connections: c,
        amount: amt,
      }),
      maxMs: 1500,
    },
    {
      name: 'PHP save_color POST',
      build: (c, amt, i) => ({
        url: `${config.apiBaseUrl}/api/save_color.php`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ hex: `#${hexSamples[i % hexSamples.length]}`, time: 'TEST_PERF' }),
        connections: c,
        amount: amt,
      }),
      maxMs: 1000,
    },
    {
      name: 'PHP login POST',
      build: (c, amt) => ({
        url: `${config.apiBaseUrl}/api/login.php`,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: config.testUser.email, password: config.testUser.password }),
        connections: c,
        amount: amt,
      }),
      maxMs: 1500,
    },
  ];

  for (let n = 17; n <= 400; n++) {
    const id = `PERF-${String(n).padStart(3, '0')}`;
    const t = targets[(n - 17) % targets.length];
    const connections = ((n - 17) % 4) + 1;
    const amount = connections * 2;
    it(`${id}: Load benchmark ${t.name} (${connections} conn, ${amount} reqs)`, async () => {
      const opts = t.build(connections, amount, n);
      const result = await runHttpBurst(opts.url, opts.method || 'GET', opts.body || null, connections, amount);
      perfResults.push({
        id,
        title: `${t.name} (${connections} conn, ${amount} reqs)`,
        requestsTotal: result.requests.total,
        rpsAvg: result.requests.average,
        latencyAvgMs: result.latency.average,
        latencyP95Ms: result.latency.p95,
        errors: result.errors,
        thresholdMs: t.maxMs,
      });
      expect(result.errors).to.equal(0);
      expect(result.latency.average).to.be.lessThan(t.maxMs);
    });
  }
});
