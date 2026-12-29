/**
 * La veillée d'armes — src/games/rpgVeillee.js
 * -------------------------------------------
 * Ce que l'accueil met à l'affiche : le héros du joueur face à l'adversaire
 * qui l'attend réellement en Conquête. Module pur : aucune règle de verrou ni
 * de progression n'est refaite ici, tout vient de `rpgStory.js`.
 */
import { personnageEtage, personnageHistoire, poseHistoire, regardHistoire } from './rpgStoryCast.js';
import { resumeTourHistoire, tourEstDebloquee } from './rpgStory.js';
import { RPG_STORY_TOURS } from './rpgStoryTours.js';
import { RPG_PROMO_SLIDES } from './rpgPromoSlides.js';

/** Sans avatar choisi, Fériel tient l'affiche ; Yamina la remplace face à elle-même. */
const HEROS_PAR_DEFAUT = 'feriel';
const HEROS_DE_REPLI = 'yamina';

/**
 * Le décor de chaque tour. Par défaut sa peinture (`tour.miniature`) ; ces
 * tours-ci ont une image en hauteur, trop claire, ou partagée avec une autre.
 */
const DECORS = Object.freeze({
  'tour-des-sables': 'sablier-promo/fond-sable.webp',
  'tour-de-la-necropole': 'sablier-promo/fond-egyptiens.webp',
  'tour-des-corsaires': 'sablier-promo/fond-pirates.webp',
  'tour-du-soleil-rouge': 'sablier-promo/fond-samourais.webp',
  'tour-des-souverains': 'sablier-story/decor-tour.jpg',
});

/** Les poses de duel sont peintes de face, sauf celles-ci, tournées vers la droite. */
const DUEL_VERS_LA_DROITE = Object.freeze(['meute-neiges', 'garde-fjord']);

/**
 * Le prochain combat : la dernière tour ouverte par le joueur si elle n'est pas
 * finie, sinon la première tour inachevée. Tout conquis, on propose la
 * revanche contre le dernier maître vaincu.
 */
export function prochainCombat(progression, derniereTourId = null) {
  const enCours = RPG_STORY_TOURS
    .filter((tour) => tourEstDebloquee(progression, tour.id))
    .map((tour) => ({ tour, resume: resumeTourHistoire(tour.id, progression) }))
    .filter(({ resume }) => resume.prochainId);
  const choix = enCours.find(({ tour }) => tour.id === derniereTourId) ?? enCours[0] ?? null;
  const tour = choix?.tour ?? RPG_STORY_TOURS.at(-1);
  const etage = choix
    ? tour.etages.find(({ id }) => id === choix.resume.prochainId)
    : tour.etages.at(-1);
  return {
    tour,
    etage,
    rang: tour.etages.indexOf(etage) + 1,
    total: tour.etages.length,
    vaincus: choix?.resume.vaincus ?? tour.etages.length,
    revanche: !choix,
  };
}

/** L'image de l'adversaire : son sprite de duel, sinon la peinture de sa carte. */
export function adversaireEnScene(etage, baseUrl = '/', cardArt = null) {
  const id = personnageEtage(etage.id);
  const personnage = id ? personnageHistoire(id) : null;
  if (personnage?.stand) {
    const enGarde = Boolean(personnage.poses?.duel);
    return {
      type: 'stand',
      src: poseHistoire(id, 'duel', baseUrl),
      miroir: enGarde ? DUEL_VERS_LA_DROITE.includes(id) : regardHistoire(id) === 'droite',
      carte: personnage.carte ?? null,
    };
  }
  // Le Sablier et le Fossoyeur n'ont volontairement pas de visage.
  return {
    type: 'carte',
    src: etage.avatar && cardArt ? cardArt(etage.avatar) : `${baseUrl}dos-de-carte.jpg`,
    miroir: false,
    carte: etage.avatar ?? null,
  };
}

/** Le héros du joueur : son avatar de profil, sinon une figure du récit. */
export function herosEnScene(avatarId, etage, baseUrl = '/') {
  const parDefaut = personnageEtage(etage.id) === HEROS_PAR_DEFAUT ? HEROS_DE_REPLI : HEROS_PAR_DEFAUT;
  // Un avatar retiré du jeu peut rester dans une vieille sauvegarde.
  const id = personnageHistoire(avatarId)?.stand ? avatarId : parDefaut;
  const personnage = personnageHistoire(id);
  return {
    id,
    nom: personnage.nom,
    src: poseHistoire(id, 'duel', baseUrl),
    miroir: !personnage.poses?.duel && regardHistoire(id) === 'gauche',
    carte: personnage.carte ?? null,
  };
}

export function decorDuCombat(tour, baseUrl = '/') {
  return `${baseUrl}${DECORS[tour.id] ?? `sablier-tours/${tour.miniature}`}`;
}

/** Un booster différent chaque jour sur l'étagère, le même toute la journée. */
export function boosterDuJour(maintenant = Date.now()) {
  return RPG_PROMO_SLIDES[Math.floor(maintenant / 86_400_000) % RPG_PROMO_SLIDES.length];
}

/** Les trois créatures les plus chères du deck, pour l'éventail de l'accueil. */
export function cartesEnEventail(cartes = []) {
  return [...new Map(cartes.map(({ carte }) => [carte.id, carte])).values()]
    .filter((carte) => carte.kind === 'creature')
    .sort((a, b) => (Number(b.cost) || 0) - (Number(a.cost) || 0))
    .slice(0, 3)
    .map(({ id }) => id);
}
