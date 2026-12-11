import test from 'node:test';
import { modes, camps, partie, ancien, verifierImmobile } from './helpers/rpg-sans-deplacement.js';

for (const mode of modes) for (const cote of camps) for (const envol of [false, true]) for (const occupe of [false, true]) {
  test(`${mode} ${cote} : pas de déplacement, Envol=${envol}, obstacle=${occupe}`, () => {
    const d = partie(mode), e = ancien(d, cote, { envol });
    if (occupe) d[cote].creatures.push({ ...e, id: 'obstacle', emplacement: 1 });
    verifierImmobile(d, cote, e);
  });
}
