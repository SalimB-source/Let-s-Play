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
 * ne peut l'écarter. Il se paie 8 or comme toute créature, avec
 * l'or que son gardien a économisé (`rpgBossIA.js`).
 *
 * `kind: 'hero'` : une figure ne se capture pas, le joueur ne peut donc pas
 * s'emparer d'un boss.
 *
 * Tout boss est Défenseur : il n'attaque jamais, il garde son camp et frappe par
 * son effet activé. Cet effet pèse sur la partie sans raser la table : une seule
 * créature éliminée, ou au plus 2 dégâts à toutes. Règle propre aux boss : il
 * peut couvrir tout le camp adverse et se cumuler avec une arrivée ou une aura.
 * L'arrivée frappe, gèle, soigne ou amène une escorte. Aucun boss
 * n'a Envol : un Défenseur volant ne retient pas une mêlée.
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
  art: definition.id,
  ...definition,
});

/** Les deux formes d'effet activé d'un boss : une créature adverse au choix, ou
 * toutes les créatures adverses. */
const surCreature = (nom, effet) => ({ nom, cible: 'creature-adverse',
  effet: { cible: 'creature', adversaireSeulement: true, exclutSites: true, ...effet } });
const surToutes = (nom, effet) => ({ nom, cible: 'aucune',
  effet: { type: 'degats', cible: 'toutes-creatures', exclutSites: true, ...effet } });

/** Aura d'un boss : ses voisines (devant, derrière, à côté) sont renforcées tant
 * qu'il est en jeu. */
const aura = (atk, def) => ({ type: 'buff-autres', atk, def, camps: 'camp' });
/** Le boss arrive souvent sur un champ vide : son escorte prend d'abord les cases
 * voisines, celles que son aura renforce. */
const escorte = (jeton) => ({ type: 'jetons', jeton, nombre: 2, prioriteGaucheDroite: true });

/** De la première tour à la dernière : les statistiques montent avec elles.
 * Aura et effet activé du Sphinx, du Shogun, du Roi et de Babel sont réglés sur
 * les victoires mesurées par `npm run mesure:tours` (dossier 33, partie 6). */
