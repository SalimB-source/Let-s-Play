/**
 * Les tutoriels du Sablier.
 *
 * Cinq leçons scénarisées enseignent les fondations, l'Eau, les Ténèbres,
 * les Samouraïs et les Vikings. Une sixième enseigne l'Embuscade avec le deck
 * bicolore des Vampires. Les mains et les scènes pédagogiques peuvent prêter
 * ponctuellement une carte hors du paquet sans modifier le préconstruit.
 *
 * Une leçon est une **partie d'entraînement scriptée** : une main connue, un
 * adversaire scénarisé et une suite d'étapes qui
 * suivent les gestes réels du duel. Les définitions restent des données pures ;
 * la page ne connaît que les événements qu'elle émet (`creature-jouee`,
 * `magie-lancee`, `attaque-confirmee`…) et les conditions d'attente qu'elle sait
 * observer (`tour-joueur`, `annonce`, `combat-adverse`).
 *
 * Trois principes :
 *
 * 1. **Aucune pioche surprise** : les cartes utiles sont placées en main ou
 *    en haut du paquet par `preparerDuelTutoriel` ;
 * 2. **Aucun adversaire taquin** : sa main ne contient que les cartes de la
 *    démonstration ; la page suspend ses choix libres pendant les leçons ;
 * 3. **Une récompense par leçon** : `reward` est versé par la bourse
 *    (`reclamerRecompenseTutoriel`) et retenu dans le portefeuille.
 */
import { RPG_DECKS_ARCHETYPES, cardById } from './rpgCards.js';
import { RPG_DECKS_THEMATIQUES } from './rpgDecksThematiques.js';
import { rpgJouerCreature, rpgResoudreArriveeCiblee } from './rpgDuel.js';
import { RPG_MANA_ESSAI_MAIN_DEPART } from './rpgManaEssai.js';
import { campPoseDe } from './rpgChamp.js';

// Les leçons prêtent leur paquet : ce sont les **archétypes** du jeu, pas
// l'étagère du joueur (vide depuis les coffrets de bienvenue).
const deckParId = (id) => RPG_DECKS_ARCHETYPES.find((deck) => deck.id === id) ?? null;
const cartesDuDeck = (id) => [...(deckParId(id)?.cardIds ?? RPG_DECKS_THEMATIQUES[0].cardIds)];

/** La leçon Embuscade emprunte le deck bicolore Vampire commun aux modes. */
const PAQUET_EMBUSCADE = RPG_DECKS_THEMATIQUES.find((deck) => deck.id === 'vampires').cardIds;

/** La première leçon garde les alias historiques du tutoriel débutant. */
const FONDATIONS = 'fondations-du-sablier';

/** Conserve les cartes scénarisées et complète la main avec le paquet réel,
 * sans prendre les pioches réservées aux étapes de la leçon. */
function preparerMain(camp, ids, { taille = RPG_MANA_ESSAI_MAIN_DEPART, reserve = [], complement = [] } = {}) {
  if (!camp) return;
  const disponible = [...camp.deck, ...camp.main];
  const main = [];
  for (const id of ids ?? []) {
    const index = disponible.indexOf(id);
    // Une scène de tutoriel peut prêter une carte précise absente du nouveau
    // deck thématique. Elle ne modifie pas le paquet préconstruit joué ailleurs.
    main.push(index < 0 ? id : disponible.splice(index, 1)[0]);
  }
  const aGarder = new Set(reserve);
  // L'ordre du paquet de la leçon, et non celui du mélange, choisit les deux
  // compléments : la main guidée reste identique d'une partie à l'autre.
  for (const id of complement) {
    if (main.length >= taille) break;
    const index = aGarder.has(id) ? -1 : disponible.indexOf(id);
    if (index >= 0) main.push(disponible.splice(index, 1)[0]);
  }
  while (main.length < taille) {
    const index = disponible.findIndex((id) => !aGarder.has(id));
    if (index < 0) break;
    main.push(disponible.splice(index, 1)[0]);
  }
  camp.main = main;
  camp.deck = disponible;
}

/**
 * Place une suite de pioches en haut du paquet. `rpgPiocher` dépile la fin du
 * tableau : la première carte demandée doit donc être la **dernière** poussée.
 * Les cartes absentes du paquet sont ignorées.
 */
function preparerPioches(camp, ids) {
  if (!camp) return;
  for (const id of ids ?? []) {
    const index = camp.deck.indexOf(id);
    if (index >= 0) camp.deck.splice(index, 1);
  }
  camp.deck.push(...[...(ids ?? [])].reverse());
}

/** Pose une créature sur un champ sans passer par la main du joueur. */
function poserCreatureSurChamp(duel, cote, cardId, { ready = false, emplacement = null } = {}) {
  const camp = duel[cote];
  const carte = cardById(cardId);
  if (!carte || !camp) return null;
  const mainAvant = camp.main;
  const orAvant = camp.or; camp.or = Math.max(camp.or ?? 0, Number(carte.cost) || 0);
  const tourAvant = duel.tour;
  const numeroAvant = duel.numeroTour;
  // La scène préexistante n'est pas une invocation normale du tour courant.
  duel.numeroTour = Math.max(numeroAvant ?? 1, Number(carte.cost) || 1);
  duel.tour = cote; // Scène préparée, pas une invocation hors tour.
  const quotaAvant = camp.invocationNormaleJouee;
  camp.invocationNormaleJouee = false;
  camp.main = [cardId];
  const res = rpgJouerCreature(duel, cote, cardId, null, { cibleDifferee: true, emplacement });
  camp.main = mainAvant; camp.or = orAvant;
  camp.invocationNormaleJouee = quotaAvant;
  duel.tour = tourAvant;
  duel.numeroTour = numeroAvant;
  if (!res.ok) return null;
  if (res.entite) {
    res.entite.ready = ready;
    if (ready) res.entite.malInvocation = false; // Scène déjà présente avant ce tour.
    res.entite.attaquee = false;
  }
  if (duel.arriveeEnAttente?.entiteId === res.entite?.id) {
    // Une scène de leçon est muette : quand l'arrivée autorise l'autociblage,
    // la créature posée se désigne elle-même plutôt que de laisser une attente ouverte. Les
    // arrivées qui exigent une autre cible retombent sur la levée simple.
    rpgResoudreArriveeCiblee(duel, cote, res.entite.id);
    if (duel.arriveeEnAttente?.entiteId === res.entite.id) duel.arriveeEnAttente = null;
  }
  return res.entite;
}

