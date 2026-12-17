import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

/** La fermeture du menu d'actions est animée : le menu se replie (fondu +
 *  échelle) pendant `DUREE_FERMETURE_MENU_ACTIONS` avant de disparaître. */
const attendreRepli = async () => { await act(async () => { await new Promise(resolve => setTimeout(resolve, 220)); }); };

test('les actions de créature restent indépendantes de la carte, même équipée et prisonnière', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  let cardLeft = 2, cardTop = 8;
  const rect = (left, top, width, height) => ({ left, top, width, height, right: left + width, bottom: top + height });
  dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.classList.contains('rpg-battle') || this.classList.contains('card-table')) return rect(0, 0, 320, 240);
    if (this.classList.contains('rpg-card')) return rect(cardLeft, cardTop, 60, 80);
    return rect(0, 0, 0, 0);
  };
  Object.defineProperty(dom.window.HTMLElement.prototype, 'offsetWidth', { configurable: true, get() { return this.classList.contains('rpg-card__effet-menu') ? 128 : 0; } });
  Object.defineProperty(dom.window.HTMLElement.prototype, 'offsetHeight', { configurable: true, get() { return this.classList.contains('rpg-card__effet-menu') ? 58 : 0; } });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const entite = { id: 'salem-1', carteId: 'salem', niveauEvolution: 3, name: 'Salem', atk: 3, pv: 4, pvMax: 4, ready: true };
    let attaques = 0, activations = 0, armes = 0, ferme = 0, pointers = 0;
    root = createRoot(document.getElementById('root'));
    const render = (entity, open = true, dispo = true) => act(async () => root.render(React.createElement('div', { className: 'rpg-battle', onPointerDown: () => pointers++ },
      React.createElement('div', { className: 'card-table' }, React.createElement('div', { className: 'card-row' }, React.createElement(TableCard, { entite: entity, cote: 'joueur', effetMenuOuvert: open, activationDispo: dispo,
        onClick: () => attaques++, onActiver: () => activations++, onFermerMenuEffet: () => ferme++, onInspectWeapon: () => armes++ })) ))));
    for (const entity of [entite, { ...entite, arme: { carteId: 'sabre-maudit', durabilite: 2 }, enCale: { carteId: 'chien-du-guet', name: 'Chien du guet' } }]) {
      await render(entity);
      const carte = document.querySelector('.rpg-card[data-entity-id]');
      const menu = document.querySelector('.rpg-card__effet-menu');
      assert.ok(menu);
      assert.equal(menu.parentElement.className, 'card-table');
      assert.equal(menu.style.left, '4px', 'ne déborde pas à gauche');
      assert.equal(menu.style.top, '98px', 'sous la carte si le bord supérieur manque de place');
      cardLeft = 285; cardTop = 150;
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 35)); });
      assert.equal(menu.style.left, '188px', 'ne déborde pas à droite');
      assert.equal(menu.style.top, '82px', 'suit la carte au-dessus');
      const row = document.querySelector('.card-row');
      row.setAttribute('inert', '');
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 35)); });
      assert.equal(menu.style.visibility, 'hidden', 'une table désactivée ne laisse pas agir le menu');
      row.removeAttribute('inert'); cardLeft = 2; cardTop = 8;
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 35)); });
      assert.equal(carte.querySelector('button'), null, 'pas de boutons imbriqués');
      const [attaque, effet] = menu.querySelectorAll('button');
      assert.equal(attaque.getAttribute('aria-label'), 'Attaquer');
      assert.equal(effet.getAttribute('aria-label'), 'Activer l’effet');
      await act(async () => effet.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })));
      const bulle = document.querySelector('[role="tooltip"]');
      assert.ok(bulle);
      assert.equal(bulle.parentElement, document.querySelector('.rpg-battle'), 'la fenêtre reste dans la coque affichée en plein écran');
      assert.match(bulle.textContent, /Le Sondeur/);
      assert.match(bulle.textContent, /Inflige 3 dégâts.*étourdit/);
      assert.equal(effet.getAttribute('aria-describedby'), bulle.id);
      await act(async () => effet.dispatchEvent(new dom.window.MouseEvent('mouseout', { bubbles: true })));
      await act(async () => { await new Promise(resolve => setTimeout(resolve, 200)); });
      assert.equal(document.querySelector('[role="tooltip"]'), null);
      await act(async () => effet.focus());
      assert.ok(document.querySelector('[role="tooltip"]'), 'la règle reste accessible au clavier');
      await act(async () => attaque.focus());
      assert.equal(document.querySelector('[role="tooltip"]'), null);
      await act(async () => attaque.dispatchEvent(new dom.window.Event('pointerdown', { bubbles: true })));
      assert.equal(pointers, 0, 'les gestes des actions ne démarrent pas le glisser de la table');
      await act(async () => attaque.click());
      await act(async () => effet.click());
      assert.equal(attaques, activations, 'un clic pour chaque action, sans clic de carte supplémentaire');
      await act(async () => effet.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true })));
      assert.equal(document.activeElement, carte, 'Échap rend le focus à la carte');
      if (entity.arme) {
        await act(async () => document.querySelector('[data-arme-equipee]').click());
        assert.equal(armes, 1);
      }
      await render(entity, false);
      assert.ok(document.querySelector('.rpg-card__effet-menu[data-sortie]'), 'la fermeture se replie avant de disparaître');
      await attendreRepli();
      assert.equal(document.querySelector('.rpg-card__effet-menu'), null);
    }
    assert.equal(attaques, 2); assert.equal(activations, 2); assert.equal(ferme, 2);
    for (const defenseur of [
      { ...entite, defenseurAccorde: true },
      { ...entite, carteId: 'gardien-de-la-porte-ardente', name: 'Gardien de la porte ardente', defenseur: false },
      { ...entite, defenseur: true },
      { ...entite, provocation: true },
      { ...entite, prioriteAttaqueRapide: true },
      { ...entite, defenseur: true, distance: true },
    ]) {
      await render(defenseur);
      const menu = document.querySelector('.rpg-card__effet-menu');
      assert.equal(menu.querySelector('.rpg-card__effet-btn--atk'), null, 'Défenseur masque le bouton d’attaque');
      assert.match(document.querySelector('.rpg-card').getAttribute('aria-label'), /Défenseur : ne peut pas attaquer/);
      assert.match(document.querySelector('.rpg-card').getAttribute('aria-description'), /ne peut pas attaquer/);
      assert.equal(menu.querySelectorAll('button').length, 1);
      const effet = menu.querySelector('.rpg-card__effet-btn--effet');
      assert.ok(effet && !effet.disabled, 'l’effet activé reste disponible');
      assert.ok(document.querySelector('.rpg-card__stat--atk .rpg-stat-icon'), 'le pictogramme de la statistique reste visible pour la riposte');
      assert.ok(document.querySelector('.rpg-card__stat--atk .rpg-stat-value'));
      await act(async () => effet.click());
      assert.equal(attaques, 2, 'l’effet ne lance aucune attaque');
    }
    assert.equal(activations, 8);
    const chevalier = { ...entite, carteId: 'chevalier-reptile-du-sel', defenseur: true };
    await render({ ...chevalier, defenseurSuspendu: true });
    assert.ok(document.querySelector('.rpg-card__effet-btn--atk'), 'suspension de Défenseur : bouton visible');
    await render(chevalier);
    assert.equal(document.querySelector('.rpg-card__effet-btn--atk'), null, 'restauration de Défenseur : bouton masqué');
    await render(entite);
    assert.ok(document.querySelector('.rpg-card__effet-btn--atk'), 'le bouton revient si Défenseur est retiré');
    await render(entite, true, false);
    await attendreRepli();
    assert.equal(document.querySelector('.rpg-card__effet-menu'), null, 'action indisponible');
    let envois = 0, defenses = 0;
    const renderActions = (entity, moba = null, defensePossible = true) => act(async () => root.render(React.createElement('div', { className: 'rpg-battle' },
      React.createElement('div', { className: 'card-table' }, React.createElement(TableCard, {
        entite: entity, cote: 'joueur', effetMenuOuvert: true, onClick: () => attaques++, moba,
        onEnvoyerCimetiere: () => envois++,
        onDefendre: () => defenses++, defensePossible,
      })) )));
    await renderActions({ ...entite, carteId: 'chien-du-guet', malInvocation: true }, null, false);
    const defense = document.querySelector('.rpg-card__effet-btn--defense');
    assert.ok(defense.disabled, 'défense indisponible au tour de l’arrivée');
    assert.match(defense.title, /16 % de chances de gagner \+2 DEF/);
    await act(async () => defense.click()); assert.equal(defenses, 0);
    await renderActions({ ...entite, carteId: 'chien-du-guet' });
    assert.equal(document.querySelector('.rpg-card__effet-btn--defense').disabled, false);
    await act(async () => document.querySelector('.rpg-card__effet-btn--defense').click()); assert.equal(defenses, 1);
    assert.ok(document.querySelector('.rpg-card__effet-btn--atk'), 'attaque même sans effet activé');
    assert.equal(document.querySelector('.rpg-card__effet-btn--effet'), null);
    const crane = document.querySelector('.rpg-card__effet-btn--cimetiere');
    await act(async () => crane.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })));
    assert.match(document.getElementById(crane.getAttribute('aria-describedby')).textContent, /Envoyer la créature au cimetière/);
    assert.match(document.getElementById(crane.getAttribute('aria-describedby')).textContent, /Après avoir attaqué.*avant le début de son prochain tour/);
    await act(async () => crane.click()); assert.equal(envois, 1);
    await renderActions({ ...entite, carteId: 'chien-du-guet', attaquee: true });
    assert.equal(document.querySelector('.rpg-card__effet-btn--cimetiere'), null, 'le sacrifice disparaît après une attaque');
    assert.match(document.querySelector('.rpg-card').getAttribute('aria-label'), /ne peut pas être sacrifiée avant ce moment/);
    await renderActions({ ...entite, carteId: 'chien-du-guet', attaquee: true }, { className: 'moba__slot', ariaLabel: 'Engagée : ne peut pas être sacrifiée' });
    assert.equal(document.querySelector('.rpg-card__effet-btn--cimetiere'), null, 'en Conquête aussi');
    await renderActions({ ...entite, carteId: 'garde-du-voile' });
    assert.equal(document.querySelector('.rpg-card__effet-btn--atk'), null, 'Défenseur ne propose pas Attaquer');
    assert.ok(document.querySelector('.rpg-card__effet-btn--cimetiere'), 'Défenseur peut quitter le champ');
    const oeil = document.querySelector('.rpg-card__effet-btn--oeil');
    assert.equal(oeil, null);
    for (const carteId of ['tour-de-neige', 'drakkar-a-tete-de-dragon']) {
      await renderActions({ ...entite, carteId });
      assert.equal(document.querySelector('.rpg-card__effet-btn--atk'), null, 'une restriction imprimée distincte reste applicable');
    }
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});

