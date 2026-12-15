import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { estDefenseur } from '../src/games/rpgDefenseur.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgPeutAttaquer } from '../src/games/rpgDuel.js';

const ID = 'lestrygon-lanceur-de-rocs';
test('Lestrygon lanceur de rocs : 4/2, À distance sans Défenseur, et conserve son arrivée', () => {
  const carte = cardById(ID);
  assert.equal(Boolean(carte.defenseur), false);
  assert.equal(carte.distance, true);
  assert.deepEqual([carte.cost, carte.atk, carte.def], [4, 4, 2]);
  assert.deepEqual(carte.arrivee, { type: 'detruire-site-legendaire' });
  assert.doesNotMatch(carte.text, /Défenseur|Ne peut pas attaquer/);
  assert.equal(pastillesPourCarte(carte).filter(p => p.cle === 'defenseur').length, 0);
});
for (const cote of ['joueur', 'sorcier']) test(`${cote} : le Lestrygon reste attaquant après sa sauvegarde`, () => {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d[cote], { or: 20, main: [ID], manaChoixEnAttente: false });
  const resultat = rpgJouerCreature(d, cote, ID);
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(resultat.entite.distance, true);
  assert.deepEqual([resultat.entite.atk, resultat.entite.pvMax, resultat.entite.pv], [4, 2, 2]);
  assert.equal(estDefenseur(JSON.parse(JSON.stringify(resultat.entite))), false);
  const restauree = JSON.parse(JSON.stringify(resultat.entite));
  Object.assign(restauree, { ready: true, malInvocation: false });
  assert.equal(rpgPeutAttaquer(restauree), true);
});
