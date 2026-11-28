import assert from 'node:assert/strict';
import { build } from 'vite';
import { JSDOM } from 'jsdom';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';

const env = process.env.NODE_ENV;
await build({ logLevel: 'error', build: { ssr: 'scripts/rpg-sites-render-smoke.jsx', outDir: 'node_modules/.cache/rpg-sites', emptyOutDir: true } });
if (env === undefined) delete process.env.NODE_ENV; else process.env.NODE_ENV = env;
const { siteTable, siteApercu } = await import('../node_modules/.cache/rpg-sites/rpg-sites-render-smoke.js');
const dom = new JSDOM('<!doctype html><body></body>');
const etapes = RPG_SITES_LEGENDAIRES.flatMap((carte) =>
  Array.from({ length: carte.site.compteurs }, (_, i) => {
    const heures = carte.site.compteurs - i;
    return [carte.id, heures, carte.site.arts[heures]];
  }));
for (const [id, heures, image] of [['source-de-bimini', 2, 'source-de-bimini-2'], ['le-tresor-de-lima', 1, 'le-tresor-de-lima-1'], ...etapes]) {
  dom.window.document.body.innerHTML = siteTable(id, heures);
  const carte = dom.window.document.querySelector('button.rpg-card--site');
  assert.ok(carte);
  assert.match(carte.querySelector('.rpg-site-cube__face img').src, new RegExp(`${image}\\.jpg`));
  assert.ok(carte.querySelector('[data-compteur="heures"]'));
  assert.match(carte.getAttribute('aria-label'), new RegExp(`${heures} compteur`));
  assert.equal(carte.querySelector('.rpg-card__foot'), null);
  assert.ok(carte.querySelector('.rpg-site-cube__energie'));
  if (id === 'forge-des-rois-cendres') {
    assert.equal(carte.querySelector('.rpg-site-cube').dataset.siteEtape, String(2 - heures));
    assert.equal(carte.querySelector('.rpg-site-cube').dataset.siteDerniere, heures === 1 ? 'true' : undefined);
  }
  dom.window.document.body.innerHTML = siteApercu(id);
  assert.equal(dom.window.document.querySelector('.rpg-site-cube'), null, 'la fiche reste une carte lisible');
}
dom.window.close();
console.log('✓ Sites : cubes en jeu, compteur et étapes, fiches inchangées.');
