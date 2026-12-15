/** Une Attaque ciblée n'est jamais attaquée en réponse, même par un tireur.
 * Les attaques ordinaires À distance conservent leurs échanges de volées.
 * Ce fichier vérifie le chemin classique historique (`rpgLancerAttaque`). */
import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgLancerAttaque } from '../src/games/rpgDuel.js';

const TIREUR = 'gardien-du-croissant-givre'; // Attaque ciblée
const TIREUR_DISTANCE = 'guetteuse-des-marees'; // « À distance » seulement
const MELÉE = 'viking-des-neiges';          // mêlée nue : ni tir, ni Contre-attaque

function partie() {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: RPG_ELEMENTS, sorcierCouleurs: RPG_ELEMENTS, rng: () => 0.9 });
  for (const cote of ['joueur', 'sorcier']) {
    duel[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((e) => [e, 40]));
    duel[cote].or = 100;
  }
  duel.lignes = false;
  // Aucun coup critique, aucun raté : les dégâts mesurés sont ceux de la fiche.
  rpgReglerHasard(duel, () => 0.99);
  return duel;
}

/** Pose une créature prête, sur le champ. */
function poser(duel, cote, id) {
  duel[cote].invocationNormaleJouee = false;
  duel[cote].main.push(id);
  const tourAvant = duel.tour;
  duel.tour = cote;
  const res = rpgJouerCreature(duel, cote, id);
  duel.tour = tourAvant;
  assert.ok(res.ok, `${id} entre en jeu : ${res.raison}`);
  res.entite.ready = true;
  res.entite.malInvocation = false;
  res.entite.interditePremierTour = false;
  res.entite.attaquee = false;
  return res.entite;
}

/** Le joueur tire sur une créature adverse avec son Attaque ciblée. */
function tirer(duel, attaquantId, cibleId) {
  const r = rpgLancerAttaque(duel, 'joueur', [attaquantId], null, null, null, { [attaquantId]: cibleId });
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}

const pvDe = (duel, cote, id) => duel[cote].creatures.find((e) => e.id === id)?.pv;

test('une Attaque ciblée n’est pas attaquée en réponse, même si la cible a aussi Attaque ciblée', () => {
  const d = partie();
  const a = poser(d, 'joueur', TIREUR);
  const c = poser(d, 'sorcier', TIREUR);
  a.atk = 3; a.pv = 6; a.pvMax = 6;
  c.atk = 2; c.pv = 6; c.pvMax = 6;
  tirer(d, a.id, c.id);
  assert.equal(pvDe(d, 'sorcier', c.id), 3, 'la cible encaisse le tir');
  assert.equal(pvDe(d, 'joueur', a.id), 6, 'l’attaquant ne reçoit aucune attaque en réponse');
  assert.ok(!d.log.some((ligne) => /répond à la volée de/.test(ligne)));
});

test('une Contre-attaque explicite demeure active face à une Attaque ciblée', () => {
  const d = partie();
  const a = poser(d, 'joueur', TIREUR);
  const c = poser(d, 'sorcier', TIREUR);
  a.atk = 3; a.pv = a.pvMax = 6;
  c.atk = 2; c.pv = c.pvMax = 6; c.contreAttaque = true;
  tirer(d, a.id, c.id);
  assert.equal(pvDe(d, 'sorcier', c.id), 3, 'l’Attaque ciblée porte');
  assert.ok(pvDe(d, 'joueur', a.id) < 6, 'seule la Contre-attaque explicite répond');
  assert.ok(d.log.some((ligne) => /Contre-attaque/.test(ligne)));
});

test('une Attaque ciblée ne reçoit pas la volée d’une cible « À distance » non ciblée', () => {
  const d = partie();
  const a = poser(d, 'joueur', TIREUR);
  const c = poser(d, 'sorcier', TIREUR_DISTANCE);
  assert.equal(c.coupRapide, false, 'la cible ne porte que « À distance »');
  assert.equal(c.distance, true);
  a.atk = 3; a.pv = 6; a.pvMax = 6;
  c.atk = 2; c.pv = 6; c.pvMax = 6;
  tirer(d, a.id, c.id);
  assert.equal(pvDe(d, 'sorcier', c.id), 3);
  assert.equal(pvDe(d, 'joueur', a.id), 6, 'l’Attaque ciblée ne reçoit aucune réponse');
});

