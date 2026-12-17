/**
 * Les Lettres de Marque — le set Piraterie du Sablier (hybride Sable + Eau).
 *
 * Inspiration : l’âge de la course (XVIe–XVIIe) — convois espagnols et
 * portugais, corsaires anglais et barbaresques, et la maison algérienne de la
 * Régence d’Alger. Identité de jeu : l’**Abordage** (prendre sans tuer), la
 * **Cale** (détenir, face visible — on ne rend une prise qu’en faisant quitter
 * la table au capteur) et la **Cargaison** (le convoi assuré). Jamais de
 * dégâts nus (règle de direction §11 du doc 17) : la course prend, elle ne
 * brûle pas — sauf le Brûlot, la seule flamme du set, qui embrase la créature
 * qui le détruit.
 *
 * Le moteur lit quatre nouveaux marqueurs de fiche :
 *   - `abordage: N` — QUAND la créature arrive en jeu, la créature adverse
 *     ciblée de coût N ou moins est prise en sa cale au lieu d’être détruite
 *     (moteur : `rpgJouerCreature` → `prendreEnCale`) ; le seuil imprimé suit
 *     le barème « coût du capteur − 1 » ;
 *   - `cargaison: N` — quand cette créature meurt **ou** est prise en cale,
 *     son propriétaire pioche N cartes ;
 *   - `declenchePrise: 1` — quand une créature est prise en cale, le
 *     contrôleur de celle-ci pioche une carte (le Négociant) ;
 *   - `destruction: { type: 'degats-tueur', amount: N }` — morte en combat, la
 *     créature embrase son tueur : N dégâts à l’une des créatures qui l’ont
 *     détruite et qui a survécu à l’échange. Le Brûlot touche aussi le
 *     sorcier adverse à chaque mort, même sans créature tueuse.
 *
 * Et cinq contrats d’effet étendus : `arriveesAbordage: true` sur un effet
 * (la Lettre de marque en propre) drape `camp.abordageDesArrivees` — jusqu’à
 * la fin du tour, chaque créature que le camp joue accoste avec Abordage au
 * seuil « coût − 1 » —, l’arrivée `prochaine-arrivee-abordage` (le Pilote de
 * la Carreira) drape `camp.prochaineArriveeAbordage` pour la **seule**
 * prochaine créature jouée ce tour, `caleOccupeeSeulement: true` sur un buff
 * (le Grand Débarquement : seules les créatures qui détiennent une prise en
 * cale sont renforcées), et sur une arme `coutPorteur` + `abordageDynamique`
 * (le Grappin : le porteur coûte +1 tant qu’il est attaché, puis active à
 * l’attachement un Abordage au seuil de son coût augmenté − 1) avec
 * `priseEnCale` (la prime de soins du Grappin).
 *
 * Et le marqueur du Chasseur d’Ocracoke :
 *   - `traquePirates: N` — la Traque : quand le Chasseur attaque une créature
 *     avec Abordage, Butin ou une cale occupée, il gagne +N/+0 contre elle
 *     pour ce combat (Attaque ciblée, combat bloqué et duel de créatures —
 *     jamais contre le sorcier) ; sa Prime (`primeChasseur`) paie en sus la
 *     destruction d’une telle proie.
 *
 * Deux marqueurs pour La Barbe Noire (la carte de la malédiction) :
 *   - `malediction: { atk, def }` — Malédiction : tant qu'elle est en jeu,
 *     TOUTES les créatures du camp adverse perdent ce bonus (ici -2/-0).
 *     Contrairement à l'Aura, aucune adjacence : le camp entier est touché, y
 *     compris les créatures qui arrivent après elle. Le moteur tient l'écart
 *     par entité (`appliquerMaledictions`, appelé par `rafraichirAuras`) ;
 *   - `insaisissable: true` — Le dédoublement : la cale adverse ne la prend
 *     jamais (filtre `priseEnCaleLegale`, garde `prendreEnCale`).
 */

export const RPG_LETTRES_DE_MARQUE_SET_ID = 'lettres-de-marque';

