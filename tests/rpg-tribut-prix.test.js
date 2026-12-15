import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rpgAttaquerSorcier,
  rpgDemarrerManaEssai,
  rpgLancerAttaque,
  rpgMulligan,
  rpgNouveauDuel,
  rpgPayerTributDirect,
  rpgTourSorcierIA,
} from '../src/games/rpgDuel.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import {
  rpgDeclarerAttaqueIndividuelleClassique,
  rpgResoudreAttaqueIndividuelleClassique,
  rpgChoisirAttaqueIndividuelleClassiqueIA,
  scoreFrappeDirecteIndividuelle,
} from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import {
  rpgMobaDeclarerAttaqueIndividuelle,
  rpgMobaNouveauDuel,
  rpgMobaJouerCreature,
  rpgMobaResoudreAttaqueIndividuelle,
} from '../src/games/rpgMobaLocal.js';
import { mobaVoie } from '../src/games/rpgMoba.js';

const COST = 1;

function creature(id, overrides = {}) {
  return {
    id, carteId: 'chacal-du-seuil', name: id, atk: 1, def: 4, pv: 4, pvMax: 4,
    tribut: COST, ready: true, malInvocation: false, attaquee: false,
    armes: [], arme: null, emplacement: 0, ...overrides,
  };
}

function duelClassique({ pvJoueur = 25, pvp = false } = {}) {
  const duel = rpgNouveauDuel({
    joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['tenebres'], sorcierCouleurs: ['tenebres'],
    modeMana: RPG_MODE_MANA_ESSAI, pvp, rng: () => 0.5,
  });
  duel.joueur.pv = pvJoueur;
  duel.phase = 'principale';
  duel.tour = 'joueur';
  duel.mulliganFait = { joueur: true, sorcier: true };
  duel.joueur.creatures.push(creature('tributaire'));
  return duel;
}

function duelMoba(pvJoueur) {
  const deck = Array(12).fill('chacal-du-seuil');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => 0.5 });
  assert.equal(rpgMulligan(duel, 'joueur', []).ok, true);
  assert.equal(rpgMulligan(duel, 'sorcier', []).ok, true);
  assert.equal(rpgDemarrerManaEssai(duel).ok, true);
  duel.joueur.main = ['chacal-du-seuil'];
  mobaVoie(duel.moba, 'left').hp = { joueur: pvJoueur, sorcier: 20 };
  return duel;
}

function poserTributaireMoba(duel, { overkill = false } = {}) {
  const res = rpgMobaJouerCreature(duel, 'joueur', 'chacal-du-seuil', 'left', 0);
  assert.ok(res.ok, res.raison);
  Object.assign(res.entite, { ready: true, malInvocation: false, interditePremierTour: false, overkill });
  return res.entite;
}

test('seuil strict : à X PV le raccourci reste légal sans payer ni activer le Tribut', () => {
  const duel = duelClassique({ pvJoueur: COST });
  const pvSorcier = duel.sorcier.pv;
  const res = rpgAttaquerSorcier(duel, 'joueur', 'tributaire');
  assert.equal(res.ok, true);
  assert.equal(duel.joueur.pv, COST);
  assert.equal(duel.joueur.prixPvPayes ?? 0, 0);
  assert.equal(duel.sorcier.pv, pvSorcier - 1, 'seule l’attaque imprimée touche');
  assert.equal(duel.sorcier.degatsRecus, 1);
});

