import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, cardHasPrintedType } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import * as e from '../src/games/rpgDuel.js';
import * as solo from '../src/games/rpgCombatIndividuelClassique.js';
import * as m from '../src/games/rpgMobaLocal.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('vipere-de-verre');
const ID = 'chasseur-des-epreuves';
function partie(moba = false, side = 'joueur', ennemi = 'chien-du-guet', creatureId = ID) {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  e.rpgReglerHasard(d, () => .99);
  const adv = side === 'joueur' ? 'sorcier' : 'joueur';
  function poser(cote, id) {
    d.tour = cote; d[cote].main = [id]; d[cote].or = 100; d[cote].manaChoixEnAttente = false;
    const r = moba ? m.rpgMobaJouerCreature(d, cote, id, 'left', 0) : e.rpgJouerCreature(d, cote, id);
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false, esquive: false, bouclier: 0 });
    return r.entite;
  }
  const chasseur = poser(side, creatureId), cible = poser(adv, ennemi);
  Object.assign(cible, { atk: 1, pv: 20, pvMax: 20, def: 20 });
  d.tour = side; d.phase = 'principale';
  return { d, side, adv, chasseur, cible, moba };
}
function combattre(p, defense = false) {
  const { d, side, adv, chasseur, cible, moba } = p;
  const attaquant = defense ? cible : chasseur, autre = defense ? chasseur : cible;
  const actif = defense ? adv : side;
  d.tour = actif; d.phase = 'principale';
  const declarer = moba ? m.rpgMobaDeclarerAttaqueIndividuelle : solo.rpgDeclarerAttaqueIndividuelleClassique;
  const resoudre = moba ? m.rpgMobaResoudreAttaqueIndividuelle : solo.rpgResoudreAttaqueIndividuelleClassique;
  assert.ok(declarer(d, actif, attaquant.id, autre.id, 'left').ok);
  const r = resoudre(d, actif); assert.ok(r.ok, JSON.stringify(r)); return r;
}
function activer(p) {
  const { d, side, chasseur, cible, moba } = p;
  // Une réponse de plateau légale maintient la fenêtre ouverte.
  cible.carteId = 'vipere-de-verre'; cible.contrePrepare = true;
  return moba ? m.rpgMobaActiverCapacite(d, side, chasseur.id, { cibleId: cible.id }) : e.rpgActiverCapacite(d, side, chasseur.id, cible.id);
}
function resoudreEffet(p) {
  return p.moba ? m.rpgMobaPasserEffetCreature(p.d, p.adv) : e.rpgResoudreEffetCreatureEnAttente(p.d, p.adv);
}

