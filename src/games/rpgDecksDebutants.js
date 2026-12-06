/** Cinq préconstruits de départ gratuits, sans dépendance au catalogue.
 * Une couleur principale par deck ; une alliée complète les listes de
 * trente cartes sans déroger aux quotas ni à l’audit Conquête. Chaque deck
 * inclut deux structures économiques, un dragon de sa couleur principale, deux menaces supplémentaires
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
    'Déployez vos petites créatures, ouvrez la voie avec les Feux de Kitsune et le Vent rouge, puis imposez l’Oni, Tarek et votre dragon.', [
      ...paires('ashigaru-des-braises', 'hatamoto-des-cendres', 'ronin-du-soleil-rouge',
        'gardien-de-la-porte-ardente', 'vampire-des-braises', 'tislit-des-aures', 'chien-du-guet',
        'gardienne-des-portes-de-sable'),
      'dragon-du-brasier', 'amani-des-ksour',
      'ghul-des-cendres', 'atelier-des-deniers-ardents', 'sentinelle-du-brasier', 'echoppe-des-dinars',
      'oni-de-la-fournaise', 'tarek', 'feux-de-kitsune', 'vent-rouge',
      ...paires('nuage-de-cendres', 'rapport-du-greffier'),
    ]),
  deck('eau', 'Veille des marées', ['eau', 'neige'], 'drake-des-marees',
    'Soignez et renvoyez les menaces, recrutez avec l’Appel des marées, puis gelez les rangs adverses avec Verglas et le Géant des banquises.', [
      ...paires('guetteuse-des-marees', 'porteuse-de-cruches', 'sonneur-fele', 'viking-des-neiges',
        'guerrier-au-bouclier-rond', 'volva-soigneuse', 'gardien-viking-du-fjord', 'hache-de-la-banquise'),
      'drake-des-marees', 'comptoir-des-marees',
      'ombre-des-hauts-fonds', 'pilote-de-la-carreira', 'veilleuse-des-citernes', 'mine-des-deniers-givres',
      'geant-des-banquises', 'jarl-au-marteau-de-guerre', 'verglas', 'appel-des-marees',
      ...paires('eau-de-la-source', 'courant-de-retour'),
    ]),
  deck('sable', 'Gardiens des pistes', ['sable', 'braise'], 'dragon-des-sables',
    'Équipez vos guerriers, nettoyez le passage avec la Tempête de sable et les Feux de Kitsune, puis attaquez avec Salem, Tarek et votre dragon.', [
      ...paires('tislit-des-aures', 'chien-du-guet', 'gardienne-des-portes-de-sable', 'guetteur-du-beffroi',
        'amayas-du-hoggar', 'tiziri-du-djurdjura', 'javelot-du-beffroi', 'cuirasse-de-sel'),
      'dragon-des-sables', 'pourfendeur-des-djinns',
      'echoppe-des-dinars', 'atelier-des-deniers-ardents', 'faiseur-de-passage', 'gardien-de-la-porte-ardente',
      'tarek', 'salem', 'vent-rouge', 'feux-de-kitsune',
      ...paires('rapport-du-greffier', 'tempete-de-sable'),
    ]),
  deck('neige', 'Premier hiver', ['neige', 'sable'], 'dragon-du-givre',
    'Vikings, soins et armes : Verglas et la Tempête de sable préparent l’assaut du Jarl, du Géant des banquises et du dragon.', [
      ...paires('guerrier-au-bouclier-rond', 'volva-soigneuse', 'gardien-viking-du-fjord',
        'archere-viking-du-givre', 'hache-de-la-banquise', 'tislit-des-aures',
        'gardienne-des-portes-de-sable'),
      'scalde-des-runes', 'berserk-des-trois-hivers', 'valkyrie-au-corbeau', 'dragon-du-givre',
      'viking-des-neiges', 'loup-des-neiges', 'mine-des-deniers-givres', 'echoppe-des-dinars',
      'geant-des-banquises', 'jarl-au-marteau-de-guerre', 'verglas', 'tempete-de-sable',
      ...paires('mur-de-boucliers', 'festin-des-vaillants'),
    ]),
  deck('tenebres', 'Veilleurs du seuil', ['tenebres', 'eau'], 'dragon-de-la-malediction',
    'Exploitez les effets de mort et ranimez vos créatures ; la Dévoreuse élimine une menace et le Passeur ramène vos meilleures troupes.', [
      ...paires('garde-du-voile', 'chacal-du-seuil', 'porteur-de-la-plume', 'pretre-de-la-bouche',
        'rodeuse-des-tombes', 'veuve-des-urnes', 'gardien-des-sept-sceaux', 'guetteuse-des-marees'),
      'dragon-de-la-malediction', 'lecteur-du-dernier-nom',
      'tribut-des-cryptes', 'comptoir-des-marees', 'momie-de-lin', 'ibis-des-comptes',
      'passeur-au-masque-de-chacal', 'la-devoreuse', 'retour-des-ensevelis', 'nom-efface',
      ...paires('offrande-de-lin', 'effacement-des-faibles'),
    ]),
]);
