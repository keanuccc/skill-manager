const path = require('path');

console.log('=== Path Testing ===');

// Test combining paths
const linuxCwd = '/var/task';
const windowsPath = 'C:\Users\czh\.claude\skills';
const windowsPathWithSlashes = 'C:/Users/czh/.claude/skills';

console.log('CWD:', linuxCwd);
console.log('Windows Path (\):', windowsPath);
console.log('Windows Path (/):', windowsPathWithSlashes);

// Test path.join behavior
const joined1 = path.join(linuxCwd, windowsPath);
console.log('path.join:', joined1);

const joined2 = path.join(linuxCwd, windowsPathWithSlashes);
console.log('path.join (/):', joined2);

// Test path.resolve behavior
const resolved1 = path.resolve(windowsPath);
console.log('path.resolve:', resolved1);

// Test normalize
const normalized1 = path.normalize(windowsPath);
console.log('path.normalize:', normalized1);

const normalized2 = path.normalize(windowsPathWithSlashes);
console.log('path.normalize (/):', normalized2);

// Test if is absolute path
console.log('isAbsolute (\):', path.isAbsolute(windowsPath));
console.log('isAbsolute (/):', path.isAbsolute(windowsPathWithSlashes));
