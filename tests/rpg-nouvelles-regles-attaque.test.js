import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { mobaNouveau } from '../src/games/rpgMoba.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { cibleDegatsActivationAccessible } from '../src/games/rpgCiblageActivation.js';

function partie() {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.9 });
  for (const cote of ['joueur', 'sorcier']) duel[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((e) => [e, 40]));
  return duel;
}
let sequence = 0;
function poser(duel, cote, id = 'ashigaru-des-braises') {
  const entite = { id: `regle-${++sequence}`, carteId: id, emplacement: 0, atk: 3, def: 3, pv: 3, pvMax: 3, ready: true, malInvocation: false };
  duel[cote].creatures.push(entite);
  return entite;
}

test('Duel : une attaque ordinaire peut choisir toute créature adverse sans Défenseur', () => {
  const d = partie();
  const attaquant = poser(d, 'joueur');
  const premiere = poser(d, 'sorcier');
  const autreVoie = poser(d, 'sorcier');
  attaquant.emplacement = 0;
  premiere.emplacement = 0;
  autreVoie.emplacement = 7;
  assert.deepEqual(rpgCiblesIndividuellesClassique(d, 'joueur', attaquant.id).cibles, [premiere.id, autreVoie.id]);
});

test('Duel : une mêlée protège une créature À distance derrière elle ; Attaque ciblée passe l’écran', () => {
  const d = partie(); d.lignes = true;
  const attaquant = poser(d, 'joueur');
  const ecran = poser(d, 'sorcier');
  const tireur = poser(d, 'sorcier');
  attaquant.emplacement = 0;
  ecran.emplacement = 0;
  tireur.emplacement = 4; tireur.distance = true;
  let cibles = rpgCiblesIndividuellesClassique(d, 'joueur', attaquant.id).cibles;
  assert.ok(cibles.includes(ecran.id));
  assert.ok(!cibles.includes(tireur.id));
  attaquant.coupRapide = true;
  cibles = rpgCiblesIndividuellesClassique(d, 'joueur', attaquant.id).cibles;
  assert.ok(cibles.includes(tireur.id));
});

test('Duel : Envol passe l’écran de mêlée et Défenseur attire même une Attaque ciblée distante', () => {
  const d = partie(); d.lignes = true;
  const attaquant = poser(d, 'joueur');
  const sansInteret = poser(d, 'sorcier');
  const garde = poser(d, 'sorcier');
  attaquant.emplacement = 0;
  sansInteret.emplacement = 0;
  garde.emplacement = 7; garde.defenseur = true; garde.distance = true;
  attaquant.coupRapide = true;
  assert.deepEqual(rpgCiblesIndividuellesClassique(d, 'joueur', attaquant.id).cibles, [garde.id]);
  attaquant.coupRapide = false; attaquant.envol = true;
  assert.deepEqual(rpgCiblesIndividuellesClassique(d, 'joueur', attaquant.id).cibles, [garde.id]);
});

test('Duel : Infiltration reste l’exception qui ignore les Défenseurs', () => {
  const d = partie();
  const attaquant = poser(d, 'joueur');
  const garde = poser(d, 'sorcier');
  const autre = poser(d, 'sorcier');
  garde.defenseur = true;
  attaquant.infiltration = true;
  assert.deepEqual(new Set(rpgCiblesIndividuellesClassique(d, 'joueur', attaquant.id).cibles), new Set([garde.id, autre.id]));
});

test('Effet de zone d’attaque : les trois cases en face sont dans le carré de mêlée', () => {
  const source = { id: 'source', emplacement: 5 };
  const duel = {};
  for (const emplacement of [4, 5, 6]) {
    assert.equal(cibleDegatsActivationAccessible(duel, 'joueur', source, 'sorcier', { id: `e${emplacement}`, emplacement }, { zoneAttaqueSource: true }), true);
  }
  assert.equal(cibleDegatsActivationAccessible(duel, 'joueur', source, 'sorcier', { id: 'loin', emplacement: 7 }, { zoneAttaqueSource: true }), false);
});

test('MOBA : une mêlée couvre une cible À distance dans sa voie, Attaque ciblée passe l’écran', () => {
  const d = {
    tour: 'joueur', moba: mobaNouveau(),
    joueur: { creatures: [{ id: 'attaquant', carteId: 'ashigaru-des-braises', mobaLane: 'left', atk: 3, pv: 4 }] },
    sorcier: { creatures: [
      { id: 'ecran', carteId: 'ashigaru-des-braises', mobaLane: 'left', atk: 3, pv: 4 },
      { id: 'tireur', carteId: 'ashigaru-des-braises', mobaLane: 'left', distance: true, atk: 3, pv: 4 },
    ] },
  };
  assert.deepEqual(rpgMobaCiblesIndividuelles(d, 'joueur', 'attaquant', 'left').cibles, ['ecran']);
  d.joueur.creatures[0].coupRapide = true;
  assert.deepEqual(rpgMobaCiblesIndividuelles(d, 'joueur', 'attaquant', 'left').cibles, ['ecran', 'tireur']);
});

test('MOBA : attaque multi-voie, priorité de Défenseur globale et exception Infiltration', () => {
  const d = {
    tour: 'joueur', moba: mobaNouveau(),
    joueur: { creatures: [{ id: 'attaquant', carteId: 'ashigaru-des-braises', mobaLane: 'left', emplacement: 0, atk: 3, pv: 4 }] },
    sorcier: { creatures: [
      { id: 'loin', carteId: 'ashigaru-des-braises', mobaLane: 'right', emplacement: 0, atk: 3, pv: 4 },
      { id: 'garde', carteId: 'ashigaru-des-braises', mobaLane: 'center', emplacement: 1, atk: 3, pv: 4, defenseur: true },
    ] },
  };
  assert.deepEqual(rpgMobaCiblesIndividuelles(d, 'joueur', 'attaquant', 'left').cibles, ['garde']);
  d.joueur.creatures[0].infiltration = true;
  assert.deepEqual(new Set(rpgMobaCiblesIndividuelles(d, 'joueur', 'attaquant', 'left').cibles), new Set(['loin', 'garde']));
});
