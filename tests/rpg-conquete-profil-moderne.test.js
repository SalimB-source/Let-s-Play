import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

test('Conquête et Profil modernes : interactions, accessibilité et conservation de la progression', async (t) => {
  const dom = new JSDOM('<!doctype html><html lang="fr"><body><div id="root"></div></body></html>', {
    url: 'https://example.test/jeu/sablier-de-bab-el',
    pretendToBeVisual: true,
  });
  const keys = ['window', 'document', 'ResizeObserver', 'IS_REACT_ACT_ENVIRONMENT'];
  const saved = Object.fromEntries(keys.map((k) => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.ResizeObserver = class {
    observe() {}
    disconnect() {}
  };
  dom.window.matchMedia = () => ({
    matches: false,
    addListener() {},
    removeListener() {},
    addEventListener() {},
    removeEventListener() {},
  });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  dom.window.scrollTo = () => {};
  const vite = await createServer({
    server: { middlewareMode: true, hmr: false },
    appType: 'custom',
    logLevel: 'silent',
  });
  let root;
  const mount = async (element) => {
    if (root) await act(async () => root.unmount());
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(element));
  };
  const click = async (selector) => {
    const el = document.querySelector(selector);
    assert.ok(el, selector);
    await act(async () => el.click());
    return el;
  };
  try {
    const { default: Navigation } = await vite.ssrLoadModule('/src/games/RpgConqueteNavigation.jsx');
    const { resumeConquete } = await vite.ssrLoadModule('/src/games/rpgConqueteAccueil.js');
    const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
    const { default: Profil } = await vite.ssrLoadModule('/src/games/RpgProfilJoueur.jsx');
    const { profilVide, choisirAvatar, choisirPlateau, choisirEmbleme, renommerProfil, xpTotalDuNiveau } =
      await vite.ssrLoadModule('/src/games/rpgProfil.js');

    await t.test('filtres et consultation d’une tour verrouillée : aucune ouverture implicite', async () => {
      const progression = { etagesVaincus: RPG_STORY_TOURS[0].etages.map((e) => e.id) };
      const bilan = resumeConquete(progression, { toursPayees: [RPG_STORY_TOURS[0].id] });
      const avant = JSON.stringify(bilan);
      const selected = [],
        opened = [];
      await mount(
        React.createElement(Navigation, {
          bilan,
          selection: RPG_STORY_TOURS[1].id,
          onSelect: (id) => selected.push(id),
          onOpen: (id) => opened.push(id),
        }),
      );
      assert.equal(document.querySelectorAll('[data-conquete-selection]').length, RPG_STORY_TOURS.length);
      await click(`[data-conquete-selection="${RPG_STORY_TOURS.at(-1).id}"]`);
      assert.deepEqual(selected, [RPG_STORY_TOURS.at(-1).id]);
      assert.deepEqual(opened, []);
      await click('.rpg-conquete-reprise__action');
      assert.deepEqual(opened, [RPG_STORY_TOURS[1].id]);
      await click('.rpg-conquete-filtres button:nth-child(3)');
      assert.equal(document.querySelectorAll('[data-conquete-selection]').length, 1);
      assert.equal(
        document.querySelector('[data-conquete-selection]').dataset.conqueteSelection,
        RPG_STORY_TOURS[0].id,
      );
      await click('.rpg-conquete-filtres button:nth-child(2)');
      for (const el of document.querySelectorAll('[data-conquete-selection]'))
        assert.ok(bilan.tours.find((t) => t.tour.id === el.dataset.conqueteSelection)?.ouverte);
      assert.equal(JSON.stringify(bilan), avant);
    });

    await t.test('état vide et fin de parcours sans faux prochain défi', async () => {
      await mount(React.createElement(Navigation, { bilan: resumeConquete(null, null), onSelect() {}, onOpen() {} }));
      await click('.rpg-conquete-filtres button:nth-child(3)');
      assert.match(document.querySelector('[role="status"]').textContent, /Aucune tour/);
      const complete = { etagesVaincus: RPG_STORY_TOURS.flatMap((t) => t.etages.map((e) => e.id)) };
      await mount(
        React.createElement(Navigation, { bilan: resumeConquete(complete, null), onSelect() {}, onOpen() {} }),
      );
      assert.equal(document.querySelector('.rpg-conquete-reprise__action'), null);
      assert.match(document.querySelector('.rpg-conquete-reprise').textContent, /Toutes les tours conquises/);
    });

    await t.test('profil : onglets clavier, sélections et retour automatique au terrain du deck', async () => {
      let dernier;
      const pseudos = [];
      function Hote() {
        const [profil, setProfil] = useState(profilVide());
        dernier = profil;
        return React.createElement(Profil, {
          profil,
          nomCompte: 'Amina',
          onChoisirAvatar: (id) => {
            setProfil((p) => choisirAvatar(p, id));
            return true;
          },
          onChoisirEmbleme: (id) => {
            setProfil((p) => choisirEmbleme(p, id));
            return true;
          },
          onChoisirPlateau: (id) => {
            setProfil((p) => choisirPlateau(p, id));
            return true;
          },
          onRenommer: (nom) => {
            pseudos.push(nom);
            setProfil((p) => renommerProfil(p, nom));
            return true;
          },
        });
      }
      await mount(React.createElement(Hote));
      assert.equal(document.querySelectorAll('[role="tabpanel"]:not([hidden])').length, 1);
      await click('[data-profil-avatar="yamina"]');
      assert.equal(dernier.avatar, 'yamina');
      assert.equal(document.querySelector('[data-profil-medaille]').dataset.profilMedaille, 'yamina');
      const tab = document.querySelector('#rpg-profil-onglet-visage');
      await act(async () =>
        tab.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true })),
      );
      assert.equal(document.activeElement.id, 'rpg-profil-onglet-embleme');
      assert.equal(document.querySelector('#rpg-profil-onglet-embleme').getAttribute('aria-selected'), 'true');
      await click('[data-profil-embleme="astre"]');
      assert.equal(dernier.embleme, 'astre');
      await click('#rpg-profil-onglet-table');
      const terrain = document.querySelector('[data-profil-plateau]');
      await click(`[data-profil-plateau="${terrain.dataset.profilPlateau}"]`);
      assert.equal(dernier.plateau, terrain.dataset.profilPlateau);
      await click('[data-profil-plateau-auto]');
      assert.equal(dernier.plateau, null);
      assert.equal(document.querySelectorAll('[role="tabpanel"]:not([hidden])').length, 1);
      assert.deepEqual(pseudos, [], 'les sélections ne renomment pas le profil');
      assert.equal(dernier.xp, 0, 'aucun XP accordé par une personnalisation');
    });

    await t.test('profil : niveau maximal et paquets en attente conservent leurs informations', async () => {
      const p = { ...profilVide(), xp: xpTotalDuNiveau(100), boostersOfferts: 0 };
      let souk = 0;
      await mount(React.createElement(Profil, { profil: p, onOuvrirSouk: () => souk++ }));
      assert.match(document.querySelector('[data-profil-niveau]').textContent, /maximal/);
      assert.equal(document.querySelector('[role="progressbar"]').getAttribute('aria-valuenow'), '0');
      await click('[data-profil-attente-aller]');
      assert.equal(souk, 1);
    });

    await t.test(
      'écran Conquête : sélectionner ne débloque rien, prochain défi et retour restent fonctionnels',
      async () => {
        const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
        await mount(React.createElement(Page));
        await click('[aria-label="Jouer en Conquête"]');
        await click(`[data-conquete-selection="${RPG_STORY_TOURS[1].id}"]`);
        const tour = document.querySelector('.rpg-atlas-fiche__jouer');
        assert.equal(tour.dataset.tour, RPG_STORY_TOURS[1].id);
        assert.equal(tour.disabled, true);
        await click('[aria-label="Recentrer sur mon ascension"]');
        await click('.rpg-atlas-fiche__jouer');
        assert.ok(document.querySelector(`[data-etage="${RPG_STORY_TOURS[0].etages[0].id}"]`));
        assert.equal(document.querySelector(`[data-etage="${RPG_STORY_TOURS[0].etages[1].id}"]`).classList.contains('is-locked'), true);
        assert.equal(document.querySelector('.rpg-tour-etages [role="progressbar"]').getAttribute('aria-valuenow'), '0');
        await click('.rpg-story__back');
        assert.ok(document.querySelector('.rpg-atlas'));
        await click('.rpg-story__reset');
        assert.ok(document.querySelector('[aria-label="Confirmer l’effacement de la progression"]'));
        await click('.rpg-story__reset-confirm .rpg-narrative-button--quiet');
        assert.equal(document.querySelector('.rpg-story__reset-confirm'), null);
      },
    );
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close();
    dom.window.close();
    for (const [k, descriptor] of Object.entries(saved)) {
      if (descriptor) Object.defineProperty(globalThis, k, descriptor);
      else delete globalThis[k];
    }
  }
});