/** Une leçon par archétype : le choix du menu « Apprendre à jouer ». */
export const RPG_TUTORIELS = Object.freeze([
  {
    id: 'anatomie-des-cartes',
    name: 'Lire une carte',
    eyebrow: 'LES BASES · CARTE',
    level: 'Débutant',
    duration: '≈ 2 min',
    icon: '🂠',
    deckId: 'veilleurs-du-desert',
    deckName: 'Éclaireurs des pistes',
    element: 'sable',
    reward: 80,
    tagline: 'Coût, attaque, défense, icônes : apprendre à lire une carte avant de jouer.',
    description: 'Un tour de carte : le coût en or, les statistiques d’attaque et de défense, puis les icônes d’effets qui résument les mots-clés.',
    opponentDeckId: 'veilleurs-du-desert',
    opponentName: 'Sorcier d’entraînement',
    openingHand: ['archere-des-remparts-d-ocre', 'chien-du-guet', 'convoi-des-dunes'],
    playerDraws: [],
    opponentHand: ['gardienne-des-portes-de-sable'],
    opponentDraws: [],
    opponentDeckFill: 'gardienne-des-portes-de-sable',
    steps: [
      {
        id: 'ouvrir-preview',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="archere-des-remparts-d-ocre"]',
        eyebrow: 'ÉTAPE 1 · OUVRIR LA FICHE',
        title: 'Faites un clic droit sur l’Archère',
        text: 'Pour lire une carte en détail, faites un clic droit sur l’Archère des remparts d’ocre dans votre main. Sa fiche s’ouvrira en grand (sur mobile, maintenez la carte appuyée).',
        on: 'apercu-ouvert',
        cardId: 'archere-des-remparts-d-ocre',
        side: 'top',
      },
      {
        id: 'preview-carte',
        kind: 'info',
        target: '.rpg-card-peek .rpg-hover-card-preview',
        eyebrow: 'ÉTAPE 2 · LA FICHE',
        title: 'La fiche de la carte',
        text: 'Voici la fiche de l’Archère. C’est ici qu’on lit une carte tranquillement : son nom, son type, son coût, ses statistiques et ses effets sont tous visibles au même endroit.',
        nextLabel: 'Voir le nom',
        side: 'right',
      },
      {
        id: 'preview-nom',
        kind: 'info',
        target: '.rpg-card-peek .rpg-hover-card-preview__name',
        eyebrow: 'ÉTAPE 3 · IDENTITÉ',
        title: 'Nom et type',
        text: 'Le nom identifie la carte. La ligne de type indique s’il s’agit d’une créature, d’une magie, d’une arme ou d’un site, et la couleur rappelle son élément. L’Archère des remparts d’ocre est une créature du Sable.',
        nextLabel: 'Voir le coût',
        side: 'right',
      },
      {
        id: 'preview-cout',
        kind: 'info',
        target: '.rpg-card-peek .rpg-mana-cost',
        eyebrow: 'ÉTAPE 4 · COÛT',
        title: 'Le coût en or',
        text: 'La pièce d’or indique le coût de la carte. Pour la jouer, vous devez payer ce nombre de pièces. L’Archère coûte 3 : il faudra 3 or pour l’invoquer.',
        nextLabel: 'Comprendre le coût',
        side: 'right',
      },
      {
        id: 'preview-cout-regle',
        kind: 'info',
        target: '.rpg-card-peek .rpg-hover-card-preview__face',
        eyebrow: 'RÈGLE · OR',
        title: 'Payer pour jouer',
        text: 'L’or se gagne au fil du duel. Une carte chère est plus lente à poser, mais elle est souvent plus puissante. Comparez toujours le coût à l’effet obtenu.',
        nextLabel: 'Voir l’attaque',
        side: 'right',
      },
      {
        id: 'preview-attaque',
        kind: 'info',
        target: '.rpg-card-peek .rpg-card__stat--atk',
        eyebrow: 'ÉTAPE 5 · ATTAQUE',
        title: 'L’attaque',
        text: 'Le nombre d’attaque indique les dégâts que la créature inflige en combat ou au sorcier adverse. Ici, l’Archère a 2 d’attaque.',
        nextLabel: 'Voir la défense',
        side: 'right',
      },
      {
        id: 'preview-defense',
        kind: 'info',
        target: '.rpg-card-peek .rpg-card__pt',
        eyebrow: 'ÉTAPE 6 · DÉFENSE',
        title: 'La défense',
        text: 'Le nombre de défense représente les points de vie de la créature. Quand elle subit des dégâts, sa défense baisse. À 0, elle quitte le champ. L’Archère a 4 de défense : elle tient bien au combat.',
        nextLabel: 'Lire les stats',
        side: 'right',
      },
      {
        id: 'preview-stats',
        kind: 'info',
        target: '.rpg-card-peek .rpg-hover-card-preview__face',
        eyebrow: 'RÈGLE · COMBAT',
        title: 'Attaque et défense ensemble',
        text: 'Les deux chiffres se lisent ensemble : 2/4 signifie 2 d’attaque pour 4 de défense. Une créature plus solide survit mieux ; une créature plus forte frappe plus fort.',
        nextLabel: 'Voir les icônes',
        side: 'right',
      },
      {
        id: 'preview-icones',
        kind: 'info',
        target: '.rpg-card-peek .rpg-card-icones--apercu',
        eyebrow: 'ÉTAPE 7 · ICÔNES',
        title: 'Les icônes d’effet',
        text: 'Les icônes sur la carte résument certains effets. L’Archère en a plusieurs : elle porte notamment Défenseur. Une même créature peut cumuler plusieurs effets en même temps.',
        nextLabel: 'Voir les mots-clés',
        side: 'right',
      },
      {
        id: 'preview-mots-cles',
        kind: 'info',
        target: '.rpg-card-peek .rpg-hover-card-preview__pastilles',
        eyebrow: 'ÉTAPE 8 · MOTS-CLÉS',
        title: 'Les mots-clés expliqués',
        text: 'Les pastilles détaillent les mots-clés de la carte. « Défenseur » oblige l’adversaire à viser cette créature d’abord s’il veut attaquer vos créatures.',
        nextLabel: 'Lire le texte d’effet',
        side: 'right',
      },
      {
        id: 'preview-texte-effet',
        kind: 'info',
        target: '.rpg-card-peek .rpg-hover-card-preview__rules',
        eyebrow: 'ÉTAPE 9 · TEXTE D’EFFET',
        title: 'Le texte d’effet',
        text: 'Le texte d’effet donne le détail complet. Ici, il indique « À distance » et « Ne peut pas attaquer » : l’Archère agit depuis la ligne du fond, mais ne peut pas lancer d’attaque classique. Le texte peut aussi ajouter des limites ou des précisions importantes.',
        nextLabel: 'Voir les autres effets',
        side: 'right',
      },
      {
        id: 'preview-autres-effets',
        kind: 'info',
        target: '.rpg-card-peek .rpg-hover-card-preview__details',
        eyebrow: 'À SAVOIR · AUTRES EFFETS',
        title: 'Il existe beaucoup d’autres effets',
        text: 'L’Archère n’en montre que quelques-uns. Dans le Sablier, il existe beaucoup d’autres effets : Furie, Vol de vie, Envol, Provocation, Râle d’agonie, Aura, Coup critique, effet d’arrivée, capacité activée… Lisez toujours la fiche pour comprendre ce que fait une carte.',
        nextLabel: 'Fermer la fiche',
        side: 'right',
      },
      {
        id: 'preview-fermer',
        kind: 'action',
        target: '.rpg-card-peek .rpg-card-peek__close',
        eyebrow: 'ÉTAPE 10 · REFERMER',
        title: 'Fermez la fiche',
        text: 'Quand vous avez fini de lire une carte, fermez sa fiche pour revenir au plateau. Cliquez sur « Fermer la fiche ».',
        on: 'apercu-ferme',
        cardId: 'archere-des-remparts-d-ocre',
        side: 'top',
      },
      {
        id: 'termine',
        kind: 'complete',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'CARTE LUE',
        title: 'Vous savez lire une carte',
        text: 'Coût, attaque, défense, icônes, mots-clés et texte d’effet : vous savez maintenant où trouver les informations importantes d’une carte. Et ce n’est qu’un aperçu : il existe beaucoup d’autres effets à découvrir.',
        nextLabel: 'Terminer le tutoriel',
        side: 'top',
      },
    ],
  },
  {
    id: FONDATIONS,
    name: 'Les Fondations du Sablier',
    eyebrow: 'PREMIER DUEL',
    level: 'Débutant',
    duration: '≈ 10 min',
    icon: '⌛',
    deckId: 'veilleurs-du-desert',
    deckName: 'Éclaireurs des pistes',
    element: 'sable',
    reward: 120,
    tagline: 'Le tour complet, de l’invocation à l’attaque, sans oublier la défense ni les armes.',
    description: 'Les bases : main de départ, invocation avec de l’or, sacrifices, pioche, attaque, défense et équipements.',
    opponentDeckId: 'veilleurs-du-desert',
    opponentName: 'Sorcier d’entraînement',
    openingHand: ['tislit-des-aures', 'chien-du-guet', 'fennec-des-decombres'],
    playerDraws: ['sandales-de-tislit', 'convoi-des-dunes', 'gardienne-des-portes-de-sable'],
    opponentHand: ['gardienne-des-portes-de-sable', 'cavalier-amazigh-du-desert', 'gardienne-des-portes-de-sable'],
    opponentDraws: [],
    opponentDeckFill: 'gardienne-des-portes-de-sable',
    steps: [
      {
        id: 'bienvenue',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'LE DUEL · OBJECTIF',
        title: 'Bienvenue dans le Sablier',
        text: 'Faites tomber les points de vie du sorcier à zéro avant qu’il ne vide les vôtres. Cette leçon suit un vrai tour, pas à pas, puis vous montre comment défendre. Prenez le temps : l’adversaire d’entraînement est patient.',
        nextLabel: 'Découvrir ma main',
        side: 'bottom',
      },
      {
        id: 'main',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'ÉTAPE 1 · VOTRE MAIN',
        title: 'Vos cartes, vos options',
        text: 'Votre main de départ contient trois cartes. Les cartes jouables s’allument d’un halo. Le coût imprimé de chaque carte se paie en pièces d’or. Vous gagnez 1 pièce au début de chacun de vos tours et conservez celles qui restent. La main ne peut pas dépasser six cartes à la fin de votre tour.',
        nextLabel: 'Comprendre l’invocation',
        side: 'top',
      },
      {
        id: 'mana',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'ÉTAPE 2 · INVOCATION',
        title: 'Invoquer autant que le champ le permet',
        text: 'Vous pouvez invoquer plusieurs créatures par tour en payant leur coût en or, tant que vous avez de la place. Sacrifier volontairement une créature rapporte 1 pièce si son coût imprimé est de 0 à 4, 2 pièces pour 5 ou 6 et 3 pièces à partir de 7 ; un site rapporte 1 pièce ; tuer une créature adverse en rapporte 1 à 3 selon son coût.',
        nextLabel: 'Jouer une créature',
        side: 'top',
      },
      {
        id: 'creature',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="tislit-des-aures"]',
        eyebrow: 'ÉTAPE 3 · CRÉATURE',
        title: 'Jouez une créature',
        text: 'Touchez Tislit : son coût imprimé de 1 permet de l’invoquer dès le tour 1. C’est une éclaireuse À distance, idéale pour attaquer depuis la ligne du fond.',
        on: 'creature-jouee',
        cardId: 'tislit-des-aures',
        side: 'top',
      },
      {
        id: 'invocation',
        kind: 'info',
        target: '.card-row--equipe .rpg-card[data-card-id="tislit-des-aures"]',
        eyebrow: 'RÈGLE · ARRIVÉE EN JEU',
        title: 'Le tour de l’arrivée',
        text: 'Une créature peut riposter dès son arrivée, mais la commande Défendre attend son prochain tour. Seule une créature avec Rapidité peut attaquer dès son arrivée ; son effet activé attend le prochain tour de son camp. Exception : pendant le premier tour de la partie, le joueur qui commence ne peut ni attaquer ni activer ses effets de créature.',
        nextLabel: 'Voir les emplacements',
        side: 'top',
      },
      {
        id: 'cinq-creatures',
        kind: 'info',
        target: '.rpg-creature-slots--joueur',
        eyebrow: 'RÈGLE · LE CHAMP',
        title: 'Deux lignes de quatre cases',
        text: 'Chaque camp dispose de deux lignes de quatre cases : le front et le fond. Une mêlée frappe la rangée qui lui fait face dans sa colonne et les deux diagonales. Une créature À distance garde la colonne stricte. Une créature peut frapper le sorcier adverse si elle est à portée et que le chemin est libre ; un Défenseur accessible impose sa priorité. L’Attaque ciblée peut viser une créature adverse partout sur le plateau. Envol et Infiltration modifient aussi les cibles légales. Choisissez la colonne à la pose en cliquant ou en glissant la carte sur une case libre.',
        nextLabel: 'Passer la main',
        side: 'top',
      },
      {
        id: 'fin-tour',
        kind: 'action',
        target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'ÉTAPE 4 · FIN DU TOUR',
        title: 'Passez la main',
        text: 'Touchez « Fin du tour ». Le sorcier joue ensuite : dans cet entraînement, il n’a rien de jouable et laisse passer son tour pour vous laisser observer. À la fin de votre tour, les cartes au-delà de six en main sont défaussées.',
        on: 'fin-de-tour',
        side: 'top',
      },
      {
        id: 'tour-adverse',
        kind: 'waiting',
        target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'tour-joueur',
        eyebrow: 'LE TOUR DU SORCIER',
        title: 'Observez son tour',
        text: 'Le sorcier passe. Votre tour revient : c’est le moment de regarder ce que le début de tour vous rend.',
        side: 'bottom',
      },
      {
        id: 'pioche',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'RÈGLE · DÉBUT DE TOUR',
        title: 'La pioche de début de tour',
        text: 'Au début de chaque tour, vous piochez une carte — ici, les Sandales de Tislit — et vos créatures se dégagent.',
        nextLabel: 'Déclarer l’attaque',
        side: 'top',
      },
      {
        id: 'attaque',
        kind: 'action',
        target: '.card-row--equipe .rpg-card[data-card-id="tislit-des-aures"]',
        eyebrow: 'ÉTAPE 5 · PHASE D’ATTAQUE',
        title: 'Choisissez une cible',
        // La scène s’installe hors tour, dans la colonne choisie pour Tislit,
        // quelle qu'elle soit : la leçon reste jouable après chaque placement.
        prepare: { stageOpponent: ['chien-de-sable'], immediat: true, colonneDe: 'tislit-des-aures' },
        text: 'Le sorcier a envoyé un Chien de sable dans la colonne de Tislit. Touchez Tislit, puis le Chien pour tirer. Une seule créature attaque à la fois ; chacune peut attaquer une fois par tour.',
        on: 'attaque-confirmee',
        side: 'top',
      },
      {
        id: 'confirmer-attaque',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'ÉTAPE 6 · COMBAT',
        title: 'Choisir une cible',
        text: 'Vous avez choisi Tislit, puis le Chien de sable dans sa colonne. Une créature À distance tire en colonne ; une mêlée peut aussi toucher les deux diagonales de la rangée qui lui fait face. L’Attaque ciblée, elle, peut viser n’importe quelle créature adverse du plateau. Un Défenseur accessible impose sa priorité. Le défenseur ne choisit pas de bloqueur.',
        nextLabel: 'Voir les dégâts',
        side: 'top',
      },
      {
        id: 'combat',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'RÈGLE · POINTS DE VIE',
        title: 'Une attaque sans bloqueur',
        text: 'Sans bloqueur, les dégâts tombent sur la cible : le Chien de sable perd son unique point de vie et quitte le champ. Un tir ne reçoit pas de coup en retour d’une créature de mêlée. Si le chemin est libre et la portée suffisante, une créature peut frapper directement le sorcier, sauf Défenseur prioritaire — le premier camp à zéro perd le duel.',
        nextLabel: 'Équiper une arme',
        side: 'bottom',
      },
      {
        id: 'arme',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="sandales-de-tislit"]',
        eyebrow: 'ÉTAPE 7 · ARME',
        title: 'Une arme se porte',
        text: 'Les armes ne se posent pas sur la table : elles s’attachent à une créature alliée et lui donnent un bonus. Les Sandales de Tislit donnent +0/+1 et Envol. Leur coût de 1 se paie avec une pièce d’or. Touchez la carte encadrée.',
        on: 'arme-choisie',
        cardId: 'sandales-de-tislit',
        side: 'top',
      },
      {
        id: 'arme-cible',
        kind: 'action',
        target: '.card-row--equipe .rpg-card[data-card-id="tislit-des-aures"]',
        eyebrow: 'ÉTAPE 8 · PORTEUR',
        title: 'Choisissez le porteur',
        text: 'Touchez maintenant Tislit : elle portera les Sandales. Une arme reste attachée à sa créature ; si le porteur meurt, l’arme rejoint le cimetière avec lui. Les Sandales augmentent sa défense de 1 et lui donnent Envol.',
        on: 'arme-equipee',
        cardId: 'sandales-de-tislit',
        side: 'top',
      },
      {
        id: 'arme-portee',
        kind: 'info',
        target: '.card-row--equipe .rpg-card[data-card-id="tislit-des-aures"]',
        eyebrow: 'RÈGLE · ÉQUIPEMENT',
        title: 'L’arme suit sa créature',
        text: 'Les bonus de l’arme sont déjà comptés sur la carte du porteur : Tislit est maintenant 1/2. Certaines armes ont aussi des déclencheurs : le Licou pioche quand le porteur meurt, la Takouba récompense chaque blessure infligée. Les effets qui produisent du mana sont sans effet.',
        nextLabel: 'Laisser attaquer le sorcier',
        side: 'top',
      },
      {
        id: 'fin-tour-2',
        kind: 'action',
        target: '[data-tutorial-target="end-turn"]',
        prepare: { stagePlayer: ['chien-du-guet'] },
        eyebrow: 'ÉTAPE 9 · DÉFENSE',
        title: 'Laissez venir l’assaut',
        text: 'Un Chien du guet rejoint votre champ. Terminez votre tour : le sorcier va envoyer une créature et choisir le Chien comme cible.',
        on: 'fin-de-tour',
        side: 'top',
      },
      {
        id: 'blocage-adverse',
        kind: 'waiting',
        target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'combat-adverse',
        forceOpponentAttack: true,
        targetOpponentAttack: 'chien-du-guet',
        prepare: { stageOpponent: ['chien-de-sable'], colonneDe: 'chien-du-guet' },
        eyebrow: 'PHASE DE BLOCAGE',
        title: 'Le sorcier attaque',
        text: 'Un Chien de sable 1/1 attaque votre Chien du guet. Le défenseur peut répondre avec une Magie Rapide avant la résolution.',
        side: 'bottom',
      },
      {
        id: 'blocage',
        kind: 'info',
        target: '.card-row--equipe .rpg-card[data-card-id="chien-du-guet"]',
        eyebrow: 'ÉTAPE 10 · LE BLOCAGE',
        title: 'Une créature est visée',
        text: 'Le sorcier a choisi votre Chien du guet comme cible. Vous ne choisissez pas de bloqueur : les deux créatures échangeront leurs dégâts après la fenêtre de réponse.',
        nextLabel: 'Voir l’attaquant',
        side: 'top',
      },
      {
        id: 'blocage-cible',
        kind: 'info',
        target: '.card-row--ennemi .rpg-card[data-card-id="chien-de-sable"]',
        eyebrow: 'ÉTAPE 11 · ASSIGNATION',
        title: 'Une attaque annoncée',
        text: 'Le Chien de sable attaque votre Chien du guet. Vous pouvez jouer une Magie Rapide légale avant la résolution ; cette leçon vous montre l’échange sans réponse.',
        nextLabel: 'Résoudre l’attaque',
        side: 'bottom',
      },
      {
        id: 'blocage-confirmer',
        kind: 'action',
        target: '[data-tutorial-target="resolve-combat"]',
        eyebrow: 'ÉTAPE 12 · RÉSOLUTION',
        title: 'Résolvez le combat',
        text: 'Touchez « Résoudre l’attaque » : les dégâts partent en même temps. Votre Chien du guet, 2/2, encaisse 1 dégât et survit ; le Chien de sable, 1/1, est détruit. Vous ne perdez aucun point de vie.',
        on: 'combat-adverse-resolu',
        side: 'top',
      },
      {
        id: 'blocage-explique',
        kind: 'info',
        target: '.card-row--equipe .rpg-card[data-card-id="chien-du-guet"]',
        eyebrow: 'RÈGLE · ATTAQUE INDIVIDUELLE',
        title: 'Choisir sa cible',
        text: 'Une créature attaque une fois par tour. Une mêlée frappe la rangée qui lui fait face : sa colonne et les deux diagonales. Une attaque À distance reste en colonne stricte et dépend de sa portée. Si une créature est à portée du sorcier adverse et que le chemin est libre, elle peut le frapper directement, sauf Défenseur prioritaire. Un Défenseur accessible attire les attaques ; Infiltration ignore cette priorité. L’Attaque ciblée peut viser une créature adverse partout sur le plateau, sans limite de colonne ni de distance.',
        nextLabel: 'Terminer le tutoriel',
        side: 'top',
      },
      {
        id: 'termine',
        kind: 'complete',
        target: '[data-tutorial-target="player-field"]',
        eyebrow: 'BASES ACQUISES',
        title: 'À vous de jouer',
        text: 'Vous savez désormais tenir un tour complet : invocation avec de l’or, créature, pioche de début de tour, attaques individuelles, réponse, arme et placement sur deux lignes de quatre cases. Chaque leçon suivante se concentre sur un deck et ses mécaniques.',
        nextLabel: 'Terminer le tutoriel',
        side: 'top',
      },
    ],
  },
  {
    id: 'maree-des-abysses',
    name: 'Les Voies de la Marée',
    eyebrow: 'EAU · CONTRÔLE',
    level: 'Intermédiaire',
    duration: '≈ 7 min',
    icon: '≈',
    deckId: 'maree-des-abysses',
    deckName: 'Gardiennes des citernes',
    element: 'eau',
    reward: 150,
    tagline: 'Soins, capacités de créatures et sorcelleries : apprendre le tempo de l’Eau.',
    description: 'Le deck bleu de contrôle : soignez avec une arrivée, activez une capacité de créature, puis renvoyez une menace et stabilisez vos points de vie avec des sorcelleries.',
    opponentDeckId: 'maree-des-abysses',
    opponentName: 'Sorcière des abysses',
    openingHand: ['porteuse-de-cruches', 'courant-de-retour', 'eau-de-la-source'],
    playerStartingPv: 20,
    stagedPlayer: [{ cardId: 'scalde-des-runes', ready: true }],
    opponentHand: ['le-routier'],
    opponentDraws: [],
    opponentDeckFill: 'le-routier',
    stagedOpponent: [{ cardId: 'vipere-de-verre', ready: false }],
    steps: [
      {
        id: 'bienvenue',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'MARÉE DES ABYSSES · OBJECTIF',
        title: 'Prendre le temps de répondre',
        text: 'Vous commencez cette scène à 20 PV pour voir les soins à l’œuvre. L’Eau gagne du tempo : cette leçon vous fait jouer une créature, activer une capacité, puis lancer deux sorcelleries pour reprendre le contrôle.',
        nextLabel: 'Lire la main',
        side: 'bottom',
      },
      {
        id: 'main',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'ÉTAPE 1 · CRÉATURE, CAPACITÉ, SORCELLERIES',
        title: 'Reconnaître les outils de l’Eau',
        text: 'La Porteuse de cruches est une créature qui soigne à l’arrivée. Le Scalde des runes déjà sur votre terrain porte une capacité activable. Courant de retour et Eau de la source sont des sorcelleries : elles se jouent pendant votre tour, quand la pile est vide.',
        nextLabel: 'Jouer la créature',
        side: 'top',
      },
      {
        id: 'creature',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="porteuse-de-cruches"]',
        eyebrow: 'ÉTAPE 2 · CRÉATURE',
        title: 'Posez la Porteuse',
        text: 'Touchez la Porteuse de cruches. À son arrivée, elle vous rend 3 points de vie : une capacité d’arrivée se résout immédiatement, une seule fois.',
        on: 'creature-jouee',
        cardId: 'porteuse-de-cruches',
        side: 'top',
      },
      {
        id: 'soin',
        kind: 'info',
        target: '[data-tutorial-target="player-health"]',
        eyebrow: 'RÈGLE · EFFET D’ARRIVÉE',
        title: 'Une arrivée peut soigner',
        text: 'La capacité d’arrivée de la Porteuse vous a rendu 3 PV, visibles sur votre plaque. Un effet d’arrivée se déclenche quand la carte entre en jeu — pas quand elle est défaussée ni quand elle meurt.',
        nextLabel: 'Activer une capacité',
        side: 'top',
      },
      {
        id: 'sorcellerie',
        kind: 'action',
        target: '.card-row--equipe .rpg-card[data-card-id="scalde-des-runes"]',
        eyebrow: 'ÉTAPE 3 · CAPACITÉ',
        title: 'Activez le Festin des vaillants',
        text: 'Sur le Scalde déjà en jeu, choisissez « Activer Festin des vaillants » : vos créatures et vous récupérez 2 PV. Le Scalde ne pourra plus attaquer ce tour et cette capacité ne sert qu’une fois par match.',
        on: 'capacite-activee',
        cardId: 'scalde-des-runes',
        side: 'top',
      },
      {
        id: 'sorcellerie-info',
        kind: 'info',
        target: '[data-tutorial-target="player-health"]',
        eyebrow: 'RÈGLE · CAPACITÉ DE CRÉATURE',
        title: 'Le temps de la capacité',
        text: 'Une capacité activée s’utilise pendant votre tour, au lieu d’attaquer. Le Scalde reste en jeu, mais son Festin des vaillants est épuisé pour le reste du match.',
        nextLabel: 'Voir les sorcelleries',
        side: 'top',
      },
      {
        id: 'tempo',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'RÈGLE · SORCELLERIE',
        title: 'Jouer au bon moment',
        text: 'Une sorcellerie se joue pendant votre tour principal, quand aucune réponse n’est attendue. L’Eau s’en sert pour soigner, piocher ou renvoyer une menace au bon moment.',
        nextLabel: 'Jouer une sorcellerie',
        side: 'top',
      },
      {
        id: 'courant-choix',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="courant-de-retour"]',
        eyebrow: 'ÉTAPE 4 · SORCELLERIE',
        title: 'Préparez le Courant de retour',
        text: 'Le Courant de retour est une sorcellerie : jouez-la pendant votre tour. Elle renvoie une créature adverse dans la main de son propriétaire, puis vous fait piocher une carte. Touchez la carte.',
        on: 'magie-choisie',
        cardId: 'courant-de-retour',
        side: 'top',
      },
      {
        id: 'courant-cible',
        kind: 'action',
        target: '.card-row--ennemi .rpg-card[data-card-id="vipere-de-verre"]',
        eyebrow: 'ÉTAPE 5 · CIBLE',
        title: 'Renvoyez la Vipère de verre',
        text: 'Touchez la Vipère de verre encadrée : elle retourne dans la main de son propriétaire. Une créature renvoyée perd ses blessures, ses bonus et ses liens : il faudra la rejouer depuis le début.',
        on: 'magie-lancee',
        cardId: 'courant-de-retour',
        side: 'bottom',
      },
      {
        id: 'courant-info',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'RÈGLE · SORCELLERIE',
        title: 'Le tempo plutôt que la destruction',
        text: 'Le Courant de retour est allé au cimetière après sa résolution et vous avez pioché une carte. Une sorcellerie se joue pendant votre tour principal, quand la pile est vide. L’Eau gagne souvent en renvoyant une menace plutôt qu’en la détruisant.',
        nextLabel: 'Lancer un soin',
        side: 'top',
      },
      {
        id: 'soin-direct',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="eau-de-la-source"]',
        eyebrow: 'ÉTAPE 6 · SOIN',
        title: 'Buvez l’Eau de la source',
        text: 'Eau de la source est une sorcellerie de soin : elle vous rend 4 points de vie. Touchez la carte pour la lancer.',
        on: 'magie-lancee',
        cardId: 'eau-de-la-source',
        side: 'top',
      },
      {
        id: 'soin-direct-info',
        kind: 'info',
        target: '[data-tutorial-target="player-health"]',
        eyebrow: 'RÈGLE · STABILISER',
        title: 'Reprendre l’avantage',
        text: 'Vos points de vie remontent. Le contrôle de l’Eau combine petits soins, capacités activables et sorcelleries pour tenir plus longtemps que l’adversaire.',
        nextLabel: 'Terminer la leçon',
        side: 'top',
      },
      {
        id: 'termine',
        kind: 'complete',
        target: '[data-tutorial-target="player-field"]',
        eyebrow: 'MARÉE MAÎTRISÉE',
        title: 'Le tempo de l’Eau',
        text: 'Vous savez déclencher un effet d’arrivée, activer une capacité de créature et lancer des sorcelleries pour soigner ou renvoyer une menace. Les prochaines leçons explorent les effets de mort et les synergies de tribu.',
        nextLabel: 'Terminer le tutoriel',
        side: 'top',
      },
    ],
  },
  {
    id: 'balance-des-heures',
    name: 'La Balance des Heures',
    eyebrow: 'TÉNÈBRES · EFFETS',
    level: 'Intermédiaire',
    duration: '≈ 8 min',
    icon: '☥',
    deckId: 'balance-des-heures',
    deckName: 'Pesée des tombes',
    element: 'tenebres',
    reward: 150,
    tagline: 'Le Tribut, le Prix et les créatures qui déclenchent leur effet à la mort.',
    description: 'Le deck Ténèbres paie avec la vie et récolte celle de l’adversaire : le Chacal frappe avec Tribut, l’Offrande de lin a un Prix en PV, et le Scarabée du natron laisse un serviteur en mourant. Une leçon sur les effets qui se déclenchent.',
    opponentDeckId: 'serment-du-soleil-rouge',
    opponentName: 'Sorcier du Soleil rouge',
    openingHand: ['chacal-du-seuil', 'pretre-de-la-bouche', 'offrande-de-lin'],
    playerDraws: ['scarabee-du-natron'],
    opponentHand: ['feux-de-kitsune', 'feux-de-kitsune', 'feux-de-kitsune'],
    opponentDraws: [],
    opponentDeckFill: 'ashigaru-des-braises',
    steps: [
      {
        id: 'bienvenue',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'LA BALANCE DES HEURES · OBJECTIF',
        title: 'Le poids d’une vie',
        text: 'Les Ténèbres ne se contentent pas de blesser : elles échangent. Cette leçon montre le Tribut, le Prix payé en points de vie, les effets d’arrivée et ceux qui se déclenchent quand une créature meurt. Les invocations normales ne sont plus limitées par tour.',
        nextLabel: 'Lire la main',
        side: 'bottom',
      },
      {
        id: 'main',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'ÉTAPE 1 · TROIS MÉCANIQUES',
        title: 'Lire les Ténèbres',
        text: 'Le Chacal du seuil a Tribut : quand il touche le sorcier, il lui prend 1 PV et vous en rend 1. Le Prêtre de la bouche vole 1 PV à son arrivée. L’Offrande de lin porte un Prix : 1 PV à payer en plus de son coût en or. Trois façons de faire parler la balance.',
        nextLabel: 'Jouer le Chacal',
        side: 'top',
      },
      {
        id: 'creature-chacal',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="chacal-du-seuil"]',
        eyebrow: 'ÉTAPE 2 · INVOCATION',
        title: 'Le Chacal entre en chasse',
        text: 'Touchez le Chacal du seuil. Son coût imprimé de 1 permet son invocation dès le premier tour. Grâce à Rapidité, il peut attaquer dès son arrivée, sauf au premier tour de la partie.',
        on: 'creature-jouee',
        cardId: 'chacal-du-seuil',
        side: 'top',
      },
      {
        id: 'attaque-chacal',
        kind: 'action',
        target: '.rpg-card[data-card-id="chacal-du-seuil"]',
        eyebrow: 'ÉTAPE 3 · ATTAQUE',
        title: 'Faites frapper le Tribut',
        text: 'Touchez le Chacal, puis la plaque du sorcier adverse pour l’attaquer. Ses blessures déclenchent son Tribut.',
        on: 'attaque-confirmee',
        side: 'top',
      },
      {
        id: 'confirmer-chacal',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'ÉTAPE 4 · COMBAT',
        title: 'La morsure du Chacal',
        text: 'Le Tribut du Chacal se déclenche quand il inflige des blessures au sorcier : en plus des 2 dégâts de combat, le sorcier perd 1 PV et vous en gagnez 1.',
        nextLabel: 'Comprendre le Tribut',
        side: 'top',
      },
      {
        id: 'tribut',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'RÈGLE · TRIBUT',
        title: 'Prendre, puis garder',
        text: 'Le Tribut ne se déclenche que si la créature touche le sorcier adverse — pas une créature, pas un bloqueur. Le sorcier a perdu 3 PV en tout (2 de combat + 1 de Tribut) et vous en avez gagné 1 : votre réserve de vie peut dépasser 25 et son maximum suit le gain.',
        nextLabel: 'Jouer le Prêtre',
        side: 'bottom',
      },
      {
        id: 'fin-tour-pretre', kind: 'action', target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'LA SUITE DE LA LEÇON', title: 'Passez au tour suivant',
        text: 'Pour poursuivre cette démonstration, terminez votre tour. Vous gagnerez de l’or et une carte au début du prochain.',
        on: 'fin-de-tour', side: 'top',
      },
      {
        id: 'attente-tour-pretre', kind: 'waiting', target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'tour-joueur', skipOpponentTurn: true,
        eyebrow: 'LE TOUR ADVERSE', title: 'Le sorcier passe',
        text: 'L’adversaire d’entraînement passe pour laisser la démonstration reprendre.', side: 'bottom',
      },
      {
        id: 'pretre',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="pretre-de-la-bouche"]',
        eyebrow: 'ÉTAPE 5 · EFFET D’ARRIVÉE',
        title: 'Le Prêtre de la bouche',
        text: 'Touchez le Prêtre de la bouche. Son effet ne demande aucune cible : à son arrivée, le sorcier perd 1 PV et vous en gagnez 1. C’est un transfert, pas des dégâts : votre total peut de nouveau dépasser 25.',
        on: 'creature-jouee',
        cardId: 'pretre-de-la-bouche',
        side: 'top',
      },
      {
        id: 'arrivee',
        kind: 'info',
        target: '[data-tutorial-target="player-health"]',
        eyebrow: 'RÈGLE · ARRIVÉE IMMÉDIATE',
        title: 'Un effet qui se déclenche en entrant',
        text: 'L’effet d’arrivée du Prêtre s’est résolu dès sa pose, avant même que vous puissiez jouer autre chose. Si la créature est renvoyée en main puis reposée, c’est une nouvelle entrée : son effet se déclenche à nouveau.',
        nextLabel: 'Payer le Prix',
        side: 'top',
      },
      {
        id: 'prix',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="offrande-de-lin"]',
        eyebrow: 'ÉTAPE 6 · LE PRIX',
        title: 'Payez le Prix de l’Offrande',
        text: 'Touchez l’Offrande de lin. Son coût imprimé est de 2 pièces d’or, mais sa ligne de Prix demande aussi 1 PV. Le prix s’ajoute au coût normal : on paie l’or et la vie. Un Prix se paie même si le sort est contré.',
        on: 'magie-lancee',
        cardId: 'offrande-de-lin',
        side: 'top',
      },
      {
        id: 'prix-info',
        kind: 'info',
        target: '[data-tutorial-target="player-health"]',
        eyebrow: 'RÈGLE · PRIX EN PV',
        title: 'La vie est une ressource',
        text: 'L’Offrande de lin vous a coûté 2 or et 1 PV. En échange, vos créatures gagnent +1/+0 et Tribut 1 jusqu’à la fin du tour. Le Prix n’est pas un dégât : il se paie au lancement, avant l’effet. Les Ténèbres transforment ainsi la vie en pression.',
        nextLabel: 'Jouer le Scarabée',
        side: 'top',
      },
      {
        id: 'fin-tour-momie', kind: 'action', target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'LA SUITE DE LA LEÇON', title: 'Passez au tour suivant',
        text: 'Pour poursuivre cette démonstration, terminez votre tour. Vous gagnerez de l’or et une carte au début du prochain.',
        on: 'fin-de-tour', side: 'top',
      },
      {
        id: 'attente-tour-momie', kind: 'waiting', target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'tour-joueur', skipOpponentTurn: true,
        eyebrow: 'LE TOUR ADVERSE', title: 'Le sorcier passe',
        text: 'L’adversaire d’entraînement passe pour laisser la démonstration reprendre.', side: 'bottom',
      },
      {
        id: 'creature-momie',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="scarabee-du-natron"]',
        eyebrow: 'ÉTAPE 7 · EFFET DE MORT',
        title: 'Le Scarabée du natron',
        text: 'Touchez le Scarabée du natron. Son coût imprimé de 2 demande deux pièces d’or. Son texte parle de mort : ce qu’il laisse derrière lui est sa vraie force.',
        on: 'creature-jouee',
        cardId: 'scarabee-du-natron',
        side: 'top',
      },
      {
        id: 'momie-info',
        kind: 'info',
        target: '.card-row--equipe .rpg-card[data-card-id="scarabee-du-natron"]',
        eyebrow: 'RÈGLE · DÉCLENCHEUR DE MORT',
        title: 'Ce qui meurt revient',
        text: 'Quand le Scarabée du natron meurt, il crée une créature-jeton Shabti 1/1. Un effet de mort se déclenche après une destruction par combat, magie ou capacité, mais pas après un sacrifice. Les jetons sont des créatures réelles, mais ils ne retournent jamais dans un deck.',
        nextLabel: 'Laisser le feu passer',
        side: 'top',
      },
      {
        id: 'fin-tour-tenebres',
        kind: 'action',
        target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'ÉTAPE 8 · PASSER LA MAIN',
        title: 'Laissez le sorcier frapper',
        text: 'Terminez le tour. Le sorcier prépare des Feux de kitsune, qui infligent 4 dégâts à une créature. Vous allez le laisser passer pour voir mourir le Scarabée.',
        on: 'fin-de-tour',
        side: 'top',
      },
      {
        id: 'annonce-tenebres',
        kind: 'action',
        target: '[data-tutorial-target="spell-announcement"]',
        scriptedAnnonce: { cardId: 'feux-de-kitsune', cible: 'creature-joueur', cibleCarteId: 'scarabee-du-natron' },
        eyebrow: 'LE SORCIER ANNONCE',
        title: 'Un sort vise le Scarabée',
        text: 'Les Feux de kitsune sont annoncés sur le Scarabée du natron : ses 4 dégâts dépassent les 2 PV du Scarabée. Touchez « Laisser passer » : le Scarabée est détruit et son effet de mort s’ouvre immédiatement.',
        on: 'annonce-passee',
        side: 'left',
      },
      {
        id: 'shabtis',
        kind: 'info',
        target: '.rpg-creature-slots--joueur',
        eyebrow: 'RÈGLE · CE QUI RESTE',
        title: 'Un Shabti pour un Scarabée',
        text: 'Le Scarabée est mort, mais un Shabti 1/1 occupe maintenant son côté du champ. Les effets de mort peuvent donc renverser un échange : une créature détruite n’est pas toujours une perte sèche. Le deck Ténèbres construit toute sa pression sur ces derniers souffles.',
        nextLabel: 'Terminer la leçon',
        side: 'top',
      },
      {
        id: 'termine',
        kind: 'complete',
        target: '[data-tutorial-target="player-field"]',
        eyebrow: 'BALANCE COMPRISE',
        title: 'La mort a un prix',
        text: 'Tribut, Prix et déclencheurs de mort : les Ténèbres transforment chaque blessure et chaque disparition en avantage. Vous savez maintenant lire une carte jusqu’à son dernier souffle.',
        nextLabel: 'Terminer le tutoriel',
        side: 'top',
      },
    ],
  },
  {
    id: 'serment-du-soleil-rouge',
    name: 'Le Serment du Soleil rouge',
    eyebrow: 'SAMOURAÏS · RÉSONANCE',
    level: 'Avancé',
    duration: '≈ 7 min',
    icon: '⛩',
    deckId: 'serment-du-soleil-rouge',
    deckName: 'Forge des samouraïs',
    element: 'braise',
    reward: 150,
    tagline: 'Résonance samouraï et jetons du Daimyō.',
    description: 'Le deck samouraï récompense les tables homogènes : le Shogun promu renforce tous les Samouraïs, lui compris, le Daimyō lève deux jetons. Une leçon sur les auras et les attaques qui s’additionnent.',
    opponentDeckId: 'cour-des-djinns',
    opponentName: 'Sorcier des djinns',
    openingHand: ['ashigaru-des-braises', 'samourai-du-torii', 'daimyo-du-soleil-rouge'],
    playerDraws: ['ronin-du-soleil-rouge'],
    opponentHand: ['feux-de-kitsune', 'veille-des-braises'],
    opponentDraws: [],
    opponentDeckFill: 'kagutsuchi-flamme-originelle',
    steps: [
      {
        id: 'bienvenue',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'SERMENT DU SOLEIL ROUGE · OBJECTIF',
        title: 'Une table, un camp',
        text: 'Les Samouraïs ne brillent pas seuls : leurs auras se lisent sur le type « Samouraï » et traversent les deux camps. Ensuite, invoquez le Daimyō et attaquez avec un Samouraï pour voir la Résonance. Vous pouvez invoquer plusieurs créatures par tour si vous avez assez d’or et de place.',
        nextLabel: 'Lire la main',
        side: 'bottom',
      },
      {
        id: 'main',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'ÉTAPE 1 · LE TYPE COMPTE',
        title: 'Samouraï, un mot qui relie',
        text: 'Ashigaru, Shogun promu et Daimyō portent tous le type Samouraï. La Résonance samouraï du Shogun donne +1/+1 à toutes les créatures Samouraï, lui compris, de la table, alliées comme adverses. Le Daimyō invoque deux jetons Samouraï. Lisez la ligne de type avant la ligne d’effet.',
        nextLabel: 'Installer la recrue',
        side: 'top',
      },
      {
        id: 'ashigaru',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="ashigaru-des-braises"]',
        eyebrow: 'ÉTAPE 2 · LA RECRUE',
        title: 'Posez l’Ashigaru',
        text: 'Touchez l’Ashigaru des braises. Son coût imprimé de 1 lui permet d’être invoqué dès le tour 1 : c’est un petit Samouraï 1/1, mais sa valeur viendra de ce qui l’entoure.',
        on: 'creature-jouee',
        cardId: 'ashigaru-des-braises',
        side: 'top',
      },
      {
        id: 'fin-tour-torii', kind: 'action', target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'LA SUITE DE LA LEÇON', title: 'Passez au tour suivant',
        text: 'Pour poursuivre cette démonstration, terminez votre tour. Vous gagnerez de l’or et une carte au début du prochain.',
        on: 'fin-de-tour', side: 'top',
      },
      {
        id: 'attente-tour-torii', kind: 'waiting', target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'tour-joueur', skipOpponentTurn: true,
        eyebrow: 'LE TOUR ADVERSE', title: 'Le sorcier passe',
        text: 'L’adversaire d’entraînement passe pour laisser la démonstration reprendre.', side: 'bottom',
      },
      {
        id: 'torii',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="samourai-du-torii"]',
        eyebrow: 'ÉTAPE 3 · LA RÉSONANCE',
        title: 'Le Shogun promu',
        text: 'Touchez le Shogun promu, sans sacrifice. À son arrivée, sa Résonance samouraï donne +1/+1 à chaque Samouraï, lui compris, de la table : l’Ashigaru devient 2/2. Regardez les statistiques changer sur le champ.',
        on: 'creature-jouee',
        cardId: 'samourai-du-torii',
        side: 'top',
      },
      {
        id: 'resonance',
        kind: 'info',
        target: '[data-tutorial-target="player-field"]',
        eyebrow: 'RÈGLE · RÉSONANCE',
        title: 'La force circule',
        text: 'La Résonance ne cible pas : elle s’applique en permanence à toutes les créatures du groupe, dans les deux camps. Deux Shoguns promus se renforcent eux-mêmes et mutuellement. La capacité disparaît dès que la créature source quitte le jeu.',
        nextLabel: 'Appeler le Daimyō',
        side: 'top',
      },
      {
        id: 'fin-tour-daimyo', kind: 'action', target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'LA SUITE DE LA LEÇON', title: 'Passez au tour suivant',
        text: 'Pour poursuivre cette démonstration, terminez votre tour. Vous gagnerez de l’or et une carte au début du prochain.',
        on: 'fin-de-tour', side: 'top',
      },
      {
        id: 'attente-tour-daimyo', kind: 'waiting', target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'tour-joueur', skipOpponentTurn: true,
        eyebrow: 'LE TOUR ADVERSE', title: 'Le sorcier passe',
        text: 'L’adversaire d’entraînement passe pour laisser la démonstration reprendre.', side: 'bottom',
      },
      {
        id: 'daimyo',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="daimyo-du-soleil-rouge"]',
        eyebrow: 'ÉTAPE 4 · LES RENFORTS',
        title: 'Le Daimyō et ses Samouraïs',
        text: 'Touchez le Daimyō du Soleil rouge : son coût imprimé de 5 demande cinq pièces d’or, sans remettre de carte dans le deck. Il crée jusqu’à deux jetons Samouraï 1/1 selon les places disponibles : ici, une seule place reste libre.',
        on: 'creature-jouee',
        cardId: 'daimyo-du-soleil-rouge',
        side: 'top',
      },
      {
        id: 'banniere',
        kind: 'info',
        target: '[data-tutorial-target="player-field"]',
        eyebrow: 'RÈGLE · JETONS',
        title: 'Une vague de samouraïs',
        text: 'Les jetons sont des créatures réelles : ils peuvent être attaqués, attaquer et recevoir la Résonance du Shogun comme les autres Samouraïs.',
        nextLabel: 'Passer au tour suivant',
        side: 'top',
      },
      {
        id: 'fin-tour-soleil',
        kind: 'action',
        target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'ÉTAPE 5 · SE DÉGAGER',
        title: 'Laissez-les se lever',
        text: 'Terminez le tour pour laisser le sorcier jouer, puis préparez votre prochaine attaque.',
        on: 'fin-de-tour',
        side: 'top',
      },
      {
        id: 'tour-adverse-soleil',
        kind: 'waiting',
        target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'tour-joueur',
        eyebrow: 'LE TOUR DU SORCIER',
        title: 'Le calme avant la charge',
        text: 'Le sorcier n’a rien à jouer : il passe. Vous piochez une carte et vos créatures se dégagent ensemble.',
        side: 'bottom',
      },
      {
        id: 'charge',
        kind: 'action',
        target: '.rpg-card[data-card-id="ashigaru-des-braises"]',
        eyebrow: 'ÉTAPE 6 · LA CHARGE',
        title: 'Une lame à la fois',
        text: 'Touchez l’Ashigaru : il attaque seul avec son bonus de Résonance. Choisissez ensuite le sorcier adverse comme cible. Vos autres Samouraïs pourront attaquer séparément.',
        on: 'attaque-confirmee',
        side: 'top',
      },
      {
        id: 'confirmer-charge',
        kind: 'info',
        target: '.rpg-card[data-card-id="ashigaru-des-braises"]',
        eyebrow: 'ÉTAPE 7 · IMPACT',
        title: 'Chaque attaque compte',
        text: 'Les autres Samouraïs gardent leur attaque disponible : choisissez-les un par un, puis désignez une cible légale.',
        nextLabel: 'Voir le bilan',
        side: 'top',
      },
      {
        id: 'impact',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'RÈGLE · PUISSANCE COLLECTIVE',
        title: 'La somme des lames',
        text: 'Les dégâts de chaque attaquant sont calculés avec ses bonus. Un jeton 1/1 devient 2/2 avec la Résonance. Plusieurs Samouraïs peuvent ainsi dépasser la force de n’importe quel colosse isolé.',
        nextLabel: 'Terminer la leçon',
        side: 'bottom',
      },
      {
        id: 'termine',
        kind: 'complete',
        target: '[data-tutorial-target="player-field"]',
        eyebrow: 'SERMENT TENU',
        title: 'Le Soleil rouge se lève',
        text: 'Résonance et jetons : vous savez maintenant construire une table samouraï et transformer chaque attaque en crescendo. Le deck récompense la cohérence du type plus que la force brute.',
        nextLabel: 'Terminer le tutoriel',
        side: 'top',
      },
    ],
  },
  {
    id: 'serment-des-neuf-hivers',
    name: 'Le Serment des Neuf Hivers',
    eyebrow: 'NEIGE · AURA ET FURIE',
    level: 'Avancé',
    duration: '≈ 7 min',
    icon: '❄',
    deckId: 'serment-des-neuf-hivers',
    deckName: 'Drakkars des fjords',
    element: 'neige',
    reward: 150,
    tagline: 'Défense, aura adjacente, appel viking et Furie : tenir la ligne puis riposter.',
    description: 'Le deck Neige apprend la patience du Nord : le Guerrier au bouclier rond protège et renforce les alliés adjacents, la Valkyrie au corbeau appelle un Viking du deck à son arrivée, et la Furie du Berserk transforme une blessure en contre-attaque.',
    opponentDeckId: 'serment-des-neuf-hivers',
    opponentName: 'Sorcier du fjord',
    openingHand: ['guerrier-au-bouclier-rond', 'valkyrie-au-corbeau', 'mur-de-boucliers'],
    opponentHand: ['maitre-du-marteau'],
    opponentDraws: [],
    opponentDeckFill: 'maitre-du-marteau',
    // Un seul assaillant : la leçon montre la Furie du Berserk après un échange.
    stagedOpponent: [
      { cardId: 'viking-des-neiges', ready: false },
    ],
    stagedPlayer: [
      { cardId: 'berserk-des-trois-hivers', ready: false },
    ],
    steps: [
      {
        id: 'bienvenue',
        kind: 'info',
        target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'SERMENT DES NEUF HIVERS · OBJECTIF',
        title: 'Survivre au premier hiver',
        text: 'Le Nord ne gagne pas en frappant le premier : il tient la ligne, appelle ses renforts, puis revient plus fort. Cette leçon montre l’aura du Guerrier au bouclier rond, l’appel viking de la Valkyrie au corbeau et la Furie.',
        nextLabel: 'Lire la main',
        side: 'bottom',
      },
      {
        id: 'main',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'ÉTAPE 1 · TROIS OUTILS',
        title: 'Lire la main du Nord',
        text: 'Le Guerrier au bouclier rond est un Défenseur 2/3 : son aura donne +0/+1 aux créatures alliées adjacentes. La Valkyrie au corbeau est une 2/4 avec Envol et Furie 2 : à son arrivée, une carte de type Viking tirée au hasard de votre deck rejoint votre main. Le Berserk des trois hivers, 2/4 avec Furie 2, attend déjà sur votre ligne.',
        nextLabel: 'Poser le Guerrier',
        side: 'top',
      },
      {
        id: 'guerrier',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="guerrier-au-bouclier-rond"]',
        eyebrow: 'ÉTAPE 2 · LE REMPART',
        title: 'Posez le Guerrier',
        text: 'Touchez le Guerrier au bouclier rond. Ce Défenseur 2/3 protège votre ligne et renforce les alliés placés juste à côté de lui.',
        on: 'creature-jouee',
        cardId: 'guerrier-au-bouclier-rond',
        side: 'top',
      },
      {
        id: 'aura',
        kind: 'info',
        target: '.card-row--equipe .rpg-card[data-card-id="guerrier-au-bouclier-rond"]',
        eyebrow: 'RÈGLE · AURA ADJACENTE',
        title: 'La force des voisins',
        text: 'L’aura du Guerrier donne +0/+1 aux créatures alliées adjacentes tant qu’il reste en jeu. Elle ne le renforce pas lui-même. La position sur la ligne compte autant que la carte.',
        nextLabel: 'Appeler la Valkyrie',
        side: 'top',
      },
      {
        id: 'fin-tour-valkyrie', kind: 'action', target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'LA SUITE DE LA LEÇON', title: 'Passez au tour suivant',
        text: 'Pour poursuivre cette démonstration, terminez votre tour. Vous gagnerez de l’or et une carte au début du prochain.',
        on: 'fin-de-tour', side: 'top',
      },
      {
        id: 'attente-tour-valkyrie', kind: 'waiting', target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'tour-joueur', skipOpponentTurn: true,
        eyebrow: 'LE TOUR ADVERSE', title: 'Le sorcier passe',
        text: 'L’adversaire d’entraînement passe pour laisser la démonstration reprendre.', side: 'bottom',
      },
      {
        id: 'valkyrie',
        kind: 'action',
        target: '.rpg-hand__card[data-card-id="valkyrie-au-corbeau"]',
        eyebrow: 'ÉTAPE 3 · L’APPEL DU CORBEAU',
        title: 'La Valkyrie au corbeau',
        text: 'Touchez la Valkyrie au corbeau. Cette 2/4 avec Envol et Furie 2 amène à son arrivée une carte de type Viking choisie au hasard parmi celles encore dans votre deck.',
        on: 'creature-jouee',
        cardId: 'valkyrie-au-corbeau',
        side: 'top',
      },
      {
        id: 'appel-viking',
        kind: 'info',
        target: '[data-tutorial-target="hand"]',
        eyebrow: 'RÈGLE · PIOCHE VIKING',
        title: 'Le type imprimé décide',
        text: 'Un renfort viking vient d’arriver en main. Le moteur choisit au hasard parmi les cartes dont la ligne de type contient « Viking » et qui restent dans le deck. Si la Valkyrie est placée à côté du Guerrier, son aura lui donne aussi +0/+1 : la position renforce la carte.',
        nextLabel: 'Laisser le Guerrier attaquer',
        side: 'top',
      },
      {
        id: 'fin-tour-neige',
        kind: 'action',
        target: '[data-tutorial-target="end-turn"]',
        eyebrow: 'ÉTAPE 4 · LE CHOC',
        title: 'Attendez l’assaut',
        text: 'Terminez le tour. Le Viking des neiges adverse va attaquer votre Berserk des trois hivers : ses 2 dégâts suffiront à réveiller sa Furie.',
        on: 'fin-de-tour',
        side: 'top',
      },
      {
        id: 'attaque-adverse',
        kind: 'waiting',
        target: '[data-tutorial-target="enemy-field"]',
        waitFor: 'combat-adverse',
        forceOpponentAttack: true,
        targetOpponentAttack: 'berserk-des-trois-hivers',
        eyebrow: 'PHASE DE BLOCAGE',
        title: 'Le Viking charge',
        text: 'Le Viking des neiges adverse attaque votre Berserk. Renforcé par l’aura du Guerrier voisin, le Berserk est à 2/5 ; les 2 dégâts du Viking le laisseront à 3 de défense, sous sa DEF de base de 4, et sa Furie se déclenchera.',
        side: 'bottom',
      },
      {
        id: 'blocage-neige',
        kind: 'info',
        target: '.card-row--equipe .rpg-card[data-card-id="berserk-des-trois-hivers"]',
        eyebrow: 'ÉTAPE 5 · LE BERSERK',
        title: 'Le Berserk est visé',
        text: 'Le sorcier choisit le Berserk comme cible. Les deux créatures échangeront leurs dégâts ; une réponse rapide peut être jouée avant la résolution.',
        nextLabel: 'Voir l’attaquant',
        side: 'top',
      },
      {
        id: 'blocage-neige-cible',
        kind: 'info',
        target: '.card-row--ennemi .rpg-card[data-card-id="viking-des-neiges"]',
        eyebrow: 'ÉTAPE 6 · L’ASSIGNATION',
        title: 'Le Viking attaque',
        text: 'Le Viking des neiges attaque le Berserk. Ses 2 dégâts laisseront le Berserk à 3 de défense, sous sa DEF de base de 4.',
        nextLabel: 'Résoudre l’attaque',
        side: 'bottom',
      },
      {
        id: 'blocage-neige-confirmer',
        kind: 'action',
        target: '[data-tutorial-target="resolve-combat"]',
        eyebrow: 'ÉTAPE 7 · LA FURIE',
        title: 'Résolvez le combat',
        text: 'Touchez « Résoudre l’attaque ». Le Viking inflige 2 dégâts au Berserk, qui tombe à 3 PV. Blessé sous sa DEF de base, il déclenche sa Furie 2 et riposte à 4 : le Viking 2/1 ne survit pas. Vos points de vie restent intacts.',
        on: 'combat-adverse-resolu',
        side: 'top',
      },
      {
        id: 'furie',
        kind: 'info',
        target: '.card-row--equipe .rpg-card[data-card-id="berserk-des-trois-hivers"]',
        eyebrow: 'RÈGLE · FURIE',
        title: 'Sous la DEF de base',
        text: 'Sans renfort, le Berserk est pleinement soigné à 4. À 2, il est blessé, gagne +2/+0 et frappe désormais à 4. Un bonus de défense conserve cette blessure et sa Furie. Un vrai soin complet retire ce bonus ; une nouvelle blessure le rallume.',
        nextLabel: 'Terminer la leçon',
        side: 'top',
      },
      {
        id: 'termine',
        kind: 'complete',
        target: '[data-tutorial-target="player-field"]',
        eyebrow: 'HIVER SURVÉCU',
        title: 'Le Nord se souvient',
        text: 'Aura adjacente, appel viking et Furie : vous savez maintenant tenir une ligne, renforcer un allié voisin, appeler un renfort et transformer une blessure en contre-attaque. Le Serment des Neuf Hivers ne craint pas le premier choc ; il attend le second.',
        nextLabel: 'Terminer le tutoriel',
        side: 'top',
      },
    ],
  },
  {
    id: 'embuscade-de-la-lune-noire',
    name: 'Les alliés de la lune noire',
    eyebrow: 'SABLE · TÉNÈBRES · ARRIVÉE',
    level: 'Avancé',
    duration: '≈ 8 min',
    icon: '☾',
    deckId: 'sentiers-de-cendre',
    deckName: 'Cour du croissant noir',
    deckCards: PAQUET_EMBUSCADE,
    element: 'tenebres',
    reward: 150,
    tagline: 'Invoquez un Vampire et utilisez son effet d’arrivée.',
    description: 'Apprenez à renforcer vos Vampires grâce au Porte-étendard et à lire un effet d’arrivée sur le champ.',

    opponentDeckId: 'veilleurs-du-desert',
    opponentName: 'Garde des dunes',
    openingHand: ['danseuse-des-ombres-de-dune', 'porte-etendard-de-leclipse', 'eclipse-silencieuse'],
    playerDraws: ['archonte-du-sablier-noir'],
    opponentHand: ['rapport-du-greffier'],
    opponentDraws: [],
    opponentDeckFill: 'rapport-du-greffier',
    stagedOpponent: [{ cardId: 'chien-du-guet' }],
    // Deux alliés sont déjà en jeu pour montrer le bonus d'arrivée.
    stagedPlayer: [{ cardId: 'garde-du-voile' }, { cardId: 'garde-du-voile' }],
    steps: [
      {
        id: 'bienvenue', kind: 'info', target: '[data-tutorial-target="opponent-health"]',
        eyebrow: 'EFFET D’ARRIVÉE · OBJECTIF', title: 'Préparer son tour',
        text: 'Une créature jouée depuis votre main coûte son prix en or. Vous pouvez en jouer plusieurs par tour si vous avez assez d’or et de place.',
        nextLabel: 'Lire la main', side: 'bottom',
      },
      {
        id: 'main', kind: 'info', target: '[data-tutorial-target="hand"]',
        eyebrow: 'ÉTAPE 1 · LA MAIN', title: 'Choisir une créature',
        text: 'Le Porte-étendard de l’éclipse renforce vos Vampires à son arrivée. Vos deux Gardes du voile sont déjà prêts à recevoir son soutien.',
        nextLabel: 'Invoquer le Porte-étendard', side: 'top',
      },
      {
        id: 'etendard', kind: 'action', target: '.rpg-hand__card[data-card-id="porte-etendard-de-leclipse"]',
        eyebrow: 'ÉTAPE 2 · INVOCATION', title: 'Jouez le Porte-étendard',
        text: 'Touchez le Porte-étendard et choisissez sa place. Il coûte quatre pièces d’or.',
        on: 'creature-jouee', cardId: 'porte-etendard-de-leclipse', side: 'top',
      },
      {
        id: 'etendard-buff', kind: 'info', target: '.card-row--equipe .rpg-card[data-card-id="porte-etendard-de-leclipse"]',
        eyebrow: 'ÉTAPE 3 · ARRIVÉE', title: 'Les Vampires se serrent les coudes',
        text: 'À son arrivée, le Porte-étendard donne +0/+2 à vos Vampires jusqu’à la fin du tour. Les Gardes du voile et lui-même en profitent.',
        nextLabel: 'Observer le champ', side: 'top',
      },
      {
        id: 'allies', kind: 'info', target: '[data-tutorial-target="player-field"]',
        eyebrow: 'RÈGLE · TRIBU', title: 'Un renfort de Vampire',
        text: 'Le bonus ne concerne que vos créatures de type Vampire. Un effet d’arrivée se déclenche après l’entrée en jeu.',
        nextLabel: 'Lire la suite', side: 'top',
      },
      {
        id: 'reponses', kind: 'info', target: '[data-tutorial-target="hand"]',
        eyebrow: 'RÈGLE · RÉPONSE', title: 'Les Magies Rapides',
        text: 'Contrairement à une créature jouée normalement, une Magie Rapide peut être jouée pendant une fenêtre de réponse.',
        nextLabel: 'Terminer la leçon', side: 'top',
      },
      {
        id: 'termine', kind: 'complete', target: '[data-tutorial-target="player-field"]',
        eyebrow: 'EFFET D’ARRIVÉE MAÎTRISÉ', title: 'Le clan est prêt',
        text: 'Vous avez invoqué une créature et utilisé son effet d’arrivée pour renforcer vos Vampires.',
        nextLabel: 'Terminer le tutoriel', side: 'top',
      },
    ],
  },
]);

