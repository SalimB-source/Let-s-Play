import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById, cardColorCost, cardColors, cardHasPrintedType, RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgPeutAttaquer, rpgPeutBloquerAttaquant, rpgLancerAttaque, rpgFinDeTour, rpgBlesserCreature, rpgEvoluerCreatures, rpgEvoluerCreature } from '../src/games/rpgDuel.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

const ids = ['archonte-du-sablier-noir', 'danseuse-des-ombres-de-dune', 'veilleur-du-dernier-crepuscule'];
function jouerArchonte(d) {
  d.joueur.main.push('chien-du-guet');
  const offrande = rpgJouerCreature(d, 'joueur', 'chien-du-guet').entite;
  d.joueur.main.push('archonte-du-sablier-noir');
  return rpgJouerCreature(d, 'joueur', 'archonte-du-sablier-noir', null, { sacrificeId: offrande.id });
}
function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map(c => [c, 20]));
  return d;
}
test('Les trois vampires sont jouables, bicolores et illustrés', () => {
  for (const id of ids) {
    const c = cardById(id);
    assert.deepEqual(cardColors(c), ['sable', 'tenebres']);
    assert.deepEqual(cardColorCost(c), { sable: 1, tenebres: 1 });
    assert.ok(cardHasPrintedType(c, 'humain') && cardHasPrintedType(c, 'vampire'));
    assert.ok(existsSync(new URL(`../public/cards/${id}.jpg`, import.meta.url)));
    const d = duel();
    if (id === 'archonte-du-sablier-noir') assert.ok(jouerArchonte(d).ok);
    else { d.joueur.main.push(id); assert.ok(rpgJouerCreature(d, 'joueur', id).ok); }
  }
});
test('La Danseuse attaque immédiatement et ne peut pas être bloquée', () => {
  const d = duel(); d.joueur.main.push(ids[1]); d.sorcier.main.push('chien-du-guet');
  const danseuse = rpgJouerCreature(d, 'joueur', ids[1]).entite;
  const chien = rpgJouerCreature(d, 'sorcier', 'chien-du-guet').entite;
  assert.ok(rpgPeutAttaquer(danseuse));
  assert.equal(rpgPeutBloquerAttaquant(chien, danseuse), false);
});
test('L’Archonte ne renforce plus les Vampires à son arrivée', () => {
  const d = duel(); d.joueur.main.push(ids[1], 'chien-du-guet'); d.sorcier.main.push('sentinelle-des-sables');
  const danseuse = rpgJouerCreature(d, 'joueur', ids[1]).entite;
  const chien = rpgJouerCreature(d, 'joueur', 'chien-du-guet').entite;
  d.tour = 'sorcier'; const ennemi = rpgJouerCreature(d, 'sorcier', 'sentinelle-des-sables').entite; d.tour = 'joueur';
  const archonte = jouerArchonte(d).entite;
  assert.deepEqual([danseuse.atk, archonte.atk, chien.atk, ennemi.atk], [2, 3, 2, 3]);
  rpgFinDeTour(d);
  d.sorcier.or = Math.max(d.sorcier.or, 1);
  d.tour = 'sorcier'; d.phase = 'principale';
  assert.ok(rpgEvoluerCreature(d, 'sorcier', ennemi.id).ok, 'la Sentinelle paie 1 or pour le niveau 2');
  d.tour = 'joueur';
  assert.deepEqual([danseuse.atk, archonte.atk, chien.atk, ennemi.atk], [2, 3, 2, 4], 'seule la Sentinelle a monté de niveau');
});
test('La Danseuse rend la moitié des dégâts qu’elle inflige en points de vie', () => {
  const d = duel(); d.joueur.main.push(ids[1]); d.joueur.pv = 10;
  const danseuse = rpgJouerCreature(d, 'joueur', ids[1]).entite;
  assert.ok(danseuse.volDeVie);
  assert.ok(rpgLancerAttaque(d, 'joueur', [danseuse.id], {}).ok);
  assert.equal(d.joueur.pv, 11);
});
test('Le Veilleur est 3/3 avec Contre-attaque, sans Embuscade', () => {
  const carte = cardById(ids[2]);
  assert.deepEqual([carte.cost, carte.atk, carte.def], [4, 3, 3]);
  const d = duel(); d.joueur.main.push(ids[2]);
  const veilleur = rpgJouerCreature(d, 'joueur', ids[2]).entite;
  assert.equal(veilleur.contreAttaque, true);
  assert.equal(carte.reactionTourAdverse, undefined);
  assert.equal(carte.interceptionAttaque, undefined);
  assert.deepEqual([veilleur.atk, veilleur.pv], [3, 3]);
});

