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
  'champ-de-bataille-viking', 'ruines-de-tipaza', 'navire-pirate', 'cercle-des-corbeaux', 'sablier-renverse', 'fosse-de-l-oubliee',
  'cimetiere-des-noms-effaces', 'cour-du-fleau', 'desert-de-verre', 'abysses-phosphorescentes', 'iles-celestes'];
function tailleJpeg(data) {
  for (let i = 2; i < data.length; i += 2 + data.readUInt16BE(i + 2)) {
    if ([0xc0, 0xc1, 0xc2, 0xc3].includes(data[i + 1])) return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
  }
}

test('les seize illustrations renouvelées sont exportées en 4K, légères et sans anciennes plaques 3D', () => {
  for (const id of REFAITS) {
    const p = plateauParId(id);
    assert.equal(p.fichier, `plateau-${id}-4k-${{ 'table-des-heures': 'v3', 'village-viking': 'v4', 'erg-du-sahara': 'v3', 'caravane-de-gourara': 'v3', 'fosse-de-l-oubliee': 'v3', 'cimetiere-des-noms-effaces': 'v3', 'cour-du-fleau': 'v3', 'cercle-des-corbeaux': 'v3', 'champ-de-bataille-viking': 'v3', 'navire-pirate': 'v3', 'ruines-de-tipaza': 'v4', 'abysses-phosphorescentes': 'v3', 'iles-celestes': 'v3', 'desert-de-verre': 'v3', 'place-du-souk': 'v3', 'sablier-renverse': 'v3' }[id] ?? 'v2'}.jpg`);
    const data = readFileSync(new URL(`../public/${p.fichier}`, import.meta.url));
    assert.deepEqual(tailleJpeg(data), [3840, 2560], id);
    assert.ok(data.length < 2_500_000, `${id} : JPEG sous 2,5 Mo`);
    assert.match(vignettePlateau(id), /profil-plateaux-24/);
    const thumb = readFileSync(new URL(`../public/profil/plateaux/${id}.webp`, import.meta.url));
    assert.equal(thumb.toString('ascii', 8, 12), 'WEBP');
    assert.equal(tablePlaqueFile(p), p.fichier, `${id} : nouvelle peinture aussi en WebGL`);
    assert.deepEqual(tableSceneTheme(id).objets, [], `${id} : pas de doublon d’accessoires`);
  }
  assert.equal(RPG_PLATEAUX.filter(({ id }) => REFAITS.includes(id)).length, REFAITS.length,
    'les seize plateaux refaits restent catalogués');
  assert.equal(plateauParId('cour-de-l-empereur').fichier, 'plateau-cour-de-l-empereur-4k-v4.jpg');
  assert.equal(plateauParId('necropole-des-dalles').fichier, 'plateau-necropole-des-dalles-v3.jpg');
});

test('le village corrigé garde son cadrage de dessus et ses effets hors des rangées de créatures', () => {
  const village = plateauParId('village-viking');
  assert.match(village.resume, /90°.*orthographique/);
  assert.match(village.resume, /vaste place ronde/);
  assert.equal(village.fichier, 'plateau-village-viking-4k-v4.jpg');
  assert.equal(tableSceneTheme(village.id).paintZoom, 1, 'pas de zoom WebGL qui mange la place');
  const { village: zones } = RPG_DECORS_ANIMES[village.id];
  for (const [x] of [...zones.foyers, ...zones.braseros, ...zones.glacons]) {
    assert.ok(x < 360 || x > 840, 'feux, fumée et glaçons hors du rectangle central de la formation');
  }
});

