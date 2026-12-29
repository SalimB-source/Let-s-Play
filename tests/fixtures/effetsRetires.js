import { RPG_CREATURE_CARDS, RPG_DUEL_CARDS, RPG_HERO_CARDS, cardById, duelCardById } from '../../src/games/rpgCards.js';

/**
 * Effets retirés quand chaque créature est passée à un seul effet parmi
 * arrivée, activé, réponse et mort (voir `rpg-un-seul-effet.test.js`).
 *
 * Le moteur sait toujours résoudre ces mécaniques. Les tests qui les
 * vérifient à travers une créature qui les a perdues rendent ici l'ancien
 * effet à sa fiche, dans leur seul processus. Les fiches livrées, elles, ne
 * changent pas, et leurs textes non plus.
 */
export const EFFETS_RETIRES = {
  'ombre-des-hauts-fonds': { arrivee: { type: 'pioche', amount: 1 } },
  'chercheuse-des-armes-ensevelies': {
    activation: {
      nom: 'Mémoire de l’armurerie',
      cible: 'creature-amie',
      effet: { type: 'equiper-cimetiere', cible: 'creature-amie' },
      sortAssocie: 'memoire-de-l-armurerie',
      transfertSort: true
    }
  },
  'guetteuse-des-marees': { activation: { nom: 'Parade de verre', cible: 'creature-amie', effet: { type: 'bouclier', amount: 1, cible: 'creature-amie' } } },
  susanoo: { arrivee: { type: 'exil', cible: 'creature', coutMin: 5 }, honneur: 1 },
  'tengu-du-mont-ardent': { honneur: 1 },
  'kenshi-de-la-forge': { honneur: 1 },
  'daimyo-du-soleil-rouge': {
    activation: {
      nom: 'Serment de la forge',
      cible: 'aucune',
      effet: { type: 'buff', atk: 2, def: 1, coupCritique: 0.08, tours: 1 },
      sortAssocie: 'serment-de-la-forge',
      transfertSort: true
    },
    honneur: 1
  },
  'scribe-des-feuillets': { activation: { nom: 'Comptes du scribe', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } } },
  'pretre-de-la-bouche': { arrivee: { type: 'transfert', amount: 1 } },
  'momie-de-lin': {
    activation: {
      nom: 'Étreinte de lin',
      cible: 'aucune',
      effet: { type: 'etourdissement', cible: 'creatures-adverses', zoneAttaqueSource: true, porteeMelee: true, exclutSites: true }
    }
  },
  'ibis-des-comptes': { arrivee: { type: 'pioche-defausse', pioche: 1, defausse: 1 } },
  'porteur-de-la-plume': { destruction: { type: 'soin', amount: 1 } },
  'veuve-des-urnes': { activation: { nom: 'Obole des urnes', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } } },
  'lecteur-du-dernier-nom': { arrivee: { type: 'pioche-defausse', pioche: 2, defausse: 1 } },
  'professeure-du-temps': {
    activation: {
      nom: 'Le Dernier Savoir',
      cible: 'creature',
      effet: { type: 'destruction-cible', cible: 'creature', piocheControleur: 1 },
      sortAssocie: 'le-dernier-savoir',
      transfertSort: true
    }
  },
  'dame-aux-ailes-d-or': {
    activation: {
      nom: 'Ailes bienfaisantes',
      cible: 'creature-amie-ou-sorcier',
      effet: { type: 'soin-creatures', amount: 2, cible: 'creature-amie', ouSorcier: true }
    },
    destruction: { type: 'soin', amount: 5 }
  },
  'chevalier-chien-des-salines': { arrivee: { type: 'jetons', jeton: 'chien-zombie-des-salines', nombre: 2, prioriteGaucheDroite: true } },
  'antiphates-roi-des-lestrygons': {
    activation: {
      nom: 'Ressac de la lune noire',
      cible: 'aucune',
      effet: { type: 'retour-main', cible: 'toutes-autres', exclutType: 'Vampire' },
      sortAssocie: 'ressac-de-la-lune-noire',
      transfertSort: true
    }
  },
  'galion-de-la-flotte': { cargaison: 1 },
  'la-barbe-rousse': {
    arrivee: { type: 'jetons', jeton: 'corsaire', nombre: 1 },
    activation: {
      nom: 'Le Grand Débarquement',
      cible: 'aucune',
      effet: { type: 'buff', atk: 2, def: 2, overkill: true, caleOccupeeSeulement: true, cible: 'toutes-alliees', tours: 1 },
      sortAssocie: 'le-grand-debarquement',
      transfertSort: true
    }
  },
  'porteuse-de-cruches': { activation: { nom: 'Haut-fond', cible: 'creature', effet: { type: 'debuff', atk: -1, def: -2, tours: 1 } } },
  'vipere-de-verre': { activation: { nom: 'Silence d’écume', cible: 'aucune', effet: { type: 'contresort', cible: 'effet-creature' } } },
  'dune-marchante': { arrivee: { type: 'recherche-deck-categories', categories: [ 'Sorcellerie' ] } },
  'faussoyeur-des-dunes': { activation: { nom: 'Réanimation', cible: 'aucune', effet: { type: 'reanimation' }, sortAssocie: 'reanimation', transfertSort: true } },
  'scribe-de-la-liste': { activation: { nom: 'Comptes de la Liste', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } } },
  'cavalier-amazigh-du-desert': {
    activation: {
      nom: 'Éveil des dunes',
      cible: 'aucune',
      effet: { type: 'renfort-ascension', zone: 'deck', roles: [ { type: 'elemental', element: 'sable', cout: 4 } ] },
      sortAssocie: 'eveil-des-dunes',
      transfertSort: true
    }
  },
  'scalde-des-runes': { arrivee: { type: 'pioche', amount: 1 } },
  'valkyrie-au-corbeau': {
    activation: {
      nom: 'Ralliement des neiges',
      cible: 'aucune',
      effet: { type: 'renfort-choisi', zone: 'main', coutExact: 5 },
      sortAssocie: 'ralliement-des-neiges',
      transfertSort: true
    }
  },
  'valkyrie-des-glaces': { arrivee: { type: 'degats', amount: 1, cible: 'toutes-creatures', inclutAllies: true, exclutSoi: true, gelChance: 0.08 } },
  'geant-des-banquises': {
    activation: {
      nom: 'Hurlement du blizzard',
      cible: 'aucune',
      effet: { type: 'degats', amount: 2, cible: 'toutes-creatures', gelChance: 0.08 },
      sortAssocie: 'hurlement-du-blizzard',
      transfertSort: true
    }
  },
  'drakkar-a-tete-de-dragon': { destruction: { type: 'pioche', amount: 1 } },
  kraken: { arrivee: { type: 'destruction-navire', cible: 'creature' } },
  leviathan: {
    activation: {
      nom: 'Courant de retour',
      cible: 'creature',
      effet: { type: 'retour-main', cible: 'creature', pioche: 1 },
      sortAssocie: 'courant-de-retour',
      transfertSort: true
    }
  },
  bakunawa: {
    activation: { nom: 'Le Routier', cible: 'aucune', effet: { type: 'pioche-defausse', pioche: 2, defausse: 1 }, sortAssocie: 'le-routier', transfertSort: true }
  },
  jormungandr: { arrivee: { type: 'pioche-defausse', pioche: 3, defausse: 1 } },
  'valkyrie-des-neuf-nuits': {
    activation: {
      nom: 'Neige noire',
      cible: 'aucune',
      effet: { type: 'destruction-coutmax', coutMax: 3, cible: 'toutes-creatures', inclutAllies: true, gel: true },
      prixPv: 3,
      sortAssocie: 'neige-noire',
      couleur: [ 'neige', 'tenebres' ],
      transfertSort: true
    }
  },
  'le-cavalier-sans-nom': { activation: { nom: 'Brisure de verre', cible: 'aucune', effet: { type: 'degats', amount: 1, cible: 'toutes-creatures' } } },
  'souverain-de-la-lune-noire': { arrivee: { type: 'combat', cible: 'creature' } },
  'pere-des-corbeaux': {
    activation: {
      nom: 'Tempête de foudre et de givre',
      cible: 'aucune',
      sortAssocie: 'tempete-de-foudre-et-de-givre',
      effet: { type: 'degats', amount: 3, cible: 'toutes-autres' }
    }
  },
  'maitre-du-marteau': { activation: { nom: 'Éclair du marteau', cible: 'creature', effet: { type: 'degats', amount: 3, cible: 'creature' } } },
  'maitre-des-corbeaux': { activation: { nom: 'La Dernière Pesée', cible: 'aucune', sortAssocie: 'la-derniere-pesee', effet: { type: 'destruction-totale' } } }
};

/** Rend leurs anciens effets aux créatures nommées, pour ce fichier de test. */
export function rendreEffetsRetires(...ids) {
  for (const id of ids) {
    if (!EFFETS_RETIRES[id]) throw new Error(`Aucun effet retiré pour ${id}`);
    // Le catalogue et le moteur lisent parfois deux copies de la même fiche.
    const fiches = new Set([cardById(id), duelCardById(id),
      ...[RPG_DUEL_CARDS, RPG_CREATURE_CARDS, RPG_HERO_CARDS].map((liste) => liste.find((carte) => carte.id === id)).filter(Boolean)]);
    for (const fiche of fiches) Object.assign(fiche, structuredClone(EFFETS_RETIRES[id]));
  }
}
