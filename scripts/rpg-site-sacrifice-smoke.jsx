import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage from '../src/games/RpgDuelPage.jsx';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgJouerCreature } from '../src/games/rpgDuel.js';
import { installerDeckMaisonDeTest, passerMulligan } from './rpg-duel-start.js';

export async function checkSiteSacre(assert) {
  window.localStorage.clear();
  window.matchMedia = () => ({ matches: false, addEventListener() {}, removeEventListener() {} });
  const deck = ['tercio-de-cuivre', 'pilote-de-la-carreira', 'le-renegat', 'negociant-des-ranscons', 'galion-de-la-flotte', 'le-routier', 'le-grand-debarquement', 'haut-fond', 'vipere-de-verre', 'lettre-de-marque', 'grappin-d-abordage', 'baton-des-citernes', 'cotre-de-course', 'tislit-des-aures', 'mousse-des-galiotes'].flatMap(id => [id, id]);
  installerDeckMaisonDeTest(deck);
  const container = document.createElement('div'); document.body.append(container);
  const root = createRoot(container);
  const click = async (el) => { assert.ok(el, 'commande visible'); assert.equal(el.disabled, false); await act(async () => el.click()); };
  try {
    await act(async () => root.render(<RpgDuelPage joueurDeck={deck} sorcierDeck={deck} rng={() => .9} />));
    await click([...container.querySelectorAll('.rpg-mode-menu__switch button')].find(el => el.textContent.trim().endsWith('Deck')));
    await click(container.querySelector('.rpg-deck-choice__button'));
    await click(container.querySelector('.rpg-deck-detail__play'));
    await passerMulligan(container, click);
    const duel = window.__RPG_DUEL__;
    duel.joueur.or = 100;
    duel.numeroTour = 10; duel.premierTour = false; duel.joueur.manaChoixEnAttente = null;
    for (const id of ['forge-des-rois-cendres', 'source-de-bimini', 'le-tresor-de-lima']) {
      duel.joueur.mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40]));
      duel.joueur.invocationNormaleJouee = false;
      duel.joueur.main = [id, ...Array(5).fill('chien-du-guet')];
      const pose = rpgJouerCreature(duel, 'joueur', id, null, { emplacement: 0 });
      assert.ok(pose.ok, pose.raison);
      await act(async () => window.__RPG_FORCE__());
      const carte = container.querySelector(`.rpg-card[data-entity-id="${pose.entite.id}"]`);
      assert.ok(carte?.querySelector('.rpg-site-cube'));
      // La pose du site lance un flash qui bloque les entrées pendant une seconde.
      await act(async () => new Promise(resolve => setTimeout(resolve, 1100)));
      await click(carte);
      assert.ok(!container.querySelector('.rpg-card__effet-menu [aria-label="Attaquer"]'), 'le site ne propose pas d’attaque');
      await click(container.querySelector('.rpg-card__effet-menu [aria-label="Envoyer le site au cimetière"]'));
      assert.ok(duel.joueur.cimetiere.includes(id));
      assert.ok(!duel.joueur.creatures.some(e => e.id === pose.entite.id));
    }
    duel.joueur.main = ['chien-du-guet']; duel.joueur.invocationNormaleJouee = false;
    const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet', null, { emplacement: 0 });
    assert.ok(chien.ok, chien.raison); chien.entite.ready = true;
    await act(async () => window.__RPG_FORCE__());
    await click(container.querySelector(`.rpg-card[data-entity-id="${chien.entite.id}"]`));
    await click(container.querySelector('.rpg-card__effet-menu [aria-label="Défendre"]'));
    assert.equal(chien.entite.defensePreparee, true); assert.equal(chien.entite.bouclier, 1);
    assert.ok(container.querySelector('.rpg-gold-counter'));
  } finally { await act(async () => root.unmount()); container.remove(); window.localStorage.clear(); }
}
