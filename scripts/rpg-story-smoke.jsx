// Rendu réel de la Conquête dans jsdom : chronique intégrée, carte Atlas,
// fiche de tour, étages verrouillés, lancement de duel et relecture v3.
import React from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import RpgDuelPage from '../src/games/RpgDuelPage.jsx';
import { RPG_STORY_STORAGE_KEY } from '../src/games/rpgStory.js';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { RPG_CONQUETE_RECIT_SCENES } from '../src/games/rpgConqueteRecit.js';
import { rpgSorcierPv } from '../src/games/rpgDuel.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function checkRpgStory(assert) {
  const container = document.createElement('div');
  document.body.appendChild(container);
  let root = createRoot(container);
  const etagesClefs = ['listes-1', 'listes-2', 'listes-3'];
  const premiereScene = RPG_CONQUETE_RECIT_SCENES[0];

  const rendre = async () => act(async () => {
    root.render(<RpgDuelPage
      joueurDeck={['desert', 'desert', 'desert', 'desert', 'chien-du-guet', 'parade-du-verre', 'mer', 'djinn-de-foudre', 'fennec-des-decombres', 'desert']}
      sorcierDeck={['chien-du-guet', 'desert', 'chien-du-guet', 'desert', 'desert', 'desert', 'desert', 'desert', 'desert', 'desert']}
      rng={() => 0.999}
    />);
  });
  const boutons = () => [...container.querySelectorAll('button')];
  const cliquer = async (bouton, indice = '?') => {
    assert.ok(bouton, `le contrôle attendu existe (${indice})`);
    await act(async () => { bouton.click(); });
    await wait(30);
    await act(async () => {});
  };
  const progressionSauvee = () => {
    const brut = window.localStorage.getItem(RPG_STORY_STORAGE_KEY);
    assert.ok(brut, 'la progression v3 est sauvegardée dans la clé active');
    return JSON.parse(brut);
  };
  const ouvrirConquete = async (indice = 'carte Conquête') => {
    await cliquer(container.querySelector('.rpg-accueil .rpg-menu-button--conquete'), indice);
    assert.ok(container.querySelector('.rpg-story[aria-label="Conquête — Les routes de Veyra"]'),
      'l’écran actif est la Conquête');
  };
  const ouvrirFicheTour = async (tourId) => {
    const liste = container.querySelector('[aria-label="Afficher la liste des tours"]');
    if (liste) await cliquer(liste, 'liste des tours de l’Atlas');
    const choix = container.querySelector(`.rpg-atlas__liste button:nth-child(${RPG_STORY_TOURS.findIndex(tour => tour.id === tourId) + 1})`);
    assert.ok(choix?.textContent.includes(RPG_STORY_TOURS.find(tour => tour.id === tourId)?.nom),
      `${tourId} est présent dans la liste actuelle de l’Atlas`);
    await cliquer(choix, `sélection de ${tourId}`);
    const fiche = container.querySelector('.rpg-atlas-fiche');
    assert.ok(fiche && !fiche.hidden, 'la sélection ouvre la fiche de la tour');
    assert.equal(fiche.querySelector('.rpg-atlas-fiche__jouer')?.dataset.tour, tourId,
      'la fiche propose la tour sélectionnée');
    return fiche;
  };

  await rendre();
  await ouvrirConquete('carte Conquête depuis le menu');

  // La carte actuelle est l’Atlas illustré, pas l’ancienne galerie autonome.
  const carte = container.querySelector('.rpg-atlas');
  assert.ok(carte, 'la carte interactive de Bab El s’affiche');
  assert.equal(container.querySelectorAll('.rpg-atlas-lieu').length, RPG_STORY_TOURS.length,
    'les douze tours du catalogue sont repérées sur l’Atlas');
  assert.equal(container.querySelectorAll('.rpg-atlas canvas').length, 0,
    'la carte Atlas n’instancie pas les anciennes maquettes 3D');
  assert.equal(container.querySelectorAll('.rpg-story-tower').length, 0,
    'la galerie historique de maquettes n’est pas rendue');
  assert.equal(container.querySelectorAll('.rpg-narrative').length, 0,
    'aucun lecteur autonome de « La Dernière Liste » n’est monté');
  assert.ok([...container.querySelectorAll('.rpg-atlas-lieu img')]
    .every(image => image.dataset.towerModel && image.getAttribute('src').includes('sablier-conquete/tours/')),
  'les repères de l’Atlas chargent les monuments fixes du catalogue');

  // La nouvelle chronique est intégrée au même écran. La lire n’accorde pas de
  // victoire et ne touche pas au verrouillage des étages.
  const chronique = container.querySelector('[data-conquete-chronique]');
  assert.ok(chronique, 'la chronique est intégrée à l’écran Conquête');
  assert.ok(chronique.textContent.includes('Les routes de Veyra'), 'le titre de la chronique est affiché');
  const compteur = chronique.querySelector('[role="progressbar"]');
  assert.equal(compteur?.getAttribute('aria-valuemax'), '24', 'la chronique annonce ses 24 fragments');
  assert.equal(compteur?.getAttribute('aria-valuenow'), '0', 'aucun fragment n’est lu au départ');
  await cliquer(chronique.querySelector('.rpg-conquete-chronique__prochain button'), 'lecture de la première scène');
  const lecteur = document.body.querySelector('[data-conquete-lecture]');
  assert.equal(lecteur?.querySelector('h1')?.textContent, premiereScene.titre,
    'le fragment d’entrée de la première tour s’ouvre en plein écran');
  assert.ok(lecteur?.querySelector('[data-conquete-illustration]')?.getAttribute('src')?.includes('atlas-01-entree-01.webp'),
    'le lecteur montre la première illustration narrative en haute résolution');
  await cliquer(lecteur?.querySelector('[data-conquete-passer-ecriture]'), 'affichage complet du texte');
  await cliquer(lecteur?.querySelector('[data-conquete-sauvegarder]'), 'enregistrement de lecture');
  const apresLecture = progressionSauvee();
  assert.equal(apresLecture.version, 3, 'la lecture utilise le format de progression v3');
  assert.deepEqual(apresLecture.etagesVaincus, [], 'lire un fragment ne donne aucune victoire');
  assert.deepEqual(apresLecture.recitConquete.scenesVues, [premiereScene.id], 'seul le fragment lu est conservé');
  assert.equal(chronique.querySelector('[role="progressbar"]')?.getAttribute('aria-valuenow'), '1',
    'le compteur de lecture progresse indépendamment des étages');
  assert.equal(document.body.querySelector('[data-conquete-lecture]'), null,
    'inscrire la scène referme le lecteur plein écran');
  assert.equal(container.querySelector('.rpg-atlas')?.querySelectorAll('.rpg-atlas-lieu').length, 12,
    'la lecture ne quitte pas la carte de Conquête');

  // La carte permet de consulter la fiche, puis de lancer une tour déverrouillée.
  let fiche = await ouvrirFicheTour('tour-des-listes');
  assert.match(fiche.textContent, /La Tour des Listes/);
  assert.equal(fiche.querySelector('.rpg-atlas-fiche__jouer').disabled, false,
    'la première tour est jouable dans une progression neuve');
  await cliquer(fiche.querySelector('.rpg-atlas-fiche__jouer'), 'entrée dans la Tour des Listes');
  assert.ok(container.querySelector('.rpg-story__detail'), 'le détail d’étage actuel remplace la carte');
  assert.ok(container.querySelector('.rpg-story__back'), 'le détail permet de retourner à l’Atlas');
  assert.equal(container.querySelectorAll('.rpg-etage').length, RPG_STORY_TOURS[0].etages.length,
    'le détail présente les cinq étages de la première tour');
  const etage = id => container.querySelector(`.rpg-etage[data-etage="${id}"]`);
  assert.ok(etage('listes-1') && etage('listes-1').classList.contains('is-next'), 'le premier étage est jouable');
  assert.equal(container.querySelectorAll('.rpg-etage.is-locked').length, 4,
    'les étages suivants restent verrouillés avant la victoire');
  assert.equal(container.querySelector('.rpg-etage-fiche')?.dataset.etageFiche, 'listes-1',
    'le détail met le prochain défi en évidence');

  // Chaque étage est lancé depuis le détail et prépare un duel dédié à son
  // identifiant, avec le deck et le sorcier prévus pour cet étage.
  await cliquer(etage('listes-1'), 'lancement de listes-1');
  await cliquer(document.body.querySelector('[data-dialogue-gardien="listes-1"] [data-gardien-passer]'), 'fin du dialogue du gardien');
  const preparation = container.querySelector('.rpg-chargement-etage');
  assert.equal(preparation?.dataset.chargementEtage, 'listes-1',
    'la préparation annonce le duel neuf de l’étage choisi');
  await act(async () => { await wait(3100); });
  await act(async () => {});
  assert.ok(container.querySelector('.rpg-battle'), 'le duel de l’étage remplace l’écran de sélection');
  assert.equal(container.querySelector('.rpg-atlas'), null, 'le duel ne laisse pas la carte active derrière lui');
  const navEtage = container.querySelector('.rpg-duel-nav__story');
  assert.match(navEtage?.textContent ?? '', /CONQUÊTE/);
  assert.match(navEtage?.textContent ?? '', /Le Guetteur de palier/);
  const plaque = container.querySelector('.rpg-wizard-plate--ennemi');
  assert.match(plaque?.textContent ?? '', /Le Guetteur de palier/,
    'la plaque adverse porte le gardien de listes-1');
  assert.match(plaque?.textContent ?? '', /Vigie de la Chambre/,
    'la plaque précise la fonction du gardien');
  assert.equal(plaque?.querySelector('.rpg-wizard-plate__hp-value')?.textContent.trim(), String(rpgSorcierPv(0)),
    'le duel utilise la puissance déclarée de l’étage');
  const apresLancement = progressionSauvee();
  assert.deepEqual(apresLancement.etagesVaincus, [], 'lancer un duel ne marque pas l’étage comme vaincu');

  // Le menu du duel rend la main au détail de la Conquête ; Retour aux tours
  // retrouve la carte et permet de relire la progression plus tard.
  await cliquer(boutons().find(bouton => bouton.textContent.trim() === 'Menu'), 'retour au menu Conquête');
  assert.ok(container.querySelector('.rpg-story'), 'le menu de Conquête revient après le duel');
  if (container.querySelector('.rpg-story__detail')) {
    await cliquer(container.querySelector('.rpg-story__back'), 'retour du détail à la carte');
  }
  assert.ok(container.querySelector('.rpg-atlas'), 'la carte Atlas est à nouveau accessible');

  // Remonter une sauvegarde v3 avec trois étages déjà déblayés : la carte et le
  // détail reprennent la bonne ascension, sans réinitialiser les données lues.
  await act(async () => { root.unmount(); });
  window.localStorage.setItem(RPG_STORY_STORAGE_KEY, JSON.stringify({
    version: 3,
    etagesVaincus: etagesClefs,
    recit: null,
    recitConquete: { version: 1, scenesVues: [premiereScene.id], choixFin: null },
  }));
  root = createRoot(container);
  await rendre();
  await ouvrirConquete('carte Conquête après remontage');
  assert.equal(container.querySelector('.rpg-conquete-chronique [role="progressbar"]')?.getAttribute('aria-valuenow'), '1',
    'le fragment lu est conservé après remontage');
  fiche = await ouvrirFicheTour('tour-des-listes');
  assert.match(fiche.querySelector('.rpg-atlas-fiche__jouer')?.textContent ?? '', /Reprendre l’ascension/,
    'la fiche annonce la reprise d’une tour déjà commencée');
  await cliquer(fiche.querySelector('.rpg-atlas-fiche__jouer'), 'reprise de la Tour des Listes');
  assert.equal(container.querySelector('.rpg-tour-etages__titre')?.textContent.includes('3 / 5 étages déblayés'), true,
    'le détail restitue le compteur de trois étages');
  assert.ok(etage('listes-4') && etage('listes-4').classList.contains('is-next'),
    'l’étage suivant est jouable après relecture de la sauvegarde');
  assert.ok(etage('listes-5')?.classList.contains('is-locked'), 'les étages non atteints restent verrouillés après remontage');

  await act(async () => { root.unmount(); });
}
