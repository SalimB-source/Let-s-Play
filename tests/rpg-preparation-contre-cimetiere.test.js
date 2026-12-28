import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgPeutAttaquer, rpgPeutPreparerContre, rpgPreparerContre, rpgEffetsReponseDisponibles, rpgActiverEffetReponse, rpgActiverCapacite, rpgEnvoyerCreatureCimetiere, rpgOuvrirFinDeTour, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('ombre-des-hauts-fonds', 'dune-marchante', 'drakkar-a-tete-de-dragon');

function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .5 });
  d.tour = 'joueur'; d.premierTour = false; d.numeroTour = 10; d.phase = 'principale';
  d.joueur.or = 100; d.sorcier.or = 100;
  return d;
}
function placer(d, carteId, cote = 'joueur') {
  const c = cardById(carteId);
  const e = { id: `${cote}-${carteId}`, carteId, name: c.name, pv: c.def, pvMax: c.def, atk: c.atk, ready: true, malInvocation: false, attaquee: false };
  d[cote].creatures.push(e); return e;
}

for (const etat of [{}, { attaquee: true, ready: false }, { malInvocation: true }, { contrePrepare: false }, { contrePrepare: true }]) {
  test(`contre direct sans préparation : ${JSON.stringify(etat)}`, () => {
    const d = partie(), e = placer(d, 'ombre-des-hauts-fonds');
    Object.assign(e, etat);
    d.tour = 'sorcier';
    const source = placer(d, 'vampire-des-braises', 'sorcier');
    const annonce = { cote: 'sorcier', carteId: source.carteId, entiteId: source.id, type: 'activation' };
    d.effetCreatureEnAttente = { ...annonce }; d.fenetreReponse = true;
    assert.deepEqual(rpgEffetsReponseDisponibles(d, 'joueur').map(x => x.id), [e.id]);
    assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, true);
    assert.ok(d.sorcier.creatures.includes(source), 'la source reste en jeu');
    assert.equal(d.effetCreatureEnAttente, null);
    assert.equal(e.activationUtiliseeMatch, true);
    d.effetCreatureEnAttente = { ...annonce }; d.fenetreReponse = true;
    assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, false, 'en recharge après utilisation');
  });
}

test('répond aussi à une annonce adverse pendant son propre premier tour', () => {
  const d = partie(), e = placer(d, 'sentinelle-du-brasier');
  d.premierTour = true; e.malInvocation = true;
  d.fenetreReponse = true;
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId: 'vampire-des-braises', entiteId: 'adverse', type: 'activation' };
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, true);
});

test('l’ancienne préparation ne modifie plus la partie ni les attaques', () => {
  const d = partie(), e = placer(d, 'ombre-des-hauts-fonds');
  const avant = JSON.stringify(d);
  assert.equal(rpgPeutPreparerContre(d, 'joueur', e.id), false);
  assert.equal(rpgPreparerContre(d, 'joueur', e.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
  e.contrePrepare = true; // ancienne sauvegarde
  assert.equal(rpgPeutAttaquer(e), true);
});

test('un effet activé réellement annoncé peut être contré sans retirer sa créature', () => {
  const d = partie(); d.pvp = true;
  const veilleuse = placer(d, 'sentinelle-du-brasier');
  const cible = placer(d, 'chien-du-guet');
  const source = placer(d, 'vampire-des-braises', 'sorcier');
  d.tour = 'sorcier'; const pv = cible.pv;
  const annonce = rpgActiverCapacite(d, 'sorcier', source.id, cible.id, { attendreReponse: true });
  assert.equal(annonce.effetEnAttente, true, JSON.stringify(annonce));
  assert.equal(rpgActiverEffetReponse(d, 'joueur', veilleuse.id).ok, true);
  assert.equal(cible.pv, pv); assert.ok(d.sorcier.creatures.includes(source));
});

test('une arrivée adverse annoncée est annulée sans contrecarrer la créature', () => {
  const d = partie(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const e = placer(d, 'sentinelle-du-brasier');
  Object.assign(e, { malInvocation: true, ready: false, attaquee: true });
  d.tour = 'sorcier'; d.sorcier.main = ['dune-marchante']; d.sorcier.deck = ['chien-du-guet'];
  const pose = rpgPvpAppliquer(d, 'sorcier', { type: 'jouer-carte', carteId: 'dune-marchante' });
  assert.equal(pose.ok, true, JSON.stringify(pose));
  assert.equal(d.effetCreatureEnAttente?.type, 'arrivee');
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer-reponse', entiteId: e.id }).ok, true);
  assert.ok(d.sorcier.creatures.some(c => c.carteId === 'dune-marchante'));
  assert.equal(Boolean(d.renfortChoixEnAttente), false);
});

test('envoi volontaire : refusé pour ses créatures comme pour celles de l’adversaire', () => {
  const d = partie(), e = placer(d, 'drakkar-a-tete-de-dragon');
  e.attaquee = true; d.joueur.deck = ['chien-du-guet'];
  const adverse = placer(d, 'garde-du-voile', 'sorcier');
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', adverse.id).ok, false);
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', e.id).ok, false);
  assert.equal(d.joueur.creatures.includes(e), true);
});

test('l’IA ne réserve plus ses contreurs avant de passer son tour', () => {
  const d = partie(); d.tour = 'sorcier';
  const e = placer(d, 'garde-du-voile', 'sorcier');
  rpgOuvrirFinDeTour(d);
  assert.equal(Boolean(e.contrePrepare), false);
  rpgFinDeTour(d);
  assert.equal(d.tour, 'joueur'); assert.equal(Boolean(e.contrePrepare), false);
});

test('les intentions PvP sont validées côté arbitre', () => {
  const d = partie(); d.pvp = true; d.mulliganFait = { joueur: true, sorcier: true };
  const e = placer(d, 'garde-du-voile');
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'preparer-contre', entiteId: e.id }).ok, false);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'envoyer-cimetiere', entiteId: e.id }).ok, false);
});
