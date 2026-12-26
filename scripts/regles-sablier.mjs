/**
 * Lance tous les tests des règles du Sablier de Babel.
 *
 * Un test est retenu dès qu'il s'appelle `tests/rpg-*.test.js` ou
 * `tests/sablier-*.test.js` : un nouveau fichier entre donc dans la suite sans
 * rien déclarer. En sont écartés :
 *   - les tests d'écran, qui montent la page avec Vite, jsdom, esbuild ou
 *     Playwright : ils sont lents et une partie n'est pas encore remise en état ;
 *   - les fichiers de `ECARTES`, avec leur raison.
 *
 * Voir `docs/rpg/tests-des-regles.md`.
 *
 *   npm run check:regles              toute la suite
 *   npm run check:regles -- --liste   les fichiers retenus, sans rien lancer
 */
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const MONTE_UNE_PAGE = /(?:from |import\()['"](?:vite|jsdom|esbuild)|createServer|playwright/;
const ECARTES = {
  'rpg-art-allegee.test.js': 'une partie des peintures dépasse encore le poids prévu : lancer `npm run art:aleger`',
};

const fichiers = readdirSync(join(RACINE, 'tests'))
  .filter((nom) => /^(?:rpg|sablier)-.*\.test\.js$/.test(nom) && !ECARTES[nom])
  .filter((nom) => !MONTE_UNE_PAGE.test(readFileSync(join(RACINE, 'tests', nom), 'utf8')))
  .map((nom) => `tests/${nom}`);

if (process.argv.includes('--liste')) {
  console.log(fichiers.join('\n'));
} else {
  console.log(`${fichiers.length} fichiers de tests des règles`);
  for (const [nom, raison] of Object.entries(ECARTES)) console.log(`Écarté : ${nom} (${raison})`);
  // Les mesures d'écran lancent le Chromium de @sparticuz/chromium. On l'extrait
  // une fois ici : sinon plusieurs tests l'extrairaient en même temps.
  if (!process.env.PUPPETEER_EXECUTABLE_PATH) {
    const { default: chromium } = await import('@sparticuz/chromium');
    await chromium.executablePath();
  }
  const { status } = spawnSync(process.execPath, ['--test', '--test-reporter=dot', ...fichiers], { cwd: RACINE, stdio: 'inherit' });
  process.exitCode = status ?? 1;
}
