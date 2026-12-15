import test from 'node:test';
import assert from 'node:assert/strict';

import {
  rpgAttaquerCreature,
  rpgCoutEntite,
  rpgFinDeTour,
  rpgJouerArme,
  rpgJouerCreature,
  rpgLancerMagie,
  rpgNouveauDuel,
  rpgResoudreArriveeCiblee,
} from '../src/games/rpgDuel.js';
import { duelCardById } from '../src/games/rpgCards.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';

function duelVide() {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  duel.joueur.or = 100;
  duel.sorcier.or = 100;
  duel.premierTour = false;
  return duel;
}

function jouer(duel, cote, carteId, cibleId = null, options = {}) {
  duel.tour = cote;
  duel[cote].invocationNormaleJouee = false;
  duel[cote].main.push(carteId);
  return rpgJouerCreature(duel, cote, carteId, cibleId, options);
}

function scenarioTraque(silencer) {
  const duel = duelVide();
  const chasseur = jouer(duel, 'sorcier', 'le-chasseur-d-ocracoke').entite;
  assert.ok(chasseur, 'le Chasseur entre en jeu');

  if (silencer) {
    const professeure = jouer(duel, 'joueur', 'professeure-du-temps', null, { cibleDifferee: true });
    assert.equal(professeure.arriveeEnAttente, true, 'la pose ouvre la désignation de Silence');
    const resolution = rpgResoudreArriveeCiblee(duel, 'joueur', chasseur.id);
    assert.equal(resolution.ok, true, 'le clic désigne le Chasseur');
    assert.equal(chasseur.silence, true);
  }

  const barbeRousse = jouer(duel, 'joueur', 'la-barbe-rousse').entite;
  assert.ok(barbeRousse, 'la proie de la course entre en jeu');
  duel.tour = 'sorcier';
  Object.assign(chasseur, { ready: true, attaquee: false, malInvocation: false, interditePremierTour: false });
  const attaque = rpgAttaquerCreature(duel, 'sorcier', chasseur.id, barbeRousse.id);
  return { duel, chasseur, barbeRousse, attaque };
}

test('le Silence de la Professeure neutralise la Traque du Chasseur en duel classique', () => {
  const sansSilence = scenarioTraque(false);
  assert.equal(rpgCarteEvolution(duelCardById('le-chasseur-d-ocracoke'), sansSilence.chasseur)?.traquePirates, 3);
  assert.equal(sansSilence.attaque.ok, true);
  assert.equal(sansSilence.duel.joueur.creatures.includes(sansSilence.barbeRousse), false,
    'sans Silence, les 3 ATQ imprimées et les +3 de Traque détruisent la cible à 5 PV');
  assert.ok(sansSilence.duel.log.some((ligne) => ligne.includes('Traque :')));

  const avecSilence = scenarioTraque(true);
  assert.equal(rpgCarteEvolution(duelCardById('le-chasseur-d-ocracoke'), avecSilence.chasseur)?.traquePirates, null);
  assert.equal(avecSilence.attaque.ok, true);
  assert.equal(avecSilence.barbeRousse.pv, 2, 'seules les 3 ATQ imprimées blessent la Barbe-Rousse');
  assert.equal(avecSilence.duel.joueur.creatures.includes(avecSilence.barbeRousse), true);
  assert.equal(avecSilence.duel.log.some((ligne) => ligne.includes('Traque :')), false);
});

test('le Silence garde l’équipement actif tant que la présence reste en jeu', () => {
  const duel = duelVide();
  const mousse = jouer(duel, 'sorcier', 'mousse-des-galiotes').entite;
  assert.ok(mousse);

  duel.tour = 'sorcier';
  duel.sorcier.main.push('grappin-d-abordage');
  const equipe = rpgJouerArme(duel, 'sorcier', 'grappin-d-abordage', mousse.id);
  assert.equal(equipe.ok, true);
  assert.deepEqual([mousse.atk, mousse.def, mousse.pv, mousse.pvMax, rpgCoutEntite(mousse)], [2, 3, 3, 3, 2]);

  const professeure = jouer(duel, 'joueur', 'professeure-du-temps', null, { cibleDifferee: true });
  assert.equal(professeure.arriveeEnAttente, true);
  assert.equal(rpgResoudreArriveeCiblee(duel, 'joueur', mousse.id).ok, true);
  assert.equal(mousse.silence, true);
  assert.deepEqual([mousse.atk, mousse.def, mousse.pv, mousse.pvMax, rpgCoutEntite(mousse)], [2, 3, 3, 3, 2],
    'le Grappin reste actif tant que la créature est silencée');
});

