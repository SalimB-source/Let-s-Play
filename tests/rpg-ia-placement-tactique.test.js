import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgChoisirPlacementIA } from '../src/games/rpgPlacementIA.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgSorcierAnnonceSuivante, rpgSorcierResoudreAnnonce, rpgEmplacementSorcierIA } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirCreatureIA } from '../src/games/rpgMobaAI.js';
import { casesLibresPour, ligneDeCase } from '../src/games/rpgLignes.js';

function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', lignes: !moba, pvp: true,
    joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['eau', 'tenebres'], rng: () => .99 });
  Object.assign(d, { tour: 'sorcier', phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true,
    mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  d.sorcier.ia = { niveau: 'normale', style: 'equilibre' };
  return d;
}
function poser(d, side, id, index = 0, stats = {}) {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false; d[side].main.push(id);
  if (d.moba) d.moba.creaturesJouees[side] = false;
  const res = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', index) : rpgJouerCreature(d, side, id, null, { emplacement: index });
  assert.ok(res.ok, `${id}: ${JSON.stringify(res)}`); d.tour = tour;
  Object.assign(res.entite, { ready: true, malInvocation: false, tourPose: 0 }, stats);
  return res.entite;
}
const placement = (d, id, options) => rpgChoisirPlacementIA(d, 'sorcier', cardById(id), options);

test('le Défenseur couvre une colonne exposée plutôt que se regrouper au centre', () => {
  const d = partie(); d.sorcier.pv = 3;
  const e = poser(d, 'joueur', 'chien-du-guet', 3, { atk: 6 });
  poser(d, 'sorcier', 'chien-du-guet', 0);
  const index = placement(d, 'garde-du-voile');
  assert.ok(index >= 2, `couvrir la menace de droite : ${index}`);
  const garde = poser(d, 'sorcier', 'garde-du-voile', index);
  assert.deepEqual(rpgCiblesIndividuellesClassique(d, 'joueur', e.id).cibles, [garde.id]);
});

test('seul un Défenseur au front protège un soutien arrière', () => {
  const d = partie();
  const soutien = poser(d, 'sorcier', 'scribe-des-feuillets', 7);
  const e = poser(d, 'joueur', 'chien-du-guet', 3, { atk: 4 });
  assert.ok(rpgCiblesIndividuellesClassique(d, 'joueur', e.id).cibles.includes(soutien.id));
  const corps = poser(d, 'sorcier', 'chien-du-guet', 3);
  assert.ok(rpgCiblesIndividuellesClassique(d, 'joueur', e.id).cibles.includes(soutien.id));
  corps.defenseurAccorde = true;
  assert.ok(!rpgCiblesIndividuellesClassique(d, 'joueur', e.id).cibles.includes(soutien.id));
});

test('un tireur fragile évite la colonne d’un ennemi qui le détruirait', () => {
  const d = partie();
  poser(d, 'joueur', 'chien-du-guet', 3, { atk: 3, pv: 20, pvMax: 20, def: 20 });
  const index = placement(d, 'scribe-des-feuillets');
  assert.ok(index < 7, `ne pas s'exposer en 7 : ${index}`);
  assert.equal(ligneDeCase(index), 'fond');
});

test('le Cyclope se place pour mettre un tireur adverse à portée de sa capacité', () => {
  const d = partie();
  poser(d, 'joueur', 'ashigaru-des-braises', 7, { atk: 0, pv: 2, pvMax: 2, def: 2 });
  const index = placement(d, 'cyclope-berger');
  assert.equal(index, 3);
});

test('les occupations adverses héritées et les matériaux exclus sont respectés', () => {
  const d = partie();
  const envahisseur = poser(d, 'joueur', 'chien-du-guet', 1, { campPose: 'sorcier' });
  const allie = poser(d, 'sorcier', 'chien-du-guet', 0);
  const avant = JSON.stringify(d);
  const index = placement(d, 'garde-du-voile');
  assert.ok(![0, 1].includes(index));
  assert.equal(JSON.stringify(d), avant);
  const liberation = placement(d, 'garde-du-voile', { sansIds: [allie.id] });
  assert.notEqual(liberation, envahisseur.emplacement);
});

test('ligne pleine : aucune case illégale ni déplacement de secours', () => {
  const d = partie();
  for (let i = 0; i < 4; i++) poser(d, 'sorcier', 'chien-du-guet', i);
  const avant = JSON.stringify(d);
  assert.equal(placement(d, 'garde-du-voile'), null);
  assert.equal(JSON.stringify(d), avant);
});

test('les sites non combattants ne sont pas traités comme des écrans', () => {
  const d = partie();
  const index = placement(d, 'le-tresor-de-lima');
  assert.ok(index >= 4);
  assert.ok(casesLibresPour(d.sorcier, cardById('le-tresor-de-lima')).includes(index));
});

test('la case qui donne accès à la cible d’arrivée est conservée de l’annonce à la pose', () => {
  const d = partie();
  const cible = poser(d, 'joueur', 'chien-du-guet', 3, { atk: 6, pv: 3, pvMax: 3, def: 3 });
  d.sorcier.main = ['maitre-du-marteau']; d.sorcier.invocationNormaleJouee = false;
  const annonce = rpgSorcierAnnonceSuivante(d, () => .5);
  assert.equal(annonce?.cibleId, cible.id);
  assert.ok(annonce.emplacement >= 2 && annonce.emplacement < 4, JSON.stringify(annonce));
  const choisi = annonce.emplacement;
  const res = rpgSorcierResoudreAnnonce(d);
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(res.entite.emplacement, choisi);
});

test('une case occupée pendant la réponse est recalculée avant paiement', () => {
  const d = partie(); d.sorcier.main = ['garde-du-voile'];
  const annonce = rpgSorcierAnnonceSuivante(d, () => .5);
  assert.ok(annonce);
  const occupee = annonce.emplacement;
  const occupant = { id: 'nouveau-corps', carteId: 'chien-du-guet', name: 'Renfort', emplacement: occupee, campPose: 'sorcier', atk: 1, pv: 2, pvMax: 2, def: 2 };
  d.sorcier.creatures.push(occupant);
  const res = rpgSorcierResoudreAnnonce(d);
  assert.ok(res.ok, JSON.stringify(res));
  assert.notEqual(res.entite.emplacement, occupee);
  assert.equal(occupant.emplacement, occupee);
});

test('la lecture ne consomme ni hasard ni état et ignore les cartes cachées', () => {
  const d = partie(); poser(d, 'joueur', 'chien-du-guet', 3, { atk: 6 });
  let jets = 0; rpgReglerHasard(d, () => { jets++; return .99; });
  const avant = JSON.stringify(d), choix = placement(d, 'garde-du-voile');
  assert.equal(JSON.stringify(d), avant); assert.equal(jets, 0);
  d.joueur.main = ['kraken', 'jormungandr']; d.joueur.deck.fill('kraken');
  assert.equal(placement(d, 'garde-du-voile'), choix);
  assert.equal(rpgEmplacementSorcierIA(d, cardById('garde-du-voile')), choix);
});

for (const side of ['joueur', 'sorcier']) test(`Conquête ${side} : comparer les deux cases pour placer un effet dans la bonne colonne`, () => {
  const d = partie(true), adv = side === 'joueur' ? 'sorcier' : 'joueur'; d.tour = side;
  const cible = poser(d, adv, 'chien-du-guet', 1, { atk: 4, pv: 3, pvMax: 3, def: 3 });
  d[side].main = ['vampire-des-braises']; d.moba.creaturesJouees[side] = false;
  const avant = JSON.stringify(d);
  const choix = rpgMobaChoisirCreatureIA(d, side);
  assert.equal(JSON.stringify(d), avant);
  assert.equal(choix?.lane, 'left'); assert.equal(choix?.slot, 1);
  const res = rpgMobaJouerCreature(d, side, choix.id, choix.lane, choix.slot, { sacrificeIds: choix.sacrificeIds });
  assert.ok(res.ok, JSON.stringify(res));
  Object.assign(res.entite, { malInvocation: false, ready: true, tourPose: 0 });
  assert.ok(rpgMobaChoixActivation(d, side, res.entite.id).some(c => c.cibleId === cible.id));
});

test('sous brouillard, le placement ne déduit pas une menace cachée', () => {
  const d = partie(); d.brouillardCombat = true;
  const e = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 8 });
  const avant = placement(d, 'garde-du-voile');
  e.emplacement = 3; e.atk = 1;
  assert.equal(placement(d, 'garde-du-voile'), avant);
});

test('la géométrie de protection fonctionne symétriquement pour les deux camps', () => {
  const d = partie();
  poser(d, 'sorcier', 'scribe-des-feuillets', 7);
  poser(d, 'joueur', 'chien-du-guet', 3, { atk: 4 });
  const avant = placement(d, 'chien-du-guet');
  [d.joueur, d.sorcier] = [d.sorcier, d.joueur];
  for (const side of ['joueur', 'sorcier']) for (const e of d[side].creatures) e.campPose = side;
  assert.equal(rpgChoisirPlacementIA(d, 'joueur', cardById('chien-du-guet')), avant);
});
