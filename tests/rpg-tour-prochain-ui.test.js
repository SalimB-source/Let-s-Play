import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

async function avecTable(callback) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(k => [k, Object.getOwnPropertyDescriptor(globalThis, k)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: dom.window.navigator });
  dom.window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const root = createRoot(document.getElementById('root'));
  const click = async element => { assert.ok(element, 'bouton présent'); assert.notEqual(element.disabled, true); await act(async () => element.dispatchEvent(new window.MouseEvent('click', { bubbles: true }))); };
  try { await callback({ vite, root, click }); }
  finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const key of keys) { if (previous[key]) Object.defineProperty(globalThis, key, previous[key]); else delete globalThis[key]; }
  }
}

test('détail Conquête : prochain étage en premier, reprises et fin de tour sans altérer la progression', async () => avecTable(async ({ vite, root, click }) => {
  const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
  const { RPG_STORY_TOURS } = await vite.ssrLoadModule('/src/games/rpgStoryTours.js');
  const { sauverProgressionHistoire, chargerProgressionHistoire } = await vite.ssrLoadModule('/src/games/rpgStory.js');
  const tour = RPG_STORY_TOURS[0];
  window.HTMLElement.prototype.scrollIntoView = function () {};
  window.HTMLElement.prototype.scrollTo = function () {};
  for (const nombre of [0, 2, tour.etages.length]) {
    await act(async () => root.render(null));
    sauverProgressionHistoire({ version: 3, etagesVaincus: tour.etages.slice(0, nombre).map(e => e.id) });
    await act(async () => root.render(React.createElement(Page, { key: nombre })));
    const avant = JSON.stringify(chargerProgressionHistoire());
    await click(document.querySelector('[aria-label="Jouer en Conquête"]'));
    await click(document.querySelector(`[data-tour="${tour.id}"]`));
    const panneau = document.querySelector('.rpg-tour-etages');
    assert.ok(panneau);
    const fiche = panneau.querySelector('.rpg-etage-fiche');
    if (nombre < tour.etages.length) {
      assert.equal(fiche.dataset.etageFiche, tour.etages[nombre].id, 'la page s’ouvre sur le prochain défi');
      assert.match(fiche.textContent, new RegExp(`ÉTAGE ${nombre + 1} / ${tour.etages.length} · PROCHAIN DÉFI`));
      assert.match(fiche.textContent, /Première victoire/);
      assert.match(fiche.querySelector('button').textContent, /Jouer cet étage/);
    } else {
      assert.doesNotMatch(fiche.textContent, /PROCHAIN DÉFI/, 'aucun faux prochain défi après conquête');
      assert.match(panneau.textContent, /Tour conquise/);
      assert.match(fiche.querySelector('.rpg-etage-fiche__jouer').textContent, /Rejouer/);
    }
    const etages = [...panneau.querySelectorAll('[data-etage]')];
    assert.equal(etages.length, tour.etages.length);
    etages.forEach((el, index) => {
      assert.equal(el.classList.contains('is-locked'), index > nombre, 'verrouillage existant conservé');
      assert.equal(el.classList.contains('is-cleared'), index < nombre);
      const miniature = el.querySelector('[data-etage-miniature] img');
      assert.ok(miniature, 'chaque étage, même verrouillé ou conquis, porte une illustration');
      assert.equal(miniature.alt, '');
      assert.equal(miniature.getAttribute('loading'), 'lazy');
      assert.equal(miniature.getAttribute('draggable'), 'false');
      assert.equal(el.querySelector('[data-etage-miniature]').dataset.etageMiniature, tour.etages[index].id);
    });
    if (nombre === 0) {
      await click(etages.at(-1));
      assert.equal(fiche.dataset.etageFiche, tour.etages.at(-1).id, 'un étage verrouillé se consulte');
      assert.equal(fiche.querySelector('button').disabled, true, 'sans pouvoir être joué');
      await click(etages.at(-1));
      assert.equal(document.querySelector('[data-chargement-etage]'), null, 'un second appui ne force pas le verrou');
    }
    assert.equal(JSON.stringify(chargerProgressionHistoire()), avant);
    if (nombre === 2) {
      const planifier = window.setTimeout;
      let finirChargement;
      window.setTimeout = (fn, delai, ...args) => delai === 3000 ? (finirChargement = fn, 987654) : planifier(fn, delai, ...args);
      try {
        await click(panneau.querySelector(`[data-etage="${tour.etages[nombre].id}"] .rpg-etage__image img`));
        assert.ok(document.querySelector(`[data-dialogue-gardien="${tour.etages[nombre].id}"]`), 'le gardien parle avant son premier duel');
        await click(document.querySelector('[data-gardien-passer]'));
        assert.ok(document.querySelector(`[data-chargement-etage="${tour.etages[nombre].id}"]`));
        assert.equal(document.querySelector('.rpg-battle[data-scene="duel"]'), null, 'aucun duel avant le chargement');
        const { recitConquete, ...reste } = chargerProgressionHistoire();
        assert.deepEqual(recitConquete.gardiensVus, [tour.etages[nombre].id], 'il ne se répétera pas');
        assert.deepEqual(reste.etagesVaincus, JSON.parse(avant).etagesVaincus);
        assert.equal(typeof finirChargement, 'function');
        await act(async () => finirChargement());
      } finally { window.setTimeout = planifier; }
      assert.ok(document.querySelector('.rpg-battle[data-scene="duel"]'));
      assert.match(document.querySelector('.rpg-duel-nav__story-floor').textContent, new RegExp(tour.etages[nombre].nom));
      assert.deepEqual(chargerProgressionHistoire().etagesVaincus, JSON.parse(avant).etagesVaincus, 'lancer le duel ne marque pas sa victoire');
    } else {
      if (nombre === 0) {
        const image = etages[0].querySelector('.rpg-etage__image img');
        await act(async () => image.dispatchEvent(new window.Event('error')));
        assert.ok(image.src.endsWith(`/sablier-tours/${tour.miniature}`), 'repli sur la peinture de la tour sans boucle');
        await act(async () => image.dispatchEvent(new window.Event('error')));
        assert.equal(image.hidden, true);
        assert.ok(etages[0].querySelector('.rpg-etage__numero'), 'le numéro reste visible même sans réseau');
      }
      await click(document.querySelector('.rpg-story__back'));
      assert.ok(document.querySelector('.rpg-atlas'));
    }
  }
}));
