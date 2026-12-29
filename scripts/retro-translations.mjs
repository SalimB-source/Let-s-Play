// Écrit les traductions anglaise et arabe des articles Rétro à partir de
// `src/retroData.js` (source de vérité). Le format est celui des autres corps
// d'article : `src/news/localized/<langue>/retro/<slug>.js`, chargé à l'ouverture
// de l'article seulement. Relancer après toute modification de `retroData.js`.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { RETRO_ARTICLES, RETRO_ORDER } from '../src/retroData.js';
import { LOCALIZED_FIELDS } from '../src/news/localized/index.js';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const LANGS = ['en', 'ar'];

for (const lang of LANGS) {
  for (const slug of RETRO_ORDER) {
    const article = RETRO_ARTICLES[slug];
    const copy = article[lang];
    const fields = {};
    for (const field of LOCALIZED_FIELDS) {
      if (copy[field] !== undefined && copy[field] !== '') fields[field] = copy[field];
    }
    const dir = join(ROOT, 'src/news/localized', lang, 'retro');
    mkdirSync(dir, { recursive: true });
    const header = `// Traduction ${lang} de /news/retro/${slug} — générée par scripts/retro-translations.mjs, ne pas éditer à la main.\n`;
    writeFileSync(join(dir, `${slug}.js`), `${header}const fields = ${JSON.stringify(fields, null, 2)};\nexport default fields;\n`);
    console.log(`ok ${lang}/retro/${slug}.js`);
  }
}
