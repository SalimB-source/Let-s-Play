// Une créature adverse arrive directement : ni « Répondre », ni « Laisser
// passer », en duel comme en Conquête. Les armes, elles, demandent toujours.
import test from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';

const CREATURE = 'gardienne-des-portes-de-sable';
const pause = (ms) => act(async () => new Promise((resolve) => setTimeout(resolve, ms)));

async function contexte(fn) {
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const cles = ['window', 'document', 'navigator', 'requestAnimationFrame', 'cancelAnimationFrame', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(cles.map((cle) => [cle, Object.getOwnPropertyDescriptor(globalThis, cle)]));
  const poser = (cle, value) => Object.defineProperty(globalThis, cle, { value, configurable: true, writable: true });
  poser('window', dom.window); poser('document', dom.window.document); poser('navigator', dom.window.navigator);
  poser('requestAnimationFrame', dom.window.requestAnimationFrame.bind(dom.window));
  poser('cancelAnimationFrame', dom.window.cancelAnimationFrame.bind(dom.window));
  poser('IS_REACT_ACT_ENVIRONMENT', true);
  dom.window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {}, addListener() {}, removeListener() {} });
  Object.assign(dom.window.HTMLMediaElement.prototype, { play: () => Promise.resolve(), pause() {}, load() {} });
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, ws: false }, appType: 'custom', logLevel: 'silent', optimizeDeps: { noDiscovery: true },
  });
  const racine = document.getElementById('root');
  const root = createRoot(racine);
  // Relevé de toute demande apparue, même le temps d'un seul rendu.
  const demandes = new Set();
  const relever = () => racine.querySelectorAll('.rpg-annonce-sort, .rpg-annonce-sort__compact:not(.rpg-effet-creature):not(.rpg-fin-tour)')
    .forEach((noeud) => demandes.add(noeud.getAttribute('aria-label')));
  const observateur = new dom.window.MutationObserver(relever);
  observateur.observe(racine, { childList: true, subtree: true });
  const cliquer = async (bouton, nom) => {
    assert.ok(bouton, nom); assert.equal(bouton.disabled, false, nom);
    await act(async () => bouton.click());
  };
  const bouton = (texte) => [...racine.querySelectorAll('button')].find((b) => b.textContent.includes(texte));
  try { await fn({ server, root, racine, demandes, cliquer, bouton }); } finally {
    observateur.disconnect();
    await act(async () => root.unmount()); await server.close(); dom.window.close();
    for (const [cle, desc] of Object.entries(avant)) { if (desc) Object.defineProperty(globalThis, cle, desc); else delete globalThis[cle]; }
  }
}

/** Conquête : le sorcier ouvre son tour avec `main`, `preparer` garnit la table. */
async function tourAdverseConquete({ server, root, racine, cliquer }, main, preparer = () => {}) {
  const { default: Board } = await server.ssrLoadModule('/src/games/RpgMobaBoard.jsx');
  const local = await server.ssrLoadModule('/src/games/rpgMobaLocal.js');
  const { rpgFinDeTour } = await server.ssrLoadModule('/src/games/rpgDuel.js');
  let duel;
  const deck = Array(30).fill('ashigaru-des-braises');
  const deckAdverse = Array(30).fill(CREATURE);
  const initialiser = () => (duel = local.rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deckAdverse,
    joueurCouleurs: ['braise', 'tenebres'], sorcierCouleurs: ['neige', 'sable'], rng: () => 0.5 }));
  const rendre = () => act(async () => root.render(React.createElement(Board, { initialiser, onQuitter() {} })));
  await rendre();
  await cliquer(racine.querySelector('.moba__mulligan .moba__primary'), 'garder sa main');
  duel.joueur.or = 20; duel.sorcier.or = 20;
  const etat = preparer(duel, local);
  duel.joueur.main = [];
  rpgFinDeTour(duel);
  duel.sorcier.main = [...main]; duel.sorcier.or = 20;
  await rendre();
  await pause(1200);
  return { duel, etat };
}

test('Conquête : la créature adverse entre sans rien demander', async () => {
  await contexte(async (ctx) => {
    const { duel } = await tourAdverseConquete(ctx, [CREATURE]);
    assert.equal(duel.mobaCreatureEnAttente ?? null, null);
    assert.equal(duel.sorcier.creatures.filter((e) => e.carteId === CREATURE).length, 1);
    assert.deepEqual([...ctx.demandes], []);
    assert.equal(ctx.bouton('laisser entrer'), undefined);
  });
});

test('Conquête : le Garde du voile en jeu contre la créature tout seul', async () => {
  await contexte(async (ctx) => {
    const { duel, etat: garde } = await tourAdverseConquete(ctx, [CREATURE], (d, local) => {
      d.joueur.main = ['garde-du-voile'];
      const pose = local.rpgMobaJouerCreature(d, 'joueur', 'garde-du-voile', 'left', 0);
      assert.ok(pose.ok, JSON.stringify(pose));
      return pose.entite;
    });
    assert.ok(garde);
    assert.equal(duel.sorcier.creatures.length, 0);
    assert.ok(duel.sorcier.cimetiere.includes(CREATURE));
    assert.deepEqual([...ctx.demandes], []);
  });
});

