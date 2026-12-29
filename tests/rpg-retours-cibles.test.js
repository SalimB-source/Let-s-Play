import { placerRetoursEnAttente } from './helpers/rpgPlacementRetour.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgFinDeTour as finirMoteur } from '../src/games/rpgDuel.js';
import { rpgMobaMulligan, rpgMobaJouerCreature, rpgMobaResoudreArrivee as resoudreArriveeMoteur, rpgMobaTerminerTour, rpgMobaPasserFinDeTour } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirArriveeIA } from '../src/games/rpgMobaAI.js';
import { mobaInfliger, mobaVoie } from '../src/games/rpgMoba.js';
import { rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

function rpgFinDeTour(duel) {
  const r = finirMoteur(duel); placerRetoursEnAttente(duel); return r;
}
function rpgMobaResoudreArrivee(duel, ...args) {
  const r = resoudreArriveeMoteur(duel, ...args); placerRetoursEnAttente(duel); return r;
}

function partie() {
  const deck = Array(20).fill('ashigaru-des-braises');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.equal(rpgMobaMulligan(duel, 'joueur', []).ok, true);
  assert.equal(rpgMobaMulligan(duel, 'sorcier', []).ok, true);
  return duel;
}
function poser(duel, cote, id, lane, slot, options = {}) {
  duel.moba.creaturesJouees[cote] = false;
  duel[cote].main.push(id);
  for (const element of Object.keys(duel[cote].mana)) duel[cote].mana[element] = 30;
  const result = rpgMobaJouerCreature(duel, cote, id, lane, slot, options);
  assert.equal(result.ok, true, `${id}: ${result.raison}`);
  return result.entite;
}
function terminer(duel, cote) {
  const fin = rpgMobaTerminerTour(duel, cote);
  assert.equal(fin.ok, true, fin.raison);
  assert.ok(fin.reponse);
  const passage = rpgMobaPasserFinDeTour(duel, fin.reponse);
  assert.equal(passage.ok, true, passage.raison);
  placerRetoursEnAttente(duel);
  return { ...passage, arriveeEnAttente: Boolean(duel.arriveeEnAttente) };
}

test('une arrivée sans cible légale ne bloque pas, et les effets non ciblés restent automatiques', () => {
  const duel = partie();
  (duel.joueur.exil ??= []).push('vipere-de-verre', 'ashigaru-des-braises');
  duel.retoursExilFinTour = [
    { cote: 'joueur', carteId: 'vipere-de-verre', mobaLane: 'right', mobaSlot: 0 },
    { cote: 'joueur', carteId: 'ashigaru-des-braises', mobaLane: 'right', mobaSlot: 1 },
  ];
  terminer(duel, 'joueur');
  assert.equal(duel.arriveeEnAttente, null); assert.equal(duel.transitionRetours, null);
  assert.equal(duel.joueur.creatures.length, 2); assert.equal(duel.tour, 'sorcier');
});

test('retour du camp IA hors tour : l’IA peut choisir puis la transition reprend', () => {
  const duel = partie();
  poser(duel, 'joueur', 'gardienne-des-portes-de-sable', 'right', 0);
  (duel.sorcier.exil ??= []).push('vipere-de-verre');
  duel.retoursExilFinTour = [{ cote: 'sorcier', carteId: 'vipere-de-verre', mobaLane: 'right', mobaSlot: 0 }];
  terminer(duel, 'joueur');
  assert.equal(duel.arriveeEnAttente.cote, 'sorcier');
  const cible = rpgMobaChoisirArriveeIA(duel, 'sorcier');
  assert.ok(cible); assert.equal(rpgMobaResoudreArrivee(duel, 'sorcier', cible).ok, true);
  assert.equal(duel.tour, 'sorcier'); assert.equal(duel.phase, 'principale');
});

test('la cible voie du Maître revenu reste au choix et peut finir la partie', () => {
  const duel = partie();
  mobaInfliger(duel.moba, 'joueur', 'left', 20);
  mobaVoie(duel.moba, 'right').hp.sorcier = 3;
  (duel.joueur.exil ??= []).push('maitre-du-marteau', 'ashigaru-des-braises');
  duel.retoursExilFinTour = [
    { cote: 'joueur', carteId: 'maitre-du-marteau', mobaLane: 'right', mobaSlot: 0 },
    { cote: 'joueur', carteId: 'ashigaru-des-braises', mobaLane: 'right', mobaSlot: 1 },
  ];
  terminer(duel, 'joueur');
  const result = rpgMobaResoudreArrivee(duel, 'joueur', 'sorcier');
  assert.equal(result.ok, true); assert.equal(mobaVoie(duel.moba, 'right').active, false);
  assert.equal(duel.moba.winner, 'joueur'); assert.equal(duel.transitionRetours, null);
  assert.equal(duel.joueur.creatures.some(e => e.carteId === 'ashigaru-des-braises'), false, 'la victoire arrête les retours suivants');
});

test('le poison et les Heures attendent la désignation de Ténacité puis avancent une seule fois', () => {
  const duel = partie();
  const allie = poser(duel, 'joueur', 'gardienne-des-portes-de-sable', 'left', 0);
  allie.poison = { toursRestants: 2, degats: 1 };
  allie.heures = { restants: 2, effet: null };
  duel.joueur.cimetiere.push('maitre-du-marteau');
  duel.joueur.retoursProgrammes = [{ carteId: 'maitre-du-marteau', tenacite: true, toursRestants: 1, mobaLane: 'right' }];
  duel.tour = 'sorcier';
  const pvAvant = allie.pv;
  rpgFinDeTour(duel);
  assert.equal(duel.phase, 'debut'); assert.ok(duel.arriveeEnAttente);
  assert.equal(allie.pv, pvAvant); assert.equal(allie.poison.toursRestants, 2); assert.equal(allie.heures.restants, 2);
  assert.equal(rpgMobaResoudreArrivee(duel, 'joueur', 'sorcier').ok, true);
  assert.equal(allie.pv, pvAvant - 1); assert.equal(allie.poison.toursRestants, 1); assert.equal(allie.heures.restants, 1);
  assert.equal(duel.phase, 'principale');
});
