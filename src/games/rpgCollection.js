import { RPG_ASSOCIATIONS_SORTS, RPG_SORTS_SANS_PORTEUR } from './rpgAssociationsSorts.js';
import { equipementRetire } from './rpgEquipementsRetires.js';
import { sortTransfere } from './rpgSortsTransferes.js';
/**
 * La collection du Sablier — les cartes que le joueur possède.
 *
 * Depuis l'ouverture du Souk (`docs/rpg/13-souk-credits-quetes-boosters.md`),
 * la règle a changé de nature : **les étages ne donnent plus de cartes**. Ils
 * les **révèlent**. Un étage déblayé découvre des cartes, qui entrent alors au
 * vivier des boosters (`rpgBoosters.js`) — c'est le Souk qui les vend, contre
 * des crédits gagnés en jouant.
 *
 * La collection tient donc en quatre sources, toutes **croissantes** :
 *
 * 1. **La dotation de départ** — les communes et inhabituelles du catalogue
 *    appartiennent à tout le monde, pour toujours. Une future carte commune
 *    rejoindrait d'elle-même la dotation : c'est la règle qui est codée, pas
 *    une liste figée.
 * 2. **Les acquis figés** (`chargerAcquis`, `figerAcquisitions`) — au premier
 *    lancement de cette version, la collection déjà gagnée sous l'ancienne
 *    règle (les récompenses des étages) est **gelée une fois pour toutes**.
 *    Sans ce gel, retirer la source des récompenses aurait effacé rétroactivement
 *    les cartes des joueurs — et cassé leurs decks maison, dont la jouabilité
 *    dépend de la collection. **Une carte gagnée ne se reprend pas.**
 * 3. **Les cartes du Souk** — rangées dans le portefeuille (`rpgCredits.js`),
 *    le nom de la variable du compte reste `collection` par compatibilité ;
 *    l'écran les lit là où elles vivent.
 * 4. **Les apports du compte** — des cartes gagnées sur un autre appareil,
 *    mises en cache local (`chargerCollectionDistante`) et fusionnées.
 *
 * Les **huit archétypes thématiques** ne consultent jamais la collection :
 * ce sont les préconstruits des duels, de l'IA et des leçons.
 * Seuls les decks maison y sont tenus.
 *
 * Le compte connecté porte le tout sur le serveur (`rpgSablierRemote.js`, table
 * `rpg_sablier_progress`) ; aucune collection ne peut jamais maigrir :
 * `fusionnerCollections` et `fusionnerAcquisitions` ne font qu'union.
 */

import { RPG_DUEL_CARDS, cardById, cardCopyLimit } from './rpgCards.js';
import { RPG_STRUCTURE_REMPLACANTES } from './rpgStructures.js';
import { RPG_GEANTS_ODYSSEE_SET_ID } from './rpgGeantsOdyssee.js';
import { coffretChoisiDeLAppareil } from './rpgCoffretBienvenue.js';
import { chargerProgressionHistoire } from './rpgStory.js';
import { ecrireProgression, lireProgression, stockageProgression } from '../lib/progressionScope.js';
import { etageHistoireParId } from './rpgStoryTours.js';

/** Cache local des apports du compte (cartes gagnées sur un autre appareil). */
export const RPG_COLLECTION_STORAGE_KEY = 'letsplay_sablier_collection_v1';

/** Les acquis figés de l'appareil (le gel de migration et les cartes reprises). */
export const RPG_ACQUIS_STORAGE_KEY = 'letsplay_sablier_acquis_v1';

/**
 * La dotation de départ : les cartes **communes et inhabituelles** du catalogue
 * appartiennent à tout le monde, pour toujours — terrains compris tant qu'ils
 * sont communs (Pétra et sa variante rare se débloquent dans les Tours).
 * Une future carte commune rejoindrait donc d'elle-même la dotation : c'est la
 * règle qui est codée, pas une liste figée.
 */
