import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgPeutActiverCapacite, rpgEffetsReponseDisponibles, rpgActiverEffetReponse, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';

function partie(mode, cote = 'joueur') {
  const deck = Array(30).fill('chien-du-guet');
  const options = { joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: mode === 'pvp', lignes: mode !== 'moba', rng: () => .99 };
  const d = mode === 'moba' ? rpgMobaNouveauDuel(options) : rpgNouveauDuel(options);
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: cote, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 }, manaChoixEnAttente: false, main: [] });
  return d;
}
function poser(d, cote, id) {
  d[cote].main = [id];
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}
function passer(d) {
  d.joueur.main = []; d.sorcier.main = [];
  const avant = d.tour;
  rpgFinDeTour(d);
  assert.notEqual(d.tour, avant);
}

test('une créature arrivée pendant le tour adverse devient disponible au début du tour de son camp', () => {
  const d = partie('classique', 'joueur');
  const source = poser(d, 'joueur', 'scalde-des-runes');
  d.tour = 'sorcier';
  passer(d);
  assert.equal(d.tour, 'joueur');
  assert.equal(source.malInvocation, false);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), true);
});

test('une réponse est disponible dès l’arrivée sans préparation', () => {
  const d = partie('classique');
  const garde = poser(d, 'joueur', 'garde-du-voile');
  d.tour = 'sorcier'; d.sorcier.main = ['chien-du-guet'];
  d.annonce = { cote: 'sorcier', carteId: 'chien-du-guet', cibleId: null }; d.fenetreReponse = true;
  assert.equal(garde.malInvocation, true);
  assert.deepEqual(rpgEffetsReponseDisponibles(d, 'joueur').map(e => e.id), [garde.id]);
  assert.equal(rpgActiverEffetReponse(d, 'joueur', garde.id).ok, true);
});

test('une ancienne sauvegarde sans marqueur reste activable', () => {
  const d = partie('classique'); const source = poser(d, 'joueur', 'scalde-des-runes');
  delete source.malInvocation;
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', source.id), true);
});
