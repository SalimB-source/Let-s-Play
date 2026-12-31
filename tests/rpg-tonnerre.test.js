import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgActiverArme, rpgActiverCapacite, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaSignatures, rpgMobaTonnerres } from '../src/games/rpgMobaCinematiques.js';
import { DUREE_TONNERRE, estTonnerre, intensiteFoudre, tonnerresVisuels, tracerCanal } from '../src/games/rpgTonnerre.js';
import { hasard } from '../src/games/rpgSortZoneCanvas.js';

function scene() { return Object.assign(rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .99 }), { numeroTour: 10, premierTour: false }); }
function poser(d, cote, carteId, emplacement, extras = {}) {
  const carte = cardById(carteId);
  const entite = { id: `${cote}-${carteId}-${emplacement}`, carteId, name: carte.name, atk: carte.atk, def: 10, pv: 10, pvMax: 10,
    ready: true, malInvocation: false, attaquee: false, emplacement, ...extras };
  d[cote].creatures.push(entite);
  return entite;
}
const eclairs = (d) => (d.combatAnimations ?? []).filter(estTonnerre);

for (const [cote, adverse] of [['joueur', 'sorcier'], ['sorcier', 'joueur']]) {
  test(`${cote} : la Frappe sismique part de l'Ours vers les seules créatures blessées`, () => {
    const d = scene(); d.tour = cote;
    const ours = poser(d, cote, 'ours-du-tonnerre', 0);
    poser(d, cote, 'chien-du-guet', 1);
    const face = poser(d, adverse, 'orc-des-cendres', 0), voisin = poser(d, adverse, 'chien-du-guet', 1);
    poser(d, adverse, 'chien-du-guet', 2, { distance: true });
    assert.equal(rpgActiverCapacite(d, cote, ours.id, null).ok, true);
    const [tonnerre, ...autres] = eclairs(d);
    assert.equal(autres.length, 0, 'une seule déflagration');
    assert.equal(tonnerre.epicentre, ours.id);
    const blessees = d[adverse].creatures.filter((e) => e.pv < 10).map((e) => e.id);
    assert.ok(blessees.includes(face.id) && blessees.includes(voisin.id));
    assert.deepEqual(new Set(tonnerre.cibles), new Set(blessees));
    assert.ok(!d.combatAnimations.some((a) => a.type === 'projectile-combat'), 'plus de souffle de glace par-dessus');
    assert.deepEqual(eclairs(rpgPvpVue(JSON.parse(JSON.stringify(d)), 'sorcier'))[0].cibles, tonnerre.cibles, 'visible par l’adversaire en PvP');
  });
}

test('sans créature à portée, aucun éclair ne tombe', () => {
  const d = scene(), ours = poser(d, 'joueur', 'ours-du-tonnerre', 0);
  rpgActiverCapacite(d, 'joueur', ours.id, null);
  assert.equal(eclairs(d).length, 0);
});

test('le Marteau du tonnerre foudroie sa cible, puis atteint ses voisines', () => {
  const d = scene();
  const porteur = poser(d, 'joueur', 'orc-des-cendres', 0, { arme: { carteId: 'marteau-du-tonnerre' } });
  const cible = poser(d, 'sorcier', 'orc-des-cendres', 0), voisine = poser(d, 'sorcier', 'chien-du-guet', 1);
  assert.equal(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: cible.id }).ok, true);
  const [tonnerre] = eclairs(d);
  assert.equal(tonnerre.epicentre, cible.id);
  assert.ok(tonnerre.cibles.includes(cible.id) && tonnerre.cibles.includes(voisine.id));
});

test('le Coup de l’horloge du Titan des Heures est une déflagration braise partie du Titan', () => {
  const d = scene(); d.tour = 'sorcier';
  const titan = poser(d, 'sorcier', 'titan-des-heures', 0);
  const cible = poser(d, 'joueur', 'chien-du-guet', 0), voisine = poser(d, 'joueur', 'orc-des-cendres', 1);
  assert.equal(rpgActiverCapacite(d, 'sorcier', titan.id, null).ok, true);
  const [tonnerre, ...autres] = eclairs(d);
  assert.equal(autres.length, 0, 'une seule déflagration');
  assert.equal(tonnerre.epicentre, titan.id);
  const blessees = d.joueur.creatures.filter((e) => e.pv < 10).map((e) => e.id);
  assert.ok(blessees.includes(cible.id) && blessees.includes(voisine.id));
  assert.deepEqual(new Set(tonnerre.cibles), new Set(blessees));
  const rect = (r, id) => ({ entityId: id, left: 0, top: 0, width: 20, height: 30 });
  const cases = { [titan.id]: rect(null, titan.id), [cible.id]: rect(null, cible.id) };
  const [effet] = tonnerresVisuels(d.combatAnimations, (id) => cases[id], []);
  assert.equal(effet.frappes[0].braise, true, 'palette ardente du boss braise');
});

