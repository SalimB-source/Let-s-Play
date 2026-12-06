import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgDefendre, rpgReglerHasard, rpgDeclencherBlocage, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { instantaneDefenseVisuelle, nouvellesDefensesVisuelles, defenseVisuellePourPile } from '../src/games/rpgDefenseVisuelle.js';

function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, rng: () => .99 });
  d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.joueur.or = 100;
  d.joueur.main = ['onna-musha-des-cendres'];
  const pose = rpgJouerCreature(d, 'joueur', 'onna-musha-des-cendres');
  assert.ok(pose.ok); pose.entite.malInvocation = false;
  return [d, pose.entite];
}

test('seules les réussites de Blocage et Esquive produisent les signaux', () => {
  const [d, e] = partie();
  assert.ok(rpgDefendre(d, 'joueur', e.id).ok);
  const avant = instantaneDefenseVisuelle(d);
  rpgReglerHasard(d, () => .99);
  assert.equal(rpgDeclencherBlocage(d, 'joueur', e), false);
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier').esquive, false);
  assert.deepEqual(nouvellesDefensesVisuelles(d, avant), []);
  rpgReglerHasard(d, () => 0);
  assert.equal(rpgDeclencherBlocage(d, 'joueur', e), true);
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier').esquive, true);
  const signaux = nouvellesDefensesVisuelles(d, avant);
  assert.deepEqual(signaux.map(x => x.type), ['blocage', 'esquive']);
  assert.ok(signaux.every(x => x.cible.cote === 'joueur' && x.cible.entiteId === e.id));
  assert.deepEqual(nouvellesDefensesVisuelles(d, instantaneDefenseVisuelle(d)), [], 'pas de répétition au rendu');
  d.joueur.creatures = [];
  assert.deepEqual(nouvellesDefensesVisuelles(d, avant), [], 'pas de flash sur une créature disparue');
});

test('la vue PvP inverse le camp et les piles gardent le dernier signal par type', () => {
  const [d, e] = partie();
  assert.ok(rpgDefendre(d, 'joueur', e.id).ok);
  rpgReglerHasard(d, () => 0);
  assert.equal(rpgDeclencherBlocage(d, 'joueur', e), true);
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier').esquive, true);
  const vue = rpgPvpVue(d, 'sorcier');
  const events = nouvellesDefensesVisuelles(vue, { ids: new Set() });
  assert.deepEqual(events.map(x => x.cible.cote), ['sorcier', 'sorcier']);
  assert.deepEqual(defenseVisuellePourPile({ 'joueur:1': { blocage: 1 }, 'joueur:2': { blocage: 3, esquive: 2 } }, ['joueur:1', 'joueur:2']), { blocage: 3, esquive: 2 });
});
