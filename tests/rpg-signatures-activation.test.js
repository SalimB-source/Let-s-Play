import { placerRetoursEnAttente } from './helpers/rpgPlacementRetour.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPasserEffetCreature, rpgMobaResoudreRecherche } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { projectilesCombat } from '../src/games/rpgProjectilesCombat.js';
import { rpgMobaProjectiles } from '../src/games/rpgMobaCinematiques.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', lignes: mode !== 'Conquête', joueurCouleurs: ['braise', 'neige'], sorcierCouleurs: ['braise', 'neige'], rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, carte, emplacement = 0) {
  d.tour = cote; d[cote].main = [carte]; d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carte, 'left', emplacement) : rpgJouerCreature(d, cote, carte, null, { emplacement });
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 });
  return r.entite;
}
function activer(mode, d, cote, source, cibleId = null) {
  d.tour = cote; d.joueur.main = []; d.sorcier.main = [];
  const r = mode === 'Conquête' ? rpgMobaActiverCapacite(d, cote, source.id, rpgMobaChoixActivation(d, cote, source.id).find(c => c.cibleId === cibleId) ?? {})
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId })
      : rpgActiverCapacite(d, cote, source.id, cibleId);
  assert.ok(r.ok, JSON.stringify(r));
  if (d.effetCreatureEnAttente) {
    const suite = d.moba ? rpgMobaPasserEffetCreature(d, autre(cote)) : rpgResoudreEffetCreatureEnAttente(d, autre(cote));
    assert.ok(suite.ok, JSON.stringify(suite));
  }
}
const tirs = (d, variante) => (d.combatAnimations ?? []).filter(a => a.type === 'projectile-combat' && a.variante === variante);

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : soin sur les PV réellement gagnés, y compris le porteur`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'scalde-des-runes');
    const allie = poser(d, cote, 'chien-du-guet', 1);
    source.pv -= 1;
    const pvSource = source.pv, pvAllie = allie.pv;
    activer(mode, d, cote, source);
    assert.equal(source.pv, pvSource + 1);
    assert.equal(allie.pv, pvAllie);
    assert.deepEqual(tirs(d, 'soin').filter(a => a.cible.type === 'creature').map(a => a.cible.entiteId), [source.id]);
  });
  test(`${mode} ${cote} : tourbillon sur la victime renvoyée, pas sur le lanceur`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'sonneur-fele');
    const cible = poser(d, autre(cote), 'chien-du-guet');
    activer(mode, d, cote, source, cible.id);
    assert.ok(d[autre(cote)].main.includes('chien-du-guet'));
    assert.ok(!d[autre(cote)].creatures.some(e => e.id === cible.id));
    assert.deepEqual(tirs(d, 'renvoi').map(a => a.cible.entiteId), [cible.id]);
    const copie = JSON.parse(JSON.stringify(d));
    assert.deepEqual(tirs(copie, 'renvoi'), tirs(d, 'renvoi'), 'signal PvP sérialisable');
  });
  test(`${mode} ${cote} : brume de réanimation seulement après un choix valide et le retour en jeu`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'djinn-des-cendres-vengeresses');
    d[cote].cimetiere = ['djinn-de-la-fleche-ardente'];
    activer(mode, d, cote, source);
    assert.equal(tirs(d, 'reanimation').length, 0, 'aucune brume pendant le choix');
    assert.equal(tirs(d, 'renfort').length, 0, 'pas de projectile prématuré vers le sorcier');
    const resoudre = (index) => mode === 'Conquête' ? rpgMobaResoudreRecherche(d, cote, 'djinn-de-la-fleche-ardente', index)
      : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'choisir-renfort', index }) : rpgResoudreRenfortChoisi(d, cote, index);
    assert.equal(resoudre(99).ok, false);
    assert.equal(tirs(d, 'reanimation').length, 0);
    const r = resoudre(0); assert.ok(r.ok, JSON.stringify(r));
    placerRetoursEnAttente(d);
    const nouvelle = d[cote].creatures.find(e => e.carteId === 'djinn-de-la-fleche-ardente'); assert.ok(nouvelle);
    assert.deepEqual(tirs(d, 'reanimation').map(a => a.cible.entiteId), [nouvelle.id]);
    assert.equal(d[cote].cimetiere.length, 0);
    assert.equal(resoudre(0).ok, false);
    assert.equal(tirs(d, 'reanimation').length, 1, 'un seul effet par réanimation');
  });
}

test('géométrie : les nouvelles créatures sont mesurées après le rendu, les renvois gardent leur ancienne case', () => {
  const nouvelle = { entityId: 'nouvelle', left: 30, top: 50, width: 60, height: 80 };
  const morte = { entityId: 'renvoyee', left: 130, top: 150, width: 60, height: 80 };
  const event = { id: 1, type: 'projectile-combat', variante: 'reanimation', source: { entiteId: 'nouvelle' }, cible: { entiteId: 'nouvelle' } };
  const [tir] = projectilesCombat([event], [], [nouvelle]);
  assert.deepEqual([tir.x + tir.dx, tir.y + tir.dy], [60, 90]);
  const [renvoi] = projectilesCombat([{ ...event, variante: 'renvoi', cible: { entiteId: 'renvoyee' } }], [morte], [nouvelle]);
  assert.deepEqual([renvoi.x + renvoi.dx, renvoi.y + renvoi.dy], [160, 190]);
  const d = { combatAnimations: [event], moba: { lanes: [{ id: 'left', slots: { joueur: ['nouvelle'], sorcier: [] } }] } };
  const [moba] = rpgMobaProjectiles({ animationSeq: 0, cartes: [], positions: { cases: { 'left:joueur:0': nouvelle } } }, d);
  assert.deepEqual([moba.x + moba.dx, moba.y + moba.dy], [60, 90]);
});

test('rendu commun aux plateaux : signatures distinctes, calques décoratifs et vitesse accessible', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const { readFileSync } = await import('node:fs');
  const { DUREE_PROJECTILES_COMBAT } = await import('../src/games/rpgProjectilesCombat.js');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Projectile } = await vite.ssrLoadModule('/src/games/RpgProjectileCombat.jsx');
    for (const variante of ['soin', 'renvoi', 'reanimation']) for (const moba of [false, true]) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(Projectile, { tir: { variante, x: 20, y: 80, dx: 100, dy: -30 }, moba })));
      const fx = dom.window.document.querySelector(`[data-signature-activation="${variante}"]`);
      assert.ok(fx);
      assert.equal(fx.style.left, '120px'); assert.equal(fx.style.top, '50px');
      assert.equal(fx.getAttribute('aria-hidden'), 'true');
      assert.equal(fx.querySelectorAll('button, [tabindex]').length, 0);
      assert.ok(fx.querySelector('.rpg-signature-activation__anneau'));
      if (variante === 'soin') assert.equal(fx.querySelectorAll('.rpg-signature-activation__lumiere').length, 8);
      if (variante === 'renvoi') assert.equal(fx.querySelectorAll('.rpg-signature-activation__spirale').length, 3);
      if (variante === 'reanimation') {
        assert.equal(fx.querySelectorAll('.rpg-signature-activation__brume').length, 3);
        assert.equal(fx.querySelectorAll('.rpg-signature-activation__carte i').length, 4);
      }
      dom.window.close();
    }
    const css = readFileSync(new URL('../src/games/rpg-signatures-activation.css', import.meta.url), 'utf8');
    assert.match(css, /pointer-events: none/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(css, /\.rpg-signature-activation \{ display: none; \}/);
    assert.match(css, /var\(--rpg-anim-scale, 1\)/);
    assert.ok(DUREE_PROJECTILES_COMBAT >= 1200, 'les calques durent jusqu’à la fin de leur animation');
  } finally { await vite.close(); }
});