test('le Tribut est payé une fois à la déclaration et renforce seulement la frappe directe', () => {
  const duel = duelClassique({ pvJoueur: COST + 1 });
  const pvInitial = duel.joueur.pv;
  const pvSorcier = duel.sorcier.pv;
  const declaration = rpgDeclarerAttaqueIndividuelleClassique(duel, 'joueur', 'tributaire', null);
  assert.equal(declaration.ok, true);
  assert.equal(duel.joueur.pv, 1, 'le prix est prélevé avant la réponse');
  assert.equal(duel.joueur.prixPvPayes, COST);
  assert.equal(duel.combatDeclare.cibleIndividuelle.tributDeclare.paye, true);
  const resolution = rpgResoudreAttaqueIndividuelleClassique(duel, 'joueur');
  assert.equal(resolution.ok, true);
  assert.equal(duel.joueur.pv, pvInitial, 'le transfert du Tribut rend le prix après le contact');
  assert.equal(duel.joueur.prixPvPayes, COST, 'la résolution ne prélève pas une seconde fois');
  assert.equal(duel.sorcier.pv, pvSorcier - 1 - COST - COST, 'attaque + bonus + transfert');
});

test('une attaque individuelle classique neutralisée après la déclaration rembourse son Tribut', () => {
  const duel = duelClassique({ pvJoueur: COST + 1 });
  const attaquant = duel.joueur.creatures[0];
  const pvSorcier = duel.sorcier.pv;
  const declaration = rpgDeclarerAttaqueIndividuelleClassique(duel, 'joueur', attaquant.id, null);
  assert.equal(declaration.ok, true);
  assert.equal(duel.joueur.pv, 1);
  const paiement = duel.combatDeclare.cibleIndividuelle.tributDeclare;

  attaquant.etourdissementToursRestants = 1;
  const resolution = rpgResoudreAttaqueIndividuelleClassique(duel, 'joueur');
  assert.equal(resolution.ok, true);
  assert.equal(resolution.annule, true);
  assert.equal(duel.joueur.pv, COST + 1);
  assert.equal(duel.joueur.prixPvPayes, 0);
  assert.equal(paiement.rembourse, true);
  assert.equal(paiement.paye, false);
  assert.equal(duel.sorcier.pv, pvSorcier);
});

test('une attaque directe bloquée rembourse le prix et ne transmet aucun bonus', () => {
  const duel = duelClassique({ pvJoueur: 10 });
  const attaquant = duel.joueur.creatures[0];
  const bloqueur = creature('bloqueur', { tribut: COST, atk: 1 });
  duel.sorcier.creatures.push(bloqueur);
  const pvJoueur = duel.joueur.pv;
  const pvBloqueur = bloqueur.pv;
  const paiement = rpgPayerTributDirect(duel, 'joueur', attaquant);
  assert.equal(paiement.paye, true);
  assert.equal(duel.joueur.pv, pvJoueur - COST);

  const res = rpgLancerAttaque(duel, 'joueur', [attaquant.id], { [attaquant.id]: [bloqueur.id] }, null,
    [attaquant.id], {}, { attaqueDeclaree: true, bannieresAppliquees: true, tributDirectsPayes: { [attaquant.id]: paiement } });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(duel.joueur.pv, pvJoueur, 'aucun coût net sur une attaque bloquée');
  assert.equal(duel.joueur.prixPvPayes ?? 0, 0);
  assert.equal(bloqueur.pv, pvBloqueur - attaquant.atk, 'le bloqueur ne reçoit pas le bonus du Tribut');
  assert.equal(duel.sorcier.pv, 25, 'aucun coup direct ni transfert au sorcier');
});

test('une attaque ciblée contre une créature ne déclenche pas le prix du Tribut', () => {
  const duel = duelClassique({ pvJoueur: 10 });
  const attaquant = duel.joueur.creatures[0];
  attaquant.coupRapide = true;
  const cible = creature('cible', { tribut: 0, atk: 0, def: 5, pv: 5, pvMax: 5 });
  duel.sorcier.creatures.push(cible);
  const res = rpgLancerAttaque(duel, 'joueur', [attaquant.id], { [attaquant.id]: [] }, null, [], { [attaquant.id]: cible.id });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(duel.joueur.pv, 10);
  assert.equal(duel.joueur.prixPvPayes ?? 0, 0);
  assert.equal(cible.pv, 5 - attaquant.atk);
});

