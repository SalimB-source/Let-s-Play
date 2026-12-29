/**
 * Sur le Navire Pirate, les créatures sont posées sur le pont : elles font
 * exactement le même mouvement que lui, à la même image.
 *
 * `rpgMerPeinte.js` déplace chaque point du pont de `ecart + lacet × hauteur`.
 * Vu d'une rangée, c'est un glissement (l'écart à la hauteur de son milieu) et
 * une inclinaison (la pente du lacet) : `translate` et `transform` les
 * reprennent tels quels. Main, avatars et commandes ne bougent pas.
 *
 * Les rangées ouvrent déjà leur propre contexte (`perspective`, voir
 * `rpg-avatars-plateau.css`) et n'ont aucun transform de base : rien ne change
 * à l'empilement ni au placement, et aucune remise en page n'a lieu.
 */
import { NAVIRE_ECART, balancementNavire } from './rpgMerPeinte.js';

/**
 * Débattement maximal, en part de la largeur de la table. Sur un téléphone, une
 * rangée pleine touche presque le bord : au-delà, sa dernière carte serait
 * coupée. Le navire entier ralentit alors, pas seulement les créatures.
 */
export const NAVIRE_DEBATTEMENT = 0.025;
/** Secondes que met le navire à reprendre son allure après une visée. */
const REPRISE = 0.6;
const AU_REPOS = Object.freeze({ ecart: 0, lacet: 0, roulis: 0, elan: 0 });

/**
 * Déplacement du pont, en pixels CSS, à `hauteur` pixels au-dessus du milieu de
 * la table. `largeurPeinture` : la peinture déborde de la table en portrait.
 */
export function decalagePont({ ecart, lacet }, largeurPeinture, hauteur) {
  return ecart * largeurPeinture / 1200 + lacet * hauteur;
}

/** Part de sa course que le navire peut prendre sur cette table. */
export function courseNavire(largeurPeinture, largeurTable) {
  const pleine = NAVIRE_ECART * largeurPeinture / 1200;
  return pleine > 0 ? Math.min(1, largeurTable * NAVIRE_DEBATTEMENT / pleine) : 1;
}

/** Les rangées que porte ce décor : les deux, ou celle de sa moitié de table. */
const RANGEES = {
  adverse: ':scope > .card-row--ennemi',
  joueur: ':scope > .card-row--equipe',
  entier: ':scope > .card-row',
};

/** Tient la barre : donne sa route au navire et la fait suivre aux créatures. */
export function porterCreatures(host) {
  const table = host.closest('.card-table');
  const cote = ['adverse', 'joueur'].find((nom) => host.classList.contains(`rpg-table-3d--${nom}`)) ?? 'entier';
  const rangees = () => [...(table?.querySelectorAll(RANGEES[cote]) ?? [])];
  let heure = null, dernier = 0, allure = 1;
  return {
    /** Déplace les rangées et renvoie la route à donner à la coque pour cette image. */
    animer(temps, largeurPeinture, { width, height }, calme = false) {
      if (heure === null) heure = dernier = temps;
      const delta = Math.max(0, temps - dernier);
      dernier = temps;
      // Les traits de visée sont tracés une fois : navire et créatures
      // s'arrêtent ensemble le temps de viser, puis repartent en douceur.
      if (table?.querySelector(':scope > .rpg-guide-cibles')) allure = 0;
      else allure += (1 - allure) * (1 - Math.exp(-delta / REPRISE));
      heure += delta * allure;
      const libre = calme ? AU_REPOS : balancementNavire(heure);
      const course = courseNavire(largeurPeinture, width);
      const route = { ...libre, ecart: libre.ecart * course, elan: libre.elan * course * allure };
      const poses = rangees().map((rangee) => [rangee,
        decalagePont(route, largeurPeinture, height / 2 - rangee.offsetTop - rangee.offsetHeight / 2)]);
      for (const [rangee, decalage] of poses) {
        rangee.style.translate = `${decalage.toFixed(2)}px 0`;
        rangee.style.transform = `matrix(1, 0, ${(-route.lacet).toFixed(5)}, 1, 0, 0)`;
      }
      return route;
    },
    /** Décor arrêté ou retiré : chaque créature revient sur sa case. */
    reposer() {
      heure = null; allure = 1;
      for (const { style } of rangees()) { style.translate = ''; style.transform = ''; }
    },
  };
}
