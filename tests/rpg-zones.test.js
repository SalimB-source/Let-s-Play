/**
 * Les zones des sorts de masse (14a).
 *
 * Une ligne tient la géométrie : une rangée est une ligne d'un camp (quatre
 * cases), « les deux rangées » couvrent ce camp entier, un carré est un bloc
 * de quatre dans un seul camp. Une autre tient le contrat du moteur : le sort ne
 * balaie plus la table, il couvre la zone désignée, et tout ce qui s'y tient
 * encaisse — les créatures du lanceur comprises.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS, cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite } from '../src/games/rpgDuel.js';
import {
  RPG_ZONES_FORMES, RPG_ZONE_TAILLE, ancresDeZone, casesDeZone, entiteDansZone,
  libelleZone, meilleureZone, rangeeZone, zoneDepuisAncre, zoneValide,
} from '../src/games/rpgZones.js';
import { RPG_ZONE_CARTES, zoneFormeCarte } from '../src/games/rpgZoneCartes.js';
import { positionDe } from '../src/games/rpgChamp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('scribe-des-feuillets', 'dune-marchante', 'valkyrie-des-glaces', 'valkyrie-des-neuf-nuits');

const CARTES = ['dune-marchante', 'novice-des-cendres', 'chacal-du-seuil', 'ouvrier-du-natron',
  'garde-du-voile', 'messagere-des-cendres', 'ashigaru-des-braises', 'hatamoto-des-cendres'];

function scene() {
  const d = rpgNouveauDuel({
    joueurDeck: [], sorcierDeck: [], rng: () => 0.5, lignes: true, modeMana: 'essai',
    joueurCouleurs: ['braise', 'neige'], sorcierCouleurs: ['braise', 'neige'],
  });
  // Le Mana neutre du tour est déjà réglé : les cartes se posent sans attendre.
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true,
    mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) {
    Object.assign(d[cote], { or: 100, manaChoixEnAttente: false });
    d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((c) => [c, 40]));
  }
  return d;
}

let compteur = 0;
function poser(d, cote, { carte = null, caseVoulue = null } = {}) {
  const id = carte ?? CARTES[compteur++ % CARTES.length];
  d.tour = cote;
  d[cote].invocationNormaleJouee = false;
  d[cote].main.push(id);
  const res = rpgJouerCreature(d, cote, id, null, caseVoulue === null ? {} : { emplacement: caseVoulue });
  assert.ok(res.ok, `${id} : ${res.raison}`);
  const entite = res.entite;
  entite.pv = entite.pvMax = entite.def = 10;
  return entite;
}

/** Ces sorts ne se lancent plus de la main : la créature qui les porte les active. */
const PORTEURS = { 'tempete-de-sable': 'faucon-du-zenith', 'grand-hiver': 'kagutsuchi-flamme-originelle',
  verglas: 'valkyrie-des-glaces', 'neige-noire': 'valkyrie-des-neuf-nuits' };
function lancer(d, carteId, cote = 'joueur', zone = null) {
  const source = d[cote].creatures.find((e) => e.carteId === PORTEURS[carteId])
    ?? poser(d, cote, { carte: PORTEURS[carteId], caseVoulue: 7 });
  // L'arrivée du porteur ne doit pas fausser la mesure de la zone.
  for (const e of [...d.joueur.creatures, ...d.sorcier.creatures]) e.pv = e.pvMax;
  Object.assign(source, { ready: true, malInvocation: false, interditePremierTour: false });
  d.tour = cote;
  return rpgActiverCapacite(d, cote, source.id, null, zone ? { zone } : {});
}

test('trois formes, trois tailles : rangée 4, deux rangées 8, carré 4', () => {
  assert.deepEqual([...RPG_ZONES_FORMES].sort(), ['carre', 'deux-rangees', 'rangee']);
  const zones = {
    rangee: { forme: 'rangee', camp: 'sorcier', ligne: 'front' },
    'deux-rangees': { forme: 'deux-rangees', camp: 'sorcier' },
    carre: { forme: 'carre', camp: 'joueur', colonne: 2 },
  };
  for (const [forme, taille] of [['rangee', 4], ['deux-rangees', 8], ['carre', 4]]) {
    assert.equal(casesDeZone(zones[forme]).length, taille, forme);
    assert.equal(RPG_ZONE_TAILLE[forme], taille, forme);
  }
});

test('une rangée tient sur une ligne d’un seul camp, les deux rangées sur ce camp entier', () => {
  const nommer = (zone) => casesDeZone(zone).map((c) => `${c.camp}:${c.index}`);
  assert.deepEqual(nommer({ forme: 'rangee', camp: 'sorcier', ligne: 'fond' }),
    ['sorcier:4', 'sorcier:5', 'sorcier:6', 'sorcier:7']);
  assert.deepEqual(nommer({ forme: 'deux-rangees', camp: 'joueur' }).sort(),
    [0, 1, 2, 3, 4, 5, 6, 7].map((index) => `joueur:${index}`));
});

