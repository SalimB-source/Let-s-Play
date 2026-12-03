/** Cinq préconstruits de départ gratuits, sans dépendance au catalogue.
 * Une couleur principale par deck ; une alliée complète les listes de
 * trente cartes sans déroger aux quotas ni à l’audit Conquête. */
const paires = (...ids) => ids.flatMap(id => [id, id]);
const deck = (id, name, elements, boxArt, description, cardIds) => Object.freeze({
  id: `preconstruit-depart-${id}`, name, role: 'joueur', element: elements[0],
  elements: Object.freeze(elements), boxArt, archetype: 'Deck de départ', description,
  cardIds: Object.freeze(cardIds),
});
export const RPG_DECKS_DEBUTANTS = Object.freeze([
  deck('braise', 'Premières braises', ['braise', 'sable'], 'gardien-de-la-porte-ardente',
    'Apprenez à attaquer avec de petites créatures, puis protégez votre avance avec des gardiens.', [
      ...paires('ashigaru-des-braises', 'ghul-des-cendres', 'chasseuse-de-braise', 'sentinelle-du-brasier',
        'hatamoto-des-cendres', 'ronin-du-soleil-rouge', 'gardien-de-la-porte-ardente', 'demolisseur-des-reliques',
        'veilleuse-des-cendres', 'vampire-des-braises', 'tislit-des-aures', 'chien-du-guet',
        'gardienne-des-portes-de-sable', 'fennec-des-decombres'),
      'pourfendeur-des-djinns', 'amani-des-ksour',
    ]),
  deck('eau', 'Veille des marées', ['eau', 'neige'], 'guetteuse-des-marees',
    'Défendez vos créatures, soignez leurs blessures et utilisez les effets de réponse au bon moment.', [
      ...paires('ombre-des-hauts-fonds', 'guetteuse-des-marees', 'pilote-de-la-carreira', 'porteuse-de-cruches',
        'sonneur-fele', 'veilleuse-des-citernes', 'tour-des-flots', 'viking-des-neiges',
        'guerrier-au-bouclier-rond', 'loup-des-neiges', 'volva-soigneuse', 'gardien-viking-du-fjord',
        'hache-de-la-banquise', 'hache-du-faucheur'),
      'vipere-de-verre', 'baton-des-citernes',
    ]),
  deck('sable', 'Gardiens des pistes', ['sable', 'braise'], 'gardienne-des-portes-de-sable',
    'Posez une défense solide, équipez vos guerriers et avancez progressivement vers le sorcier adverse.', [
      ...paires('tislit-des-aures', 'chien-du-guet', 'gardienne-des-portes-de-sable', 'guetteur-du-beffroi',
        'fennec-des-decombres', 'gerboise-des-ruines', 'faiseur-de-passage', 'amayas-du-hoggar',
        'tiziri-du-djurdjura', 'javelot-du-beffroi', 'cuirasse-de-sel', 'ashigaru-des-braises',
        'chasseuse-de-braise', 'gardien-de-la-porte-ardente'),
      'gardienne-des-sables-ensevelis', 'pourfendeur-des-djinns',
    ]),
  deck('neige', 'Premier hiver', ['neige', 'sable'], 'gardien-viking-du-fjord',
    'Combinez Vikings, soins et armes pour tenir le terrain avant de déployer vos combattants les plus puissants.', [
      ...paires('viking-des-neiges', 'guerrier-au-bouclier-rond', 'loup-des-neiges', 'volva-soigneuse',
        'gardien-viking-du-fjord', 'archere-viking-du-givre', 'hache-de-la-banquise', 'hache-du-faucheur',
        'tislit-des-aures', 'chien-du-guet', 'gardienne-des-portes-de-sable', 'guetteur-du-beffroi', 'fennec-des-decombres'),
      'scalde-des-runes', 'berserk-des-trois-hivers', 'valkyrie-au-corbeau', 'jarl-au-marteau-de-guerre',
    ]),
  deck('tenebres', 'Veilleurs du seuil', ['tenebres', 'eau'], 'gardien-des-sept-sceaux',
    'Découvrez les effets de mort et la pioche avec une armée régulière, soutenue par les gardiennes des marées.', [
      ...paires('garde-du-voile', 'chacal-du-seuil', 'ouvrier-du-natron', 'porteur-de-la-plume',
        'scarabee-du-natron', 'pretre-de-la-bouche', 'momie-de-lin', 'rodeuse-des-tombes',
        'veuve-des-urnes', 'gardien-des-sept-sceaux', 'profanatrice-des-sanctuaires', 'ibis-des-comptes',
        'guetteuse-des-marees', 'porteuse-de-cruches'),
      'celle-qui-pese', 'lecteur-du-dernier-nom',
    ]),
]);
