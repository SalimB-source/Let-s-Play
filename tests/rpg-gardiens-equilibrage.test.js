import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgCiblesActivationLegales,
  rpgFinDeTour, rpgPeutAttaquer, rpgBlesserCreature, rpgReprendreActivationApresFlash, rpgReglerHasard, rpgPeutBloquerAttaquant,
  rpgPeutActiverCapacite, rpgPeutDefendre, rpgDefendre, rpgPeutPreparerContre, rpgPreparerContre,
  rpgPeutActiverArme, rpgActiverArme, rpgEffetsReponseDisponibles, rpgActiverEffetReponse,
  rpgCaseLateraleLibre, rpgDeplacerCreatureLateralement, rpgChanceEsquive,
  rpgCiblesContresortBoualem, rpgResoudreContresortBoualem, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle,
  rpgMobaResoudreAttaqueIndividuelle, rpgMobaActiverCapacite, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';

import { rpgPeutBouger, deplacementsLegaux, rpgDeplacerCreature } from '../src/games/rpgMouvement.js';
import { rpgAfflictionsVisuelles } from '../src/games/rpgAfflictionsVisuelles.js';

const gardien = 'gardien-de-la-porte-ardente';
const gardienne = 'gardienne-des-portes-de-sable';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .9 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  d.numeroTour = 10; d.premierTour = false;
  for (const cote of ['joueur', 'sorcier']) {
    d[cote].main = []; d[cote].deck = []; d[cote].manaChoixEnAttente = null;
    d[cote].or = 100;
  }
  if (!moba) d.lignes = true;
  return d;
}
function poser(d, cote, carteId, emplacement = 0) {
  d.tour = cote; d[cote].invocationNormaleJouee = false; d[cote].main.push(carteId);
  if (d.moba) { d.moba.creaturesJouees[cote] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[cote] = []; }
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', emplacement)
    : rpgJouerCreature(d, cote, carteId);
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
  if (!d.moba) r.entite.emplacement = emplacement;
  return r.entite;
}
function activer(d, cote, source, cible, options = {}) {
  d.tour = cote;
  const r = d.moba ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: cible.id, ...options })
    : rpgActiverCapacite(d, cote, source.id, cible.id, options);
  assert.ok(r.ok, JSON.stringify(r));
  if (r.effetEnAttente) assert.ok(rpgResoudreEffetCreatureEnAttente(d, autre(cote)).ok);
  return r;
}
function combattre(d, cote, source, cible) {
  d.tour = cote;
  const r = (d.moba ? rpgMobaDeclarerAttaqueIndividuelle : rpgDeclarerAttaqueIndividuelleClassique)(d, cote, source.id, cible.id);
  assert.ok(r.ok, JSON.stringify(r));
  const resolution = (d.moba ? rpgMobaResoudreAttaqueIndividuelle : rpgResoudreAttaqueIndividuelleClassique)(d, cote);
  assert.ok(resolution.ok, JSON.stringify(resolution));
  return resolution;
}

test('Veilleur : coût 4, renfort funèbre toujours limité au coût 3', () => {
  assert.equal(cardById('veilleur-des-cendres').cost, 4);
  assert.equal(cardById('veilleur-des-cendres').destruction.coutMax, 3);
  assert.equal(cardById('veilleur-des-cendres').atk, 3);
  assert.equal(cardById('veilleur-des-cendres').def, 2);
});

