/** Cinq préconstruits de départ gratuits, sans dépendance au catalogue.
 * Une couleur principale par deck ; une alliée complète les listes de
 * trente cartes sans déroger aux quotas ni à l’audit Conquête. Chaque deck
 * inclut un dragon de sa couleur principale et quatre sorcelleries :
 * deux effets simples en deux exemplaires,
 * utilisables uniquement pendant son tour. */
const paires = (...ids) => ids.flatMap(id => [id, id]);
const deck = (id, name, elements, boxArt, description, cardIds) => Object.freeze({
  id: `preconstruit-depart-${id}`, name, role: 'joueur', element: elements[0],
  elements: Object.freeze(elements), boxArt, archetype: 'Deck de départ', description,
  cardIds: Object.freeze(cardIds),
});
export const RPG_DECKS_DEBUTANTS = Object.freeze([
  deck('braise', 'Premières braises', ['braise', 'sable'], 'dragon-du-brasier',
    'Petites créatures et gardiens, soutenus par le Nuage de cendres et la pioche du Greffier.', [
      ...paires('ashigaru-des-braises', 'ghul-des-cendres', 'chasseuse-de-braise', 'sentinelle-du-brasier',
        'hatamoto-des-cendres', 'ronin-du-soleil-rouge', 'gardien-de-la-porte-ardente',
        'vampire-des-braises', 'tislit-des-aures', 'chien-du-guet',
        'gardienne-des-portes-de-sable', 'fennec-des-decombres'),
      'dragon-du-brasier', 'amani-des-ksour',
      ...paires('nuage-de-cendres', 'rapport-du-greffier'),
    ]),
  deck('eau', 'Veille des marées', ['eau', 'neige'], 'drake-des-marees',
    'Soignez votre camp avec l’Eau de la source et renvoyez les menaces adverses grâce au Courant de retour.', [
      ...paires('ombre-des-hauts-fonds', 'guetteuse-des-marees', 'pilote-de-la-carreira', 'porteuse-de-cruches',
        'sonneur-fele', 'veilleuse-des-citernes', 'viking-des-neiges',
        'guerrier-au-bouclier-rond', 'loup-des-neiges', 'volva-soigneuse', 'gardien-viking-du-fjord',
        'hache-de-la-banquise'),
      'drake-des-marees', 'baton-des-citernes',
      ...paires('eau-de-la-source', 'courant-de-retour'),
    ]),
  deck('sable', 'Gardiens des pistes', ['sable', 'braise'], 'dragon-des-sables',
    'Défendez et équipez vos guerriers ; le Rapport du greffier et la Tempête de sable préparent votre avancée.', [
      ...paires('tislit-des-aures', 'chien-du-guet', 'gardienne-des-portes-de-sable', 'guetteur-du-beffroi',
        'fennec-des-decombres', 'gerboise-des-ruines', 'faiseur-de-passage', 'amayas-du-hoggar',
        'tiziri-du-djurdjura', 'javelot-du-beffroi', 'cuirasse-de-sel',
        'gardien-de-la-porte-ardente'),
      'dragon-des-sables', 'pourfendeur-des-djinns',
      ...paires('rapport-du-greffier', 'tempete-de-sable'),
    ]),
  deck('neige', 'Premier hiver', ['neige', 'sable'], 'dragon-du-givre',
    'Vikings, soins et armes : le Mur de boucliers renforce vos attaques et le Festin des vaillants rétablit vos troupes.', [
      ...paires('viking-des-neiges', 'guerrier-au-bouclier-rond', 'loup-des-neiges', 'volva-soigneuse',
        'gardien-viking-du-fjord', 'archere-viking-du-givre', 'hache-de-la-banquise',
        'tislit-des-aures', 'chien-du-guet', 'gardienne-des-portes-de-sable', 'guetteur-du-beffroi'),
      'scalde-des-runes', 'berserk-des-trois-hivers', 'valkyrie-au-corbeau', 'dragon-du-givre',
      ...paires('mur-de-boucliers', 'festin-des-vaillants'),
    ]),
  deck('tenebres', 'Veilleurs du seuil', ['tenebres', 'eau'], 'dragon-de-la-malediction',
    'Effets de mort et pioche : renforcez vos créatures avec l’Offrande de lin et éliminez les petites menaces avec Effacement des faibles.', [
      ...paires('garde-du-voile', 'chacal-du-seuil', 'ouvrier-du-natron', 'porteur-de-la-plume',
        'scarabee-du-natron', 'pretre-de-la-bouche', 'momie-de-lin', 'rodeuse-des-tombes',
        'veuve-des-urnes', 'gardien-des-sept-sceaux', 'ibis-des-comptes',
        'guetteuse-des-marees'),
      'dragon-de-la-malediction', 'lecteur-du-dernier-nom',
      ...paires('offrande-de-lin', 'effacement-des-faibles'),
    ]),
]);
