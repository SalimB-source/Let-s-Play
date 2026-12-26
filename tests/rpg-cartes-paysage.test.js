import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgEmplacementsChamp, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { deplacementsLegaux, rpgDeplacerCreature } from '../src/games/rpgMouvement.js';
import { casesOccupees } from '../src/games/rpgChamp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgDemarrerManaEssai, rpgMulligan } from '../src/games/rpgDuel.js';

function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['neige'], sorcierCouleurs: ['neige'], modeMana: 'essai', lignes: true, rng: () => .9 });
  d.numeroTour = 10; d.premierTour = false; d.tour = 'joueur'; d.joueur.or = d.sorcier.or = 100;
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 50]));
  return d;
}
const ent = (id, emplacement, largeurCases = 1, carteId = 'chien-du-guet') => ({ id, carteId, name: id, emplacement, largeurCases, ready: true, malInvocation: false, atk: 2, def: 10, pv: 10, pvMax: 10, armes: [] });
function poser(d, id, emplacement, cote = 'joueur') {
  d.tour = cote;
  d[cote].invocationNormaleJouee = false;
  d[cote].main = [id, ...Array(5).fill('chien-du-guet')];
  return rpgJouerCreature(d, cote, id, null, { emplacement });
}
for (const cote of ['joueur', 'sorcier']) for (const [carteId, cout, emplacement] of [
  ['jarl-au-marteau-de-guerre', 5, 1],
  ['tojiro-le-pourfendeur', 6, 3],
  ['maitre-des-hieroglyphes', 6, 7],
  ['orochi', 8, 3],
]) test(`${cote}, coût ${cout} : ${carteId} occupe une seule case, même au bord`, () => {
  const d = partie(); const r = poser(d, carteId, emplacement, cote);
  assert.equal(r.ok, true, r.raison); assert.equal(r.entite.largeurCases, 1);
  const cases = rpgEmplacementsChamp(d[cote], 8, cote);
  assert.equal(cases[emplacement], r.entite);
  assert.equal(cases.filter(e => e === r.entite).length, 1);
  assert.equal([...casesOccupees(d).values()].filter(p => p.entite === r.entite).length, 1);
  assert.equal(d[cote].creatures.length, 1);
});

test('une case isolée suffit pour une invocation chère', () => {
  const d = partie(); d.joueur.creatures = [ent('a', 0), ent('b', 2), ent('c', 3)];
  d.joueur.main = ['jarl-au-marteau-de-guerre'];
  const r = rpgJouerCreature(d, 'joueur', 'jarl-au-marteau-de-guerre');
  assert.equal(r.ok, true, r.raison); assert.equal(r.entite.emplacement, 1);
});

test('la case voisine d’une créature chère reste disponible', () => {
  const d = partie(); assert.equal(poser(d, 'jarl-au-marteau-de-guerre', 1).ok, true);
  const r = poser(d, 'chien-du-guet', 2);
  assert.equal(r.ok, true, r.raison);
  assert.equal(d.joueur.creatures.length, 2);
});

test('une case réellement occupée reste refusée sans paiement', () => {
  const d = partie(); assert.equal(poser(d, 'jarl-au-marteau-de-guerre', 1).ok, true);
  d.joueur.invocationNormaleJouee = false; d.joueur.main = ['orochi'];
  const avant = JSON.stringify(d);
  const r = rpgJouerCreature(d, 'joueur', 'orochi', null, { emplacement: 1 });
  assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant);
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

test('un renfort cher entre dans une case isolée', () => {
  const d = partie(); d.joueur.main = ['jarl-au-marteau-de-guerre'];
  d.renfortChoixEnAttente = { cote: 'joueur', sourceCarteId: 'ralliement-des-neiges' };
  d.joueur.creatures = [ent('a', 0), ent('b', 2), ent('c', 3)];
  const choix = rpgCartesRenfortChoisi(d, 'joueur'); assert.equal(choix[0].admissible, true);
  assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', choix[0].index).ok);
  const jarl = d.joueur.creatures.find(e => e.carteId === 'jarl-au-marteau-de-guerre');
  assert.equal(jarl.largeurCases, 1); assert.equal(jarl.emplacement, 1);
  assert.equal(rpgEmplacementsChamp(d.joueur, 8, 'joueur').filter(e => e === jarl).length, 1);
});

test('Ascension n’exige plus trois cases contiguës et conserve ses sacrifices', () => {
  const d = partie(); d.joueur.reserveAscension = ['samourai-du-dragon-rouge'];
  d.phase = 'principale'; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true; d.joueur.manaChoixEnAttente = false;
  const ronin = ent('ronin', 0, 1, 'ronin-du-soleil-rouge');
  const onna = ent('onna', 2, 1, 'onna-musha-des-cendres');
  d.joueur.creatures = [ronin, ent('obstacle', 1), onna, ent('obstacle2', 3)];
  const r = rpgJouerCreature(d, 'joueur', 'samourai-du-dragon-rouge', null, { sacrificeIds: ['ronin', 'onna'] });
  assert.equal(r.ok, true, r.raison); assert.equal(r.entite.largeurCases, 1);
  assert.equal(rpgEmplacementsChamp(d.joueur, 8, 'joueur').filter(e => e === r.entite).length, 1);
  assert.equal(d.joueur.creatures.some(e => ['ronin', 'onna'].includes(e.id)), false);
  assert.equal(d.joueur.creatures.filter(e => ['obstacle', 'obstacle2'].includes(e.id)).length, 2);
});

for (const cote of ['joueur', 'sorcier']) test(`une ancienne largeur 3 ne permet aucun mouvement (${cote})`, () => {
  const d = partie(); d.tour = cote;
  const creature = ent('ancien', 1, 3, 'orochi');
  d[cote].creatures = [creature, ent('obstacle', 3)];
  assert.deepEqual(deplacementsLegaux(d, cote, creature.id), []);
  assert.equal(rpgDeplacerCreature(d, cote, creature.id, { camp: cote, index: 2 }).ok, false);
  const occupees = casesOccupees(d);
  assert.equal(occupees.get(`${cote}:1`).entite, creature);
  assert.equal(occupees.has(`${cote}:2`), false);
  assert.equal(occupees.get(`${cote}:3`).entite.id, 'obstacle');
});
