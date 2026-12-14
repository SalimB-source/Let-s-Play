import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import RpgDuelPage from '../src/games/RpgDuelPage.jsx';
import { RPG_STORY_PREVIOUS_STORAGE_KEY, RPG_STORY_STORAGE_KEY } from '../src/games/rpgStory.js';
import { recitHistoireVide } from '../src/games/rpgStoryFlow.js';
import { RPG_CONQUETE_RECIT_SCENES } from '../src/games/rpgConqueteRecit.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function cliquer(assert, element, hint) {
  assert.ok(element, `le contrôle est rendu : ${hint}`);
  await act(async () => { element.click(); });
  await wait(20);
  await act(async () => {});
}

async function ouvrirConquete(assert, container) {
  await cliquer(assert, container.querySelector('.rpg-mode-menu__hero-actions .rpg-menu-button--conquete'), 'accès à Conquête depuis Jouer');
  assert.ok(container.querySelector('.rpg-atlas'), 'la carte de Conquête est montée');
  assert.ok(container.querySelector('[data-conquete-chronique]'), 'la chronique est intégrée à cet écran');
  assert.equal(container.querySelector('.rpg-narrative'), null, 'aucun lecteur autonome de l’ancienne campagne n’est ouvert');
  assert.equal(container.querySelector('.rpg-story-tower'), null, 'l’ancienne galerie n’est pas le point d’entrée');
}

async function terminerEcriture(assert, lecteur) {
  await cliquer(assert, lecteur?.querySelector('[data-conquete-passer-ecriture]'), 'afficher le texte complet de la scène');
}

export async function checkRpgStoryNarrative(assert) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  let root = createRoot(container);
  const ancienneCle = RPG_STORY_PREVIOUS_STORAGE_KEY;
  const ancienneSauvegarde = {
    version: 2,
    etagesVaincus: ['listes-1'],
    recit: recitHistoireVide(),
  };
  const ancienneValeur = JSON.stringify(ancienneSauvegarde);
  const premiereScene = RPG_CONQUETE_RECIT_SCENES[0];

  try {
    window.localStorage.clear();
    window.localStorage.setItem('letsplay_sablier_sound_v1', 'off');
    window.localStorage.setItem(ancienneCle, ancienneValeur);
    await act(async () => root.render(<RpgDuelPage joueurDeck={['desert']} rng={() => 0.5} />));
    await ouvrirConquete(assert, container);

    assert.equal(window.localStorage.getItem(RPG_STORY_STORAGE_KEY), null,
      'la lecture seule de l’archive v2 ne déclenche pas de réécriture immédiate');
    assert.equal(window.localStorage.getItem(ancienneCle), ancienneValeur,
      'la clé historique demeure intacte avant toute nouvelle action');
    const chronique = container.querySelector('[data-conquete-chronique]');
    assert.equal(chronique.querySelector('[role="progressbar"]')?.getAttribute('aria-valuemax'), '24',
      'la chronique active expose 24 fragments');
    assert.equal(chronique.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'), '0',
      'la lecture de l’archive n’invente pas de fragments Conquête');

    await cliquer(assert, chronique.querySelector('.rpg-conquete-chronique__prochain button'), 'ouverture de la première scène');
    const lecteur = document.body.querySelector('[data-conquete-lecture]');
    assert.equal(lecteur?.querySelector('h1')?.textContent, premiereScene.titre,
      'la scène disponible s’ouvre en plein écran');
    assert.ok(lecteur?.querySelector('[data-conquete-illustration]')?.getAttribute('src')?.includes('atlas-01-entree-01.webp'),
      'l’ouverture est illustrée par la première peinture narrative');
    await terminerEcriture(assert, lecteur);
    await cliquer(assert, lecteur?.querySelector('[data-conquete-sauvegarder]'), 'validation de la lecture');

    const migree = JSON.parse(window.localStorage.getItem(RPG_STORY_STORAGE_KEY));
    assert.equal(migree.version, 3, 'une écriture effective utilise la version 3');
    assert.deepEqual(migree.etagesVaincus, ancienneSauvegarde.etagesVaincus,
      'les étages gagnés dans l’archive traversent la migration sans perte');
    assert.equal(migree.recit?.campagneId, ancienneSauvegarde.recit.campagneId,
      'l’ancien récit est conservé dans son champ d’archive');
    assert.deepEqual(migree.recit?.curseur, ancienneSauvegarde.recit.curseur,
      'le curseur historique est archivé sans le convertir en chronique active');
    assert.deepEqual(migree.recitConquete.scenesVues, [premiereScene.id],
      'la lecture n’ajoute que le fragment Conquête correspondant');
    assert.equal(window.localStorage.getItem(ancienneCle), ancienneValeur,
      'la sauvegarde v2 d’origine reste présente après la migration');
    assert.equal(container.querySelector('[data-conquete-chronique] [role="progressbar"]')?.getAttribute('aria-valuenow'), '1',
      'le compteur de la chronique ne mesure que ses propres lectures');

    const avantRelecture = window.localStorage.getItem(RPG_STORY_STORAGE_KEY);
    await cliquer(assert, chronique.querySelector('.rpg-conquete-chronique__journal summary'), 'ouverture du journal de lecture');
    await cliquer(assert, chronique.querySelector('.rpg-conquete-chronique__journal li button'), 'relecture de la scène archivée');
    const lecteurRelecture = document.body.querySelector('[data-conquete-lecture]');
    assert.equal(lecteurRelecture?.querySelector('h1')?.textContent, premiereScene.titre,
      'le journal rouvre la scène dans le même lecteur plein écran');
    await terminerEcriture(assert, lecteurRelecture);
    await cliquer(assert, lecteurRelecture?.querySelector('.rpg-conquete-lecture__principal'), 'retour à l’Atlas après relecture');
    assert.equal(window.localStorage.getItem(RPG_STORY_STORAGE_KEY), avantRelecture,
      'revoir une scène déjà lue ne change ni progression ni victoire');
    assert.deepEqual(JSON.parse(avantRelecture).etagesVaincus, ['listes-1'],
      'lecture et relecture ne modifient pas les victoires d’étage existantes');
  } finally {
    await act(async () => root.unmount());
    container.remove();
  }
}

