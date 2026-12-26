import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { rpgBlesserCreature, rpgNouveauDuel, rpgReglerHasard, rpgResoudreEchangeIndividuelClassique } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaElementsMorts, rpgMobaMorts } from '../src/games/rpgMobaCinematiques.js';
import { DUREE_MORTS, cadreMorts, decalerMorts, elementsDesMorts, mortsVisuelles, penombreMorts } from '../src/games/rpgMorts.js';

function scene() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
  const c = cardById('chien-du-guet');
  d.sorcier.creatures = [{ id: 'cible', carteId: c.id, name: c.name, atk: 0, def: 4, pv: 4, pvMax: 4, emplacement: 0, ready: true, armes: [] }];
  return d;
}
const signaux = (d) => (d.combatAnimations ?? []).filter((a) => a.type === 'mort-elementaire');

for (const [element, type, attendu] of [['braise', 'magie', 'braise'], ['sable', 'effet-creature', 'sable'], ['eau', 'magie', 'eau'],
  ['neige', 'capacite', 'neige'], ['tenebres', 'magie', 'tenebres'], [null, 'poison', 'poison'], [null, 'brulure', 'braise']]) {
  test(`une mort par ${type} (${attendu}) journalise un seul signal, visible en PvP`, () => {
    const d = scene();
    assert.ok(rpgBlesserCreature(d, 'sorcier', 'cible', 9, element, null, type, 'source').ok);
    assert.equal(d.sorcier.creatures.length, 0);
    const [mort, ...autres] = signaux(d);
    assert.equal(autres.length, 0);
    assert.deepEqual([mort.entiteId, mort.cote, mort.element], ['cible', 'sorcier', attendu]);
    const vue = signaux(rpgPvpVue(JSON.parse(JSON.stringify(d)), 'sorcier'))[0];
    assert.deepEqual([vue.entiteId, vue.cote], ['cible', 'joueur']);
  });
}

test('une blessure non mortelle ou une attaque ordinaire garde l’adieu habituel', () => {
  const blessee = scene(); rpgBlesserCreature(blessee, 'sorcier', 'cible', 1, 'braise', null, 'magie', 'source');
  assert.equal(signaux(blessee).length, 0);
  const attaquee = scene(); rpgBlesserCreature(attaquee, 'sorcier', 'cible', 9, 'braise', null, 'attaque', 'source');
  assert.equal(attaquee.sorcier.creatures.length, 0); assert.equal(signaux(attaquee).length, 0);
  const d = scene(); rpgReglerHasard(d, () => .99);
  Object.assign(d, { lignes: true, tour: 'joueur', phase: 'blocage', fenetreReponse: true });
  d.joueur.creatures = [{ ...d.sorcier.creatures[0], id: 'a', atk: 9, emplacement: 1 }]; d.sorcier.creatures[0].emplacement = 1;
  d.combatDeclare = { cote: 'joueur', attaquants: ['a'], cibleIndividuelle: { cibleId: 'cible', ciblee: false } };
  assert.ok(rpgResoudreEchangeIndividuelClassique(d, 'joueur', 'a', 'cible', false).ok);
  assert.equal(d.sorcier.creatures.length, 0); assert.equal(signaux(d).length, 0);
});

test('le tonnerre prime sur la couleur de sa carte ; la Tempête brûle notre moitié de table', () => {
  const mort = (entiteId, extra) => ({ type: 'mort-elementaire', entiteId, element: 'neige', ...extra });
  const elements = elementsDesMorts([{ type: 'tempete-foudre', cibles: ['a', 'b'] }, mort('a'), mort('b'), mort('c'),
    mort('d', { sourceCarteId: 'eclair-du-marteau' }), mort('e', { element: 'terre' })], (id) => (id === 'a' ? 'joueur' : 'sorcier'));
  assert.deepEqual([...elements], [['a', 'braise'], ['b', 'foudre'], ['c', 'neige'], ['d', 'foudre'], ['e', 'sable']]);
});

