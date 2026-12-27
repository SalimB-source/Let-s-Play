import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { duelCardById } from '../src/games/rpgCards.js';
import { rpgAmeliorerStructure, rpgAmeliorerStructureIA, rpgEpargneStructureIA, rpgEnvoyerCreatureCimetiere, rpgFinDeTour, rpgJouerCreature, rpgNouveauDuel, rpgPeutMulligan, rpgRefusAmeliorerStructure, rpgSorcierAnnonceSuivante } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgProchainRevenuOr } from '../src/games/rpgRevenuOr.js';
import { rpgCarteAuNiveau, rpgNiveauStructure, rpgPrixAmelioration, rpgSeparerStructure, rpgStructureDuDeck } from '../src/games/rpgStructuresNiveaux.js';
import { etatInitial } from '../src/server/sablierArbitre.js';

const deck = Array(20).fill('gardienne-des-portes-de-sable');
const nouveau = (options = {}) => rpgNouveauDuel({
  joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'],
  pvp: true, modeMana: 'essai', structuresEvolutives: true, rng: () => 0.99, ...options,
});
function enJeu(d) {
  Object.assign(d, { phase: 'principale', numeroTour: 5, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) d[cote].manaChoixEnAttente = false;
  return d;
}
function tourSuivantDe(d, cote) {
  do { rpgFinDeTour(d); Object.assign(d, { phase: 'principale' }); d[d.tour].manaChoixEnAttente = false; } while (d.tour !== cote);
}

test('chaque camp commence avec la Structure de son deck, hors de ses créatures, et 1 or', () => {
  const d = nouveau({ joueurStructure: 'tribut-des-cryptes' });
  assert.equal(d.joueur.structure.carteId, 'tribut-des-cryptes', 'la Structure choisie');
  assert.equal(d.sorcier.structure.carteId, 'echoppe-des-dinars', 'sans choix, l’élément principal');
  for (const cote of ['joueur', 'sorcier']) {
    assert.equal(rpgNiveauStructure(d[cote].structure), 1);
    assert.equal(d[cote].creatures.length, 0);
  }
  assert.equal(d.joueur.or, 1, 'le niveau 1 ne rapporte rien');
  assert.equal(rpgProchainRevenuOr(d, 'joueur'), 1);
  assert.equal(d.sorcier.or, 0);
  assert.ok(rpgPeutMulligan(d, 'joueur'));
});

test('une Structure n’est jamais piochée, même si une ancienne liste en contient', () => {
  const d = nouveau({ joueurDeck: [...deck.slice(2), 'echoppe-des-dinars', 'echoppe-des-dinars'] });
  assert.ok([...d.joueur.deck, ...d.joueur.main].every((id) => !duelCardById(id).structure));
});

test('sans le drapeau (leçons), rien ne change', () => {
  const d = nouveau({ structuresEvolutives: false });
  assert.equal(d.joueur.structure, undefined);
  assert.equal(d.joueur.or, 1);
});

test('le revenu reste à 1 or et les niveaux 2 à 6 portent le revenu à 2, 3, 5, 8 puis 10 or, pour 1, 2, 3, 5 puis 8 or', () => {
  const d = enJeu(nouveau());
  for (const [niveau, prix, revenu] of [[2, 1, 2], [3, 2, 3], [4, 3, 5], [5, 5, 8], [6, 8, 10]]) {
    d.joueur.or = prix - 1;
    assert.equal(rpgRefusAmeliorerStructure(d, 'joueur'), 'or');
    d.joueur.or = prix + 6;
    assert.equal(rpgPrixAmelioration(d.joueur.structure), prix);
    assert.deepEqual(rpgAmeliorerStructure(d, 'joueur'), { ok: true, niveau, prix });
    assert.equal(d.joueur.or, 6);
    assert.equal(rpgProchainRevenuOr(d, 'joueur'), revenu);
    if (niveau < 6) assert.equal(rpgRefusAmeliorerStructure(d, 'joueur'), 'structure-amelioree');
    tourSuivantDe(d, 'joueur');
    assert.equal(d.joueur.or, 6 + revenu);
  }
  d.joueur.or = 50;
  assert.equal(rpgRefusAmeliorerStructure(d, 'joueur'), 'niveau-max');
  for (let i = 0; i < 6; i += 1) tourSuivantDe(d, 'joueur');
  assert.equal(d.joueur.or, 50 + 6 * 10, 'le revenu de base ne grandit pas avec les tours');
});

test('on n’améliore qu’à son tour', () => {
  const d = enJeu(nouveau());
  d.joueur.or = d.sorcier.or = 20;
  assert.equal(rpgAmeliorerStructure(d, 'sorcier').ok, false);
  assert.ok(rpgAmeliorerStructure(d, 'joueur').ok);
});

test('la Structure renforce les créatures de son élément', () => {
  const d = enJeu(nouveau({ joueurStructure: 'atelier-des-deniers-ardents' }));
  d.joueur.or = 9;
  d.joueur.main = ['ashigaru-des-braises'];
  assert.ok(rpgJouerCreature(d, 'joueur', 'ashigaru-des-braises').ok);
  assert.equal(d.joueur.creatures[0].atk, duelCardById('ashigaru-des-braises').atk + 1);
});

test('chaque niveau fait grandir le bonus de la Structure, tout de suite et sans cumul', () => {
  const attendus = {
    'atelier-des-deniers-ardents': ['atk', [1, 1, 2, 2, 3, 3]],
    'comptoir-des-marees': ['pvMax', [1, 1, 2, 2, 3, 3]],
    'echoppe-des-dinars': ['esquiveChanceSite', [0.08, 0.1, 0.12, 0.14, 0.16, 0.18]],
    'mine-des-deniers-givres': ['gelCombatChanceSite', [0.08, 0.1, 0.12, 0.14, 0.16, 0.18]],
    'tribut-des-cryptes': ['coupCritiqueChanceSite', [0.08, 0.1, 0.12, 0.14, 0.16, 0.18]],
  };
  const creatures = { braise: 'ashigaru-des-braises', eau: 'porteuse-de-cruches', sable: 'chien-du-guet', neige: 'loup-des-neiges', tenebres: 'scarabee-du-natron' };
  for (const carte of RPG_STRUCTURES) {
    const [champ, bonus] = attendus[carte.id];
    const d = enJeu(nouveau({ joueurStructure: carte.id }));
    const id = creatures[carte.element];
    d.joueur.or = 99;
    d.joueur.main = [id];
    assert.ok(rpgJouerCreature(d, 'joueur', id).ok, id);
    const creature = d.joueur.creatures[0];
    const base = { atk: duelCardById(id).atk, pvMax: duelCardById(id).def }[champ] ?? 0;
    for (const niveau of [1, 2, 3, 4, 5, 6]) {
      if (niveau > 1) {
        d.joueur.structureAmelioree = false;
        assert.ok(rpgAmeliorerStructure(d, 'joueur').ok);
      }
      assert.ok(Math.abs(creature[champ] - base - bonus[niveau - 1]) < 1e-9, `${carte.id} niveau ${niveau} : ${creature[champ]}`);
      assert.ok(rpgCarteAuNiveau(carte, d.joueur.structure).text.includes(carte.site.bonusParNiveau[niveau - 1]));
    }
    tourSuivantDe(d, 'joueur');
    assert.ok(Math.abs(creature[champ] - base - bonus[5]) < 1e-9, 'un tour complet ne cumule rien');
  }
});

test('la Structure ne peut être ni attaquée, ni envoyée au cimetière', () => {
  const d = enJeu(nouveau());
  const attaquant = { id: 'a', carteId: 'fennec-des-decombres', name: 'Fennec', atk: 2, pv: 3, ready: true, emplacement: 2 };
  d.joueur.creatures.push(attaquant);
  assert.deepEqual(rpgCiblesIndividuellesClassique(d, 'joueur', 'a'), { cibles: [], directe: true });
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', d.joueur.structure.id).ok, false);
});

test('en ligne : l’arbitre lit la Structure de chaque deck et arbitre l’amélioration', () => {
  assert.deepEqual(rpgSeparerStructure([...deck, 'tribut-des-cryptes']), { cardIds: deck, structure: 'tribut-des-cryptes' });
  assert.deepEqual(rpgSeparerStructure(deck), { cardIds: deck, structure: null });
  const d = enJeu(etatInitial([...deck, 'tribut-des-cryptes'], deck, 7));
  assert.equal(d.joueur.structure.carteId, 'tribut-des-cryptes');
  assert.equal(d.sorcier.structure.carteId, 'echoppe-des-dinars');
  assert.equal(d.joueur.deck.length + d.joueur.main.length, 20);
  d.joueur.or = 3;
  assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'ameliorer-structure' }).ok);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'ameliorer-structure' }).ok, false);
  // La Structure et son niveau sont publics.
  assert.equal(rpgNiveauStructure(rpgPvpVue(d, 'sorcier').sorcier.structure), 2);
});

