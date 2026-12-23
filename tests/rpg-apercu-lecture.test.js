import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { cardById } from '../src/games/rpgCards.js';
import {
  effetDeLigne, effetsDetailles, estEffetPonctuel, iconePourLigne, pastillesPourCarte,
} from '../src/games/effetIcons.js';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const css = lire('../src/games/rpg-apercu-lecture.css');
const page = lire('../src/games/RpgDuelPage.jsx');

test('un effet ponctuel n’a plus d’icône et reste écrit dans la règle', () => {
  const valkyrie = cardById('valkyrie-des-neuf-nuits');
  const { pastilles, texte } = effetsDetailles(valkyrie);
  const cles = pastilles.map((pastille) => pastille.cle);
  assert.ok(!cles.includes('exil'));
  assert.ok(cles.includes('envol') && cles.includes('furie'), 'les capacités nommées gardent leur icône');
  assert.match(texte, /retirée de la partie/u);
  const ligne = 'Piochez une carte.';
  assert.ok(estEffetPonctuel(effetDeLigne(valkyrie, ligne)));
  assert.equal(iconePourLigne(valkyrie, ligne), null);
});

test('le filtre du catalogue retrouve encore les cartes à effet ponctuel', () => {
  assert.ok(pastillesPourCarte(cardById('valkyrie-des-neuf-nuits')).some((pastille) => pastille.cle === 'exil'));
});

test('l’aperçu ne compte qu’un seul élément défilant', () => {
  assert.match(page, /rpg-card-peek rpg-card-peek--lecture/);
  assert.match(page, /complement=\{notes\}/);
  assert.match(css, /--lecture \.rpg-hover-card-preview__rules \{\s*max-height: none;\s*overflow: visible;/);
  assert.match(css, /--lecture \.rpg-hover-card-preview__pastilles \{\s*flex-flow: row wrap;/);
  assert.doesNotMatch(css, /!important/);
});
