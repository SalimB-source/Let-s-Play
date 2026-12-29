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
