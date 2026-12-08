/** Cinq préconstruits de départ gratuits, sans dépendance au catalogue.
 * Une couleur principale par deck ; une alliée complète les listes de
 * trente cartes sans déroger aux quotas ni à l’audit Conquête. Chaque deck
 * contient exactement deux équipements distincts et conserve une majorité
 * de créatures ; chaque liste inclut deux structures économiques, un dragon de sa couleur principale, deux menaces supplémentaires
 * et six sorcelleries : deux soutiens en double et deux sorts complémentaires,
 * utilisables uniquement pendant son tour. Les identifiants restent stables ;
 * aucune liste personnelle sauvegardée n’est réécrite. */
const paires = (...ids) => ids.flatMap(id => [id, id]);
const deck = (id, name, elements, boxArt, description, cardIds) => Object.freeze({
  id: `preconstruit-depart-${id}`, name, role: 'joueur', element: elements[0],
  elements: Object.freeze(elements), boxArt, archetype: 'Deck de départ', description,
  cardIds: Object.freeze(cardIds),
});
export const RPG_DECKS_DEBUTANTS = Object.freeze([
  deck('braise', 'Premières braises', ['braise', 'sable'], 'dragon-du-brasier',
    'Les Orcs des cendres tiennent le front ; équipez-les avant de lancer le Minotaure, l’Oni et votre dragon.', [
      ...paires('ashigaru-des-braises', 'hatamoto-des-cendres', 'ronin-du-soleil-rouge',
        'orc-des-cendres', 'vampire-des-braises', 'tislit-des-aures', 'chien-du-guet',
        'gardienne-des-portes-de-sable'),
      'dragon-du-brasier', 'javelot-du-beffroi',
      'armure-de-cendres', 'atelier-des-deniers-ardents', 'minotaure-du-tonnerre', 'echoppe-des-dinars',
      'oni-de-la-fournaise', 'tarek', 'feux-de-kitsune', 'vent-rouge',
      ...paires('nuage-de-cendres', 'rapport-du-greffier'),
    ]),
  deck('eau', 'Veille des marées', ['eau', 'neige'], 'drake-des-marees',
    'Veilleurs et Bâton des citernes soutiennent le front ; le Loup brise les armes et le Gardien lunaire vise les menaces.', [
      ...paires('guetteuse-des-marees', 'veilleur-des-citernes', 'sonneur-fele', 'viking-des-neiges',
        'guerrier-au-bouclier-rond', 'volva-soigneuse', 'gardien-viking-du-fjord'), 'hache-de-la-banquise', 'baton-des-citernes',
      'drake-des-marees', 'comptoir-des-marees',
      'loup-briseur-de-banquise', 'pilote-de-la-carreira', 'veilleuse-des-citernes', 'mine-des-deniers-givres',
      'gardien-du-croissant-givre', 'jarl-au-marteau-de-guerre', 'verglas', 'appel-des-marees',
      ...paires('eau-de-la-source', 'courant-de-retour'),
    ]),
  deck('sable', 'Gardiens des pistes', ['sable', 'braise'], 'dragon-des-sables',
    'Le Chevalier de sel protège vos tireurs, le Chacal chasse les créatures À distance et la Lionne équipée fonce sur les pistes.', [
      ...paires('tislit-des-aures', 'chien-du-guet', 'guetteur-du-beffroi', 'tiziri-du-djurdjura'),
      'gardienne-des-portes-de-sable', 'chevalier-reptile-du-sel', 'amayas-du-hoggar', 'chacal-de-la-garde-d-amayas',
      'amayas-du-hoggar', 'jitte-d-amayas', 'fennec-des-decombres', 'takouba-de-tin-hinan',
      'dragon-des-sables', 'lionne-des-pistes-royales',
      'echoppe-des-dinars', 'atelier-des-deniers-ardents', 'faiseur-de-passage', 'gardien-de-la-porte-ardente',
      'tarek', 'salem', 'vent-rouge', 'feux-de-kitsune',
      ...paires('rapport-du-greffier', 'tempete-de-sable'),
    ]),
  deck('neige', 'Premier hiver', ['neige', 'sable'], 'dragon-du-givre',
    'Vikings et soins préparent le Gardien du croissant givré et l’Ours du tonnerre, soutenus par la Hache de la banquise et le Marteau du tonnerre.', [
      ...paires('guerrier-au-bouclier-rond', 'volva-soigneuse', 'gardien-viking-du-fjord',
        'archere-viking-du-givre', 'tislit-des-aures',
        'gardienne-des-portes-de-sable'),
      'scalde-des-runes', 'berserk-des-trois-hivers', 'valkyrie-au-corbeau', 'hache-de-la-banquise', 'marteau-du-tonnerre', 'dragon-du-givre',
      'viking-des-neiges', 'ours-du-tonnerre', 'mine-des-deniers-givres', 'echoppe-des-dinars',
      'geant-des-banquises', 'gardien-du-croissant-givre', 'verglas', 'tempete-de-sable',
      ...paires('mur-de-boucliers', 'festin-des-vaillants'),
    ]),
  deck('tenebres', 'Veilleurs du seuil', ['tenebres', 'eau'], 'dragon-de-la-malediction',
    'Les Guetteurs corbeaux infiltrent les voies à distance ; exploitez les effets de mort et ranimez vos meilleures créatures.', [
      'garde-du-voile', 'khopesh-d-or', 'guetteuse-des-marees', 'baton-des-citernes',
      ...paires('chacal-du-seuil', 'porteur-de-la-plume', 'pretre-de-la-bouche',
        'guetteur-corbeau', 'veuve-des-urnes', 'gardien-des-sept-sceaux'),
      'dragon-de-la-malediction', 'lecteur-du-dernier-nom',
      'tribut-des-cryptes', 'comptoir-des-marees', 'momie-de-lin', 'ibis-des-comptes',
      'passeur-au-masque-de-chacal', 'la-devoreuse', 'retour-des-ensevelis', 'nom-efface',
      ...paires('offrande-de-lin', 'effacement-des-faibles'),
    ]),
]);
