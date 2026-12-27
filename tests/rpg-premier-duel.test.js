import test from 'node:test';
import assert from 'node:assert/strict';
import { PREMIER_DUEL, conseilPremierDuel, estPremierDuel, preparerPremierDuel } from '../src/games/rpgPremierDuel.js';
import { chargerDuelSauve, sauverDuel } from '../src/games/rpgDuelSauve.js';
import { rpgDemarrerManaEssai, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_DECKS_PRECONSTRUITS } from '../src/games/rpgCards.js';
import { RPG_STORY_TOURS, deckHistoire } from '../src/games/rpgStoryTours.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { cleProgression, definirProprietaireProgression, ecrireProgression, lireProgression } from '../src/lib/progressionScope.js';

const memoire = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const etage = RPG_STORY_TOURS[0].etages[0];
const nouveau = () => rpgNouveauDuel({
  joueurDeck: RPG_DECKS_PRECONSTRUITS[0].cardIds, sorcierDeck: deckHistoire(etage.deck),
  modeMana: RPG_MODE_MANA_ESSAI, lignes: true, etal: true, structuresEvolutives: true, rng: () => 0.4,
});

test('le premier duel est le premier étage de la Conquête, jusqu’à la première victoire', () => {
  assert.equal(PREMIER_DUEL.etageId, etage.id);
  assert.equal(estPremierDuel(etage.id, { etagesVaincus: [] }), true);
  assert.equal(estPremierDuel(etage.id, null), true);
  assert.equal(estPremierDuel(etage.id, { etagesVaincus: [etage.id] }), false, 'rejoué, il retrouve sa force');
  assert.equal(estPremierDuel('listes-2', { etagesVaincus: [] }), false);
  assert.equal(estPremierDuel(undefined, { etagesVaincus: [] }), false, 'un duel libre n’est pas concerné');
});

test('l’allègement survit au premier tour et à une sauvegarde', () => {
  const normal = nouveau(); const duel = preparerPremierDuel(nouveau());
  assert.ok(duel.sorcier.pv < normal.sorcier.pv);
  assert.equal(duel.sorcier.pv, duel.sorcier.pvMax);
  rpgDemarrerManaEssai(normal); rpgDemarrerManaEssai(duel);
  assert.equal(duel.joueur.or - normal.joueur.or, PREMIER_DUEL.orBonus);
  const stockage = memoire();
  assert.equal(sauverDuel({ duel, etageId: etage.id }, stockage), true);
  assert.equal(chargerDuelSauve(stockage).duel.premierDuel, true);
});

test('la consigne suit la table : attaquer, acheter, améliorer, puis finir', () => {
  const base = { monTour: true, champVide: false, peutAcheter: true, peutAttaquer: true, peutAmeliorer: true, niveauSuivant: 2, pvGardien: 12 };
  assert.match(conseilPremierDuel(base), /puis sa cible/);
  assert.match(conseilPremierDuel({ ...base, voieLibre: true }), /voie est libre/);
  assert.match(conseilPremierDuel({ ...base, voieLibre: true, menuOuvert: true }), /épées/);
  assert.doesNotMatch(conseilPremierDuel({ ...base, peutAttaquer: false, menuOuvert: true }), /épées/);
  assert.match(conseilPremierDuel({ ...base, cibles: { directe: true, cibles: ['a'] } }), /ou le gardien/);
  assert.doesNotMatch(conseilPremierDuel({ ...base, cibles: { directe: false, cibles: ['a'] } }), /gardien/);
  assert.match(conseilPremierDuel({ ...base, peutAttaquer: false }), /étal/);
  assert.match(conseilPremierDuel({ ...base, peutAttaquer: false, champVide: true }), /12 PV/);
  assert.match(conseilPremierDuel({ ...base, peutAttaquer: false, peutAcheter: false }), /lvl 2/);
  assert.match(conseilPremierDuel({ ...base, peutAttaquer: false, peutAcheter: false, peutAmeliorer: false }), /Fin du tour/);
  assert.equal(conseilPremierDuel({ ...base, monTour: false }), null);
});

test('la partie d’un visiteur rejoint le compte qu’il crée, et lui seul', () => {
  const stockage = memoire();
  try {
    definirProprietaireProgression(null);
    ecrireProgression('letsplay_essai', 'partie-invitee', stockage);
    definirProprietaireProgression('nouveau');
    assert.equal(lireProgression('letsplay_essai', stockage), 'partie-invitee');
    assert.equal(stockage.getItem(cleProgression('letsplay_essai', 'nouveau')), 'partie-invitee');
    definirProprietaireProgression('autre');
    assert.equal(lireProgression('letsplay_essai', stockage), null);
  } finally { definirProprietaireProgression(null); }
});
