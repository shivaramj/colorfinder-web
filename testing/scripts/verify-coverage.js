const fs = require('fs');
const path = require('path');
const Mocha = require('mocha');

const TEST_DIR = path.resolve(__dirname, '../tests');
const ID_REGEX = /\b(WEB|AND|API|DB|INT|VAL|AUTH|SEC|PERF|ACC|REL|AI)-\d{3}\b/;

function walk(dir) {
  let files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) files = files.concat(walk(p));
    else if (entry.name.endsWith('.test.js')) files.push(p);
  }
  return files;
}

function collectTests(suite, out) {
  for (const t of suite.tests || []) {
    out.push({ title: t.title, file: t.file });
  }
  for (const s of suite.suites || []) {
    collectTests(s, out);
  }
}

function verifyCoverage() {
  const mocha = new Mocha();
  for (const f of walk(TEST_DIR)) {
    mocha.addFile(f);
  }
  mocha.loadFiles();

  const all = [];
  collectTests(mocha.suite, all);

  const counts = {};
  const seen = new Set();
  const duplicates = [];

  for (const item of all) {
    const m = String(item.title || '').match(ID_REGEX);
    if (!m) continue;
    const id = m[0];
    const prefix = id.split('-')[0];
    if (seen.has(id)) {
      duplicates.push({ id, file: item.file });
    } else {
      seen.add(id);
      counts[prefix] = (counts[prefix] || 0) + 1;
    }
  }

  console.log('=== UNIQUE TEST CASE INVENTORY ===');
  console.table(counts);
  console.log(`TOTAL UNIQUE TEST CASES: ${seen.size}`);
  if (duplicates.length > 0) {
    console.warn('Duplicates found:', duplicates);
  }
  if (seen.size < 400) {
    console.error(`ERROR: Minimum 400 unique test cases required, found ${seen.size}`);
    process.exit(1);
  }
  return { counts, total: seen.size };
}

if (require.main === module) {
  verifyCoverage();
}

module.exports = { verifyCoverage };
