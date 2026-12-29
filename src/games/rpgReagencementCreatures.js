/**
 * FLIP léger des rangées quand leur contenu se réorganise (arrivée, départ,
 * déplacement ou ouverture d'une pile).
 *
 * Les éléments animés sont les blocs réellement posés dans chaque rangée
 * (carte, prison ou pile), pas seulement le bouton `.rpg-card` : cela garde
 * ensemble les cartes imbriquées et leurs compteurs. On anime `left`/`top` sur
 * ces blocs positionnés en relatif, jamais `transform` ni `translate` : le
 * survol, la sélection, l'Envol et les cinématiques de combat restent libres.
 */
export const DUREE_REAGENCEMENT_CREATURE_MS = 420;

function valeurPositionCalculee(element, propriete) {
  const fenetre = element?.ownerDocument?.defaultView;
  const valeur = fenetre?.getComputedStyle?.(element)?.[propriete]
    ?? element?.style?.[propriete]
    ?? '';
  const nombre = Number.parseFloat(valeur);
  return Number.isFinite(nombre) ? nombre : 0;
}

/**
 * Relève la position de chaque créature visible dans sa rangée.
 * Une pile repliée représente tous ses identifiants au même emplacement.
 * `offsetLeft`/`offsetTop` mesurent la mise en page, sans inclure les FX CSS.
 * @param {Element|null} table
 * @returns {Map<string, { rangee: Element, element: Element, left: number, top: number }>}
 */
export function positionsReagencementCreatures(table) {
  const positions = new Map();
  const cartes = table?.querySelectorAll?.('.card-row [data-entity-id]') ?? [];

  for (const carte of cartes) {
    const rangee = carte.closest?.('.card-row');
    if (!rangee) continue;

    // L'élément qui participe au flex/grid de la rangée peut être un wrapper
    // de prison ou de pile. Son déplacement emporte toute la carte imbriquée.
    let bloc = carte;
    while (bloc.parentElement && bloc.parentElement !== rangee) bloc = bloc.parentElement;
    if (bloc.parentElement !== rangee) continue;

    const left = Number(bloc.offsetLeft);
    const top = Number(bloc.offsetTop);
    if (!Number.isFinite(left) || !Number.isFinite(top)) continue;

    const idsPile = bloc.dataset?.entitesPile?.trim().split(/\s+/).filter(Boolean) ?? [];
    const ids = idsPile.length ? idsPile : [carte.dataset?.entityId];
    for (const id of ids) {
      if (!id) continue;
      positions.set(String(id), { rangee, element: bloc, left, top });
    }
  }

  return positions;
}

/**
 * Calcule le retour en place des cartes déjà présentes qui ont changé de
 * position dans leur rangée. La comparaison de géométrie couvre aussi bien
 * l'insertion d'une nouvelle créature que le retrait d'une carte ou le
 * dépliage d'une pile ; les arrivantes et les changements de rangée gardent
 * leur propre cinématique. `accueil` signale une rangée qui reçoit une
 * arrivante : ses voisines doivent lui faire place sans attendre.
 * @param {Map} avant positions avant le changement de disposition
 * @param {Map} apres positions après le changement de disposition
 */
export function deplacementsReagencementCreatures(avant, apres) {
  if (!(avant instanceof Map) || !(apres instanceof Map)) return [];

  const mouvements = [];
  const blocsDejaAjoutes = new Set();
  const rangeesAccueil = new Set([...apres]
    .filter(([id, { rangee }]) => avant.get(id)?.rangee !== rangee)
    .map(([, { rangee }]) => rangee));
  for (const [id, positionApres] of apres) {
    const positionAvant = avant.get(id);
    if (!positionAvant || positionAvant.rangee !== positionApres.rangee) continue;

    const dx = positionAvant.left - positionApres.left;
    const dy = positionAvant.top - positionApres.top;
    if (Math.abs(dx) < 0.5 && Math.abs(dy) < 0.5) continue;
    if (blocsDejaAjoutes.has(positionApres.element)) continue;

    blocsDejaAjoutes.add(positionApres.element);
    mouvements.push({ element: positionApres.element, dx, dy, accueil: rangeesAccueil.has(positionApres.rangee) });
  }
  return mouvements;
}

/**
 * Joue le retour à la position calculée sans prendre la propriété `transform`
 * que les cartes utilisent déjà pour le survol et les états de combat.
 * @param {{element: Element, dx: number, dy: number, accueil?: boolean}[]} mouvements
 * @param {number} duree durée en millisecondes, réglage de vitesse appliqué
 * @param {number} attente temps passé à l'ancienne place avant de glisser : les
 *   places libérées par des mortes ne se comblent qu'après leur adieu
 * @returns {Animation[]}
 */
export function animerDeplacementsCreatures(mouvements, duree = DUREE_REAGENCEMENT_CREATURE_MS, attente = 0) {
  const dureeSure = Math.max(16, Number(duree) || DUREE_REAGENCEMENT_CREATURE_MS);
  const attenteSure = Math.max(0, Number(attente) || 0);
  const animations = [];

  for (const mouvement of mouvements ?? []) {
    const { element, dx, dy, accueil } = mouvement ?? {};
    if (typeof element?.animate !== 'function'
      || !Number.isFinite(dx)
      || !Number.isFinite(dy)) continue;

    // Les items de `.card-row` sont positionnés en relatif. On part de leur
    // valeur calculée après le reflow afin de respecter une éventuelle base CSS
    // non nulle, puis on rejoint cette base sans modifier le flux de la rangée.
    const left = valeurPositionCalculee(element, 'left');
    const top = valeurPositionCalculee(element, 'top');
    try {
      const animation = element.animate([
        { left: `${left + dx}px`, top: `${top + dy}px` },
        { left: `${left}px`, top: `${top}px` },
      ], {
        duration: dureeSure,
        easing: 'cubic-bezier(.22, .61, .36, 1)',
        delay: accueil ? 0 : attenteSure,
        // Pendant l'attente, la première image garde la carte à sa place.
        fill: 'backwards',
      });
      if (!animation) continue;
      animation.onfinish = () => animation.cancel?.();
      animations.push(animation);
    } catch {
      // Une implémentation sans Web Animations garde le placement normal :
      // l'effet visuel n'est jamais nécessaire au bon fonctionnement du duel.
    }
  }

  return animations;
}
