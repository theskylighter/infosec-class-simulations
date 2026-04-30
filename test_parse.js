import fs from 'fs';
const files = fs.readdirSync('src/modules').filter(f => f.endsWith('.tsx'));
for (const f of files) {
  const content = fs.readFileSync('src/modules/' + f, 'utf-8');
  try {
     new Function(content);
  } catch (e) {
     if (e.message.includes('Invalid Unicode')) {
         console.log('Unicode error in ' + f);
     } else if (e.message.includes('token')) {
         console.log('Token error in ' + f);
     }
  }
}