test('un carré tient deux colonnes d’un seul camp, la dernière paire en repli', () => {
  const carre = casesDeZone({ forme: 'carre', camp: 'sorcier', colonne: 2 });
  assert.deepEqual(carre.map((c) => c.index).sort(), [2, 3, 6, 7]);
  assert.ok(carre.every((c) => c.camp === 'sorcier'));
  // Ancre sur la dernière colonne : le carré se replie sur la dernière paire.
  assert.deepEqual(casesDeZone({ forme: 'carre', camp: 'sorcier', colonne: 3 }).map((c) => c.colonne).sort(),
    [2, 2, 3, 3]);
});

test('l’ancre se lit depuis une case, et une zone invalide est refusée', () => {
  assert.deepEqual(zoneDepuisAncre('rangee', 'sorcier', 6), { forme: 'rangee', camp: 'sorcier', ligne: 'fond' });
  assert.deepEqual(zoneDepuisAncre('deux-rangees', 'joueur', 3), { forme: 'deux-rangees', camp: 'joueur' });
  assert.deepEqual(zoneDepuisAncre('carre', 'joueur', 7), { forme: 'carre', camp: 'joueur', colonne: 2 });
  assert.equal(zoneValide(null), false);
  assert.equal(zoneValide({ forme: 'rangee', camp: 'sorcier', ligne: 'front' }), true);
  assert.equal(zoneValide({ forme: 'colonne', colonne: 1 }), false);
  assert.equal(zoneValide({ forme: 'carre', camp: 'nul', colonne: 0 }), false);
});

test('les ancres d’une forme : deux rangées par camp, un camp entier, quatre carrés', () => {
  assert.equal(ancresDeZone('deux-rangees').length, 2);
  assert.equal(ancresDeZone('carre').length, 8);
  assert.equal(ancresDeZone('rangee').length, 4);
  assert.equal(ancresDeZone('rangee', 'sorcier').length, 2);
  assert.deepEqual(ancresDeZone('rangee').slice(0, 2).map((a) => a.camp), ['sorcier', 'sorcier']);
});

test('le libellé nomme la zone en toutes lettres', () => {
  assert.match(libelleZone({ forme: 'rangee', camp: 'sorcier', ligne: 'front' }), /front/);
  assert.match(libelleZone({ forme: 'rangee', camp: 'sorcier', ligne: 'front' }), /camp adverse/);
  assert.match(libelleZone({ forme: 'deux-rangees', camp: 'sorcier' }), /les deux rangées du camp adverse/);
  assert.match(libelleZone({ forme: 'carre', camp: 'joueur', colonne: 0 }), /colonnes 1 et 2/);
});

test('une entité n’est dans la zone que sur une case qu’elle couvre, dans son camp', () => {
  const rangee = { forme: 'rangee', camp: 'sorcier', ligne: 'front' };
  assert.equal(entiteDansZone(rangee, 'sorcier', { emplacement: 2 }), true);
  assert.equal(entiteDansZone(rangee, 'sorcier', { emplacement: 7 }), false);
  // Les index se répètent d'un camp à l'autre : le camp fait partie de la case.
  assert.equal(entiteDansZone(rangee, 'joueur', { emplacement: 2 }), false);
  // Sans emplacement (duel d'avant les lignes), l'ordre du champ tient lieu de case.
  assert.equal(entiteDansZone(rangee, 'sorcier', {}, 2), true);
});

test('la meilleure zone est celle qui pèse le plus lourd, le camp adverse d’abord', () => {
  const duel = {
    joueur: { creatures: [{ id: 'a', emplacement: 5, pv: 4 }] },
    sorcier: { creatures: [{ id: 'b', emplacement: 5, pv: 9 }, { id: 'c', emplacement: 6, pv: 2 }] },
  };
  const meilleure = meilleureZone(duel, 'joueur', 'rangee');
  assert.deepEqual(meilleure, { forme: 'rangee', camp: 'sorcier', ligne: 'fond' });
  // Une pesée par PV choisit la même rangée, mais compte les points.
  const pesee = (entite, camp) => (camp === 'sorcier' ? entite.pv : -entite.pv);
  assert.deepEqual(meilleureZone(duel, 'joueur', 'rangee', pesee), { forme: 'rangee', camp: 'sorcier', ligne: 'fond' });
});

test('la table des zones ne nomme que des cartes qui existent', () => {
  for (const id of Object.keys(RPG_ZONE_CARTES)) {
    const carte = cardById(id);
    assert.ok(carte, id);
    assert.ok(['magie', 'creature', 'hero'].includes(carte.kind), id);
    assert.ok(RPG_ZONES_FORMES.includes(zoneFormeCarte(id)), id);
  }
  assert.equal(zoneFormeCarte('dune-marchante'), null);
});

