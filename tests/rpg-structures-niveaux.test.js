import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { duelCardById } from '../src/games/rpgCards.js';
import { rpgAmeliorerStructure, rpgAmeliorerStructureIA, rpgFinDeTour, rpgJouerCreature, rpgNouveauDuel, rpgPeutMulligan, rpgRefusAmeliorerStructure } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { rpgCarteAuNiveau, rpgNiveauStructure, rpgPrixAmelioration, rpgStructureDeDepart } from '../src/games/rpgStructuresNiveaux.js';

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
const structure = (d, cote = 'joueur') => d[cote].creatures.find((e) => rpgNiveauStructure(e));
function tourSuivantDe(d, cote) {
  do { rpgFinDeTour(d); Object.assign(d, { phase: 'principale' }); d[d.tour].manaChoixEnAttente = false; } while (d.tour !== cote);
}

test('chaque camp commence avec une Structure de niveau 1 et reçoit 2 or', () => {
  const d = nouveau();
  for (const cote of ['joueur', 'sorcier']) {
    assert.equal(d[cote].creatures.length, 1);
    assert.equal(structure(d, cote).carteId, 'echoppe-des-dinars');
    assert.equal(rpgNiveauStructure(structure(d, cote)), 1);
  }
  assert.equal(d[d.tour].or, 2);
  assert.equal(d[d.tour === 'joueur' ? 'sorcier' : 'joueur'].or, 0);
  assert.ok(rpgPeutMulligan(d, 'joueur'), 'la Structure de départ ne ferme pas l’échange de main');
});

test('sans le drapeau (leçons, anciennes parties), rien ne change', () => {
  const d = nouveau({ structuresEvolutives: false });
  assert.equal(d.joueur.creatures.length + d.sorcier.creatures.length, 0);
  assert.equal(d[d.tour].or, 1);
});

test('la Structure de départ suit l’élément dominant du deck', () => {
  for (const s of RPG_STRUCTURES) assert.equal(rpgStructureDeDepart([s.id, s.id], []), s.id);
  assert.ok(duelCardById(rpgStructureDeDepart([], null)).structure);
});

test('le revenu reste à 1 or et la Structure en rapporte autant que son niveau', () => {
  const d = enJeu(nouveau());
  const cote = d.tour;
  const cible = structure(d, cote);
  for (const [niveau, prix] of [[2, 3], [3, 5]]) {
    d[cote].or = prix - 1;
    assert.equal(rpgRefusAmeliorerStructure(d, cote, cible.id), 'or');
    d[cote].or = prix + 6;
    assert.equal(rpgPrixAmelioration(cible), prix);
    assert.deepEqual(rpgAmeliorerStructure(d, cote, cible.id), { ok: true, entiteId: cible.id, niveau, prix });
    assert.equal(d[cote].or, 6);
    if (niveau < 3) assert.equal(rpgRefusAmeliorerStructure(d, cote, cible.id), 'structure-amelioree');
    tourSuivantDe(d, cote);
    assert.equal(d[cote].or, 6 + 1 + niveau);
  }
  d[cote].or = 50;
  assert.equal(rpgRefusAmeliorerStructure(d, cote, cible.id), 'niveau-max');
  for (let i = 0; i < 6; i += 1) tourSuivantDe(d, cote);
  assert.equal(d[cote].or, 50 + 6 * 4, 'le revenu de base ne grandit plus avec les tours');
});

test('on n’améliore que sa Structure, à son tour', () => {
  const d = enJeu(nouveau());
  const adverse = d.tour === 'joueur' ? 'sorcier' : 'joueur';
  d.joueur.or = d.sorcier.or = 20;
  assert.equal(rpgAmeliorerStructure(d, adverse, structure(d, adverse).id).ok, false);
  assert.equal(rpgAmeliorerStructure(d, d.tour, structure(d, adverse).id).ok, false);
  assert.equal(rpgAmeliorerStructure(d, d.tour, 'inconnue').ok, false);
});

test('remplacer sa Structure garde le niveau, la reconstruire repart du niveau 1', () => {
  for (const [detruite, attendu] of [[false, 2], [true, 1]]) {
    const d = enJeu(nouveau());
    const cote = d.tour;
    d[cote].or = 20;
    const ancienne = structure(d, cote);
    rpgAmeliorerStructure(d, cote, ancienne.id);
    if (detruite) d[cote].creatures = d[cote].creatures.filter((e) => e !== ancienne);
    d[cote].main = ['comptoir-des-marees'];
    const pose = rpgJouerCreature(d, cote, 'comptoir-des-marees', null, detruite ? {} : { remplacerSiteId: ancienne.id });
    assert.ok(pose.ok, pose.raison);
    const nouvelle = structure(d, cote);
    assert.equal(nouvelle.carteId, 'comptoir-des-marees');
    assert.equal(rpgNiveauStructure(nouvelle), attendu);
  }
});

test('en ligne, l’amélioration est une intention arbitrée', () => {
  const d = enJeu(nouveau());
  const cote = d.tour;
  d[cote].or = 3;
  const id = structure(d, cote).id;
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'ameliorer-structure', entiteId: id }).ok);
  assert.equal(rpgNiveauStructure(structure(d, cote)), 2);
  assert.equal(rpgPvpAppliquer(d, cote, { type: 'ameliorer-structure', entiteId: id }).ok, false);
});

test('l’IA améliore, sauf menacée, et ne rachète pas une Structure intacte', () => {
  const d = enJeu(nouveau());
  d.tour = 'sorcier';
  d.sorcier.or = 3;
  const attaquant = { ...structure(d, 'joueur'), id: 'attaquant', carteId: 'gardienne-des-portes-de-sable', site: undefined, atk: 30, pv: 5 };
  d.joueur.creatures.push(attaquant);
  assert.equal(rpgAmeliorerStructureIA(d).raison, 'defense');
  d.joueur.creatures.pop();
  assert.ok(rpgAmeliorerStructureIA(d).ok);
  Object.assign(d.sorcier, { or: 9, main: ['comptoir-des-marees'] });
  assert.ok(!choisirCarteIA(d, 'sorcier')?.carteId, 'Structure intacte');
  d.sorcier.creatures = [];
  assert.equal(choisirCarteIA(d, 'sorcier')?.carteId, 'comptoir-des-marees', 'Structure détruite');
});

test('la carte agrandie annonce l’or de son niveau', () => {
  for (const carte of RPG_STRUCTURES) {
    assert.equal(rpgCarteAuNiveau(carte, { carteId: carte.id }), carte);
    assert.match(rpgCarteAuNiveau(carte, { carteId: carte.id, niveauStructure: 3 }).text, /gagnez 3 or/);
  }
});

test('la Structure adverse est une cible légale, sauf derrière un Défenseur', () => {
  const d = enJeu(nouveau());
  const poser = (cote, carteId) => {
    const carte = duelCardById(carteId);
    const entite = { id: `${cote}-${carteId}`, carteId, name: carte.name, atk: 2, pv: 3, ready: true, defenseur: Boolean(carte.defenseur), emplacement: 2 };
    d[cote].creatures.push(entite);
    return entite;
  };
  const cote = d.tour;
  const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
  const attaquant = poser(cote, 'fennec-des-decombres');
  assert.ok(rpgCiblesIndividuellesClassique(d, cote, attaquant.id).cibles.includes(structure(d, adverse).id));
  const defenseur = poser(adverse, 'gardienne-des-portes-de-sable');
  assert.deepEqual(rpgCiblesIndividuellesClassique(d, cote, attaquant.id).cibles, [defenseur.id]);
});
