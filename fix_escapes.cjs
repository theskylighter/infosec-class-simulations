const fs = require('fs');
const path = require('path');
const dir = path.join(__dirname, 'src/modules');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

let modifiedCount = 0;
files.forEach(f => {
  const p = path.join(dir, f);
  let content = fs.readFileSync(p, 'utf-8');
  let newContent = content.replace(/\\`/g, '`').replace(/\\\$/g, '$');
  if (newContent !== content) {
    fs.writeFileSync(p, newContent);
    modifiedCount++;
    console.log(`Fixed ${f}`);
  }
});
console.log(`Modified ${modifiedCount} files.`);