test('un corps à corps ne répond pas à un tir', () => {
  const d = partie();
  const a = poser(d, 'joueur', TIREUR);
  const c = poser(d, 'sorcier', MELÉE);
  a.atk = 3; a.pv = 6; a.pvMax = 6;
  c.atk = 4; c.pv = 6; c.pvMax = 6;
  tirer(d, a.id, c.id);
  assert.equal(pvDe(d, 'sorcier', c.id), 3, 'la cible encaisse');
  assert.equal(pvDe(d, 'joueur', a.id), 6, 'personne ne lui rend son coup à distance');
});

test('une cible détruite ne riposte pas à l’Attaque ciblée', () => {
  const d = partie();
  const a = poser(d, 'joueur', TIREUR);
  const c = poser(d, 'sorcier', TIREUR);
  a.atk = 8; a.pv = 6; a.pvMax = 6;
  c.atk = 2; c.pv = 3; c.pvMax = 3;
  tirer(d, a.id, c.id);
  assert.equal(pvDe(d, 'sorcier', c.id), undefined, 'la cible est détruite');
  assert.equal(pvDe(d, 'joueur', a.id), 6, 'aucune volée de réponse ne part');
});

test('un tireur gelé ne répond pas', () => {
  const d = partie();
  const a = poser(d, 'joueur', TIREUR);
  const c = poser(d, 'sorcier', TIREUR);
  a.atk = 3; a.pv = 6; a.pvMax = 6;
  c.atk = 2; c.pv = 6; c.pvMax = 6;
  c.gelToursRestants = 2;
  tirer(d, a.id, c.id);
  assert.equal(pvDe(d, 'joueur', a.id), 6, 'un tireur gelé ne rend pas son coup');
});

test('les porteurs de Contre-attaque explicite restent audités parmi les tireurs', async () => {
  const { RPG_DUEL_CARDS } = await import('../src/games/rpgCards.js');
  const fautives = RPG_DUEL_CARDS
    .filter((carte) => (carte.contreAttaque || carte.donne?.contreAttaque)
      && (carte.coupRapide || carte.distance))
    .map((carte) => carte.id);
  assert.deepEqual(fautives, [],
    'le mot-clé Contre-attaque est réservé aux créatures de mêlée');
  // Et elle a ses porteurs, tous au contact — les historiques et les sept
  // arrivés avec la règle des tireurs.
  const porteurs = RPG_DUEL_CARDS.filter((carte) => carte.contreAttaque || carte.donne?.contreAttaque).map((carte) => carte.id);
  for (const id of [
    'eirik-du-premier-serment', 'pourfendeur-des-djinns', 'veilleur-du-dernier-crepuscule',
    'kusayla-roi-des-imazighen',
    'chevalier-sacre-des-braises', 'cavalier-amazigh-du-desert', 'gardien-de-la-porte-ardente',
    'la-barbe-noire', 'maitre-du-marteau',
  ]) {
    assert.ok(porteurs.includes(id), `${id} porte la Contre-attaque`);
  }
  assert.ok(!porteurs.includes('salem'), 'SALEM tire : il rend sa volée par la règle des tireurs');
  // L'Onna-musha des cendres ne rend plus les coups ; Tojiro reste le
  // samouraï emblématique de Contre-attaque.
  assert.ok(!porteurs.includes('onna-musha-des-cendres'),
    'l’Onna-musha des cendres ne porte plus la Contre-attaque');
  const onna = RPG_DUEL_CARDS.find((carte) => carte.id === 'onna-musha-des-cendres');
  assert.doesNotMatch(onna.text, /Contre-attaque/u, 'la fiche ne l’annonce plus');
  assert.equal(onna.esquive, true, 'l’Esquive reste');
  // Aucune Tour : sans force, la riposte ne ferait rien.
  for (const id of porteurs) {
    const carte = RPG_DUEL_CARDS.find((c) => c.id === id);
    assert.ok((carte?.atk ?? 0) > 0, `${id} frappe au moins 1 : une riposte sans force ne sert à rien`);
  }
});
