// Regenerate tmp/meridians.json from src/data_meridians.js
// Usage: node dump_meridians.js   (from the hdnz/ folder)
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const base = __dirname;
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(base, 'src', 'data_meridians.js'), 'utf8'), ctx);
fs.writeFileSync(path.join(base, 'tmp', 'meridians.json'), JSON.stringify(ctx.window.MERIDIANS, null, 1));
console.log('wrote tmp/meridians.json');
