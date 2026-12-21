// Regenerate tmp/dongshi.json from src/data_dongshi.js
// Usage: node dump_dongshi.js   (from the hdnz/ folder)
const fs = require('fs');
const vm = require('vm');
const path = require('path');
const base = __dirname;
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(base, 'src', 'data_dongshi.js'), 'utf8'), ctx);
fs.writeFileSync(path.join(base, 'tmp', 'dongshi.json'), JSON.stringify(ctx.window.DONGSHI, null, 1));
console.log('wrote tmp/dongshi.json');
