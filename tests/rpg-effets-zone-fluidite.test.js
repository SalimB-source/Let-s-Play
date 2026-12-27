import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// Un canevas factice : il compte les toiles créées et repère tout flou d'ombre.
let toiles = 0;
function toileFactice() {
  toiles += 1;
  const toile = { width: 1, height: 1 };
  const pile = [];
  const matrice = { a: 1, d: 1, e: 0, f: 0 };
  const etat = { canvas: toile, globalAlpha: 1, flous: 0, traits: 0, set shadowBlur(v) { if (v > 0) this.flous += 1; },
    getTransform: () => ({ ...matrice }), save: () => pile.push(etat.globalAlpha), restore: () => { etat.globalAlpha = pile.pop() ?? 1; },
    stroke: () => { etat.traits += 1; },
    createImageData: (l, h) => ({ width: l, height: h, data: new Uint8ClampedArray(l * h * 4) }),
    createLinearGradient: () => ({ addColorStop() {} }), createRadialGradient: () => ({ addColorStop() {} }) };
  const ctx = new Proxy(etat, { get: (o, k) => (k in o ? o[k] : () => {}) });
  toile.getContext = () => ctx;
  return toile;
}
globalThis.document = { createElement: toileFactice };
const { dessinerZone, preparerZone } = await import('../src/games/rpgSortZoneCanvas.js');
const { dessinerTonnerre, orageVisuel, preparerTonnerre } = await import('../src/games/rpgTonnerre.js');

for (const element of ['neige', 'sable', 'tenebres', 'eau']) {
  test(`${element} : aucun flou recalculé à l'image, aucune texture nouvelle au second passage`, () => {
    const ctx = toileFactice().getContext('2d');
    const jouer = () => { const etat = preparerZone(element, 'zone', { w: 500, h: 200 }); for (let i = 0; i <= 78; i += 1) dessinerZone(ctx, etat, i / 78); return etat; };
    jouer();
    assert.equal(ctx.flous, 0, 'la lueur est peinte d’avance');
    const avant = toiles, etat = jouer();
    const propres = Object.values(etat.calques).flat().length + (etat.givre ? 1 : 0);
    assert.equal(toiles - avant, propres, 'seuls les calques de l’effet sont créés, jamais une texture par particule');
  });
}

test('feu : une grille bornée, aucun flou, aucune toile nouvelle au second passage', async () => {
  const { CASES_FEU, dessinerFeu, margesFeu, preparerFeu } = await import('../src/games/rpgZoneFeu.js');
  for (const zone of [{ w: 340, h: 70, forme: 'rangee' }, { w: 1900, h: 380, forme: 'rangee' }, { w: 420, h: 480, forme: 'carre' }]) {
    const ctx = toileFactice().getContext('2d');
    const etat = preparerFeu('zone', zone);
    assert.ok(etat.gl * etat.gh <= CASES_FEU * 1.05, 'le coût ne suit pas la taille de l’écran');
    for (const marge of Object.values(margesFeu(zone))) assert.ok(marge > 0 && Number.isFinite(marge));
    const jouer = () => { for (let i = 0; i <= 78; i += 1) dessinerFeu(ctx, etat, i / 78); };
    jouer();
    const avant = toiles;
    const opaques = [];
    for (let i = 0; i <= 78; i += 1) { dessinerFeu(ctx, etat, i / 78); opaques.push(etat.image.data.reduce((n, v, k) => n + (k % 4 === 3 && v > 200 ? 1 : 0), 0)); }
    assert.equal(toiles, avant); assert.equal(ctx.flous, 0);
    assert.equal(opaques[5], 0, 'rien ne brûle avant le coup');
    assert.ok(opaques[34] > etat.gl * etat.gh * .08, 'le plein feu couvre la zone');
    assert.ok(opaques[78] === 0, 'il ne reste rien à la fin');
  }
});

test('neige : un cristal fini de pousser n’est plus redessiné, même si l’horloge recule', () => {
  const ctx = toileFactice().getContext('2d');
  const etat = preparerZone('neige', 'zone', { w: 500, h: 200 });
  for (let i = 0; i <= 60; i += 1) dessinerZone(ctx, etat, i / 78);
  assert.ok(etat.givre.rang > etat.p.cristaux.length * .9);
  const grave = etat.givre.toile;
  dessinerZone(ctx, etat, .2);
  assert.equal(etat.givre.toile, grave);
  assert.ok(etat.givre.rang < etat.p.cristaux.length * .9, 'le givre repart de l’instant demandé');
});

test('tonnerre : le lancement ne peint rien, puis au plus un éclair par image', () => {
  const cartes = Array.from({ length: 8 }, (_, i) => ({ entityId: `e${i}`, left: 40 + i * 90, top: 200, width: 80, height: 110 }));
  const vue = { w: 800, h: 500, densite: 1 };
  const avant = toiles;
  const etat = preparerTonnerre(orageVisuel('orage', cartes, cartes), vue);
  assert.equal(toiles, avant, 'aucune toile avant la première image');
  const attendues = etat.file.length;
  const ctx = toileFactice().getContext('2d');
  dessinerTonnerre(ctx, etat, 0);
  assert.equal(etat.file.length, attendues - 1);
  for (let ms = 16; ms < 1300; ms += 16) dessinerTonnerre(ctx, etat, ms);
  assert.equal(etat.file.length, 0);
  assert.equal(ctx.flous, 0);
});

test('le décor 3D et le décor SVG se figent pendant un effet de zone', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-decor-anime.css', import.meta.url), 'utf8');
  assert.match(page, /useDecorFige\(tableRef, effetDeZoneEnCours\)/);
  assert.equal(page.match(/paused=\{animReduite \|\| Boolean\(effetDeZoneEnCours \|\| /g)?.length, 2, 'les deux moitiés de table');
  assert.match(css, /\[data-fige\] \* \{ animation-play-state: paused !important; \}/);
});

test('Harakiri : le décor se fige pendant le trait de feu, retiré dès qu’il s’éteint', async () => {
  const { DUREE_PROJECTILES_COMBAT, DUREE_TRAIT_FEU, estTraitFeu } = await import('../src/games/rpgProjectilesCombat.js');
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-effet-creature.css', import.meta.url), 'utf8');
  assert.ok(estTraitFeu({ variante: 'feu' })); assert.ok(!estTraitFeu({ variante: 'feu', effetVisuel: 'orbe-chaos' }));
  assert.match(page, /projectilesVisibles\.some\(estTraitFeu\)/);
  const delai = Number(css.match(/--effet-delai: ([\d.]+)s/)[1]) * 1000;
  const plusLongue = Math.max(...['halo', 'onde', 'fragment'].map((nom) => Number(css.match(new RegExp(`creature__${nom} \\{[^}]*calc\\(([\\d.]+)s`))[1]) * 1000));
  assert.ok(DUREE_TRAIT_FEU >= delai + plusLongue, 'le trait finit de jouer avant d’être retiré');
  assert.ok(DUREE_TRAIT_FEU < DUREE_PROJECTILES_COMBAT);
});
