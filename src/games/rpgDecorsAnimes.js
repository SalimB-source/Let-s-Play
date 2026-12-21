/** Coordonnées dans la peinture 3:2 (1200×800), jamais dans la fenêtre.
 * Les calques suivent donc le même cadrage cover que le fond, même en portrait.
 * Japon/Nil ont déjà leurs animations dédiées et ne sont pas doublés ici. */
export const RPG_DECORS_ANIMES = {
  'table-des-heures': { type: 'flammes', foyers: [[104, 62], [1106, 76], [48, 658], [1152, 668]] },
  'erg-du-sahara': { type: 'sable' },
  'caravane-de-gourara': { type: 'sable' },
  'place-du-souk': { type: 'sable', couleur: '#e9bc75' },
  'village-viking': { type: 'neige', foyers: [[1069, 641], [1008, 716]] },
  // Les plumes et les braises dédiées restent en place ; aucune flamme ajoutée.
  'champ-de-bataille-viking': { type: 'neige' },
  // Le soleil bas tourne lentement et fait glisser les ombres des colonnes.
  'ruines-de-tipaza': { type: 'mer', soleil: true },
  // Les foyers suivent les deux braseros peints en bas du SVG (viewBox 1200×750),
  // reportés dans le repère commun 1200×800 du calque animé.
  'palais-du-pharaon': { type: 'flammes', foyers: [[112, 668], [1088, 668]] },
  'navire-pirate': { type: 'mer', eau: [[0, 0, 1200, 65], [0, 743, 1200, 57]] },
  'cercle-des-corbeaux': { type: 'neige', couleur: '#b7c5ee' },
  'sablier-renverse': { type: 'sables-magiques' },
  'fosse-de-l-oubliee': { type: 'brume', couleur: '#a68fc9' },
  'cimetiere-des-noms-effaces': { type: 'brume', couleur: '#9684b5' },
  'cour-du-fleau': { type: 'brume', couleur: '#a45f69' },
  'desert-de-verre': { type: 'cristal' },
  'abysses-phosphorescentes': { type: 'caustiques' },
  'iles-celestes': { type: 'aurore' },
};
