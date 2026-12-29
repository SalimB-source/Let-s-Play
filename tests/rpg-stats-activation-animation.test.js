import { rpgAvancerEvolution } from '../src/games/rpgEvolution.js';
import { cardById } from '../src/games/rpgCards.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgActiverEffetReponse, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { projectilesCombat } from '../src/games/rpgProjectilesCombat.js';
import { rpgMobaProjectiles } from '../src/games/rpgMobaCinematiques.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('porteuse-de-cruches', 'vipere-de-verre', 'drakkar-a-tete-de-dragon');

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', lignes: mode !== 'Conquête', joueurCouleurs: ['braise', 'neige'], sorcierCouleurs: ['braise', 'neige'], rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, carte, emplacement = 0, cibleId = null) {
  d.tour = cote; d[cote].main = [carte, ...Array(5).fill('chien-du-guet')]; d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const retourIds = Array(retoursAuDeckInvocation(cardById(carte), d, cote)).fill('chien-du-guet');
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carte, 'left', emplacement, { retourIds }) : rpgJouerCreature(d, cote, carte, cibleId, { emplacement, retourIds });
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
  if (mode !== 'Conquête') {
  test(`${mode} ${cote} : runes du Drakkar sur les bénéficiaires réels, dont le porteur`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'drakkar-a-tete-de-dragon');
    const allie = poser(d, cote, 'chien-du-guet', 1), ennemi = poser(d, autre(cote), 'chien-du-guet');
    const avant = [source.atk, allie.atk, ennemi.atk];
    activer(mode, d, cote, source);
    assert.deepEqual([source.atk, allie.atk, ennemi.atk], [avant[0] + 2, avant[1] + 2, avant[2]]);
    const effets = tirs(d, 'bonus-stats');
    assert.deepEqual(new Set(effets.map(e => e.cible.entiteId)), new Set([source.id, allie.id]));
    assert.ok(effets.every(e => e.variation.atk === 2 && e.variation.def === 0));
    assert.equal(tirs(d, 'renfort').length, 0, 'aucun second projectile de bonus');
    assert.equal(tirs(d, 'malus-stats').length, 0);
    assert.deepEqual(JSON.parse(JSON.stringify(effets)), effets);
  });
  test(`${mode} ${cote} : liens sombres sur le malus réel et sa cible seulement`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'porteuse-de-cruches');
    const cible = poser(d, autre(cote), 'chien-du-guet');
    Object.assign(cible, { atk: 0, def: 8, pv: 8, pvMax: 8 });
    activer(mode, d, cote, source, cible.id);
    const effets = tirs(d, 'malus-stats');
    assert.equal(effets.length, 1);
    assert.equal(effets[0].cible.entiteId, cible.id);
    assert.deepEqual(effets[0].variation, { atk: 0, def: -2 }, 'ne pas annoncer −1 ATQ quand la cible est déjà à zéro');
    assert.equal(cible.pvMax, 6);
    assert.equal(tirs(d, 'ombre').length, 0);
  });
  test(`${mode} ${cote} : aucun lien si la protection refuse l’affaiblissement`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'porteuse-de-cruches');
    const cible = poser(d, autre(cote), 'chien-du-guet');
    cible.protectionSortsContre = ['eau'];
    d.tour = cote;
    const pv = cible.pvMax;
    mode === 'Conquête' ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: cible.id }) : rpgActiverCapacite(d, cote, source.id, cible.id);
    assert.equal(cible.pvMax, pv);
    assert.equal(tirs(d, 'malus-stats').length, 0);
  });
  } else {
    test(`Conquête ${cote} : les capacités hors audit ne deviennent pas activables avec leur animation`, () => {
      for (const carte of ['drakkar-a-tete-de-dragon', 'porteuse-de-cruches']) {
        const d = partie(mode, cote), source = poser(d, cote, carte);
        poser(d, autre(cote), 'chien-du-guet'); d.tour = cote;
        assert.deepEqual(rpgMobaChoixActivation(d, cote, source.id), []);
        assert.equal(tirs(d, 'bonus-stats').length + tirs(d, 'malus-stats').length, 0);
      }
    });
  }
  test(`${mode} ${cote} : bonus avant le combat sans confondre les blessures avec un malus de DEF`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'sentinelle-des-sables');
    rpgAvancerEvolution(cardById(source.carteId),source);rpgAvancerEvolution(cardById(source.carteId),source);
    const cible = poser(d, autre(cote), 'chien-du-guet');
    Object.assign(cible, { atk: 1, def: 15, pv: 15, pvMax: 15 });
    activer(mode, d, cote, source, cible.id);
    assert.equal(tirs(d, 'malus-stats').length, 0);
    assert.deepEqual(tirs(d, 'bonus-stats').map(e => [e.cible.entiteId, e.variation]), [[source.id, { atk: 2, def: 2 }]]);
  });
}