test('une tempête de sable ne frappe plus qu’une rangée : les autres créatures tiennent', () => {
  const d = scene();
  const frontAdverse = poser(d, 'sorcier', { caseVoulue: 0 });
  const allieeAuFront = poser(d, 'joueur', { caseVoulue: 0 });
  const res = lancer(d, 'tempete-de-sable');
  assert.equal(res.ok, true);
  assert.equal(frontAdverse.pv, 6, 'la rangée du front adverse encaisse 3 dégâts, 4 avec le Lien du Faucon');
  assert.equal(allieeAuFront.pv, 10, 'notre front n’est pas dans la zone');
  assert.deepEqual(positionDe(frontAdverse, 'sorcier'), { camp: 'sorcier', index: 0, rangee: 1, colonne: 0 });
});

test('la zone choisie par le lanceur est celle qui se résout', () => {
  const d = scene();
  const front = poser(d, 'sorcier', { carte: 'novice-des-cendres', caseVoulue: 0 });
  const fond = poser(d, 'sorcier', { carte: 'ashigaru-des-braises', caseVoulue: 4 });
  const res = lancer(d, 'tempete-de-sable', 'joueur', { forme: 'rangee', camp: 'sorcier', ligne: 'fond' });
  assert.equal(res.ok, true);
  assert.equal(front.pv, 10);
  assert.equal(fond.pv, 6);
});

test('une zone d’une autre forme que la carte est refusée sans rien dépenser', () => {
  const d = scene();
  poser(d, 'sorcier', { caseVoulue: 0 });
  const res = lancer(d, 'tempete-de-sable', 'joueur', { forme: 'carre', camp: 'sorcier', colonne: 0 });
  assert.equal(res.ok, false);
  assert.equal(res.raison, 'zone');
  assert.ok(!d.joueur.creatures[0].activationUtiliseeMatch);
});

test('le Grand Hiver couvre une seule rangée, alliée ou adverse', () => {
  for (const camp of ['joueur', 'sorcier']) {
    const d = scene();
    const monFront = poser(d, 'joueur', { carte: 'novice-des-cendres', caseVoulue: 0 });
    const sonFront = poser(d, 'sorcier', { carte: 'novice-des-cendres', caseVoulue: 3 });
    const sonFond = poser(d, 'sorcier', { carte: 'ashigaru-des-braises', caseVoulue: 6 });
    const res = lancer(d, 'grand-hiver', 'joueur', { forme: 'rangee', camp, ligne: 'front' });
    assert.equal(res.ok, true);
    assert.equal(monFront.pv, camp === 'joueur' ? 8 : 10);
    assert.equal(sonFront.pv, camp === 'sorcier' ? 8 : 10);
    assert.equal(sonFond.pv, 10, 'l’autre rangée n’est pas dans la zone');
  }
});

test('le Verglas d’une créature ne touche que la rangée choisie, dans un seul camp', () => {
  const d = scene();
  const sonFront0 = poser(d, 'sorcier', { carte: 'novice-des-cendres', caseVoulue: 0 });
  const sonFond1 = poser(d, 'sorcier', { carte: 'ashigaru-des-braises', caseVoulue: 5 });
  const sonFond3 = poser(d, 'sorcier', { carte: 'scribe-des-feuillets', caseVoulue: 7 });
  const atkHorsZone = sonFond3.atk;
  const res = lancer(d, 'verglas', 'joueur', { forme: 'rangee', camp: 'sorcier', ligne: 'front' });
  assert.equal(res.ok, true);
  assert.equal(sonFront0.pv, 8, 'deux dégâts dans la zone');
  assert.equal(sonFond1.pv, 10, 'l’autre rangée est épargnée');
  assert.equal(sonFond3.pv, 10, 'hors de la zone, la créature tient');
  assert.equal(sonFond3.atk, atkHorsZone);
});

test('les destructions de masse suivent la même zone', () => {
  const d = scene();
  poser(d, 'joueur', { carte: 'valkyrie-des-neuf-nuits', caseVoulue: 7 });
  const dansLaZone = poser(d, 'sorcier', { carte: 'chacal-du-seuil', caseVoulue: 0 });
  const horsZone = poser(d, 'sorcier', { carte: 'ouvrier-du-natron', caseVoulue: 3 });
  const idDansLaZone = dansLaZone.id;
  const idHorsZone = horsZone.id;
  const res = lancer(d, 'neige-noire', 'joueur', { forme: 'carre', camp: 'sorcier', colonne: 0 });
  assert.equal(res.ok, true);
  assert.equal(d.sorcier.creatures.some((e) => e.id === idDansLaZone), false, 'la neige noire emporte le front');
  assert.equal(d.sorcier.creatures.some((e) => e.id === idHorsZone), true, 'hors de la zone, la créature survit');
});
