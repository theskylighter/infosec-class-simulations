const fs = require('fs');
const path = require('path');

const dir = path.join(__dirname, 'src', 'modules');
const files = fs.readdirSync(dir).filter(f => f.endsWith('.tsx'));

files.forEach(f => {
  let content = fs.readFileSync(path.join(dir, f), 'utf-8');
  
  // replace <div> container with <ModuleContainer>
  let modified = false;
  if (content.includes('return (\n    <div className="space-y-6">')) {
     content = content.replace('return (\n    <div className="space-y-6">', 'return (\n    <ModuleContainer className="space-y-6">');
     content = content.replace(/<\/div>\n  \)\n}/g, '</ModuleContainer>\n  )\n}');
     modified = true;
  } else if (content.includes('return (\n    <div className="max-w-4xl')) {
     content = content.replace(/return \(\n    <div className="max-w-4xl[^>]*>/, 'return (\n    <ModuleContainer className="space-y-6">');
     content = content.replace(/<\/div>\n  \)\n}/g, '</ModuleContainer>\n  )\n}');
     modified = true;
  }
  
  // replace headers
  content = content.replace(/<header>\n\s*<h1 className="[^"]*">([^<]+)<\/h1>\n\s*<p className="[^"]*">\n\s*([^<]+)\n\s*<\/p>\n\s*<\/header>/, function(match, p1, p2) {
      return `<Card className="bg-slate-950 border-slate-800">\n        <CardHeader>\n          <CardTitle className="text-3xl">${p1.trim()}</CardTitle>\n          <CardDescription className="text-base">\n            ${p2.trim()}\n          </CardDescription>\n        </CardHeader>\n      </Card>`;
  });
  
  // input parsing
  content = content.replace(/<input\s+type="([^"]+)"\s*(?:value=\{([^}]+)\})?\s*(?:onChange=\{([^}]+)\})?\s*className="[^"]*"\s*(?:placeholder="([^"]+)")?\s*\/>/g, function(all, type, val, onChange, placeholder) {
      return `<Input \n          type="${type}" \n          value={${val || ''}}\n          onChange={${onChange || ''}}\n          placeholder="${placeholder || ''}"\n        />`;
  });

  // sections to cards
  content = content.replace(/<section className="(?:bg-white|bg-slate-900) [^"]*">\n\s*(?:<label className="[^"]*">([^<]+)<\/label>|<h2 className="[^"]*">([^<]+)<\/h2>)/g, function(match, p1, p2) {
      const title = p1 || p2;
      return `<Card>\n        <CardHeader>\n          <CardTitle>${title}</CardTitle>\n        </CardHeader>\n        <CardContent>`;
  });
  content = content.replace(/<\/section>/g, '</CardContent>\n      </Card>');
  
  // prose to cards
  content = content.replace(/<section className="prose [^"]*">\n\s*<h3>([^<]+)<\/h3>\n\s*<p>([\s\S]*?)<\/p>\n\s*<\/section>/, function(match, title, p) {
      return `<Card>\n        <CardHeader>\n          <CardTitle>${title}</CardTitle>\n        </CardHeader>\n        <CardContent className="space-y-4 text-slate-300">\n          <p>${p.trim()}</p>\n        </CardContent>\n      </Card>`;
  });
  
  // imports
  if (modified) {
     const imports = `import { ModuleContainer } from '@/components/ui/ModuleContainer'\nimport { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card'\nimport { Input } from '@/components/ui/Input'\n`;
     content = imports + content;
  }
  
  fs.writeFileSync(path.join(dir, f), content);
});
