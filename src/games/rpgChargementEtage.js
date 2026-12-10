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

const ILLUSTRATIONS = Object.freeze({
  'tour-des-listes': 'ifrit-al-ahmar',
  'tour-du-souk': 'ifrit-al-ahmar',
  'tour-des-sables': 'ifrit-des-ergs',
  'tour-des-abysses': 'leviathan',
  'tour-des-corsaires': 'la-barbe-rousse',
  'tour-du-fjord': 'valkyrie-des-glaces',
  'tour-du-soleil-rouge': 'daimyo-du-soleil-rouge',
  'tour-de-la-necropole': 'la-devoreuse',
  'tour-du-corbeau': 'maitre-des-corbeaux',
  'tour-du-sablier-renverse': 'archonte-du-sablier-noir',
  'tour-oubliee': 'tour-des-tenebres',
  'tour-des-souverains': 'souverain-de-la-lune-noire',
});

export function illustrationChargementEtage(tourId) {
  return `cards/landscape/plein/${ILLUSTRATIONS[tourId] ?? 'ifrit-al-ahmar'}.jpg`;
}

export function conseilChargementEtage(etageId) {
  const graine = [...String(etageId ?? '')].reduce((total, lettre) => total + lettre.codePointAt(0), 0);
  return RPG_CONSEILS_ETAGE[graine % RPG_CONSEILS_ETAGE.length];
}
