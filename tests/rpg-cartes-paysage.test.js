import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgEmplacementsChamp, rpgResoudreEchangeIndividuelClassique, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { casesOccupees, distanceEntreCreatures } from '../src/games/rpgChamp.js';
import { entiteDansZone } from '../src/games/rpgZones.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgDemarrerManaEssai, rpgMulligan } from '../src/games/rpgDuel.js';

function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['neige'], sorcierCouleurs: ['neige'], modeMana: 'essai', lignes: true, rng: () => .9 });
  d.numeroTour = 10; d.premierTour = false; d.tour = 'joueur'; d.joueur.or = d.sorcier.or = 100;
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 50]));
  return d;
}
const ent = (id, emplacement, largeurCases = 1, carteId = 'chien-du-guet') => ({ id, carteId, name: id, emplacement, largeurCases, ready: true, malInvocation: false, atk: 2, def: 10, pv: 10, pvMax: 10, armes: [] });
function poser(d, id, emplacement) {
  d.joueur.invocationNormaleJouee = false;
  d.joueur.main = [id, ...Array(5).fill('chien-du-guet')];
  return rpgJouerCreature(d, 'joueur', id, null, { emplacement });
}
test('le coût imprimé 5 prend deux cases pour un seul objet', () => {
  const d = partie(); const r = poser(d, 'jarl-au-marteau-de-guerre', 1);
  assert.equal(r.ok, true, r.raison); assert.equal(r.entite.largeurCases, 2);
  const cases = rpgEmplacementsChamp(d.joueur, 8, 'joueur');
  assert.equal(cases[1], r.entite); assert.equal(cases[2], r.entite);
  assert.equal(casesOccupees(d).get('joueur:2').entite, r.entite);
  assert.equal(d.joueur.creatures.length, 1);
});
test('un coût imprimé 6 réserve aussi deux cases adjacentes', () => {
  const d = partie(); const r = poser(d, 'tojiro-le-pourfendeur', 1);
  assert.ok(r.ok, r.raison); assert.equal(r.entite.largeurCases, 2);
  const cases = rpgEmplacementsChamp(d.joueur, 8, 'joueur');
  assert.equal(cases[1], r.entite); assert.equal(cases[2], r.entite);
  assert.equal(poser(d, 'chien-du-guet', 2).ok, false);
});
test('le Maître des hiéroglyphes réserve deux cases en Duel Histoire', () => {
  const d = partie();
  const r = poser(d, 'maitre-des-hieroglyphes', 5);
  assert.equal(r.ok, true, r.raison);
  assert.equal(r.entite.largeurCases, 2);
  const cases = rpgEmplacementsChamp(d.joueur, 8, 'joueur');
  assert.equal(cases[5], r.entite); assert.equal(cases[6], r.entite);
  assert.equal(d.joueur.creatures.length, 1);
});
test('le coût imprimé 8 prend trois cases, sans traverser le bord', () => {
  const d = partie(); const r = poser(d, 'orochi', 1);
  assert.equal(r.ok, true, r.raison); assert.equal(r.entite.largeurCases, 3);
  assert.deepEqual(rpgEmplacementsChamp(d.joueur, 8, 'joueur').slice(0, 4).map(e => e?.id ?? null), [null, r.entite.id, r.entite.id, r.entite.id]);
  const d2 = partie(); const avant = JSON.stringify(d2.joueur.creatures);
  const refus = poser(d2, 'orochi', 2); assert.equal(refus.ok, false);
  assert.equal(JSON.stringify(d2.joueur.creatures), avant);
});
test('le placement refuse sans payer quand il manque des cases contiguës', () => {
  const d = partie(); d.joueur.creatures = [ent('a', 0), ent('b', 2)];
  d.joueur.main = ['jarl-au-marteau-de-guerre']; const avant = JSON.stringify(d);
  const r = rpgJouerCreature(d, 'joueur', 'jarl-au-marteau-de-guerre');
  assert.equal(r.ok, false); assert.equal(r.raison, 'champ-plein'); assert.equal(JSON.stringify(d), avant);
});
test('une autre créature ne peut pas occuper une case secondaire', () => {
  const d = partie(); assert.equal(poser(d, 'jarl-au-marteau-de-guerre', 1).ok, true);
  const avant = d.joueur.creatures.length; const r = poser(d, 'chien-du-guet', 2);
  assert.equal(r.ok, false); assert.equal(r.raison, 'emplacement'); assert.equal(d.joueur.creatures.length, avant);
});
test('portée, colonne, zone et Défenseur tiennent compte de tout le bloc', () => {
  const d = partie(); const a = ent('a', 0, 1); const cible = ent('c', 0, 3, 'jarl-du-dernier-rempart');
  d.joueur.creatures = [a]; d.sorcier.creatures = [cible]; a.emplacement = 2;
  assert.ok(rpgCiblesIndividuellesClassique(d, 'joueur', a.id).cibles.includes(cible.id));
  assert.equal(distanceEntreCreatures(a, 'joueur', cible, 'sorcier'), 1);
  assert.equal(entiteDansZone({ forme: 'colonne', colonne: 2 }, 'sorcier', cible), true);
  assert.equal(entiteDansZone({ forme: 'colonne', colonne: 3 }, 'sorcier', cible), false);
});
test('Fauchage et Overkill trouvent les créatures adjacentes ou derrière une grande cible', () => {
  const d = partie(); const a = ent('a', 1, 1, 'jarl-au-marteau-de-guerre');
  a.atk = 6; a.overkill = true;
  const cible = ent('c', 0, 3, 'jarl-du-dernier-rempart'); cible.def = cible.pv = 2;
  const gauche = ent('g', 4); const droite = ent('d', 6);
  d.joueur.creatures = [a]; d.sorcier.creatures = [cible, gauche, droite];
  d.phase = 'blocage'; d.fenetreReponse = true;
  d.combatDeclare = { cote: 'joueur', attaquants: [a.id], cibleIndividuelle: { cibleId: cible.id, ciblee: false } };
  const pv = d.sorcier.pv;
  assert.ok(rpgResoudreEchangeIndividuelClassique(d, 'joueur', a.id, cible.id, false).ok);
  assert.equal(gauche.pv, 3); assert.equal(droite.pv, 3); assert.equal(d.sorcier.pv, pv - 4);
});
test('Conquête conserve une seule case pour une créature de coût 5', () => {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .9 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.numeroTour = 10; d.premierTour = false; d.joueur.or = 100; d.joueur.main = ['jarl-au-marteau-de-guerre', ...Array(5).fill('chien-du-guet')];
  for (const e of RPG_ELEMENTS) d.joueur.mana[e] = 50;
  const r = rpgMobaJouerCreature(d, 'joueur', 'jarl-au-marteau-de-guerre', 'left', 0);
  assert.ok(r.ok, r.raison); assert.equal(r.entite.largeurCases, 1);
});

