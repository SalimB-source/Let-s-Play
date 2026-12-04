import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

// Vérifie les vrais portraits et les jauges de la page, après synchronisation
// comme après un soin : pas seulement le calcul du seuil.
test('Duel/PvP : avatar et vie clignotent ensemble entre 1 et 9 PV, jamais à 10 ni après la victoire', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const saved = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  let root;
  try {
    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, rng: () => .99 });
    Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
    for (const camp of ['joueur', 'sorcier']) d[camp].manaChoixEnAttente = false;
    root = createRoot(document.getElementById('root'));
    let seq = 0;
    for (const [joueur, sorcier] of [[25, 25], [10, 9], [9, 10], [1, 9], [10, 25], [9, 1], [0, 9]]) {
      d.joueur.pv = joueur; d.sorcier.pv = sorcier;
      await act(async () => root.render(React.createElement(Page, { pvp: { vue: structuredClone(d), seq: ++seq, code: 'ALERTE', onQuitter() {} } })));
      for (const [camp, pv] of [['joueur', joueur], ['ennemi', sorcier]]) {
        const plate = document.querySelector(`.rpg-wizard-plate--${camp}`);
        assert.ok(plate);
        const danger = joueur > 0 && sorcier > 0 && pv < 10;
        assert.equal(Boolean(plate.querySelector('.rpg-avatar-alerte-vie')), danger, `${camp} ${pv} PV : portrait`);
        assert.equal(Boolean(plate.querySelector('.rpg-jauge-vie.is-danger')), danger, `${camp} ${pv} PV : jauge`);
        assert.ok(plate.querySelector('.rpg-wizard-plate__avatar img'), 'le portrait reste présent');
      }
    }
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  }
});