test('duel PvP : ouvrir puis choisir attaque ou effet de Salem', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, requestAnimationFrame: dom.window.requestAnimationFrame.bind(dom.window), cancelAnimationFrame: dom.window.cancelAnimationFrame.bind(dom.window), IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const { RPG_MODE_MANA_ESSAI } = await vite.ssrLoadModule('/src/games/rpgManaEssai.js');
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true });
    duel.mulliganFait = { joueur: true, sorcier: true }; duel.manaEssaiDemarre = true; duel.tour = 'joueur'; duel.numeroTour = 10; duel.premierTour = false;
    duel.joueur.or = 40;
    duel.joueur.mana = { sable: 40, eau: 40, braise: 40, neige: 40, ombre: 40 };
    duel.joueur.main = ['salem'];
    const pose = rpgJouerCreature(duel, 'joueur', 'salem', null, { emplacement: 3 });
    assert.ok(pose.ok, JSON.stringify(pose));
    Object.assign(pose.entite, { ready: true, malInvocation: false, niveauEvolution: 3 });
    duel.joueur.deck = ['chien-du-guet'];
    const intentions = [];
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Page, { pvp: { vue: duel, seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
    const click = async el => { assert.ok(el); await act(async () => el.click()); };
    const carte = () => document.querySelector(`.rpg-card[data-entity-id="${pose.entite.id}"]`);
    await click(carte());
    assert.ok(document.querySelector('.rpg-card__effet-menu'));
    await click(document.querySelector('.rpg-card__effet-btn--atk'));
    assert.ok(document.querySelector('.rpg-card__effet-menu[data-sortie]'), 'attaque choisie : le menu se referme en s’animant');
    await attendreRepli();
    assert.equal(document.querySelector('.rpg-card__effet-menu'), null, 'attaque choisie, menu fermé');
    assert.equal(intentions.some(i => i.type === 'activer'), false);
    // Tester l’effet dans une partie fraîche : Salem n’a pas encore attaqué et
    // son Sondeur de niveau 3 désigne une créature adverse.
    const duelEffet = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true });
    Object.assign(duelEffet, { mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true, tour: 'joueur', numeroTour: 10, premierTour: false, phase: 'principale' });
    for (const side of ['joueur', 'sorcier']) {
      duelEffet[side].or = 40;
      duelEffet[side].mana = { sable: 40, eau: 40, braise: 40, neige: 40, ombre: 40 };
    }
    duelEffet.joueur.main = ['salem'];
    const poseEffet = rpgJouerCreature(duelEffet, 'joueur', 'salem', null, { emplacement: 3 });
    assert.ok(poseEffet.ok, JSON.stringify(poseEffet));
    Object.assign(poseEffet.entite, { ready: true, malInvocation: false, niveauEvolution: 3 });
    duelEffet.sorcier.main = ['chien-du-guet'];
    duelEffet.tour = 'sorcier';
    const cibleEffet = rpgJouerCreature(duelEffet, 'sorcier', 'chien-du-guet', null, { emplacement: 0 });
    assert.ok(cibleEffet.ok, JSON.stringify(cibleEffet));
    duelEffet.tour = 'joueur'; duelEffet.phase = 'principale';

    await act(async () => root.unmount()); root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Page, { pvp: { vue: duelEffet, seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
    await click(document.querySelector(`.rpg-card[data-entity-id="${poseEffet.entite.id}"]`));
    await click(document.querySelector('.rpg-card__effet-btn--effet'));
    assert.ok(document.querySelector('.rpg-card__effet-menu[data-sortie]'), 'effet choisi : le menu se referme en s’animant');
    await attendreRepli();
    assert.equal(document.querySelector('.rpg-card__effet-menu'), null);
    await click(document.querySelector(`.rpg-card[data-entity-id="${cibleEffet.entite.id}"]`));
    assert.ok(intentions.some(i => i.type === 'activer' && i.entiteId === poseEffet.entite.id && i.cibleId === cibleEffet.entite.id), JSON.stringify(intentions));

    await act(async () => root.unmount()); root = createRoot(document.getElementById('root'));
    const d2 = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: RPG_MODE_MANA_ESSAI, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: true, pvp: true });
    Object.assign(d2, { mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true, tour: 'joueur', numeroTour: 10, premierTour: false, phase: 'principale' });
    const chien = { ...pose.entite, id: 'chien-test', carteId: 'chien-du-guet', name: 'Chien du guet', emplacement: 3, ready: true, malInvocation: false, activationUtiliseeMatch: false, activationUtiliseeCeTour: false, attaquee: false };
    const garde = { ...chien, id: 'garde-test', carteId: 'garde-du-voile', name: 'Garde du voile', emplacement: 4 };
    d2.joueur.creatures = [chien, garde];
    await act(async () => root.render(React.createElement(Page, { pvp: { vue: d2, seq: 1, onIntention: async i => { intentions.push(i); return { ok: true }; }, onQuitter() {}, onAbandon() {} } })));
    await click(document.querySelector('[data-entity-id="garde-test"]'));
    assert.equal(document.querySelector('.rpg-card__effet-btn--atk'), null, 'Défenseur masque Attaquer en PvP aussi');
    assert.equal(document.querySelector('.rpg-card__effet-btn--oeil'), null);
    assert.equal(intentions.some(i => i.type === 'preparer-contre'), false);
    await click(document.querySelector('[data-entity-id="chien-test"]'));
    assert.ok(document.querySelector('.rpg-card__effet-btn--atk'));
    assert.equal(document.querySelector('.rpg-card__effet-btn--effet'), null);
    await click(document.querySelector('.rpg-card__effet-btn--cimetiere'));
    assert.ok(intentions.some(i => i.type === 'envoyer-cimetiere' && i.entiteId === chien.id));
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});

