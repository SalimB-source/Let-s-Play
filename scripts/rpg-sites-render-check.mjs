import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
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

const duelSource = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const sideCss = readFileSync(new URL('../src/games/rpg-sites.css', import.meta.url), 'utf8');
assert.match(duelSource, /rendreSitesLateraux\('sorcier', sitesEnnemi\)/, 'les emplacements adverses sont rendus sur le côté');
assert.match(duelSource, /rendreSitesLateraux\('joueur', sitesJoueur\)/, 'les emplacements du joueur sont rendus sur le côté');
assert.match(duelSource, /rendreSlot\('structure', structure, 'Structure'\)[\s\S]*rendreSlot\('site', site, 'Site légendaire'\)/, 'un seul emplacement de chaque famille est affiché par camp');
assert.match(sideCss, /\.rpg-sites-lateraux--ennemi\s*\{\s*top:\s*19%/, 'les emplacements adverses sont ancrés dans la moitié haute');
assert.match(sideCss, /\.rpg-sites-lateraux--joueur\s*\{\s*bottom:\s*19%/, 'les emplacements du joueur sont ancrés dans la moitié basse');
assert.match(sideCss, /left:\s*clamp\(390px, 30%, 500px\)/, 'les emplacements sont décalés après les plaques et piles deck/cimetière, avant le champ');
assert.match(sideCss, /width:\s*clamp\(64px, 5vw, 82px\)/, 'les emplacements reprennent une taille proche des cartes de deck et de cimetière');
assert.match(sideCss, /transform:\s*translateX\(-100%\)/, 'les emplacements restent dans la gouttière avant les rangées de créatures');
assert.match(sideCss, /left:\s*clamp\(250px, 24vw, 290px\)/, 'la disposition mobile réserve une gouttière après les éléments latéraux');
assert.match(sideCss, /width:\s*clamp\(56px, 5\.6vw, 70px\)/, 'les emplacements gardent une taille cohérente sur mobile');
assert.ok(sideCss.includes(`.rpg-battle[data-scene="duel"].rpg-battle--touch .card-table > .rpg-sites-lateraux {
    left: 390px;
    width: clamp(50px, 3.7vw, 58px);`),
  'le paysage tactile garde des emplacements compacts même sur grand écran');
assert.ok(sideCss.includes(`.rpg-battle[data-scene="duel"].rpg-battle--touch .card-table > .rpg-sites-lateraux--ennemi {
    top: 11%;`), 'le groupe adverse reste dans la moitié haute');
assert.ok(sideCss.includes(`.rpg-battle[data-scene="duel"].rpg-battle--touch .card-table > .rpg-sites-lateraux--joueur {
    bottom: 11%;`), 'le groupe du joueur reste dans la moitié basse');
console.log('✓ Emplacements latéraux : une structure et un site par camp, compacts et séparés hors des rangées de combat.');

const duelSlots = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const siteCardSource = duelSlots.slice(duelSlots.indexOf('const rendreSitesLateraux'), duelSlots.indexOf('// Mode essai :'));
assert.match(siteCardSource, /canTarget=\{false\}/, 'les structures et sites ne sont jamais des cibles de combat');
assert.match(siteCardSource, /spellTarget=\{false\}/, 'les structures et sites ne reçoivent pas de ciblage visuel de sort');
assert.doesNotMatch(siteCardSource, /onClick=\{\(\) => \(cote === 'joueur'/, 'un clic sur un emplacement latéral ne déclenche pas une attaque');
assert.doesNotMatch(duelSlots, /siteEveille && <footer className="rpg-card__foot"/, 'les sites ne présentent aucun point de défense');
console.log('✓ Structures et sites : aucun point de défense affiché, aucune cible d’attaque.');