test('Overkill n’est ni payé ni renforcé par le Tribut, même sur une frappe directe', () => {
  const duel = duelClassique({ pvJoueur: 10 });
  const attaquant = duel.joueur.creatures[0];
  attaquant.overkill = true;
  const pvSorcier = duel.sorcier.pv;
  const res = rpgAttaquerSorcier(duel, 'joueur', attaquant.id);
  assert.equal(res.ok, true);
  assert.equal(duel.joueur.pv, 10);
  assert.equal(duel.joueur.prixPvPayes ?? 0, 0);
  assert.equal(duel.sorcier.pv, pvSorcier - attaquant.atk);
});

test('PvP : la déclaration autoritative applique le même paiement strict', () => {
  const duel = duelClassique({ pvJoueur: COST + 1, pvp: true });
  const attackerId = duel.joueur.creatures[0].id;
  const declare = rpgPvpAppliquer(duel, 'joueur', { type: 'attaquer', declarer: true, attaquants: [attackerId] });
  assert.equal(declare.ok, true, JSON.stringify(declare));
  assert.equal(duel.joueur.pv, 1);
  assert.equal(duel.joueur.prixPvPayes, COST);
  const resolve = rpgPvpAppliquer(duel, 'sorcier', { type: 'bloquer', blocages: {} });
  assert.equal(resolve.ok, true, JSON.stringify(resolve));
  assert.equal(duel.joueur.pv, COST + 1);
  assert.equal(duel.joueur.prixPvPayes, COST);
});

test('PvP : une réponse qui neutralise l’attaquant rembourse le Tribut', () => {
  const duel = duelClassique({ pvJoueur: COST + 1, pvp: true });
  const attacker = duel.joueur.creatures[0];
  const pvSorcier = duel.sorcier.pv;
  assert.equal(rpgPvpAppliquer(duel, 'joueur', {
    type: 'attaquer', declarer: true, attaquants: [attacker.id],
  }).ok, true);
  const paiement = duel.combatDeclare.cibleIndividuelle.tributDeclare;
  assert.equal(duel.joueur.pv, 1);
  attacker.etourdissementToursRestants = 1;
  const reponse = rpgPvpAppliquer(duel, 'sorcier', { type: 'bloquer', blocages: {} });
  assert.equal(reponse.ok, true, JSON.stringify(reponse));
  assert.equal(duel.joueur.pv, COST + 1);
  assert.equal(duel.joueur.prixPvPayes, 0);
  assert.equal(paiement.rembourse, true);
  assert.equal(duel.sorcier.pv, pvSorcier);
});

test('MOBA : seuil strict et prix visuel distinct au moment de la déclaration', () => {
  const exact = duelMoba(COST);
  const attaquantExact = poserTributaireMoba(exact);
  const declarationExact = rpgMobaDeclarerAttaqueIndividuelle(exact, 'joueur', attaquantExact.id, null, 'left');
  assert.equal(declarationExact.ok, true, JSON.stringify(declarationExact));
  assert.equal(mobaVoie(exact.moba, 'left').hp.joueur, COST);
  assert.equal(declarationExact.damageEvents, undefined);
  const resolutionExact = rpgMobaResoudreAttaqueIndividuelle(exact, 'joueur');
  assert.equal(resolutionExact.ok, true);
  assert.equal(mobaVoie(exact.moba, 'left').hp.sorcier, 20 - attaquantExact.atk, 'attaque possible sans Tribut');

  const payable = duelMoba(COST + 1);
  const attaquant = poserTributaireMoba(payable);
  const pvSorcier = mobaVoie(payable.moba, 'left').hp.sorcier;
  const declaration = rpgMobaDeclarerAttaqueIndividuelle(payable, 'joueur', attaquant.id, null, 'left');
  assert.equal(declaration.ok, true);
  assert.equal(mobaVoie(payable.moba, 'left').hp.joueur, 1);
  assert.equal(declaration.damageEvents[0].prix, true);
  assert.equal(declaration.damageEvents[0].damage, COST);
  assert.equal(payable.joueur.prixPvPayes, COST);
  const resolution = rpgMobaResoudreAttaqueIndividuelle(payable, 'joueur');
  assert.equal(resolution.ok, true);
  assert.equal(mobaVoie(payable.moba, 'left').hp.joueur, COST + 1, 'le transfert compense le prix après le contact');
  assert.equal(mobaVoie(payable.moba, 'left').hp.sorcier, pvSorcier - attaquant.atk - COST - COST);
  assert.equal(payable.joueur.prixPvPayes, COST, 'aucun double paiement à la résolution');
});