export async function checkRpgStoryStorageDenied(assert) {
  window.localStorage.clear();
  window.localStorage.setItem('letsplay_sablier_sound_v1', 'off');
  const prototype = Object.getPrototypeOf(window.localStorage);
  const originalSetItem = prototype.setItem;
  prototype.setItem = () => { throw new Error('quota'); };
  const container = document.createElement('div');
  document.body.appendChild(container);
  const root = createRoot(container);
  try {
    await act(async () => root.render(<RpgDuelPage joueurDeck={['desert']} rng={() => 0.5} />));
    await ouvrirConquete(assert, container);
    const chronique = container.querySelector('[data-conquete-chronique]');
    await cliquer(assert, chronique.querySelector('.rpg-conquete-chronique__prochain button'), 'lecture sans stockage');
    const lecteur = document.body.querySelector('[data-conquete-lecture]');
    await terminerEcriture(assert, lecteur);
    await cliquer(assert, lecteur?.querySelector('[data-conquete-sauvegarder]'), 'validation sans stockage');
    assert.ok(chronique.querySelector('.rpg-conquete-chronique__alerte'),
      'le joueur est averti si sa sauvegarde locale est indisponible');
    assert.equal(chronique.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'), '1',
      'le fragment reste lisible dans la session courante malgré le refus d’écriture');
    assert.deepEqual(window.localStorage.getItem(RPG_STORY_STORAGE_KEY), null,
      'aucune progression n’est écrite lorsque le stockage refuse l’opération');
  } finally {
    await act(async () => root.unmount());
    prototype.setItem = originalSetItem;
    container.remove();
  }
}
