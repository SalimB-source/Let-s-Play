/**
 * Où l'entraîneur du premier duel pose sa lumière et son texte — src/games/rpgEntraineur.js
 *
 * Les conseils eux-mêmes viennent de `rpgPremierDuel.js`.
 */

/** Les éléments à éclairer pour chaque `cible` d'un conseil. Le premier sélecteur
 * qui trouve quelque chose l'emporte : un menu ouvert passe avant la carte qui l'ouvre. */
export const CIBLES_ENTRAINEUR = Object.freeze({
  passer: ['.rpg-annonce-sort__panel', '.rpg-annonce-sort__compact'],
  gardien: ['.rpg-wizard-plate--ennemi'],
  adverses: ['.rpg-card--ennemi.is-ciblable{entite}'],
  epees: ['.rpg-card__effet-btn--atk'],
  pretes: ['.rpg-card--equipe{entite}'],
  eclair: ['.rpg-card__effet-btn--effet'],
  visees: ['.is-ciblable{entite}'],
  rangee: ['.card-row--{camp} [data-zone-sort="ancre"][data-ligne="{ligne}"]'],
  activer: ['.rpg-zone-sort__valider'],
  porteurs: ['.rpg-card--equipe.is-ciblable[data-entity-id]'],
  structure: ['.rpg-card__effet-btn--ameliorer', '.rpg-sites-lateraux--joueur [data-site-slot="structure"]'],
  creature: ['.rpg-hand__card{carte}'],
  arme: ['.rpg-hand__card{carte}'],
  etal: ['.rpg-etal__ameliorer'],
  renouveler: ['.rpg-etal__renouveler'],
  fin: ['.rpg-btn--endturn:not(:disabled)'],
});

/** Les sélecteurs d'un conseil, dans l'ordre, pour la carte, la créature ou la rangée qu'il nomme. */
export function selecteursEntraineur({ cible, entite, carte, zone } = {}) {
  return (CIBLES_ENTRAINEUR[cible] ?? []).map((s) => s
    .replace('{entite}', entite ? `[data-entity-id="${entite}"]` : '[data-entity-id]')
    .replace('{camp}', zone?.camp === 'joueur' ? 'equipe' : 'ennemi').replace('{ligne}', zone?.ligne)
    .replace('{carte}', `[data-card-id="${carte}"]`));
}

const MARGE = 12;
const ECART = 16;
const borner = (v, min, max) => Math.max(min, Math.min(v, Math.max(min, max)));
const recouvrement = (a, b) =>
  Math.max(0, Math.min(a.left + a.width, b.left + b.width) - Math.max(a.left, b.left))
  * Math.max(0, Math.min(a.top + a.height, b.top + b.height) - Math.max(a.top, b.top));

/** Le texte se tient au milieu de l'écran. S'il cachait une zone éclairée, il
 * s'écarte juste assez pour la laisser libre. */
export function placerEntraineur(ecran, panneau, zones) {
  const centre = { left: (ecran.width - panneau.width) / 2, top: (ecran.height - panneau.height) / 2 };
  const places = [centre];
  for (const z of zones) places.push(
    { left: centre.left, top: z.top - panneau.height - ECART },
    { left: centre.left, top: z.top + z.height + ECART },
    { left: z.left - panneau.width - ECART, top: centre.top },
    { left: z.left + z.width + ECART, top: centre.top },
  );
  const notes = places.map((p) => {
    const place = {
      left: borner(p.left, MARGE, ecran.width - panneau.width - MARGE),
      top: borner(p.top, MARGE, ecran.height - panneau.height - MARGE),
    };
    return {
      place,
      cache: zones.reduce((somme, z) => somme + recouvrement({ ...place, width: panneau.width, height: panneau.height }, z), 0),
      ecart: Math.hypot(place.left - centre.left, place.top - centre.top),
    };
  });
  return notes.reduce((a, b) => (b.cache < a.cache || (b.cache === a.cache && b.ecart < a.ecart) ? b : a)).place;
}
