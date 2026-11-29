import { readFileSync, readdirSync } from 'node:fs';
const html = readFileSync('dist/index.html', 'utf8');
const assets = readdirSync('dist/assets')
  .filter((file) => file.endsWith('.js'))
  .map((file) => readFileSync('dist/assets/' + file, 'utf8'))
  .join('\n');
for (const marker of [
  'TEST FIXTURE',
  'This journey is being implemented',
  'Recommendations are not available yet.',
  'Local development status',
])
  if ((html + '\n' + assets).includes(marker))
    throw new Error('Production build contains forbidden test/placeholder UI: ' + marker);
console.log('Production UI guard passed: no fixture banner, placeholder or development status.');
