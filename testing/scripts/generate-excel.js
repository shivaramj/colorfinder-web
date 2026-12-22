const fs = require('fs');
const path = require('path');
const ExcelJS = require('exceljs');
const { config } = require('../config/env');

const STATUS_COLORS = {
  PASSED: 'FFDCFCE7',
  FAILED: 'FFFEE2E2',
  BLOCKED: 'FFFEF9C3',
  SKIPPED: 'FFFFEDD5',
  'NOT EXECUTED': 'FFDBEAFE',
};

const COLUMNS = [
  { header: 'S.No', key: 'sno', width: 7 },
  { header: 'Test Case ID', key: 'id', width: 14 },
  { header: 'Module', key: 'module', width: 20 },
  { header: 'Platform', key: 'platform', width: 14 },
  { header: 'Test Category', key: 'category', width: 20 },
  { header: 'Test Scenario', key: 'scenario', width: 46 },
  { header: 'Preconditions', key: 'preconditions', width: 26 },
  { header: 'Test Data', key: 'testData', width: 24 },
  { header: 'Execution Steps', key: 'steps', width: 34 },
  { header: 'Expected Result', key: 'expected', width: 30 },
  { header: 'Actual Result', key: 'actual', width: 30 },
  { header: 'Status', key: 'status', width: 14 },
  { header: 'Priority', key: 'priority', width: 11 },
  { header: 'Severity', key: 'severity', width: 11 },
  { header: 'Duration (ms)', key: 'duration', width: 14 },
  { header: 'Executed At', key: 'executedAt', width: 22 },
  { header: 'Evidence Path', key: 'evidence', width: 32 },
  { header: 'Defect Ref', key: 'defectRef', width: 14 },
  { header: 'Remarks', key: 'remarks', width: 28 },
];

function inferPlatform(id) {
  if (id.startsWith('WEB-') || id.startsWith('ACC-')) return 'Web (Selenium)';
  if (id.startsWith('AND-')) return 'Android (Appium)';
  if (id.startsWith('DB-')) return 'MySQL Database';
  if (id.startsWith('AI-')) return 'ML (FastAPI/TFLite)';
  if (id.startsWith('INT-')) return 'Cross-Platform';
  return 'Backend API';
}

function addTestRows(sheet, rows) {
  sheet.columns = COLUMNS;
  sheet.views = [{ state: 'frozen', ySplit: 1 }];
  sheet.autoFilter = { from: 'A1', to: 'S1' };
  const hdr = sheet.getRow(1);
  hdr.font = { bold: true, color: { argb: 'FFFFFFFF' } };
  hdr.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF1E293B' } };

  rows.forEach((t, idx) => {
    const row = sheet.addRow({
      sno: idx + 1,
      id: t.id,
      module: t.category,
      platform: inferPlatform(t.id),
      category: t.category,
      scenario: t.title,
      preconditions: 'Isolated test environment active',
      testData: 'Synthetic test fixtures',
      steps: t.fullTitle || t.title,
      expected: 'Asserted expected behavior passes',
      actual: t.error ? `Error: ${t.error}` : t.status === 'PASSED' ? 'Matched expected result' : t.status,
      status: t.status,
      priority: t.id.startsWith('API-') || t.id.startsWith('AUTH-') ? 'High' : 'Medium',
      severity: t.status === 'FAILED' ? 'High' : 'Medium',
      duration: t.durationMs || 0,
      executedAt: t.timestamp || new Date().toISOString(),
      evidence: t.evidence || 'reports/json/master-results.json',
      defectRef: t.status === 'FAILED' ? `DEF-${t.id}` : '-',
      remarks: t.status === 'BLOCKED' ? 'Requires live Appium server / Android session' : '-',
    });
    row.alignment = { wrapText: true, vertical: 'top' };
    const statusCell = row.getCell('status');
    const bg = STATUS_COLORS[t.status] || STATUS_COLORS['NOT EXECUTED'];
    statusCell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: bg } };
    statusCell.font = { bold: true };
  });
}

