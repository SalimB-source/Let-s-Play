import test from 'node:test';
import { modes, camps, partie, ancien, verifierImmobile } from './helpers/rpg-sans-deplacement.js';

for (const mode of modes) for (const cote of camps) for (const carteId of ['gardien-des-dunes', 'chien-du-guet']) {
  test(`${mode} ${cote} : Défenseur imprimé ou accordé ne quitte jamais sa case (${carteId})`, () => {
    const d = partie(mode), e = ancien(d, cote, { carteId, defenseur: true });
    verifierImmobile(d, cote, e);
  });
}