test('l’IA améliore, sauf menacée', () => {
  const d = enJeu(nouveau());
  d.tour = 'sorcier';
  d.sorcier.or = 3;
  d.joueur.creatures.push({ id: 'a', carteId: 'fennec-des-decombres', name: 'Fennec', atk: 30, pv: 5 });
  assert.equal(rpgAmeliorerStructureIA(d).raison, 'defense');
  d.joueur.creatures.pop();
  assert.ok(rpgAmeliorerStructureIA(d).ok);
});

test('l’aide de chaque Structure annonce les vrais prix et le vrai revenu', () => {
  for (const carte of RPG_STRUCTURES) {
    assert.match(carte.detailsRegles, /coûtent 1, 2, 3, 5 puis 8 or\. Vous recevez alors 2, 3, 5, 8 puis 10 or/);
  }
});

test('dès le NIV.3, l’IA pose une première créature avant d’investir', () => {
  const d = enJeu(nouveau());
  d.tour = 'sorcier';
  Object.assign(d.sorcier, { or: 3, main: ['chien-du-guet'] });
  d.sorcier.structure.niveauStructure = 3;
  assert.equal(rpgAmeliorerStructureIA(d).raison, 'creature');
  d.sorcier.main = [];
  assert.ok(rpgAmeliorerStructureIA(d).ok, 'rien à acheter : elle investit');
});

