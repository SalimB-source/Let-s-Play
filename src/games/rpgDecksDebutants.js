/** Cinq préconstruits de départ gratuits, sans dépendance au catalogue.
 * Une couleur principale par deck ; une alliée complète les listes de
 * vingt cartes sans déroger aux quotas ni à l’audit Conquête. Chaque deck
 * contient exactement deux équipements distincts et conserve une majorité
 * de créatures ; chaque liste inclut deux structures économiques, un dragon de sa couleur principale, deux menaces supplémentaires
 * et quatre sorcelleries complémentaires,
 * utilisables uniquement pendant son tour. Les identifiants restent stables ;
 * aucune liste personnelle sauvegardée n’est réécrite. */
const deck = (id, name, elements, boxArt, description, cardIds) => Object.freeze({
  id: `preconstruit-depart-${id}`, name, role: 'joueur', element: elements[0],
  elements: Object.freeze(elements), boxArt, archetype: 'Deck de départ', description,
  cardIds: Object.freeze(cardIds),
});
export const RPG_DECKS_DEBUTANTS = Object.freeze([
  deck('braise', 'Premières braises', ['braise', 'sable'], 'dragon-du-brasier',
    'Les Orcs tiennent le front pendant que le Ninja de la vengeance évolue ; équipez vos guerriers avant de lancer vos grandes menaces.', [
      'ashigaru-des-braises', 'hatamoto-des-cendres', 'le-ninja-de-la-vengeance',
      'ronin-du-soleil-rouge', 'orc-des-cendres', 'vampire-des-braises',
      'tislit-des-aures', 'chien-du-guet', 'gardienne-des-portes-de-sable',
      'dragon-du-brasier', 'minotaure-du-tonnerre', 'tarek',
      'javelot-du-beffroi', 'armure-de-cendres', 'atelier-des-deniers-ardents',
      'echoppe-des-dinars', 'feux-de-kitsune', 'vent-rouge',
      'nuage-de-cendres', 'rapport-du-greffier',
    ]),
  deck('eau', 'Veille des marées', ['eau', 'neige'], 'drake-des-marees',
    'Veilleurs et Bâton des citernes soutiennent le front ; le Loup brise les armes et le Gardien lunaire vise les menaces.', [
      'guetteuse-des-marees', 'veilleur-des-citernes', 'sonneur-fele',
      'viking-des-neiges', 'guerrier-au-bouclier-rond', 'volva-soigneuse',
      'gardien-viking-du-fjord', 'drake-des-marees', 'loup-briseur-de-banquise',
      'pilote-de-la-carreira', 'veilleuse-des-citernes', 'gardien-du-croissant-givre',
      'hache-de-la-banquise', 'baton-des-citernes', 'comptoir-des-marees',
      'mine-des-deniers-givres', 'verglas', 'appel-des-marees',
      'eau-de-la-source', 'courant-de-retour',
    ]),
  deck('sable', 'Gardiens des pistes', ['sable', 'braise'], 'girafe-cuirasse-de-sel',
    'Aksil protège vos tireurs ; le Lion, la Girafe et le Scarabée tiennent le front sous leurs cuirasses de sel, tandis que le Faucon, le Chevalier chat et le Chacal ouvrent les voies.', [
      'chevalier-chat-cuirasse-de-sel', 'chien-du-guet', 'guetteur-du-beffroi',
      'lion-des-salines', 'gardienne-des-portes-de-sable', 'chevalier-reptile-du-sel',
      'scarabee-cuirasse-de-sel', 'chacal-de-la-garde-d-amayas', 'aksil-le-rempart-des-ergs',
      'faucon-cuirasse-de-sel', 'girafe-cuirasse-de-sel', 'lionne-des-pistes-royales',
      'jitte-d-amayas', 'takouba-de-tin-hinan', 'echoppe-des-dinars',
      'atelier-des-deniers-ardents', 'vent-rouge', 'feux-de-kitsune',
      'rapport-du-greffier', 'tempete-de-sable',
    ]),
  deck('neige', 'Premier hiver', ['neige', 'tenebres'], 'dragon-du-givre',
    'Vikings et soins protègent l’évolution de Haldor ; le Tribut des Ténèbres soutient le front avant l’arrivée de l’Ours du tonnerre et du dragon.', [
      'guerrier-au-bouclier-rond', 'volva-soigneuse', 'gardien-viking-du-fjord',
      'archere-viking-du-givre', 'garde-du-voile', 'haldor-elu-des-tempetes',
      'chacal-du-seuil', 'scalde-des-runes', 'berserk-des-trois-hivers',
      'valkyrie-au-corbeau', 'dragon-du-givre', 'ours-du-tonnerre',
      'hache-de-la-banquise', 'marteau-du-tonnerre', 'mine-des-deniers-givres',
      'tribut-des-cryptes', 'verglas', 'neige-noire',
      'mur-de-boucliers', 'festin-des-vaillants',
    ]),
  deck('tenebres', 'Veilleurs du seuil', ['tenebres', 'eau'], 'dragon-de-la-malediction',
    'Les Guetteurs infiltrent les voies pendant qu’Ounès devient le Berger des âmes ; au niveau 3, il peut exiler toute créature adverse de coût 5 ou plus.', [
      'garde-du-voile', 'guetteuse-des-marees', 'chacal-du-seuil',
      'porteur-de-la-plume', 'pretre-de-la-bouche', 'guetteur-corbeau',
      'veuve-des-urnes', 'gardien-des-sept-sceaux', 'dragon-de-la-malediction',
      'ounes-le-berger-des-ames', 'momie-de-lin', 'ibis-des-comptes',
      'khopesh-d-or', 'baton-des-citernes', 'tribut-des-cryptes',
      'comptoir-des-marees', 'retour-des-ensevelis', 'nom-efface',
      'offrande-de-lin', 'effacement-des-faibles',
    ]),
]);
