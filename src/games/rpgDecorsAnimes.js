/** Coordonnées dans la peinture 3:2 (1200×800), jamais dans la fenêtre.
 * Les calques suivent donc le même cadrage cover que le fond, même en portrait.
 * Japon/Nil ont déjà leurs animations dédiées et ne sont pas doublés ici. */
export const RPG_DECORS_ANIMES = {
  // La Table vue de dessus (peinture v3) : l'astrolabe et les bougies vivent
  // dans la scène 3D, voir `rpgAstrolabeVivant.js`. Vitesses en radians/s ;
  // l'anneau des lunes avance par crans. Le SVG n'ajoute que les halos.
  'table-des-heures': {
    type: 'flammes', foyers: [[62, 14], [1138, 96], [1171, 712]],
    astrolabe: {
      centre: [600, 400],
      anneaux: [
        { r0: 102, r1: 205, vitesse: 0.036 },
        { r0: 205, r1: 257, cran: -Math.PI / 90 },
        { r0: 257, r1: 324.7, vitesse: 0.017 },
      ],
      flammes: [[62, 12, 22], [27, 73, 18], [1138, 96, 18], [1193, 47, 20], [1171, 712, 21], [1137, 779, 18]],
    },
  },
  'erg-du-sahara': { type: 'sable' },
  'caravane-de-gourara': { type: 'sable' },
  'place-du-souk': { type: 'sable', couleur: '#e9bc75' },
  'village-viking': { type: 'neige', foyers: [[1069, 641], [1008, 716]] },
  // Les plumes et les braises dédiées restent en place ; aucune flamme ajoutée.
  'champ-de-bataille-viking': { type: 'neige' },
  // Tipaza vue de dessus (peinture v4) : un promontoire entre deux mers. Les
  // contours suivent les rochers peints ; la houle vient se briser dessus.
  'ruines-de-tipaza': {
    type: 'promontoire', peintureAnimee: true,
    mers: [
      {
        contour: 'M0 0L0 800L137 800L136 791L150 778L161 773L153 761L141 753L145 740L151 733L145 726L145 719L152 714L157 714L163 720L163 726L156 731L158 735L169 730L181 735L194 723L199 711L192 687L181 676L163 671L159 668L149 647L119 609L114 599L114 592L119 586L151 576L166 578L176 574L189 563L199 563L205 567L209 561L205 557L199 539L190 529L177 523L172 513L155 518L148 515L141 505L141 489L150 479L159 476L166 479L169 477L171 467L165 461L166 445L155 440L144 424L131 432L108 425L98 411L98 404L94 397L98 382L112 367L109 364L104 365L98 361L101 355L105 353L112 357L126 349L139 359L141 355L137 344L141 335L150 327L177 321L173 311L169 265L167 263L159 267L145 260L139 261L128 255L124 248L125 235L133 225L144 225L156 220L168 223L171 221L165 198L167 186L154 160L147 159L137 165L123 157L115 139L117 129L111 119L103 118L99 111L109 104L106 100L106 94L113 90L123 93L125 96L125 102L135 105L155 69L170 64L192 66L201 56L166 39L131 7L131 0ZM108 35L116 29L133 34L137 37L141 51L134 55L126 55L108 39Z',
        zone: { x: 0, y: 0, width: 215, height: 800 }, dx: 90, dy: 25,
      },
      {
        contour: 'M1047 0L1051 8L1050 15L1056 21L1056 25L1049 30L1049 38L1061 55L1062 65L1057 73L1050 79L1050 83L1041 87L1040 91L1051 96L1057 107L1063 107L1069 111L1077 110L1084 113L1099 129L1108 133L1112 157L1121 158L1127 163L1128 171L1124 176L1135 187L1135 191L1126 195L1118 205L1122 213L1119 223L1125 229L1125 237L1122 240L1089 243L1074 231L1065 232L1063 236L1069 243L1066 259L1061 263L1051 263L1036 255L1033 257L1039 267L1047 268L1050 273L1047 287L1055 301L1055 310L1048 321L1061 325L1081 345L1080 351L1076 355L1065 358L1077 373L1075 391L1080 399L1079 420L1073 424L1055 415L1048 425L1040 424L1028 415L1023 417L1023 422L1027 429L1032 427L1044 432L1051 428L1057 432L1057 436L1050 443L1047 449L1050 458L1049 465L1052 467L1059 465L1071 470L1071 476L1064 481L1065 488L1081 505L1091 511L1091 522L1103 527L1103 531L1095 536L1095 544L1085 549L1088 558L1083 563L1081 583L1071 596L1071 609L1065 615L1061 624L1071 633L1071 643L1079 653L1081 661L1084 664L1091 662L1097 667L1101 683L1099 687L1098 705L1095 714L1101 721L1110 722L1119 731L1116 740L1112 743L1105 743L1097 738L1087 744L1083 751L1072 761L1072 764L1082 775L1094 783L1098 789L1099 800L1200 800L1200 0Z',
        zone: { x: 985, y: 0, width: 215, height: 800 }, dx: -90, dy: 25,
      },
    ],
    sol: 'M0 0H1200V800H0Z',
    feux: [[839, 72], [263, 348], [347, 679], [844, 682]],
    flammes: [[839, 66, 19], [263, 344, 19], [347, 676, 19], [844, 677, 19]],
  },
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
    sol: 'M254 0 H948 Q957 400 950 800 H248 Q241 400 254 0Z',
    feux: [[263, 131], [260, 344], [259, 620], [937, 133], [938, 344], [938, 621]],
    eclats: [[322, 62], [345, 88], [300, 98], [338, 130], [360, 60]],
  },
  'cercle-des-corbeaux': { type: 'neige', couleur: '#b7c5ee' },
  'sablier-renverse': { type: 'sables-magiques' },
  'fosse-de-l-oubliee': { type: 'brume', couleur: '#a68fc9' },
  'cimetiere-des-noms-effaces': { type: 'brume', couleur: '#9684b5' },
  'cour-du-fleau': { type: 'brume', couleur: '#a45f69' },
  'desert-de-verre': { type: 'cristal' },
  // Abysses vues de dessus (peinture v3) : tout vit dans la scène 3D, voir
  // `rpgAbysseVivant.js`. Le calque SVG n'ajoute que ses bulles.
  'abysses-phosphorescentes': {
    type: 'caustiques',
    abysse: {
      sceau: [598, 357],
      algues: [[112, 460, 105, 75], [150, 162, 52, 38], [1112, 88, 90, 75], [1088, 250, 72, 52], [1092, 642, 92, 72]],
      anemones: [[218, 62, 28], [118, 230, 46], [183, 183, 24], [295, 478, 32], [180, 520, 28], [110, 575, 20], [118, 645, 20],
        [1038, 125, 46], [1097, 375, 34], [975, 198, 24], [1115, 520, 30], [1050, 712, 38]],
      fosses: [
        'M0 0L0 800L40 800L51 759L78 743L80 726L93 710L90 688L98 666L86 633L65 623L43 628L35 619L45 600L78 596L85 581L60 537L37 522L53 468L31 453L29 443L60 408L100 396L113 371L94 348L72 353L57 349L49 322L30 312L29 294L55 278L66 249L63 226L73 207L96 200L109 180L108 165L122 141L121 98L88 81L57 18L61 0Z',
        'M1050 0L1068 28L1086 31L1098 45L1129 46L1142 63L1159 67L1166 77L1151 102L1153 118L1147 126L1101 130L1082 147L1105 215L1122 238L1120 251L1098 265L1100 275L1131 301L1118 343L1134 359L1163 357L1175 371L1171 444L1163 451L1137 451L1126 461L1125 488L1140 511L1139 543L1114 579L1099 581L1092 589L1105 609L1123 612L1142 603L1159 616L1161 627L1147 643L1156 662L1154 692L1133 712L1099 705L1090 720L1103 744L1122 760L1125 782L1119 800L1200 800L1200 0Z',
      ],
    },
  },
  // Plaines vues de dessus : le vent couche les herbes dans la scène 3D
  // (`rpgPlaineVivante.js`), les feuilles volent sur toute la table.
  'plaines-de-yotei': {
    type: 'plaine', peintureAnimee: true,
    plaine: {
      herbes: [
        'M264 0L384 0L352 48L296 48Z',
        'M0 132L104 148L120 200L132 264L104 292L0 344Z',
        'M0 400L104 384L164 368L208 392L260 416L264 456L232 496L192 512L120 552L48 592L0 624Z',
        'M0 664L104 696L184 648L240 616L272 592L296 616L320 696L368 712L376 752L400 800L0 800Z',
        'M888 0L1200 0L1200 376L1160 376L1144 312L1096 280L1144 224L1136 128L1064 92L976 96L944 48L904 32Z',
        'M872 800L904 744L952 752L1000 800Z',
      ],
      feuillages: [[126, 46, 155, 108], [1112, 618, 172, 212]],
      // Rochers, lanternes, barrières, sabre, chapeau et shamisen.
      fixes: [[154, 212, 52, 74], [140, 594, 116, 84], [68, 344, 84, 30], [1048, 196, 104, 96], [1034, 416, 54, 72],
        [1110, 344, 62, 44], [964, 534, 46, 42], [964, 640, 38, 44], [904, 740, 50, 36]],
    },
    feux: [[158, 222], [1026, 431]],
    souffles: [[90, 250], [420, 610], [640, 330]],
    // Hauteur de départ, taille, et vrai pour une feuille d’érable.
    feuilles: [[150, 1.1], [420, 0.9], [690, 1.2], [280, 0.8, true], [560, 1], [790, 0.9, true], [90, 0.85], [480, 1.15, true], [640, 0.8], [350, 1]],
  },
  // Galaxie vue de dessus : la rotation et le rayon d'heure vivent dans la scène
  // 3D (`rpgCosmosVivant.js`), le calque ajoute étoiles filantes et lueurs.
  'galaxie-des-heures': {
    type: 'cosmos', peintureAnimee: true,
    cosmos: {
      // Demi-axes du puits peint, centré sur la table.
      rayons: [338.6, 331.9],
      cristaux: [[196, 182, 52], [243, 602, 74], [932, 58, 50], [1100, 304, 50], [1026, 512, 54], [916, 632, 38]],
      // Départ et direction (degrés) de chaque étoile filante.
      filantes: [[430, 190, 28], [40, 250, 52], [820, 250, 142], [1010, 90, 24]],
    },
  },
  'iles-celestes': { type: 'aurore' },
};
