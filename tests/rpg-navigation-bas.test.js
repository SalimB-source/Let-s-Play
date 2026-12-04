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
  assert.match(css, /\.rpg-mode-menu__header\s*\{[^}]*-webkit-backdrop-filter:\s*none;\s*backdrop-filter:\s*none/s);
  assert.match(css, /\.rpg-mode-menu__content\s*\{[^}]*padding:\s*0 0 calc\(var\(--rpg-navigation-hauteur\) \+ env\(safe-area-inset-bottom, 0px\)\)/s);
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


test('navigation mobile : tous les onglets visibles, sans défilement horizontal', () => {
  assert.match(css, /--rpg-navigation-hauteur:\s*88px/);
  assert.match(css, /--rpg-navigation-hauteur:\s*84px/);
  assert.match(css, /min-height:\s*64px/);
  assert.match(css, /--rpg-navigation-hauteur:\s*152px/);
  assert.match(css, /grid-template-columns:\s*repeat\(9, minmax\(0, 1fr\)\)/);
  assert.match(css, /grid-template-columns:\s*repeat\(5, minmax\(0, 1fr\)\)/);
  assert.match(css, /grid-column:\s*span 2/);
  assert.match(css, /overflow:\s*hidden;\s*overscroll-behavior:\s*none/);
  assert.match(css, /overflow-x:\s*auto/);
  assert.match(css, /button:focus-visible/);
});

test('accueil mobile : diaporama avant les modes et quêtes, sans modifier les autres écrans', () => {
  const debut = page.indexOf('<main className="rpg-mode-menu__play">');
  const fin = page.indexOf('</main>', debut);
  const accueil = page.slice(debut, fin);
  assert.ok(accueil.indexOf('className="rpg-mode-menu__hero"') < accueil.indexOf('className="rpg-mode-menu__modes-col"'));
  assert.ok(accueil.indexOf('className="rpg-mode-menu__modes-col"') < accueil.indexOf('<RpgQuetesDuJour'));
  const mobile = css.slice(css.indexOf('/* Sur mobile, le diaporama'));
  assert.match(mobile, /@media \(max-width: 700px\)/);
  assert.match(mobile, /\.rpg-mode-menu__hero\s*\{[^}]*grid-row:\s*1/s);
  assert.match(mobile, /\.rpg-mode-menu__modes-col\s*\{[^}]*grid-row:\s*2/s);
  assert.match(mobile, /\.rpg-quests-jour\s*\{[^}]*grid-row:\s*3/s);
  assert.match(mobile, /min-height:\s*230px/);
  assert.match(mobile, /:not\(\.rpg-mode-menu__play--full\)/);
});