test('MOBA : une attaque invalidée après la déclaration rembourse le prix sur sa voie', () => {
  const duel = duelMoba(COST + 1);
  const attaquant = poserTributaireMoba(duel);
  const pvSorcier = mobaVoie(duel.moba, 'left').hp.sorcier;
  const declaration = rpgMobaDeclarerAttaqueIndividuelle(duel, 'joueur', attaquant.id, null, 'left');
  assert.equal(declaration.ok, true, JSON.stringify(declaration));
  const paiement = duel.combatDeclare.cibleIndividuelle.tributDeclare;
  assert.equal(mobaVoie(duel.moba, 'left').hp.joueur, 1);

  attaquant.etourdissementToursRestants = 1;
  const resolution = rpgMobaResoudreAttaqueIndividuelle(duel, 'joueur');
  assert.equal(resolution.ok, true, JSON.stringify(resolution));
  assert.equal(resolution.annule, true);
  assert.equal(mobaVoie(duel.moba, 'left').hp.joueur, COST + 1);
  assert.equal(mobaVoie(duel.moba, 'left').hp.sorcier, pvSorcier);
  assert.equal(duel.joueur.prixPvPayes, 0);
  assert.equal(paiement.rembourse, true);
  assert.ok(resolution.damageEvents.some((event) => event.rembourse && event.damage === COST));
});

test('MOBA : Overkill ne paie pas le Tribut', () => {
  const duel = duelMoba(COST + 1);
  const attaquant = poserTributaireMoba(duel, { overkill: true });
  const declaration = rpgMobaDeclarerAttaqueIndividuelle(duel, 'joueur', attaquant.id, null, 'left');
  assert.equal(declaration.ok, true, JSON.stringify(declaration));
  assert.equal(declaration.damageEvents, undefined);
  assert.equal(mobaVoie(duel.moba, 'left').hp.joueur, COST + 1);
  const resolution = rpgMobaResoudreAttaqueIndividuelle(duel, 'joueur');
  assert.equal(resolution.ok, true);
  assert.equal(mobaVoie(duel.moba, 'left').hp.sorcier, 20 - attaquant.atk);
});

test('IA : l’évaluation directe connaît le seuil, et le tour IA ne paie qu’une frappe sans bloqueur', () => {
  const exact = duelClassique({ pvJoueur: COST });
  const entity = exact.joueur.creatures[0];
  assert.equal(scoreFrappeDirecteIndividuelle(exact, 'joueur', entity), 3);
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(exact, 'joueur'), { attaquantId: entity.id, cibleId: null });

  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  duel.phase = 'principale'; duel.tour = 'sorcier';
  duel.sorcier.creatures.push(creature('ia-tributaire'));
  const pvSorcier = duel.sorcier.pv, pvJoueur = duel.joueur.pv;
  rpgTourSorcierIA(duel, () => 0.5);
  assert.equal(duel.sorcier.prixPvPayes, COST);
  assert.equal(duel.sorcier.pv, pvSorcier, 'le contact transfère la vie payée');
  assert.equal(duel.joueur.pv, pvJoueur - 1 - COST - COST);
});