test('badge et nom : carte posée, aperçu et mulligan suivent l’état de la présence', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { TableCard, HoverCardPreview, RPG_RENDU_MOBA } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { cardById } = await vite.ssrLoadModule('/src/games/rpgCards.js');
    const carte = cardById('salem');
    const entite = { id: 'salem', carteId: 'salem', niveauEvolution: 3, name: 'Salem', atk: 3, pv: 4, pvMax: 4, ready: true };
    root = createRoot(document.getElementById('root'));
    const render = async (entity, epuises = []) => act(async () => root.render(React.createElement('div', { className: 'rpg-battle' },
      React.createElement(TableCard, { entite: entity, cote: 'joueur' }),
      React.createElement(HoverCardPreview, { carte, entite: entity, effetsEpuises: epuises, variante: 'catalogue' }),
      React.createElement(RPG_RENDU_MOBA.CarteMulligan, { carte, index: 0, onBasculer() {}, afficherIcones: false }),
    )));
    await render(entite);
    assert.ok(document.querySelector('.rpg-card .rpg-card__effet-badge'));
    assert.ok(document.querySelector('.rpg-hover-card-preview__face .rpg-card__effet-badge'));
    assert.equal(document.querySelector('.rpg-mulligan__card .rpg-card__effet-badge'), null, 'la carte en main n’a pas encore atteint le niveau d’activation');
    assert.match(document.querySelector('.rpg-hover-card-preview__activation').textContent, /Le Sondeur — .*Inflige 3 dégâts.*étourdit/);
    assert.doesNotMatch(document.querySelector('.rpg-hover-card-preview').textContent, /1\s*\/\s*(tour|présence)/);
    for (const key of ['activationUtiliseeMatch', 'activationUtiliseeCeTour']) {
      await render({ ...entite, [key]: true });
      assert.match(document.querySelector('.rpg-card .rpg-card__effet-badge').className, /is-recharge/);
      assert.match(document.querySelector('.rpg-hover-card-preview__face .rpg-card__effet-badge').className, /is-recharge/);
      assert.match(document.querySelector('.rpg-hover-card-preview__activation').textContent, /En recharge — Disponible dans 2 tours de son camp/);
      assert.equal(document.querySelector('.rpg-mulligan__card .rpg-card__effet-badge'), null, 'une nouvelle carte en main n’a pas encore atteint le niveau d’activation');
    }
    await render(entite, ['activation']);
    assert.match(document.querySelector('.rpg-hover-card-preview__face .rpg-card__effet-badge').className, /is-recharge/);
    assert.match(document.querySelector('.rpg-hover-card-preview').getAttribute('aria-label'), /en recharge/i);
    await render({ ...entite, id: 'nouvelle-presence' });
    assert.ok(document.querySelector('.rpg-card .rpg-card__effet-badge'), 'une nouvelle présence retrouve son badge');
    const defenseur = cardById('garde-du-voile');
    const presence = { ...entite, carteId: defenseur.id, name: defenseur.name, defenseur: true };
    await act(async () => root.render(React.createElement('div', { className: 'rpg-battle' },
      React.createElement(TableCard, { entite: presence, cote: 'joueur' }),
      React.createElement(HoverCardPreview, { carte: defenseur, entite: presence, variante: 'catalogue' }),
      React.createElement(RPG_RENDU_MOBA.CarteMulligan, { carte: defenseur, index: 0, onBasculer() {} }),
    )));
    for (const surface of ['.rpg-card[data-entity-id]', '.rpg-hover-card-preview__face', '.rpg-mulligan__card']) {
      assert.ok(document.querySelector(`${surface} .rpg-card__stat--atk .rpg-stat-icon`), `${surface} conserve l’icône de statistique`);
      assert.ok(document.querySelector(`${surface} .rpg-card__stat--atk .rpg-stat-value`));
    }
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});

