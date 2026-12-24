/**
 * Sur le Navire Pirate, les créatures posées sur le pont suivent le bateau.
 *
 * Les deux rangées du champ glissent avec la coque, en phase mais nettement
 * moins loin qu'elle : assez pour qu'on sente la mer, trop peu pour gêner la
 * lecture ou le doigt. Main, avatars et commandes ne bougent pas.
 *
 * Les rangées ouvrent déjà leur propre contexte (`perspective`, voir
 * `rpg-avatars-plateau.css`) : `translate` n'y change ni l'empilement ni le
 * placement, et reste au compositeur, sans remise en page.
 */
import { NAVIRE_ECART, balancementNavire } from './rpgMerPeinte.js';

/** Part du mouvement de la coque reprise par les créatures. */
export const CREATURES_PART = 0.45;
/** Débattement maximal, en part de la largeur de la table (téléphones). */
export const CREATURES_DEBATTEMENT = 0.016;
/** Secondes de retard sur la coque : départs et reprises sans à-coup. */
const INERTIE = 0.5;

/**
 * Décalage visé par les rangées en pixels, à l'instant `temps`. `largeurPeinture` et
 * `largeurTable` sont en pixels CSS ; la peinture déborde de la table en portrait.
 */
export function decalageCreatures(temps, largeurPeinture, largeurTable) {
  const coque = NAVIRE_ECART * largeurPeinture / 1200;
  if (!(coque > 0) || !(largeurTable > 0)) return 0;
  const amplitude = Math.min(coque * CREATURES_PART, largeurTable * CREATURES_DEBATTEMENT);
  return amplitude * balancementNavire(temps).ecart / NAVIRE_ECART;
}

/** Les rangées que porte ce décor : les deux, ou celle de sa moitié de table. */
const RANGEES = {
  adverse: ':scope > .card-row--ennemi',
  joueur: ':scope > .card-row--equipe',
  entier: ':scope > .card-row',
};

export function porterCreatures(host) {
  const table = host.closest('.card-table');
  const cote = ['adverse', 'joueur'].find((nom) => host.classList.contains(`rpg-table-3d--${nom}`)) ?? 'entier';
  const poser = (valeur) => table?.querySelectorAll(RANGEES[cote]).forEach((rangee) => { rangee.style.translate = valeur; });
  let position = 0, dernier = null;
  return {
    animer(temps, largeurPeinture, largeurTable) {
      const delta = dernier === null ? 0 : Math.max(0, temps - dernier);
      dernier = temps;
      // Les traits de visée sont tracés une fois : le champ se fige le temps de viser.
      if (table?.querySelector(':scope > .rpg-guide-cibles')) return;
      const visee = decalageCreatures(temps, largeurPeinture, largeurTable);
      position += (visee - position) * (1 - Math.exp(-delta / INERTIE));
      poser(`${position.toFixed(2)}px 0`);
    },
    /** Décor arrêté ou retiré : chaque créature revient sur sa case. */
    reposer() { position = 0; dernier = null; poser(''); },
  };
}
