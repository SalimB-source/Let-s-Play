import test from 'node:test';
import assert from 'node:assert/strict';
import { PREMIER_DUEL, conseilPremierDuel, estPremierDuel, preparerPremierDuel, situationPremierDuel } from '../src/games/rpgPremierDuel.js';
import { chargerDuelSauve, sauverDuel } from '../src/games/rpgDuelSauve.js';
import { rpgAmeliorerEtal, rpgAmeliorerStructure, rpgDemarrerManaEssai, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_DECKS_PRECONSTRUITS, cardById } from '../src/games/rpgCards.js';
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

const base = {
  monTour: true, peutAttaquer: false, or: 0, prochainOr: 2, creatures: 2, creaturesAdverses: 1, peutAcheter: false, peutEquiper: false,
  placesLibres: 0, creatureEnVente: true, niveauStructure: 2, prixStructure: 3, gainStructure: 1, peutStructure: false,
  coutMax: 3, coutMaxSuivant: 5, peutEtal: false, peutRenouveler: false, etalAVoir: false, pvGardien: 12, gardienIntact: true,
};
const conseil = (changements) => {
  const c = conseilPremierDuel({ ...base, ...changements });
  assert.ok(!c || c.texte.length <= 96, `trop long pour deux lignes : ${c?.texte}`);
  return c;
};

test('l’entraîneur termine une attaque commencée avant tout le reste', () => {
  const tout = { peutAttaquer: true, peutAcheter: true, peutStructure: true, niveauStructure: 1, peutEtal: true };
  assert.equal(conseil(tout).id, 'attaquer');
  assert.match(conseil({ ...tout, voieLibre: true }).texte, /voie est libre.*12 PV/);
  assert.equal(conseil({ ...tout, menuOuvert: true }).cible, 'epees');
  assert.equal(conseil({ ...tout, menuOuvert: true, cibles: { directe: true, cibles: ['a'] } }).cible, 'gardien');
  assert.match(conseil({ cibles: { directe: false, cibles: ['a'] } }).texte, /protège le gardien.*Prioritaire/);
});

test('l’entraîneur enseigne l’économie dans l’ordre où elle sert', () => {
  const structure = conseil({ peutStructure: true, niveauStructure: 1, prixStructure: 1, peutAcheter: true, creatures: 0 });
  assert.equal(structure.cible, 'structure');
  assert.match(structure.texte, /« lvl 2 » \(1 or\) : elle rapporte 1 or de plus par tour/);
  assert.equal(conseil({ peutAcheter: true, creatures: 0, peutEtal: true }).id, 'acheter');
  assert.equal(conseil({ peutAcheter: true, creatures: 2, creaturesAdverses: 3, peutEtal: true }).titre, 'Tenez la table');
  assert.match(conseil({ peutAcheter: true, peutEtal: true }).texte, /coût 5, au lieu de 3/);
  assert.equal(conseil({ peutAcheter: true, etalAVoir: true, peutRenouveler: true }).id, 'renouveler');
  assert.match(conseil({ peutAcheter: true, peutStructure: true }).texte, /« lvl 3 »/);
  assert.equal(conseil({ peutAcheter: true, peutStructure: true, niveauStructure: 3 }).id, 'acheter', 'le lvl 4 attend');
  assert.equal(conseil({ peutEquiper: true, peutRenouveler: true, placesLibres: 3 }).id, 'arme');
  assert.match(conseil({ peutRenouveler: true, placesLibres: 2 }).texte, /ne se remplit pas tout seul/);
  assert.equal(conseil({ peutRenouveler: true, placesLibres: 1 }).id, 'fin', 'une carte trop chère ne pousse pas à tout jeter');
  assert.match(conseil({ or: 2, prochainOr: 3 }).texte, /gardez 2 pièces d’or et en recevrez 3/);
});

test('l’entraîneur se tait hors du tour, sauf quand le duel attend une réponse', () => {
  assert.equal(conseil({ monTour: false }), null);
  assert.equal(conseil({ monTour: false, reponse: true }).cible, 'passer');
});

test('sur un vrai premier tour : la Structure, puis une créature, puis la suite', () => {
  const duel = preparerPremierDuel(nouveau()); rpgDemarrerManaEssai(duel);
  const lire = () => conseilPremierDuel({ ...situationPremierDuel(duel, (id) => (cardById(id).cost ?? 0) <= duel.joueur.or), monTour: true });
  assert.equal(lire().id, 'structure');
  assert.equal(rpgAmeliorerStructure(duel, 'joueur').ok, true);
  assert.equal(lire().id, 'acheter');
  assert.equal(situationPremierDuel(duel, () => true).prochainOr, 2, 'la Structure améliorée est comptée');
  assert.equal(rpgAmeliorerEtal(duel, 'joueur').ok, true);
  assert.equal(situationPremierDuel(duel, () => true).etalAVoir, true);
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
