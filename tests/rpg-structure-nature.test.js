import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { RPG_STRUCTURE_NATURE, RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { RPG_DUEL_CARDS, RPG_ELEMENTS, cardById, duelCardById, carteJouableSansTerrain } from '../src/games/rpgCards.js';
import { RPG_TOUR_SAUVAGE_TOURS, RPG_TOUR_SAUVAGE_DECKS } from '../src/games/rpgToursMondeSauvage.js';
import { rpgBonusStructure, rpgStructureDuDeck, estStructure, rpgNiveauStructure, rpgNiveauMaxStructure, rpgPrixAmelioration, rpgOrParTour, rpgCarteAuNiveau } from '../src/games/rpgStructuresNiveaux.js';
import { rpgProchainRevenuOr } from '../src/games/rpgRevenuOr.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { cadreStructure } from '../src/games/rpgCadreStructure.js';
import * as moteur from '../src/games/rpgDuel.js';
import * as moba from '../src/games/rpgMobaLocal.js';

const nature = RPG_STRUCTURE_NATURE.id;
const deck = Array(30).fill('chien-du-guet');
const stats = e => [e.atk, e.def, e.pv, e.pvMax];
function partie(options = {}) {
  const d = moteur.rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, sorcierEtageId: 'sylve-1',
    modeMana: 'essai', structuresEvolutives: true, rng: () => .99, ...options });
  Object.assign(d, { tour: 'sorcier', premierTour: false, numeroTour: 10, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { or: 200, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id = 'chien-du-guet', emplacement = 0, voie = 'left') {
  const tour = d.tour; d.tour = cote;
  d[cote].invocationNormaleJouee = false; d[cote].main.push(id);
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? moba.rpgMobaJouerCreature(d, cote, id, voie, emplacement) : moteur.rpgJouerCreature(d, cote, id, null, { emplacement });
  d.tour = tour;
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}
function finTour(d) {
  if (!d.moba) { moteur.rpgFinDeTour(d); return; }
  const cote = d.tour;
  assert.ok(moba.rpgMobaTerminerTour(d, cote).ok);
  assert.ok(moba.rpgMobaPasserFinDeTour(d, cote === 'joueur' ? 'sorcier' : 'joueur').ok);
}

test('Nature est une fiche IA lisible mais jamais une sixième Structure du joueur', () => {
  assert.equal(cardById(nature), RPG_STRUCTURE_NATURE);
  assert.equal(duelCardById(nature), RPG_STRUCTURE_NATURE);
  assert.equal(RPG_STRUCTURE_NATURE.aiOnly, true);
  assert.equal(RPG_STRUCTURES.length, 5);
  assert.equal(RPG_DUEL_CARDS.includes(RPG_STRUCTURE_NATURE), false);
  assert.equal(RPG_ELEMENTS.includes('nature'), false);
  assert.equal(carteJouableSansTerrain(RPG_STRUCTURE_NATURE), false);
  assert.equal(estStructure(nature), false, 'le sélecteur et l’arbitre n’acceptent que les Structures du joueur');
  assert.notEqual(rpgStructureDuDeck(deck, nature), nature);
  assert.ok(existsSync(new URL(`../public/cards/${nature}.jpg`, import.meta.url)));
  assert.match(cardArt(nature), /coeur-du-monde-sauvage\.jpg/);
});

for (const tour of RPG_TOUR_SAUVAGE_TOURS) for (const etage of tour.etages) {
  test(`${etage.id} : seul le gardien reçoit le Cœur Nature, au niveau 1`, () => {
    const d = partie({ sorcierEtageId: etage.id, sorcierDeck: RPG_TOUR_SAUVAGE_DECKS[etage.deck] });
    assert.equal(d.sorcier.structure.carteId, nature);
    assert.equal(rpgNiveauStructure(d.sorcier.structure), 1);
    assert.notEqual(d.joueur.structure.carteId, nature);
    assert.equal(d.sorcier.creatures.includes(d.sorcier.structure), false);
    assert.ok([...d.sorcier.main, ...d.sorcier.deck].every(id => id !== nature));
  });
}

test('hors Monde sauvage, en tutoriel sans Structures et en PvP, Nature ne peut pas être choisie', () => {
  for (const options of [
    { sorcierEtageId: null }, { sorcierEtageId: 'etage-inconnu' },
    { pvp: true }, { pvp: true, sorcierEtageId: 'marees-3' },
  ]) {
    const d = partie({ ...options, joueurStructure: nature, sorcierStructure: nature });
    assert.notEqual(d.joueur.structure.carteId, nature);
    assert.notEqual(d.sorcier.structure.carteId, nature);
  }
  assert.equal(partie({ structuresEvolutives: false }).sorcier.structure, undefined);
});

test('les neuf améliorations sont payées une par tour, revenu plafonné et aucun bonus avant le NIV.10', () => {
  const d = partie();
  const e = poser(d, 'sorcier');
  const avant = stats(e);
  for (let niveau = 2; niveau <= 10; niveau++) {
    d.sorcier.structureAmelioree = false;
    const prix = niveau <= 6 ? [0, 0, 1, 2, 3, 5, 8][niveau] : 10;
    assert.equal(rpgPrixAmelioration(d.sorcier.structure), prix);
    d.sorcier.or = prix;
    assert.deepEqual(moteur.rpgAmeliorerStructure(d, 'sorcier'), { ok: true, niveau, prix });
    assert.equal(d.sorcier.or, 0);
    assert.equal(rpgNiveauStructure(d.sorcier.structure), niveau);
    assert.equal(rpgProchainRevenuOr(d, 'sorcier'), rpgOrParTour(niveau, RPG_STRUCTURE_NATURE));
    assert.ok(rpgProchainRevenuOr(d, 'sorcier') <= 10);
    if (niveau < 10) {
      assert.deepEqual(stats(e), avant);
      assert.equal(rpgBonusStructure(d.sorcier.structure), null);
      assert.equal(moteur.rpgRefusAmeliorerStructure(d, 'sorcier'), 'structure-amelioree');
    }
  }
  assert.deepEqual(stats(e), avant.map(n => n + 2));
  assert.equal(rpgPrixAmelioration(d.sorcier.structure), null);
  assert.equal(moteur.rpgRefusAmeliorerStructure(d, 'sorcier'), 'niveau-max');
  for (const carte of RPG_STRUCTURES) assert.equal(rpgNiveauStructure({ carteId: carte.id, niveauStructure: 10 }), 6);
});

for (const conquete of [false, true]) {
  test(`${conquete ? 'voies Conquête' : 'Duel'} : faveur au NIV.10, arrivants, blessures, sauvegarde et absence de cumul`, () => {
    let d = partie();
    if (conquete) {
      const support = moba.rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck });
      d.moba = support.moba;
    }
    const e = poser(d, 'sorcier');
    const ennemi = poser(d, 'joueur');
    const avantEnnemi = stats(ennemi);
    moteur.rpgBlesserCreature(d, 'sorcier', e.id, 1);
    const avant = stats(e);
    d.sorcier.structure.niveauStructure = 9;
    assert.ok(moteur.rpgAmeliorerStructure(d, 'sorcier').ok);
    assert.deepEqual(stats(e), avant.map(n => n + 2));
    assert.equal(e.pvMax - e.pv, 1);
    assert.deepEqual(stats(ennemi), avantEnnemi);
    const n = poser(d, 'sorcier', 'chien-du-guet', conquete ? 0 : 1, 'right');
    assert.deepEqual(stats(n), [4, 4, 4, 4]);
    const actif = stats(e);
    for (let i = 0; i < 4; i++) finTour(d);
    assert.deepEqual(stats(e), actif);
    d = JSON.parse(JSON.stringify(d));
    finTour(d);
    assert.deepEqual(stats(d.sorcier.creatures[0]), actif);
    d.sorcier.creatures[0].silence = true;
    finTour(d);
    assert.deepEqual(stats(d.sorcier.creatures[0]), avant);
  });
}

test('l’IA peut acheter le niveau 10 et sa lecture est cohérente aux niveaux 1 à 10', () => {
  const d = partie();
  poser(d, 'sorcier');
  d.sorcier.structure.niveauStructure = 9;
  assert.ok(moteur.rpgAmeliorerStructureIA(d).ok);
  assert.equal(rpgNiveauStructure(d.sorcier.structure), 10);
  for (let niveauStructure = 1; niveauStructure <= 10; niveauStructure++) {
    const e = { carteId: nature, niveauStructure, pv: 5 };
    assert.equal(rpgNiveauMaxStructure(e), 10);
    assert.equal(rpgNiveauStructure(e), niveauStructure);
    assert.match(rpgCarteAuNiveau(RPG_STRUCTURE_NATURE, e).text, niveauStructure === 10 ? /Bonus continu — Vos créatures gagnent \+2\/\+2/ : /NIV.10/);
    assert.doesNotMatch(cadreStructure(RPG_STRUCTURE_NATURE, niveauStructure).cadre, /NaN|undefined/);
  }
});
