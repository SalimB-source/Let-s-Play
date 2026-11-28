import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';

async function contexte(run) {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const ancienWindow = globalThis.window, ancienDocument = globalThis.document;
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  const root = createRoot(document.getElementById('root'));
  try { await run({ server, dom, root }); }
  finally {
    await act(async () => root.unmount());
    await server.close(); dom.window.close(); globalThis.window = ancienWindow; globalThis.document = ancienDocument; delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
}

test('le retour se renouvelle, se nettoie et respecte les préférences sans intercepter le clic', async () => {
  await contexte(async ({ server, dom, root }) => {
    const { useRetoursTenacite, RpgRetourTenacite } = await server.ssrLoadModule('/src/games/RpgRetourTenacite.jsx');
    dom.window.localStorage.setItem('letsplay_sablier_anim_vitesse_v1', '0.5');
    let clics = 0;
    function Plateau({ duel, session }) {
      const effets = useRetoursTenacite(duel, session);
      return React.createElement('div', null, ...duel.joueur.creatures.map(e => React.createElement('button', { key: e.id, onClick: () => clics++ }, e.id, React.createElement(RpgRetourTenacite, { effet: effets[`joueur:${e.id}`] }))));
    }
    const a = { id: 'a' }, b = { id: 'b' };
    const event = { id: 1, type: 'retour-tenacite', cote: 'joueur', entiteId: 'a' };
    const duel = { joueur: { creatures: [a, b] }, sorcier: { creatures: [] }, combatAnimations: [event] };
    const render = (session = 'pvp:1') => act(async () => root.render(React.createElement(Plateau, { duel, session })));
    const effets = () => [...document.querySelectorAll('[data-retour-tenacite]')];
    await render(); assert.equal(effets().length, 0, 'pas de rejeu au montage');
    duel.combatAnimations.push({ ...event, id: 2 }); await render(); assert.equal(effets().length, 1);
    assert.equal(effets()[0].getAttribute('aria-hidden'), 'true');
    await act(async () => document.querySelector('button').click()); assert.equal(clics, 1);
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 500)); });
    duel.combatAnimations.push({ ...event, id: 3 }); await render();
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 450)); });
    assert.equal(effets().length, 1, 'le premier minuteur ne supprime pas le second effet');
    await act(async () => { await new Promise(resolve => setTimeout(resolve, 500)); }); assert.equal(effets().length, 0);
    duel.combatAnimations.push({ ...event, id: 4, entiteId: 'b' }); await render(); assert.equal(effets().length, 1);
    duel.joueur.creatures = [a]; await render(); duel.joueur.creatures = [a, b]; await render(); assert.equal(effets().length, 0);
    duel.combatAnimations.push({ ...event, id: 5 }); await render('pvp:2'); assert.equal(effets().length, 0);
    dom.window.localStorage.setItem('letsplay_sablier_anim_reduite_v1', 'on');
    duel.combatAnimations.push({ ...event, id: 6 }); await render('pvp:2'); assert.equal(effets().length, 0);
    dom.window.localStorage.removeItem('letsplay_sablier_anim_reduite_v1');
    dom.window.matchMedia = () => ({ matches: true });
    duel.combatAnimations.push({ ...event, id: 7 }); await render('pvp:2'); assert.equal(effets().length, 0);
  });
});

test('Conquête : la renaissance réelle est visible sur les deux rendus et garde la carte interactive', async () => {
  await contexte(async ({ server, root }) => {
    const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
    const { RPG_RENDU_MOBA } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgMobaNouveauDuel, rpgMobaJouerCreature } = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
    const { rpgBlesserCreature, rpgFinDeTour } = await server.ssrLoadModule('/src/games/rpgDuel.js');
    for (const complet of [false, true]) {
      let duel;
      const props = { initialiser: () => (duel = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), rng: () => .5 })), onQuitter() {}, ...(complet ? { rendu: RPG_RENDU_MOBA } : {}) };
      const render = () => act(async () => root.render(React.createElement(Board, { ...props, key: String(complet) })));
      await render(); await act(async () => document.querySelector('.moba__mulligan .moba__primary').click());
      duel.joueur.main = ['chien-du-guet'];
      const resultat = rpgMobaJouerCreature(duel, 'joueur', 'chien-du-guet', 'left', 0);
      assert.ok(resultat.ok); resultat.entite.tenaciteDisponible = true;
      await render(); assert.equal(document.querySelector('[data-retour-tenacite]'), null);
      rpgBlesserCreature(duel, 'joueur', resultat.entite.id, 99);
      await render(); assert.equal(document.querySelector('[data-retour-tenacite]'), null);
      rpgFinDeTour(duel); rpgFinDeTour(duel); await render();
      const revenue = duel.joueur.creatures.find(e => e.carteId === 'chien-du-guet'); assert.ok(revenue);
      // La renaissance a normalement le mal d'invocation : rendre la carte
      // prête pour vérifier indépendamment que le calque ne change pas le clic.
      revenue.ready = true; revenue.malInvocation = false; await render();
      const bouton = document.querySelector(`[data-moba-entity="${revenue.id}"] button`);
      assert.ok(bouton?.querySelector('[data-retour-tenacite]'));
      assert.equal(bouton.disabled, false);
      await act(async () => bouton.click());
    }
  });
});

test('les calques n’obstruent pas les clics et couvrent les piles et le mouvement réduit', () => {
  const duel = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const moba = readFileSync(new URL('../src/games/RpgMobaBoard.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-retour-tenacite.css', import.meta.url), 'utf8');
  assert.equal((duel.match(/retourTenaciteFx=\{deployee/g) ?? []).length, 2);
  assert.match(moba, /retourTenaciteFx=\{retoursTenaciteFx/);
  assert.match(moba, /<RpgRetourTenacite effet=\{retoursTenaciteFx/);
  assert.match(css, /\.rpg-retour-tenacite\s*\{[^}]*pointer-events:\s*none/);
  assert.match(css, /\.is-reduced \.rpg-retour-tenacite \{ display: none/);
  assert.match(css, /@media \(prefers-reduced-motion: reduce\)/);
});
