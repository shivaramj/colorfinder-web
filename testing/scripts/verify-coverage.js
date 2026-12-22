const fs = require('fs');
const path = require('path');

const TEST_DIR = path.resolve(__dirname, '../tests');
const ID_REGEX = /\b(WEB|AND|API|DB|INT|VAL|AUTH|SEC|PERF|ACC|REL|AI)-\d{3}\b/g;

function walk(dir) {
  let files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) files = files.concat(walk(p));
    else if (entry.name.endsWith('.test.js')) files.push(p);
  }
  return files;
}

function verifyCoverage() {
  const files = walk(TEST_DIR);
  const counts = {};
  const seen = new Set();
  const duplicates = [];

  for (const file of files) {
    const lines = fs.readFileSync(file, 'utf8').split(/\r?\n/);
    for (const line of lines) {
      if (/^\s*(describe\(|\/\/|\*)/.test(line)) continue;
      const matches = line.match(ID_REGEX) || [];
      for (const id of matches) {
        const prefix = id.split('-')[0];
        if (seen.has(id)) {
          duplicates.push({ id, file });
        } else {
          seen.add(id);
          counts[prefix] = (counts[prefix] || 0) + 1;
        }
      }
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
