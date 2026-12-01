import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgPeutAttaquer, rpgPeutPreparerContre, rpgPreparerContre, rpgEffetsReponseDisponibles, rpgActiverEffetReponse, rpgActiverCapacite, rpgEnvoyerCreatureCimetiere, rpgOuvrirFinDeTour, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .5 });
  d.tour = 'joueur'; d.premierTour = false; d.numeroTour = 10; d.phase = 'principale';
  return d;
}
function placer(d, carteId, cote = 'joueur') {
  const c = cardById(carteId);
  const e = { id: `${cote}-${carteId}`, carteId, name: c.name, pv: c.def, pvMax: c.def, atk: c.atk, ready: true, malInvocation: false, attaquee: false };
  d[cote].creatures.push(e); return e;
}

test('seule une créature préparée peut contrer une annonce au tour adverse', () => {
  const d = partie(), e = placer(d, 'ombre-des-hauts-fonds');
  assert.equal(rpgPeutAttaquer(e), true);
  assert.equal(rpgPeutPreparerContre(d, 'joueur', e.id), true);
  assert.equal(rpgPreparerContre(d, 'joueur', e.id).ok, true);
  assert.equal(rpgPeutAttaquer(e), false);
  assert.equal(rpgPreparerContre(d, 'joueur', e.id).ok, false);
  d.tour = 'sorcier'; d.sorcier.main = ['silence-decume'];
  d.annonce = { cote: 'sorcier', carteId: 'silence-decume' }; d.fenetreReponse = true;
  assert.deepEqual(rpgEffetsReponseDisponibles(d, 'joueur').map(x => x.id), [e.id]);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, true);
  assert.equal(e.contrePrepare, false);
  assert.ok(d.sorcier.cimetiere.includes('silence-decume'));
  assert.equal(e.activationUtiliseeMatch, true);
});

test('sans préparation, une réponse est refusée ; un contre préparé bloque un effet et non sa source', () => {
  const d = partie(), e = placer(d, 'sentinelle-du-brasier');
  d.tour = 'sorcier'; d.fenetreReponse = true;
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'vampire-des-braises', entiteId: 'adverse', type: 'activation' };
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, false);
  d.tour = 'joueur'; d.fenetreReponse = false; d.effetCreatureEnAttente = null;
  assert.equal(rpgPreparerContre(d, 'joueur', e.id).ok, true);
  d.tour = 'sorcier'; d.fenetreReponse = true;
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'vampire-des-braises', entiteId: 'adverse', type: 'arrivee' };
  const res = rpgActiverEffetReponse(d, 'joueur', e.id);
  assert.equal(res.ok, true); assert.equal(res.effetContre, true); assert.equal(d.effetCreatureEnAttente, null);
});

test('un effet activé réellement annoncé peut être contré sans retirer sa créature', () => {
  const d = partie(); d.pvp = true;
  const veilleuse = placer(d, 'sentinelle-du-brasier');
  const cible = placer(d, 'chien-du-guet');
  const source = placer(d, 'vampire-des-braises', 'sorcier');
  assert.equal(rpgPreparerContre(d, 'joueur', veilleuse.id).ok, true);
  d.tour = 'sorcier'; const pv = cible.pv;
  const annonce = rpgActiverCapacite(d, 'sorcier', source.id, cible.id, { attendreReponse: true });
  assert.equal(annonce.effetEnAttente, true, JSON.stringify(annonce));
  assert.equal(rpgActiverEffetReponse(d, 'joueur', veilleuse.id).ok, true);
  assert.equal(cible.pv, pv); assert.ok(d.sorcier.creatures.includes(source));
});

test('une arrivée adverse annoncée est annulée sans contrecarrer la créature', () => {
  const d = partie(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const e = placer(d, 'sentinelle-du-brasier');
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'preparer-contre', entiteId: e.id }).ok, true);
  d.tour = 'sorcier'; d.sorcier.main = ['dune-marchante']; d.sorcier.deck = ['chien-du-guet'];
  const pose = rpgPvpAppliquer(d, 'sorcier', { type: 'jouer-carte', carteId: 'dune-marchante' });
  assert.equal(pose.ok, true, JSON.stringify(pose));
  assert.equal(d.effetCreatureEnAttente?.type, 'arrivee');
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer-reponse', entiteId: e.id }).ok, true);
  assert.ok(d.sorcier.creatures.some(c => c.carteId === 'dune-marchante'));
  assert.equal(Boolean(d.renfortChoixEnAttente), false);
});

test('préparation inutilisée expire au retour de son tour', () => {
  const d = partie(), e = placer(d, 'ombre-des-hauts-fonds');
  assert.equal(rpgPreparerContre(d, 'joueur', e.id).ok, true);
  rpgFinDeTour(d); assert.equal(d.tour, 'sorcier'); assert.equal(e.contrePrepare, true);
  rpgFinDeTour(d); assert.equal(d.tour, 'joueur'); assert.equal(e.contrePrepare, false);
  assert.equal(rpgPeutAttaquer(e), true);
});

test('envoi volontaire : défenseur engagé, mort et adversaire protégés', () => {
  const d = partie(), e = placer(d, 'drakkar-a-tete-de-dragon');
  e.attaquee = true; d.joueur.deck = ['chien-du-guet'];
  const adverse = placer(d, 'garde-du-voile', 'sorcier');
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', adverse.id).ok, false);
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', e.id).ok, true);
  assert.equal(d.joueur.creatures.includes(e), false);
  assert.ok(d.joueur.cimetiere.includes(e.carteId));
  assert.ok(d.joueur.main.includes('chien-du-guet'), 'effet de mort déclenché');
});

test('l’IA prépare ses contres disponibles avant de passer son tour', () => {
  const d = partie(); d.tour = 'sorcier';
  const e = placer(d, 'garde-du-voile', 'sorcier');
  rpgOuvrirFinDeTour(d);
  assert.equal(e.contrePrepare, true);
  rpgFinDeTour(d);
  assert.equal(d.tour, 'joueur'); assert.equal(e.contrePrepare, true);
});

test('les intentions PvP sont validées côté arbitre', () => {
  const d = partie(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const e = placer(d, 'garde-du-voile');
  assert.equal(rpgPvpAppliquer(d, 'sorcier', { type: 'preparer-contre', entiteId: e.id }).ok, false);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'preparer-contre', entiteId: e.id }).ok, true);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'envoyer-cimetiere', entiteId: e.id }).ok, true);
});