test('les renforts ne proposent que des créatures dont le bloc tient', () => {
  const d = partie(); d.joueur.main = ['jarl-au-marteau-de-guerre'];
  d.renfortChoixEnAttente = { cote: 'joueur', sourceCarteId: 'ralliement-des-neiges' };
  d.joueur.creatures = [ent('a', 0), ent('b', 2)];
  assert.deepEqual(rpgCartesRenfortChoisi(d, 'joueur'), []);
  const refus = rpgResoudreRenfortChoisi(d, 'joueur', 0); assert.equal(refus.ok, false);
  assert.deepEqual(d.joueur.main, ['jarl-au-marteau-de-guerre']);
  d.joueur.creatures = [ent('a', 0)];
  const choix = rpgCartesRenfortChoisi(d, 'joueur'); assert.equal(choix[0].admissible, true);
  assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', choix[0].index).ok);
  const jarl = d.joueur.creatures.find(e => e.carteId === 'jarl-au-marteau-de-guerre');
  assert.equal(jarl.largeurCases, 2);
  const cases = rpgEmplacementsChamp(d.joueur, 8, 'joueur');
  assert.equal(cases[jarl.emplacement + 1], jarl);
});
test('Ascension remplace les sacrifices seulement si trois cases contiguës sont libérées', () => {
  const d = partie(); d.joueur.reserveAscension = ['samourai-du-dragon-rouge'];
  d.phase = 'principale'; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true; d.joueur.manaChoixEnAttente = false;
  const ronin = ent('ronin', 0, 1, 'ronin-du-soleil-rouge');
  const onna = ent('onna', 2, 1, 'onna-musha-des-cendres');
  d.joueur.creatures = [ronin, ent('obstacle', 1), onna, ent('obstacle2', 3)];
  const avant = JSON.stringify(d);
  let r = rpgJouerCreature(d, 'joueur', 'samourai-du-dragon-rouge', null, { sacrificeIds: ['ronin', 'onna'] });
  assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant);
  d.joueur.creatures = [ronin, onna];
  r = rpgJouerCreature(d, 'joueur', 'samourai-du-dragon-rouge', null, { sacrificeIds: ['ronin', 'onna'] });
  assert.equal(r.ok, true, r.raison); assert.equal(r.entite.largeurCases, 3);
  const cases = rpgEmplacementsChamp(d.joueur, 8, 'joueur');
  assert.equal(cases.filter(e => e === r.entite).length, 3);
});