test('le Venin du seuil de l’Uræus envoie du poison, sans animation électrique', () => {
  const d = scene(); d.tour = 'sorcier';
  const ureus = poser(d, 'sorcier', 'ureus-du-seuil', 0);
  const cible = poser(d, 'joueur', 'chien-du-guet', 0), voisine = poser(d, 'joueur', 'orc-des-cendres', 1);
  assert.equal(rpgActiverCapacite(d, 'sorcier', ureus.id, null).ok, true);
  assert.equal(eclairs(d).length, 0, 'le poison ne déclenche plus le calque de foudre');
  const projectiles = d.combatAnimations.filter((animation) => animation.type === 'projectile-combat');
  assert.equal(projectiles.length, 2, 'un projectile toxique par cible');
  assert.ok(projectiles.every((animation) => animation.source.entiteId === ureus.id));
  assert.ok(projectiles.every((animation) => animation.variante === 'poison' && animation.effetVisuel === 'poison'));
  assert.deepEqual(new Set(projectiles.map((animation) => animation.cible.entiteId)), new Set([cible.id, voisine.id]));
  assert.equal(cible.poison?.toursRestants, 2);
  assert.equal(voisine.poison?.toursRestants, 2);
});

test('la Rupture du Rempart des sables éternels est une déflagration sable partie du Rempart', () => {
  const d = scene(); d.tour = 'sorcier';
  const rempart = poser(d, 'sorcier', 'rempart-des-sables-eternels', 0, { niveauEvolution: 3 });
  const cible = poser(d, 'joueur', 'chien-du-guet', 0), voisine = poser(d, 'joueur', 'orc-des-cendres', 1);
  assert.equal(rpgActiverCapacite(d, 'sorcier', rempart.id, null).ok, true);
  const [tonnerre] = eclairs(d);
  assert.equal(tonnerre.epicentre, rempart.id);
  assert.deepEqual(new Set(tonnerre.cibles), new Set([cible.id, voisine.id]));
  const [effet] = tonnerresVisuels(d.combatAnimations, (id) => ({ entityId: id, left: 0, top: 0, width: 20, height: 30 }), []);
  assert.equal(effet.frappes[0].sable, true, 'palette dorée du sable');
  assert.equal(effet.frappes[0].braise, undefined);
  assert.equal(effet.frappes[0].tenebres, undefined);
});

test('géométrie : cases d’avant l’action, morts comprises, épicentre exclu des arcs', () => {
  const rect = (left) => ({ left, top: 0, width: 20, height: 30 });
  const cases = { a: rect(0), b: rect(40) };
  const [effet] = tonnerresVisuels([{ id: 7, type: 'foudre-activation', epicentre: 'a', cibles: ['a', 'b', 'inconnue'] },
    { id: 8, type: 'foudre-activation', cibles: ['a'] }], (id) => cases[id], [rect(0)]);
  assert.deepEqual(effet.frappes, [{ entityId: 'a', ...rect(0), brandi: false }]);
  assert.deepEqual(effet.cibles, [{ entityId: 'b', ...rect(40) }]);
  assert.deepEqual(tonnerresVisuels([{ id: 9, type: 'foudre-activation', epicentre: 'partie', cibles: ['a'] }], () => null), []);
});

test('Conquête : le tonnerre a son calque et ne double pas la foudre des cartes', () => {
  const rect = (left, top) => ({ left, top, width: 20, height: 20 });
  const avant = { animationSeq: 0, cartes: [{ entityId: 'ours', laneId: 'left', side: 'joueur', slot: 0 }, { entityId: 'cible', laneId: 'left', side: 'sorcier', slot: 0 }],
    positions: { cases: { 'left:joueur:0': rect(0, 100), 'left:sorcier:0': rect(0, 0) } } };
  const d = { moba: { lanes: [{ id: 'left', active: true, slots: { joueur: ['ours'], sorcier: [] } }] },
    combatAnimations: [{ id: 1, type: 'foudre-activation', epicentre: 'ours', cibles: ['cible'] }] };
  assert.equal(rpgMobaSignatures(avant, d, []).length, 0);
  const [effet] = rpgMobaTonnerres(avant, d);
  assert.equal(effet.frappes[0].top, 100); assert.equal(effet.frappes[0].brandi, true); assert.equal(effet.cibles[0].top, 0); assert.equal(effet.cartes.length, 2);
  assert.deepEqual(rpgMobaTonnerres({ ...avant, animationSeq: 1 }, d), [], 'jamais rejoué');
  const tempete = { ...d, combatAnimations: [{ id: 2, type: 'tempete-foudre', cibles: ['ours', 'cible'] }] };
  const orages = rpgMobaTonnerres(avant, tempete, rpgMobaSignatures(avant, tempete, []));
  assert.equal(orages.length, 1, 'un seul calque pour tout l’orage');
  assert.deepEqual(orages[0].frappes.map((f) => f.entityId), ['ours', 'cible']);
  const gardien = { ...d, combatAnimations: [{ id: 2, type: 'foudre-activation', sourceCarteId: 'gardien-du-croissant-givre', cibles: ['ours', 'cible'] }] };
  orages.push(...rpgMobaTonnerres(avant, gardien, rpgMobaSignatures(avant, gardien, [])));
  assert.deepEqual(orages[1].frappes, orages[0].frappes, 'le Gardien déchaîne la même tempête que le sort');
  assert.deepEqual(orages[0].frappes.map((f) => f.braise), [true, false], 'feu chez nous, foudre froide en face');
});

test('dessin : tracé reproductible et trois éclats au plus', () => {
  const tirer = () => tracerCanal(hasard('x'), { x: 0, y: 0 }, { x: 0, y: 100 }, 10);
  assert.deepEqual(tirer(), tirer()); assert.deepEqual(tirer().at(-1), { x: 0, y: 100 });
  let montees = 0;
  for (let t = 0; t < DUREE_TONNERRE; t += 1) if (intensiteFoudre(t) > intensiteFoudre(t - 1) + .05) montees += 1;
  assert.equal(montees, 3); assert.equal(intensiteFoudre(-1), 0);
});
