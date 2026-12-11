import test from 'node:test';
import assert from 'node:assert/strict';

import { rpgAttaquerSorcier } from '../src/games/rpgDuel.js';
import { positionDe } from '../src/games/rpgChamp.js';
import { rpgAuBoutDuPlateau, rpgReculerApresFrappe, rpgPousserEnvahisseur } from '../src/games/rpgRecul.js';

import { partie, ancien } from './helpers/rpg-sans-deplacement.js';
const MELEE = 'viking-des-neiges';
function table() {
  const d = partie();
  const surCase = (cote, carteId, rangee, colonne) => ancien(d, cote, {
    carteId, emplacement: (rangee === 0 || rangee === 3 ? 4 : 0) + colonne,
    campPose: rangee <= 1 ? 'sorcier' : 'joueur', avancee: true,
  });
  return { d, surCase };
}

for (const cote of ['joueur', 'sorcier']) test(`${cote} : ni recul, ni poussée, même pour un ancien envahisseur`, () => {
  const { d, surCase } = table();
  const e = surCase(cote, MELEE, cote === 'joueur' ? 0 : 3, 2);
  assert.ok(rpgAuBoutDuPlateau(d, cote, e));
  const avant = structuredClone(d);
  assert.deepEqual(rpgReculerApresFrappe(d, cote, e.id), { ok: false, raison: 'deplacements-retires', reculs: [] });
  assert.deepEqual(rpgPousserEnvahisseur(d, cote === 'joueur' ? 'sorcier' : 'joueur', e.emplacement), { ok: false, raison: 'deplacements-retires', reculs: [] });
  assert.deepEqual(d, avant);
});

for (const cote of ['joueur', 'sorcier']) test(`${cote} : une frappe réelle ne repousse plus l’attaquant`, () => {
  const { d, surCase } = table();
  const attaquant = surCase(cote, MELEE, cote === 'joueur' ? 0 : 3, 2);
  d.tour = cote;
  const autre = cote === 'joueur' ? 'sorcier' : 'joueur';
  const pv = d[autre].pv, position = positionDe(attaquant, cote);
  const res = rpgAttaquerSorcier(d, cote, attaquant.id);
  assert.ok(res.ok, res.raison);
  assert.ok(d[autre].pv < pv);
  assert.deepEqual(positionDe(attaquant, cote), position);
});