async function generateExcel() {
  const masterPath = path.join(config.paths.reports, 'json/master-results.json');
  const master = fs.existsSync(masterPath)
    ? JSON.parse(fs.readFileSync(masterPath, 'utf8'))
    : { summary: {}, tests: [] };

  const tests = master.tests || [];
  const wb = new ExcelJS.Workbook();
  wb.creator = 'Color Finder SDET Automation Framework';
  wb.created = new Date();

  // 1. Executive Dashboard (with Excel formulas referencing Master Test Cases)
  const dash = wb.addWorksheet('Executive Dashboard');
  dash.columns = [
    { header: 'Metric', key: 'metric', width: 32 },
    { header: 'Value', key: 'value', width: 22 },
  ];
  dash.getRow(1).font = { bold: true, color: { argb: 'FFFFFFFF' } };
  dash.getRow(1).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FF0F172A' } };

  const lastRow = Math.max(2, tests.length + 1);
  dash.addRow({ metric: 'Total Test Cases', value: { formula: `COUNTA('Master Test Cases'!B2:B${lastRow})` } });
  dash.addRow({ metric: 'Passed Tests', value: { formula: `COUNTIF('Master Test Cases'!L2:L${lastRow},"PASSED")` } });
  dash.addRow({ metric: 'Failed Tests', value: { formula: `COUNTIF('Master Test Cases'!L2:L${lastRow},"FAILED")` } });
  dash.addRow({ metric: 'Blocked Tests', value: { formula: `COUNTIF('Master Test Cases'!L2:L${lastRow},"BLOCKED")` } });
  dash.addRow({ metric: 'Skipped Tests', value: { formula: `COUNTIF('Master Test Cases'!L2:L${lastRow},"SKIPPED")` } });
  dash.addRow({ metric: 'Total Executed', value: { formula: 'B3+B4' } });
  dash.addRow({ metric: 'Pass Percentage (%)', value: { formula: 'IF(B7>0, ROUND((B3/B7)*100, 2), 0)' } });
  dash.addRow({ metric: 'Execution Coverage (%)', value: { formula: 'IF(B2>0, ROUND((B7/B2)*100, 2), 0)' } });
  dash.addRow({ metric: 'Average Execution Time (ms)', value: { formula: `IF(B2>0, ROUND(AVERAGE('Master Test Cases'!O2:O${lastRow}), 2), 0)` } });

  // 2. Project Information
  const info = wb.addWorksheet('Project Information');
  info.columns = [
    { header: 'Property', key: 'k', width: 28 },
    { header: 'Details', key: 'v', width: 70 },
  ];
  info.addRows([
    { k: 'Project Name', v: 'Color Finder (colorfinder2)' },
    { k: 'Web App', v: 'Vite + React + TypeScript + Tailwind CSS (http://127.0.0.1:5173)' },
    { k: 'Android App', v: 'com.example.colorfinder2 (.SplashActivity)' },
    { k: 'PHP Backend', v: 'PHP 8.1 + PDO MySQL (Isolated :8088)' },
    { k: 'ML Backend', v: 'FastAPI + ai-edge-litert + ui_score_model.tflite (:8000)' },
    { k: 'Test Database', v: config.db.database },
    { k: 'Generated At', v: new Date().toISOString() },
  ]);

  // 3..15 Category worksheets
  addTestRows(wb.addWorksheet('Master Test Cases'), tests);
  const sheetMap = [
    ['Web Testing', 'web'],
    ['Android Testing', 'android'],
    ['API Testing', 'api'],
    ['Database Testing', 'database'],
    ['Integration Testing', 'integration'],
    ['Validation Testing', 'validation'],
    ['Authentication Testing', 'authentication'],
    ['Security Assessment', 'security'],
    ['Performance Testing', 'performance'],
    ['Accessibility Testing', 'accessibility'],
    ['Reliability Testing', 'reliability'],
    ['AI Testing', 'ai'],
  ];
  for (const [title, key] of sheetMap) {
    addTestRows(
      wb.addWorksheet(title),
      tests.filter((t) => t.suite === key)
    );
  }

  // 16. Failed Test Cases
  const failed = tests.filter((t) => t.status === 'FAILED');
  addTestRows(wb.addWorksheet('Failed Test Cases'), failed);

  // 17. Blocked Test Cases
  const blocked = tests.filter((t) => t.status === 'BLOCKED');
  addTestRows(wb.addWorksheet('Blocked Test Cases'), blocked);

  // 18. Defect Register
  const defects = wb.addWorksheet('Defect Register');
  defects.columns = [
    { header: 'Defect ID', key: 'id', width: 14 },
    { header: 'Test Case ID', key: 'tcId', width: 14 },
    { header: 'Title', key: 'title', width: 42 },
    { header: 'Module', key: 'module', width: 20 },
    { header: 'Severity', key: 'severity', width: 12 },
    { header: 'Status', key: 'status', width: 14 },
    { header: 'Actual Behaviour', key: 'actual', width: 45 },
  ];
  failed.forEach((f, idx) => {
    defects.addRow({
      id: `DEF-${String(idx + 1).padStart(3, '0')}`,
      tcId: f.id,
      title: f.title,
      module: f.category,
      severity: 'High',
      status: 'Open',
      actual: f.error || 'Assertion failed',
    });
  });

  // 19. Requirements Traceability
  const rtm = wb.addWorksheet('Requirements Traceability');
  rtm.columns = [
    { header: 'Req ID', key: 'req', width: 12 },
    { header: 'Feature', key: 'feat', width: 28 },
    { header: 'Test IDs', key: 'ids', width: 45 },
  ];
  rtm.addRows([
    { req: 'REQ-01', feat: 'Splash & Navigation', ids: 'WEB-001..012, AND-001..010' },
    { req: 'REQ-02', feat: 'Login, Signup & Reset', ids: 'WEB-013..028, API-004..034, AUTH-001..022' },
    { req: 'REQ-03', feat: 'Color Tools Suite', ids: 'WEB-029..074, AND-019..051' },
    { req: 'REQ-04', feat: 'Color Picker & History', ids: 'WEB-075..079, WEB-083..084, API-035..044' },
    { req: 'REQ-05', feat: 'UI Score ML & Uploads', ids: 'WEB-080..082, API-045..072, AI-001..012' },
  ]);

  // 20. Execution History
  const hist = wb.addWorksheet('Execution History');
  hist.columns = [
    { header: 'Run Timestamp', key: 'ts', width: 26 },
    { header: 'Total', key: 'total', width: 10 },
    { header: 'Passed', key: 'passed', width: 10 },
    { header: 'Failed', key: 'failed', width: 10 },
    { header: 'Blocked', key: 'blocked', width: 10 },
    { header: 'Pass %', key: 'pct', width: 12 },
  ];
  hist.addRow({
    ts: master.generatedAt || new Date().toISOString(),
    total: tests.length,
    passed: master.summary?.passed || 0,
    failed: master.summary?.failed || 0,
    blocked: master.summary?.blocked || 0,
    pct: master.summary?.passPercentage || 0,
  });

  // 21. Final Quality Summary
  const qs = wb.addWorksheet('Final Quality Summary');
  qs.columns = [
    { header: 'Quality Gate', key: 'gate', width: 38 },
    { header: 'Target', key: 'target', width: 18 },
    { header: 'Actual', key: 'actual', width: 22 },
  ];
  qs.addRows([
    { gate: 'Minimum Unique Test Cases', target: '>= 400', actual: master.summary?.uniqueDesignedCount || tests.length },
    { gate: 'Overall Pass Percentage', target: '>= 95%', actual: `${master.summary?.passPercentage || 0}%` },
    { gate: 'Production Data Isolation', target: '100% Isolated', actual: config.db.database },
  ]);

  const outPath = path.join(config.paths.reports, 'excel/MASTER_SOFTWARE_TEST_REPORT.xlsx');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  await wb.xlsx.writeFile(outPath);
  console.log(`Excel report generated: ${outPath}`);
  return outPath;
}

if (require.main === module) {
  generateExcel().catch((e) => {
    console.error(e);
    process.exit(1);
  });
}

module.exports = { generateExcel };