const carte = (definition) => ({
  ...definition,
  element: definition.element ?? 'sable',
  set: RPG_LETTRES_DE_MARQUE_SET_ID,
  art: definition.id,
});

/**
 * Une carte « pirate » : une créature du set Piraterie (Lettres de Marque),
 * jouée depuis la main — donc ni les jetons Corsaire (nés d'un effet, pas
 * joués), ni les Sites, magies et armes du même set. Le moteur journalise
 * leurs arrivées pour que l'accueil pirate — cri « Ahoy ! » puis dialogue
 * « Alright », en alternance — salue chaque pirate qui accoste.
 */
export function rpgEstCartePirate(carte) {
  return Boolean(carte)
    && carte.set === RPG_LETTRES_DE_MARQUE_SET_ID
    && (carte.kind ?? 'creature') === 'creature'
    && !carte.jeton;
}

/** Le Corsaire : l’équipage débarqué par La Barbe-Rousse. */
export const RPG_LETTRES_DE_MARQUE_JETONS = [{
  id: 'corsaire',
  name: 'Corsaire',
  pluriel: 'corsaires',
  kind: 'creature',
  jeton: true,
  element: 'sable',
  colors: ['sable', 'eau'],
  set: RPG_LETTRES_DE_MARQUE_SET_ID,
  art: 'corsaire',
  cost: 1,
  atk: 2,
  def: 1,
  rarity: 'commune',
  typeLine: 'Créature-jeton — Corsaire',
  text: '—',
  flavor: 'Il a signé d’une croix ; la mer a contresigné.',
}];

