import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgJouerCreature, rpgJouerArme, rpgPeutBloquerAttaquant } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaJouerArme } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu, rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgCheminLibre } from '../src/games/rpgMouvement.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';

function table(mode, creatureId = 'chien-du-guet') {
  const deck = Array(30).fill('chien-du-guet');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp: mode === 'pvp', rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  d.numeroTour = 10;
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote].mana, { sable: 30, braise: 30, eau: 30, neige: 30, tenebres: 30 });
  d.joueur.main = [creatureId];
  const pose = mode === 'moba' ? rpgMobaJouerCreature(d, 'joueur', creatureId, 'left', 0) : rpgJouerCreature(d, 'joueur', creatureId);
  assert.ok(pose.ok, JSON.stringify(pose));
  return { d, porteur: pose.entite };
}
function equiper(d, mode, id, cibleId) {
  d.joueur.main = [id];
  if (mode === 'pvp') return rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId: id, cibleId });
  if (mode === 'moba') return rpgMobaJouerArme(d, 'joueur', id, cibleId);
  return rpgJouerArme(d, 'joueur', id, cibleId);
}

test('les textes et icônes annoncent Envol, sans masquer le bonus propre à la Conquête', () => {
  const carte = cardById('sandales-de-tislit');
  assert.equal(carte.donne.envol, true);
  assert.match(carte.text, /\+0\/\+1 et Envol/);
  assert.ok(pastillesPourCarte(carte).some(p => p.cle === 'envol'));
  assert.match(rpgMobaCartePourApercu(carte).text, /\+1\/\+1 et Envol/);
  assert.ok(rpgMobaNotesCarte(carte).some(note => note.includes('Envol')));
});

for (const mode of ['duel', 'moba', 'pvp']) test(`${mode} : Envol est accordé au porteur et retiré au remplacement`, () => {
  const { d, porteur } = table(mode);
  const avantAtk = porteur.atk, avantDef = porteur.pvMax;
  assert.equal(porteur.envol, false);
  assert.ok(equiper(d, mode, 'sandales-de-tislit', porteur.id).ok);
  assert.equal(porteur.envol, true);
  assert.equal(porteur.atk, avantAtk + (mode === 'moba' ? 1 : 0));
  assert.equal(porteur.pvMax, avantDef + 1);
  assert.equal(rpgPeutBloquerAttaquant({ carteId: 'chien-du-guet', mobaLane: porteur.mobaLane }, porteur), false);
  if (mode === 'pvp') assert.equal(rpgPvpVue(d, 'sorcier').sorcier.creatures[0].envol, true);
  // Une créature au sol ne peut normalement cibler le porteur ailé.
  const adversaire = { ...porteur, id: 'adversaire-test', carteId: 'chien-du-guet', envol: false, distance: false, coupRapide: false, infiltration: false };
  d.sorcier.creatures.push(adversaire);
  const cibles = mode === 'moba' ? rpgMobaCiblesIndividuelles(d, 'sorcier', adversaire.id, 'left') : rpgCiblesIndividuellesClassique(d, 'sorcier', adversaire.id);
  assert.ok(!cibles.cibles.includes(porteur.id));
  d.sorcier.creatures.pop();
  if (mode === 'moba') d.moba.armesJouees.joueur = false;
  assert.ok(equiper(d, mode, 'cuirasse-de-sel', porteur.id).ok);
  assert.equal(porteur.envol, false);
  assert.equal(rpgPeutBloquerAttaquant({ carteId: 'chien-du-guet', mobaLane: porteur.mobaLane }, porteur), true);
});

for (const mode of ['duel', 'moba', 'pvp']) test(`${mode} : le remplacement ne retire pas l'Envol imprimé`, () => {
  const { d, porteur } = table(mode, 'valkyrie-au-corbeau');
  assert.equal(porteur.envol, true);
  assert.ok(equiper(d, mode, 'sandales-de-tislit', porteur.id).ok);
  if (mode === 'moba') d.moba.armesJouees.joueur = false;
  assert.ok(equiper(d, mode, 'cuirasse-de-sel', porteur.id).ok);
  assert.equal(porteur.envol, true);
});

test('Envol accordé par les Sandales ne rétablit aucun déplacement', () => {
  const { d, porteur } = table('duel');
  const depart = { rangee: 2, colonne: 2 }, arrivee = { rangee: 0, colonne: 2 };
  d.sorcier.creatures.push({ id: 'obstacle', carteId: 'chien-du-guet', emplacement: 2 });
  assert.equal(rpgCheminLibre(d, depart, arrivee, porteur), false);
  assert.ok(equiper(d, 'duel', 'sandales-de-tislit', porteur.id).ok);
  assert.equal(rpgCheminLibre(d, depart, arrivee, porteur), false);
  d.sorcier.creatures = [];
  assert.ok(equiper(d, 'duel', 'cuirasse-de-sel', porteur.id).ok);
  d.sorcier.creatures.push({ id: 'obstacle', carteId: 'chien-du-guet', emplacement: 2 });
  assert.equal(rpgCheminLibre(d, depart, arrivee, porteur), false);
});
