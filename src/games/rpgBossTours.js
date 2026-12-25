/**
 * Les boss finaux des Tours : une carte de coût 8 par tour, jouée par la seule
 * IA au dernier étage.
 *
 * Comme le set de la Tour Oubliée, ces cartes sont connues du moteur
 * (`cardById`, `duelCardById`) mais absentes de `RPG_DUEL_CARDS` : ni Souk, ni
 * collection, ni deck de joueur, ni PvP.
 *
 * Le boss n'est pas dans le paquet. Il attend dans `camp.reserveBoss`, hors de
 * la main et de l'étal : ni pioche, ni mulligan, ni défausse, ni renouvellement
 * ne peut l'écarter. Il se paie 8 or comme toute créature, avec l'aide
 * d'un trésor réservé (`rpgBossIA.js`).
 *
 * `kind: 'hero'` : une figure ne se capture pas, le joueur ne peut donc pas
 * s'emparer d'un boss.
 *
 * Tout boss est Défenseur, attaque quand même (volantes comprises), et porte un effet activé. Règle propre aux boss :
 * il peut cumuler cet effet avec une arrivée, contrairement aux autres
 * créatures. Aucun n'a Envol : un Défenseur volant ne retient pas une mêlée.
 */
export const RPG_BOSS_SET_ID = 'boss-tours';
export const RPG_BOSS_COUT = 8;

const boss = (tour, definition) => Object.freeze({
  kind: 'hero',
  cost: RPG_BOSS_COUT,
  rarity: 'mythique',
  set: RPG_BOSS_SET_ID,
  tour,
  role: 'Boss final',
  defenseur: true,
  attaqueEnDefenseur: true,
  art: definition.id,
  ...definition,
});

/** Les deux formes d'effet activé d'un boss : une créature adverse au choix, ou
 * une rangée adverse au choix — un effet rechargeable n'en couvre pas deux. */
const surCreature = (nom, effet) => ({ nom, cible: 'creature-adverse',
  effet: { cible: 'creature', adversaireSeulement: true, exclutSites: true, ...effet } });
const surRangee = (nom, effet) => ({ nom, cible: 'aucune', zoneCarteId: 'dragon-du-brasier',
  effet: { type: 'degats', cible: 'toutes-creatures', exclutSites: true, ...effet } });