export const RPG_BOSS_CARTES = Object.freeze([
  boss('tour-des-listes', {
    id: 'titan-des-heures', name: 'Le Titan des Heures', element: 'braise', atk: 5, def: 10,
    arrivee: { type: 'degats', cible: 'toutes-creatures', amount: 2, exclutSites: true },
    activation: surToutes('Coup de l’horloge', { amount: 2 }),
    typeLine: 'Créature légendaire — Boss · Automate',
    text: 'Défenseur. Quand le Titan arrive : il inflige 2 dégâts à chaque créature des deux rangées adverses.',
    flavor: 'La Chambre n’a jamais remonté l’horloge. C’est l’horloge qui remontait la Chambre.',
  }),
  boss('tour-du-souk', {
    id: 'ogre-des-dettes', name: 'L’Ogre des dettes', element: 'sable', atk: 5, def: 11,
    arrivee: { type: 'soin', amount: 10 },
    activation: surCreature('Recouvrement', { type: 'destruction-cible' }),
    typeLine: 'Créature légendaire — Boss · Ogre',
    text: 'Défenseur. Quand l’Ogre arrive : son sorcier récupère 10 PV.',
    flavor: 'Tout se paie, au Souk. Lui, il vient chercher la monnaie.',
  }),
  boss('tour-des-sables', {
    id: 'sphinx-du-zenith', name: 'Le Sphinx du Zénith', element: 'sable', atk: 5, def: 11,
    contreAttaque: true,
    arrivee: escorte('guepard'),
    aura: aura(0, 1),
    activation: surCreature('Question du Zénith', { type: 'degats', amount: 3, etourdissement: true }),
    typeLine: 'Créature légendaire — Boss · Sphinx',
    text: 'Défenseur. Contre-attaque. Quand le Sphinx arrive : il crée deux créatures-jetons « Guépard » 2/1 avec Rapidité. Aura — Vos créatures adjacentes gagnent +0/+1 tant qu’il est en jeu.',
    flavor: 'Il ne pose qu’une question, et le soleil répond avant vous.',
  }),
  boss('tour-des-abysses', {
    id: 'gueule-de-l-abime', name: 'La Gueule de l’abîme', element: 'eau', atk: 5, def: 12,
    malediction: { atk: 1, def: 0 },
    arrivee: escorte('serpent-des-citernes'),
    activation: surCreature('Engloutir', { type: 'exil' }),
    typeLine: 'Créature légendaire — Boss · Bête marine',
    text: 'Défenseur. Malédiction 1. Quand la Gueule arrive : elle crée deux créatures-jetons « Serpent des citernes » 1/1.',
    flavor: 'Au fond des citernes, ce n’était pas le fond.',
  }),
  boss('tour-des-corsaires', {
    id: 'amiral-des-noyes', name: 'L’Amiral des noyés', element: 'eau', atk: 6, def: 11,
    arrivee: escorte('corsaire'),
    aura: aura(1, 0),
    activation: { nom: 'Appel des noyés', cible: 'aucune', effet: { type: 'jetons', jeton: 'corsaire', nombre: 3 } },
    typeLine: 'Créature légendaire — Boss · Pirate',
    text: 'Défenseur. Quand l’Amiral arrive : il crée deux créatures-jetons « Corsaire » 2/1. Aura — Vos créatures adjacentes gagnent +1/+0 tant qu’il est en jeu.',
    flavor: 'Son équipage a coulé trois fois. Il n’a jamais manqué l’appel.',
  }),
  boss('tour-du-fjord', {
    id: 'jotunn-du-premier-hiver', name: 'Le Jötunn du premier hiver', element: 'neige', atk: 6, def: 12,
    arrivee: { type: 'gel', cible: 'toutes-creatures' },
    activation: surToutes('Souffle des neuf hivers', { amount: 1, gel: true }),
    typeLine: 'Créature légendaire — Boss · Géant',
    text: 'Défenseur. Quand le Jötunn arrive : les créatures des deux rangées adverses sont gelées, ni attaque ni blocage jusqu’à la fin de leur prochain tour.',
    flavor: 'Les neuf hivers des sagas n’étaient que son souffle.',
  }),
  boss('tour-du-soleil-rouge', {
    id: 'shogun-de-cendre', name: 'Le Shogun de cendre', element: 'braise', atk: 6, def: 11,
    contreAttaque: true,
    arrivee: escorte('samourai-du-daimyo'),
    aura: aura(1, 0),
    activation: surCreature('Lame du Mont Ardent', { type: 'degats', amount: 4 }),
    typeLine: 'Créature légendaire — Boss · Samouraï',
    text: 'Défenseur. Contre-attaque. Quand le Shogun arrive : il crée deux créatures-jetons « Samouraï » 1/1. Aura — Vos créatures adjacentes gagnent +1/+0 tant qu’il est en jeu.',
    flavor: 'Il est mort sous le Mont Ardent. Le Mont Ardent s’est relevé avec lui.',
  }),
  boss('tour-de-la-necropole', {
    id: 'pharaon-sans-coeur', name: 'Le Pharaon sans cœur', element: 'tenebres', atk: 6, def: 12,
    volDeVie: true,
    arrivee: escorte('shabti'),
    aura: aura(0, 2),
    activation: surCreature('Pesée du cœur', { type: 'destruction-cible' }),
    typeLine: 'Créature légendaire — Boss · Momie',
    text: 'Défenseur. Vol de vie. Quand le Pharaon arrive : il crée deux créatures-jetons « Shabti » 1/1. Aura — Vos créatures adjacentes gagnent +0/+2 tant qu’il est en jeu.',
    flavor: 'La balance est restée vide : il n’avait rien à y poser.',
  }),
  boss('tour-du-corbeau', {
    id: 'roi-des-neuf-nuits', name: 'Le Roi des neuf nuits', element: 'tenebres', atk: 7, def: 13,
    malediction: { atk: 2, def: 0 },
    arrivee: { type: 'transfert', amount: 3 },
    activation: { nom: 'Nuée de corbeaux', cible: 'aucune', effet: { type: 'transfert', amount: 3 } },
    typeLine: 'Créature légendaire — Boss · Corbeau',
    text: 'Défenseur. Malédiction 2. Quand le Roi arrive : le sorcier adverse perd 3 PV et le sien en gagne 3.',
    flavor: 'Quand il ouvre les ailes, la dixième nuit commence.',
  }),
  boss('tour-du-sablier-renverse', {
    id: 'sablier-incarne', name: 'Le Sablier incarné', element: 'sable', atk: 7, def: 13,
    arrivee: { type: 'degats', cible: 'toutes-creatures', amount: 2, gel: true, exclutSites: true },
    activation: surToutes('Retourner le Sablier', { amount: 2 }),
    typeLine: 'Créature légendaire — Boss · Gardien du temps',
    text: 'Défenseur. Quand le Sablier arrive : il inflige 2 dégâts à chaque créature des deux rangées adverses et les gèle.',
    flavor: 'Le dernier grain ne tombe pas. Il se lève.',
  }),
  boss('tour-oubliee', {
    id: 'celui-qui-efface', name: 'Celui qui efface', element: 'tenebres', atk: 7, def: 14,
    arrivee: { type: 'destruction-coutmax', coutMax: 2, cible: 'creatures-adverses' },
    activation: surCreature('Effacer un nom', { type: 'exil' }),
    typeLine: 'Créature légendaire — Boss · Démon d’encre',
    text: 'Défenseur. Quand il arrive : détruisez les créatures adverses de coût 2 ou moins.',
    flavor: 'Il tourne la page. Vous étiez dessus.',
  }),
  boss('tour-des-souverains', {
    id: 'babel-la-tour-vivante', name: 'Babel, la Tour vivante', element: 'sable', atk: 7, def: 15,
    tenacite: true,
    arrivee: escorte('chien-de-sable'),
    aura: aura(1, 1),
    activation: surToutes('Effondrement de Babel', { amount: 2, soinAllies: 4 }),
    typeLine: 'Créature légendaire — Boss · Tour',
    text: 'Défenseur. Tenacité. Quand Babel arrive : elle crée deux créatures-jetons « Chien de sable » 1/1 avec Rapidité. Aura — Vos créatures adjacentes gagnent +1/+1 tant qu’elle est en jeu.',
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
