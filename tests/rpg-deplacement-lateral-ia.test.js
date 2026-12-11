import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgCaseLateraleLibre, rpgDeplacerCreatureLateralement } from '../src/games/rpgDuel.js';
import { choixDeplacementLateralIA, rpgIADeplacementLateralEnAttente, rpgIADeplacerLateralementUneCreature } from '../src/games/rpgDeplacementLateralIA.js';
import { destinationIA, rpgIAMouvementEnAttente, rpgIABougerUneCreature, rpgIABougerCreatures } from '../src/games/rpgMouvementIA.js';
import { modes, camps, partie, ancien } from './helpers/rpg-sans-deplacement.js';

for (const mode of modes) for (const cote of camps) for (const carteId of ['cavalier-amazigh-du-desert', 'loup-des-neiges', 'le-cavalier-sans-nom', 'le-cavalier-des-dunes-gelees', 'le-cavalier-du-bucher', 'archer-samourai-des-cendres']) {
  test(`${mode} ${cote} : aucun pas manuel ou IA, même pour l’ancien mobile ${carteId}`, () => {
    const d = partie(mode), e = ancien(d, cote, { carteId });
    const avant = structuredClone(d);
    for (const dir of [-1, 1]) {
      assert.equal(rpgCaseLateraleLibre(d, cote, e, dir), null);
      assert.equal(rpgDeplacerCreatureLateralement(d, cote, e.id, dir), false);
    }
    assert.equal(choixDeplacementLateralIA(d, cote, e), null);
    assert.equal(rpgIADeplacementLateralEnAttente(d, cote), false);
    assert.equal(rpgIADeplacerLateralementUneCreature(d, cote), null);
    assert.equal(destinationIA(d, cote, e), null);
    assert.equal(rpgIAMouvementEnAttente(d, cote), false);
    assert.equal(rpgIABougerUneCreature(d, cote), null);
    assert.deepEqual(rpgIABougerCreatures(d, cote), []);
    assert.deepEqual(d, avant);
  });
}
