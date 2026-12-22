/**
 * L'endroit exact où une carte jouée va se poser.
 *
 * Les rangées du duel se recentrent à chaque arrivée : la place d'une nouvelle
 * créature n'existe pas encore quand elle quitte la main. On la réserve donc
 * dès le départ du vol — les voisines s'écartent, un repère s'allume à la place
 * libérée — et la carte vole jusqu'à ce repère, qu'elle remplace à la pose.
 */
import { cardById } from './rpgCards.js';
import { ligneDePose, ligneDeCase } from './rpgLignes.js';

/** Identifiant du repère dans le plan des colonnes : jamais une entité. */
export const POSE_VISEE_ID = '__pose-visee__';

/** Vingt-quatre pas par rangée, six par carte (voir `rpg-mana-essai.css`). */
const PAS_PAR_RANGEE = 24;
const PAS_PAR_CASE = 6;

/** La réserve latérale d'une structure ou d'un site ; `null` pour le reste. */
export function reserveDeCarte(carte) {
  if (carte?.kind !== 'site') return null;
  return carte.structure ? 'structure' : 'site';
}

/**
 * Décrit la pose à venir, ou `null` quand la carte n'occupe aucune place
 * (sort, arme, terrain).
 * @param {string[]} sansIds créatures sacrifiées par cette pose
 */
export function creerPoseVisee({ cote, carteId, sansIds = [], etat = 'vol' }) {
  const carte = cardById(carteId);
  if (!carte || !['creature', 'hero', 'site'].includes(carte.kind)) return null;
  const reserve = reserveDeCarte(carte);
  return { cote, carteId, sansIds, etat, reserve, ligne: reserve ? null : ligneDePose(carte) };
}

/**
 * La colonne de départ de chaque carte visible d'une rangée, groupe centré.
 * Le repère de pose y compte comme une carte : il prend la place que le moteur
 * donnera à la créature — en bout de rangée, ou celle de sa première victime.
 *
 * @param {{ visibles: object[], cases: Map<string, number>, largeur: (e: object) => number,
 *   pose?: object|null, ordre?: string[] }} options `ordre` : les identifiants
 *   des créatures du camp, dans l'ordre du moteur
 * @returns {Map<string, number>}
 */
export function colonnesCentrees({ visibles, cases, largeur, pose = null, ordre = [] }) {
  const colonnes = new Map();
  const sans = new Set(pose?.sansIds ?? []);
  const rangPose = sans.size ? ordre.findIndex((id) => sans.has(id)) : -1;
  for (const ligne of ['front', 'fond']) {
    const rang = visibles.filter((entite) => {
      const index = cases.get(entite.id);
      return Number.isInteger(index) && ligneDeCase(index - 1) === ligne && !sans.has(entite.id);
    });
    if (pose && !pose.reserve && pose.ligne === ligne) {
      // Un envahisseur se dessine après les créatures du camp : la nouvelle
      // venue passe devant lui.
      const suivante = rang.findIndex((entite) => {
        const place = ordre.indexOf(entite.id);
        return place < 0 || (rangPose >= 0 && place > rangPose);
      });
      rang.splice(suivante < 0 ? rang.length : suivante, 0, { id: POSE_VISEE_ID });
    }
    const pas = (entite) => PAS_PAR_CASE * (entite.id === POSE_VISEE_ID ? 1 : largeur(entite));
    const total = rang.reduce((somme, entite) => somme + pas(entite), 0);
    let colonne = Math.max(1, Math.floor((PAS_PAR_RANGEE - total) / 2) + 1);
    for (const entite of rang) {
      colonnes.set(entite.id, colonne);
      // Chaque carte occupe six pas complets : l'arrivée d'une créature
      // déplace les précédentes d'une vraie largeur, sans les recouvrir.
      colonne += pas(entite);
    }
  }
  return colonnes;
}

/** En ligne, la créature que l'adversaire vient de poser depuis sa main :
 * l'arbitre n'envoie que l'état d'après, la pose se lit par différence. */
export function cartePoseeParAdversaire(avant, apres) {
  const main = (etat) => etat?.sorcier?.mainCount ?? etat?.sorcier?.main?.length ?? 0;
  if (main(apres) >= main(avant)) return null;
  const connues = new Set((avant?.sorcier?.creatures ?? []).map((entite) => entite.id));
  return (apres?.sorcier?.creatures ?? []).find((entite) => !connues.has(entite.id) && !entite.jeton) ?? null;
}
