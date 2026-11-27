import { cpSync, mkdirSync, writeFileSync } from 'node:fs';
import { resolve, join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-frontend.ts';

const repository = dirname(fileURLToPath(import.meta.url));
const destination = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');
// Protect the source files from an accidental in-place output run.
if (destination === repository || destination === join(repository, 'app') || destination === join(repository, 'screenshots')) {
  throw new Error('The output directory must not replace entry source files.');
}
mkdirSync(destination, { recursive: true });
for (const directory of ['app', 'screenshots']) {
  cpSync(join(repository, directory), join(destination, directory), { recursive: true });
}
const dossier = buildDossier(destination, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
writeFileSync(join(destination, 'dossier.json'), dossier);
console.log('Nusa: site, screenshots and dossier written.');
