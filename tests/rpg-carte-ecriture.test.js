import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { JSDOM } from 'jsdom';
import { installerZoomTexte, mesurerZoomTexte } from '../src/games/rpgZoomTexte.js';

const lire = (chemin) => readFile(new URL(`../${chemin}`, import.meta.url), 'utf8');

// La sonde écrit à 100 px : sa hauteur donne directement le grossissement.
const telephone = (hauteur) => {
  const { window } = new JSDOM('<body></body>');
  window.HTMLElement.prototype.getBoundingClientRect = () => ({ height: hauteur });
  return window.document;
};

test('le grossissement du texte du téléphone est mesuré, puis la sonde disparaît', () => {
  const doc = telephone(115);
  assert.equal(mesurerZoomTexte(doc), 1.15);
  installerZoomTexte(doc);
  assert.equal(doc.documentElement.style.getPropertyValue('--zoom-texte'), '1.150');
  assert.equal(doc.body.childElementCount, 0);
});

test('sans mise en page ni document, le facteur reste neutre', () => {
  assert.equal(mesurerZoomTexte(telephone(0)), 1);
  assert.equal(mesurerZoomTexte(undefined), 1);
});

test('la police du site n’écrase pas celles des cartes', async () => {
  const css = (await lire('src/typography.css')).replace(/\/\*[\s\S]*?\*\//g, '');
  const regle = (cible) => css.split('}').find((bloc) => bloc.split('{')[0].includes(cible)) ?? '';
  assert.match(regle('.rpg-face-moderne__nom'), /'Cinzel Sablier'[^;]*!important/);
  assert.match(regle('.rpg-face-moderne__texte span'), /'Alegreya Sablier'[^;]*!important/);
  assert.match(regle('.rpg-face-moderne__texte b'), /font-weight: 800 !important/);
});

test('le texte des cartes échappe à la taille minimale du téléphone', async () => {
  const css = await lire('src/games/rpg-carte-moderne.css');
  const bloc = css.match(/\.rpg-face-moderne__lettres \{([^}]*)\}/)[1];
  assert.match(bloc, /--lettre: calc\(5 \/ var\(--zoom-texte, 1\)\)/);
  assert.match(bloc, /width: 500%;\s*height: 500%;\s*transform: scale\(\.2\)/);
});

test('aucune pierre d’effet sur la face, et l’éclair chevauche le bord du bas', async () => {
  const css = await lire('src/games/rpg-carte-moderne.css');
  assert.match(css, /:has\(> \.rpg-face-moderne\) > \.rpg-card-icones:not\(#ecu\) \{ display: none; \}/);
  assert.match(css, /> \.rpg-card__effet-badge \{\s*bottom: 0;\s*transform: translate\(-50%, 50%\);/);
});
