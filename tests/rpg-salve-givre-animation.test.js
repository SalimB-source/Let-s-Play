import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgReglerHasard, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const ARCHERE = 'archere-viking-du-givre';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba, side) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', joueurCouleurs: ['neige'], sorcierCouleurs: ['neige'], lignes: !moba, rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, side, carte, slot) {
  d.tour = side; d[side].main = [carte]; d[side].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[side] = false;
  // En Conquête, les indices suivent les cinq cases physiques du plateau.
  const res = d.moba ? rpgMobaJouerCreature(d, side, carte, slot < 2 ? 'left' : slot === 2 ? 'center' : 'right', slot < 2 ? slot : slot === 2 ? 0 : slot - 3)
    : rpgJouerCreature(d, side, carte, null, { emplacement: slot });
  assert.ok(res.ok, `${carte} ${side} slot ${slot}: ${JSON.stringify(res)}`);
  Object.assign(res.entite, { ready: true, malInvocation: false, tourPose: 0 });
  return res.entite;
}
function scene(moba, side) {
  const d = partie(moba, side), adv = autre(side);
  const source = poser(d, side, ARCHERE, moba ? 0 : 4);
  const cibles = [0, 1, 2].map(i => poser(d, adv, 'chien-du-guet', i));
  // En Duel, la quatrième tient l'autre rangée ; Conquête n'en a qu'une par camp.
  cibles.push(moba ? poser(d, adv, 'chien-du-guet', 3) : poser(d, adv, 'guetteur-corbeau', 4));
  for (const cible of cibles) Object.assign(cible, { pv: 8, pvMax: 8, def: 8, esquive: 0 });
  d.tour = side; d.joueur.main = []; d.sorcier.main = [];
  return { d, source, cibles, adv };
}
function salve(mode, d, side, source) {
  const zone = mode === 'Conquête' ? rpgMobaChoixActivation(d, side, source.id)[0].zone
    : { forme: 'rangee', camp: autre(side), ligne: 'front' };
  const res = mode === 'Conquête' ? rpgMobaActiverCapacite(d, side, source.id, { cibleId: null, zone })
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: source.id, zone })
      : rpgActiverCapacite(d, side, source.id, null, { zone });
  assert.ok(res.ok, JSON.stringify(res));
  if (d.effetCreatureEnAttente) {
    const suite = d.moba ? rpgMobaPasserEffetCreature(d, autre(side)) : rpgResoudreEffetCreatureEnAttente(d, autre(side));
    assert.ok(suite.ok, JSON.stringify(suite));
  }
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) test(`${mode} ${side} : flèches de glace pour chaque victime de la rangée, y compris un mort et un gel raté`, () => {
  const { d, source, cibles } = scene(mode === 'Conquête', side);
  cibles[0].pv = cibles[0].def = cibles[0].pvMax = 1;
  // Pas de gel : la pluie de flèches est l’impact de la Salve, pas le gel.
  rpgReglerHasard(d, () => .99);
  const seq = d.combatAnimationSeq ?? 0;
  salve(mode, d, side, source);
  const tirs = d.combatAnimations.filter(a => a.id > seq && a.type === 'projectile-combat');
  const nbVictimes = mode === 'Conquête' ? 4 : 3;
  assert.equal(tirs.length, nbVictimes, 'une seule pluie par créature dans la zone');
  assert.deepEqual(tirs.map(a => a.variante), Array(nbVictimes).fill('fleches-glace'));
  assert.deepEqual(tirs.map(a => a.cible.entiteId), cibles.slice(0, nbVictimes).map(c => c.id));
  assert.ok(tirs.every(a => a.source.entiteId === source.id && a.source.cote === side));
  assert.ok(!d[autre(side)].creatures.some(c => c.id === cibles[0].id));
  assert.deepEqual(JSON.parse(JSON.stringify(tirs)), tirs, 'signal transmissible en PvP');
  const nombre = d.combatAnimations.length;
  const seconde = mode === 'Conquête' ? rpgMobaActiverCapacite(d, side, source.id, { cibleId: null, zone: { forme: 'rangee-moba', camp: autre(side) } }) : rpgActiverCapacite(d, side, source.id, null);
  assert.equal(seconde.ok, false);
  assert.equal(d.combatAnimations.length, nombre, 'pas de nouvelle pluie après utilisation');
});

test('les flèches tombent du haut de chaque victime, pas depuis le porteur, même si elle a disparu', async () => {
  const { projectilesCombat } = await import('../src/games/rpgProjectilesCombat.js');
  const { rpgMobaProjectiles } = await import('../src/games/rpgMobaCinematiques.js');
  const source = { entityId: 'archere', left: 200, top: 400, width: 60, height: 80 };
  const cible = { entityId: 'victime', left: 20, top: 200, width: 60, height: 80 };
  const animation = { id: 9, type: 'projectile-combat', variante: 'fleches-glace', source: { entiteId: 'archere' }, cible: { entiteId: 'victime' } };
  const [duel] = projectilesCombat([animation], [source, cible]);
  assert.equal(duel.x + duel.dx, 50);
  assert.equal(duel.y + duel.dy, 240);
  assert.ok(duel.dy > 0 && duel.y < cible.top, 'chute depuis le ciel pour les deux camps');
  const avant = { animationSeq: 8, cartes: [{ entityId: 'archere', laneId: 'left', side: 'joueur', slot: 0 }, { entityId: 'victime', laneId: 'right', side: 'sorcier', slot: 0 }], positions: { cases: { 'left:joueur:0': source, 'right:sorcier:0': cible } } };
  const [moba] = rpgMobaProjectiles(avant, { combatAnimations: [animation], moba: { lanes: [] } });
  assert.deepEqual([moba.x, moba.y, moba.dx, moba.dy], [duel.x, duel.y, duel.dx, duel.dy]);
  assert.deepEqual(rpgMobaProjectiles({ ...avant, animationSeq: 9 }, { combatAnimations: [animation] }), [], 'les anciens tirs ne sont pas rejoués');
});

test('rendu partagé : trois flèches cristallines, impact, éclats, aucun contrôle et mouvement réduit respecté', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const { readFileSync } = await import('node:fs');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Projectile } = await vite.ssrLoadModule('/src/games/RpgProjectileCombat.jsx');
    for (const moba of [false, true]) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(Projectile, { tir: { variante: 'fleches-glace', x: 26, y: 100, dx: 24, dy: 140 }, moba })));
      const pluie = dom.window.document.querySelector('[data-salve-givre]');
      assert.equal(pluie.style.left, '50px'); assert.equal(pluie.style.top, '240px');
      assert.equal(pluie.getAttribute('aria-hidden'), 'true');
      assert.equal(pluie.querySelectorAll('svg.rpg-salve-givre__fleche').length, 3);
      assert.equal(pluie.querySelectorAll('.rpg-salve-givre__eclat').length, 6);
      assert.ok(pluie.querySelector('.rpg-salve-givre__impact'));
      assert.equal(pluie.querySelectorAll('button, [tabindex], img').length, 0);
      dom.window.close();
    }
    const css = readFileSync(new URL('../src/games/rpg-salve-givre.css', import.meta.url), 'utf8');
    assert.match(css, /pointer-events: none/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(css, /\.rpg-salve-givre \{ display: none; \}/);
    assert.match(css, /var\(--rpg-anim-scale, 1\)/);
  } finally { await vite.close(); }
});