/** La leçon demandée, ou la première (les anciens appels sans identifiant). */
export function tutorielParId(id) {
  return RPG_TUTORIELS.find((tutoriel) => tutoriel.id === id) ?? RPG_TUTORIELS[0];
}

/** Le paquet prêté par la leçon. Embuscade choisit explicitement la liste
 * Vampire du catalogue commun ; les autres empruntent leur archétype. La
 * table ne lit que cette liste : le plateau et les couleurs viennent de `deckId`.
 */
export function paquetDeLaLecon(tutorielOuId = RPG_TUTORIELS[0]) {
  const tutoriel = typeof tutorielOuId === 'string' ? tutorielParId(tutorielOuId) : (tutorielOuId ?? RPG_TUTORIELS[0]);
  return tutoriel?.deckCards ?? cartesDuDeck(tutoriel?.deckId);
}

/** Toutes les cartes qu'une leçon manipule (mains, pioches, scènes, étapes). */
export function cartesDeLaLecon(tutoriel) {
  const ids = new Set();
  const ajouter = (id) => { if (typeof id === 'string' && id) ids.add(id); };
  for (const id of tutoriel?.openingHand ?? []) ajouter(id);
  for (const id of tutoriel?.playerDraws ?? []) ajouter(id);
  for (const id of tutoriel?.opponentHand ?? []) ajouter(id);
  for (const id of tutoriel?.opponentDraws ?? []) ajouter(id);
  ajouter(tutoriel?.opponentDeckFill);
  for (const scene of tutoriel?.stagedOpponent ?? []) ajouter(scene.cardId);
  for (const scene of tutoriel?.stagedPlayer ?? []) ajouter(scene.cardId);
  for (const etape of tutoriel?.steps ?? []) {
    ajouter(etape.cardId);
    for (const id of etape.prepare?.stageOpponent ?? []) ajouter(id);
    for (const id of etape.prepare?.stagePlayer ?? []) ajouter(id);
    ajouter(etape.scriptedAnnonce?.cardId);
  }
  return [...ids];
}

