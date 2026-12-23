import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgEnvoyerCreatureCimetiere } from '../src/games/rpgDuel.js';
import { RPG_OR_SACRIFICE_SITE } from '../src/games/rpgEconomie.js';

function duel() { const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true }); d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; return d; }
function poser(d, side, id) { d.tour = side; d[side].main.push(id); d[side].invocationNormaleJouee = false; const r = rpgJouerCreature(d, side, id); assert.ok(r.ok, JSON.stringify(r)); return r.entite; }

for (const [etat, preparer] of [['arrivée ce tour', () => {}], ['prête', (c) => { c.malInvocation = false; }], ['engagée', (c) => { c.malInvocation = false; c.attaquee = true; }]])
  test(`une créature ${etat} ne peut pas être sacrifiée pour de l’or`, () => {
    const d = duel();
    d.joueur.or = 30;
    const c = poser(d, 'joueur', 'chien-du-guet');
    preparer(c);
    const avant = d.joueur.or;
    assert.equal(rpgEnvoyerCreatureCimetiere(d, 'joueur', c.id).raison, 'creature-non-sacrifiable');
    assert.equal(d.joueur.or, avant);
    assert.ok(d.joueur.creatures.some((e) => e.id === c.id));
  });

test('un site n’est pas concerné par le refus d’arrivée et reste sacrifiable', () => {
  const d = duel();
  d.joueur.or = 30;
  const site = poser(d, 'joueur', 'forge-des-rois-cendres');
  const avant = d.joueur.or;
  assert.ok(rpgEnvoyerCreatureCimetiere(d, 'joueur', site.id).ok);
  assert.equal(d.joueur.or - avant, RPG_OR_SACRIFICE_SITE);
});
