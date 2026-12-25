/**
 * Le Sablier — **quelle zone pour quelle carte**.
 *
 * Un effet de masse ne balaie plus la table : il couvre une zone que le
 * lanceur désigne (`rpgZones.js`). Cette table dit la forme de chaque carte ;
 * tout le reste — géométrie, ancre, filtrage — est générique.
 *
 * Trois formes, et une règle de lecture :
 *
 * - `rangee` — **une rangée au choix** : la règle de tout effet qui balaie une
 *   rangée, une ligne ou une colonne. Le lanceur désigne le front ou le fond ;
 * - `deux-rangees` — **les deux rangées adverses**, sans choix à faire. Réservé
 *   aux grandes arrivées, qui coûtent cher et ne se jouent qu'une fois : un
 *   effet rechargeable garde une seule rangée ;
 * - `carre` — une **zone de quatre** (deux colonnes × les deux lignes d'un
 *   camp), pour les fiches de sorts archivées. Aucune créature ne vise un
 *   carré : celle qui reprend un de ces sorts choisit une rangée.
 *
 * Une carte absente de la table garde son effet global : rien ne change pour
 * elle.
 */
export const RPG_ZONE_CARTES = Object.freeze({
  // --- Sorts de dégâts de masse -------------------------------------------
  'tempete-de-sable': { forme: 'rangee' },
  'brume-du-fjord': { forme: 'rangee' },
  'vent-rouge': { forme: 'rangee' },
  'hurlement-du-blizzard': { forme: 'rangee' },
  'brisure-de-verre': { forme: 'rangee' },
  'nuage-de-cendres': { forme: 'carre' },
  verglas: { forme: 'carre' },
  // Sorts symétriques : la rangée choisie peut être alliée ou adverse.
  'grand-hiver': { forme: 'rangee' },
  'tempete-de-foudre-et-de-givre': { forme: 'rangee' },
  // Masses qui ne blessent pas : elles suivent la même règle.
  'neige-noire': { forme: 'carre' },
  embuscade: { forme: 'carre' },
  'ressac-de-la-lune-noire': { forme: 'rangee' },

  // --- Effets de masse portés par des créatures ---------------------------
  'dragon-du-brasier': { forme: 'rangee' },
  'archere-viking-du-givre': { forme: 'rangee' },
  'haldor-elu-des-tempetes': { forme: 'rangee' },
  'hibou-archer-des-ramures': { forme: 'rangee' },
  'chevalier-serpent-des-salines': { forme: 'rangee' },
  'polypheme-le-cyclope': { forme: 'deux-rangees' },
  'braisier-du-souk': { forme: 'rangee' },
  'valkyrie-des-glaces': { forme: 'rangee' },
  susanoo: { forme: 'rangee' },
  'traqueuse-du-givre-silencieux': { forme: 'rangee' },
  'sanguinaire-des-dunes': { forme: 'rangee' },
  'geant-des-banquises': { forme: 'rangee' },
  'le-cavalier-du-bucher': { forme: 'rangee' },
  'le-cavalier-du-ressac-gele': { forme: 'deux-rangees' },
  leviathan: { forme: 'deux-rangees' },
  'titan-des-heures': { forme: 'deux-rangees' },
  'jotunn-du-premier-hiver': { forme: 'deux-rangees' },
  'sablier-incarne': { forme: 'deux-rangees' },
  'celui-qui-efface': { forme: 'deux-rangees' },
  'tour-des-tenebres': { forme: 'rangee' },
});

/** La forme de zone d'une carte, ou `null` si son effet reste global. */
export function zoneFormeCarte(carteId) {
  return RPG_ZONE_CARTES[carteId]?.forme ?? null;
}

/**
 * Le camp que l'effet impose à sa zone, ou `null` si le lanceur peut viser les
 * deux : un soin reste chez soi, une vague hostile ne se pose pas sur son
 * propre camp, un effet symétrique laisse le choix.
 */
export function campDeZoneImpose(effet, cote = 'joueur') {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  if (effet?.type === 'soin-creatures') return cote;
  if (effet?.cible === 'toutes-autres' || effet?.inclutAllies) return null;
  return adv;
}

/** L'arrivée de cette carte demande-t-elle une rangée au joueur ? */
export function arriveeChoisitRangee(carte) {
  return Boolean(carte?.arrivee) && zoneFormeCarte(carte.id) === 'rangee'
    && ['toutes-creatures', 'toutes-autres', 'creatures-adverses'].includes(carte.arrivee.cible);
}
