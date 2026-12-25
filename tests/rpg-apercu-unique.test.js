import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const lire = (nom) => readFileSync(new URL(`../src/games/${nom}`, import.meta.url), 'utf8');

test('toutes les fiches de carte sont l’aperçu centré de la partie', () => {
  const page = lire('RpgDuelPage.jsx');
  const fiche = page.slice(page.indexOf('function ApercuCarteCatalogue('), page.indexOf('Le mulligan : la main de départ'));
  assert.match(fiche, /className="rpg-card-peek rpg-card-peek--catalogue rpg-card-peek--centree"/);
  assert.match(fiche, /surface=\{surface\} motsClesSeuls \/>/);
  // L'achat et l'illustration alternative restent au pied, et un clic n'y ferme rien.
  assert.match(fiche, /rpg-card-peek__pied" onClick=\{\(event\) => event\.stopPropagation\(\)\}[\s\S]*<VitrineIllustration[\s\S]*<RpgCatalogueAchat/);
  assert.match(lire('RpgCoffretBienvenue.jsx'), /data-card-id=\{carte\.id\}/);
});

test('réserve d’Ascension et atelier Conquête ouvrent ce même aperçu', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { default: Reserve } = await vite.ssrLoadModule('/src/games/RpgReserveAscension.jsx');
    const { default: Atelier } = await vite.ssrLoadModule('/src/games/RpgMobaDeckEditor.jsx');
    const rendre = (composant, props) => new JSDOM(renderToStaticMarkup(React.createElement(composant, props))).window.document;
    const id = 'samourai-du-dragon-rouge';
    const vide = { creatures: [], main: [], reserveAscension: [] };
    const doc = rendre(Reserve, {
      duel: { joueur: { ...vide, reserveAscension: [id] }, sorcier: vide }, cote: 'joueur', disponible: false,
      selection: { apercuId: id, retourFocus: { current: null } }, onInvoquer() {}, HoverCardPreview, notesPourApercu: () => ['Une note.'],
    });
    const fiche = doc.querySelector('.rpg-card-peek--centree');
    assert.ok(fiche.querySelector('.rpg-mots-cles__encadre'), 'mots-clés définis à côté de la carte');
    assert.equal(fiche.querySelector('.rpg-hover-card-preview__name'), null);
    assert.match(fiche.querySelector('.rpg-mots-cles .moba__rule-note').textContent, /Une note\./);
    assert.match(fiche.querySelector('.rpg-mots-cles__recette').textContent, /Rōnin.*Onna-musha.*7/, 'les sacrifices demandés restent lisibles');
    assert.ok(fiche.querySelector('.rpg-card-peek__pied .rpg-ascension-prepare'));

    const atelier = rendre(Atelier, { deck: { cardIds: [], elements: [] }, joueur: 'Vous', onOuvrirCarte() {} });
    assert.match(atelier.querySelector('button.moba__editor-card-art').getAttribute('aria-label'), /^Voir /);
  } finally { await vite.close(); }
});
