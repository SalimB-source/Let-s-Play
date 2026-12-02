import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgEnvoyerCreatureCimetiere, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgOrSacrifice } from '../src/games/rpgEconomie.js';
import { cardById } from '../src/games/rpgCards.js';

function duel() { const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true }); d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; return d; }
function poser(d, side, id) { d.tour = side; d[side].main.push(id); d[side].invocationNormaleJouee = false; const r = rpgJouerCreature(d, side, id); assert.ok(r.ok, JSON.stringify(r)); return r.entite; }

test('une créature nouvellement arrivée ne peut pas être sacrifiée pour de l’or', () => {
  const d = duel();
  d.joueur.or = 30;
  const c = poser(d, 'joueur', 'chien-du-guet');
  assert.equal(c.malInvocation, true, 'la créature porte le mal d’invocation à son arrivée');
  const avant = d.joueur.or;
  const res = rpgEnvoyerCreatureCimetiere(d, 'joueur', c.id);
  assert.equal(res.ok, false);
  assert.equal(res.raison, 'arrivee-ce-tour');
  assert.equal(d.joueur.or, avant, 'aucun or en cas de refus');
  assert.ok(d.joueur.creatures.some((e) => e.id === c.id), 'la créature reste en jeu');
});

test('le sacrifice volontaire rapporte l’or prévu une fois le mal d’invocation levé', () => {
  const d = duel();
  d.joueur.or = 30;
  const c = poser(d, 'joueur', 'chien-du-guet');
  // Lever le mal d’invocation au début du tour du camp.
  rpgFinDeTour(d);
  rpgFinDeTour(d);
  c.malInvocation = false;
  const avant = d.joueur.or;
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', c.id).ok, true);
  assert.equal(d.joueur.or - avant, rpgOrSacrifice(cardById(c.carteId)));
});

test('un site n’est pas concerné par le refus d’arrivée et reste sacrifiable', () => {
  const d = duel();
  d.joueur.or = 30;
  const site = poser(d, 'joueur', 'forge-des-rois-cendres');
  const avant = d.joueur.or;
  assert.ok(rpgEnvoyerCreatureCimetiere(d, 'joueur', site.id).ok);
  assert.equal(d.joueur.or - avant, rpgOrSacrifice(cardById(site.carteId)));
});

test('une créature engagée (attaquee) refuse le sacrifice sur une raison distincte', () => {
  const d = duel();
  d.joueur.or = 30;
  const c = poser(d, 'joueur', 'chien-du-guet');
  c.attaquee = true;
  assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', c.id).raison, 'sacrifice-engage');
});
