import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('les plateaux ne référencent plus l’œil de préparation', () => {
  for (const nom of ['RpgDuelPage.jsx', 'RpgMobaBoard.jsx', 'rpg-battle.css', 'rpg-moba.css']) {
    assert.doesNotMatch(lire(nom), /RpgContrePrepare|rpg-card__contre-prepare|effet-btn--oeil|onPreparerContre/);
  }
});

test('seul l’éclair des créatures en jeu est légèrement agrandi', () => {
  for (const nom of ['rpg-battle.css', 'rpg-moba.css']) {
    const css = lire(nom);
    assert.match(css, /\.rpg-card__effet-badge:not\(\.rpg-card__effet-badge--reponse\) > \.rpg-eclair-activation\s*\{\s*width:\s*1\.15em;\s*height:\s*1\.3em;/);
  }
  assert.match(lire('rpg-eclair-activation.css'), /width:\s*1\.05em;\s*height:\s*1\.2em;/);
});
