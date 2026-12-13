import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { instantaneCarteOrbe, orbesChaosNouveaux, ORBE_CHAOS_IMPACT_MS } from '../src/games/rpgOrbeChaosTiming.js';

const orbe = { id: 7, type: 'projectile-combat', variante: 'orbe-chaos', cible: { entiteId: 'victime' } };
test('seuls les nouveaux orbes imposent un contact différé', () => {
  assert.equal(ORBE_CHAOS_IMPACT_MS, 1900);
  assert.deepEqual(orbesChaosNouveaux([orbe, { ...orbe, id: 8, variante: 'feu' }]), [orbe]);
  assert.deepEqual(orbesChaosNouveaux([orbe], new Set([7])), []);
});

test('la face intacte est décorative, indépendante du DOM et respecte le zoom', () => {
  const dom = new JSDOM('<div id="table"><button data-entity-id="victime" id="carte" onclick="x()" autofocus aria-label="2 PV"><b>2</b></button></div>');
  try {
    const surface = dom.window.document.querySelector('#table'), carte = surface.firstChild;
    surface.getBoundingClientRect = () => ({ left: 20, top: 30, width: 400, height: 300 });
    Object.defineProperty(surface, 'offsetWidth', { value: 800 });
    Object.defineProperty(surface, 'offsetHeight', { value: 600 });
    carte.getBoundingClientRect = () => ({ left: 80, top: 100, width: 50, height: 70 });
    const face = instantaneCarteOrbe(carte, surface);
    carte.firstChild.textContent = '0';
    assert.match(face.html, />2</);
    assert.doesNotMatch(face.html, /data-entity-id|onclick|autofocus|aria-label/);
    assert.equal(face.left, 120); assert.equal(face.top, 140);
    assert.equal(face.width, 100); assert.equal(face.height, 140);
    assert.equal(instantaneCarteOrbe(null, surface), null);
  } finally { dom.window.close(); }
});

test('le contact CSS, pas le délai nominal, révèle les dégâts ; annulation et mouvement réduit', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  const avant = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  let root;
  try {
    const { useImpactOrbe, RpgCiblesAvantImpactOrbe } = await vite.ssrLoadModule('/src/games/RpgImpactOrbe.jsx');
    const timers = new Map(); let seq = 0;
    dom.window.setTimeout = (fn, ms) => { timers.set(++seq, { fn, ms }); return seq; };
    dom.window.clearTimeout = id => timers.delete(id);
    const suivant = async () => { const [id, t] = [...timers][0]; timers.delete(id); await act(async () => t.fn()); };
    let api, impacts = 0, suites = 0, departs = 0;
    const cartes = [{ entityId: 'victime', faceAvantImpact: { html: '<button class="rpg-card">2 PV</button>', left: 10, top: 20, width: 80, height: 100 } }];
    const depart = () => { departs++; return true; };
    function Scene({ session }) {
      api = useImpactOrbe(session);
      return React.createElement(React.Fragment, null,
        React.createElement(RpgCiblesAvantImpactOrbe, { attentes: api.attentes }),
        React.createElement('span', { 'data-orbe-projectile-id': 'animation-7' }, React.createElement('i')));
    }
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Scene, { session: 'a' })));
    await act(async () => {
      assert.equal(api.differer([orbe], cartes, depart, () => impacts++), true);
      assert.equal(api.differer([orbe], cartes, depart, () => impacts++), true, 'pas de double orbe');
      assert.equal(api.apresImpact(() => suites++), true);
    });
    assert.equal(departs, 1); assert.equal(impacts, 0); assert.equal(suites, 0);
    assert.match(document.querySelector('[data-orbe-cible-attente]').textContent, /2 PV/);
    assert.equal(document.querySelector('[data-orbe-cible-attente]').getAttribute('aria-hidden'), 'true');
    document.querySelector('[data-orbe-projectile-id]').getAnimations = () => [{ animationName: 'rpg-orbe-vol', playState: 'running' }];
    await suivant();
    assert.equal(impacts, 0, 'un rendu retardé ne reçoit pas les dégâts avant le projectile');
    const contact = new dom.window.Event('animationend', { bubbles: true });
    Object.defineProperty(contact, 'animationName', { value: 'rpg-orbe-vol' });
    await act(async () => document.querySelector('[data-orbe-projectile-id] i').dispatchEvent(contact));
    assert.equal(impacts, 1); assert.equal(suites, 1); assert.equal(timers.size, 0);
    assert.equal(document.querySelector('[data-orbe-cible-attente]'), null);
    // Une nouvelle partie ne doit jamais recevoir les callbacks de l'ancienne.
    await act(async () => api.differer([orbe], cartes, depart, () => impacts++));
    await act(async () => root.render(React.createElement(Scene, { session: 'b' })));
    assert.equal(timers.size, 0); assert.equal(api.actif, false); assert.equal(impacts, 1);
    dom.window.localStorage.setItem('letsplay_sablier_anim_reduite_v1', 'on');
    assert.equal(api.differer([orbe], cartes, depart, () => impacts++), false);
    assert.equal(timers.size, 0, 'pas d’attente sans animation en mode réduit');
    dom.window.localStorage.removeItem('letsplay_sablier_anim_reduite_v1');
    await act(async () => api.differer([orbe], cartes, depart, () => impacts++));
    await act(async () => root.unmount()); root = null;
    assert.equal(timers.size, 0); assert.equal(impacts, 1);
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close(); Object.assign(globalThis, avant);
  }
});
