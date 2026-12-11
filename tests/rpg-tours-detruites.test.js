import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { tourEstTerminee } from '../src/games/rpgStory.js';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

/** La conquête conserve sa progression sans montrer de tours fumantes. */
test('une tour est terminée quand son dernier étage est debout... vaincu', () => {
  const tour = RPG_STORY_TOURS[0];
  const ids = tour.etages.map((etage) => etage.id);
  const progression = (vaincus) => ({ version: 2, etagesVaincus: vaincus, recit: null });

  assert.equal(tourEstTerminee(tour.id, progression([])), false, 'une tour neuve est intacte');
  assert.equal(tourEstTerminee(tour.id, progression(ids.slice(0, -1))), false,
    'il reste un étage : la tour tient encore');
  assert.equal(tourEstTerminee(tour.id, progression(ids)), true, 'tous les étages : la tour est tombée');
  assert.equal(tourEstTerminee('tour-inconnue', progression(ids)), false,
    'une tour inconnue n’est jamais « terminée »');
});

test('les aperçus gardent une tour intacte, même avec un ancien indicateur détruit', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Preview } = await vite.ssrLoadModule('/src/games/RpgStoryTowerPreview.jsx');
    const { MonumentCarte } = await vite.ssrLoadModule('/src/games/RpgConqueteCarte.jsx');
    for (const tour of RPG_STORY_TOURS) for (const terminee of [false, true]) {
      const avant = JSON.stringify(tour);
      const dom = new JSDOM(renderToStaticMarkup(React.createElement('div', null,
        React.createElement(Preview, { tour, detail: true, detruite: terminee }),
        React.createElement(MonumentCarte, { tourId: tour.id, terminee }))));
      const doc = dom.window.document;
      assert.equal(doc.querySelector('.is-detruite, .rpg-story-stage__badge--ruine'), null);
      assert.equal(doc.querySelector('[data-tower-detruite="oui"]'), null);
      assert.doesNotMatch(doc.body.textContent, /TOUR DÉTRUITE/);
      assert.ok(doc.querySelector('canvas'), 'la tour 3D normale est conservée');
      assert.ok(doc.querySelector('img').getAttribute('src').endsWith(`${tour.id}.webp`));
      assert.equal(JSON.stringify(tour), avant);
      dom.window.close();
    }
  } finally { await vite.close(); }
});

test('la scène montée ne crée plus de ruine ni de fumée et la page conserve la conquête', () => {
  const scene = lire('../src/games/rpgStoryTowerScene.js').split('export function mountStoryTowerScene')[1];
  assert.doesNotMatch(scene, /createStoryTowerRuin|ruin\?|if \(detruite\)|clippingPlanes/);
  assert.match(scene, /createStoryTowerModel/);
  assert.doesNotMatch(lire('../src/games/rpgStoryTowerScene.js'), /smokeTexture|createStoryTowerRuin|RUIN_PARTICLES/);
  assert.doesNotMatch(lire('../scripts/generate-conquete-towers.mjs'), /detruite|-ruine/);
  const preview = lire('../src/games/RpgStoryTowerPreview.jsx');
  assert.doesNotMatch(preview, /\bdetruite,|detruite =|is-detruite|TOUR DÉTRUITE/);
  const page = lire('../src/games/RpgDuelPage.jsx');
  assert.match(page, /const termineeLibre = tourEstTerminee\(tourLibre\.id, progressionHistoire\)/);
  assert.match(page, /<RpgStoryTowerPreview tour=\{tourLibre\} className="rpg-story-tour__banner" detail \/>/);
  assert.match(page, /termineeLibre && <section className="rpg-tour-terminee" aria-label="Tour conquise"/);
  const css = lire('../src/games/rpg-story.css');
  assert.doesNotMatch(css, /is-detruite|badge--ruine|rpg-story-braise/);
  assert.match(css, /\.rpg-story-stage\.is-ready \.rpg-story-stage__canvas \{ opacity: 1; \}/);
});
