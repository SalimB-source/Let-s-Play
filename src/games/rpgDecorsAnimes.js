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
  // Repères relevés sur la peinture choisie (1920×1280 → 1200×800).
  // Les masques restent à l’intérieur de l’eau/du feu, jamais sur les pierres.
  'palais-du-pharaon': {
    type: 'eau-flammes', peintureAnimee: true,
    foyers: [[228, 393], [976, 396]],
    eau: [
      'M174 194 Q202 183 236 194 L230 237 L218 278 L205 320 L184 342 L158 350 L150 379 L138 424 L128 465 L119 503 L108 535 L98 578 L90 618 L74 661 L59 683 L52 671 L66 629 L62 607 L81 546 L88 509 L104 453 L114 396 L126 352 L139 290 L153 247Z',
      'M953 192 Q979 184 1003 192 L1016 230 L1021 276 L1041 324 L1048 353 L1055 384 L1068 426 L1080 470 L1085 517 L1095 565 L1105 611 L1119 656 L1129 708 L1127 739 L1109 737 L1096 699 L1090 649 L1074 595 L1057 541 L1043 492 L1031 455 L1030 426 L1028 389 L1028 358 L1005 335 L989 316 L981 275 L968 239Z',
    ],
    feux: [
      'M200 406 Q195 389 211 378 L218 364 L228 376 L241 372 Q262 388 250 408 Q227 419 200 406Z',
      'M949 407 Q941 390 957 380 L969 370 L979 379 L990 375 Q1009 393 998 410 Q972 420 949 407Z',
    ],
  },
  // Le bateau à la verticale (peinture v3) : deux bandes de mer pleine hauteur.
  // Les contours longent la coque et évitent les canons, qui restent immobiles.
  'navire-pirate': {
    type: 'navire', peintureAnimee: true,
    mers: [
      {
        contour: 'M0 0 H210 Q205 70 203 142 H170 V157 L141 152 V187 L170 183 V204 H202 L200 342 H168 V359 L129 355 V391 L168 388 V409 H199 L200 556 H170 V570 L134 566 V602 L170 599 V616 H201 Q203 710 207 800 H0Z',
        zone: { x: 0, y: 0, width: 214, height: 800 },
      },
      {
        contour: 'M1200 0 H988 Q993 70 995 145 H1022 V157 L1060 153 V187 L1022 183 V203 H996 L998 342 H1030 V357 L1072 355 V391 L1030 388 V408 H999 L998 556 H1027 V570 L1065 568 V603 L1027 599 V615 H997 Q994 710 991 800 H1200Z',
        zone: { x: 986, y: 0, width: 214, height: 800 },
      },
    ],
    pont: 'M254 0 H948 Q957 400 950 800 H248 Q241 400 254 0Z',
    lanternes: [[263, 131], [260, 344], [259, 620], [937, 133], [938, 344], [938, 621]],
    eclats: [[322, 62], [345, 88], [300, 98], [338, 130], [360, 60]],
  },
  'cercle-des-corbeaux': { type: 'neige', couleur: '#b7c5ee' },
  'sablier-renverse': { type: 'sables-magiques' },
  'fosse-de-l-oubliee': { type: 'brume', couleur: '#a68fc9' },
  'cimetiere-des-noms-effaces': { type: 'brume', couleur: '#9684b5' },
  'cour-du-fleau': { type: 'brume', couleur: '#a45f69' },
  'desert-de-verre': { type: 'cristal' },
  'abysses-phosphorescentes': { type: 'caustiques' },
  'iles-celestes': { type: 'aurore' },
};
