#!/usr/bin/env node
// Traduction du stock d'articles — `npm run news:translate`.
//
// Elle parcourt le catalogue (rédaction, éditions quotidiennes, actus archivées),
// repère les articles sans traduction anglaise ou arabe, et les traduit avec le
// fournisseur configuré (`scripts/lib/llm.mjs`).
//
//   npm run news:translate                    # toutes les langues, tout le stock
//   npm run news:translate -- --lang=en       # une seule langue
//   npm run news:translate -- --limit=10      # les 10 articles les plus récents
//   npm run news:translate -- --slug=zelda-40th
//   npm run news:translate -- --force         # retraduit même ce qui existe
//   npm run news:translate -- --dry-run       # liste, sans appeler l'IA
//
// Les DOSSIERS (`/dossiers/<slug>`, texte dans `src/dossiersData.js`) suivent
// le même chemin : leur contenu traduit va dans
// `src/news/localized/<langue>/dossiers/<slug>.js`. `--kind=dossiers` ne traite
// qu'eux, `--kind=news` que les actus ; par défaut, les deux.
//
// Sans clé IA, la commande s'arrête proprement en le disant : le site continue
// d'afficher ces articles en français avec la mention « Version française ».

import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { detectLlm } from './lib/llm.mjs';
import {
  TRANSLATE_LANGS, translateStory, writeTranslations, regenerateLocalizedIndex, hasTranslation, localizedSlug,
  translateDossier, writeDossierTranslation, hasDossierTranslation, dossierCatalog,
} from './lib/translate.mjs';

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(SCRIPT_DIR, '..');
const args = process.argv.slice(2);
const option = (name) => {
  const inline = args.find((arg) => arg.startsWith(`--${name}=`));
  return inline ? inline.split('=').slice(1).join('=') : undefined;
};
const flag = (name) => args.includes(`--${name}`);

const DRY = flag('dry-run');
const FORCE = flag('force');
const LIMIT = Math.max(1, Number(option('limit') || 0) || Number.POSITIVE_INFINITY);
const ONLY_SLUG = option('slug');
const KIND = option('kind') || 'all';
if (!['all', 'news', 'dossiers'].includes(KIND)) {
  console.error('Type inconnu : --kind=news, --kind=dossiers (ou rien pour les deux).');
  process.exit(1);
}
const LANGS = (option('lang') ? option('lang').split(',') : TRANSLATE_LANGS)
  .map((lang) => lang.trim())
  .filter((lang) => TRANSLATE_LANGS.includes(lang));
if (!LANGS.length) {
  console.error(`Langues inconnues. Valeurs acceptées : ${TRANSLATE_LANGS.join(', ')}.`);
  process.exit(1);
}

// ------------------------------------------------------------ dossiers
const dossierStats = { done: 0, failed: 0, byLang: Object.fromEntries(LANGS.map((lang) => [lang, 0])) };
if (KIND !== 'news') {
  const dossiers = dossierCatalog()
    .filter((dossier) => !ONLY_SLUG || dossier.slug === ONLY_SLUG)
    .slice(0, KIND === 'dossiers' ? LIMIT : Number.POSITIVE_INFINITY);
  const missingDossiers = dossiers.filter((dossier) => FORCE || LANGS.some((lang) => !hasDossierTranslation(ROOT, dossier.slug, lang)));
  if (missingDossiers.length) {
    console.log(`Dossiers : ${dossiers.length} · à traduire : ${missingDossiers.length}.`);
    if (DRY) {
      for (const dossier of missingDossiers) {
        const missing = LANGS.filter((lang) => FORCE || !hasDossierTranslation(ROOT, dossier.slug, lang));
        console.log(`  · /dossiers/${dossier.slug} — ${missing.join(', ')}`);
      }
    } else {
      const llm = detectLlm();
      if (!llm) {
        console.error('Aucune clé IA configurée : les dossiers restent en français, avec la mention « Version française ».');
      } else {
        for (const dossier of missingDossiers) {
          const missing = LANGS.filter((lang) => FORCE || !hasDossierTranslation(ROOT, dossier.slug, lang));
          for (const lang of missing) {
            const result = await translateDossier(dossier, lang, llm);
            if (result.fields) {
              writeDossierTranslation(ROOT, dossier.slug, lang, result.fields);
              dossierStats.done += 1;
              dossierStats.byLang[lang] += 1;
              console.log(`  dossier /dossiers/${dossier.slug} → ${lang}`);
            } else {
              dossierStats.failed += 1;
              console.log(`  dossier /dossiers/${dossier.slug} → ${lang} : échec (${result.reason})`);
            }
          }
        }
      }
    }
  }
}
// `--kind=dossiers` : on s'arrête là, sans construire le catalogue des actus
// (un build SSR complet, inutile pour les dossiers).
if (KIND === 'dossiers') {
  console.log(`\nDossiers traduits : ${dossierStats.done}, échecs : ${dossierStats.failed}.`);
  process.exit(dossierStats.failed && !dossierStats.done ? 1 : 0);
}

