const fs = require('fs');
const path = require('path');
const { config } = require('../config/env');

function generateHtml() {
  const masterPath = path.join(config.paths.reports, 'json/master-results.json');
  const master = fs.existsSync(masterPath)
    ? JSON.parse(fs.readFileSync(masterPath, 'utf8'))
    : { summary: {}, suites: [], tests: [] };

  const s = master.summary || {};
  const rows = (master.tests || [])
    .map(
      (t) => `
      <tr>
        <td><code>${t.id}</code></td>
        <td>${t.category}</td>
        <td>${String(t.title).replace(/</g, '&lt;')}</td>
        <td><span class="badge ${t.status.toLowerCase()}">${t.status}</span></td>
        <td>${t.durationMs} ms</td>
      </tr>`
    )
    .join('\n');

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <title>Color Finder — Master Test Report</title>
  <style>
    body { font-family: system-ui, sans-serif; background: #0b0b0e; color: #f8fafc; margin: 0; padding: 32px; }
    .cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(160px, 1fr)); gap: 14px; margin-bottom: 24px; }
    .card { background: #141418; border: 1px solid #27272a; border-radius: 14px; padding: 16px; }
    .label { font-size: 11px; color: #94a3b8; text-transform: uppercase; letter-spacing: 0.08em; }
    .val { font-size: 28px; font-weight: 700; margin-top: 6px; }
    table { width: 100%; border-collapse: collapse; background: #141418; border-radius: 12px; overflow: hidden; }
    th, td { padding: 10px 14px; border-bottom: 1px solid #27272a; text-align: left; font-size: 13px; }
    th { background: #1e293b; color: #e2e8f0; }
    .badge { padding: 3px 9px; border-radius: 999px; font-size: 11px; font-weight: 700; }
    .passed { background: #14532d; color: #86efac; }
    .failed { background: #7f1d1d; color: #fca5a5; }
    .blocked { background: #713f12; color: #fde047; }
    .skipped { background: #7c2d12; color: #fdba74; }
  </style>
</head>
<body>
  <h1>Color Finder — Master Software Test Report</h1>
  <p style="color:#94a3b8">Generated: ${master.generatedAt || new Date().toISOString()}</p>
  <div class="cards">
    <div class="card"><div class="label">Unique Designed</div><div class="val">${s.uniqueDesignedCount || 0}</div></div>
    <div class="card"><div class="label">Executed</div><div class="val">${s.executed || 0}</div></div>
    <div class="card"><div class="label">Passed</div><div class="val" style="color:#4ade80">${s.passed || 0}</div></div>
    <div class="card"><div class="label">Failed</div><div class="val" style="color:#f87171">${s.failed || 0}</div></div>
    <div class="card"><div class="label">Blocked</div><div class="val" style="color:#facc15">${s.blocked || 0}</div></div>
    <div class="card"><div class="label">Pass Rate</div><div class="val">${s.passPercentage || 0}%</div></div>
  </div>
  <table>
    <thead><tr><th>ID</th><th>Category</th><th>Scenario</th><th>Status</th><th>Duration</th></tr></thead>
    <tbody>${rows}</tbody>
  </table>
</body>
</html>`;

  const outPath = path.join(config.paths.reports, 'html/index.html');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, html, 'utf8');
  console.log(`HTML report generated: ${outPath}`);
  return outPath;
}

if (require.main === module) {
  generateHtml();
}

module.exports = { generateHtml };
