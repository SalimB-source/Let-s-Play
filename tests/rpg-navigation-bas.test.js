import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

const css = readFileSync(new URL('../src/games/rpg-navigation-bas.css', import.meta.url), 'utf8');
const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
const social = readFileSync(new URL('../src/social/social.css', import.meta.url), 'utf8');

test('navigation fixe en bas, indépendante du défilement et respectant la zone sûre', () => {
  assert.match(page, /import '\.\/rpg-navigation-bas\.css'/);
  const nav = css.match(/\.rpg-battle \.rpg-mode-menu__header \.rpg-mode-menu__switch\s*\{([^}]+)\}/)?.[1] ?? '';
  assert.match(nav, /position:\s*fixed/);
  assert.match(nav, /bottom:\s*env\(safe-area-inset-bottom,\s*0px\)/);
  assert.match(nav, /left:\s*env\(safe-area-inset-left,\s*0px\)/);
  assert.match(nav, /right:\s*env\(safe-area-inset-right,\s*0px\)/);
  assert.match(nav, /flex-direction:\s*row/);
  assert.match(css, /\.rpg-mode-menu__header\s*\{[^}]*backdrop-filter:\s*none/s);
  assert.match(css, /\.rpg-mode-menu__content\s*\{[^}]*padding:\s*0 0 var\(--rpg-navigation-hauteur\)/s);
  assert.match(css, /\.rpg-mode-menu--jouer\s*\{[^}]*overflow-y:\s*auto/s);
  assert.match(css, /minmax\(490px, 1fr\)/);
  assert.match(css, /minmax\(270px, 1fr\)/);
  assert.match(css, /bottom:\s*calc\(var\(--rpg-navigation-hauteur\) \+ 10px \+ env\(safe-area-inset-bottom, 0px\)\)/);
  assert.match(social, /body:has\(\.rpg-mode-menu\) \.social-dock--sablier:not\(\.is-open\)\s*\{\s*display:\s*none/);
});

test('styles effectifs : la barre reste fixe pour chaque écran de menu', () => {
  const battle = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const dom = new JSDOM(`<!doctype html><style>${battle}\n${css}</style><div class="rpg-battle"><section class="rpg-mode-menu rpg-mode-menu--jouer"><div class="rpg-mode-menu__content"><header class="rpg-mode-menu__header"><nav class="rpg-mode-menu__switch"><button aria-label="Deck">Deck</button><button class="rpg-mode-menu__jouer" aria-label="Jouer">Jouer</button></nav></header><main>Contenu</main><footer class="rpg-mode-menu__footer">Pied</footer></div><button class="rpg-menu-button--resume rpg-menu-button--floating">Reprendre</button></section></div>`);
  try {
    const menu = dom.window.document.querySelector('.rpg-mode-menu');
    const nav = dom.window.document.querySelector('nav');
    const style = (node) => dom.window.getComputedStyle(node);
    for (const ecran of ['jouer', 'decks', 'catalogue', 'souk', 'profil', 'parametres', 'messagerie']) {
      menu.className = `rpg-mode-menu rpg-mode-menu--${ecran}`;
      menu.scrollTop = 300;
      assert.equal(style(nav).position, 'fixed', ecran);
      assert.equal(style(nav).flexDirection, 'row', ecran);
      assert.equal(style(menu.querySelector('.rpg-mode-menu__header')).backdropFilter, 'none', ecran);
      assert.equal(nav.querySelectorAll('button').length, 2);
    }
  } finally { dom.window.close(); }
});
