import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { sortTransfere } from '../src/games/rpgSortsTransferes.js';
import { RPG_CARD_LESSONS } from '../src/games/rpgCardLessons.js';

const INTERDIT = /magies?\s+rapides?|sorts?\s+rapides?/iu;
const jeu = new URL('../src/games/', import.meta.url);

test('le jeu ne parle plus de magie rapide', () => {
  const fichiers = readdirSync(jeu).filter((nom) => /\.(?:jsx?|css)$/u.test(nom))
    .map((nom) => [nom, new URL(nom, jeu)]);
  fichiers.push(['cartes-tenebres.html', new URL('../public/cartes-tenebres.html', import.meta.url)]);
  for (const [nom, url] of fichiers) {
    readFileSync(url, 'utf8').split('\n').forEach((ligne, index) => {
      assert.doesNotMatch(ligne, INTERDIT, `${nom}:${index + 1}`);
    });
  }
});

test('le guide des cartes ne montre aucun sort retiré', () => {
  for (const lecon of RPG_CARD_LESSONS) {
    for (const id of lecon.cardIds) {
      assert.ok(cardById(id), `${lecon.id} : ${id}`);
      assert.equal(sortTransfere(id), false, `${lecon.id} : ${id}`);
    }
  }
});
