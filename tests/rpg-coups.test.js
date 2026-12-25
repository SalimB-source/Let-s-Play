import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgReglerHasard, rpgResoudreEchangeIndividuelClassique } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaCoups } from '../src/games/rpgMobaCinematiques.js';
import { coupsVisuels, decalerCoups } from '../src/games/rpgCoups.js';

const entite = (id, emplacement, extra = {}) => ({ id, carteId: 'chien-du-guet', name: id, emplacement,
  atk: 0, def: 20, pv: 20, pvMax: 20, ready: true, malInvocation: false, armes: [], ...extra });
function echange(cote, source, cible, autres = [], hasard = .99) {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
  rpgReglerHasard(d, () => hasard);
  Object.assign(d, { lignes: true, tour: cote, phase: 'blocage', fenetreReponse: true });
  d[cote].creatures = [entite('a', 1, source)];
  d[adv].creatures = [entite('b', 1, cible), ...autres];
  d.combatDeclare = { cote, attaquants: ['a'], cibleIndividuelle: { cibleId: 'b', ciblee: false } };
  assert.ok(rpgResoudreEchangeIndividuelClassique(d, cote, 'a', 'b', false).ok);
  return d;
}
const signaux = (d, type) => (d.combatAnimations ?? []).filter((a) => a.type === type);

for (const cote of ['joueur', 'sorcier']) test(`${cote} : l'excédent d'Overkill journalise un seul coup, visible en PvP`, () => {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const d = echange(cote, { atk: 9, overkill: true }, { pv: 3, def: 3 });
  const [coup, ...autres] = signaux(d, 'overkill');
  assert.equal(autres.length, 0);
  assert.deepEqual([coup.source.entiteId, coup.source.cote, coup.cible.entiteId, coup.cible.cote], ['a', cote, 'b', adv]);
  assert.equal(coup.sorcier, true); assert.deepEqual(coup.derriere, []);
  const vu = signaux(rpgPvpVue(JSON.parse(JSON.stringify(d)), 'sorcier'), 'overkill')[0];
  assert.equal(vu.source.cote, cote === 'joueur' ? 'sorcier' : 'joueur', 'les camps sont ceux de celui qui regarde');
});

test("l'excédent traverse la créature de derrière", () => {
  const d = echange('joueur', { atk: 9, overkill: true }, { pv: 3, def: 3 }, [entite('fond', 5)]);
  assert.deepEqual(signaux(d, 'overkill')[0].derriere, ['fond']);
});

test('sans excédent ou sans Overkill, aucun coup', () => {
  assert.equal(signaux(echange('joueur', { atk: 9, overkill: true }, {}), 'overkill').length, 0);
  assert.equal(signaux(echange('joueur', { atk: 9 }, { pv: 3, def: 3 }), 'overkill').length, 0);
});

test('le gel part de la créature qui gèle', () => {
  const d = echange('joueur', { carteId: 'archere-viking-du-givre', atk: 2 }, {}, [], .1);
  const [gel] = signaux(d, 'gel');
  assert.equal(gel.entiteId, 'b'); assert.equal(gel.cote, 'sorcier');
  assert.deepEqual(gel.source, { type: 'creature', cote: 'joueur', entiteId: 'a' });
});

const rect = (left, top = 0) => ({ left, top, width: 20, height: 30 });
test('un seul calque pour toute une action, sans rejouer un gel prolongé', () => {
  const cases = { a: rect(0, 100), b: rect(0), c: rect(40), d: rect(80) };
  const gel = (id, entiteId) => ({ id, type: 'gel', entiteId, source: { type: 'sorcier', cote: 'joueur' } });
  const options = { rectDe: (id) => cases[id], viesDe: () => [rect(200)], lanceurDe: () => rect(300) };
  const effet = coupsVisuels([gel(1, 'b'), gel(2, 'b'), gel(3, 'c'), gel(4, 'd'), gel(5, 'inconnue'),
    { id: 6, type: 'overkill', source: { entiteId: 'a' }, cible: { entiteId: 'b' }, derriere: ['c', 'inconnue'], sorcier: true }],
  { ...options, dejaGelee: (id) => id === 'd' });
  assert.deepEqual(effet.coups.map((c) => c.genre), ['gel', 'overkill']);
  assert.deepEqual(effet.coups[0].gelees.map((g) => g.carte.entityId), ['b', 'c']);
  assert.equal(effet.coups[0].gelees[0].source.left, 300);
  assert.deepEqual(effet.coups[1].arrivees.map((r) => r.left), [40, 200]);
  assert.equal(decalerCoups(effet, 5, 7).coups[1].cible.top, 7);
  assert.equal(effet.coups[1].cible.top, 0, "l'effet d'origine n'est pas modifié");
  assert.equal(coupsVisuels([{ id: 7, type: 'choc-creatures' }], options), null);
});

test("Conquête : l'excédent atteint la vie de la voie frappée, une seule fois", () => {
  const avant = { animationSeq: 0, cartes: [{ entityId: 'a', laneId: 'left', side: 'joueur', slot: 0 }, { entityId: 'b', laneId: 'left', side: 'sorcier', slot: 0 }],
    positions: { cases: { 'left:joueur:0': rect(0, 100), 'left:sorcier:0': rect(0) }, voies: { '@moba:left:sorcier': rect(500), '@moba:right:sorcier': rect(900) } } };
  const d = { moba: { lanes: [{ id: 'left', active: true, slots: { joueur: ['a'], sorcier: [] } }] },
    combatAnimations: [{ id: 1, type: 'overkill', source: { cote: 'joueur', entiteId: 'a' }, cible: { cote: 'sorcier', entiteId: 'b' }, derriere: [], sorcier: true, mobaVoies: ['left'] }] };
  assert.deepEqual(rpgMobaCoups(avant, d).coups[0].arrivees.map((r) => r.left), [500]);
  assert.equal(rpgMobaCoups({ ...avant, animationSeq: 1 }, d), null, 'jamais rejoué');
});