export const RPG_LETTRES_DE_MARQUE_CREATURES = [
  carte({
    id: 'mousse-des-galiotes',
    name: 'Mousse des galiotes',
    cost: 1,
    atk: 1,
    def: 2,
    rarity: 'commune',
    typeLine: 'Créature — Humain · Mousse',
    activation: { nom: 'Solde du mousse', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } },
    evolution: { niveaux: [
      { name: 'Mousse des galiotes', atk: 1, def: 2, art: 'mousse-des-galiotes' },
      { name: 'Matelot des galiotes', atk: 2, def: 3, art: 'mousse-des-galiotes-niveau-2', typeLine: 'Créature — Humain · Marin' },
      { name: 'Capitaine des galiotes', atk: 4, def: 3, art: 'mousse-des-galiotes-niveau-3', typeLine: 'Créature — Humain · Capitaine',
        abordage: 3, activation: { nom: 'Entaille spatio-temporelle', cible: 'emplacement-vide',
          effet: { type: 'teleportation-frappe' } }, effetEvolution: { type: 'abordage-automatique', seuil: 3 } },
    ] },
    text: 'Évolution — Au début de chacun de vos tours, gagne un niveau, jusqu’au niveau 3. N1 : Mousse 1/2. N2 : Matelot 2/3. N3 : Capitaine 4/3, Abordage 3 automatique au passage de niveau, une seule fois, si sa cale est libre. N1/N2 — Solde : gagnez 1 or ; après utilisation, se recharge pendant deux tours de son camp. N3 — Entaille spatio-temporelle : choisissez un emplacement vide légal de votre camp ; s’y téléporte puis inflige son ATQ à la première créature, Structure ou Site légendaire adverse dans sa colonne, même non éveillé, sans riposte de combat. Sans cible dans la colonne, se téléporte seulement. Recharge pendant deux tours de son camp, indépendamment de Solde.',
    flavor: 'Il ne sait pas encore signer. Il sait déjà hisser.',
  }),
  carte({
    id: 'rais-de-la-galiote',
    name: 'Raïs de la galiote',
    element: 'sable',
    colors: ['sable', 'eau'],
    colorCost: { sable: 1, eau: 1 },
    cost: 2,
    atk: 2,
    def: 2,
    rarity: 'commune',
    abordage: 1,
    typeLine: 'Créature — Humain · Raïs',
    text: 'Abordage 1 — quand le Raïs arrive en jeu, la créature adverse ciblée de coût 1 ou moins est prise en sa cale (face visible) : elle ne déclenche rien. La cale s’ouvre quand le Raïs quitte la table : détruit, il rend la détenue EN JEU, avec l’attaque et la défense qu’elle avait à la prise et sans effet d’arrivée ; exilé ou renvoyé en main, il la rend en main. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    flavor: 'Il ne coule jamais ce qu’il peut vendre.',
  }),
  carte({
    id: 'pilote-de-la-carreira',
    name: 'Pilote de la Carreira',
    element: 'eau',
    cost: 2,
    atk: 2,
    def: 1,
    rarity: 'inhabituelle',
    // Le Pilote connaît les routes et les navires : il cherche une carte de
    // type Navire dans le deck et la met en main (moteur : 'recherche-deck').
    arrivee: { type: 'recherche-deck', typeImprime: 'Navire' },
    typeLine: 'Créature — Humain · Pilote',
    text: 'Quand le Pilote arrive : cherchez une carte de type Navire dans votre deck et mettez-la dans votre main.',
    flavor: 'Il a lu le routier une seule fois ; la mer n’a gardé que lui.',
  }),
  carte({
    id: 'le-brulot',
    name: 'Le Brûlot',
    element: 'braise',
    cost: 3,
    atk: 1,
    def: 1,
    rarity: 'commune',
    destruction: { type: 'degats-tueur', amount: 2, degatsSorcier: 2 },
    typeLine: 'Créature — Navire · Brûlot',
    text: 'Quand Le Brûlot meurt : il inflige 2 dégâts à la créature qui l’a détruit et 2 dégâts au sorcier adverse.',
    flavor: 'Une voile, une mèche, une promesse.',
  }),
  carte({
    id: 'tercio-de-cuivre', defenseur: true,
    activation: { nom: 'Solde du tercio', cible: 'creature-adverse', effet: { type: 'combat', cible: 'creature', adversaireSeulement: true, zoneAttaque: true, atteintFond: true, orSiSurvit: 1 } },
    name: 'Tercio de cuivre',
    cost: 3,
    atk: 1,
    def: 4,
    rarity: 'commune',
    croissanceTour: { atk: 1, maximum: 3 },
    typeLine: 'Créature — Humain · Tercio',
    text: 'Défenseur. Au début de chacun de vos tours, le Tercio gagne +1/+0, jusqu’à +3/+0.',
    flavor: 'Personne n’aboie sur un pont de cuivre.',
  }),
  carte({
    id: 'cotre-de-course', rapidite: true,
    name: 'Cotre de course',
    element: 'sable',
    colors: ['sable', 'eau'],
    colorCost: { sable: 1, eau: 1 },
    cost: 3,
    atk: 3,
    def: 1,
    rarity: 'inhabituelle',

    abordage: 2,
    typeLine: 'Créature — Navire · Cotre',
    text: 'Rapidité. Abordage 2 — quand le Cotre arrive en jeu, la créature adverse ciblée de coût 2 ou moins est prise en sa cale : elle ne déclenche rien. Si la carte détenue revient en main, son propriétaire récupère en or la moitié de son coût imprimé, arrondie à l’inférieur.',
    flavor: 'Deux voiles latines, une seule promesse : personne ne le rattrape.',
  }),
  carte({
    id: 'le-renegat', rapidite: true,
    name: 'Le Renégat',
    element: 'sable',
    colors: ['sable', 'eau'],
    colorCost: { sable: 1, eau: 1 },
    cost: 3,
    atk: 3,
    def: 3,
    rarity: 'inhabituelle',

    butin: true,
    typeLine: 'Créature — Humain · Corsaire',
    text: 'Rapidité. Butin — Quand cette créature touche directement l’adversaire, son contrôleur gagne 1 or.',
    flavor: 'Deux pavillons l’ont porté ; aucun ne le réclame.',
  }),
  carte({
    id: 'negociant-des-ranscons',
    name: 'Négociant des prises',
    cost: 2,
    atk: 1,
    def: 1,
    rarity: 'rare',
    declenchePrise: 1,
    activation: { nom: 'Vendre une prise', cible: 'aucune', effet: { type: 'gain-or', amount: 1 } },
    typeLine: 'Créature — Humain · Négociant',
    text: 'Chaque fois qu’une créature est prise en cale, piochez une carte. Activation : gagnez une pièce d’or. Recharge pendant deux tours de son camp après utilisation.',
    flavor: 'Il ne vend pas les captifs. Il vend la signature qui les rend.',
  }),
  carte({
    id: 'galion-de-la-flotte', distance: true,
    name: 'Galion de la flotte',
    element: 'sable',
    colors: ['sable', 'eau'],
    colorCost: { sable: 1, eau: 1 },
    cost: 5,
    atk: 2,
    def: 5,
    rarity: 'rare',
    coupRapide: true,
    abordage: 4,
    cargaison: 1,
    typeLine: 'Créature — Navire · Galion',
    text: 'Attaque ciblée — quand il est sélectionné pour attaquer, il peut frapper une créature adverse de votre choix avant le combat (8 % de chances de rater à distance contre une créature ; il touche à 100 % contre l’adversaire) : il lui inflige ses dégâts d’attaque sans riposte ordinaire (sauf Contre-attaque explicite), et son attaque s’arrête là. Abordage 4 — quand le Galion arrive en jeu, la créature adverse ciblée de coût 4 ou moins est prise en sa cale : elle ne déclenche rien. Cargaison 1 — Quand le Galion meurt ou est pris en cale, piochez une carte. Si la carte détenue revient en main, son propriétaire récupère en or la moitié de son coût imprimé, arrondie à l’inférieur.',
    flavor: 'L’argent voyage en convoi ; le roi voyage en prière.',
  }),
  // L’identifiant historique demeure (collections et decks sauvegardés) :
  // la carte jadis nommée « La Vengeance de la reine Anne » est devenue le
  // vaisseau fantôme bleu translucent de la légende.
  carte({
    id: 'la-vengeance-de-la-reine-anne', distance: true,
    name: 'La légende du Hollandais volant',
    element: 'sable',
    colors: ['sable', 'eau'],
    colorCost: { sable: 1, eau: 1 },
    cost: 4,
    atk: 2,
    def: 4,
    rarity: 'rare',
    coupRapide: true,
    abordage: 3,
    caleComble: { atk: 2, butin: true },
    typeLine: 'Créature légendaire — Navire · Vaisseau fantôme',
    text: 'Attaque ciblée — quand il est sélectionné pour attaquer, il peut frapper une créature adverse de votre choix avant le combat (8 % de chances de rater à distance contre une créature ; il touche à 100 % contre l’adversaire) : il lui inflige ses dégâts d’attaque sans riposte ordinaire (sauf Contre-attaque explicite), et son attaque s’arrête là. Abordage 3 — quand le Hollandais arrive en jeu, la créature adverse ciblée de coût 3 ou moins est prise en sa cale. Tant que sa cale est occupée, le Hollandais gagne +2/+0 et Butin. Si la carte détenue revient en main, son propriétaire récupère en or la moitié de son coût imprimé, arrondie à l’inférieur.',
    flavor: 'Il ne cherche plus un port : il embarque ceux que la mer a oublié de rendre.',
  }),
  carte({
    id: 'le-chasseur-d-ocracoke', rapidite: true, distance: true,
    activation: { nom: 'Lettre de marque', cible: 'aucune', sortAssocie: 'lettre-de-marque', effet: { type: 'prochaine-arrivee-abordage', pioche: 1 } },
    name: 'Le Chasseur d’Ocracoke',
    element: 'sable',
    colors: ['sable', 'eau'],
    colorCost: { sable: 1, eau: 1 },
    cost: 6,
    atk: 3,
    def: 6,
    rarity: 'mythique',

    coupRapide: true,
    traquePirates: 3,
    primeChasseur: true,
    typeLine: 'Créature légendaire — Humain · Chasseur de pirates',
    text: 'Rapidité. Attaque ciblée — quand il frappe une créature avant le combat, il a 8 % de chances de rater à distance contre une créature ; il touche à 100 % contre l’adversaire. Traque — quand le Chasseur attaque une créature avec Abordage, Butin ou une cale occupée, il gagne +3/+0 contre elle pour ce combat. Prime — quand le Chasseur détruit une créature avec Abordage, Butin ou une cale occupée, piochez une carte.',
    flavor: 'Dans les brumes d’Ocracoke, il reconnaît un pirate au silence qui précède son tir.',
  }),
  carte({
    id: 'source-de-bimini',
    name: 'La Source de Bimini',
    kind: 'site',
    element: 'eau',
    colors: ['eau', 'sable'],
    colorCost: { eau: 1, sable: 1 },
    cost: 3,
    atk: 0,
    def: 1,
    rarity: 'mythique',
    site: {
      compteurs: 3,
      pv: 8,
      effets: [{ type: 'buff', def: 1 }],
      recompense: 'bimini',
      arts: {
        3: 'source-de-bimini',
        2: 'source-de-bimini-2',
        1: 'source-de-bimini-1',
        0: 'source-de-bimini-0',
      },
    },
    typeLine: 'Site légendaire — Grotte · Trésor',
    text: 'Quand le dernier est retiré, choisissez une créature alliée : soignez-la complètement ; elle gagne définitivement +3/+3 et Tenacité, ainsi qu’un bouclier à usage unique. La Source s’éveille avec 8 PV : vos créatures gagnent +0/+1 tant qu’elle reste en jeu. Protégée jusqu’à son éveil puis ciblable et destructible, elle ne peut ni attaquer ni riposter, peut être sacrifiée pendant votre tour, occupe un emplacement et arrive avec 3 compteurs d’Heures ; au début de chacun de vos tours, retirez-en un et avancez dans la grotte. En Conquête, son effet continu agit dans sa voie.',
    flavor: 'Trois seuils sous la pierre, puis une eau que même le temps n’a jamais troublée.',
  }),
  carte({
    id: 'le-tresor-de-lima',
    name: 'Le Trésor de Lima',
    kind: 'site',
    element: 'sable',
    colors: ['sable', 'eau'],
    colorCost: { sable: 1, eau: 1 },
    cost: 2,
    atk: 0,
    def: 1,
    rarity: 'rare',
    site: {
      compteurs: 2,
      pv: 7,
      effets: [{ type: 'buff', atk: 1 }],
      recompense: 'pioche',
      pioche: 2,
      arts: {
        2: 'le-tresor-de-lima',
        1: 'le-tresor-de-lima-1',
        0: 'le-tresor-de-lima-0',
      },
    },
    typeLine: 'Site légendaire — Trésor enfoui',
    text: 'Quand le dernier est retiré, piochez deux cartes. Le Trésor s’éveille avec 7 PV : vos créatures gagnent +1/+0 tant qu’il reste en jeu. Protégé jusqu’à son éveil puis ciblable et destructible, il ne peut ni attaquer ni riposter, peut être sacrifié pendant votre tour, occupe un emplacement et arrive avec 2 compteurs d’Heures ; au début de chacun de vos tours, retirez-en un et révélez une nouvelle étape de la fouille. En Conquête, son effet continu agit dans sa voie.',
    flavor: 'On trouva d’abord les chaînes, puis la pierre creuse. L’or attendait plus bas.',
  }),
  carte({
    id: 'la-barbe-rousse',
    activation: { nom: 'Le Grand Débarquement', cible: 'aucune', sortAssocie: 'le-grand-debarquement', effet: { type: 'buff', atk: 2, def: 2, overkill: true, caleOccupeeSeulement: true, cible: 'toutes-alliees', tours: 1 } },
    name: 'La Barbe-Rousse, amiral des deux mers',
    element: 'sable',
    colors: ['sable', 'eau'],
    colorCost: { sable: 1, eau: 1 },
    cost: 6,
    atk: 4,
    def: 5,
    rarity: 'mythique',
    abordage: 5,
    contreAttaque: true,
    coupCritique: { chance: 0.08, fois: 2 },
    arrivee: { type: 'jetons', jeton: 'corsaire', nombre: 1 },
    typeLine: 'Créature légendaire — Amiral des deux mers',
    text: 'Abordage 5 — quand La Barbe-Rousse arrive en jeu, la créature adverse ciblée de coût 5 ou moins est prise en sa cale : elle ne déclenche rien. Quand La Barbe-Rousse arrive : créez un jeton Corsaire 2/1. Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite. Coup critique — En combat, 8 % de chances de doubler les dégâts de son attaque ou de son blocage ; contre une créature déjà blessée, il est garanti. Si la carte détenue revient en main, son propriétaire récupère en or la moitié de son coût imprimé, arrondie à l’inférieur.',
    flavor: 'Alger lui doit ses remparts ; les deux mers lui doivent le reste.',
  }),
  // La Barbe Noire est une carte 100 % Ténèbres : née dans le set Piraterie
  // (son Abordage, sa cale), elle se paie en mana de Ténèbres et se joue dans
  // les decks dont l’identité inclut les Ténèbres — plus dans les paquets
  // Sable + Eau des Lettres de Marque (voir le portillon de `rpgDeckComposer`).
  carte({
    id: 'la-barbe-noire',
    name: 'La Barbe Noire, la malédiction',
    element: 'tenebres',
    colors: ['tenebres'],
    colorCost: { tenebres: 1 },
    cost: 5,
    atk: 4,
    def: 5,
    rarity: 'mythique',
    defenseur: true,
    abordage: 4,
    bouclierInitial: true,
    // Malédiction : tant qu'elle est en jeu, TOUTES les créatures adverses
    // perdent 2 ATQ (et 0 DEF). Effet de présence, sans adjacence — voir
    // `appliquerMaledictions` dans `rpgDuel.js`.
    malediction: { atk: 2, def: 0 },
    typeLine: 'Créature légendaire — Pirate · Terreur',
    contreAttaque: true,
    text: 'Défenseur. Abordage 4 — quand La Barbe Noire arrive en jeu, la créature adverse ciblée de coût 4 ou moins est prise en sa cale : elle ne déclenche rien. Malédiction — tant que La Barbe Noire est en jeu, toutes les créatures adverses gagnent -2/-0. Bouclier — Le premier effet de créature adverse qui l’atteint est bloqué, puis son bouclier tombe. Contre-attaque — Elle riposte aux attaques à distance, à l’Attaque ciblée et aux effets de créature adverses sur leur source ; si la source de l’effet a quitté le jeu, elle frappe le sorcier adverse. Elle riposte même si elle esquive ou est détruite. Si la carte détenue revient en main, son propriétaire récupère en or la moitié de son coût imprimé, arrondie à l’inférieur.',
    flavor: 'Thatch comptait les rançons au sou près ; la chose qui brûlait dans sa barbe n’a jamais rien compté.',
  }),
];