test('Conquête : une arme adverse demande toujours une réponse', async () => {
  await contexte(async (ctx) => {
    const { duel } = await tourAdverseConquete(ctx, [CREATURE, 'takouba-des-pistes']);
    // Premier tour : la créature entre, puis l'arme cherche son porteur.
    for (let pas = 0; pas < 10 && !duel.mobaSortEnAttente; pas += 1) await pause(400);
    assert.equal(duel.mobaSortEnAttente?.carteId, 'takouba-des-pistes');
    assert.equal([...ctx.demandes].length, 1);
    assert.match([...ctx.demandes][0], /Takouba/);
    assert.ok(ctx.bouton('Laisser passer'));
  });
});

test('duel : les créatures adverses arrivent sans demande et le tour continue', async () => {
  await contexte(async ({ server, root, racine, demandes, cliquer }) => {
    const { default: RpgDuelPage } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RPG_CREATURE_CARDS, cardById } = await server.ssrLoadModule('/src/games/rpgCards.js');
    const { lancerDuelDepuisMenu, passerMulligan } = await server.ssrLoadModule('/scripts/rpg-duel-start.js');
    await act(async () => root.render(React.createElement(RpgDuelPage, { rng: () => 0.999 })));
    await lancerDuelDepuisMenu(racine, (b) => cliquer(b, 'le menu mène au duel'));
    await pause(120);
    await passerMulligan(racine, cliquer);
    const arrivees = new Set();
    // Le joueur ne pose rien : il passe ce qu'on lui demande et rend la main.
    for (let pas = 0; pas < 160 && arrivees.size < 3; pas += 1) {
      const commande = racine.querySelector('.rpg-annonce-sort__pass:not(:disabled), .rpg-btn--resolve-combat:not(:disabled), .rpg-btn--discard-confirm:not(:disabled), .rpg-btn--endturn:not(:disabled)')
        ?? (racine.textContent.includes('à défausser') ? racine.querySelector('.rpg-hand__card') : null);
      if (commande) await cliquer(commande, 'suite du tour');
      await pause(200);
      racine.querySelectorAll('.rpg-card--ennemi[data-card-id]').forEach((carte) => {
        if (cardById(carte.dataset.cardId)?.kind === 'creature') arrivees.add(carte.dataset.cardId);
      });
    }
    const journal = [...racine.querySelectorAll('.rpg-log__line')].map((ligne) => ligne.textContent).join(' | ').slice(-500);
    assert.ok(arrivees.size >= 3, `plusieurs créatures adverses sont arrivées (${[...arrivees]} ; ${journal})`);
    const noms = RPG_CREATURE_CARDS.map((carte) => carte.name);
    assert.deepEqual([...demandes].filter((texte) => noms.some((nom) => texte.includes(nom))), []);
  });
});

test('tutoriel : la leçon Ténèbres montre l’arrivée du Djinn sans bouton à toucher', async () => {
  await contexte(async ({ server, root, racine, demandes, cliquer, bouton }) => {
    const { default: RpgDuelPage } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { RPG_TUTORIELS } = await server.ssrLoadModule('/src/games/rpgTutorial.js');
    const { cardById } = await server.ssrLoadModule('/src/games/rpgCards.js');
    // La leçon commence ici juste avant la scène, Scarabée déjà posé.
    const lecon = RPG_TUTORIELS.find((tutoriel) => tutoriel.id === 'balance-des-heures');
    const debut = lecon.steps.findIndex((etape) => etape.id === 'fin-tour-tenebres');
    lecon.steps = lecon.steps.slice(debut);
    lecon.steps[0] = { ...lecon.steps[0], prepare: { stagePlayer: ['scarabee-du-natron'] } };
    cardById('djinn-de-la-fleche-ardente').cost = 1;
    const etape = () => racine.querySelector('[data-tutorial-step]')?.dataset.tutorialStep;
    await act(async () => root.render(React.createElement(RpgDuelPage, { rng: () => 0.999 })));
    await cliquer(bouton('Apprendre à jouer'), 'le menu des leçons');
    await cliquer(racine.querySelector('[data-tutorial-start="balance-des-heures"]'), 'la leçon Ténèbres');
    await pause(150);
    assert.equal(etape(), 'fin-tour-tenebres');
    await cliquer(racine.querySelector('[data-tutorial-target="end-turn"]'), 'fin du tour');
    for (let pas = 0; pas < 40 && etape() !== 'shabtis'; pas += 1) await pause(250);
    assert.equal(etape(), 'shabtis');
    assert.ok(racine.querySelector('.rpg-card--ennemi[data-card-id="djinn-de-la-fleche-ardente"]'));
    assert.deepEqual([...demandes], []);
  });
});
