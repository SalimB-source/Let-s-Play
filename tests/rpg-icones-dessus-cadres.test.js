import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';

const feuilles = ['rpg-battle.css', 'rpg-mobile.css', 'rpg-mana-essai.css',
  'rpg-moba.css', 'effet-icons.css', 'rpg-cadre-carte.css', 'rpg-carte-moderne.css', 'rpg-contour-defenseur.css'];
const css = feuilles.map(nom => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8')).join('\n');

for (const [nom, contexte, face, icones] of [
  ['table classique', 'card-row', 'rpg-card rpg-card--img', 'rpg-card-icones--colonne'],
  ['Conquête illustrée', 'moba moba__slots', 'rpg-card rpg-card--img moba__slot', 'rpg-card-icones--colonne'],
  ['Conquête simplifiée', 'moba moba__slots', 'moba__slot has-creature', 'rpg-card-icones--moba-simple'],
  ['main', 'rpg-hand', 'rpg-hand__card rpg-hand__card--img', 'rpg-card-icones--colonne rpg-card-icones--main'],
  ['aperçu', 'rpg-hover-card-preview', 'rpg-hover-card-preview__face', 'rpg-card-icones--colonne rpg-card-icones--apercu'],
]) test(`${nom} : les effets passent devant les cadres, même si ceux-ci sont rendus après`, () => {
  const dom = new JSDOM(`<!doctype html><style>${css}</style>
    <div class="rpg-battle rpg-battle--moba" data-mode-mana="essai">
      <div class="${contexte}"><button class="${face}">
        <span class="rpg-card-icones ${icones}"><span class="rpg-card-icone"><svg class="rpg-effet-icone"></svg></span></span>
        <span class="rpg-face-moderne" data-cadre="table"></span>
        <span class="rpg-contour-defenseur"></span>
      </button></div>
    </div>`, { virtualConsole: new VirtualConsole() });
  try {
    const style = selecteur => dom.window.getComputedStyle(dom.window.document.querySelector(selecteur));
    const effets = style('.rpg-card-icones');
    assert.equal(effets.position, 'absolute');
    assert.ok(Number(effets.zIndex) > Number(style('.rpg-contour-defenseur').zIndex), 'effets au-dessus du contour coloré');
    assert.ok(Number(effets.zIndex) > Number(style('.rpg-face-moderne').zIndex), 'effets au-dessus du cadre SVG');
    assert.equal(effets.pointerEvents, 'none', 'aucun nouveau blocage des clics de la carte');
    assert.equal(style('.rpg-contour-defenseur').pointerEvents, 'none');
  } finally { dom.window.close(); }
});
