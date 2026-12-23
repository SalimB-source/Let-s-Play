import React, { act } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { build } from 'vite';
import { RANGS } from '../src/games/rpgProfil.js';

const lire = (relatif) => readFileSync(new URL(relatif, import.meta.url), 'utf8');

const css = lire('../src/games/rpg-piste-gains.css');
const pisteJsx = lire('../src/games/RpgPisteGains.jsx');
const paquetJsx = lire('../src/games/RpgPaquetChemin.jsx');
const duelPageJsx = lire('../src/games/RpgDuelPage.jsx');
const battleCss = lire('../src/games/rpg-battle.css');

test('Écran Progression : la page ne monte que la tour, qui porte la fiche du joueur', () => {
  const debut = duelPageJsx.indexOf(") : screen === 'progression' ? (");
  const fin = duelPageJsx.indexOf(") : screen === 'souk' ? (");
  assert.ok(debut > 0 && fin > debut, 'la branche screen === progression est présente');
  assert.match(duelPageJsx.slice(debut, fin), /<main className="rpg-xp-screen"[^>]*data-progression-xp>\s*<RpgPisteGains\b/);
  assert.match(pisteJsx, /role="progressbar"/, 'la barre d’XP est dans la fiche');
  assert.doesNotMatch(battleCss, /rpg-xp-screen/, 'l’ancien écran ne laisse pas de styles derrière lui');
});

