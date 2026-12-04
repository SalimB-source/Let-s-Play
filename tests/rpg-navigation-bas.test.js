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
  assert.match(css, /--rpg-navigation-hauteur:\s*64px/);
  assert.match(css, /grid-template-columns:\s*repeat\(9, minmax\(0, 1fr\)\)/);
  assert.match(css, /grid-template-rows:\s*minmax\(0, 1fr\)/);
  assert.doesNotMatch(css, /grid-template-rows:\s*repeat\(2|grid-column:\s*span 2/);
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

test('styles mobiles : neuf boutons rapprochés sur une rangée de 320 à 1000 px, noms accessibles conservés', () => {
  const battle = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const analyse = new JSDOM(`<style>${css}</style>`);
  // JSDOM ne calcule pas les media queries : appliquer les règles correspondant
  // au viewport avant de contrôler la cascade (y compris les styles hérités).
  const regles = [...analyse.window.document.styleSheets[0].cssRules];
  const pourEcran = (width, height) => regles.flatMap(rule => {
    if (!rule.conditionText) return [rule.cssText];
    const correspond = rule.conditionText.split(',').some(query => {
      const limites = [...query.matchAll(/\(max-(width|height):\s*(\d+)px\)/g)];
      return limites.every(([, axe, max]) => (axe === 'width' ? width : height) <= Number(max))
        && (!query.includes('orientation: portrait') || height >= width)
        && (!query.includes('orientation: landscape') || width > height);
    });
    return correspond ? [...rule.cssRules].map(r => r.cssText) : [];
  }).join('\n');
  try {
    for (const [width, height] of [[320, 568], [360, 800], [390, 844], [600, 900], [601, 900], [844, 390], [1000, 700]]) {
      const classes = ['', 'rpg-mode-menu__souk', '', 'rpg-mode-menu__progression', 'rpg-mode-menu__apprendre', 'rpg-mode-menu__profil', '', 'rpg-mode-menu__messagerie', 'rpg-mode-menu__jouer'];
      const noms = ['Deck', 'Souk', 'Catalogue', 'Progression', 'Apprendre à jouer', 'Profil', 'Paramètres', 'Messagerie', 'Jouer'];
      const boutons = noms.map((nom, i) => `<button class="${classes[i]}" aria-label="${nom}"><span class="${i === 4 ? 'rpg-mode-menu__apprendre-icone' : 'rpg-mode-menu__icone-3d'}"></span><span class="${i === 4 ? 'rpg-mode-menu__apprendre-texte' : 'rpg-mode-menu__onglet-libelle'}">${nom}</span></button>`).join('');
      const dom = new JSDOM(`<style>${battle}\n${pourEcran(width, height)}</style><div class="rpg-battle"><section class="rpg-mode-menu"><header class="rpg-mode-menu__header"><nav class="rpg-mode-menu__switch">${boutons}</nav></header></section></div>`);
      try {
        const doc = dom.window.document;
        const style = el => dom.window.getComputedStyle(el);
        const nav = doc.querySelector('nav');
        const grille = style(nav);
        assert.equal(grille.display, 'grid', `${width} : une grille compacte`);
        assert.equal(grille.gridTemplateColumns, 'repeat(9, minmax(0, 1fr))');
        assert.equal(grille.gridTemplateRows, 'minmax(0, 1fr)');
        assert.equal(grille.gap, width <= 600 ? '1px' : '2px');
        assert.equal(grille.overflow, 'hidden', 'pas de défilement de la barre');
        assert.equal(style(doc.querySelector('.rpg-mode-menu')).getPropertyValue('--rpg-navigation-hauteur'), width <= 600 ? '64px' : height <= 540 && width > height ? '80px' : '84px');
        assert.equal(nav.children.length, 9);
        for (const [index, bouton] of [...nav.children].entries()) {
          const effectif = style(bouton);
          assert.equal(effectif.display, 'flex', `${width} : ${noms[index]} reste visible`);
          assert.equal(parseFloat(effectif.minWidth), 0);
          assert.equal(effectif.minHeight, width <= 600 ? '48px' : '64px');
          assert.ok(!effectif.gridColumn.includes('span'), 'Jouer ne force plus une deuxième rangée');
          assert.equal(bouton.getAttribute('aria-label'), noms[index]);
          const libelle = bouton.lastElementChild;
          assert.equal(style(libelle).display, width <= 600 && index !== 8 ? 'none' : 'block');
        }
      } finally { dom.window.close(); }
    }
  } finally { analyse.window.close(); }
});
