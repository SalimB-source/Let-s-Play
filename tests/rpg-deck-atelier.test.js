import React, { act } from 'react';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const css = lire('../src/games/rpg-deck-atelier.css');
const source = lire('../src/games/RpgDeckAtelier.jsx');

async function avecPage(callback, { mobile = false } = {}) {
  const dom = new JSDOM('<!doctype html><html lang="fr"><body><div id="root"></div></body></html>', { url: 'http://localhost/', pretendToBeVisual: true });
  dom.window.matchMedia = () => ({ matches: mobile, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  const cles = ['window', 'document', 'navigator', 'HTMLElement', 'Node', 'Element', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(cles.map((cle) => [cle, Object.getOwnPropertyDescriptor(globalThis, cle)]));
  for (const cle of cles) Object.defineProperty(globalThis, cle, { configurable: true, writable: true, value: cle.startsWith('IS_') ? true : cle === 'window' ? dom.window : dom.window[cle] });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const { createRoot } = await import('react-dom/client');
  const root = createRoot(document.getElementById('root'));
  const outils = {
    vite,
    rendre: (element) => act(async () => root.render(element)),
    $: (selecteur) => document.querySelector(selecteur),
    $$: (selecteur) => [...document.querySelectorAll(selecteur)],
    clic: async (element) => {
      assert.ok(element, 'élément présent');
      assert.notEqual(element.disabled, true, `${element.textContent} est actif`);
      await act(async () => element.click());
    },
    ecrire: (champ, valeur) => act(async () => {
      const proto = champ.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement : window.HTMLInputElement;
      Object.getOwnPropertyDescriptor(proto.prototype, 'value').set.call(champ, valeur);
      champ.dispatchEvent(new window.Event('input', { bubbles: true }));
    }),
  };
  try { await callback(outils); } finally {
    await act(async () => root.unmount());
    await vite.close();
    dom.window.close();
    for (const cle of cles) { if (avant[cle]) Object.defineProperty(globalThis, cle, avant[cle]); else delete globalThis[cle]; }
  }
}

const carteDe = (id) => document.querySelector(`.rpg-atelier__carte[data-card-id="${id}"]`);
const ligneDe = (id) => document.querySelector(`.rpg-atelier__ligne[data-card-id="${id}"]`);
const total = () => document.querySelector('.rpg-atelier__state .rpg-atelier__total b').textContent;
const parTexte = (selecteur, texte) => [...document.querySelectorAll(selecteur)].find((e) => e.textContent.trim() === texte);

test('les seuils de la vue unique sont les mêmes dans la page et la feuille de style', () => {
  const seuil = source.match(/const UNE_VUE = '([^']+)'/)[1];
  assert.ok(css.includes(`@media ${seuil} {`));
  assert.match(css, /\[data-mobile-view="cartes"\] \.rpg-atelier__deck,\s*\.rpg-atelier\[data-mobile-view="deck"\] \.rpg-atelier__biblio \{ display: none; \}/);
  assert.match(css, /safe-area-inset-bottom/);
});

test('les commandes sont sous la carte, et une carte prise est grisée', () => {
  assert.match(css, /\.rpg-atelier__carte-commandes \{[^}]*height: 44px;/);
  assert.match(css, /\.rpg-atelier__carte\.is-picked \.rpg-atelier__carte-art \{ filter: grayscale\(1\)/);
  assert.match(css, /\.rpg-atelier__carte-art\s*\{[^}]*aspect-ratio: 3 \/ 4;/);
  assert.doesNotMatch(source, /onContextMenu=/, 'le clic droit ne retire jamais de carte');
});

test('atelier : ajouter, retirer, consulter, sans toucher au deck par erreur', async () => avecPage(async ({ vite, rendre, clic, $, $$ }) => {
  const { default: Atelier } = await vite.ssrLoadModule('/src/games/RpgDeckAtelier.jsx');
  const { collectionJoueur } = await vite.ssrLoadModule('/src/games/rpgCollection.js');
  const { cardById, cardCost } = await vite.ssrLoadModule('/src/games/rpgCards.js');
  const apercus = [];
  await rendre(React.createElement(Atelier, {
    collection: collectionJoueur(), artUrl: (id) => `/${id}.jpg`, onOpenCardPreview: (c) => apercus.push(c.id),
    onEnregistrer: () => ({ ok: true }), onAnnuler() {},
  }));
  assert.equal($$('.rpg-atelier__toolbar .rpg-atelier__toggle--pip svg.rpg-emblem').length, 5);
  assert.equal($('.rpg-atelier__carte.is-locked'), null, 'seules les cartes possédées au départ');

  await clic(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-ouvrir'));
  assert.deepEqual(apercus, ['chien-du-guet']);
  assert.equal(total(), '0', 'consulter n’ajoute pas');
  assert.equal(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-retrait'), null);

  await clic(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-ajout'));
  assert.ok(carteDe('chien-du-guet').classList.contains('is-picked'));
  assert.equal(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-nombre').textContent, '1/3');
  await clic(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-ajout'));
  assert.equal(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-ajout').disabled, false,
    'une troisième copie ordinaire est permise');
  await clic(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-ajout'));
  assert.equal(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-ajout').disabled, true, 'quota respecté');
  assert.equal(ligneDe('chien-du-guet').querySelector('.rpg-atelier__ligne-qte').textContent, '3');

  const chere = $$('.rpg-atelier__carte').find((e) => cardCost(cardById(e.dataset.cardId)) >= 4 && cardById(e.dataset.cardId).kind === 'creature');
  await clic(chere.querySelector('.rpg-atelier__carte-ajout'));
  const couts = $$('[data-groupe="creature"] .rpg-atelier__ligne').map((e) => cardCost(cardById(e.dataset.cardId)));
  assert.deepEqual(couts, [...couts].sort((a, b) => a - b), 'chaque famille est triée par coût');

  await clic(ligneDe('chien-du-guet').querySelector('.rpg-atelier__ligne-compte button'));
  await clic(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-retrait'));
  await clic(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-retrait'));
  assert.equal(ligneDe('chien-du-guet'), null);
  assert.equal(carteDe('chien-du-guet').classList.contains('is-picked'), false);
}));

test('atelier : filtres, recherche sans accent et cartes injouables à la demande', async () => avecPage(async ({ vite, rendre, clic, ecrire, $, $$ }) => {
  const { default: Atelier } = await vite.ssrLoadModule('/src/games/RpgDeckAtelier.jsx');
  const { RPG_DUEL_CARDS, cardColors, carteJouableSansTerrain } = await vite.ssrLoadModule('/src/games/rpgCards.js');
  const { familleCarteAtelier } = await vite.ssrLoadModule('/src/games/rpgAtelierLecture.js');
  const cartes = RPG_DUEL_CARDS.filter(carteJouableSansTerrain);
  const sable = cartes.find((c) => cardColors(c).join() === 'sable');
  const neige = cartes.find((c) => cardColors(c).join() === 'neige');
  const eau = cartes.find((c) => cardColors(c).join() === 'eau');
  await rendre(React.createElement(Atelier, {
    cardIdsInitiaux: [sable.id, neige.id], collection: [sable.id, neige.id, eau.id], onEnregistrer() {}, onAnnuler() {},
  }));
  const ids = () => $$('.rpg-atelier__cartes [data-card-id]').map((e) => e.dataset.cardId);
  assert.deepEqual(ids().sort(), [sable.id, neige.id].sort(), 'un deck à deux éléments cache le troisième');
  await clic($('.rpg-atelier__toggle--eau'));
  assert.deepEqual(ids(), [eau.id], 'sauf si le joueur demande cet élément');
  await clic($('.rpg-atelier__toggle--eau'));

  await clic($('.rpg-atelier__toggle--filtres'));
  await clic($('.rpg-atelier__voir-tout input'));
  assert.equal(ids().length, cartes.length);
  assert.ok(carteDe('kraken').querySelector('.rpg-atelier__carte-ajout').disabled);
  assert.equal(Boolean(parTexte('#rpg-atelier-filtres-avances button', 'Magies')), cartes.some((c) => familleCarteAtelier(c) === 'magie'), 'pas de filtre sans carte');
  for (const [libelle, famille] of [['Sites', 'site'], ['Armes', 'arme']]) {
    await clic(parTexte('#rpg-atelier-filtres-avances button', libelle));
    assert.ok(ids().length > 0 && ids().every((id) => familleCarteAtelier(cartes.find((c) => c.id === id)) === famille), libelle);
  }
  assert.equal($('.rpg-atelier__toggle--filtres').textContent, 'Filtres (2)');
  await clic(parTexte('#rpg-atelier-filtres-avances button', 'Tous'));
  const accent = cartes.find((c) => /[éèêàâîôû]/i.test(c.name));
  await ecrire($('.rpg-atelier__search input'), accent.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toUpperCase());
  assert.ok(ids().includes(accent.id));
  await clic($('.rpg-atelier__search-clear'));
  await clic(parTexte('#rpg-atelier-filtres-avances button', 'Tout effacer'));
  assert.equal($('.rpg-atelier__toggle--filtres').textContent, 'Filtres');
  assert.equal(ids().length, 2);
}));

test('téléphone : deux vues, défilement gardé, nom proposé et refus affiché', async () => avecPage(async ({ vite, rendre, clic, $, $$ }) => {
  const { default: Atelier } = await vite.ssrLoadModule('/src/games/RpgDeckAtelier.jsx');
  const enregistres = [];
  let refuser = true;
  let quitte = 0;
  await rendre(React.createElement(Atelier, {
    cardIdsInitiaux: ['chien-du-guet'], collection: ['chien-du-guet', 'ashigaru-des-braises'],
    onEnregistrer: (deck) => { if (refuser) return { ok: false, raison: 'Échec de synchronisation' }; enregistres.push(deck); return { ok: true }; },
    onAnnuler: () => { quitte += 1; },
  }));
  const vue = () => $('.rpg-atelier').dataset.mobileView;
  $('.rpg-atelier__cartes').scrollTop = 190;
  await clic($('.rpg-atelier__mobile-deck'));
  assert.equal(vue(), 'deck');
  $('.rpg-atelier__liste').scrollTop = 120;
  await clic($('.rpg-atelier__mobile-deck'));
  assert.equal(vue(), 'cartes');
  assert.equal($('.rpg-atelier__cartes').scrollTop, 190);
  await clic($('.rpg-atelier__mobile-deck'));
  assert.equal($('.rpg-atelier__liste').scrollTop, 120);

  const sauver = $('.rpg-atelier__mobile-sauver');
  sauver.focus();
  await clic(sauver);
  assert.equal(document.activeElement, $('.rpg-atelier__nommage input'));
  assert.equal($$('.rpg-atelier__nommage-suggestions button').length, 3, 'trois noms tirés des cartes');
  await act(async () => document.activeElement.dispatchEvent(new window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
  assert.equal($('.rpg-atelier__nommage'), null);
  assert.equal(document.activeElement, sauver, 'le focus revient');
  await clic(sauver);
  await clic($('.rpg-atelier__nommage .rpg-atelier__principal'));
  assert.match($('.rpg-atelier__nommage [role="alert"]').textContent, /Échec de synchronisation/);
  refuser = false;
  await clic($('.rpg-atelier__nommage .rpg-atelier__principal'));
  assert.deepEqual(enregistres[0].cardIds, ['chien-du-guet']);

  await clic($('.rpg-atelier__retour'));
  assert.equal(quitte, 1, 'rien n’a changé : la sortie est directe');
}, { mobile: true }));

test('un changement non enregistré demande confirmation ; un deck déjà nommé s’enregistre d’un geste', async () => avecPage(async ({ vite, rendre, clic, $ }) => {
  const { default: Atelier } = await vite.ssrLoadModule('/src/games/RpgDeckAtelier.jsx');
  const enregistres = [];
  let quitte = 0;
  await rendre(React.createElement(Atelier, {
    deckInitial: { id: 'm1', nom: 'Mes chiens', cardIds: ['chien-du-guet'] }, collection: ['chien-du-guet'],
    onEnregistrer: (deck) => { enregistres.push(deck); return { ok: true }; }, onAnnuler: () => { quitte += 1; },
  }));
  await clic(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-ajout'));
  await clic($('.rpg-atelier__retour'));
  assert.equal(quitte, 0);
  await clic(parTexte('.rpg-atelier__quitter button', 'Continuer le deck'));
  await clic($('.rpg-atelier__btn-done'));
  assert.equal($('.rpg-atelier__nommage'), null);
  assert.deepEqual([enregistres[0].id, enregistres[0].nom, enregistres[0].cardIds.length], ['m1', 'Mes chiens', 2]);
  await clic($('.rpg-atelier__retour'));
  await clic(parTexte('.rpg-atelier__quitter button', 'Quitter'));
  assert.equal(quitte, 1);
}));

test('création : deux gestes donnent un deck prêt à jouer', async () => avecPage(async ({ vite, rendre, clic, ecrire, $, $$ }) => {
  const { default: Creation } = await vite.ssrLoadModule('/src/games/RpgDeckCreation.jsx');
  const { collectionJoueur } = await vite.ssrLoadModule('/src/games/rpgCollection.js');
  const { cardById, cardColors } = await vite.ssrLoadModule('/src/games/rpgCards.js');
  const props = { collection: collectionJoueur(), onEnregistrer: () => ({ ok: true }), onAnnuler() {} };
  await rendre(React.createElement(Creation, { key: 'a', ...props }));
  const composer = () => $('.rpg-depart__pied .rpg-atelier__principal');
  assert.equal(composer().disabled, true, 'il faut un élément');
  await clic($('.rpg-depart__element--sable'));
  await clic(composer());
  assert.equal(total(), '30');
  assert.equal($('.rpg-atelier__verdict').textContent, 'Deck prêt à jouer');
  assert.equal($('.rpg-atelier').dataset.mobileView, 'deck');
  assert.ok($$('.rpg-atelier__ligne').every((e) => cardColors(cardById(e.dataset.cardId)).every((c) => c === 'sable')));
  await clic($('.rpg-atelier__retour'));
  assert.ok($('.rpg-atelier__quitter'), 'un deck composé et non enregistré ne se perd pas en silence');

  // Un élément trop court dans la collection de départ est complété par un second.
  await rendre(React.createElement(Creation, { key: 'eau', ...props }));
  await clic($('.rpg-depart__element--eau'));
  await clic(composer());
  assert.equal($('.rpg-atelier__verdict').textContent, 'Deck prêt à jouer');

  // Deck vide : les éléments choisis filtrent, puis « Compléter » garde les cartes du joueur.
  await rendre(React.createElement(Creation, { key: 'b', ...props }));
  for (const e of ['eau', 'braise', 'sable']) await clic($(`.rpg-depart__element--${e}`));
  assert.deepEqual($$('.rpg-depart__element.is-on').map((e) => e.textContent), ['Braise', 'Sable'].sort((a, b) => $$('.rpg-depart__element').findIndex((x) => x.textContent === a) - $$('.rpg-depart__element').findIndex((x) => x.textContent === b)), 'le troisième remplace le plus ancien');
  await clic($('.rpg-depart__pied .rpg-atelier__secondaire'));
  assert.equal($$('.rpg-atelier__toolbar .rpg-atelier__toggle--pip.is-on').length, 2);
  await clic(carteDe('chien-du-guet').querySelector('.rpg-atelier__carte-ajout'));
  await clic($('.rpg-atelier__actions .rpg-atelier__completer'));
  assert.equal(total(), '30');
  assert.ok(ligneDe('chien-du-guet'));
  const autre = $$('.rpg-atelier__carte:not(.is-picked) .rpg-atelier__carte-ajout')[0];
  await clic(autre);
  assert.equal(total(), '30');
  assert.match($('.rpg-atelier__statut').textContent, /Deck plein/);

  // L'idée écrite règle les choix du dessus.
  await rendre(React.createElement(Creation, { key: 'c', ...props }));
  await ecrire($('#rpg-assistant-demande'), 'un deck amazigh du désert, très rapide, avec des armes');
  assert.equal($('.rpg-depart__element--sable').getAttribute('aria-pressed'), 'true');
  assert.equal($('[data-style="aggro"]').getAttribute('aria-pressed'), 'true');
  assert.match($('.rpg-depart__lecture').textContent, /Amazighs.*armes/);
}));

test('completerDeck ne retire rien et reste dans deux éléments', async () => {
  const { completerDeck } = await import('../src/games/rpgDeckAuto.js');
  const { RPG_DUEL_CARDS, cardById, cardColors, cardCopyLimit, carteJouableSansTerrain } = await import('../src/games/rpgCards.js');
  const { rpgValiderDeckMaison } = await import('../src/games/rpgDeckBuilder.js');
  const catalogue = { cartes: RPG_DUEL_CARDS.filter(carteJouableSansTerrain), couleursDe: cardColors, limiteDe: cardCopyLimit };
  const base = ['chien-du-guet', 'chien-du-guet'];
  const { cardIds } = completerDeck({ cardIds: base, catalogue });
  assert.deepEqual(cardIds.slice(0, 2), base);
  assert.equal(cardIds.filter((id) => id === 'chien-du-guet').length, 2, 'quota respecté');
  assert.deepEqual(rpgValiderDeckMaison(cardIds), { ok: true, raisons: [] });

  // Trop peu de cartes Sable : un second élément complète.
  const sables = catalogue.cartes.filter((c) => cardColors(c).join() === 'sable').slice(0, 3).map((c) => c.id);
  const braises = catalogue.cartes.filter((c) => cardColors(c).join() === 'braise').slice(0, 30).map((c) => c.id);
  const mixte = completerDeck({ cardIds: [sables[0]], catalogue, collection: [...sables, ...braises] });
  assert.equal(mixte.cardIds.length, 30);
  assert.deepEqual([...new Set(mixte.cardIds.flatMap((id) => cardColors(cardById(id))))].sort(), ['braise', 'sable']);

  // Trois éléments : rien à compléter sans décision du joueur.
  const trois = ['sable', 'eau', 'neige'].map((e) => catalogue.cartes.find((c) => cardColors(c).join() === e).id);
  assert.deepEqual(completerDeck({ cardIds: trois, catalogue }).cardIds, trois);
});

test('catalogue et fiche de deck : la carte s’ouvre au clic, sans grossir au survol', () => {
  const menu = lire('../src/games/RpgDuelPage.jsx');
  assert.match(menu, /renderCatalogueFace=\{\(carte, etat\) => <CatalogueCardFace/);
  assert.match(menu, /className="rpg-deck-list__ouvrir"[^>]*onClick=\{\(\) => onOpenCardPreview\?\.\(carte\)\}/);
  assert.doesNotMatch(menu, /onMouseEnter=\{\(event\) => onHoverCard\?\.\(carte, event\)\}/);
  const cssCatalogue = lire('../src/games/rpg-battle.css');
  const survol = cssCatalogue.match(/\.rpg-card-catalogue__card:hover,\s*\.rpg-card-catalogue__card:focus-within\s*\{([^}]*)\}/)?.[1];
  assert.ok(survol);
  assert.doesNotMatch(survol, /transform|scale|zoom:/);
  assert.doesNotMatch(cssCatalogue.match(/\.rpg-deck-list li:hover img\s*\{([^}]*)\}/)?.[1] ?? '', /transform|scale/);
});
