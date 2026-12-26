import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { JSDOM } from 'jsdom';
import { CARD_FRAME_COLORS, RPG_ASCENSION_CARDS, RPG_DUEL_CARDS, RPG_ELEMENTS, cardById } from '../src/games/rpgCards.js';
import { cadresSablier, couleursSablier } from '../src/games/rpgCadreSablier.js';

const lire = (chemin) => readFileSync(new URL(`../src/games/${chemin}`, import.meta.url), 'utf8');

test('toute carte porte le cadre Sablier, et rien sans carte', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Cadre } = await vite.ssrLoadModule('/src/games/RpgCadreCarte.jsx');
    for (const carte of [...RPG_DUEL_CARDS, ...RPG_ASCENSION_CARDS, ...['magie', 'arme', 'creature', 'hero', 'terrain', 'site'].map(kind => ({ kind }))]) {
      const html = renderToStaticMarkup(React.createElement(Cadre, { carte }));
      assert.match(html, /class="rpg-face-moderne" data-cadre="carte"/, carte.id ?? carte.kind);
      assert.match(html, /--cadre-carte:url\(/, carte.id ?? carte.kind);
    }
    assert.equal(renderToStaticMarkup(React.createElement(Cadre)), '');
    assert.equal(renderToStaticMarkup(React.createElement(Cadre, { carte: {} })), '');
  } finally { await vite.close(); }
});

test('la table et le mulligan montrent l’illustration entière, les aperçus la carte avec son texte', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { TableCard, HoverCardPreview, RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const doc = (element) => new JSDOM(renderToStaticMarkup(element)).window.document;
    for (const id of ['chien-du-guet', 'feriel', 'gardien-de-la-porte-ardente', RPG_ASCENSION_CARDS[0].id]) {
      const carte = cardById(id);
      const entite = { id: 'c1', carteId: id, name: carte.name, atk: carte.atk, def: carte.def, pv: carte.def, pvMax: carte.def, ready: true };
      for (const moba of [null, { className: 'moba__slot' }]) {
        const table = doc(React.createElement(TableCard, { entite, cote: 'joueur', moba }));
        assert.ok(table.querySelector('.rpg-card__img'), id);
        const face = table.querySelector('.rpg-card > .rpg-face-moderne');
        assert.equal(face.dataset.cadre, 'table', id);
        assert.equal(face.textContent, '', `${id} : aucun texte sur la table`);
      }
      for (const variante of ['catalogue', 'appui-long']) {
        const face = doc(React.createElement(HoverCardPreview, { carte, entite, variante })).querySelector('.rpg-hover-card-preview__face > .rpg-face-moderne');
        assert.equal(face.dataset.cadre, 'carte', `${id} ${variante}`);
        assert.ok(face.querySelector('.rpg-face-moderne__nom').textContent, id);
      }
      const mulligan = doc(React.createElement(RPG_RENDU_MOBA.CarteMulligan, { carte, index: 0, onBasculer: () => {} }));
      assert.equal(mulligan.querySelector('.rpg-face-moderne').dataset.cadre, 'table', id);
    }
  } finally { await vite.close(); }
});

test('atelier et Souk montrent la même carte, équipements compris', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Atelier } = await vite.ssrLoadModule('/src/games/RpgDeckAtelier.jsx');
    const { default: Guide } = await vite.ssrLoadModule('/src/games/RpgCardGuide.jsx');
    const { default: Booster } = await vite.ssrLoadModule('/src/games/RpgBoosterOuverture.jsx');
    const doc = (element) => new JSDOM(renderToStaticMarkup(element)).window.document;
    const art = (carte) => `/cartes/${typeof carte === 'string' ? carte : carte.id}.jpg`;
    const ids = ['chien-du-guet', 'feriel', 'armure-de-cendres'];
    const atelier = doc(React.createElement(Atelier, { artUrl: art, onEnregistrer: () => {}, onAnnuler: () => {} }));
    const souk = doc(React.createElement(Booster, { ouverture: { cartes: ids.map((id) => ({ id })) }, cardArt: art, onFermer: () => {} }));
    for (const id of ids) {
      const textes = [atelier.querySelector(`.rpg-atelier__carte[data-card-id="${id}"] .rpg-atelier__carte-art`), souk.querySelector(`.rpg-souk__carte[data-card-id="${id}"]`)]
        .map((face) => { assert.ok(face?.querySelector('img'), id); return face.querySelector('.rpg-face-moderne').textContent; });
      assert.equal(textes[0], textes[1], id);
    }
    const guide = doc(React.createElement(Guide, { cardArt: art, onExit: () => {} }));
    const exemples = guide.querySelectorAll('.rpg-card-guide__example');
    assert.ok(exemples.length);
    for (const face of exemples) assert.ok(face.querySelector('img') && face.querySelector('.rpg-face-moderne'));
  } finally { await vite.close(); }
});

