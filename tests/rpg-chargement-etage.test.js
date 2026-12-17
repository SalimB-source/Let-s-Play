import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { illustrationEtageTour } from '../src/games/rpgEtageMiniature.js';
import { cardArt, cardArtPaysage } from '../src/games/rpgCardArt.js';
import { RPG_CHARGEMENT_ETAGE_MS, RPG_CONSEILS_ETAGE, conseilChargementEtage, illustrationChargementEtage } from '../src/games/rpgChargementEtage.js';

test('chargement d’étage : chaque image montre le gardien du palier et les fichiers sont livrés', () => {
  assert.equal(RPG_CHARGEMENT_ETAGE_MS, 3000);
  for (const tour of RPG_STORY_TOURS) for (const etage of tour.etages) {
    const adversaireId = illustrationEtageTour(etage);
    const illustration = illustrationChargementEtage(etage);
    assert.equal(illustration, cardArtPaysage({ carteId: adversaireId }) ?? cardArt(adversaireId),
      `${etage.id} affiche le portrait ou le panorama de son adversaire`);
    const chemin = new URL(`../public${new URL(illustration, 'https://example.test').pathname}`, import.meta.url);
    assert.ok(existsSync(chemin), `${etage.id} : ${chemin.pathname} livré`);
    const conseil = conseilChargementEtage(etage.id);
    assert.ok(RPG_CONSEILS_ETAGE.includes(conseil));
    assert.ok(conseil.length > 30 && conseil.length < 180);
    assert.equal(conseilChargementEtage(etage.id), conseil);
  }
});

test('chargement : l’image reste centrée et son cadrage garde la tête dans le cadre', () => {
  const css = readFileSync(new URL('../src/games/rpg-chargement-etage.css', import.meta.url), 'utf8');
  assert.match(css,
    /\.rpg-chargement-etage__illustration img\s*\{[^}]*object-fit:\s*cover;[^}]*object-position:\s*center top;/,
    'l’image est centrée horizontalement et ancrée en haut pour ne pas couper la tête');
});

test('chargement : délai exact, rerender sans redémarrage, annulation et démontage sans lancement tardif', async () => {
  const dom = new JSDOM('<!doctype html><button id="avant">Choisir</button><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const cles = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(cles.map(cle => [cle, Object.getOwnPropertyDescriptor(globalThis, cle)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  let horloge = 0, sequence = 0;
  const timers = new Map();
  dom.window.setTimeout = (fn, ms) => { const id = ++sequence; timers.set(id, { fn, fin:horloge+ms }); return id; };
  dom.window.clearTimeout = id => timers.delete(id);
  const avancer = async ms => {
    horloge += ms;
    await act(async () => { for (const [id, timer] of [...timers]) if (timer.fin <= horloge) { timers.delete(id); timer.fn(); } });
  };
  const vite = await createServer({ server: {middlewareMode:true, hmr:false}, appType:'custom', logLevel:'silent' });
  const root = createRoot(document.getElementById('root'));
  try {
    const { default: Chargement } = await vite.ssrLoadModule('/src/games/RpgChargementEtage.jsx');
    const tour = RPG_STORY_TOURS[0];
    const demande = {tour, etage:tour.etages[0], index:0};
    const departs = [], annulations = [];
    const rendu = async (onPret, onAnnuler = () => annulations.push(true)) => act(async () => root.render(React.createElement(Chargement, {demande, onPret, onAnnuler})));
    document.getElementById('avant').focus();
    await rendu(() => departs.push('ancien'));
    assert.ok(document.querySelector('dialog[open]'));
    const sourceChargement = new URL(document.querySelector('dialog img').getAttribute('src'), window.location.origin);
    const sourceAttendue = new URL(illustrationChargementEtage(demande.etage), window.location.origin);
    assert.ok(sourceChargement.pathname.endsWith(sourceAttendue.pathname),
      'le dialogue charge l’image du gardien précis, pas celle de la tour entière');
    assert.equal(sourceChargement.search, sourceAttendue.search, 'la révision de cache de l’image est conservée');
    assert.equal(document.querySelector('dialog').getAttribute('aria-modal'), 'true');
    assert.equal(timers.size, 1);
    await avancer(1000);
    await rendu(requete => departs.push(requete.etage.id));
    assert.equal(timers.size, 1, 'le nouveau callback ne redémarre pas le délai');
    await avancer(1999); assert.deepEqual(departs, []);
    await avancer(1); assert.deepEqual(departs, ['listes-1']);
    await avancer(3000); assert.equal(departs.length, 1, 'un seul lancement');
    await act(async () => root.render(null));
    assert.equal(document.body.style.overflow, '');
    assert.equal(document.activeElement.id, 'avant');

    await rendu(() => departs.push('annulé'), () => { annulations.push(true); root.render(null); });
    await act(async () => document.querySelector('dialog button').click());
    assert.equal(annulations.length, 1);
    await avancer(3000); assert.deepEqual(departs, ['listes-1']);
    assert.equal(timers.size, 0);

    await rendu(() => departs.push('démonté'));
    const img = document.querySelector('dialog img');
    await act(async () => img.dispatchEvent(new window.Event('error')));
    assert.ok(img.src.endsWith('/sablier-de-bab-el-combat.jpg'));
    await act(async () => img.dispatchEvent(new window.Event('error')));
    assert.equal(img.hidden, true, 'un échec réseau ne boucle pas et ne masque pas le conseil');
    await act(async () => root.render(null));
    await avancer(3000); assert.deepEqual(departs, ['listes-1']);
  } finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const cle of cles) { if (avant[cle]) Object.defineProperty(globalThis, cle, avant[cle]); else delete globalThis[cle]; }
  }
});
