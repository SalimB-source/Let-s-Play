/**
 * Les moteurs 3D de la table, téléchargés à part — src/games/rpgSceneModules.js
 * ----------------------------------------------------------------------------
 * Chaque mise en ligne renomme les fichiers de `/assets/`. Une page ouverte
 * avant la mise en ligne, qui lance un duel après, demandait donc un fichier
 * disparu : « Failed to fetch dynamically imported module », et pas de décor.
 *
 * Deux parades :
 *   - `prechargerScenes3D` va chercher les moteurs dès l'ouverture du Sablier ;
 *     une fois en mémoire, ils survivent à toutes les mises en ligne ;
 *   - une coupure réseau passagère est retentée (voir `chargementJeu.js`).
 */
import { importerAvecReprise } from './chargementJeu.js';

const IMPORTATIONS = {
  table: () => import('./rpgTableScene.js'),
  galaxie: () => import('./rpgGalaxyScene.js'),
};

/**
 * Une seule importation par moteur, partagée par tous les demandeurs. Un échec
 * n'est pas retenu : la demande suivante repart sur le réseau.
 */
export function creerChargeurScenes(importations = IMPORTATIONS, options = {}) {
  const enMemoire = new Map();
  return (nom) => {
    if (!enMemoire.has(nom)) {
      const promesse = importerAvecReprise(importations[nom], options);
      enMemoire.set(nom, promesse);
      promesse.catch(() => enMemoire.delete(nom));
    }
    return enMemoire.get(nom);
  };
}

const chargerScene = creerChargeurScenes();

/** La fonction qui monte la scène du plateau demandé. */
export async function chargerMontageScene(plateauId) {
  if (plateauId === 'galaxie-des-heures') return (await chargerScene('galaxie')).mountGalaxyScene;
  return (await chargerScene('table')).mountTableScene;
}

/** Met les moteurs en mémoire. Un échec reste muet : le duel redemandera. */
export function prechargerScenes3D() {
  return Promise.allSettled(Object.keys(IMPORTATIONS).map(chargerScene));
}
