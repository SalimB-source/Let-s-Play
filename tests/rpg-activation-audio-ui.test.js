import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

for (const [carteSource, surSoi] of [['vampire-des-braises', false], ['guerrier-au-bouclier-rond', true]]) test(`PvP : effet sur ${surSoi ? 'une créature alliée' : 'une créature adverse'} sans son d’épée`, async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  dom.window.HTMLMediaElement.prototype.play = () => Promise.resolve();
  dom.window.HTMLMediaElement.prototype.pause = () => {};
  dom.window.HTMLMediaElement.prototype.load = () => {};
  const saved = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { default: Page } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel, rpgJouerCreature } = await vite.ssrLoadModule('/src/games/rpgDuel.js');
    const { RpgAudioPlayer } = await vite.ssrLoadModule('/src/games/rpgAudio.js');
    const sons = [];
    const oldPlay = RpgAudioPlayer.prototype.play;
    const oldUnlock = RpgAudioPlayer.prototype.unlock;
    RpgAudioPlayer.prototype.play = function(nom) { sons.push(nom); };
    RpgAudioPlayer.prototype.unlock = () => {};
    try {
      const deck = Array(30).fill('chien-du-guet');
      const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
      Object.assign(duel, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      for (const camp of ['joueur', 'sorcier']) { duel[camp].or = 50; duel[camp].manaChoixEnAttente = false; }
      duel.tour = 'joueur'; duel.joueur.main = [carteSource];
      const source = rpgJouerCreature(duel, 'joueur', carteSource); assert.ok(source.ok, JSON.stringify(source)); source.entite.malInvocation = false;
      duel.tour = 'sorcier'; duel.sorcier.main = ['chien-du-guet'];
      const cible = surSoi ? source : rpgJouerCreature(duel, 'sorcier', 'chien-du-guet'); assert.ok(cible.ok, JSON.stringify(cible)); duel.tour = 'joueur';
      const intentions = [];
      root = createRoot(document.getElementById('root'));
      await act(async () => root.render(React.createElement(Page, { pvp: { vue: duel, seq: 1, statut: 'en_cours', onIntention: i => { intentions.push(i); return { ok: true }; } } })));
      const click = async el => { assert.ok(el, 'élément cliquable présent'); await act(async () => el.click()); };
      await click(document.querySelector(`.rpg-card--equipe[data-card-id="${carteSource}"]`));
      await click(document.querySelector('[aria-label="Activer l’effet"]'));
      sons.length = 0;
      await click(document.querySelector(surSoi ? `.rpg-card--equipe[data-card-id="${carteSource}"]` : '.rpg-card--ennemi[data-card-id="chien-du-guet"]'));
      assert.ok(intentions.some(i => i.type === 'activer' && i.cibleId === cible.entite.id));
      assert.ok(!sons.includes('player_attack_hit'), `sons joués : ${sons.join(', ')}`);
    } finally { RpgAudioPlayer.prototype.play = oldPlay; RpgAudioPlayer.prototype.unlock = oldUnlock; }
  } finally {
    if (root) await act(async () => root.unmount());
    await vite.close(); dom.window.close();
    for (const [key, value] of Object.entries(saved)) { if (value === undefined) delete globalThis[key]; else globalThis[key] = value; }
  }
});