/* ── Les alias historiques du tutoriel débutant (Fondations) ─────────────── */

const FONDATIONS_TUTORIEL = RPG_TUTORIELS.find((tutoriel) => tutoriel.id === FONDATIONS) ?? RPG_TUTORIELS[0];
export const RPG_TUTORIAL_PLAYER_DECK = Object.freeze(cartesDuDeck(FONDATIONS_TUTORIEL.deckId));
export const RPG_TUTORIAL_OPPONENT_DECK = Object.freeze(cartesDuDeck(FONDATIONS_TUTORIEL.opponentDeckId));
export const RPG_TUTORIAL_OPENING_HAND = Object.freeze([...FONDATIONS_TUTORIEL.openingHand]);
export const RPG_TUTORIAL_OPPONENT_HAND = Object.freeze([...FONDATIONS_TUTORIEL.opponentHand]);
export const RPG_TUTORIAL_STEPS = Object.freeze(FONDATIONS_TUTORIEL.steps);

/**
 * Prépare la partie d'entraînement d'une leçon : mains connues, pioches
 * placées et créatures déjà en scène. Le duel
 * doit être **déjà créé** (les deux camps ont pioché leur main de départ).
 *
 * Le moteur garde le reste de la partie intact : on ne fait que déplacer des
 * cartes connues et poser la scène décrite par la leçon.
 */
