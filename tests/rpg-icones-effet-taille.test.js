import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('éclair, spirale, crâne, flèche et chevrons ont un cadre carré, donc la même taille', () => {
  const cadres = ['RpgEclairActivation.jsx', 'RpgSpiraleReponse.jsx', 'RpgIconesEffetPassif.jsx']
    .flatMap((nom) => [...lire(nom).matchAll(/viewBox="([^"]+)"/g)].map((cadre) => cadre[1].split(' ').map(Number)));
  assert.equal(cadres.length, 5);
  for (const [, , largeur, hauteur] of cadres) assert.equal(largeur, hauteur);
});

test('la feuille des cartes donne une seule taille à toutes les icônes', () => {
  const tailles = [...lire('rpg-carte-moderne.css').matchAll(/\.rpg-card__effet-badge(?::not\(#ecu\))? svg \{ width: ([^;]+); height: ([^;]+); \}/g)];
  assert.equal(tailles.length, 2);
  for (const [, largeur, hauteur] of tailles) assert.equal(largeur, hauteur);
});

test('une icône en recharge garde la taille et la place d’une icône prête', () => {
  const css = lire('rpg-carte-moderne.css');
  // En recharge, le SVG est dans un calque : un sélecteur « > svg » le manquerait.
  assert.doesNotMatch(css, /\.rpg-card__effet-badge(?::not\(#ecu\))? > svg/);
  assert.match(css, /\.rpg-card__effet-badge\.is-recharge > span \{ inset: 0; align-items: center; \}/);
});
