import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

// Les coordonnées continuent d’exister pour les règles, mais le composant ne
// dessine plus de cases d’occupation ni de boutons de pose.
test('les coordonnées tactiques restent invisibles dans les deux camps', async (t) => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<!doctype html><div id="root"></div>', { url: 'http://localhost/' });
  const previous = Object.fromEntries(['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { CreatureSlots } = await server.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const { rpgNouveauDuel, rpgJouerCreature } = await server.ssrLoadModule('/src/games/rpgDuel.js');
    const { rpgCasesPose } = await server.ssrLoadModule('/src/games/rpgRecul.js');
    const { occupantsDeCamp } = await server.ssrLoadModule('/src/games/rpgChamp.js');
    root = createRoot(document.getElementById('root'));
    function partie() {
      const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', lignes: true, pvp: true, rng: () => .99 });
      Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
      for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, main: [], deck: [], manaChoixEnAttente: false });
      return d;
    }
    function poser(d, cote, index) {
      d.tour = cote;
      d[cote].main.push('chien-du-guet');
      const r = rpgJouerCreature(d, cote, 'chien-du-guet', null, { emplacement: index });
      assert.ok(r.ok, JSON.stringify(r));
      return r.entite;
    }
    async function render(d, cote, options = {}) {
      const libres = rpgCasesPose(d, cote, 'front').filter(c => !c.occupant).map(c => c.index);
      await act(async () => root.render(React.createElement(CreatureSlots, {
        duel: d, camp: d[cote], cote: cote === 'joueur' ? 'joueur' : 'ennemi',
        maximum: 8, deuxLignes: true, choixEmplacement: true,
        ligneChoisissable: 'front', casesPoseLegales: libres,
        onChoisirEmplacement: index => poser(d, cote, index), ...options,
      })));
    }
    const cases = () => [...document.querySelectorAll('[data-creature-slot-choix="true"]')].map(e => Number(e.dataset.caseIndex));
    const occupees = () => [...document.querySelectorAll('[data-creature-slot-occupe="true"]')].map(e => Number(e.dataset.caseIndex));

    for (const cote of ['joueur', 'sorcier']) {
      await t.test(`${cote} : le champ n’affiche pas les cases internes`, async () => {
        const d = partie();
        const ancienne = poser(d, cote, 0);
        // Ancienne partie : position conservée au fond sans marque « avancée ».
        // Le rendu des cartes et les règles lisent cette case, pas la fiche.
        ancienne.emplacement = 4;
        poser(d, cote, 1); poser(d, cote, 2);
        const avant = JSON.stringify(d);
        await render(d, cote);
        assert.equal(JSON.stringify(d), avant, 'l’affichage ne répare ni ne déplace les entités');
        assert.deepEqual(cases(), [], 'aucune case vide ou bouton de pose ne s’affiche');
        assert.deepEqual(occupees(), [], 'les positions occupées ne sont pas dessinées comme des emplacements');
        assert.equal(occupantsDeCamp(d, cote).length, 3, 'le moteur conserve les trois positions tactiques');
        assert.equal(ancienne.emplacement, 4, 'le rendu ne déplace aucune créature');
      });
      await t.test(`${cote} : une créature avancée ne réintroduit pas de cases visibles`, async () => {
        const d = partie(), autre = cote === 'joueur' ? 'sorcier' : 'joueur';
        const avancee = poser(d, cote, 0);
        avancee.campPose = autre; avancee.avancee = true;
        poser(d, cote, 1); poser(d, cote, 2);
        await render(d, cote);
        assert.deepEqual(cases(), []);
        assert.deepEqual(occupees(), []);
        await render(d, autre);
        assert.deepEqual(cases(), [], 'les envahisseurs n’affichent pas de case vide');
        assert.deepEqual(occupees(), [], 'les positions ne s’affichent pas côté adverse');
        await render(d, autre, { choixEmplacement: false, casesDeplacement: [0, 1], onChoisirDeplacement: () => {} });
        assert.equal(document.querySelectorAll('.rpg-creature-slot').length, 0);
      });
    }
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close();
    for (const [key, descriptor] of Object.entries(previous)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});

test('les deux rangées du plateau transmettent le duel aux cases', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  for (const cote of ['joueur', 'sorcier']) {
    assert.match(page, new RegExp(`<CreatureSlots\\s+duel=\\{duel\\}\\s+camp=\\{duel\\.${cote}\\}`));
  }
});