export function preparerDuelTutoriel(duel, tutorielOuId = RPG_TUTORIELS[0]) {
  if (!duel?.joueur || !duel?.sorcier) throw new TypeError('Un duel complet est nécessaire pour préparer le tutoriel.');
  const tutoriel = typeof tutorielOuId === 'string' ? tutorielParId(tutorielOuId) : (tutorielOuId ?? RPG_TUTORIELS[0]);
  // Les leçons spécialisées sont des scènes déjà en cours, pas un tour
  // d'ouverture : elles peuvent enseigner l'attaque immédiate.
  const leconOuverture = tutoriel.id === FONDATIONS || tutoriel.id === 'anatomie-des-cartes';
  if (!leconOuverture) {
    duel.premierTour = false;
    // Les leçons avancées commencent au milieu d'une partie déjà en cours.
    duel.joueur.or = duel.sorcier.or = 12;
    duel.log.push('Leçon avancée : les deux camps disposent d’une réserve d’or de démonstration.');
  }
  // Les leçons spécialisées présentent des scènes déjà commencées.
  const toursInitiaux = { 'maree-des-abysses': 2, 'serment-du-soleil-rouge': 2, 'serment-des-neuf-hivers': 2, 'embuscade-de-la-lune-noire': 3 };
  duel.numeroTour = toursInitiaux[tutoriel.id] ?? 1;
  if (Number.isFinite(tutoriel.playerStartingPv)) duel.joueur.pv = tutoriel.playerStartingPv;

  preparerMain(duel.joueur, tutoriel.openingHand ?? [], {
    reserve: tutoriel.playerDraws ?? [], complement: paquetDeLaLecon(tutoriel),
  });
  if (tutoriel.playerDraws?.length) preparerPioches(duel.joueur, tutoriel.playerDraws);

  preparerMain(duel.sorcier, tutoriel.opponentHand ?? [], { taille: 0 });
  // Compléter la main adverse à cinq avec des cartes inoffensives : les
  // annonces scénarisées restent en place, sans surprise pendant la leçon.
  if (tutoriel.opponentDeckFill) {
    duel.sorcier.deck = Array(30).fill(tutoriel.opponentDeckFill);
    while (duel.sorcier.main.length < RPG_MANA_ESSAI_MAIN_DEPART) {
      duel.sorcier.main.push(duel.sorcier.deck.pop());
    }
  }
  if (tutoriel.opponentDraws?.length) preparerPioches(duel.sorcier, tutoriel.opponentDraws);

  // La main de la leçon est déjà la scène : le mulligan ne doit pas la changer.
  duel.mainDepart = { joueur: duel.joueur.main.length, sorcier: duel.sorcier.main.length };
  duel.mulliganFait = { joueur: true, sorcier: true };

  for (const scene of tutoriel.stagedOpponent ?? []) {
    const entite = poserCreatureSurChamp(duel, 'sorcier', scene.cardId, { ready: Boolean(scene.ready) });
    // Certaines leçons préparent un état explicitement, sans changer la carte.
    if (entite && scene.bouclier) entite.bouclier = scene.bouclier;
  }
  for (const scene of tutoriel.stagedPlayer ?? []) {
    poserCreatureSurChamp(duel, 'joueur', scene.cardId, { ready: Boolean(scene.ready) });
  }

  return duel;
}

