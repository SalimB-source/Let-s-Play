import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const lire = f => readFileSync(new URL(`../src/games/${f}`, import.meta.url), 'utf8');
const css = ['rpg-battle.css', 'rpg-mobile.css', 'rpg-portrait.css', 'rpg-avatars-plateau.css', 'rpg-or.css'].map(lire).join('\n');
for (const mode of ['essai', 'classique']) test(`coffre mobile ${mode} : à côté de chaque avatar, hors du portrait`, () => {
  const dom = new JSDOM(`<style>${css}</style><div class="rpg-battle rpg-battle--touch" data-scene="duel" data-mode-mana="${mode}"><div class="card-table">${['joueur', 'ennemi'].map(c => `<div class="rpg-wizard-plate rpg-wizard-plate--${c}"><div class="rpg-wizard-plate__avatar"></div><div class="rpg-gold-counter"><span>12</span></div></div>`).join('')}</div></div>`);
  try {
    for (const camp of ['joueur', 'ennemi']) {
      const compteur = dom.window.document.querySelector(`.rpg-wizard-plate--${camp} > .rpg-gold-counter`);
      const style = dom.window.getComputedStyle(compteur);
      assert.equal(style.position, 'absolute');
      assert.equal(style.top, '50%');
      assert.equal(style.bottom, 'auto');
      assert.equal(style.transform, 'translateY(-50%)');
      assert.equal(style[camp === 'joueur' ? 'left' : 'right'], 'calc(100% + 6px)');
    }
  } finally { dom.window.close(); }
});
test('le correctif reste réservé au duel tactile et respecte le paysage', () => {
  const correctif = lire('rpg-or.css').split('/* En duel tactile, le coffre accompagne le portrait')[1];
  assert.ok(correctif);
  assert.match(correctif, /@media \(orientation: landscape\)/);
  assert.match(correctif, /@media \(orientation: portrait\)/);
  assert.match(correctif, /position:\s*static;\s*inset:\s*auto;\s*grid-column:\s*2;\s*grid-row:\s*1 \/ 3/);
  for (const selecteur of correctif.matchAll(/([^{}]+)\{/g)) {
    if (selecteur[1].includes('.rpg-gold-counter')) assert.match(selecteur[1], /\.rpg-battle\[data-scene="duel"\]\.rpg-battle--touch/);
  }
});