test('infobulle de commande : plein écran, suivi du bouton et petit viewport', async () => {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const keys = ['window', 'document', 'navigator', 'HTMLElement', 'Element', 'Node', 'IS_REACT_ACT_ENVIRONMENT'];
  const previous = Object.fromEntries(keys.map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, HTMLElement: dom.window.HTMLElement, Element: dom.window.Element, Node: dom.window.Node, IS_REACT_ACT_ENVIRONMENT: true });
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  Object.assign(dom.window, { innerWidth: 320, innerHeight: 220 });
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  let bouton = { left: 280, top: 140, width: 40, height: 50 };
  const rect = ({ left, top, width, height }) => ({ left, top, width, height, right: left + width, bottom: top + height });
  dom.window.HTMLElement.prototype.getBoundingClientRect = function () {
    if (this.classList.contains('rpg-card__effet-btn--effet')) return rect(bouton);
    if (this.classList.contains('rpg-card__effet-infobulle')) return rect({ left: 0, top: 0, width: 300, height: Math.min(150, parseFloat(this.style.maxHeight) || 150) });
    if (this.classList.contains('rpg-battle') || this.classList.contains('card-table')) return rect({ left: 0, top: 0, width: 320, height: 220 });
    if (this.classList.contains('rpg-card')) return rect({ left: 240, top: 100, width: 60, height: 80 });
    return rect({ left: 0, top: 0, width: 0, height: 0 });
  };
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  let root;
  try {
    const { TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const entite = { id: 'salem-fullscreen', carteId: 'salem', niveauEvolution: 3, name: 'Salem', atk: 3, pv: 4, pvMax: 4, ready: true };
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement('div', { className: 'rpg-battle' },
      React.createElement('div', { className: 'card-table' }, React.createElement(TableCard, { entite, cote: 'joueur', effetMenuOuvert: true, activationDispo: true, onClick() {}, onActiver() {} })) )));
    const coque = document.querySelector('.rpg-battle');
    Object.defineProperty(document, 'fullscreenElement', { configurable: true, value: coque });
    const effet = document.querySelector('.rpg-card__effet-btn--effet');
    await act(async () => effet.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })));
    const bulle = document.querySelector('[role="tooltip"]');
    assert.ok(coque.contains(bulle), 'le portail appartient au plein écran natif');
    assert.equal(bulle.style.visibility, 'visible');
    assert.equal(bulle.style.left, '12px');
    assert.equal(bulle.style.top, '8px', 'au-dessus et entièrement visible');
    assert.equal(bulle.style.maxHeight, '124px');
    assert.equal(effet.getAttribute('aria-describedby'), bulle.id);
    bouton = { left: 0, top: 5, width: 40, height: 50 };
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 35)); });
    assert.equal(bulle.style.top, '63px', 'sous le bouton lorsqu’il monte');
    assert.equal(bulle.style.left, '8px');
    assert.equal(bulle.style.maxHeight, '149px');
    await act(async () => effet.dispatchEvent(new dom.window.MouseEvent('mouseout', { bubbles: true })));
    await act(async () => bulle.dispatchEvent(new dom.window.MouseEvent('mouseover', { bubbles: true })));
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 200)); });
    assert.ok(document.querySelector('[role="tooltip"]'), 'on peut déplacer le pointeur vers la fenêtre pour la faire défiler');
    await act(async () => bulle.dispatchEvent(new dom.window.MouseEvent('mouseout', { bubbles: true })));
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 200)); });
    assert.equal(document.querySelector('[role="tooltip"]'), null);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) { if (descriptor) Object.defineProperty(globalThis, key, descriptor); else delete globalThis[key]; }
  }
});