export const COLLECTION_DEPART = RPG_DUEL_CARDS
  .filter((carte) => carte.rarity === 'commune' || carte.rarity === 'inhabituelle')
  // Ténèbres : la dotation ne s'applique qu'aux quatre couleurs historiques.
  // Les communes/inhabituelles Ténèbres (Chacal, Ouvrier, Papyrus…) restent
  // à ouvrir dans les boosters, même si leur rareté est « commune ».
  .filter((carte) => carte.set !== 'balance-des-heures')
  // Les Lettres de Marque suivent la même frontière : leurs communes et
  // inhabituelles (Mousse, Raïs, Brûlot…) restent au Souk, le rayon Sable,
  // jusqu'à l'entrée dédiée de la Régence (doc 17 §15).
  .filter((carte) => carte.set !== 'lettres-de-marque')
  // Le Chant des Géants suit la même frontière : le Cyclope berger, seule
  // inhabituelle du cycle, s'ouvre en booster ou s'achète au Souk.
  .filter((carte) => carte.set !== RPG_GEANTS_ODYSSEE_SET_ID)
  // Le Corbeau des neuf nuits (doc 22) est le set du dernier sommet : même
  // ses communes se découvrent étage par étage, jamais offertes d'entrée.
  .filter((carte) => carte.set !== 'corbeau-des-neuf-nuits')
  // Le Serment des Neuf Hivers est révélé au Fjord, pas donné d'entrée.
  .filter((carte) => carte.set !== 'serment-des-neuf-hivers')
  .map((carte) => carte.id)
  .concat(['licou-du-chien-de-sable', 'harnais-du-mehari']); // dotation historique, conservée

/**
 * Les cartes que chaque étage **révèle** — du contenu, pas de la logique.
 *
 * Elles ne sont plus offertes : l'étage les découvre, le Souk les vend. La
 * correspondance dit donc *où* une carte entre dans la ville, pas ce qu'un
 * joueur reçoit. Répartition : les tours du bas (Listes, Souk, Sables)
 * découvrent le Sable et la Braise, avec les premières eaux glissées par les
 * citernes du Souk ; les Abysses découvrent leurs bêtes marines et les
 * premières cartes de Neige ; le Fjord découvre les figures du Nord ; la
 * Nécropole révèle les Ténèbres — la Balance des Heures.
 */
