import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { createServer } from 'vite';
import { RPG_PLATEAUX, plateauParId, vignettePlateau } from '../src/games/rpgPlateaux.js';
import { RPG_DECORS_ANIMES } from '../src/games/rpgDecorsAnimes.js';
import { tablePlaqueFile, tableSceneTheme } from '../src/games/rpgTableSceneThemes.js';

const REFAITS = ['table-des-heures', 'erg-du-sahara', 'caravane-de-gourara', 'place-du-souk', 'village-viking',
  'champ-de-bataille-viking', 'ruines-de-tipaza', 'palais-du-pharaon', 'navire-pirate', 'cercle-des-corbeaux', 'sablier-renverse', 'fosse-de-l-oubliee',
  'cimetiere-des-noms-effaces', 'cour-du-fleau', 'desert-de-verre', 'abysses-phosphorescentes', 'iles-celestes'];
function tailleJpeg(data) {
  for (let i = 2; i < data.length; i += 2 + data.readUInt16BE(i + 2)) {
    if ([0xc0, 0xc1, 0xc2, 0xc3].includes(data[i + 1])) return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
  }
}

test('les dix-sept illustrations renouvelées sont exportées en 4K, légères et sans anciennes plaques 3D', () => {
  for (const id of REFAITS) {
    const p = plateauParId(id);
    assert.equal(p.fichier, `plateau-${id}-4k-${['village-viking', 'navire-pirate'].includes(id) ? 'v3' : 'v2'}.jpg`);
    const data = readFileSync(new URL(`../public/${p.fichier}`, import.meta.url));
    assert.deepEqual(tailleJpeg(data), [3840, 2560], id);
    assert.ok(data.length < 2_500_000, `${id} : JPEG sous 2,5 Mo`);
    assert.match(vignettePlateau(id), /profil-plateaux-9/);
    const thumb = readFileSync(new URL(`../public/profil/plateaux/${id}.webp`, import.meta.url));
    assert.equal(thumb.toString('ascii', 8, 12), 'WEBP');
    assert.equal(tablePlaqueFile(p), p.fichier, `${id} : nouvelle peinture aussi en WebGL`);
    assert.deepEqual(tableSceneTheme(id).objets, [], `${id} : pas de doublon d’accessoires`);
  }
  assert.equal(RPG_PLATEAUX.filter(p => /-4k-v[23]\.jpg$/.test(p.fichier)).length, 17);
  assert.equal(plateauParId('cour-de-l-empereur').fichier, 'plateau-cour-de-l-empereur-v3.jpg');
  assert.equal(plateauParId('necropole-des-dalles').fichier, 'plateau-necropole-des-dalles-v3.jpg');
});

test('le village corrigé garde son cadrage de dessus et ses effets hors des rangées de créatures', () => {
  const village = plateauParId('village-viking');
  assert.match(village.resume, /90°.*orthographique/);
  assert.match(village.resume, /vaste place rectangulaire/);
  assert.equal(village.fichier, 'plateau-village-viking-4k-v3.jpg');
  assert.equal(tableSceneTheme(village.id).paintZoom, 1, 'pas de zoom WebGL qui mange la place');
  assert.deepEqual(RPG_DECORS_ANIMES[village.id].foyers, [[1069, 641], [1008, 716]]);
  for (const [x, y] of RPG_DECORS_ANIMES[village.id].foyers) {
    assert.ok(x > 984 || y > 600, 'foyers hors du rectangle central de la formation');
  }
});

