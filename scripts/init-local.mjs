import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { randomBytes } from 'node:crypto';

if (existsSync('.dev.vars')) {
  console.log(
    'Existing private configuration preserved. External enablement is a separate validated step.',
  );
} else {
  const template = readFileSync('.env.example', 'utf8');
  writeFileSync(
    '.dev.vars',
    template.replace(/^SESSION_SECRET=$/m, `SESSION_SECRET=${randomBytes(48).toString('hex')}`),
    { flag: 'wx' },
  );
  console.log(
    'Private local signing configuration created; external dispatch disabled. No provider keys supplied.',
  );
}
