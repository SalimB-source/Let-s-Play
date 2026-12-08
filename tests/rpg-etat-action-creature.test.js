import test from 'node:test';
import assert from 'node:assert/strict';
import { etatActionCreature } from '../src/games/rpgEtatActionCreature.js';
import { rpgPeutAttaquer } from '../src/games/rpgDuel.js';
const base = { carteId: 'chien-du-guet', pv: 3, ready: true };
const lire = (props = {}, options = {}) => { const e = { ...base, ...props }; return etatActionCreature(e, { peutAttaquer: rpgPeutAttaquer(e), actionLegale: true, monTour: true, ...options }); };

test('priorité aux afflictions, puis engagement et préparation, sans mutation', () => {
  assert.equal(lire({etourdissementToursRestants:1,gelToursRestants:1,attaquee:true}).id,'etourdie');
  assert.equal(lire({gelToursRestants:1,attaquee:true}).id,'gelee');
  assert.equal(lire({attaquee:true}).id,'engagee');
  assert.equal(lire({defensePreparee:true}).id,'defense');
  const e={...base,etourdissementToursRestants:1}; const avant=JSON.stringify(e);
  etatActionCreature(e); assert.equal(JSON.stringify(e),avant);
});
test('Prête exige le moteur, une cible et le tour joueur', () => {
  assert.equal(lire().id,'prete');
  assert.equal(lire({}, {actionLegale:false}),null);
  assert.equal(lire({}, {monTour:false}),null);
  assert.equal(lire({ready:false}),null);
});
test('mal d’invocation, Rapidité, premier tour et restrictions restent distincts', () => {
  assert.equal(lire({malInvocation:true}).id,'invocation');
  assert.equal(lire({malInvocation:true,rapidite:true}).id,'prete');
  assert.equal(lire({malInvocation:true,rapiditeAccordee:true}).id,'prete');
  assert.equal(lire({rapidite:true,interditePremierTour:true}).id,'premier-tour');
  assert.equal(lire({empecheAttaqueToursRestants:1}).id,'attaque-bloquee');
  assert.equal(lire({mur:true}).id,'sans-attaque');
});
test('pas d’état inventé pour site, mort ou état inconnu', () => {
  assert.equal(lire({site:true}),null);
  assert.equal(lire({pv:0}),null);
  assert.equal(etatActionCreature(null),null);
});
