import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgJouerCreature, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { preparerEtapeTutoriel } from '../src/games/rpgTutorial.js';
import { modes, camps, partie, ancien, verifierImmobile } from './helpers/rpg-sans-deplacement.js';

for (const mode of modes) for (const cote of camps) for (const rapidite of [false, true]) for (const malInvocation of [false, true]) {
  test(`${mode} ${cote} : Rapidité=${rapidite}, mal=${malInvocation} ne permettent aucun pas`, () => {
    const d = partie(mode), e = ancien(d, cote, { rapidite, malInvocation });
    verifierImmobile(d, cote, e);
  });
}
for (const cote of camps) test(`${cote} : une invocation reste fixe après un cycle de tours`, () => {
  const d = partie(); d.tour = cote; d[cote].main = ['chien-du-guet'];
  const r = rpgJouerCreature(d, cote, 'chien-du-guet', null, { emplacement: 0 });
  assert.ok(r.ok, r.raison);
  const position = r.entite.emplacement;
  verifierImmobile(d, cote, r.entite);
  rpgFinDeTour(d); assert.notEqual(d.tour, cote);
  rpgFinDeTour(d); assert.equal(d.tour, cote);
  assert.equal(r.entite.emplacement, position);
  verifierImmobile(d, cote, r.entite);
});

test('une ancienne étape de tutoriel ne peut plus déplacer de créature', () => {
  const d = partie(), e = ancien(d, 'joueur');
  const avant = structuredClone(d);
  assert.deepEqual(preparerEtapeTutoriel(d, { prepare: { percer: [e.carteId] } }), []);
  assert.deepEqual(d, avant);
});
