import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgActiverEffetReponse, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie, rpgMobaActiverEffetReponse } from '../src/games/rpgMobaLocal.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { projectilesCombat } from '../src/games/rpgProjectilesCombat.js';
import { rpgMobaProjectiles } from '../src/games/rpgMobaCinematiques.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('vipere-de-verre', 'drakkar-a-tete-de-dragon');
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
const effets = (d, variante) => (d.combatAnimations ?? []).filter(a => a.type === 'projectile-combat' && a.variante === variante);
function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', lignes: !moba, joueurCouleurs: ['sable', 'eau'], sorcierCouleurs: ['sable', 'eau'], rng: () => .99 });
  Object.assign(d, { tour: 'joueur', phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, c, id, slot = 0, lane = 'left') {
  d.tour = c; d[c].main = [id, ...Array(5).fill('chien-du-guet')]; d[c].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[c] = false;
  const retourIds = Array(retoursAuDeckInvocation(cardById(id), d, c)).fill('chien-du-guet');
  return d.moba ? rpgMobaJouerCreature(d, c, id, lane, slot, { retourIds }) : rpgJouerCreature(d, c, id, null, { emplacement: slot, retourIds });
}
for (const moba of [false, true]) for (const c of ['joueur', 'sorcier']) {
  test(`${moba ? 'Conquête' : 'Duel/PvP'} ${c} : un portail par jeton réellement créé`, () => {
    const d = partie(moba), r = poser(d, c, 'kusayla-roi-des-imazighen');
    assert.ok(r.ok, JSON.stringify(r));
    const jetons = d[c].creatures.filter(e => e.jeton);
    assert.equal(jetons.length, 1);
    assert.deepEqual(effets(d, 'portail-jeton').map(a => a.cible.entiteId), jetons.map(e => e.id));
    for (const event of effets(d, 'portail-jeton')) assert.deepEqual(event.source, event.cible);
    assert.deepEqual(JSON.parse(JSON.stringify(effets(d, 'portail-jeton'))), effets(d, 'portail-jeton'));
    const vue = rpgPvpVue(d, 'sorcier');
    assert.equal(effets(vue, 'portail-jeton')[0].cible.cote, autre(c));
  });
  test(`${moba ? 'Conquête' : 'Duel'} ${c} : aucune place légale, aucun portail`, () => {
    const d = partie(moba);
    if (moba) {
      for (const [lane, slot] of [['left', 1]]) {
        const rempli = poser(d, c, 'chien-du-guet', slot, lane);
        assert.ok(rempli.ok, JSON.stringify(rempli));
      }
    } else {
      for (let i = 1; i < 6; i++) d[c].creatures.push({ id: `plein-${i}`, carteId: 'chien-du-guet', emplacement: i, pv: 4, pvMax: 4, atk: 1, def: 4 });
    }
    const r = poser(d, c, 'kusayla-roi-des-imazighen');
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(effets(d, 'portail-jeton').length, 0);
  });
  test(`${moba ? 'Conquête' : 'Duel'} ${c} : une magie contrée émet un seul sceau après résolution`, () => {
    const d = partie(moba), adverse = autre(c);
    const pose = poser(d, c, 'drake-des-marees'); assert.ok(pose.ok, JSON.stringify(pose));
    Object.assign(pose.entite, { ready: true, malInvocation: false, tourPose: 0 });
    d.tour = adverse; d[adverse].main = ['appel-des-marees']; d[c].main = [];
    if (moba) {
      const annonce = rpgMobaLancerMagie(d, adverse, 'appel-des-marees', null, null, null, { ouvrirReponse: true });
      assert.ok(annonce.ok, JSON.stringify(annonce));
      assert.equal(effets(d, 'contre').length, 0);
      const r = rpgMobaActiverEffetReponse(d, c, pose.entite.id);
      assert.ok(r.ok && r.contre, JSON.stringify(r));
    } else {
      d.annonce = { cote: adverse, carteId: 'appel-des-marees' }; d.fenetreReponse = true;
      const r = rpgActiverEffetReponse(d, c, pose.entite.id);
      assert.ok(r.ok && r.contre, JSON.stringify(r));
    }
    const [event] = effets(d, 'contre');
    assert.equal(effets(d, 'contre').length, 1);
    assert.equal(event.source.type, 'creature'); assert.equal(event.source.entiteId, pose.entite.id); assert.equal(event.source.cote, c);
    assert.equal(event.cible.type, 'sorcier'); assert.equal(event.cible.cote, adverse);
    assert.equal(d[adverse].cimetiere.filter(id => id === 'appel-des-marees').length, 1);
    assert.equal(pose.entite.activationUtiliseeMatch, true);
    const avant = effets(d, 'contre').length;
    (moba ? rpgMobaActiverEffetReponse : rpgActiverEffetReponse)(d, c, pose.entite.id);
    assert.equal(effets(d, 'contre').length, avant, 'pas de sceau pour une tentative refusée');
  });
}
for (const contre of [false, true]) test(`capacité ${contre ? 'contrée' : 'passée'} : sceau seulement sur le contre réel`, () => {
  const d = partie();
  function presence(c, id) {
    const carte = cardById(id), e = { id: `${c}-${id}`, carteId: id, name: carte.name, atk: carte.atk, def: 10, pv: 10, pvMax: 10, ready: true, malInvocation: false };
    d[c].creatures.push(e); return e;
  }
  const source = presence('joueur', 'drakkar-a-tete-de-dragon'), cible = presence('sorcier', 'chien-du-guet'), vipere = presence('sorcier', 'vipere-de-verre');
  const r = rpgActiverCapacite(d, 'joueur', source.id);
  assert.ok(r.ok && r.effetEnAttente, JSON.stringify(r)); assert.equal(effets(d, 'contre').length, 0);
  const suite = contre ? rpgActiverEffetReponse(d, 'sorcier', vipere.id) : rpgResoudreEffetCreatureEnAttente(d, 'sorcier');
  assert.ok(suite.ok, JSON.stringify(suite)); assert.equal(effets(d, 'contre').length, contre ? 1 : 0);
  if (contre) assert.equal(effets(d, 'contre')[0].cible.entiteId, source.id);
  assert.equal(source.atk, cardById(source.carteId).atk + (contre ? 0 : 2));
  assert.equal(cible.pv, 10);
});

test('géométrie : nouveaux jetons après rendu et contres depuis la main', () => {
  const rect = { left: 20, top: 40, width: 60, height: 80 };
  const event = { id: 1, type: 'projectile-combat', variante: 'portail-jeton', source: { entiteId: 'jeton' }, cible: { entiteId: 'jeton' } };
  const apres = [{ entityId: 'jeton', ...rect }], avant = [];
  avant.avatarRects = { joueur: rect, sorcier: { ...rect, top: 400 } };
  assert.equal(projectilesCombat([event], avant, apres)[0].dy, 0);
  const contre = { ...event, variante: 'contre', source: { type: 'sorcier', cote: 'joueur' }, cible: { type: 'sorcier', cote: 'sorcier', mobaVoies: ['left'] } };
  assert.equal(projectilesCombat([contre], avant)[0].dy, 360);
  const d = partie(true);
  const snapshot = { cartes: [], animationSeq: 0, positions: { cases: { 'left:joueur:0': rect }, voies: { '@moba:left:sorcier': rect } } };
  d.combatAnimations = [contre];
  assert.equal(rpgMobaProjectiles(snapshot, d).length, 1);
  d.moba.lanes[0].slots.joueur[0] = 'jeton'; d.combatAnimations = [event];
  assert.equal(rpgMobaProjectiles(snapshot, d)[0].dy, 0);
});

test('rendu partagé : sceau fissuré et portail décoratifs, sans projectile doublé', async () => {
  const { createServer } = await import('vite');
  const React = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const { readFileSync } = await import('node:fs');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Projectile } = await vite.ssrLoadModule('/src/games/RpgProjectileCombat.jsx');
    for (const moba of [false, true]) for (const variante of ['contre', 'portail-jeton']) {
      const dom = new JSDOM(renderToStaticMarkup(React.createElement(Projectile, { moba, tir: { variante, x: 10, y: 20, dx: 100, dy: 200 } })));
      const fx = dom.window.document.querySelector('[data-signature-activation]');
      assert.equal(fx.getAttribute('aria-hidden'), 'true');
      assert.equal(fx.style.left, '110px'); assert.equal(fx.style.top, '220px');
      assert.equal(fx.querySelectorAll('button, [tabindex], .rpg-projectile-combat__tete').length, 0);
      if (variante === 'contre') {
        assert.equal(fx.querySelectorAll('.rpg-signature-activation__fissure').length, 1);
        assert.equal(fx.querySelectorAll('.rpg-signature-activation__fragment').length, 6);
      } else {
        assert.equal(fx.querySelectorAll('.rpg-signature-activation__portail').length, 1);
        assert.equal(fx.querySelectorAll('.rpg-signature-activation__etincelle').length, 8);
      }
      dom.window.close();
    }
    const css = readFileSync(new URL('../src/games/rpg-signatures-activation.css', import.meta.url), 'utf8');
    assert.match(css, /pointer-events: none/); assert.match(css, /prefers-reduced-motion: reduce/);
    assert.match(css, /rpg-signature-portail calc\(1150ms \* var\(--rpg-anim-scale, 1\)\)/);
  } finally { await vite.close(); }
});