/** Compatibilité avec les anciens appels : aucun mana n'est préparé ni choisi. */
export function choisirManaTutoriel() { return false; }
export function appliquerManaInitialTutoriel(duel) { return duel; }

/**
 * Ce qu'une étape installe en arrivant : une ou plusieurs créatures posées sur
 * un champ (le Chien du guet qui rejoint la défense, le Chien de sable que le
 * sorcier envoie). La fonction est idempotente — rejouer l'étape ne crée pas
 * une seconde créature.
 */
export function preparerEtapeTutoriel(duel, etape) {
  if (!duel?.sorcier || !duel?.joueur || !etape?.prepare) return [];
  const creees = [];
  // Une leçon peut montrer une créature **déjà passée** chez l'adversaire :
  // depuis le palier 2, le sorcier ne se frappe plus de loin, il faut être à
  // sa portée. La scène évite deux tours de marche et garde son sujet.
  for (const cardId of etape.prepare.percer ?? []) {
    const entite = duel.joueur.creatures.find((candidate) => candidate.carteId === cardId);
    if (!entite || campPoseDe(entite, 'joueur') === 'sorcier') continue;
    const occupees = new Set(duel.sorcier.creatures
      .filter((autre) => campPoseDe(autre, 'sorcier') === 'sorcier')
      .map((autre) => autre.emplacement));
    const colonne = Number.isInteger(entite.emplacement) ? entite.emplacement % 4 : 0;
    // Fond adverse (cases 4-7), en préférant la même colonne pour que la
    // créature « perce » droit devant.
    const ordre = [4 + colonne, 4, 5, 6, 7];
    const libre = ordre.find((index) => index >= 4 && index <= 7 && !occupees.has(index));
    if (libre === undefined) continue;
    entite.campPose = 'sorcier';
    entite.emplacement = libre;
    entite.avancee = true;
    entite.bouge = true;
    creees.push(entite);
  }
  // Le moteur ne laisse pas un camp invoquer hors de son tour : la scène
  // attend le tour de son camp (l'appel est rejoué quand le tour bascule).
  for (const cardId of etape.prepare.stageOpponent ?? []) {
    // Une scène « immédiate » montre le champ tel qu'il est : la leçon
    // l'installe pendant le tour du joueur (`immediat`), sans attendre.
    if (duel.tour !== 'sorcier' && !etape.prepare.immediat) continue;
    if (duel.sorcier.creatures.some((entite) => entite.carteId === cardId)) continue;
    const repere = duel.joueur.creatures.find((e) => e.carteId === etape.prepare.colonneDe);
    const emplacement = Number.isInteger(repere?.emplacement) ? repere.emplacement % 4 : null;
    const entite = poserCreatureSurChamp(duel, 'sorcier', cardId, { ready: true, emplacement });
    if (entite) creees.push(entite);
  }
  for (const cardId of etape.prepare.stagePlayer ?? []) {
    if (duel.tour !== 'joueur') continue;
    if (duel.joueur.creatures.some((entite) => entite.carteId === cardId)) continue;
    const entite = poserCreatureSurChamp(duel, 'joueur', cardId, { ready: true });
    if (entite) creees.push(entite);
  }
  return creees;
}
