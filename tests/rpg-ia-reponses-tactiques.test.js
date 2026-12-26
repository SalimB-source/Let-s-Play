import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { choisirReponseCombatIA, choisirSourceContreIA, evaluerPositionIA } from '../src/games/rpgAI.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgSorcierMagieRapide } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';

function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', lignes: true, pvp: true, joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['eau', 'tenebres'], rng: () => .99 });
  Object.assign(d, { tour: 'joueur', phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  d.sorcier.ia = { niveau: 'normale', style: 'equilibre' };
  return d;
}
function poser(d, side, id, slot = 0, stats = {}) {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false; d[side].main.push(id);
  const r = rpgJouerCreature(d, side, id, null, { emplacement: slot });
  assert.ok(r.ok, `${id} case ${slot}: ${JSON.stringify(r)}; positions ${d[side].creatures.map(e => e.emplacement)}`); d.tour = tour;
  Object.assign(r.entite, { ready: true, malInvocation: false }, stats);
  return r.entite;
}
function attaquer(d, a, cible) {
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, cible?.id ?? null).ok);
}
function sceneOrbe() {
  const d = partie();
  const s = poser(d, 'sorcier', 'archonte-du-sablier-noir');
  const a = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 8 });
  attaquer(d, a, s);
  return { d, s, a };
}

test('l’IA conserve une réponse par présence si l’attaquant meurt déjà sans perte', () => {
  const d = partie();
  const s = poser(d, 'sorcier', 'archonte-du-sablier-noir');
  const a = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 0 });
  attaquer(d, a, s);
  const avant = JSON.stringify(d);
  assert.equal(choisirReponseCombatIA(d), null);
  assert.equal(rpgSorcierMagieRapide(d), null);
  assert.equal(JSON.stringify(d), avant);
});

test('les anciennes magies rapides retirées ne sont jamais jouées pour sauver une attaque', () => {
  const d = partie(); d.sorcier.pv = 2;
  const a = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 5, pv: 3, def: 3, pvMax: 3 });
  d.sorcier.main = ['trait-de-braise'];
  attaquer(d, a);
  assert.equal(choisirReponseCombatIA(d), null);
  assert.equal(rpgSorcierMagieRapide(d), null);
});

test('chaque PV gagné améliore la position, y compris de 7 à 8 PV', () => {
  const d = partie();
  let avant = -Infinity;
  for (let pv = 1; pv <= 20; pv++) {
    d.sorcier.pv = pv;
    const valeur = evaluerPositionIA(d, 'sorcier');
    assert.ok(valeur > avant, `PV ${pv}`);
    avant = valeur;
  }
});

test('une réflexion ne modifie ni état, ni hasard, ni identifiants du duel', () => {
  const { d } = sceneOrbe();
  let appels = 0; rpgReglerHasard(d, () => { appels++; return .99; });
  const avant = JSON.stringify(d);
  const debut = performance.now();
  const premier = choisirReponseCombatIA(d);
  for (let n = 0; n < 5; n++) assert.deepEqual(choisirReponseCombatIA(d), premier);
  assert.equal(JSON.stringify(d), avant); assert.equal(appels, 0);
  assert.ok(performance.now() - debut < 2000, 'recherche bornée sur un petit plateau');
});

test('la décision ne dépend pas des identités de la main adverse ni des pioches futures', () => {
  const { d } = sceneOrbe();
  d.joueur.main = ['chien-du-guet', 'trait-de-braise'];
  const avant = choisirReponseCombatIA(d);
  d.joueur.main = ['kraken', 'jormungandr'];
  d.joueur.deck.fill('kraken'); d.sorcier.deck.fill('jormungandr');
  assert.deepEqual(choisirReponseCombatIA(d), avant);
});

for (const ordre of [false, true]) test(`contres : préserver le Kraken universel, indépendamment de l’ordre ${ordre}`, () => {
  const d = partie();
  const k = poser(d, 'sorcier', 'kraken', 0);
  const g = poser(d, 'sorcier', 'garde-du-voile', 3);
  if (ordre) d.sorcier.creatures.reverse();
  d.annonce = { cote: 'joueur', carteId: 'chien-du-guet' }; d.fenetreReponse = true;
  assert.equal(choisirSourceContreIA(d)?.id, g.id);
  g.activationUtiliseeMatch = true;
  assert.equal(choisirSourceContreIA(d)?.id, k.id);
});

test('aucune réponse illégale après dépense ou étourdissement', () => {
  const { d, s } = sceneOrbe();
  s.etourdissementToursRestants = 1;
  assert.equal(choisirReponseCombatIA(d), null);
  s.etourdissementToursRestants = 0; s.activationUtiliseeMatch = true;
  assert.equal(choisirReponseCombatIA(d), null);
  d.sorcier.ia.niveau = 'recit';
  assert.equal(choisirReponseCombatIA(d), undefined, 'le profil accessible conserve sa politique');
});

test('la pose réelle d’une créature déclenche le contre spécialisé, pas le Kraken', () => {
  const d = partie();
  const k = poser(d, 'sorcier', 'kraken', 0);
  const g = poser(d, 'sorcier', 'garde-du-voile', 3);
  d.pvp = false; d.tour = 'joueur';
  d.joueur.main = ['chien-du-guet']; d.joueur.invocationNormaleJouee = false;
  const res = rpgJouerCreature(d, 'joueur', 'chien-du-guet');
  assert.ok(res.ok); assert.ok(res.contre);
  assert.ok(g.activationUtiliseeMatch); assert.ok(!k.activationUtiliseeMatch);
  assert.equal(d.joueur.creatures.length, 0);
});