test('les deux géométries conservent les valeurs réellement appliquées', () => {
  const event = { id: 1, type: 'projectile-combat', variante: 'bonus-stats', source: { entiteId: 'source' }, cible: { entiteId: 'cible' }, variation: { atk: 2, def: 1 } };
  const positions = [{ entityId: 'source', left: 0, top: 10, width: 30, height: 40 }, { entityId: 'cible', left: 100, top: 200, width: 30, height: 40 }];
  assert.deepEqual(projectilesCombat([event], positions)[0].variation, event.variation);
  const avant = { animationSeq: 0, cartes: [{ entityId: 'source', laneId: 'left', side: 'joueur', slot: 0 }, { entityId: 'cible', laneId: 'left', side: 'sorcier', slot: 0 }], positions: { cases: { 'left:joueur:0': positions[0], 'left:sorcier:0': positions[1] } } };
  assert.deepEqual(rpgMobaProjectiles(avant, { combatAnimations: [event], moba: { lanes: [] } })[0].variation, event.variation);
});

test('rendu des runes et des liens : un seul jeu de valeurs, décoratif et ancré sur la cible', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const { readFileSync } = await import('node:fs');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Projectile } = await vite.ssrLoadModule('/src/games/RpgProjectileCombat.jsx');
    for (const moba of [false, true]) for (const variante of ['bonus-stats', 'malus-stats']) {
      const variation = variante === 'bonus-stats' ? { atk: 2, def: 1 } : { atk: 0, def: -2 };
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(Projectile, { moba, tir: { variante, variation, x: 10, y: 20, dx: 100, dy: 200 } })));
      const fx = dom.window.document.querySelector('[data-signature-activation]');
      assert.equal(fx.getAttribute('aria-hidden'), 'true');
      assert.equal(fx.style.left, '110px'); assert.equal(fx.style.top, '220px');
      assert.equal(fx.querySelectorAll('button, [tabindex]').length, 0);
      assert.equal(fx.querySelectorAll('.rpg-signature-activation__variation').length, 1);
      assert.equal(fx.querySelectorAll('.rpg-projectile-combat__tete').length, 0, 'pas de projectile supplémentaire');
      if (variante === 'bonus-stats') {
        assert.equal(fx.querySelectorAll('.rpg-signature-activation__runes i').length, 4);
        assert.match(fx.textContent, /\+2 ATQ\+1 DEF/);
      } else {
        assert.equal(fx.querySelectorAll('.rpg-signature-activation__liens i').length, 3);
        assert.equal(fx.querySelector('.rpg-signature-activation__variation').textContent, '−2 DEF');
      }
      dom.window.close();
    }
    const css = readFileSync(new URL('../src/games/rpg-signatures-activation.css', import.meta.url), 'utf8');
    assert.match(css, /pointer-events: none/);
    assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
    assert.match(css, /var\(--rpg-anim-scale, 1\)/);
  } finally { await vite.close(); }
});

for (const contre of [false, true]) test(`les statistiques ne s’animent qu’après la réponse adverse (${contre ? 'contrée' : 'passée'})`, () => {
  const d = partie('Duel', 'joueur'), source = poser(d, 'joueur', 'drakkar-a-tete-de-dragon');
  const vipere = poser(d, 'sorcier', 'vipere-de-verre', 0, source.id);
  d.tour = 'joueur'; d.joueur.main = []; d.sorcier.main = [];
  const avant = source.atk;
  const annonce = rpgActiverCapacite(d, 'joueur', source.id, null);
  assert.ok(annonce.ok, JSON.stringify(annonce));
  assert.equal(annonce.effetEnAttente, true);
  assert.equal(tirs(d, 'bonus-stats').length, 0);
  const suite = contre ? rpgActiverEffetReponse(d, 'sorcier', vipere.id) : rpgResoudreEffetCreatureEnAttente(d, 'sorcier');
  assert.ok(suite.ok, JSON.stringify(suite));
  assert.equal(source.atk, avant + (contre ? 0 : 2));
  assert.equal(tirs(d, 'bonus-stats').length, contre ? 0 : 1);
});
