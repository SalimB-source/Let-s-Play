import test from 'node:test';
import assert from 'node:assert/strict';
import { performance } from 'node:perf_hooks';
import { choisirReponseCombatIA, choisirSourceContreIA, evaluerPositionIA } from '../src/games/rpgAI.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgSorcierMagieRapide, rpgEffetsReponseDisponibles } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';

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

test('l’IA élimine un attaquant dangereux avant le combat', () => {
  const { d, a } = sceneOrbe();
  const coup = choisirReponseCombatIA(d);
  assert.equal(coup.type, 'reponse'); assert.equal(coup.cibleId, a.id);
  rpgReglerHasard(d, () => .99);
  assert.ok(rpgSorcierMagieRapide(d)?.ok);
  assert.ok(!d.joueur.creatures.some(e => e.id === a.id));
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').annule);
});

test('un tir absorbé par la parade ne vaut pas une élimination ailleurs', () => {
  const d = partie();
  const s = poser(d, 'sorcier', 'archonte-du-sablier-noir');
  const a = poser(d, 'joueur', 'chien-du-guet', 0, { atk: 1, pv: 1, bouclier: true });
  const menace = poser(d, 'joueur', 'chien-du-guet', 3, { atk: 6, pv: 3, pvMax: 3 });
  attaquer(d, a, s);
  assert.equal(choisirReponseCombatIA(d)?.cibleId, menace.id);
});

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

function interception({ vieVeilleur = 3, vieAllie = 1, attaque = 3 } = {}) {
  const d = partie();
  const v = poser(d, 'sorcier', 'veilleur-du-dernier-crepuscule', 3, { pv: vieVeilleur, def: vieVeilleur, pvMax: vieVeilleur });
  const cible = poser(d, 'sorcier', 'chien-du-guet', 0, { pv: vieAllie, def: vieAllie, pvMax: vieAllie });
  const a = poser(d, 'joueur', 'ashigaru-des-braises', 0, { atk: attaque, pv: 20, def: 20, pvMax: 20 });
  attaquer(d, a, cible);
  return { d, v, a, cible };
}

test('le Veilleur intercepte pour sauver un allié et survit grâce au bonus', () => {
  const { d, v, cible } = interception();
  assert.equal(choisirReponseCombatIA(d)?.entiteId, v.id);
  assert.ok(rpgSorcierMagieRapide(d)?.redirection);
  rpgReglerHasard(d, () => .99);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').ok);
  assert.equal(cible.pv, 1); assert.equal(v.pv, 2);
});

test('le Veilleur ne se sacrifie pas quand la cible supporte déjà le tir', () => {
  const { d } = interception({ vieVeilleur: 1, vieAllie: 10, attaque: 6 });
  assert.equal(choisirReponseCombatIA(d), null);
});

test('plusieurs réponses : détruire la menace plutôt que sacrifier le premier intercepteur', () => {
  const d = partie();
  const v = poser(d, 'sorcier', 'veilleur-du-dernier-crepuscule', 3, { pv: 1, def: 1, pvMax: 1 });
  const s = poser(d, 'sorcier', 'archonte-du-sablier-noir', 4);
  const cible = poser(d, 'sorcier', 'chien-du-guet', 0);
  const a = poser(d, 'joueur', 'ashigaru-des-braises', 0, { atk: 8, pv: 3, def: 3, pvMax: 3 });
  attaquer(d, a, cible);
  assert.equal(rpgEffetsReponseDisponibles(d, 'sorcier')[0].id, v.id);
  assert.deepEqual(choisirReponseCombatIA(d), { type: 'reponse', entiteId: s.id, cibleId: a.id });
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

test('un grand plateau reste borné et le choix appartient aux réponses légales', () => {
  const d = partie();
  const s = poser(d, 'sorcier', 'archonte-du-sablier-noir', 0);
  poser(d, 'sorcier', 'archonte-du-sablier-noir', 1);
  poser(d, 'sorcier', 'archonte-du-sablier-noir', 2);
  for (let slot = 0; slot < 5; slot++) poser(d, 'joueur', slot < 4 ? 'chien-du-guet' : 'ashigaru-des-braises', slot, { atk: slot + 3 });
  attaquer(d, d.joueur.creatures[0], s);
  const debut = performance.now();
  const coup = choisirReponseCombatIA(d);
  assert.ok(performance.now() - debut < 2000);
  assert.ok(rpgEffetsReponseDisponibles(d, 'sorcier').some(e => e.id === coup.entiteId));
  assert.ok(d.joueur.creatures.some(e => e.id === coup.cibleId));
});

test('un bonus de DEF temporaire sans dommage évité ne justifie pas une réponse', () => {
  const { d, v } = interception({ attaque: 0 });
  v.atk = 0;
  assert.equal(choisirReponseCombatIA(d), null);
});