test('un seul calque par action, qui attend le tir, sans les cartes d’une autre cause', () => {
  const carte = (entityId, left) => ({ entityId, left, top: 0, width: 20, height: 30, face: { src: 'x.jpg' } });
  const animations = [{ type: 'mort-elementaire', entiteId: 'a', element: 'braise' }, { type: 'mort-elementaire', entiteId: 'b', element: 'eau' },
    { type: 'projectile-combat', cible: { entiteId: 'a' } }];
  const effet = mortsVisuelles(1, animations, [carte('a', 0), carte('b', 40), carte('combat', 80)], elementsDesMorts(animations));
  assert.deepEqual(effet.morts.map((m) => [m.entityId, m.element]), [['a', 'braise'], ['b', 'eau']]);
  assert.ok(effet.morts[0].retard > effet.morts[1].retard);
  assert.equal(decalerMorts(effet, 5, 7).morts[1].left, 45); assert.equal(effet.morts[1].left, 40);
  assert.equal(mortsVisuelles(2, animations, [carte('combat', 80)], elementsDesMorts(animations)), null);
});

test('Conquête : la mort se joue sur la case d’avant l’action, et jamais deux fois', () => {
  const avant = { animationSeq: 0, cartes: [{ entityId: 'b', laneId: 'left', side: 'sorcier', slot: 0, face: { src: 'x.jpg' } }],
    positions: { cases: { 'left:sorcier:0': { left: 25, top: 35, width: 20, height: 30 } } } };
  const d = { moba: { lanes: [{ id: 'left', slots: { joueur: [], sorcier: [] } }] }, combatAnimations: [{ id: 1, type: 'mort-elementaire', entiteId: 'b', element: 'tenebres' }] };
  const { morts: [mort] } = rpgMobaMorts(avant, d, avant.cartes, rpgMobaElementsMorts(avant, d));
  assert.deepEqual([mort.element, mort.left, mort.top], ['tenebres', 25, 35]);
  assert.equal(rpgMobaElementsMorts({ ...avant, animationSeq: 1 }, d).size, 0);
});

test('le calque suit la durée du dessin, laisse passer les gestes et se tait en mouvement réduit', () => {
  const css = readFileSync(new URL('../src/games/rpg-morts.css', import.meta.url), 'utf8');
  assert.match(css, new RegExp(`calc\\(${DUREE_MORTS / 1000}s \\*`)); assert.match(css, /pointer-events: none/);
  assert.match(css, /prefers-reduced-motion: reduce\) \{ \.rpg-morts \{ display: none/); assert.match(css, /is-reduced \.rpg-morts \{ display: none/);
});

test('la toile se limite aux cartes qui meurent, sans sortir de la table', () => {
  const mort = (left, top) => ({ left, top, width: 60, height: 80 });
  const table = { w: 844, h: 390 }, bord = { x: 0, y: 0 };
  const seule = cadreMorts({ morts: [mort(400, 150)] }, bord, table);
  assert.ok(seule.w * seule.h < table.w * table.h / 2, 'une mort ne repeint pas toute la table');
  assert.ok(seule.x < 400 - 80 && seule.x + seule.w > 460 + 80, 'flammes et fumées ont la place de déborder');
  assert.deepEqual(cadreMorts({ morts: [mort(0, 0), mort(784, 310)] }, bord, table), { x: 0, y: 0, ...table });
  assert.equal(cadreMorts({ morts: [mort(400, 150)] }, { x: 30, y: 0 }, table).x, seule.x + 30, 'Conquête : le débord du terrain est compté');
});

test('la pénombre monte, puis s’éteint avant la fin', () => {
  const effet = { morts: [{ retard: 0 }, { retard: 280 }] };
  assert.equal(penombreMorts(effet, 0), 0); assert.ok(penombreMorts(effet, 400) > .29); assert.equal(penombreMorts(effet, DUREE_MORTS), 0);
});
