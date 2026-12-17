import { cardArt, cardArtPaysage } from './rpgCardArt.js';
import { illustrationEtageTour } from './rpgEtageMiniature.js';

/** Présentation uniquement : le délai ne crée aucun duel et ne donne aucun gain. */
export const RPG_CHARGEMENT_ETAGE_MS = 3000;
export const RPG_CONSEILS_ETAGE = Object.freeze([
  'Votre main peut contenir six cartes au maximum. Gardez de la place pour vos prochaines pioches.',
  'Les armes se commandent depuis le menu d’action de la créature qui les porte.',
  'Une créature étourdie ne peut effectuer aucune action tant que l’étourdissement est actif.',
  'Les Structures ne combattent pas. Elles vous rapportent de l’or à partir de votre prochain début de tour.',
  'Avant d’attaquer, comparez l’attaque, la défense et les capacités des créatures en présence.',
  'Vous pouvez consulter les détails d’une carte pour relire ses capacités avant de prendre votre décision.',
]);

/** Peinture du gardien de cet étage, avec un panorama lorsqu'il existe.
 * Les étages sans avatar dédié réutilisent le choix visuel établi pour leur
 * miniature, au lieu d'afficher une image générique de la tour. */
export function illustrationChargementEtage(etage) {
  const adversaireId = illustrationEtageTour(etage);
  return cardArtPaysage({ carteId: adversaireId }) ?? cardArt(adversaireId);
}

export function conseilChargementEtage(etageId) {
  const graine = [...String(etageId ?? '')].reduce((total, lettre) => total + lettre.codePointAt(0), 0);
  return RPG_CONSEILS_ETAGE[graine % RPG_CONSEILS_ETAGE.length];
}
