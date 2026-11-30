import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgAttaquerSorcier, rpgResoudreEchangeIndividuelClassique } from '../src/games/rpgDuel.js';
import { rpgCasesPose } from '../src/games/rpgRecul.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';

function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI, joueurCouleurs: ['neige'], sorcierCouleurs: ['neige'], rng: () => .9, lignes: true });
  for (const cote of ['joueur', 'sorcier']) d[cote].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40]));
  d.tour = 'joueur'; d.phase = 'principale'; d.premierTour = false; d.numeroTour = 10;
  return d;
}
function attaquant() {
  return { id: 'attaquant', carteId: 'chien-du-guet', name: 'Chien', emplacement: 4, campPose: 'sorcier', avancee: true, ready: true, malInvocation: false, atk: 2, def: 5, pv: 5, pvMax: 5, armes: [] };
}
test('une frappe directe ne repousse pas une créature d’une ancienne sauvegarde', () => {
  const d = partie(); const a = attaquant(); d.joueur.creatures = [a];
  assert.equal(rpgAttaquerSorcier(d, 'joueur', a.id).ok, true);
  assert.equal(a.emplacement, 4); assert.equal(a.campPose, 'sorcier');
});
test('la résolution individuelle ne repousse pas une créature après une frappe directe', () => {
  const d = partie(); const a = attaquant(); d.joueur.creatures = [a];
  d.phase = 'blocage'; d.fenetreReponse = true;
  d.combatDeclare = { cote: 'joueur', attaquants: [a.id], cibleIndividuelle: { cibleId: null, ciblee: false } };
  const result = rpgResoudreEchangeIndividuelClassique(d, 'joueur', a.id, null, false);
  assert.equal(result.ok, true); assert.equal(a.emplacement, 4); assert.equal(a.campPose, 'sorcier');
});
test('la pose sur une case occupée ne repousse pas l’envahisseur', () => {
  const d = partie();
  const env = { ...attaquant(), id: 'env', emplacement: 6, campPose: 'joueur' };
  d.sorcier.creatures = [env]; d.joueur.main = ['archere-viking-du-givre'];
  assert.equal(rpgCasesPose(d, 'joueur', 'fond').find(c => c.index === 6).poussable, false);
  const avant = JSON.stringify(d);
  const result = rpgJouerCreature(d, 'joueur', 'archere-viking-du-givre', null, { emplacement: 6 });
  assert.equal(result.ok, false); assert.equal(result.raison, 'emplacement');
  assert.equal(JSON.stringify(d), avant);
});