test('chaque autre plateau reçoit une animation appropriée, sans doubler le Japon et le Nil', () => {
  assert.deepEqual(Object.keys(RPG_DECORS_ANIMES).sort(), RPG_PLATEAUX.filter(p => !['cour-de-l-empereur', 'necropole-des-dalles'].includes(p.id)).map(p => p.id).sort());
  assert.equal(RPG_DECORS_ANIMES['champ-de-bataille-viking'].foyers, undefined, 'pas de flamme sur la lice');
  assert.equal(RPG_DECORS_ANIMES['ruines-de-tipaza'].soleil, true, 'lumière solaire animée sur Tipaza');
  assert.equal(RPG_DECORS_ANIMES['ruines-de-tipaza'].eau, undefined, 'aucun bandeau d’eau animé ne recouvre le bas du plateau');
  assert.deepEqual(RPG_DECORS_ANIMES['palais-du-pharaon'].foyers, [[228, 393], [976, 396]], 'les flammes suivent les braseros de la nouvelle peinture');
  assert.equal(RPG_DECORS_ANIMES['palais-du-pharaon'].eau.length, 2, 'deux canaux latéraux autour de la zone de jeu');
  assert.equal(RPG_DECORS_ANIMES['palais-du-pharaon'].peintureAnimee, true);
  assert.equal(RPG_DECORS_ANIMES['cercle-des-corbeaux'].foyers, undefined, 'son brasero reste éteint');
  const decorCss = readFileSync(new URL('../src/games/rpg-decor-anime.css', import.meta.url), 'utf8');
  assert.match(decorCss, /rpg-decor-anime--soleil::before/);
  assert.match(decorCss, /\.rpg-decor-anime\s*\{[\s\S]*?z-index:\s*0;/, 'calque visible au-dessus du fond du plateau');
  assert.match(decorCss, /rpg-decor-anime--soleil::before,[\s\S]*?z-index:\s*1;/, 'rayons au-dessus de la peinture');
  assert.match(decorCss, /rpg-decor-anime--soleil::after/);
  assert.match(decorCss, /rpg-tipaza-soleil 100s linear infinite/);
  assert.match(decorCss, /rpg-tipaza-ombres 100s linear infinite/);
  assert.match(decorCss, /rpg-pharaon-reflets 7s linear infinite/);
  assert.match(decorCss, /rpg-pharaon-courant 11s linear infinite/);
  for (const [id, decor] of Object.entries(RPG_DECORS_ANIMES)) {
    if (id === 'navire-pirate') continue; // Contours latéraux, vérifiés à part.
    if (id === 'palais-du-pharaon') {
      assert.equal(decor.eau.length, 2);
      assert.ok(decor.eau.every(path => path.startsWith('M') && path.includes('Q')));
    } else {
      for (const [x, y, w, h] of decor.eau ?? []) {
        assert.ok(x >= 0 && y >= 0 && x + w <= 1200 && y + h <= 800, id);
        assert.ok(y + h <= 80 || y >= 720, 'ne jamais déformer le centre ni le pont');
      }
    }
  }
});

test('le navire pirate anime la mer des deux côtés, sans toucher au pont', () => {
  const navire = RPG_DECORS_ANIMES['navire-pirate'];
  assert.equal(navire.type, 'navire');
  assert.equal(navire.mers.length, 2);
  for (const { contour, zone } of navire.mers) {
    assert.match(contour, /^M[\d .MHVLQZ]+Z$/, 'un vrai tracé SVG, sinon la mer reste figée');
    assert.ok(zone.x + zone.width <= 215 || zone.x >= 985, 'la mer reste hors du pont');
    assert.equal(zone.height, 800, 'elle longe toute la coque');
  }
  assert.equal(navire.lanternes.length, 6);
  assert.ok([...navire.lanternes, ...navire.eclats].every(([x]) => x < 370 || x > 930), 'le centre reste libre pour les cartes');
});

test('les calques sont décoratifs, découpés par territoire et leurs identifiants sont indépendants', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>');
  const previous = { window: globalThis.window, document: globalThis.document, act: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { default: Decor } = await server.ssrLoadModule('/src/games/RpgDecorAnime.jsx');
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement('div', null,
      ...Object.keys(RPG_DECORS_ANIMES).flatMap(plateau => ['joueur', 'adverse'].map(cote => React.createElement(Decor, { key: plateau + cote, plateau, cote }))))));
    assert.equal(document.querySelectorAll('[data-decor-anime]').length, 34);
    const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
    assert.equal(new Set(ids).size, ids.length);
    for (const e of document.querySelectorAll('[data-decor-anime]')) {
      assert.equal(e.getAttribute('aria-hidden'), 'true');
      assert.equal(e.querySelector('svg').getAttribute('preserveAspectRatio'), 'xMidYMid slice');
      assert.equal(e.querySelector('svg').getAttribute('focusable'), 'false');
      assert.ok(!e.querySelector('button,a,input'));
      for (const ref of e.querySelectorAll('[filter],[clip-path]')) {
        const match = (ref.getAttribute('filter') ?? ref.getAttribute('clip-path')).match(/url\(#(.+)\)/);
        assert.ok(document.getElementById(match[1]));
      }
    }
    await act(async () => root.render(React.createElement('div', null,
      ...['inconnu', 'cour-de-l-empereur', 'necropole-des-dalles'].map(plateau => React.createElement(Decor, { plateau, key: plateau })))));
    assert.equal(document.querySelectorAll('[data-decor-anime]').length, 0);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    globalThis.window = previous.window; globalThis.document = previous.document; globalThis.IS_REACT_ACT_ENVIRONMENT = previous.act;
  }
});
