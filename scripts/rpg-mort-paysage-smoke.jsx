import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import RpgDuelPage from '../src/games/RpgDuelPage.jsx';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgJouerCreature } from '../src/games/rpgDuel.js';
import { installerDeckMaisonDeTest, passerMulligan } from './rpg-duel-start.js';

export async function checkMortPaysage(assert) {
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
    for (const [id, largeur] of [['jarl-au-marteau-de-guerre', 2], ['orochi', 3]]) {
      duel.joueur.mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40]));
      duel.joueur.invocationNormaleJouee = false;
      duel.joueur.main = [id, ...Array(5).fill('chien-du-guet')];
      const pose = rpgJouerCreature(duel, 'joueur', id, null, { emplacement: 0 });
      assert.ok(pose.ok, pose.raison); assert.equal(pose.entite.largeurCases, largeur);
      await act(async () => window.__RPG_FORCE__());
      const carte = container.querySelector(`.rpg-card[data-entity-id="${pose.entite.id}"]`);
      assert.ok(carte);
      const src = carte.querySelector('.rpg-card__img--paysage').getAttribute('src');
      assert.match(src, /\/cards\/landscape\/plein\//);
      await click(carte);
      await click(container.querySelector('.rpg-card__effet-menu [aria-label="Envoyer la créature au cimetière"]'));
      assert.ok(duel.joueur.cimetiere.includes(id));
      const fantome = container.querySelector(`[data-rpg-destroyed-id="${pose.entite.id}"]`);
      assert.ok(fantome, 'une mort réelle déclenche le fantôme');
      const art = fantome.querySelector('.rpg-card-destruction-fx__art');
      assert.equal(art.getAttribute('src'), src, 'aucun retour à la peinture portrait');
      assert.ok(art.classList.contains('is-paysage') && art.classList.contains('is-prolonge'));
      assert.equal(fantome.querySelector('.rpg-card-destruction-fx__fond').getAttribute('src'), src);
      await act(async () => new Promise(resolve => setTimeout(resolve, 1500)));
      assert.ok(!container.querySelector(`[data-rpg-destroyed-id="${pose.entite.id}"]`), 'le fantôme se nettoie après son animation');
    }
  } finally { await act(async () => root.unmount()); container.remove(); window.localStorage.clear(); }
}