const REVELATIONS_HISTORIQUES = {
  // Tour des Listes — Sable et Braise, l'apprentissage. Chaque étage ne
  // révèle que des cartes encore au catalogue : Sentence de la Liste, Rafale
  // du minaret et Fureur du souk en sont sorties, donc plus aucun étage ne les
  // découvre non plus — elles ne sont plus vendues nulle part.
  'listes-1': ['cavalier-amazigh-du-desert', 'scribe-de-la-liste'],
  'listes-2': ['braisier-du-souk'],
  // La guerrière des crêtes descend la montagne avec les gardiennes des ksour :
  // le Sable apprend le tempo de la chèvre de guerre.
  'listes-3': ['caravansarail-des-dinars', 'amani-des-ksour', 'bouchra-guerriere-des-cretes', 'tempete-de-sable', 'masque-du-guetteur'],
  // Pétra et sa peinture alternative se débloquent ensemble à l’étage 4.
  // Pétra était un terrain : retirée avec les terrains.
  'listes-4': [],
  'listes-5': ['sahir-des-braises', 'nuage-de-cendres', 'tarek', 'armure-de-cendres'],
  // Tour du Souk — le feu se complète ; les citernes de la Gardienne rendent
  // les premières cartes d'Eau.
  'souk-1': ['pourfendeur-des-djinns', 'vent-rouge', 'samourai-du-torii', 'djinn-des-braises-voilees', 'djinn-de-la-premiere-etincelle'],
  'souk-2': ['salem', 'vipere-de-verre', 'kenshi-de-la-forge', 'djinn-de-la-flamme-mourante', 'djinn-de-la-fleche-ardente'],
  'souk-3': ['forge-des-monnaies-ardentes', 'veilleur-des-cendres', 'djinn-des-cendres-vengeresses', 'parade-du-verre', 'frappe-iaijutsu',
    'mousse-des-galiotes', 'rais-de-la-galiote', 'le-brulot', 'haut-fond'],
  'souk-4': ['ifrit-al-ahmar', 'feriel', 'daimyo-du-soleil-rouge',
    'pilote-de-la-carreira', 'tercio-de-cuivre', 'cotre-de-course', 'le-renegat',
    'lettre-de-marque', 'le-routier', 'le-cavalier-de-vapeur'],
  // Tour des Sables — le sommet du Sable/Braise, l'Eau se précise. Le roi
  // Kusayla y rejoint Tin Hinan et Yamina : la mémoire amazighe se révèle au
  // dernier étage de la tour. C'est la seule carte Sable + Ténèbres de la
  // campagne révélée avant la Nécropole (le roi de la nuit tombante).
  'sables-1': ['djinn-des-ailes-de-cendre', 'djinn-du-dernier-brasier', 'ifrit-des-ergs', 'maree-contraire', 'onna-musha-des-cendres', 'feux-de-kitsune', 'jitte-d-amayas', 'reanimation', 'sphere-de-rotation'],
  'sables-2': ['memoire-de-l-armurerie', 'brisure-de-verre', 'courant-de-retour', 'tengu-du-mont-ardent', 'sabre-maudit', 'manticore-des-dunes',
    'negociant-des-ranscons', 'galion-de-la-flotte', 'le-grand-debarquement', 'grappin-d-abordage',
    'la-vengeance-de-la-reine-anne', 'le-tresor-de-lima'],
  'sables-3': ['rempart-des-sables-eternels', 'braise-et-sable', 'anqa-des-braises', 'tin-hinan', 'kusayla-roi-des-imazighen', 'yamina', 'oni-de-la-fournaise', 'kagutsuchi-flamme-originelle', 'serment-de-la-forge', 'cavalier-des-deux-sabres', 'orochi', 'susanoo', 'tojiro-le-pourfendeur', 'lame-des-ergs', 'takouba-de-tin-hinan', 'la-barbe-rousse', 'le-chasseur-d-ocracoke', 'source-de-bimini'],
  // Tour des Abysses — les bêtes marines ; ce qui remonte du fond est gelé :
  // les premières cartes de Neige précèdent la tour du Fjord.
  'abysses-1': ['epave-des-tributs-engloutis', 'kraken', 'baton-des-citernes'],
  'abysses-2': ['leviathan', 'scalde-des-runes', 'appel-des-marees'],
  'abysses-3': ['bakunawa', 'valkyrie-au-corbeau', 'lance-de-givre'],
  'abysses-4': ['jormungandr', 'boualem', 'brume-du-fjord', 'grand-voile-blanc', 'le-cavalier-du-ressac-gele'],
  // Tour du Fjord — le Serment au complet.
  'fjord-1': ['mine-du-roi-sous-la-glace', 'volva-soigneuse', 'eirik-du-premier-serment', 'jarl-au-marteau-de-guerre', 'hurlement-du-blizzard', 'berserk-des-trois-hivers', 'defi-du-jarl'],
  'fjord-2': ['valkyrie-des-glaces', 'geant-des-banquises', 'verglas', 'embuscade', 'tour-de-neige', 'le-cavalier-des-dunes-gelees'],
  // Le Grand Hiver tombe avec les derniers hivers du Serment ; la Hache de la
  // banquise, commune, rejoint d'elle-même la dotation de départ.
  'fjord-3': ['drakkar-a-tete-de-dragon', 'pere-des-corbeaux', 'grand-hiver', 'tempete-de-foudre-et-de-givre'],
  'fjord-4': ['maitre-du-marteau', 'dame-des-neuf-mondes', 'serpent-du-monde'],
  // Tour de la Nécropole — la Balance des Heures (Ténèbres).
  // Les communes ouvrent en bas, les rares au milieu, les mythiques au sommet.
  // Les quatre figures cross-éléments (Faucon, Lionne, Dame, Seigneur) montent
  // avec leurs mythiques tenebres — elles sont du même set.
  'necropole-1': ['chacal-du-seuil', 'ouvrier-du-natron', 'porteur-de-la-plume', 'scarabee-du-natron', 'papyrus', 'gardienne-de-la-balance', 'scribe-des-feuillets'],
  'necropole-2': ['gardienne-des-derniers-noms', 'pretre-de-la-bouche', 'ureus-du-seuil', 'momie-de-lin', 'ibis-des-comptes', 'veuve-des-urnes', 'gardien-des-sept-sceaux', 'nom-efface', 'offrande-de-lin', 'effacement-des-faibles'],
  'necropole-3': ['general-du-croissant-noir', 'khopesh-d-or', 'le-poids', 'celle-qui-pese', 'lecteur-du-dernier-nom', 'les-feuillets', 'le-jugement-des-colosses', 'le-cavalier-du-cimetiere', 'le-cavalier-du-bucher'],
  // La Barbe Noire, devenue carte 100 % Ténèbres, se révèle au sommet de la
  // Nécropole avec les mythiques des Ténèbres — plus aux Sables.
  'necropole-4': ['sanguinaire-des-dunes', 'souverain-de-la-lune-noire', 'fleau-de-la-lune-noire', 'la-devoreuse', 'celui-qui-juge', 'passeur-au-masque-de-chacal', 'maitre-des-hieroglyphes', 'la-derniere-pesee', 'la-grande-pesee', 'faucon-du-zenith', 'lionne-du-midi-ardent', 'dame-aux-ailes-d-or', 'seigneur-des-machoires', 'tour-des-tenebres', 'la-barbe-noire', 'le-cavalier-sans-nom'],
  // Tour du Corbeau — le set hybride Neige + Ténèbres (doc 22). La neige
  // d'abord (le corbeau de givre), la nuit ensuite (la veilleuse), les deux
  // au sommet : la Valkyrie des neuf nuits et le Maître des corbeaux.
  'corbeau-1': ['corbeau-de-givre'],
  'corbeau-2': ['veilleuse-au-corbeau-noir', 'berserk-du-crepuscule'],
  'corbeau-3': ['valkyrie-des-neuf-nuits', 'neige-noire'],
  'corbeau-4': ['maitre-des-corbeaux'],
};