test('la Structure par défaut suit l’élément dominant, et la carte annonce l’or de son niveau', () => {
  assert.ok(duelCardById(rpgStructureDuDeck([])).structure);
  for (const carte of RPG_STRUCTURES) {
    assert.equal(rpgStructureDuDeck([carte.id, carte.id]), carte.id);
    assert.equal(rpgStructureDuDeck(deck, carte.id), carte.id);
    assert.equal(rpgCarteAuNiveau(carte, { carteId: carte.id }), carte);
    assert.doesNotMatch(carte.text, /\bor\b/);
    assert.match(rpgCarteAuNiveau(carte, { carteId: carte.id, niveauStructure: 4 }).text, /gagnez 5 or\. Vos créatures/);
  }
});

test('l’IA épargne quand le niveau suivant est payable au prochain tour, sauf si elle est dominée', () => {
  const d = enJeu(nouveau());
  d.tour = 'sorcier';
  d.sorcier.structure.niveauStructure = 2;
  for (const [or, attendu] of [[0, true], [1, true], [2, false]]) {
    d.sorcier.or = or;
    assert.equal(rpgEpargneStructureIA(d), attendu, `${or} or`);
  }
  d.sorcier.or = 1;
  assert.equal(rpgSorcierAnnonceSuivante(d), null);
  assert.equal(d.sorcier.or, 1);
  d.joueur.creatures.push({ id: 'a', carteId: 'fennec-des-decombres', name: 'Fennec', atk: 2, pv: 2 });
  assert.equal(rpgEpargneStructureIA(d), false);
});
