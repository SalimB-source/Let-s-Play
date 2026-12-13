import assert from 'node:assert/strict';
import { build } from 'vite';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';

const previousEnv = process.env.NODE_ENV;
await build({
  logLevel: 'error',
  build: { ssr: 'scripts/rpg-story-narrative-smoke.jsx', outDir: 'node_modules/.cache/rpg-story-narrative', emptyOutDir: true },
});
if (previousEnv === undefined) delete process.env.NODE_ENV;
else process.env.NODE_ENV = previousEnv;
const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/jeu/sablier-de-bab-el', pretendToBeVisual: true,
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
try {
  const { checkRpgStoryNarrative, checkRpgStoryStorageDenied } = await import('../node_modules/.cache/rpg-story-narrative/rpg-story-narrative-smoke.js');
  await checkRpgStoryNarrative(assert);
  await checkRpgStoryStorageDenied(assert);
} finally {
  dom.window.close();
}

const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const story = readFileSync(new URL('../src/games/rpgStory.js', import.meta.url), 'utf8');
assert.match(page, /<RpgConqueteRecit progression=\{progressionHistoire\}/,
  'la chronique est montée dans l’écran de Conquête');
assert.doesNotMatch(page, /RpgStoryScene|screen\s*===\s*['"]histoire['"]|data-story-campaign/,
  'le parcours autonome archivé ne réapparaît pas dans la navigation active');
assert.match(story, /RPG_STORY_STORAGE_KEY = 'letsplay_sablier_histoire_v3'/,
  'la progression active est versionnée en v3');
assert.match(story, /cle === RPG_STORY_LEGACY_STORAGE_KEY\s*\?\s*\{\s*etagesVaincus:\s*value\.etagesVaincus\s*\}\s*:\s*value/s,
  'la migration v1 reprend les victoires sans inventer de scènes');
assert.match(story, /return normaliserProgressionHistoire\(cle === RPG_STORY_LEGACY_STORAGE_KEY/,
  'l’ancienne archive reste lue par le migrateur');

console.log('✓ Conquête : migration v2 sans perte d’étages, chronique séparée, journal sans effet et stockage refusé');
console.log('✓ Conquête : aucune route vers le lecteur autonome archivé');
