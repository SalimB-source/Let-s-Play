import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (fichier) => readFileSync(new URL(`../src/games/${fichier}`, import.meta.url), 'utf8');
const bloc = (css, selecteur) => {
  const echappe = selecteur.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regles = [...css.matchAll(new RegExp(`^${echappe} \\{[^}]*\\}`, 'gm'))].map((match) => match[0]);
  assert.ok(regles.length, `règle absente : ${selecteur}`);
  return regles.join('\n');
};

test('des arrondis légers sont partagés entre duel, tactile et Conquête autonome', () => {
  for (const [fichier, selecteur] of [
    ['rpg-battle.css', '.rpg-battle'],
    ['rpg-mobile.css', '.rpg-battle--touch .card-table'],
    ['rpg-moba.css', '.moba'],
  ]) {
    const regle = bloc(lire(fichier), selecteur);
    assert.match(regle, /--rpg-card-radius:\s*6px/);
    assert.match(regle, /--rpg-card-radius-sm:\s*4px/);
  }
  const battle = lire('rpg-battle.css');
  for (const selecteur of ['.rpg-card', '.rpg-hand__card', '.rpg-terrain', '.rpg-hover-card-preview__face', '.rpg-mulligan__card', '.rpg-card-catalogue__art', '.rpg-card-pile__card']) {
    assert.match(bloc(battle, selecteur), /border-radius:\s*var\(--rpg-card-radius(?:-sm)?,\s*[46]px\)/, selecteur);
  }
  assert.match(bloc(battle, '.rpg-card--img > :is(.rpg-card__img, .rpg-card__blood, .rpg-card__frost)'), /border-radius:\s*inherit/);
  assert.match(bloc(battle, '.rpg-hand__card--img > .rpg-hand__img'), /border-radius:\s*inherit/);
  assert.match(battle, /\.rpg-hover-card-preview__face > img\s*\{[^}]*border-radius:\s*inherit/);
  assert.match(bloc(lire('rpg-carte-moderne.css'), '.rpg-face-moderne'), /border-radius:\s*inherit/);
});

test('atelier, guide, Souk, Ascension et flash arrondissent aussi leurs faces', () => {
  for (const [fichier, selecteur] of [
    ['rpg-deck-atelier.css', '.rpg-atelier__carte-art'],
    ['rpg-card-guide.css', '.rpg-card-guide__example'],
    ['rpg-souk.css', '.rpg-souk__carte'],
    ['rpg-souk.css', '.rpg-souk__carte-verso'],
    ['rpg-ascension.css', '.rpg-ascension-preview-fallback-art'],
    ['rpg-flash-carte.css', '.rpg-flash-site__carte'],
  ]) assert.match(bloc(lire(fichier), selecteur), /border-radius:\s*var\(--rpg-card-radius,\s*6px\)/, selecteur);
});
