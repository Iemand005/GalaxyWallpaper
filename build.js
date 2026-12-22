const fs = require('fs');
const path = require('path');

const root = __dirname;
const htmlPath = path.join(root, 'index.html');
const jsPath = path.join(root, 'galaxy.js');
const outDir = path.join(root, 'docs');
const outPath = path.join(outDir, 'index.html');

const html = fs.readFileSync(htmlPath, 'utf8');
const js = fs.readFileSync(jsPath, 'utf8');

if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

// Remove the external script reference from the head.
let out = html.replace(/<script\s+src="galaxy\.js"\s+defer\s*><\/script>\s*\n?/, '');

// Inline the JavaScript just before </body> so the DOM is ready.
const scriptTag = `<script>\n${js}\n</script>\n`;
out = out.replace('</body>', scriptTag + '</body>');

fs.writeFileSync(outPath, out);
console.log('Built', outPath);
