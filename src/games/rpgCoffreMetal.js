/**
 * Le métal d'un coffre de quête, choisi par ce qu'il rapporte.
 *
 * La règle est volontairement lisible d'un coup d'œil : **plus le coffre paie,
 * plus le métal est noble**. Le joueur n'a pas à lire le nombre pour savoir
 * lequel des trois coffres du jour vaut le détour — la couleur le lui dit
 * avant le chiffre.
 *
 * Les seuils tombent entre les récompenses réellement tirées par
 * `rpgQuetes.js`, jamais au milieu d'une valeur :
 *
 *   55, 60 ◈            → bronze   (les quêtes faciles)
 *   65, 70, 75 ◈        → argent   (les moyennes, et « le sorcier saigne »)
 *   80, 100 ◈           → or       (les difficiles, le Cachet, la Semaine)
 *
 * Le module est pur et sans dépendance : l'accueil (`RpgCoffreDore.jsx`) et
 * l'ouverture (`RpgCoffreOuverture.jsx`) y lisent la même image, et le CSS
 * retrouve le palier via l'attribut `data-coffre-metal`.
 *
 * Les identifiants `bronze` / `argent` / `or` sont ceux de `rpgCoffresQuetes.js`
 * (la rangée mobile) : le joueur retrouve le même vocabulaire d'un écran à
 * l'autre. Là-bas le métal suit le palier de la quête ; ici il suit le gain,
 * ce qui revient au même pour les quêtes et donne l'or au Cachet et à la
 * Semaine sans règle supplémentaire.
 */

/** En dessous, le bronze. */
export const SEUIL_ARGENT = 65;
/** À partir de là, l'or. */
export const SEUIL_OR = 80;

/**
 * Les cinq coffres peints, un par genre. `eclats` donne les deux teintes de ce
 * qui s'en échappe (le feu, puis son cœur presque blanc) : la lumière filtre
 * de la même couleur sur l'accueil et pendant l'ouverture.
 *
 * Les images sont rendues par `tools/coffret/rendre-coffres.py`, fermées puis
 * éveillées. L'intérieur n'existe pas : un coffre ne s'ouvre pas, il éclate.
 */
export const COFFRES_PEINTS = Object.freeze({
  bronze: Object.freeze({ eclats: Object.freeze(['#ff9d3c', '#fff0d2']) }),
  argent: Object.freeze({ eclats: Object.freeze(['#5aa8ff', '#e6f3ff']) }),
  or: Object.freeze({ eclats: Object.freeze(['#ffb84a', '#fff1c9']) }),
  royal: Object.freeze({ eclats: Object.freeze(['#3fc8ff', '#e2f9ff']) }),
  legende: Object.freeze({ eclats: Object.freeze(['#b060ff', '#f3e2ff']) }),
});

/**
 * L'échelle des gains, du moins noble au plus noble.
 *
 * Le violet n'y figure pas : ce n'est pas un cran de plus, c'est l'identité du
 * Coffre de la semaine. Il se demande explicitement (`metal="violet"`), il ne
 * se déduit pas d'un montant — sinon n'importe quelle quête à 80 ◈ le
 * déclencherait et la semaine ne serait plus reconnaissable.
 */
export const ORDRE_METAUX = Object.freeze(['bronze', 'argent', 'or']);

/** Le métal réservé au Coffre de la semaine. */
export const METAL_SEMAINE = 'violet';

/**
 * Le métal qui correspond à un gain.
 *
 * Un montant absent ou aberrant retombe sur le bronze plutôt que sur l'or :
 * un coffre dont on ignore la valeur ne doit pas promettre le meilleur butin.
 */
export function metalPourGain(montant) {
  const gain = Number(montant);
  if (!Number.isFinite(gain)) return 'bronze';
  if (gain >= SEUIL_OR) return 'or';
  if (gain >= SEUIL_ARGENT) return 'argent';
  return 'bronze';
}

/** Le coffre peint d'un métal ou d'un genre (`bronze` s'il est inconnu). */
export function coffrePeint(genre) {
  const id = genre === METAL_SEMAINE ? 'legende' : COFFRES_PEINTS[genre] ? genre : 'bronze';
  return { id, ferme: `coffres/coffre-${id}.webp`, eveille: `coffres/coffre-${id}-eveille.webp`, eclats: COFFRES_PEINTS[id].eclats };
}

/** Les trois libellés, pour les lecteurs d'écran et les infobulles. */
const LIBELLES_COFFRE = Object.freeze({
  bronze: 'coffre en bois à serrure dorée',
  argent: "coffre d'argent",
  or: "coffre d'or",
  violet: 'coffre violet',
});

/**
 * « coffre d'or », « coffre d'argent »… d'après le gain.
 *
 * Le métal ne doit pas être une information purement visuelle : un joueur qui
 * ne voit pas les couleurs l'entend dans le libellé du bouton.
 */
export function libelleCoffre(montant, metalForce = null) {
  return LIBELLES_COFFRE[metalForce ?? metalPourGain(montant)];
}