// Les données historiques restent consultables en mémoire, mais ne révèlent
// plus des cartes sorties du jeu. Les acquisitions des joueurs sont inchangées.
export const RPG_REVELATIONS_PAR_ETAGE = Object.fromEntries(
  Object.entries(REVELATIONS_HISTORIQUES).map(([etage, ids]) => [etage, ids.filter(id => !sortTransfere(id) && !equipementRetire(id))]),
);

/** Ne garde que des identifiants connus et collectionnables, sans doublon. */
export function normaliserCollection(value) {
  const vues = new Set();
  const cartes = [];
  for (const id of (Array.isArray(value) ? value : [])) {
    const carte = typeof id === 'string' ? cardById(id) : null;
    if (!carte || carte.aiOnly || vues.has(id)) continue;
    vues.add(id);
    cartes.push(id);
  }
  return cartes;
}

/** Les cartes collectionnables qu'un étage révèle, ou une liste vide. */
export function cartesReveleesParEtage(etageId) {
  const revelation = RPG_REVELATIONS_PAR_ETAGE[etageId];
  return Array.isArray(revelation)
    ? revelation.filter((id) => {
      const carte = cardById(id);
      return !sortTransfere(id) && Boolean(carte) && !carte.aiOnly;
    })
    : [];
}

/** L'étage qui révèle une carte hors dotation : `{ etageId, etage, tour }`, sinon `null`. */
export function carteReveleePar(cardId) {
  if (sortTransfere(cardId) || cardById(cardId)?.aiOnly) return null;
  for (const [etageId, revelation] of Object.entries(RPG_REVELATIONS_PAR_ETAGE)) {
    if (!Array.isArray(revelation) || !revelation.includes(cardId)) continue;
    const histoire = etageHistoireParId(etageId);
    if (!histoire) return { etageId, etage: etageId, tour: null };
    return { etageId, etage: histoire.etage?.nom ?? etageId, tour: histoire.tour?.nom ?? null };
  }
  return null;
}

/** Union de plusieurs collections : n'ajoute jamais, ne retire jamais. */
export function fusionnerCollections(...collections) {
  const vues = new Set();
  const cartes = [];
  for (const collection of collections) {
    for (const id of normaliserCollection(collection)) {
      if (vues.has(id)) continue;
      vues.add(id);
      cartes.push(id);
    }
  }
  return cartes;
}

/** Les cartes révélées par une liste d'étages déblayés. */
export function revelationsDepuisEtages(etageIds) {
  const vues = new Set();
  const cartes = [];
  for (const etageId of (Array.isArray(etageIds) ? etageIds : [])) {
    for (const id of cartesReveleesParEtage(etageId)) {
      if (vues.has(id)) continue;
      vues.add(id);
      cartes.push(id);
    }
  }
  return cartes;
}