test('catalogue : Chasseur Sable 3/4 coût 4, défi avec recharge de trois tours', () => {
  const c = cardById(ID);
  assert.deepEqual([c.element, c.cost, c.atk, c.def], ['sable', 4, 3, 4]);
  assert.ok(cardHasPrintedType(c, 'Chasseur'));
  assert.match(texteActivation(c), /./u);
  assert.deepEqual(c.croissanceSurvieCombat, { atk: 1, def: 1 });
});
for (const side of ['joueur', 'sorcier']) {
  test(`Nature sauvage ne grandit pas après une survie sans mise à mort (Duel, ${side})`, () => {
    const p = partie(false, side, 'chien-du-guet', 'eclaireur-des-racines');
    p.cible.atk = 0;
    combattre(p);
    assert.deepEqual([p.chasseur.atk, p.chasseur.def, p.chasseur.pv, p.chasseur.pvMax], [1, 2, 2, 2]);
  });

  test(`Nature sauvage grandit quand son porteur tue une créature (Duel, ${side})`, () => {
    const p = partie(false, side, 'chien-du-guet', 'eclaireur-des-racines');
    Object.assign(p.cible, { atk: 0, def: 1, pv: 1, pvMax: 1 });
    combattre(p);
    assert.equal(p.d[p.adv].creatures.includes(p.cible), false, 'la cible est bien tuée par le porteur');
    assert.deepEqual([p.chasseur.atk, p.chasseur.def, p.chasseur.pv, p.chasseur.pvMax], [2, 3, 3, 3]);
  });
}
for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel/PvP'} ${side}`;
  for (const defense of [false, true]) test(`${mode} : survit en ${defense ? 'défense' : 'attaque'} et grandit une seule fois`, () => {
    const p = partie(moba, side); combattre(p, defense);
    assert.deepEqual([p.chasseur.atk, p.chasseur.pv, p.chasseur.pvMax], [4, 4, 5], 'le +1 DEF ne soigne pas les blessures antérieures');
    assert.equal(p.cible.pv, 17, 'les dégâts utilisent les statistiques avant croissance');
    e.rpgActionsEtat(p.d); e.rpgActionsEtat(p.d);
    assert.equal(p.chasseur.atk, 4, 'les actions d’état ne rejouent pas le déclenchement');
    e.rpgFinDeTour(p.d); e.rpgFinDeTour(p.d);
    assert.equal(p.chasseur.atk, 4, 'bonus permanent'); assert.equal(p.chasseur.pvMax, 5);
  });
  test(`${mode} : le combat activé ouvre une réponse, donne +1/+1 et ne se réactive pas`, () => {
    const p = partie(moba, side), r = activer(p);
    assert.ok(r.ok, JSON.stringify(r)); assert.ok(p.d.effetCreatureEnAttente);
    assert.equal(p.chasseur.atk, 3, 'aucun bonus à la simple annonce');
    assert.ok(resoudreEffet(p).ok);
    assert.deepEqual([p.chasseur.atk, p.chasseur.pv, p.chasseur.pvMax], [4, 4, 5]);
    assert.equal(p.cible.pv, 17);
    e.rpgFinDeTour(p.d); e.rpgFinDeTour(p.d);
    assert.equal(activer(p).ok, false, 'reste en recharge au premier tour revenu');
    e.rpgFinDeTour(p.d); e.rpgFinDeTour(p.d);
    assert.equal(activer(p).ok, false, 'reste en recharge au deuxième tour revenu');
    e.rpgFinDeTour(p.d); e.rpgFinDeTour(p.d);
    assert.ok(activer(p).ok, 'redevient disponible au début du troisième tour revenu');
  });
  test(`${mode} : un combat fatal ne sauve pas le Chasseur`, () => {
    const p = partie(moba, side); p.cible.atk = 4;
    combattre(p);
    assert.ok(!p.d[side].creatures.includes(p.chasseur));
    assert.equal(p.chasseur.atk, 3);
    assert.ok(p.d[side].cimetiere.includes(ID));
  });
  test(`${mode} : tuer la cible en survivant donne quand même le bonus`, () => {
    const p = partie(moba, side); p.cible.pv = p.cible.def = 2;
    combattre(p);
    assert.equal(p.chasseur.atk, 4);
    assert.ok(!p.d[p.adv].creatures.includes(p.cible));
  });
  test(`${mode} : une cible disparue avant le défi ne donne aucun bonus`, () => {
    const p = partie(moba, side);
    assert.ok(activer(p).ok);
    e.rpgBlesserCreature(p.d, p.adv, p.cible.id, 99, null, null, 'sort', null, null, side);
    if (moba) mobaRetirer(p.d.moba, p.adv, p.cible.id);
    assert.ok(resoudreEffet(p).ok);
    assert.equal(p.chasseur.atk, 3);
  });
}

test('deux combats successifs cumulent deux bonus, pas les blessures de sort', () => {
  const p = partie();
  assert.ok(activer(p).ok); assert.ok(resoudreEffet(p).ok);
  p.chasseur.ready = true;
  combattre(p);
  assert.deepEqual([p.chasseur.atk, p.chasseur.pvMax], [5, 6]);
  e.rpgBlesserCreature(p.d, p.side, p.chasseur.id, 1, null, null, 'sort', null, null, p.adv);
  assert.equal(p.chasseur.atk, 5);
});

test('frapper directement le sorcier ne donne pas de croissance', () => {
  const p = partie(); p.d[p.adv].creatures = [];
  assert.ok(solo.rpgDeclarerAttaqueIndividuelleClassique(p.d, p.side, p.chasseur.id, null).ok);
  assert.ok(solo.rpgResoudreAttaqueIndividuelleClassique(p.d, p.side).ok);
  assert.equal(p.chasseur.atk, 3); assert.equal(p.chasseur.pvMax, 4);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : le défi fatal meurt avant toute croissance`, () => {
  const p = partie(moba); p.cible.atk = 4;
  assert.ok(activer(p).ok); assert.ok(resoudreEffet(p).ok);
  assert.ok(!p.d[p.side].creatures.includes(p.chasseur));
  assert.equal(p.chasseur.atk, 3);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : contrer le défi ne donne pas de bonus`, () => {
  const p = partie(moba);
  assert.ok(activer(p).ok);
  assert.ok(e.rpgActiverEffetReponse(p.d, p.adv, p.cible.id).ok);
  assert.equal(p.chasseur.atk, 3);
  assert.equal(p.chasseur.pv, 4);
  assert.equal(p.chasseur.activationUtiliseeMatch, true, 'le défi contré reste dépensé');
});

test('entrée historique : le combat contre une créature déclenche aussi la croissance', () => {
  const p = partie();
  assert.ok(e.rpgAttaquerCreature(p.d, p.side, p.chasseur.id, p.cible.id).ok);
  assert.deepEqual([p.chasseur.atk, p.chasseur.pvMax], [4, 5]);
});

test('combat collectif : le Chasseur grandit après avoir survécu à son bloqueur', () => {
  const p = partie();
  assert.ok(e.rpgLancerAttaque(p.d, p.side, [p.chasseur.id], { [p.chasseur.id]: [p.cible.id] }).ok);
  assert.deepEqual([p.chasseur.atk, p.chasseur.pvMax], [4, 5]);
});