test('Seule la tour défile, et les étages alternent dès que la place le permet', () => {
  assert.match(css, /\.rpg-xp-screen \{[^}]*container: progression \/ size/s, 'la mise en page suit la taille de l’écran');
  assert.match(css, /\.rpg-piste__tour \{[^}]*overflow: hidden auto/s);
  assert.match(css, /@container progression \(min-width: 1200px\) \{\s*\.rpg-piste__palier \{ width: 50%/);
  assert.match(css, /\.rpg-piste__tuile-face \{[^}]*content-visibility: auto/s, 'les peintures lointaines attendent');
  assert.match(css, /\.rpg-piste__action \{[^}]*min-height: 44px/s, 'les gestes font leur taille au doigt');
});

test('Chaque rang a sa vignette et son décor dans public/', () => {
  for (const { id } of RANGS) {
    assert.ok(existsSync(new URL(`../public/profil/rangs/${id}.webp`, import.meta.url)), `vignette du rang ${id}`);
    const decor = pisteJsx.match(new RegExp(`'?${id}'?: '(tour-[a-z-]+)'`))?.[1];
    assert.ok(decor && existsSync(new URL(`../public/sablier-tours/${decor}.jpg`, import.meta.url)), `décor du rang ${id}`);
  }
});

test('Le paquet du Chemin reste le vrai sachet 3D du Souk en miniature', () => {
  assert.match(pisteJsx, /import RpgPaquetChemin from '\.\/RpgPaquetChemin\.jsx'/);
  assert.match(pisteJsx, /import '\.\/rpg-souk\.css'/);
  assert.match(paquetJsx, /rpg-souk__sachet-ancre/);
  assert.match(paquetJsx, /rpg-souk__sachet-corps/);
  assert.match(paquetJsx, /rpg-souk__sachet-languette/);
  assert.match(css, /\.rpg-piste__paquet-reel \.rpg-souk__sachet-ancre \{/);
});

test('Rendu JSDOM interactif : les 60 étages, le niveau actuel, les cadenas, la non-divulgation et les gestes', async () => {
  const previousEnv = process.env.NODE_ENV;
  await build({
    logLevel: 'error',
    build: {
      ssr: 'src/games/RpgPisteGains.jsx',
      outDir: 'node_modules/.cache/rpg-piste-gains-mtga',
      emptyOutDir: true,
    },
  });
  if (previousEnv === undefined) delete process.env.NODE_ENV;
  else process.env.NODE_ENV = previousEnv;

  const dom = new JSDOM('<!doctype html><html lang="fr"><body><div id="root"></div></body></html>', {
    url: 'http://localhost:5173/jeu/sablier-de-bab-el',
    pretendToBeVisual: true,
  });

  const globals = [
    'window',
    'document',
    'navigator',
    'HTMLElement',
    'HTMLButtonElement',
    'SVGElement',
    'Node',
    'Event',
    'MouseEvent',
  ];
  const sauvegarde = Object.fromEntries(globals.map((k) => [k, globalThis[k]]));
  for (const k of globals) {
    Object.defineProperty(globalThis, k, { value: dom.window[k], configurable: true, writable: true });
  }
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;

  try {
    const { createRoot } = await import('react-dom/client');
    const { default: RpgPisteGains } = await import('../node_modules/.cache/rpg-piste-gains-mtga/RpgPisteGains.js');
    const { xpTotalDuNiveau } = await import('../src/games/rpgProfil.js');

    let cadreChoisi = undefined;
    const rootEl = dom.window.document.getElementById('root');
    const root = createRoot(rootEl);

    await act(async () => {
      root.render(
        React.createElement(RpgPisteGains, {
          profil: { xp: xpTotalDuNiveau(25) + 40, cadre: 'laiton' },
          paquetsEnAttente: 2,
          onChoisirCadre: (id) => {
            cadreChoisi = id;
            return true;
          },
          onOuvrirSouk: () => {},
        }),
      );
    });

    const piste = rootEl.querySelector('[data-piste]');
    assert.ok(piste, 'le composant RpgPisteGains est monté');
    const etages = [...rootEl.querySelectorAll('[data-palier]')];
    assert.deepEqual(etages.map((e) => Number(e.dataset.palier)), Array.from({ length: 60 }, (_, i) => 60 - i), 'le niveau 60 est au sommet');

    const palier25 = rootEl.querySelector('[data-palier="25"]');
    assert.equal(palier25.getAttribute('data-palier-etat'), 'courant');
    assert.equal(palier25.getAttribute('aria-current'), 'step');
    assert.ok(palier25.querySelector('.rpg-piste__coche-svg'), 'coche visible sur le palier courant atteint');
    assert.equal(palier25.querySelector('.rpg-piste__verrou'), null, 'aucun cadenas sur le palier 25 débloqué');

    const palier26 = rootEl.querySelector('[data-palier="26"]');
    assert.equal(palier26.getAttribute('data-palier-etat'), 'verrouille');
    assert.ok(palier26.querySelector('.rpg-piste__verrou'), 'cadenas affiché sur le palier 26 verrouillé');
    assert.match(palier26.textContent, /Encore .+ XP/, 'et l’XP qui en sépare');
    assert.equal(palier26.querySelector('button'), null, 'un gain verrouillé ne propose aucun geste');
    assert.match(rootEl.querySelector('[data-palier="60"]').textContent, /Cadre : Éclipse.*Rang : Voix de l’Astrolabe.*\+ 1 paquet/,
      'un étage écrit toutes ses récompenses');
    assert.doesNotMatch(rootEl.querySelector('[data-palier="1"]').textContent, /paquet/, 'le niveau de départ n’offre pas de paquet');

    // Non-divulgation : l'illustration débloquée niv. 24 charge sa peinture, celle verrouillée niv. 28 garde le dos de carte
    const styleAlt24 = rootEl.querySelector('[data-palier="24"] .rpg-piste__peinture')?.getAttribute('style') ?? '';
    const styleAlt28 = rootEl.querySelector('[data-palier="28"] .rpg-piste__peinture')?.getAttribute('style') ?? '';
    assert.doesNotMatch(styleAlt24, /dos-de-carte/, 'l’illustration du niveau 24 débloqué montre sa vraie peinture');
    assert.match(styleAlt28, /dos-de-carte/, 'l’illustration du niveau 28 verrouillé reste scellée sur le dos de carte');

    // Équipement direct du cadre du niveau 25 sur son étage
    const btnCadre = rootEl.querySelector('[data-gain-cadre="pourpre"]');
    assert.ok(btnCadre, 'l’étage propose de porter le cadre du niveau 25');
    await act(async () => {
      btnCadre.click();
    });
    assert.equal(cadreChoisi, 'pourpre', 'cliquer sur Porter équipe le cadre Fil de pourpre');

    assert.equal(rootEl.querySelector('[data-piste-du="2"]')?.textContent, 'Ouvrir mes 2 paquets', 'les paquets dus ont leur bouton');

    await act(async () => {
      root.unmount();
    });
  } finally {
    for (const k of globals) {
      if (sauvegarde[k] === undefined) delete globalThis[k];
      else Object.defineProperty(globalThis, k, { value: sauvegarde[k], configurable: true, writable: true });
    }
  }
});