/**
 * La collection du joueur : dotation de départ, **acquis figés** (le gel de
 * migration, voir `figerAcquisitions`), apports du compte, et les cartes du
 * Souk quand l'appelant les connaît (`souk`). Chaque source peut être omise.
 *
 * Les étages n'y entrent plus : ils révèlent des cartes, ils ne les donnent
 * pas. Le troisième paramètre du compte garde le nom `collection` — c'est un
 * nom sur le fil, pas une règle.
 */
export function collectionJoueur({ acquis = null, distante = null, souk = null, coffret = undefined } = {}) {
  const acquisNormalise = normaliserAcquis(acquis ?? chargerAcquis());
  // **Le coffret de bienvenue remplace la dotation.** Un joueur qui a ouvert un
  // coffret (`rpgCoffretBienvenue.js`) possède exactement ses trente cartes,
  // puis ce qu'il gagne : acquis du compte, apports d'un autre appareil, Souk.
  // Sans coffret — un joueur d'avant les coffrets, ou un catalogue qui ne peut
  // pas en composer — la dotation du catalogue reste la base, et aucune
  // collection existante ne maigrit.
  const coffretDuJoueur = coffret === undefined ? coffretChoisiDeLAppareil() : coffret;
  // La dotation des anciens comptes conserve aussi les sorts archivés :
  // ils restent possédés, mais aucun catalogue jouable ne les propose.
  // Le Sanguinaire était fourni dans l'ancienne dotation : son passage en
  // mythique ne doit pas l'enlever aux joueurs sans coffret de bienvenue.
  const anciensSortsCommuns = Object.keys({ ...RPG_ASSOCIATIONS_SORTS, ...RPG_SORTS_SANS_PORTEUR }).filter(id => ['commune', 'inhabituelle'].includes(cardById(id)?.rarity));
  const base = coffretDuJoueur ? normaliserCollection(coffretDuJoueur.cardIds) : [...COLLECTION_DEPART, ...anciensSortsCommuns, 'sanguinaire-des-dunes'];
  const collection = fusionnerCollections(
    base,
    acquisNormalise.cartes,
    distante,
    souk,
  );
  // Les Structures ne sont plus des cartes de deck : qui en possédait reçoit
  // les communes qui les remplacent (`rpgStructures.js`).
  const remplacantes = collection.flatMap((id) => RPG_STRUCTURE_REMPLACANTES[id] ?? []);
  return remplacantes.length ? fusionnerCollections(collection, remplacantes) : collection;
}

/** Les acquis d'un joueur neuf : rien de gelé, rien de gagné. */
export function acquisVide() {
  return { version: 1, gel: false, cartes: [] };
}

/**
 * Normalise un état d'acquis. `gel: true` est **définitif** : une fois le gel
 * posé, plus aucune victoire n'y ajoute quoi que ce soit. C'est ce qui rend la
 * bascule sûre — le passage aux révélations ne peut pas se rejouer deux fois et
 * reprendre des cartes à quelqu'un.
 */
export function normaliserAcquis(value) {
  const brut = value && typeof value === 'object' ? value : {};
  return {
    version: 1,
    gel: Boolean(brut.gel),
    cartes: normaliserCollection(brut.cartes),
  };
}

/** Union d'acquis : le gel gagne, les cartes s'unissent — jamais l'inverse. */
export function fusionnerAcquisitions(...acquisitions) {
  const vues = new Set();
  const cartes = [];
  let gel = false;
  for (const acquis of acquisitions) {
    const normalise = normaliserAcquis(acquis);
    gel = gel || normalise.gel;
    for (const id of normalise.cartes) {
      if (vues.has(id)) continue;
      vues.add(id);
      cartes.push(id);
    }
  }
  return { version: 1, gel, cartes };
}

/**
 * Le **gel des acquis** — la seule opération de ce module qui écrit quelque
 * chose de neuf sans qu'on le lui demande, et la raison d'être de tout ce
 * paragraphe :
 *
 * Avant le Souk, gagner un étage **rendait** des cartes (`recompenseEtage`), et
 * la collection était *dérivée* de la progression : rien n'était stocké.
 * Retirer cette source aurait donc effacé, au premier lancement de cette
 * version, tout ce que les joueurs avaient déjà gagné — et leurs decks maison
 * avec (l'atelier ne propose que les cartes possédées).
 *
 * `figerAcquisitions` rattrape donc une fois, et une seule : au premier appel,
 * il reprend les cartes que l'ancienne règle aurait données pour les étages
 * déjà vaincus, les range dans les **acquis**, et pose `gel: true`. Les appels
 * suivants ne font plus rien : les victoires postérieures ne donnent plus de
 * cartes, elles révèlent.
 */
