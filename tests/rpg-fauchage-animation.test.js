import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { rpgNouveauDuel, rpgReglerHasard, rpgResoudreEchangeIndividuelClassique } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { fauchagesCombat, positionsCasesFauchage, FAUCHAGE_ANIMATION_DUREE } from '../src/games/rpgFauchageAnimation.js';
import { instantaneSansSacrificesAnimes } from '../src/games/rpgSacrificeAnimation.js';

const entite = (id, emplacement, extra = {}) => ({ id, carteId: 'chien-du-guet', name: id, emplacement,
  atk: 0, def: 20, pv: 20, pvMax: 20, ready: true, malInvocation: false, armes: [], ...extra });
function scenario(cote = 'joueur', source = {}) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
  rpgReglerHasard(d, () => .99);
  Object.assign(d, { lignes: true, tour: cote, phase: 'blocage', fenetreReponse: true });
  const a = entite('a', 1, { atk: 5, fauchage: true, ...source });
  const b = entite('b', 1), gauche = entite('g', 0), droite = entite('d', 2);
  d[cote].creatures = [a]; d[adv].creatures = [b, gauche, droite];
  d.combatDeclare = { cote, attaquants: [a.id], cibleIndividuelle: { cibleId: b.id, ciblee: false } };
  const resoudre = () => assert.ok(rpgResoudreEchangeIndividuelClassique(d, cote, a.id, b.id, false).ok);
  return { d, a, b, gauche, droite, resoudre };
}
const signaux = (d) => (d.combatAnimations ?? []).filter(a => a.type === 'fauchage');
for (const cote of ['joueur', 'sorcier']) test(`${cote} : un seul signal pour la frappe et tous ses voisins, transmis en PvP`, () => {
  const { d, a, b, gauche, droite, resoudre } = scenario(cote);
  resoudre();
  assert.equal(b.pv, 15); assert.equal(gauche.pv, 18); assert.equal(droite.pv, 18);
  const [signal] = signaux(d); assert.equal(signaux(d).length, 1);
  assert.equal(signal.source.entiteId, a.id); assert.equal(signal.source.cote, cote);
  assert.equal(signal.cible.entiteId, b.id); assert.equal(signal.cible.emplacement, 1);
  assert.deepEqual(JSON.parse(JSON.stringify(signal)), signal);
  const vue = rpgPvpVue(d, cote === 'joueur' ? 'sorcier' : 'joueur');
  const visible = signaux(vue)[0];
  assert.equal(visible.cible.campPose, 'joueur');
  assert.equal(visible.cible.cote, 'joueur');
  assert.equal(visible.source.cote, 'sorcier');
});

test('Fauchage imprimé et prêté par la hache déclenchent le même signal, même sans voisin ou après une mort', () => {
  for (const source of [{ carteId: 'jarl-au-marteau-de-guerre', fauchage: false },
    { fauchage: false, arme: { carteId: 'hache-du-faucheur' } }]) {
    const { d, a, b, resoudre } = scenario('joueur', source);
    d.sorcier.creatures = [b]; b.pv = b.def = 2;
    a.pv = a.def = 1; b.atk = 2;
    resoudre();
    assert.equal(signaux(d).length, 1, 'le bilan simultané ne supprime pas le balayage');
    assert.equal(d.joueur.creatures.length, 0); assert.equal(d.sorcier.creatures.length, 0);
  }
});

test('la riposte peut lancer son propre arc ; pas de signal récursif pour les coups secondaires', () => {
  const { d, b, resoudre } = scenario();
  b.fauchage = true; b.atk = 4;
  resoudre();
  assert.deepEqual(signaux(d).map(a => a.source.entiteId), ['a', 'b']);
});

test('pas de faux balayage pour esquive, lumière, force insuffisante ou créature sans Fauchage', () => {
  for (const variante of ['esquive', 'lumiere', 'zero', 'un', 'ordinaire']) {
    const { d, a, b, resoudre } = scenario();
    if (variante === 'esquive') { b.esquive = true; b.esquiveChance = 1; b.esquiveSansBase = true; }
    if (variante === 'lumiere') b.bouclierLumiere = true;
    if (variante === 'zero') a.atk = 0;
    if (variante === 'un') a.atk = 1;
    if (variante === 'ordinaire') a.fauchage = false;
    resoudre(); assert.deepEqual(signaux(d), [], variante);
  }
});

function geometrie(index = 1, campPose = 'sorcier') {
  const avant = [{ entityId: 'a', left: 100, top: 400, width: 80, height: 100 },
    { entityId: 'b', left: index % 4 * 100, top: 50, width: 80, height: 100 }];
  avant.casesFauchage = Array.from({ length: 8 }, (_, i) => ({ camp: campPose, index: i,
    left: i % 4 * 100, top: i < 4 ? 50 : 200, width: 80, height: 100 }));
  const signal = { id: 9, type: 'fauchage', source: { entiteId: 'a' },
    cible: { entiteId: 'b', emplacement: index, cote: 'sorcier', campPose } };
  return { avant, signal };
}

