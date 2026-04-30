import fs from 'fs';
const content = fs.readFileSync('src/modules/XssSqliSandbox.tsx', 'utf-8');
const lines = content.split('\n');
console.log(JSON.stringify(lines[94]));
