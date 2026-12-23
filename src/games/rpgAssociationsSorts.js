/** Répartition validée : les fiches et illustrations des sorts restent archivées.
 * La clé est l’ancien sort, la valeur sa créature porteuse. */
export const RPG_ASSOCIATIONS_SORTS = Object.freeze({
  'confluence-des-etincelles': 'djinn-des-ailes-de-cendre',
  'veille-des-braises': 'veilleuse-des-cendres',
  'feux-de-kitsune': 'oni-de-la-fournaise',
  'nuage-de-cendres': 'susanoo',
  'vent-rouge': 'tengu-du-mont-ardent',
  'essor-des-dragons': 'griffon-des-dunes-gelees',
  'chute-des-cieux': 'archer-du-pachyderme-ardent',
  'lettre-de-marque': 'le-chasseur-d-ocracoke',
  'rapport-du-greffier': 'guetteur-du-beffroi',
  'tempete-de-sable': 'faucon-du-zenith',
  reanimation: 'souverain-de-la-lune-noire',
  'appel-des-marees': 'veilleuse-des-citernes',
  'eau-de-la-source': 'veilleur-des-citernes',
  'lame-de-mer': 'seigneur-des-machoires',
  'mur-de-boucliers': 'drakkar-a-tete-de-dragon',
  'festin-des-vaillants': 'scalde-des-runes',
  'brume-du-fjord': 'vigie-des-glaces',
  verglas: 'valkyrie-des-glaces',
  'defi-du-jarl': 'jarl-au-marteau-de-guerre',
  embuscade: 'traqueuse-du-givre-silencieux',
  'grand-hiver': 'kagutsuchi-flamme-originelle',
  'tempete-de-foudre-et-de-givre': 'gardien-du-croissant-givre',
  'retour-des-ensevelis': 'gardien-des-sept-sceaux',
  'soif-du-dragon': 'berserk-du-crepuscule',
  'effacement-des-faibles': 'ureus-du-seuil',
  'le-jugement-des-colosses': 'celui-qui-juge',
  'la-derniere-pesee': 'la-devoreuse',
  'nom-efface': 'lecteur-du-dernier-nom',
  'offrande-de-lin': 'pretre-de-la-bouche',
  'les-feuillets': 'maitre-des-hieroglyphes',
  'la-grande-pesee': 'passeur-au-masque-de-chacal',
});

/** Anciens sorts dont la porteuse garde un autre effet : une créature n'a qu'un
 * seul effet parmi arrivée, activé, réponse et mort. Leur fiche reste archivée ;
 * la valeur est leur ancienne porteuse. */
export const RPG_SORTS_SANS_PORTEUR = Object.freeze({
  'serment-de-la-forge': 'daimyo-du-soleil-rouge',
  'eveil-des-dunes': 'cavalier-amazigh-du-desert',
  'memoire-de-l-armurerie': 'chercheuse-des-armes-ensevelies',
  'le-grand-debarquement': 'la-barbe-rousse',
  'le-routier': 'bakunawa',
  'courant-de-retour': 'leviathan',
  'ressac-de-la-lune-noire': 'antiphates-roi-des-lestrygons',
  'ralliement-des-neiges': 'valkyrie-au-corbeau',
  'hurlement-du-blizzard': 'geant-des-banquises',
  'neige-noire': 'valkyrie-des-neuf-nuits',
  'le-dernier-savoir': 'professeure-du-temps',
});