/** De la première tour à la dernière : les statistiques montent avec elles. */
export const RPG_BOSS_CARTES = Object.freeze([
  boss('tour-des-listes', {
    id: 'titan-des-heures', name: 'Le Titan des Heures', element: 'braise', atk: 9, def: 10,
    arrivee: { type: 'degats', cible: 'toutes-creatures', amount: 2, exclutSites: true },
    activation: surRangee('Coup de l’horloge', { amount: 3 }),
    typeLine: 'Créature légendaire — Boss · Automate',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Quand le Titan arrive : il inflige 2 dégâts à chaque créature des deux rangées adverses.',
    flavor: 'La Chambre n’a jamais remonté l’horloge. C’est l’horloge qui remontait la Chambre.',
  }),
  boss('tour-du-souk', {
    id: 'ogre-des-dettes', name: 'L’Ogre des dettes', element: 'sable', atk: 9, def: 11,
    arrivee: { type: 'soin', amount: 8 },
    activation: surCreature('Recouvrement', { type: 'destruction-cible' }),
    typeLine: 'Créature légendaire — Boss · Ogre',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Quand l’Ogre arrive : son sorcier récupère 8 PV.',
    flavor: 'Tout se paie, au Souk. Lui, il vient chercher la monnaie.',
  }),
  boss('tour-des-sables', {
    id: 'sphinx-du-zenith', name: 'Le Sphinx du Zénith', element: 'sable', atk: 10, def: 11,
    contreAttaque: true,
    activation: surCreature('Question du Zénith', { type: 'degats', amount: 5, etourdissement: true }),
    typeLine: 'Créature légendaire — Boss · Sphinx',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Contre-attaque.',
    flavor: 'Il ne pose qu’une question, et le soleil répond avant vous.',
  }),
  boss('tour-des-abysses', {
    id: 'gueule-de-l-abime', name: 'La Gueule de l’abîme', element: 'eau', atk: 10, def: 12,
    fauchage: true,
    activation: surCreature('Engloutir', { type: 'exil' }),
    typeLine: 'Créature légendaire — Boss · Bête marine',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Fauchage.',
    flavor: 'Au fond des citernes, ce n’était pas le fond.',
  }),
  boss('tour-des-corsaires', {
    id: 'amiral-des-noyes', name: 'L’Amiral des noyés', element: 'eau', atk: 11, def: 11,
    arrivee: { type: 'jetons', jeton: 'corsaire', nombre: 2 },
    activation: surRangee('Bordée des noyés', { amount: 3 }),
    typeLine: 'Créature légendaire — Boss · Pirate',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Quand l’Amiral arrive : il crée deux créatures-jetons « Corsaire » 2/1.',
    flavor: 'Son équipage a coulé trois fois. Il n’a jamais manqué l’appel.',
  }),
  boss('tour-du-fjord', {
    id: 'jotunn-du-premier-hiver', name: 'Le Jötunn du premier hiver', element: 'neige', atk: 11, def: 12,
    arrivee: { type: 'gel', cible: 'toutes-creatures' },
    activation: surRangee('Souffle des neuf hivers', { amount: 2, gel: true }),
    typeLine: 'Créature légendaire — Boss · Géant',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Quand le Jötunn arrive : les créatures des deux rangées adverses sont gelées, ni attaque ni blocage jusqu’à la fin de leur prochain tour.',
    flavor: 'Les neuf hivers des sagas n’étaient que son souffle.',
  }),
  boss('tour-du-soleil-rouge', {
    id: 'shogun-de-cendre', name: 'Le Shogun de cendre', element: 'braise', atk: 12, def: 11,
    overkill: true,
    activation: surCreature('Lame du Mont Ardent', { type: 'degats', selonAttaque: true }),
    typeLine: 'Créature légendaire — Boss · Samouraï',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Overkill.',
    flavor: 'Il est mort sous le Mont Ardent. Le Mont Ardent s’est relevé avec lui.',
  }),
  boss('tour-de-la-necropole', {
    id: 'pharaon-sans-coeur', name: 'Le Pharaon sans cœur', element: 'tenebres', atk: 12, def: 12,
    volDeVie: true,
    activation: surCreature('Pesée du cœur', { type: 'destruction-cible' }),
    typeLine: 'Créature légendaire — Boss · Momie',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Vol de vie.',
    flavor: 'La balance est restée vide : il n’avait rien à y poser.',
  }),
  boss('tour-du-corbeau', {
    id: 'roi-des-neuf-nuits', name: 'Le Roi des neuf nuits', element: 'tenebres', atk: 12, def: 13,
    malediction: { atk: 2, def: 0 },
    activation: surRangee('Nuée de corbeaux', { amount: 3 }),
    typeLine: 'Créature légendaire — Boss · Corbeau',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Malédiction 2.',
    flavor: 'Quand il ouvre les ailes, la dixième nuit commence.',
  }),
  boss('tour-du-sablier-renverse', {
    id: 'sablier-incarne', name: 'Le Sablier incarné', element: 'sable', atk: 13, def: 13,
    arrivee: { type: 'degats', cible: 'toutes-creatures', amount: 3, exclutSites: true },
    activation: surRangee('Retourner le Sablier', { amount: 4 }),
    typeLine: 'Créature légendaire — Boss · Gardien du temps',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Quand le Sablier arrive : il inflige 3 dégâts à chaque créature des deux rangées adverses.',
    flavor: 'Le dernier grain ne tombe pas. Il se lève.',
  }),
  boss('tour-oubliee', {
    id: 'celui-qui-efface', name: 'Celui qui efface', element: 'tenebres', atk: 13, def: 14,
    arrivee: { type: 'destruction-coutmax', coutMax: 3, cible: 'creatures-adverses' },
    activation: surCreature('Effacer un nom', { type: 'exil' }),
    typeLine: 'Créature légendaire — Boss · Démon d’encre',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Quand il arrive : détruisez les créatures adverses de coût 3 ou moins.',
    flavor: 'Il tourne la page. Vous étiez dessus.',
  }),
  boss('tour-des-souverains', {
    id: 'babel-la-tour-vivante', name: 'Babel, la Tour vivante', element: 'sable', atk: 14, def: 15,
    tenacite: true,
    activation: surRangee('Effondrement de Babel', { amount: 5 }),
    typeLine: 'Créature légendaire — Boss · Tour',
    text: 'Défenseur. Peut quand même attaquer, y compris une volante. Tenacité.',
    flavor: 'Vous pensiez monter ses étages. Vous grimpiez le long de sa gorge.',
  }),
]);

const PAR_ID = new Map(RPG_BOSS_CARTES.map((carte) => [carte.id, carte]));
const PAR_TOUR = new Map(RPG_BOSS_CARTES.map((carte) => [carte.tour, carte]));

export const bossParId = (id) => PAR_ID.get(id) ?? null;
export const bossDeTour = (tourId) => PAR_TOUR.get(tourId) ?? null;
export const estBossTour = (carteOuId) => PAR_ID.has(typeof carteOuId === 'string' ? carteOuId : carteOuId?.id);

/** Pose l'identifiant du boss sur le dernier étage de chaque tour. */
export function ajouterBossTours(tours = []) {
  return tours.map((tour) => {
    const carte = bossDeTour(tour.id);
    const dernier = (tour.etages?.length ?? 0) - 1;
    return carte && dernier >= 0
      ? { ...tour, etages: tour.etages.map((etage, i) => (i === dernier ? { ...etage, boss: carte.id } : etage)) }
      : tour;
  });
}
