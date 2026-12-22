const { expect } = require('chai');
const autocannon = require('autocannon');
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

describe('Performance & Load Suite (PERF-001 to PERF-016)', () => {
  after(() => {
    fs.mkdirSync(path.join(config.paths.reports, 'performance'), { recursive: true });
    fs.writeFileSync(
      path.join(config.paths.reports, 'performance/perf-results.json'),
      JSON.stringify({ generatedAt: new Date().toISOString(), scenarios: perfResults }, null, 2)
    );
  });

  const scenarios = [
    ['PERF-001', 'FastAPI /health baseline (1 conn, 2s)', () => ({ url: `${config.mlApiBaseUrl}/health`, connections: 1, duration: 2 }), 500],
    ['PERF-002', 'FastAPI /health light concurrency (5 conn, 2s)', () => ({ url: `${config.mlApiBaseUrl}/health`, connections: 5, duration: 2 }), 500],
    ['PERF-003', 'FastAPI /health moderate concurrency (10 conn, 2s)', () => ({ url: `${config.mlApiBaseUrl}/health`, connections: 10, duration: 2 }), 800],
    ['PERF-004', 'PHP get_colors.php baseline (1 conn, 2s)', () => ({ url: `${config.apiBaseUrl}/api/get_colors.php`, connections: 1, duration: 2 }), 500],
    ['PERF-005', 'PHP get_colors.php concurrency (5 conn, 2s)', () => ({ url: `${config.apiBaseUrl}/api/get_colors.php`, connections: 5, duration: 2 }), 800],
    ['PERF-006', 'PHP get_colors.php burst (10 conn, 2s)', () => ({ url: `${config.apiBaseUrl}/api/get_colors.php`, connections: 10, duration: 2 }), 1200],
    ['PERF-007', 'PHP get_ui_images.php baseline (1 conn, 2s)', () => ({ url: `${config.apiBaseUrl}/api/get_ui_images.php`, connections: 1, duration: 2 }), 500],
    ['PERF-008', 'PHP get_ui_images.php concurrency (5 conn, 2s)', () => ({ url: `${config.apiBaseUrl}/api/get_ui_images.php`, connections: 5, duration: 2 }), 800],
    ['PERF-009', 'PHP lookup_color.php valid hex (1 conn, 2s)', () => ({ url: `${config.apiBaseUrl}/api/lookup_color.php?hex=C93F38`, connections: 1, duration: 2 }), 1500],
    ['PERF-010', 'PHP lookup_color.php concurrent (3 conn, 2s)', () => ({ url: `${config.apiBaseUrl}/api/lookup_color.php?hex=191970`, connections: 3, duration: 2 }), 2000],
    ['PERF-011', 'PHP login.php POST load (2 conn, 2s)', () => ({
      url: `${config.apiBaseUrl}/api/login.php`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: config.testUser.email, password: config.testUser.password }),
      connections: 2,
      duration: 2,
    }), 1500],
    ['PERF-012', 'PHP save_color.php POST load (2 conn, 2s)', () => ({
      url: `${config.apiBaseUrl}/api/save_color.php`,
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ hex: '#3B82F6', time: 'TEST_PERF' }),
      connections: 2,
      duration: 2,
    }), 1000],
    ['PERF-013', 'Web Vite root cold-to-warm retrieval (1 conn, 2s)', () => ({ url: `${config.webBaseUrl}/`, connections: 1, duration: 2 }), 500],
    ['PERF-014', 'Web Vite root concurrent load (10 conn, 2s)', () => ({ url: `${config.webBaseUrl}/`, connections: 10, duration: 2 }), 800],
    ['PERF-015', 'Web color_lookup.json large payload transfer (2 conn, 2s)', () => ({ url: `${config.webBaseUrl}/data/color_lookup.json`, connections: 2, duration: 2 }), 2000],
    ['PERF-016', 'Recovery check: FastAPI /health after workload (1 conn, 2s)', () => ({ url: `${config.mlApiBaseUrl}/health`, connections: 1, duration: 2 }), 500],
  ];

  for (const [id, title, buildOpts, maxP95Ms] of scenarios) {
    it(`${id}: ${title}`, async () => {
      const result = await runCannon(buildOpts());
      const summary = {
        id,
        title,
        requestsTotal: result.requests.total,
        rpsAvg: result.requests.average,
        latencyAvgMs: result.latency.average,
        latencyP50Ms: result.latency.p50,
        latencyP95Ms: result.latency.p90 || result.latency.p97_5,
        latencyP99Ms: result.latency.p99,
        latencyMaxMs: result.latency.max,
        errors: result.errors,
        timeouts: result.timeouts,
        non2xx: result.non2xx,
        thresholdMs: maxP95Ms,
      };
      perfResults.push(summary);
      expect(result.errors).to.equal(0);
      expect(result.latency.average).to.be.lessThan(maxP95Ms);
    });
  }
});
