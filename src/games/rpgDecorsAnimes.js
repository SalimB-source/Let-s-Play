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
  'palais-du-pharaon': {
    type: 'flammes',
    foyers: [[112, 668], [1088, 668]],
    // Quatre bassins latéraux, alignés sur le décor peint en vue de dessus.
    eau: [
      'M48 115 Q78 88 113 105 Q143 124 133 170 L128 228 Q121 260 83 254 Q48 248 48 211Z',
      'M1152 115 Q1122 88 1087 105 Q1057 124 1067 170 L1072 228 Q1079 260 1117 254 Q1152 248 1152 211Z',
      'M48 470 Q78 443 113 460 Q143 479 133 525 L128 583 Q121 615 83 609 Q48 603 48 566Z',
      'M1152 470 Q1122 443 1087 460 Q1057 479 1067 525 L1072 583 Q1079 615 1117 609 Q1152 603 1152 566Z',
    ],
  },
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