export function figerAcquisitions({ acquis = null, progression = null } = {}) {
  const base = normaliserAcquis(acquis ?? chargerAcquis());
  if (base.gel) return base;
  const etages = progression?.etagesVaincus ?? chargerProgressionHistoire().etagesVaincus;
  return {
    version: 1,
    gel: true,
    cartes: fusionnerCollections(base.cartes, revelationsDepuisEtages(etages),
      // La récompense d'avant retrait reste acquise aux anciens joueurs.
      (Array.isArray(etages) ? etages : []).flatMap(id => (REVELATIONS_HISTORIQUES[id] ?? []).filter(id => equipementRetire(id) || sortTransfere(id)))),
  };
}

/** La carte est-elle possédée ? Une collection absente (ou vide) ne dit rien : seule la liste qu'on lui passe parle. */
export function possedeCarte(collection, cardId) {
  // Les Structures sont offertes à tous : elles se choisissent, une par deck.
  return normaliserCollection(collection).includes(cardId) || Boolean(cardById(cardId)?.structure);
}

/**
 * Le **playset** d'une carte : ce que la possession seule autorise à aligner au
 * deck, sans rien payer de plus. Deux familles en bénéficient :
 *
 * - **les communes**, partout — y compris celles des sets récents que la
 *   dotation ne couvre pas. L'étal ne vend pas de commune (`rpgSoukDirect.js`) :
 *   borner une commune à ce qu'on a payé la rendrait donc incomplète **pour
 *   toujours**, sans aucun chemin pour acquérir ses autres copies ;
 * - **la dotation de départ** (communes et inhabituelles des quatre couleurs
 *   historiques), qui est livrée en playset et non en cartons (doc 13, D9).
 *
 * À partir de l'inhabituelle hors dotation, le deck compte les copies possédées :
 * les exemplaires supplémentaires s'**achètent** à l'étal (doc 13, D10), dans
 * la limite propre à chaque carte — jusqu'à trois copies ordinaires et deux mythiques.
 */
export function carteEnPlayset(carteOuId) {
  const carte = typeof carteOuId === 'string' ? cardById(carteOuId) : carteOuId;
  if (!carte) return false;
  if (carte.rarity === 'commune') return true;
  return COLLECTION_DEPART.includes(carte.id);
}

/**
 * Nombre d'exemplaires **mobilisables au deck** : le playset pour les cartes qui
 * le portent (communes et dotation), le stock payé pour les autres, `0` pour une
 * carte non possédée. C'est LA règle que l'atelier, la validation d'un deck et
 * sa sélection obeyissent — nulle part le quota de rareté ne se consulte seul.
 *
 * Un terrain garde son quota sans limite (`Infinity`) : il n'a ni stock, ni
 * playset à payer, et le format sans terrains n'en aligne plus.
 */
export function exemplairesPossedables(collection, cardId, comptes = null) {
  if (!possedeCarte(collection, cardId)) return 0;
  const carte = cardById(cardId);
  const limite = cardCopyLimit(carte);
  if (carteEnPlayset(carte)) return limite;
  // `lireExemplaire` borne déjà au quota de rareté : le deck ne peut pas
  // aligner plus de copies que le format n'en admet.
  return lireExemplaire(comptes, cardId, true);
}

/**
 * Lecture unique du stock : combien de copies d'une carte le compteur
 * `portefeuille.exemplaires` (`rpgCredits.js`) déclare-t-il ?
 *
 * - non possédée → `0`, et aucune comptabilité ne s'invente ;
 * - possédée sans entrée explicite → `1` : c'est la valeur de toutes les
 *   sauvegardes antérieures à l'étal, donc aucune collection ne maigrit ;
 * - toujours borné par le quota de rareté : une mythique compte au plus deux copies,
 *   même si une sauvegarde retouchée en déclare cinq. Les terrains n'ont pas
 *   de quota (`Infinity`) et gardent le nombre déclaré.
 */
