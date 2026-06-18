const XLSX = require('xlsx');
const path = process.argv[1];
const wb = XLSX.readFile(path);
console.log("=== SHEET NAMES ===");
console.log(JSON.stringify(wb.SheetNames));
wb.SheetNames.forEach(sheetName => {
  const ws = wb.Sheets[sheetName];
  const range = ws['!ref'];
  console.log("\n=== SHEET: " + sheetName + " | Range: " + range + " ===");
  const data = XLSX.utils.sheet_to_json(ws, { header: 1, defval: null, blankrows: false });
  const preview = data.slice(0, 15);
  console.log(JSON.stringify(preview, null, 2));
});