test('arc horizontal couvrant exactement les trois colonnes et les intervalles, même vides', () => {
  const { avant, signal } = geometrie();
  const copie = JSON.stringify(avant);
  const [arc] = fauchagesCombat([signal], avant);
  assert.deepEqual(arc, { id: 9, x: 0, y: 65, width: 280, height: 70, inverse: false });
  assert.equal(JSON.stringify(avant), copie, 'aucune mutation de la partie ni des positions');
  avant[0].top = 0;
  assert.equal(fauchagesCombat([signal], avant)[0].inverse, true, 'arc symétrique pour le camp du haut');
  assert.deepEqual(fauchagesCombat([signal], avant, true), [], 'mouvement réduit');
  assert.deepEqual(fauchagesCombat([{ ...signal, type: 'projectile-combat' }], avant), []);
  assert.deepEqual(fauchagesCombat([signal], []), [], 'pas de dessin au coin faute de positions');
});

test('bords de plateau, campPose avancé et ligne du fond : ne déborde pas sur une quatrième colonne', () => {
  for (const [index, x, width] of [[0, 0, 180], [2, 100, 280], [3, 200, 180], [5, 0, 280]]) {
    const { avant, signal } = geometrie(index, 'joueur');
    const [arc] = fauchagesCombat([signal], avant);
    assert.equal(arc.x, x); assert.equal(arc.width, width);
    assert.equal(arc.y, index < 4 ? 65 : 215);
  }
});

test('mesure mobile/PC dans le repère de la table, cases vides et zoom compris', () => {
  const dom = new JSDOM('<div id="table"><div class="rpg-creature-slots--ennemi"><span data-creature-slot="2"></span><span data-creature-slot="3"></span></div></div>');
  const table = dom.window.document.querySelector('#table');
  table.getBoundingClientRect = () => ({ left: 100, top: 50, width: 1000, height: 800 });
  Object.defineProperties(table, { clientWidth: { value: 500 }, clientHeight: { value: 400 } });
  [...table.querySelectorAll('[data-creature-slot]')].forEach((slot, i) => {
    slot.getBoundingClientRect = () => ({ left: 200 + 200 * i, top: 150, width: 160, height: 200 });
  });
  assert.deepEqual(positionsCasesFauchage(table), [
    { camp: 'sorcier', index: 1, left: 50, top: 50, width: 80, height: 100 },
    { camp: 'sorcier', index: 2, left: 150, top: 50, width: 80, height: 100 },
  ]);
  assert.deepEqual(positionsCasesFauchage(null), []);
  dom.window.close();
});

test('un sacrifice déjà animé conserve la géométrie et les identifiants des signaux', () => {
  const { avant, signal } = geometrie();
  avant.push({ entityId: 'sacrifice' }); avant.combatAnimationIds = new Set([8]);
  const filtre = instantaneSansSacrificesAnimes(avant, ['sacrifice']);
  assert.equal(filtre.casesFauchage, avant.casesFauchage);
  assert.equal(filtre.combatAnimationIds, avant.combatAnimationIds);
  assert.equal(fauchagesCombat([signal], filtre)[0].width, 280);
});

test('rendu du croissant : trois colonnes, sans flèche ni interception des clics ; nettoyage et mouvement réduit', async () => {
  const server = await createServer({ configFile: false, server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { default: Arc } = await server.ssrLoadModule('/src/games/RpgFauchageArc.jsx');
    const { avant, signal } = geometrie();
    const html = renderToStaticMarkup(React.createElement(Arc, { effet: fauchagesCombat([signal], avant)[0] }));
    assert.match(html, /aria-hidden="true"/); assert.match(html, /width:280px/);
    assert.match(html, /rpg-fauchage-arc__lame/); assert.match(html, /pathLength="1"/);
    assert.doesNotMatch(html, /marker|arrow|rpg-attack-arrows/);
    const css = readFileSync(new URL('../src/games/rpg-fauchage-arc.css', import.meta.url), 'utf8');
    assert.match(css, /pointer-events: none/); assert.match(css, /prefers-reduced-motion: reduce/);
    assert.doesNotMatch(css, /vector-effect: non-scaling-stroke/, 'les tirets normalisés restent continus malgré l’étirement horizontal du SVG');
    assert.match(css, /stroke-dashoffset: 1/); assert.match(css, /stroke-dashoffset: 0/);
    assert.match(css, /\.72s/); assert.equal(FAUCHAGE_ANIMATION_DUREE, 720);
    const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
    assert.match(page, /fauchagesCombat\(animationsCombatNouvelles, avant, mouvementReduit\)/);
    assert.match(page, /dureeAnimation\(FAUCHAGE_ANIMATION_DUREE\)/);
    assert.match(page, /setFauchagesVisibles\(\[\]\)/);
  } finally { await server.close(); }
});

test('le repli de Fauchage ignore les anciennes largeurs 2/3 des snapshots', () => {
  const { avant, signal } = geometrie();
  delete avant.casesFauchage;
  const normal = fauchagesCombat([{ ...signal, cible: { ...signal.cible, largeurCases: 1 } }], avant);
  for (const largeurCases of [2, 3]) {
    assert.deepEqual(fauchagesCombat([{ ...signal, cible: { ...signal.cible, largeurCases } }], avant), normal);
  }
});