export function lireExemplaire(comptes, cardId, possedee = true) {
  if (!possedee) return 0;
  const brut = comptes && typeof comptes === 'object' ? comptes : {};
  const carte = cardById(cardId);
  if (!carte) return 0;
  const limite = cardCopyLimit(carte);
  const nombre = Math.floor(Number(brut[cardId]));
  const declare = Number.isFinite(nombre) && nombre > 0 ? nombre : 1;
  return Number.isFinite(limite) ? Math.min(declare, limite) : declare;
}

/**
 * Nombre d'exemplaires réellement acquis, pour les pastilles du catalogue, du
 * Souk et de la cérémonie. Cette lecture est **celle du deck** : une pastille
 * ne promet jamais un chiffre que l'atelier refuserait de jouer, et ne cache
 * jamais une copie que le deck réclamerait. D'où le partage avec
 * `exemplairesPossedables` : playset pour les communes et la dotation, stock
 * payé ailleurs.
 *
 * Appelé sans compteur — c'est le cas des écrans qui ne connaissent que la
 * collection — la lecture reste celle d'avant l'étal : une acquisition par
 * carte, les doublons de booster étant remboursés et non stockés (doc 13, D4).
 */
export function nombreExemplaires(collection, cardId, comptes = null) {
  return exemplairesPossedables(collection, cardId, comptes);
}

/**
 * Le plafond à **afficher** : ce que le deck laisserait aligner **si la carte
 * était à vous aujourd'hui**. Une carte verrouillée n'a donc pas un plafond de
 * `0` — elle n'est pas absente du deck, elle est absente de la collection. Ce
 * qu'elle y pèserait se lit dans la même règle qu'ailleurs : son quota entier
 * pour les communes et la dotation (offert à la possession), une copie ailleurs
 * (les suivantes s'achètent à l'étal jusqu'au quota de la carte).
 *
 * Un plafond affiché doit coller à la porte de l'atelier : c'est `exemplairesPossedables`
 * qui tranche, et les deux partagent `carteEnPlayset` pour ne jamais s'annoncer
 * l'un l'autre un chiffre différent.
 */
export function plafondVisible(collection, cardId, comptes = null) {
  const carte = typeof cardId === 'string' ? cardById(cardId) : cardId;
  if (!carte) return 0;
  if (carte.kind === 'terrain') return Infinity;
  if (!possedeCarte(collection, carte.id)) return carteEnPlayset(carte) ? cardCopyLimit(carte) : 1;
  return exemplairesPossedables(collection, carte.id, comptes);
}

function browserStorage() {
  return stockageProgression();
}

/** Les acquis de l'appareil (vides si le stockage manque ou ment). */
export function chargerAcquis({ reprise = true } = {}) {
  const stockage = browserStorage();
  if (!stockage) return acquisVide();
  try {
    return normaliserAcquis(JSON.parse(lireProgression(RPG_ACQUIS_STORAGE_KEY, stockage, { reprise }) ?? 'null'));
  } catch {
    return acquisVide();
  }
}

/** Écrit les acquis de l'appareil. Rend `true` si l'écriture a eu lieu. */
export function sauverAcquis(acquis) {
  const stockage = browserStorage();
  if (!stockage) return false;
  return ecrireProgression(RPG_ACQUIS_STORAGE_KEY, JSON.stringify(normaliserAcquis(acquis)), stockage);
}

/**
 * Les apports du compte mis en cache sur cet appareil (liste vide sinon).
 *
 * `reprise` vaut `true` par défaut : la partie commencée hors ligne rejoint le
 * premier compte connecté. Le coffret de bienvenue, lui, lit `{ reprise: false }`
 * — il décide d'un **premier écran de compte**, pas d'un état d'appareil.
 */
export function chargerCollectionDistante({ reprise = true } = {}) {
  const stockage = browserStorage();
  if (!stockage) return [];
  try {
    return normaliserCollection(JSON.parse(lireProgression(RPG_COLLECTION_STORAGE_KEY, stockage, { reprise }) ?? 'null')?.cartes);
  } catch {
    return [];
  }
}

/** Met en cache les apports du compte. Rend `true` si l'écriture a eu lieu. */
export function sauverCollectionDistante(cartes) {
  const stockage = browserStorage();
  if (!stockage) return false;
  return ecrireProgression(
    RPG_COLLECTION_STORAGE_KEY,
    JSON.stringify({ cartes: normaliserCollection(cartes) }),
    stockage,
  );
}
