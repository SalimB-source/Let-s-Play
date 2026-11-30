import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgPeutAttaquer, rpgAttaquerCreature, rpgAttaquerSorcier, rpgLancerAttaque, rpgPeutBloquerAttaquant, rpgPeutActiverCapacite, rpgDemarrerManaEssai, rpgMulligan, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

const entite = (id, carteId = 'ashigaru-des-braises') => ({ id, carteId, name: id, atk: 2, def: 10, pv: 10, pvMax: 10, emplacement: 1, ready: true, malInvocation: false, armes: [] });
function classique() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .9, lignes: true });
  d.lignes = true; d.tour = 'joueur'; d.phase = 'principale'; d.fenetreReponse = false; d.premierTour = false;
  const a = entite('a'), c = entite('c'); d.joueur.creatures = [a]; d.sorcier.creatures = [c];
  return { d, a, c };
}
function moba() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.joueur.main = ['ashigaru-des-braises']; const a = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d); d.sorcier.main = ['ashigaru-des-braises']; const c = rpgMobaJouerCreature(d, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d); Object.assign(a, { ready: true, malInvocation: false });
  return { d, a, c };
}
test('Défenseur imprimé, acquis et anciennes sauvegardes ne peuvent pas attaquer', () => {
  for (const garde of [entite('imprime', 'tour-des-flots'), { ...entite('acquis'), defenseurAccorde: true }, { ...entite('ancien'), provocation: true }, { ...entite('marque'), defenseur: true }]) assert.equal(rpgPeutAttaquer(garde), false, garde.id);
  assert.equal(rpgPeutAttaquer({ ...entite('ancien-jarl', 'jarl-au-marteau-de-guerre'), defenseur: true }), true);
  assert.equal(rpgPeutAttaquer({ ...entite('nouveau-jarl', 'jarl-au-marteau-de-guerre'), defenseurAccorde: true }), false);
});
test('Duel : les diverses entrées d’attaque refusent sans engager le Défenseur', () => {
  const { d, a, c } = classique(); a.defenseurAccorde = true;
  assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, c.id).ok, false);
  assert.equal(rpgAttaquerCreature(d, 'joueur', a.id, c.id).ok, false);
  assert.equal(rpgAttaquerSorcier(d, 'joueur', a.id).ok, false);
  assert.equal(rpgLancerAttaque(d, 'joueur', [a.id]).ok, false);
  assert.equal(Boolean(a.attaquee), false);
});
test('PvP refuse une déclaration de Défenseur', () => {
  const { d, a, c } = classique(); a.defenseur = true; d.mulliganFait = { joueur: true, sorcier: true };
  const result = rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: c.id });
  assert.equal(result.ok, false); assert.equal(result.raison, 'pas-pret');
});
test('Conquête refuse une déclaration de Défenseur', () => {
  const { d, a, c } = moba(); a.defenseurAccorde = true;
  assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).raison, 'pas-pret');
});
test('un attaquant devenu Défenseur pendant la réponse ne frappe plus en Duel', () => {
  const { d, a, c } = classique();
  assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, c.id).ok, true);
  a.defenseurAccorde = true;
  const result = rpgResoudreAttaqueIndividuelleClassique(d, 'joueur');
  assert.equal(result.annule, true); assert.equal(c.pv, 10);
});
test('un attaquant devenu Défenseur pendant la réponse ne frappe plus en Conquête', () => {
  const { d, a, c } = moba();
  assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok, true);
  const pv = c.pv; a.defenseurAccorde = true;
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.equal(result.annule, true); assert.equal(c.pv, pv);
});
test('un Défenseur peut bloquer et riposter', () => {
  const { d, a, c } = classique(); c.defenseur = true;
  assert.equal(rpgPeutBloquerAttaquant(c, a), true);
  assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, c.id).ok, true);
  assert.equal(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').ok, true);
  assert.equal(a.pv, 8); assert.equal(c.pv, 8);
});
test('une capacité activée reste utilisable par un Défenseur', () => {
  const { d } = classique(); const scalde = entite('scalde', 'scalde-des-runes');
  scalde.defenseurAccorde = true; d.joueur.creatures = [scalde];
  d.joueur.mana = { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 };
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', scalde.id), true);
});