test('chaque autre plateau reçoit une animation appropriée, sans doubler le Nil', () => {
  assert.deepEqual(Object.keys(RPG_DECORS_ANIMES).sort(), RPG_PLATEAUX.filter(p => p.id !== 'necropole-des-dalles').map(p => p.id).sort());
  assert.equal(RPG_DECORS_ANIMES['champ-de-bataille-viking'].foyers, undefined, 'pas de flamme sur la lice');
  assert.equal(RPG_DECORS_ANIMES['predateurs-de-la-canopee'].type, 'predateurs', 'les braises de la piste rouge ont leur calque');
  assert.equal(RPG_DECORS_ANIMES['colosses-du-sous-bois'].type, 'caustiques', 'les bulles restent sur les bords des eaux intérieures');
  assert.deepEqual(RPG_DECORS_ANIMES['palais-du-pharaon'].foyers, [[228, 393], [976, 396]], 'les flammes suivent les braseros de la nouvelle peinture');
  assert.equal(RPG_DECORS_ANIMES['palais-du-pharaon'].eau.length, 2, 'deux canaux latéraux autour de la zone de jeu');
  assert.equal(RPG_DECORS_ANIMES['palais-du-pharaon'].peintureAnimee, true);
  assert.equal(RPG_DECORS_ANIMES['cercle-des-corbeaux'].foyers, undefined, 'son brasero reste éteint');
  const decorCss = readFileSync(new URL('../src/games/rpg-decor-anime.css', import.meta.url), 'utf8');
  assert.match(decorCss, /\.rpg-decor-anime\s*\{[\s\S]*?z-index:\s*0;/, 'calque visible au-dessus du fond du plateau');
  assert.match(decorCss, /rpg-pharaon-reflets 7s linear infinite/);
  assert.match(decorCss, /rpg-pharaon-courant 11s linear infinite/);
  for (const [id, decor] of Object.entries(RPG_DECORS_ANIMES)) {
    if (decor.mers) continue; // Contours latéraux, vérifiés à part.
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

test('le navire pirate et Tipaza animent la mer des deux côtés, sans toucher au terrain', () => {
  for (const [id, feux, bord] of [['navire-pirate', 6, 370], ['ruines-de-tipaza', 4, 370]]) {
    const decor = RPG_DECORS_ANIMES[id];
    assert.equal(decor.mers.length, 2, id);
    for (const { contour, zone } of decor.mers) {
      assert.match(contour, /^M[\d .MHVLQZ]+Z$/, `${id} : un vrai tracé SVG, sinon la mer reste figée`);
      assert.ok(zone.x + zone.width <= 215 || zone.x >= 985, `${id} : la mer reste hors du terrain`);
      assert.equal(zone.height, 800, `${id} : elle longe tout le plateau`);
    }
    assert.equal(decor.feux.length, feux, id);
    for (const [x] of [...decor.feux, ...(decor.eclats ?? []), ...(decor.flammes ?? [])]) {
      assert.ok(x < bord || x > 1200 - bord, `${id} : le centre reste libre pour les cartes`);
    }
  }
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
    assert.equal(document.querySelectorAll('[data-decor-anime]').length, Object.keys(RPG_DECORS_ANIMES).length * 2);
    assert.equal(document.querySelectorAll('[data-decor-anime="sylve-des-anciens"] .rpg-sylve-luciole__halo').length, 18,
      'les deux moitiés reçoivent les neuf lucioles périphériques');
    assert.equal(document.querySelectorAll('[data-decor-anime="predateurs-de-la-canopee"] .rpg-decor-grain').length, 48,
      'les braises de la Canopée restent sur les deux marges');
    assert.equal(document.querySelectorAll('[data-decor-anime="colosses-du-sous-bois"] .rpg-decor-grain').length, 48,
      'les bulles du Sous-Bois restent sur les deux marges');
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
      ...['inconnu', 'necropole-des-dalles'].map(plateau => React.createElement(Decor, { plateau, key: plateau })))));
    assert.equal(document.querySelectorAll('[data-decor-anime]').length, 0);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    globalThis.window = previous.window; globalThis.document = previous.document; globalThis.IS_REACT_ACT_ENVIRONMENT = previous.act;
  }
});