test('les malus de la Vipère et l’interdiction d’attaquer s’appliquent sous Silence, puis expirent', () => {
  const duel = duelVide();
  const chasseur = jouer(duel, 'sorcier', 'le-chasseur-d-ocracoke').entite;
  const professeure = jouer(duel, 'joueur', 'professeure-du-temps', null, { cibleDifferee: true });
  assert.equal(professeure.arriveeEnAttente, true);
  assert.equal(rpgResoudreArriveeCiblee(duel, 'joueur', chasseur.id).ok, true);
  assert.equal(chasseur.silence, true);

  const vipere = jouer(duel, 'joueur', 'vipere-de-verre', chasseur.id).entite;
  assert.ok(vipere);
  assert.equal(chasseur.atk, 1, 'le malus de -2 ATQ mord malgré le Silence');
  assert.equal(chasseur.empecheAttaqueToursRestants, 1, 'l’interdiction d’attaquer reste active');
  assert.equal(chasseur.venin.atk, -2, 'le malus temporaire est suivi pour son expiration');

  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'sorcier');
  assert.equal(chasseur.atk, 1, 'le venin tient pendant tout le tour de sa victime');
  rpgFinDeTour(duel);
  assert.equal(chasseur.atk, 3, 'à l’expiration, l’attaque imprimée est rétablie');
  assert.equal(chasseur.empecheAttaqueToursRestants, 0);
  assert.equal(chasseur.venin, null);

  const duelSansSilence = duelVide();
  const cibleNormale = jouer(duelSansSilence, 'sorcier', 'le-chasseur-d-ocracoke').entite;
  assert.ok(jouer(duelSansSilence, 'joueur', 'vipere-de-verre', cibleNormale.id).entite);
  assert.equal(cibleNormale.atk, 1, 'la Vipère garde son fonctionnement normal sans Silence');
  rpgFinDeTour(duelSansSilence);
  rpgFinDeTour(duelSansSilence);
  assert.equal(cibleNormale.atk, 3);
});

test('le gel continue d’interdire attaque et blocage à une créature silencée', () => {
  const duel = duelVide();
  const chasseur = jouer(duel, 'sorcier', 'le-chasseur-d-ocracoke').entite;
  const professeure = jouer(duel, 'joueur', 'professeure-du-temps', null, { cibleDifferee: true });
  assert.equal(professeure.arriveeEnAttente, true);
  assert.equal(rpgResoudreArriveeCiblee(duel, 'joueur', chasseur.id).ok, true);
  assert.equal(chasseur.silence, true);

  const geant = jouer(duel, 'joueur', 'geant-des-banquises').entite;
  assert.ok(geant);
  assert.equal(chasseur.pv, 5, 'le souffle atteint la créature malgré le Silence');
  assert.ok(chasseur.gelToursRestants > 0, 'le gel interdit toujours attaque et blocage');
});

test('les affaiblissements de zone restent actifs sous Silence et expirent en fin de tour', () => {
  const duel = duelVide();
  const chasseur = jouer(duel, 'sorcier', 'le-chasseur-d-ocracoke').entite;
  const professeure = jouer(duel, 'joueur', 'professeure-du-temps', null, { cibleDifferee: true });
  assert.equal(professeure.arriveeEnAttente, true);
  assert.equal(rpgResoudreArriveeCiblee(duel, 'joueur', chasseur.id).ok, true);
  assert.equal(chasseur.silence, true);

  duel.joueur.main.push('embuscade');
  assert.equal(rpgLancerMagie(duel, 'joueur', 'embuscade').ok, true);
  assert.deepEqual([chasseur.atk, chasseur.def, chasseur.pv, chasseur.pvMax], [1, 4, 4, 4],
    'les deltas négatifs -2/-2 s’appliquent à la créature silencée');
  rpgFinDeTour(duel);
  assert.deepEqual([chasseur.atk, chasseur.def, chasseur.pv, chasseur.pvMax], [3, 6, 6, 6],
    'le malus temporaire est retiré à la fin du tour du lanceur');
});

test('la capture d’une créature silencée détache le Grappin et retire son bonus et son surcoût', () => {
  const duel = duelVide();
  const mousse = jouer(duel, 'sorcier', 'mousse-des-galiotes').entite;
  duel.tour = 'sorcier';
  duel.sorcier.main.push('grappin-d-abordage');
  assert.equal(rpgJouerArme(duel, 'sorcier', 'grappin-d-abordage', mousse.id).ok, true);
  assert.deepEqual([mousse.atk, mousse.def, mousse.pv, mousse.pvMax, rpgCoutEntite(mousse)], [2, 3, 3, 3, 2]);

  const professeure = jouer(duel, 'joueur', 'professeure-du-temps', null, { cibleDifferee: true });
  assert.equal(professeure.arriveeEnAttente, true);
  assert.equal(rpgResoudreArriveeCiblee(duel, 'joueur', mousse.id).ok, true);
  assert.equal(mousse.silence, true);

  const cotre = jouer(duel, 'joueur', 'cotre-de-course', mousse.id).entite;
  assert.ok(cotre?.enCale?.entite === mousse, 'la Mousse est conservée comme prise');
  assert.equal(duel.sorcier.creatures.includes(mousse), false);
  assert.equal(mousse.arme, null);
  assert.ok(duel.sorcier.cimetiere.includes('grappin-d-abordage'));
  assert.equal(mousse.silence, undefined, 'la prise est une nouvelle présence à son retour');
  assert.deepEqual([mousse.atk, mousse.def, mousse.pv, mousse.pvMax, rpgCoutEntite(mousse)], [1, 2, 2, 2, 1],
    'le bonus +1/+1 et le surcoût du Grappin disparaissent avec l’arme');
});