test('la couleur suit les éléments : les hybrides en gardent deux, dans l’ordre canonique', () => {
  const couleur = (element) => CARD_FRAME_COLORS[element].color;
  for (const element of RPG_ELEMENTS) assert.deepEqual(couleursSablier({ kind: 'arme', element }), [couleur(element), couleur(element)]);
  assert.deepEqual(couleursSablier({ kind: 'creature', colors: ['sable', 'braise'] }), [couleur('braise'), couleur('sable')]);
  assert.deepEqual(couleursSablier({ kind: 'creature', colors: ['sable', 'braise'] }), couleursSablier({ kind: 'creature', colors: ['braise', 'sable'] }));
  const dessin = (carte, options) => decodeURIComponent(cadresSablier(carte, options).table);
  assert.ok(dessin({ kind: 'creature', element: 'eau' }).includes(couleur('eau')));
  assert.notEqual(dessin({ kind: 'creature', element: 'eau' }), dessin({ kind: 'creature', element: 'eau' }, { ecu: true }), 'un Défenseur a sa silhouette');
  assert.equal(cadresSablier({ kind: 'creature', element: 'eau' }), cadresSablier({ kind: 'creature', element: 'eau' }), 'un même dessin est partagé');
});

test('le cadre suit l’illustration dans les faces du jeu, sans intercepter les interactions', () => {
  const duel = lire('RpgDuelPage.jsx');
  for (const art of ['cardArt(carte)} alt={`Illustration de ${carte.name}`}', 'estEnFurie ? cardArtFurie(carte) : ', 'className="rpg-mulligan__img"', 'className="rpg-hand__img"', 'className="rpg-card__img"']) {
    const start = duel.indexOf(art);
    const frame = duel.indexOf('<RpgCadreCarte carte={carte}', start);
    assert.ok(start >= 0 && frame > start && frame - start < 300, art);
  }
  assert.match(lire('rpg-carte-moderne.css'), /\.rpg-face-moderne \{[^}]*z-index: 1;[^}]*pointer-events: none;/);
});

test('les anciens fichiers de cadres de cartes sont supprimés', async () => {
  const { existsSync } = await import('node:fs');
  for (const chemin of ['public/Cadre arme.svg', 'public/Cadre créature.svg', 'public/Cadre créatures Ascension.svg', 'public/Cadre sorts.svg', 'src/games/assets/cadre-arme.svg', 'src/games/assets/cadre-creature.svg', 'src/games/assets/cadre-sorts.svg']) {
    assert.equal(existsSync(new URL(`../${chemin}`, import.meta.url)), false, chemin);
  }
});

test('les vues de secours passent par le composant de cadre', () => {
  const reserve = lire('RpgReserveAscension.jsx');
  assert.match(reserve, /rpg-ascension-preview-fallback-art[\s\S]*?<img[^>]+\/><RpgCadreCarte carte=\{carte\} \/>/);
  assert.match(reserve, /rpg-ascension-ritual-art[\s\S]*?<img[^>]+\/><RpgFaceCarte carte=\{carte\} \/>/);
  assert.match(reserve, /rpg-ascension-card-fallback[\s\S]*?<img[^>]+\/><RpgCadreCarte carte=\{c\} \/>/);
  assert.equal((lire('RpgDuelPage.jsx').match(/<img src=\{cardArt\(terrain\.carteId\)\} alt="" \/>\s*<RpgCadreCarte carte=\{carte\} table \/>/g) ?? []).length, 2);
});

test('le sort joué ne montre plus de fiche ; la miniature de cimetière prend la silhouette de table', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const doc = (element) => new JSDOM(renderToStaticMarkup(element)).window.document;
    for (const camp of ['joueur', 'sorcier']) {
      const fiche = doc(React.createElement(RPG_RENDU_MOBA.SpellAnnouncement, {
        annonce: { carteId: 'trait-de-braise', cible: { nom: 'Cible' } }, camp,
      }));
      assert.equal(fiche.querySelector('img, .rpg-spell-played'), null);
      assert.match(fiche.querySelector('.sr-only[role="status"]').textContent, /Trait de braise.*Cible/i);
    }
    for (const id of ['trait-de-braise', 'sabre-maudit', 'chien-du-guet', 'feriel']) {
      const pile = doc(React.createElement(RPG_RENDU_MOBA.CardPile, { count: 1, label: 'Cimetière', variant: 'graveyard', topCard: id, onClick: () => {} }));
      const face = pile.querySelector('.rpg-card-pile__card--top');
      assert.equal(face.dataset.cardId, id);
      assert.ok(face.querySelector(':scope > img'));
      assert.ok(face.querySelector(":scope > img + .rpg-face-moderne[data-cadre='table']"), id);
      assert.equal(pile.querySelector('[role="button"]').getAttribute('tabindex'), '0');
    }
  } finally { await vite.close(); }
});