export const RPG_LETTRES_DE_MARQUE_MAGIES = [
  carte({
    id: 'lettre-de-marque', cost: 3,
    name: 'Lettre de marque',
    element: 'sable',
    colors: ['sable', 'eau'],

    kind: 'magie',

    rarity: 'commune',
    typeLine: 'Sorcellerie — Chancellerie · Sable + Eau',
    cibles: ['soi'],
    // Le sceau n'arme que la SEULE prochaine créature jouée (le même drapeau
    // que le Pilote), puis le greffier pioche une carte.
    effet: { type: 'prochaine-arrivee-abordage', pioche: 1 },
    // Le Lien du Chasseur : sa lettre ouvre un coût de plus. La prochaine
    // créature accoste avec un seuil au **coût plein** (au lieu de coût − 1),
    // donc elle prend des proies qu'aucune autre lettre ne couvre.
    lien: { ancre: 'le-chasseur-d-ocracoke', effet: { seuilPlein: true } },
    text: 'La prochaine créature que vous jouez ce tour a Abordage — au seuil de son coût moins un. Piochez une carte. Avec Le Chasseur d’Ocracoke en jeu : au seuil de son coût plein, au lieu du coût moins un.',
    flavor: 'Le sceau de la Chambre change un pillard en officier — le temps d’un assaut.',
  }),
  carte({
    id: 'haut-fond',
    name: 'Haut-fond',
    element: 'eau',
    kind: 'magie',

    rarity: 'commune',
    instant: true,
    typeLine: 'Magie Rapide — Eau',
    cibles: ['creature'],
    effet: { type: 'debuff', atk: -1, def: -2, tours: 1 },
    // Le Lien du Kraken : la marée monte d'un cran — -2/-3 au lieu de -1/-2,
    // jusqu'à la fin du tour comme l'imprimé.
    lien: { ancre: 'kraken', effet: { atk: -2, def: -3 } },
    text: 'La créature adverse ciblée gagne -1/-2 jusqu’à la fin du tour. Avec Le Kraken en jeu : -2/-3 au lieu de -1/-2.',
    flavor: 'Le pilote connaît le sable sous la vague ; la vague, elle, ne prévient pas.',
  }),
  carte({
    id: 'le-routier', cost: 2,
    name: 'Le Routier',
    element: 'eau',
    kind: 'magie',

    rarity: 'inhabituelle',
    typeLine: 'Sorcellerie — Carte marine · Eau',
    cibles: ['soi'],
    effet: { type: 'pioche-defausse', pioche: 2, defausse: 1 },
    // Le Lien du Serpent : la carte marine porte un cran plus loin — trois
    // cartes piochées, une défaussée. Ce qu'on jette ne change pas.
    lien: { ancre: 'bakunawa', effet: { pioche: 3 } },
    text: 'Piochez deux cartes, puis défaussez une carte. Avec Bakunawa en jeu : 3 cartes piochées au lieu de 2.',
    flavor: 'Les routes de la mer se copient à la main, jamais à l’imprimé.',
  }),
  carte({
    id: 'le-grand-debarquement', cost: 4,
    name: 'Le Grand Débarquement',
    element: 'sable',
    colors: ['sable', 'eau'],

    kind: 'magie',

    rarity: 'rare',
    typeLine: 'Sorcellerie — Assaut · Sable + Eau',
    cibles: ['soi'],
    effet: { type: 'buff', atk: 2, def: 2, overkill: true, caleOccupeeSeulement: true, cible: 'toutes-alliees', tours: 1 },
    // Le Lien de la Barbe-Rousse : les cales pleines débordent. L'assaut
    // mord un cran plus fort (+3/+2) — la défense ne bouge pas, un assaut
    // ne tient pas, il frappe.
    lien: { ancre: 'la-barbe-rousse', effet: { atk: 3, def: 2 } },
    text: 'Jusqu’à la fin du tour, chacune de vos créatures qui détient une créature en sa cale gagne +2/+2 et Overkill. Avec La Barbe-Rousse, amiral des deux mers, en jeu : +3/+2 au lieu de +2/+2.',
    flavor: 'Ce jour-là, tout le quai monta à l’assaut — jusqu’aux lapins de la cale.',
  }),
];

export const RPG_LETTRES_DE_MARQUE_ARMES = [
  carte({
    id: 'grappin-d-abordage',
    name: 'Grappin d’abordage',
    kind: 'arme', cost: 3,

    rarity: 'rare',
    typeLine: 'Arme — Grappin',
    bonus: { atk: 1, def: 1 },
    coutPorteur: 1,
    abordageDynamique: true,
    text: 'Arme — Le porteur gagne +1/+1 et compte pour 1 coût de plus. À l’attachement, abordez une créature adverse de coût inférieur ou égal à son coût imprimé. Si la carte détenue revient en main, son propriétaire récupère en or la moitié de son coût imprimé, arrondie à l’inférieur.',
    flavor: 'Trois dents de fer, et la mer devient un couloir.',
  }),
];
