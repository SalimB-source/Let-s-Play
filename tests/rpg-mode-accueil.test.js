import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgIndicationsModes } from '../src/games/rpgModeAccueil.js';
import { recitHistoireVide } from '../src/games/rpgStoryFlow.js';
import { marquerEtageVaincu, marquerSceneConqueteLue, progressionHistoireVide } from '../src/games/rpgStory.js';
import { RPG_CONQUETE_TOURS } from '../src/games/rpgStoryTours.js';
import { RPG_CONQUETE_RECIT_SCENES } from '../src/games/rpgConqueteRecit.js';

test('l’accueil résume les tours et la chronique intégrée, sans entrée Histoire autonome', () => {
  const vide = progressionHistoireVide();
  const indicationsVides = rpgIndicationsModes(vide);
  assert.deepEqual(Object.keys(indicationsVides), ['conquete']);
  assert.equal(indicationsVides.conquete, `0 / ${RPG_CONQUETE_TOURS.length} tours · 0 / ${RPG_CONQUETE_RECIT_SCENES.length} fragments`);

  let entamee = marquerSceneConqueteLue(vide, 'atlas-01-entree');
  entamee = { ...entamee, recit: recitHistoireVide() };
  assert.equal(rpgIndicationsModes(entamee).conquete,
    `0 / ${RPG_CONQUETE_TOURS.length} tours · 1 / ${RPG_CONQUETE_RECIT_SCENES.length} fragments`,
    'les fragments de l’ancienne campagne ne se comptent pas dans la chronique');

  for (const etage of RPG_CONQUETE_TOURS[0].etages) entamee = marquerEtageVaincu(entamee, etage.id);
  entamee = marquerSceneConqueteLue(entamee, 'atlas-01-sommet');
  assert.equal(rpgIndicationsModes(entamee).conquete,
    `1 / ${RPG_CONQUETE_TOURS.length} tours · 2 / ${RPG_CONQUETE_RECIT_SCENES.length} fragments`);
});