test('Le Vol de vie arrondit chaque blessure à l’entier supérieur', () => {
  for (const [degats, soin] of [[0, 0], [1, 1], [2, 1], [3, 2], [5, 3]]) {
    const d = duel(); d.joueur.main.push(ids[1]); d.joueur.pv = 10;
    const danseuse = rpgJouerCreature(d, 'joueur', ids[1]).entite;
    danseuse.atk = degats;
    assert.ok(rpgLancerAttaque(d, 'joueur', [danseuse.id], {}).ok);
    assert.equal(d.joueur.pv, 10 + soin, `${degats} dégât(s) rendent ${soin} PV`);
  }
});


test('un bonus temporaire de défense expiré ne retire pas deux fois les blessures', () => {
  for (const [degats, pvAttendus] of [[0, 2], [1, 2], [2, 2], [3, 1]]) {
    const d = duel();
    d.joueur.main.push('danseuse-des-ombres-de-dune', 'porte-etendard-de-leclipse');
    const danseuse = rpgJouerCreature(d, 'joueur', 'danseuse-des-ombres-de-dune').entite;
quotaLibre(d, 'joueur');     assert.ok(rpgJouerCreature(d, 'joueur', 'porte-etendard-de-leclipse').ok);
    assert.deepEqual([danseuse.pv, danseuse.pvMax], [4, 4]);
    if (degats) rpgBlesserCreature(d, 'joueur', danseuse.id, degats);
    rpgFinDeTour(d);
    assert.ok(d.joueur.creatures.includes(danseuse), `${degats} blessures : la Danseuse survit`);
    assert.deepEqual([danseuse.pv, danseuse.def, danseuse.pvMax], [pvAttendus, pvAttendus, 2]);
    assert.ok(!d.joueur.cimetiere.includes('danseuse-des-ombres-de-dune'));
  }
});

test('une blessure mortelle pendant le bonus reste mortelle immédiatement', () => {
  const d = duel();
  d.joueur.main.push('danseuse-des-ombres-de-dune', 'porte-etendard-de-leclipse');
  const danseuse = rpgJouerCreature(d, 'joueur', 'danseuse-des-ombres-de-dune').entite;
  rpgJouerCreature(d, 'joueur', 'porte-etendard-de-leclipse');
  rpgBlesserCreature(d, 'joueur', danseuse.id, 4);
  assert.ok(!d.joueur.creatures.includes(danseuse));
  rpgFinDeTour(d);
  assert.ok(d.joueur.cimetiere.includes('danseuse-des-ombres-de-dune'));
});

test('plusieurs bonus temporaires expirent sans retirer deux fois les blessures', () => {
  const d = duel();
  d.joueur.main.push('danseuse-des-ombres-de-dune', 'porte-etendard-de-leclipse', 'porte-etendard-de-leclipse');
  const danseuse = rpgJouerCreature(d, 'joueur', 'danseuse-des-ombres-de-dune').entite;
quotaLibre(d, 'joueur');   assert.ok(rpgJouerCreature(d, 'joueur', 'porte-etendard-de-leclipse').ok);
quotaLibre(d, 'joueur');   assert.ok(rpgJouerCreature(d, 'joueur', 'porte-etendard-de-leclipse').ok);
  assert.deepEqual([danseuse.pv, danseuse.pvMax], [6, 6]);
  rpgBlesserCreature(d, 'joueur', danseuse.id, 4);
  rpgFinDeTour(d);
  assert.ok(d.joueur.creatures.includes(danseuse));
  assert.deepEqual([danseuse.pv, danseuse.def, danseuse.pvMax], [2, 2, 2]);
});
