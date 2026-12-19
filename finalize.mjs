// After the build: docs/dev.html -> docs/index.html, and a copy at the repo root,
// so GitHub Pages works whether Source is "/ (root)" or "/docs".
import { renameSync, copyFileSync, writeFileSync, existsSync } from 'node:fs';
if (!existsSync('docs/dev.html')) throw new Error('Build output docs/dev.html not found');
renameSync('docs/dev.html', 'docs/index.html');
copyFileSync('docs/index.html', 'index.html');
writeFileSync('docs/.nojekyll', ''); writeFileSync('.nojekyll', '');
console.log('Wrote docs/index.html and ./index.html (self-contained, no external assets)');
