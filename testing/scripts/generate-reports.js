const { generateExcel } = require('./generate-excel');
const { generateHtml } = require('./generate-html');

async function main() {
  await generateExcel();
  generateHtml();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