test('le texte de la Gardienne décrit dégâts, portée arrière et étourdissement sans gel', () => {
  const c = cardById(gardienne);
  for (const moba of [false, true]) {
    const texte = texteActivation(c, { moba });
    assert.match(texte, /1 dégât.*créature adverse ciblée.*étourdit.*aucune action.*prochain tour/);
    assert.doesNotMatch(texte, /zone d’attaque|colonne physique|portée|gèle|DEF/);
  }
  assert.doesNotMatch(texteActivation(c), /zone d’attaque|colonne physique|portée|derrière le front/);
  assert.match(texteActivation(c), /Recharge pendant deux tours de son camp\./);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  for (const lethal of [false, true]) test(`${mode} : Gardien, +1 simultané et riposte normale (${lethal ? 'mortel' : 'survie'})`, () => {
    const d = partie(moba), a = poser(d, cote, 'chien-du-guet'), b = poser(d, autre(cote), gardien);
    Object.assign(a, { atk: lethal ? 4 : 1, pv: 10, def: 10, pvMax: 10, distance: false });
    b.distance = false;
    combattre(d, cote, a, b);
    assert.equal(a.pv, 7, '2 ATQ du bloqueur + 1 dégât de capacité, une seule fois');
    assert.equal(d[autre(cote)].creatures.includes(b), !lethal);
    assert.equal(b.pv, lethal ? 0 : 3);
  });
  test(`${mode} : Défenseur suspendu, le Gardien attaquant ne déclenche pas son +1 sur le coup en retour`, () => {
    const d = partie(moba), a = poser(d, cote, gardien), b = poser(d, autre(cote), 'chien-du-guet');
    a.defenseurSuspendu = true; // Exerce le chemin d’attaque de cette carte Défenseur.
    Object.assign(b, { pv: 10, pvMax: 10, def: 10 });
    combattre(d, cote, a, b);
    assert.equal(b.pv, 8);
    assert.equal(a.pv, 2, 'le bloqueur frappe toujours');
  });
  test(`${mode} : Gardien conserve Contre-attaque sur un tir, sans double +1`, () => {
    const d = partie(moba), a = poser(d, cote, 'chien-du-guet'), b = poser(d, autre(cote), gardien);
    Object.assign(a, { distance: true, pv: 10, def: 10, pvMax: 10, atk: 1 });
    combattre(d, cote, a, b);
    assert.equal(a.pv, 7, '1 de capacité + 2 de Contre-attaque');
  });
  test(`${mode} : Gardien répond à un tir raté, sans Contre-attaque normale`, () => {
    const d = partie(moba), a = poser(d, cote, 'chien-du-guet'), b = poser(d, autre(cote), gardien);
    Object.assign(a, { distance: true, pv: 10, def: 10, pvMax: 10, atk: 1 });
    let jets = 0;
    rpgReglerHasard(d, () => ++jets === 1 ? 0 : .9);
    combattre(d, cote, a, b);
    assert.equal(b.pv, 4);
    assert.equal(a.pv, 9, JSON.stringify({ log: d.log, a }));
  });
  test(`${mode} : le dégât de capacité du Gardien ne répond pas à une magie`, () => {
    const d = partie(moba), a = poser(d, cote, 'chien-du-guet'), b = poser(d, autre(cote), gardien);
    rpgBlesserCreature(d, autre(cote), b.id, 1, ['sable'], null, 'magie', null, null, cote);
    assert.equal(a.pv, 2);
  });
  test(`${mode} : Gardienne étourdit, interdit toute action jusqu’à la fin du prochain tour adverse`, () => {
    const d = partie(moba), a = poser(d, cote, gardienne), b = poser(d, autre(cote), 'chien-du-guet');
    activer(d, cote, a, b);
    assert.equal(b.pv, 1);
    assert.equal(b.etourdissementToursRestants, 1);
    assert.equal(b.gelToursRestants ?? 0, 0);
    assert.equal(b.empecheBlocageToursRestants ?? 0, 0);
    assert.equal(rpgPeutBloquerAttaquant(b, a), false);
    assert.equal(rpgPeutAttaquer(b), false);
    assert.ok(a.activationUtiliseeMatch);
    rpgFinDeTour(d);
    assert.equal(d.tour, autre(cote));
    assert.equal(b.etourdissementToursRestants, 1);
    assert.equal(rpgPeutAttaquer(b), false);
    rpgFinDeTour(d);
    assert.equal(b.etourdissementToursRestants, 0);
    Object.assign(b, { ready: true, attaquee: false });
    assert.equal(rpgPeutAttaquer(b), true);
  });
  test(`${mode} : une parade annule dégâts et étourdissement`, () => {
    const d = partie(moba), a = poser(d, cote, gardienne), b = poser(d, autre(cote), 'chien-du-guet');
    b.bouclier = 1;
    activer(d, cote, a, b);
    assert.equal(b.pv, 2);
    assert.equal(b.etourdissementToursRestants ?? 0, 0);
  });
}

for (const cote of ['joueur', 'sorcier']) test(`Duel ${cote} : la Gardienne peut cibler un ennemi distant malgré un écran`, () => {
  const d = partie(), a = poser(d, cote, gardienne), front = poser(d, autre(cote), 'chien-du-guet'), fond = poser(d, autre(cote), 'ashigaru-des-braises', 4);
  const horsZone = poser(d, autre(cote), 'chien-du-guet', 6);
  const cibles = rpgCiblesActivationLegales(d, cote, a.id);
  assert.ok(cibles.includes(front.id)); assert.ok(cibles.includes(fond.id)); assert.ok(cibles.includes(horsZone.id));
  Object.assign(fond, { pv: 3, pvMax: 3, def: 3 });
  activer(d, cote, a, fond);
  assert.equal(fond.pv, 2); assert.equal(fond.etourdissementToursRestants, 1);
  assert.equal(front.pv, 2);
});

test('Conquête : la Gardienne peut cibler un ennemi dans une autre colonne', () => {
  const d = partie(true), a = poser(d, 'joueur', gardienne), b = poser(d, 'sorcier', 'chien-du-guet'), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  d.tour = 'joueur';
  assert.deepEqual(new Set(rpgMobaChoixActivation(d, 'joueur', a.id).map(choix => choix.cibleId)), new Set([b.id, c.id]));
  assert.ok(rpgCiblesActivationLegales(d, 'joueur', a.id).includes(c.id));
});

test('Boualem redirige aussi l’étourdissement, pas seulement le dégât', () => {
  const d = partie(), a = poser(d, 'joueur', gardienne), b = poser(d, 'sorcier', 'chien-du-guet');
  b.carteId = 'boualem'; b.boualemContresortDisponible = true;
  const c = poser(d, 'sorcier', 'chien-du-guet', 1);
  activer(d, 'joueur', a, b);
  assert.ok(d.boualemEnAttente);
  assert.ok(rpgCiblesContresortBoualem(d).includes(c.id));
  assert.ok(rpgResoudreContresortBoualem(d, 'sorcier', c.id).ok);
  assert.equal(b.pv, 2); assert.equal(b.etourdissementToursRestants ?? 0, 0);
  assert.equal(c.pv, 1); assert.equal(c.etourdissementToursRestants, 1);
});

for (const moba of [false, true]) {
  test(`${moba ? 'Conquête' : 'Duel'} : l’esquive annule tout le Sable étourdissant`, () => {
    const d = partie(moba), a = poser(d, 'joueur', gardienne), b = poser(d, 'sorcier', 'chien-du-guet');
    rpgReglerHasard(d, () => 0);
    activer(d, 'joueur', a, b);
    assert.equal(b.pv, 2);
    assert.equal(b.etourdissementToursRestants ?? 0, 0);
  });
}

test('Boualem : une redirection sur le camp actif interdit aussi l’attaque du tour suivant', () => {
  let d = partie();
  const a = poser(d, 'joueur', gardienne), b = poser(d, 'sorcier', 'chien-du-guet'), c = poser(d, 'joueur', 'chien-du-guet', 1);
  b.carteId = 'boualem'; b.boualemContresortDisponible = true;
  activer(d, 'joueur', a, b);
  assert.ok(rpgResoudreContresortBoualem(d, 'sorcier', c.id).ok);
  assert.equal(c.etourdissementToursRestants, 2);
  d = JSON.parse(JSON.stringify(d));
  const cible = d.joueur.creatures.find(e => e.id === c.id);
  rpgFinDeTour(d);
  assert.equal(cible.etourdissementToursRestants, 1);
  rpgFinDeTour(d);
  assert.equal(cible.etourdissementToursRestants, 1);
  assert.equal(rpgPeutAttaquer(cible), false);
  rpgFinDeTour(d);
  assert.equal(cible.etourdissementToursRestants, 0);
});

test('la capacité annoncée atteint encore le fond après la disparition de la Gardienne', () => {
  const d = partie(), a = poser(d, 'joueur', gardienne), b = poser(d, 'sorcier', 'chien-du-guet', 4);
  b.pv = b.pvMax = b.def = 3;
  d.tour = 'joueur';
  const annonce = rpgActiverCapacite(d, 'joueur', a.id, b.id, { differerResolution: true });
  assert.ok(annonce.activationDifferee);
  d.joueur.creatures = [];
  assert.ok(rpgReprendreActivationApresFlash(d).ok);
  assert.equal(b.pv, 2); assert.equal(b.etourdissementToursRestants, 1);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'Duel'} ${cote}`;
  test(`${mode} : une cible étourdie ne peut ni activer sa capacité ni se défendre ni activer une arme`, () => {
    const d = partie(moba), a = poser(d, cote, gardienne), b = poser(d, autre(cote), gardienne);
    b.arme = { carteId: 'marteau-du-tonnerre' };
    activer(d, cote, a, b);
    d.tour = autre(cote);
    const avant = JSON.stringify(d);
    assert.equal(rpgPeutActiverCapacite(d, autre(cote), b.id), false);
    assert.equal(rpgActiverCapacite(d, autre(cote), b.id, a.id).raison, 'etourdie');
    if (moba) {
      assert.deepEqual(rpgMobaChoixActivation(d, autre(cote), b.id), []);
      assert.equal(rpgMobaActiverCapacite(d, autre(cote), b.id, { cibleId: a.id }).ok, false);
    }
    assert.equal(rpgPeutDefendre(d, autre(cote), b.id), false);
    assert.equal(rpgDefendre(d, autre(cote), b.id).ok, false);
    assert.equal(rpgPeutActiverArme(d, autre(cote), b.id), false);
    assert.equal(rpgActiverArme(d, autre(cote), b.id).raison, 'etourdie');
    assert.equal(JSON.stringify(d), avant, 'les refus ne dépensent ni or ni action');
    assert.deepEqual(rpgAfflictionsVisuelles(b), ['etourdissement']);
    assert.equal(rpgChanceEsquive(b), 0);
    // Aucun compteur d'interdit partiel ni gel n'est ajouté par erreur.
    assert.equal(b.empecheAttaqueToursRestants, 0);
    assert.equal(b.empecheBlocageToursRestants, 0);
    assert.equal(b.gelToursRestants, 0);
    b.etourdissementToursRestants = 0;
    assert.equal(rpgPeutActiverCapacite(d, autre(cote), b.id), true);
    assert.equal(rpgPeutDefendre(d, autre(cote), b.id), true);
    assert.equal(rpgPeutActiverArme(d, autre(cote), b.id), true);
  });
  test(`${mode} : étourdi, le Gardien ne riposte ni à l'effet qui l'étourdit ni au combat suivant`, () => {
    const d = partie(moba), a = poser(d, cote, gardienne, moba ? 0 : 1), b = poser(d, autre(cote), gardien);
    activer(d, cote, a, b);
    assert.equal(a.pv, 3, 'l’étourdissement fait partie de l’effet avant la réponse');
    const attaquant = poser(d, cote, 'chien-du-guet', moba ? 1 : 0);
    Object.assign(attaquant, { ready: true, attaquee: false, atk: 1, pv: 10, def: 10, pvMax: 10 });
    combattre(d, cote, attaquant, b);
    assert.equal(attaquant.pv, 10, 'le Gardien étourdi ne riposte pas avec son +1 imprimé');
    assert.equal(b.pv, 2);
  });
  test(`${mode} : un contre préparé est inutilisable pendant l’étourdissement`, () => {
    const d = partie(moba), a = poser(d, cote, gardienne), b = poser(d, autre(cote), 'sentinelle-du-brasier');
    activer(d, cote, a, b);
    d.tour = autre(cote);
    assert.equal(rpgPeutPreparerContre(d, autre(cote), b.id), false);
    assert.equal(rpgPreparerContre(d, autre(cote), b.id).ok, false);
    b.etourdissementToursRestants = 0;
    assert.equal(rpgPeutPreparerContre(d, autre(cote), b.id), false, 'la préparation de contre a été retirée');
    assert.equal(rpgPreparerContre(d, autre(cote), b.id).raison, 'preparation-retiree');
    b.etourdissementToursRestants = 1;
    b.contrePrepare = true; d.tour = cote; d.fenetreReponse = true;
    d.effetCreatureEnAttente = { cote, carteId: gardienne, entiteId: a.id, type: 'activation', cibleId: b.id };
    assert.deepEqual(rpgEffetsReponseDisponibles(d, autre(cote)), []);
    const avant = JSON.stringify(d);
    assert.equal(rpgActiverEffetReponse(d, autre(cote), b.id).ok, false);
    assert.equal(JSON.stringify(d), avant);
    b.etourdissementToursRestants = 0;
    assert.equal(rpgEffetsReponseDisponibles(d, autre(cote)).some(e => e.id === b.id), true);
  });
}

for (const cote of ['joueur', 'sorcier']) test(`Duel ${cote} : aucun mouvement, même latéral, pendant l’étourdissement`, () => {
  const d = partie(), a = poser(d, cote, gardienne), b = poser(d, autre(cote), 'chien-du-guet');
  activer(d, cote, a, b);
  d.tour = autre(cote);
  b.deplacement = 1;
  assert.equal(rpgPeutBouger(d, autre(cote), b), false);
  assert.deepEqual(deplacementsLegaux(d, autre(cote), b.id), []);
  assert.equal(rpgDeplacerCreature(d, autre(cote), b.id, { camp: autre(cote), index: 1 }).ok, false);
  assert.equal(rpgCaseLateraleLibre(d, autre(cote), b, 1), null);
  assert.equal(rpgDeplacerCreatureLateralement(d, autre(cote), b.id, 1), false);
  assert.equal(b.emplacement, 0);
  b.etourdissementToursRestants = 0;
  assert.equal(rpgPeutBouger(d, autre(cote), b), false);
  assert.equal(rpgCaseLateraleLibre(d, autre(cote), b, 1), null);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : une attaque déjà déclarée est annulée si l’attaquant est étourdi en réponse`, () => {
  const d = partie(moba), a = poser(d, 'joueur', 'chien-du-guet'), b = poser(d, 'sorcier', gardien);
  d.tour = 'joueur';
  const declarer = moba ? rpgMobaDeclarerAttaqueIndividuelle : rpgDeclarerAttaqueIndividuelleClassique;
  assert.ok(declarer(d, 'joueur', a.id, b.id).ok);
  a.etourdissementToursRestants = 1;
  const resoudre = moba ? rpgMobaResoudreAttaqueIndividuelle : rpgResoudreAttaqueIndividuelleClassique;
  const r = resoudre(d, 'joueur');
  assert.ok(r.ok); assert.ok(r.annule);
  assert.equal(a.pv, 2); assert.equal(b.pv, 4);
});
