import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const lire = file => readFileSync(new URL(`../src/games/${file}`, import.meta.url), 'utf8');
const css = lire('rpg-effets-complementaires.css');
const interieur = '.rpg-jauge-vie.is-danger .rpg-jauge-vie__rond::after';

test('le calque rouge appartient au masque de la jauge, jamais à la plaque avec soins et bouclier', () => {
  assert.ok(css.includes(interieur));
  assert.ok(!css.includes('.rpg-jauge-vie.is-danger::after'));
  const dom = new JSDOM(`<style>${css}</style>`);
  try {
    const regles = [...dom.window.document.styleSheets[0].cssRules];
    const calque = regles.filter(r => r.selectorText?.includes(interieur)).at(-1).style;
    assert.equal(parseFloat(calque.getPropertyValue('inset')), 0);
    assert.ok(calque.getPropertyValue('box-shadow').split(',').every(ombre => ombre.trim().startsWith('inset ')));
    const voie = regles.find(r => r.selectorText === '.moba__health-bar.is-danger').style;
    assert.equal(voie.getPropertyValue('overflow'), 'hidden');
    assert.ok(css.includes(':is(.rpg-jauge-vie.is-danger .rpg-jauge-vie__rond, .moba__health-bar.is-danger)::after'), 'le mouvement réduit cible le nouveau calque');
  } finally { dom.window.close(); }
  assert.match(lire('rpg-vie-compteurs.css'), /\.rpg-jauge-vie__rond\s*\{[^}]*overflow:\s*hidden/s);
  assert.match(lire('rpg-vie-compteurs.css'), /\.rpg-jauge-vie\s*\{[^}]*overflow:\s*visible/s, 'les soins et le bouclier restent hors du masque');
});
