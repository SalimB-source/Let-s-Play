import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('carte agrandie en partie : la carte, ses mots-clés définis, et aucune autre explication', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { HoverCardPreview } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RPG_DUEL_CARDS, cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const { texteSurCarte } = await vite.ssrLoadModule('/src/games/rpgTexteCarte.js');
    const rendre = (props) => new JSDOM(renderToStaticMarkup(React.createElement(HoverCardPreview, { variante: 'appui-long', motsClesSeuls: true, ...props }))).window.document;

    for (const carte of RPG_DUEL_CARDS) {
      const doc = rendre({ carte });
      assert.ok(doc.querySelector('.rpg-hover-card-preview__face'), carte.id);
      assert.equal(doc.querySelector('.rpg-hover-card-preview__rules, .rpg-hover-card-preview__name, .rpg-regle-details'), null, carte.id);
      const titres = [...doc.querySelectorAll('.rpg-mots-cles__encadre dt')].map((dt) => dt.textContent.toLowerCase());
      for (const mot of (texteSurCarte(carte).motsCles || '').split(', ').filter(Boolean)) {
        assert.ok(titres.some((titre) => titre.startsWith(mot.toLowerCase().split(' ')[0])), `${carte.id} : « ${mot} » écrit sur la carte sans définition`);
      }
      for (const dd of doc.querySelectorAll('.rpg-mots-cles__encadre dd')) {
        assert.ok(dd.textContent.length > 10 && dd.textContent.length <= 200, `${carte.id} : ${dd.textContent}`);
      }
      // Dès deux mots-clés, chaque côté de la carte en porte, dans l'ordre écrit.
      const parCote = ['gauche', 'droite'].map((cote) => doc.querySelectorAll(`.rpg-mots-cles__cote--${cote} dt`).length);
      if (titres.length > 1) assert.ok(parCote[0] > 0 && parCote[1] > 0, `${carte.id} : ${parCote}`);
      assert.equal(parCote[0] + parCote[1], titres.length, carte.id);
      // Un Site montre ses PV dans le bouclier, sans attaque ; une Structure,
      // intouchable, n'a ni PV ni attaque.
      if (carte.kind === 'site') {
        assert.equal(doc.querySelector('.rpg-card__foot > .rpg-card__pt .rpg-stat-value')?.textContent, carte.structure ? undefined : String(carte.site.pv), carte.id);
        assert.equal(Boolean(doc.querySelector('.rpg-card__foot > .rpg-card__stat--atk')), false, carte.id);
      }
    }
    // Une Structure explique ses quatre niveaux, avec le prix des suivants.
    const niveaux = [...rendre({ carte: cardById('tribut-des-cryptes') }).querySelectorAll('.rpg-structure-niveaux li')];
    assert.deepEqual(niveaux.map((li) => li.querySelector('em')?.textContent ?? ''), ['', '1', '3', '5', '8', '12']);
    // Une carte sans mot-clé reste seule, sans colonne vide.
    const muette = RPG_DUEL_CARDS.find((c) => c.kind === 'creature' && !rendre({ carte: c }).querySelector('.rpg-mots-cles__encadre'));
    if (muette) assert.equal(rendre({ carte: muette }).querySelector('.rpg-mots-cles'), null);
  } finally { await vite.close(); }
});