// ------------------------------------------------------------ catalogue
const outDir = path.join(ROOT, 'node_modules/.cache/translate-catalog');
execFileSync(
  process.platform === 'win32' ? 'npx.cmd' : 'npx',
  ['vite', 'build', '--ssr', 'scripts/catalog-export.jsx', '--outDir', path.relative(ROOT, outDir), '--emptyOutDir', '--logLevel', 'error'],
  { cwd: ROOT, stdio: 'inherit' },
);
const { articles } = await import(path.join(outDir, 'catalog-export.js'));

const selected = articles
  .filter(({ key, story }) => !ONLY_SLUG || key === ONLY_SLUG || story.slug === ONLY_SLUG || localizedSlug(story) === ONLY_SLUG)
  .slice(0, LIMIT)
  // Ce qui manque dans AU MOINS une langue demandée.
  .filter(({ story }) => FORCE || LANGS.some((lang) => !hasTranslation(ROOT, story, lang)));

console.log(`Catalogue : ${articles.length} article(s) · à traduire : ${selected.length} (langues : ${LANGS.join(', ')})${DRY ? ' · mode simulation' : ''}.`);

if (!selected.length) {
  console.log('Tout est déjà traduit — rien à faire.');
  process.exit(0);
}

if (DRY) {
  for (const { key, story } of selected) {
    const missing = LANGS.filter((lang) => FORCE || !hasTranslation(ROOT, story, lang));
    console.log(`  · ${key} — ${missing.join(', ')}`);
  }
  process.exit(0);
}

const llm = detectLlm();
if (!llm) {
  console.error('Aucune clé IA configurée (OPENAI_API_KEY, ANTHROPIC_API_KEY, MISTRAL_API_KEY, GEMINI_API_KEY).');
  console.error('Les articles resteront en français sur le site, avec la mention « Version française ».');
  process.exit(1);
}

// ------------------------------------------------------------ traduction
const stats = { done: 0, skipped: 0, failed: 0, byLang: Object.fromEntries(LANGS.map((lang) => [lang, 0])) };
const failures = [];
let index = 0;

for (const { key, story } of selected) {
  index += 1;
  const missing = LANGS.filter((lang) => FORCE || !hasTranslation(ROOT, story, lang));
  if (!missing.length) { stats.skipped += 1; continue; }
  const fieldsByLang = {};
  for (const lang of missing) {
    const result = await translateStory(story, lang, llm);
    if (result.fields) {
      fieldsByLang[lang] = result.fields;
      stats.byLang[lang] += 1;
    } else {
      failures.push(`${key} → ${lang} : ${result.reason}`);
    }
  }
  if (Object.keys(fieldsByLang).length) {
    writeTranslations(ROOT, story, fieldsByLang);
    stats.done += 1;
    console.log(`  [${index}/${selected.length}] ${key} → ${Object.keys(fieldsByLang).join(', ')}`);
  } else {
    stats.failed += 1;
    console.log(`  [${index}/${selected.length}] ${key} — échec (${failures.at(-1)?.split(' : ').slice(1).join(' : ')})`);
  }
}

for (const lang of LANGS) regenerateLocalizedIndex(ROOT, lang);

console.log(`\nTerminé : ${stats.done} article(s) traduit(s), ${stats.failed} échec(s), ${stats.skipped} déjà à jour.`);
console.log(`Par langue : ${LANGS.map((lang) => `${lang}=${stats.byLang[lang]}`).join(' · ')}`);
if (failures.length) {
  console.log('\nÉchecs :');
  for (const failure of failures.slice(0, 20)) console.log(`  - ${failure}`);
  if (failures.length > 20) console.log(`  … et ${failures.length - 20} autre(s).`);
  process.exitCode = stats.done ? 0 : 1;
}
