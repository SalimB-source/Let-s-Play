import { rpgFormeEvolution } from './rpgEvolution.js';
/**
 * L'illustration des cartes du Sablier — un seul endroit pour les URL.
 * -------------------------------------------------------------------
 * `cardArt(id)` donne le chemin de la peinture d'une carte, `cardArtFurie(id)`
 * celui de sa face « furie ». Le module vit à part parce que le coffret de
 * deck (`RpgDeckBox.jsx`) et le salon du duel en ligne peignent les mêmes
 * images que le menu : une seule révision de cache, décidée ici.
 */

import { cardArtId, cardById } from './rpgCards.js';
import { RPG_TOUR_OUBLIEE_SET_ID } from './rpgTourOubliee.js';
import { RPG_MONDE_SAUVAGE_SET_IDS } from './rpgToursMondeSauvage.js';
import { alternativeDeCarte, illustrationAlternativeUrl } from './rpgCardArtAlternatives.js';

const CARD_ART_BASE_URL = import.meta.env?.BASE_URL ?? '/';

// Faces d'évolution livrées en WebP haute définition.
// Ces clés correspondent aux fichiers placés dans public/cards/.
const CARD_ART_WEBP = new Set([
  'aksil-le-rempart-des-ergs',
  'aksil-le-rempart-des-ergs-niveau-2',
  'aksil-le-rempart-des-ergs-niveau-3',
  'feriel',
  'feriel-niveau-2',
  'feriel-niveau-3',
  'haldor-elu-des-tempetes',
  'haldor-elu-des-tempetes-furie',
  'haldor-elu-des-tempetes-niveau-2',
  'haldor-elu-des-tempetes-niveau-2-furie',
  'haldor-elu-des-tempetes-niveau-3',
  'haldor-elu-des-tempetes-niveau-3-furie',
  'le-ninja-de-la-vengeance',
  'le-ninja-de-la-vengeance-niveau-2',
  'le-ninja-de-la-vengeance-niveau-3',
  'mousse-des-galiotes',
  'mousse-des-galiotes-niveau-2',
  'mousse-des-galiotes-niveau-3',
  'ounes-le-berger-des-ames',
  'ounes-le-berger-des-ames-niveau-2',
  'ounes-le-berger-des-ames-niveau-3',
  'rempart-des-sables-eternels',
  'rempart-des-sables-eternels-niveau-1',
  'rempart-des-sables-eternels-niveau-2',
  'salem',
  'salem-niveau-1',
  'salem-niveau-2',
  'sentinelle-des-sables',
  'sentinelle-des-sables-niveau-2',
  'sentinelle-des-sables-niveau-3',
  'tarek',
  'tarek-niveau-1',
  'tarek-niveau-2',
]);
const CARD_ART_WEBP_VERSION = 'evolutions-4k-2026-12';

/**
 * La géométrie **livrée** des peintures : 768 × 960, le 4:5 exact du cadre
 * affiché.
 *
 * Les faces ont longtemps été livrées en 1024 × 1280 (et en cinq autres
 * formats voisins : 928 × 1152, 1122 × 1402, 1264 × 1568, 1023 × 1280,
 * 848 × 1264). Or aucune ne s'affiche plus large que ~270 px sur la table, et
 * 232 px dans le catalogue : on transportait jusqu'à quatre fois les pixels
 * utiles, 103 Mo de JPEG dans `public/cards/`. Ramenées à 768 × 960, qualité
 * 72, progressives, elles pèsent 39 Mo — et ne se distinguent pas de la
 * version d'origine à la taille d'affichage.
 *
 * Ces deux nombres sont la **référence** : `scripts/aleger-art-cartes.sh`
 * produit exactement ce format, les tests le vérifient sur les fichiers
 * livrés. Une peinture neuve se livre en 1024 × 1280 puis passe par
 * `npm run art:aleger` ; le script ne retouche jamais un fichier déjà à
 * 768 px de large, il est donc sûr de le relancer.
 */
export const CARD_ART_LARGEUR = 768;
export const CARD_ART_HAUTEUR = 960;
/** Les peintures des Marées sont explicitement demandées en 3:4, sans
 * modifier les formats historiques des autres extensions. */
export const CARD_ART_MAREES_HAUTEUR = 1024;
export const CARD_ART_MAREES_REVISION = 'marees-mutantes-3-4-v2';

/**
 * Le set Neige a été peint en plusieurs passes, et sa **passe Souls** (octobre
 * 2026) repeint vingt de ses vingt-neuf cartes en huile sombre. Chaque carte
 * repeinte porte donc sa révision `neige-souls-cendres-v1` dans
 * `CARD_ART_CACHE_VERSIONS`, en clair : pas de version de set à maintenir, et
 * aucune peinture non repeinte ne change d'URL.
 */
const SET_NEIGE_SOULS_VERSION = 'neige-souls-cendres-v1';

/**
 * `sans-teinte-v1` — les peintures dont la **teinte de set** a été retirée.
 *
 * Deux sets portaient un virage de couleur appliqué à la peinture (pas en CSS) :
 * le bleu de nuit de l'Eau et le violet des Ténèbres. Le virage est annulé : ces
 * cartes sont revenues à leur peinture d'avant teinte. La marque ne décrit donc
 * plus une couleur de set, elle dit « cette peinture est neutre », et elle sert
 * surtout à casser le cache des navigateurs qui ont l'ancienne version.
 *
 * Le doré du Sable, lui, est retiré par mesure carte par carte
 * (`scripts/retirer-filtre-dore-sable.sh`, marque `sable-souls-desore-v3`).
 * Le filet de 3 px reste, lui, la seule marque d'élément — il ne dépend plus de
 * la peinture.
 */
const SANS_TEINTE = 'sans-teinte-v1';

// Refonte portée : seuls les équipements effectivement repeints changent de cache.
const CARD_ART_CACHE_VERSIONS = {
  'professeure-du-temps': 'professeure-sorciere-v1',
  'dragon-des-profondeurs': 'abysses-dragon-v1',
  'sentinelle-des-sables-niveau-2': 'sentinelle-evolution-v1',
  'sentinelle-des-sables-niveau-3': 'sentinelle-refonte-face-v13',
  'ounes-le-berger-des-ames-niveau-2': 'divinite-loup-blanc-v2',
  'ounes-le-berger-des-ames-niveau-3': 'divinite-loup-blanc-v2',
  'aksil-le-rempart-des-ergs': 'histoire-du-rempart-v2',
  'aksil-le-rempart-des-ergs-niveau-2': 'histoire-du-rempart-v2',
  'aksil-le-rempart-des-ergs-niveau-3': 'histoire-du-rempart-v2',
  // Haldor : corruption nordique progressive, y compris les trois Furies.
  'haldor-elu-des-tempetes': 'corruption-nordique-v2',
  'haldor-elu-des-tempetes-furie': 'corruption-nordique-v2',
  'haldor-elu-des-tempetes-niveau-2': 'corruption-nordique-v2',
  'haldor-elu-des-tempetes-niveau-2-furie': 'corruption-nordique-v2',
  'haldor-elu-des-tempetes-niveau-3': 'corruption-nordique-v2',
  'haldor-elu-des-tempetes-niveau-3-furie': 'corruption-nordique-v2',
  'archonte-du-sablier-noir': 'orbe-chaos-v2',
  // Portraits des porteurs devenus créatures jouables.
  'chevalier-reptile-du-sel': 'reptile-epee-bouclier-sel-v2',
  'lion-des-salines': 'salines-cristal-v3',
  'scarabee-cuirasse-de-sel': 'salines-cristal-v3',
  'faucon-cuirasse-de-sel': 'salines-cristal-v3',
  'girafe-cuirasse-de-sel': 'girafe-lance-frontale-v1',
  'chevalier-chat-cuirasse-de-sel': 'chat-cuirasse-sel-cristal-v3',
  'chevalier-serpent-des-salines': 'chevalier-serpent-baton-azur-v1',
  'hibou-archer-des-ramures': 'hibou-archer-sel-v2',
  'chevalier-dragon-des-salines': 'chevalier-dragon-ailes-sang-v2',
  'chevalier-chien-des-salines': 'chevalier-chien-meute-zombie-v1',
  'vieille-tortue-des-salines': 'vieille-tortue-sagesse-sel-v1',
  'chien-zombie-des-salines': 'chien-zombie-poison-v1',
  'ours-du-tonnerre': 'porteurs-creatures-v1',
  'orc-des-cendres': 'orc-hache-combat-v3',
  'chacal-de-la-garde-d-amayas': 'porteurs-creatures-v1',
  'minotaure-du-tonnerre': 'porteurs-creatures-v1',
  'gardien-du-croissant-givre': 'porteurs-creatures-v1',
  'loup-briseur-de-banquise': 'porteurs-creatures-v1',
  'veilleur-des-citernes': 'porteurs-creatures-v1',
  'lionne-des-pistes-royales': 'lionne-course-v2',
  'guetteur-corbeau': 'porteurs-creatures-v1',

  'lunette-du-guetteur': 'equipements-ombres-v1',

  'cape-de-soin': 'equipements-ombres-v1',

  'cape-de-feu': 'equipements-ombres-v1',
  'armure-de-defi': 'equipements-ombres-v1',
  'hache-du-faucheur': 'equipements-ombres-v1',
  'armure-d-epines': 'equipements-ombres-v1',
  'casque-d-epines': 'equipements-ombres-v1',

  'polypheme-l-aveugle': 'cyclope-oeil-unique-v2',
  'marteau-du-tonnerre': 'equipements-ombres-v1',
  'arc-de-givre': 'equipements-ombres-v1',
  'arbalete-de-precision': 'equipements-ombres-corbeau-v3',
  'carquois-de-braise': 'equipements-ombres-v1',
  'arc-long-des-dunes': 'equipements-ombres-v1',
  'chevalier-sacre-des-braises': 'chevalier-blond-balafre-v5',
  'gardienne-des-sables-ensevelis': 'sables-ensevelis-ames-grises-v1',
  'valkyrie-de-la-derniere-aurore': 'ascension-pegase-dore-v3',
  'amiral-des-abysses': 'ascension-souls-v2',
  'serpent-des-deux-rivages': 'ascension-souls-v2',
  'samourai-du-dragon-rouge': 'ascension-dragon-humanoide-v2',
  'jarl-du-dernier-rempart': 'ascension-jarl-casque-loup-v2',
  'jarl-du-dernier-rempart-furie': 'ascension-jarl-furie-v1',
  'scorpion-de-l-eclipse': 'ascension-duo-v1',
  'colosse-du-verre-ardent': 'ascension-colosse-necrodjinn-v2',
  'convoi-des-dunes': 'ascension-soutiens-v1',
  'retour-des-ensevelis': 'ascension-soutiens-v1',
  'confluence-des-etincelles': 'ascension-soutiens-v1',
  'eveil-des-dunes': 'ascension-soutiens-v1',
  'vampire-des-braises': 'vampire-braise-souffle-v2',
  'novice-des-cendres': 'vampires-braise-novices-v1',
  'chasseuse-de-braise': 'vampires-braise-novices-v1',
  'messagere-des-cendres': 'messagere-vampire-v1',
  'garde-du-voile': 'garde-vampire-v1',
  'rodeuse-des-tombes': 'rodeuse-vampire-v1',
  'sentinelle-du-brasier': 'sentinelle-vampire-v1',
  'porteur-de-la-plume': 'tenebres-renforts-v1',
  'scarabee-du-natron': 'tenebres-renforts-v1',
  'veuve-des-urnes': 'tenebres-renforts-v1',
  'gardien-des-sept-sceaux': 'tenebres-renforts-v1',
  'lecteur-du-dernier-nom': 'tenebres-renforts-v1',
  'sanguinaire-des-dunes': 'sanguinaire-aura-feu-v1',
  'guetteuse-des-marees': 'guetteuse-v1',
  'memoire-de-l-armurerie': 'armurerie-epique-v2',
  'rempart-des-sables-eternels': 'rempart-sables-v1',
  'rempart-des-sables-eternels-niveau-1': 'rempart-entrainement-v1',
  'rempart-des-sables-eternels-niveau-2': 'rempart-protecteur-robuste-v2',
  'effacement-des-faibles': 'sort-tenebres-v1',
  'le-jugement-des-colosses': 'sort-tenebres-v1',
  'general-du-croissant-noir': 'general-cavalier-v3',
  'gardienne-du-croissant': 'gardien-croissant-lumiere-v1',
  'fleau-de-la-lune-noire': 'fleau-souls-v2',
  'danseuse-des-ombres-de-dune': 'lune-danseuse-v7',
  'souverain-de-la-lune-noire': 'lune-heros-v4',
  'voile-de-la-lune-noire': 'lune-magie-v4',
  'ressac-de-la-lune-noire': 'lune-magie-v4',
  'sabre-du-croissant-noir': 'equipements-ombres-v1',
  'lance-de-la-lune-givree': 'equipements-ombres-v1',
  // Lettres de Marque : les Sites changent de peinture à chaque Heure.
  // Devenue « La légende du Hollandais volant » : vaisseau fantôme
  // photoréaliste, repeint sous son ancien nom de fichier.
  'la-vengeance-de-la-reine-anne': 'sable-souls-desore-v3',
  // La Barbe-Rousse repeint : jeune amiral en plein abordage, vue cinéma.
  'la-barbe-rousse': 'sable-souls-desore-v3',
  'le-chasseur-d-ocracoke': 'sable-souls-desore-v3',
  'source-de-bimini': 'pirates-v1',
  'source-de-bimini-2': 'pirates-v1',
  'source-de-bimini-1': 'pirates-v1',
  'source-de-bimini-0': 'pirates-v1',
  'le-tresor-de-lima': 'sable-souls-desore-v3',
  'le-tresor-de-lima-1': 'pirates-v2',
  'le-tresor-de-lima-0': 'pirates-v2',
  // Braise — la refonte Souls (huile sombre, réaliste) du set Soleil rouge.
  // Une révision partagée pour le lot ; Susanoo et Kagutsuchi, repeints une
  // seconde fois de zéro, portent leur propre révision.
  'susanoo': 'braise-souls-susanoo-face-tempete-v8',
  'kagutsuchi-flamme-originelle': 'braise-souls-cendres-v2',
  'orochi': 'braise-souls-cendres-v3',
  'petit-orochi': 'petit-orochi-kaiga-couleurs-v1',
  'samourai-du-daimyo': 'samourai-du-daimyo-kaiga-couleurs-v1',
  'cavalier-des-deux-sabres': 'braise-souls-cendres-v4',
  // Tojiro refait de zéro : trois sabres en plein bond, cheveux blancs
  // argentés et aura de flammes en spirale au-dessus des ruines.
  'tojiro-le-pourfendeur': 'tojiro-souls-aura-brasier-v9',
  'sabre-maudit': 'equipements-ombres-v1',
  'montagne-du-soleil-rouge': 'montagne-kaiga-soleil-rouge-v1',
  // Soleil rouge uniquement : refonte kaiga / nihonga, personnages en action.
  // L'archer samouraï arrive avec sa peinture dédiée, refaite dans l'huile
  // sombre du lot Souls (torii écroulé, braises froides).
  'archer-samourai-des-cendres': 'archer-samourai-cendres-v2',
  // Le ninja : shinobi accroupi sur la crête d'un toit de tuiles, la ville
  // embrumée et ses lanternes en contrebas — il observe avant de frapper.
  'ninja-samourai-des-ombres': 'ninja-samourai-ombres-v2',
  // Le second ninja : debout face au lecteur, six shuriken figés au ralenti,
  // écharpe rouge et tour de guet en feu — une peinture distincte de l'autre.
  'ninja-samourai-des-toits': 'ninja-sur-les-toits-sans-cadre-v4',
  'ashigaru-des-braises': 'braise-souls-cendres-v4',
  'ronin-du-soleil-rouge': 'braise-souls-cendres-v4',
  'samourai-du-torii': 'braise-souls-cendres-v4',
  'onna-musha-des-cendres': 'braise-souls-cendres-v3',
  'hatamoto-des-cendres': 'braise-souls-cendres-v4',
  'kenshi-de-la-forge': 'braise-souls-cendres-v4',
  'daimyo-du-soleil-rouge': 'braise-souls-cendres-v3',
  'tengu-du-mont-ardent': 'braise-souls-cendres-v3',
  'oni-de-la-fournaise': 'braise-souls-cendres-v3',
  'frappe-iaijutsu': 'braise-souls-cendres-v6',
  'feux-de-kitsune': 'braise-souls-cendres-v6',
  'serment-de-la-forge': 'braise-souls-cendres-v4',
  'pere-des-corbeaux': 'odin-photoreal-v1',
  'ifrit-al-ahmar': 'ifrit-armee-djinns-v2',
  'la-devoreuse': 'devoreuse-nihonga-visage-v1',
  'ifrit-des-ergs': 'braise-souls-cendres-v3',
  'trait-de-braise': 'braise-souls-cendres-v5',
  'anqa-des-braises': 'braise-souls-cendres-v3',
  'sahir-des-braises': 'braise-souls-cendres-v3',
  'braisier-du-souk': 'braise-souls-cendres-v4',
  // Le Sable — la passe Souls du désert : mêmes cartes, lumière de cendre.
  // Le Faucon du zénith devient la déesse solaire : révision dédiée, sa
  // peinture ne partage plus la marque de passe des autres cartes Sable.
  'faucon-du-zenith': 'faucon-deesse-solaire-v1',
  'geant-au-tyrannosaure': 'geant-trex-face-camera-v3',
  'lestrygon-en-armure': 'lestrygon-armure-foret-v1',
  'la-lance-d-ares': 'equipements-ombres-v1',
  'chasseur-des-epreuves': 'chasseur-cimier-sang-v3',
  'dune-marchante': 'sable-souls-desore-v3',
  'fennec-des-decombres': 'fennec-esquive-pieges-v1',
  // Petites bêtes du Sable : peintures dédiées, sans ancienne passe en cache.
  'gerboise-des-ruines': 'sable-petites-betes-v1',
  'scarabee-des-sceaux': 'sable-petites-betes-v1',
  'scorpion-du-seuil': 'sable-petites-betes-v1',
  // Manticore rare : illustration distincte des trois petites bêtes.
  'manticore-des-dunes': 'sable-manticore-poison-v1',
  'tour-de-sable': 'tours-souls-2026-v1',
  'pourfendeur-des-djinns': 'pourfendeur-nuit-v2',
  'tislit-des-aures': 'tislit-tir-fleche-v1',
  'cavalier-amazigh-du-desert': 'sable-souls-desore-v3',
  'amayas-du-hoggar': 'sable-souls-desore-v3',
  'faussoyeur-des-dunes': 'sable-souls-desore-v3',
  'la-barbe-noire': 'sable-souls-desore-v3',
  'galion-de-la-flotte': 'sable-souls-desore-v3',
  'cotre-de-course': 'sable-souls-desore-v3',
  'le-renegat': 'sable-souls-desore-v3',
  'negociant-des-ranscons': 'sable-souls-desore-v3',
  'mousse-des-galiotes': 'sable-souls-desore-v3',
  'mousse-des-galiotes-niveau-2': 'mousse-capitaine-evolution-v1',
  'mousse-des-galiotes-niveau-3': 'capitaine-faille-bleue-v3',
  'rais-de-la-galiote': 'sable-souls-desore-v3',
  'tiziri-du-djurdjura': 'sable-souls-desore-v3',
  'amani-des-ksour': 'sable-souls-desore-v3',
  'guetteur-du-beffroi': 'sable-souls-desore-v3',
  'scribe-de-la-liste': 'sable-souls-desore-v3',
  'faiseur-de-passage': 'sable-souls-desore-v3',
  'tercio-de-cuivre': 'sable-souls-desore-v3',
  'tempete-de-sable': 'sable-souls-desore-v3',
  'rempart-de-dunes': 'sable-souls-desore-v3',
  'reanimation': 'sable-souls-desore-v3',
  // Les héros du désert, leur chien et les premiers équipements.
  'salem': 'sable-souls-desore-v3',
  'salem-niveau-1': 'salem-evolution-jeunesse-v1',
  'salem-niveau-2': 'salem-evolution-jeunesse-v1',
  'tarek': 'sable-souls-desore-v3',
  'tarek-niveau-1': 'tarek-evolution-v1',
  'tarek-niveau-2': 'tarek-evolution-v1',
  'tin-hinan-des-pistes': 'sable-souls-desore-v3',
  // Bouchra, la guerrière des crêtes : peinture neuve, révision dédiée.
  'bouchra-guerriere-des-cretes': 'bouchra-souls-v4',
  // Le roi Kusayla, peint pour le souverain amazigh : une révision dédiée, pour
  // qu'un repaint futur ne date que sa propre peinture. Le guépard qu'il
  // appelle à son arrivée est une créature-jeton, peinte elle aussi.
  // v3 : charge frontale, hache courte brandie vers le ciel.
  'kusayla-roi-des-imazighen': 'kusayla-roi-imazigh-v3',
  'guepard': 'guepard-jeton-v1',
  'chien-du-guet': 'sable-souls-desore-v3',
  // Équipements : la refonte portée remplace progressivement les objets flottants.
  'grappin-d-abordage': 'equipements-ombres-v1',
  'takouba-des-pistes': 'takouba-sabre-brumes-v1',
  'sandales-de-tislit': 'equipements-ombres-v1',
  'cuirasse-de-sel': 'equipements-ombres-v1',
  'javelot-du-beffroi': 'equipements-ombres-v1',
  'licou-du-chien-de-sable': 'armes-flottantes-v1',
  'harnais-du-mehari': 'armes-flottantes-v1',
  'masque-du-guetteur': 'armes-flottantes-v1',
  'jitte-d-amayas': 'equipements-ombres-v1',
  'lame-des-ergs': 'equipements-ombres-v1',
  'takouba-de-tin-hinan': 'equipements-ombres-v1',
  'lettre-de-marque': 'sable-souls-desore-v3',
  'le-grand-debarquement': 'sable-souls-desore-v3',
  'rapport-du-greffier': 'sable-souls-desore-v3',
  'tour-de-braise': 'tours-souls-2026-v1',
  'nuage-de-cendres': 'braise-souls-cendres-v5',
  'vent-rouge': 'braise-souls-cendres-v5',
  // Les cinq héros du récit ont été **repeints en nihonga** (pigments
  // minéraux sur feuille d’or) avec une palette algérienne — indigo touareg,
  // safran, henné, vert émeraude, turquoise et or. Mêmes noms de fichiers,
  // mêmes visages et mêmes accessoires : les quatre portraits dont la
  // composition est inchangée partagent une révision, pour qu’aucun cache ne
  // resserve les huiles précédentes. Fériel a une nouvelle composition :
  // archère au sommet d’une tour, une flèche électrique encochée, et donc
  // une révision dédiée.
  feriel: 'braise-souls-cendres-v3',
  'feriel-niveau-2': 'feriel-verre-evolution-v1',
  'feriel-niveau-3': 'feriel-verre-evolution-v1',




  // Le Corbeau des neuf nuits — le set hybride Neige + Ténèbres (doc 22).
  // Cinq peintures neuves et la figure retournée du Père des corbeaux :
  // toutes partagent la révision du set, décidée ici une seule fois.
  'corbeau-de-givre': 'corbeau-neuf-nuits-v1',
  'veilleuse-au-corbeau-noir': 'corbeau-neuf-nuits-v1',
  // Cadrage resserré sur le Berserk, sans masquer sa tête sous le nom.
  // La nouvelle révision renouvelle aussi les images en cache.
  'berserk-du-crepuscule': 'corbeau-crepuscule-zoom-v4',
  'valkyrie-des-neuf-nuits': 'corbeau-neuf-nuits-v1',
  'neige-noire': 'corbeau-neuf-nuits-v1',
  'maitre-des-corbeaux': 'corbeau-neuf-nuits-v1',
  // Faces de Furie : le Berserk charge désormais sans bouclier, hache levée.
  // Ces versions sont également référencées dans la passe des Furies ci-dessous.
  'berserk-du-crepuscule-furie': 'corbeau-furie-crepuscule-charge-v4',
  'valkyrie-des-neuf-nuits-furie': 'corbeau-furie-neuf-nuits-v1',
  // Le Serpent du monde garde la facture nihonga, mais sa composition est
  // repensée : un serpent unique et anatomiquement cohérent encercle le globe.
  // Sa révision dédiée l’emporte sur celle du set Neige.
  'serpent-du-monde': 'serpent-terre-nihonga-v1',
  'armure-de-cendres': 'armure-sans-casque-v3',
  'baton-des-citernes': 'equipements-ombres-v1',
  'djinn-de-foudre': 'sable-souls-desore-v3',
  'sonneur-fele': 'plein-art-cloche-v1',
  // La Dame protège une enfant sous ses ailes dorées.
  'dame-aux-ailes-d-or': 'dame-ailes-or-protection-v1',
  'lionne-du-midi-ardent': 'braise-souls-cendres-v4',
  'brisure-de-verre': 'plein-art-verre-v2',
  'silence-decume': 'plein-art-bulle-v1',
  'parade-du-verre': 'plein-art-verre-v1',
  'maree-contraire': 'deflection-ultrason-v1',
  ressac: 'djinn-tourbillon-v1',
  'courant-de-retour': 'djinn-tourbillon-v1',
  // La passe Souls du Neige efface la dérogation photoréaliste : les quatre
  // porteurs humains de Furie sont peints à l'huile comme le reste du set, et
  // leur double ensanglanté avec eux — l'un sans l'autre jurerait de facture.
  // Les faces de Furie de la passe : le loup, la valkyrie au corbeau, le
  // berserk, le maître et bientôt le Jarl — même scène que la face intacte,
  // seulement marquée par le combat.
  // Repeints sous leurs anciens noms : charge frontale pour le Mur, marteau
  // d’électricité fonçant sur une cible pour l’Éclair, soldats gelés dans la
  // brume pour la Brume du fjord et grizzli prisonnier de la glace pour le
  // Hurlement du blizzard.
  // La passe Souls du Neige — dix cartes que leur peinture d'origine rendait
  // étrangères à l'huile sombre : la mappemonde du Serpent du monde, la tour en
  // 1408×768, la Dame au fil, la Poigne, l'Appât, le Défi, le Verglas, le
  // Grand Voile, l'Embuscade et le portrait photoréaliste du Père des corbeaux.
  'serpent-du-monde': 'neige-souls-cendres-v1',
  'tour-de-neige': 'tours-souls-2026-v1',
  'dame-des-neuf-mondes': 'neige-souls-cendres-v1',
  'pere-des-corbeaux': 'neige-souls-cendres-v1',
  'poigne-de-givre': 'neige-loup-gele-souls-v2',
  'volva-soigneuse': 'volva-soigneuse-souls-v1',
  'braise-et-sable': 'equipements-ombres-v1',
  'verglas': 'neige-souls-cendres-v1',
  'embuscade': 'neige-souls-cendres-v1',
  'defi-du-jarl': 'neige-souls-cendres-v1',
  'appat-de-la-meute': 'neige-souls-cendres-v1',
  // Le Grand Voile blanc était peint en voile de drakkar ; c'est une magie de
  // brouillard, la carte le dit (« les coups s'égarent dans le blanc »).
  'grand-voile-blanc': 'neige-brouillard-v1',
  // Deuxième lot : les figures du Nord et cinq magies.
  // La hache d'Éirik avait le fer planté au milieu du manche : refaite.
  'eirik-du-premier-serment': 'neige-eirik-hache-v2',
  'valkyrie-des-glaces': 'neige-souls-cendres-v1',
  'geant-des-banquises': 'neige-souls-cendres-v1',
  'drakkar-a-tete-de-dragon': 'neige-souls-cendres-v1',
  'scalde-des-runes': 'neige-souls-cendres-v1',
  // Le marteau de foudre se lisait comme un simple éclair : il a une tête.
  // Quatrième reprise : le marteau est d'acier bleu runique, sa foudre aussi.
  'eclair-du-marteau': 'neige-eclair-marteau-v5',
  'mur-de-boucliers': 'neige-souls-cendres-v1',
  'festin-des-vaillants': 'neige-souls-cendres-v1',
  'brume-du-fjord': 'neige-souls-cendres-v1',
  // Le grizzly lisait comme un bloc de verre : c'est la glace qui casse.
  'hurlement-du-blizzard': 'neige-hurlement-grizzli-v2',
  // La passe des Furies (octobre 2026) : faces intactes et faces déclenchées,
  // sous deux marques — la commune, et une dédiée au loup et à la valkyrie dont
  // seule la face de Furie a changé.
  'berserk-des-trois-hivers': 'neige-souls-cendres-v1',
  'berserk-des-trois-hivers-furie': 'neige-furie-souls-v1',
  // Le Maître boit et rit dans sa taverne — sa face de Furie garde, elle, sa
  // peinture de bataille, le marteau levé sous la foudre froide.
  'maitre-du-marteau': 'neige-maitre-tavern-v1',
  'maitre-du-marteau-furie': 'neige-furie-souls-v1',
  'loup-des-neiges-furie': 'neige-furie-loup-v1',
  'valkyrie-au-corbeau-furie': 'neige-furie-valkyrie-v1',
  // Le Jarl tient le même marteau sur ses deux faces ; blessé, il charge.
  'jarl-au-marteau-de-guerre': 'neige-jarl-marteau-v2',
  'jarl-au-marteau-de-guerre-furie': 'neige-jarl-charge-furie-v2',
  // Le Gardien en Furie fonce sur l'ennemi, bouclier au corbeau en avant.
  'gardien-viking-du-fjord-furie': 'neige-gardien-charge-furie-v1',
  'guerrier-au-bouclier-rond-furie': 'neige-furie-souls-v1',
  // La Völva : sa Furie la montre les yeux d'or, fonçant vers l'ennemi dans
  // les ruines enneigées, bâton enflammé à la main. Sa face calme ne change pas.
  'volva-soigneuse-furie': 'neige-furie-volva-charge-v2',
  'garde-du-trone-givre-furie': 'garde-trone-furie-v1',
  // Le Berserk en Furie charge de face sans bouclier, hache levée.
  // La Valkyrie garde sa propre peinture de Furie.
  'berserk-du-crepuscule-furie': 'corbeau-furie-crepuscule-charge-v4',
  'valkyrie-des-neuf-nuits-furie': 'corbeau-furie-souls-v1',
  // La Tour Oubliée rejoint la passe : l'Ifrit d'encre porte Furie 1. Sa face
  // déclenchée reprend son archive en feu, fissures ouvertes et encre lâchée.
  // Révision dédiée, comme les autres doubles de Furie : le fichier garde son
  // nom, seul le `?v=` casse le cache.
  'ifrit-d-encre-furie': 'tour-furie-encre-v1',
  // Brise-lame : le sort de réponse Braise qui désarme l'adversaire. Peinture
  // neuve, révision dédiée contre les caches du navigateur.
  'brise-lame': 'braise-brise-lame-v2',
  // La passe des Ténèbres — l'Égypte de la balance (octobre 2026). Le set
  // était resté en or massif, violet et lumière de musée ; il passe à l'os, à
  // la suie et à l'or terni. Le violet de set — un mélange de 18 % de #5b2a86
  // appliqué à la peinture — a ensuite été **retiré** : ces cartes sont
  // revenues à l'os et à la suie, sans virage. Les six cartes du Corbeau des
  // neuf nuits, elles, n'ont jamais reçu de teinte.
  'khopesh-d-or': 'equipements-ombres-v1',
  'chacal-du-seuil': SANS_TEINTE,
  'ouvrier-du-natron': SANS_TEINTE,
  'gardienne-de-la-balance': SANS_TEINTE,
  'scribe-des-feuillets': SANS_TEINTE,
  'pretre-de-la-bouche': SANS_TEINTE,
  'ureus-du-seuil': SANS_TEINTE,
  // Deuxième lot : les figures du seuil, les masques et les magies du livre.
  // La Dévoreuse garde son identité — la gueule énorme qui avale, sans visage
  // humain — mais perd l'or, le bleu de feu et le masque de pharaon.
  'momie-de-lin': 'sarcophage-v2',
  'ibis-des-comptes': SANS_TEINTE,
  'celle-qui-pese': SANS_TEINTE,
  'la-devoreuse': SANS_TEINTE,
  'celui-qui-juge': 'dieu-centre-v2',
  'passeur-au-masque-de-chacal': SANS_TEINTE,
  'maitre-des-hieroglyphes': SANS_TEINTE,
  'papyrus': SANS_TEINTE,
  'nom-efface': SANS_TEINTE,
  'offrande-de-lin': SANS_TEINTE,
  // Troisième lot : les trois pesées et les deux lieux. Le set Ténèbres est
  // clos — 28 cartes jouables, toutes à l'huile.
  'le-poids': SANS_TEINTE,
  'les-feuillets': SANS_TEINTE,
  'la-grande-pesee': SANS_TEINTE,
  'la-derniere-pesee': SANS_TEINTE,
  'tour-des-tenebres': 'tour-tenebres-reve-v2',
  // La passe Souls de l'Eau (octobre 2026) — premier lot : les deux héros et
  // huit cartes dont la peinture jurait (le bâton art nouveau, le portefaix
  // éclairé comme un souk, le pilote en plein jour, la source turquoise). Le
  // lot avait été viré au bleu de nuit pour distinguer l'Eau de la Neige ; le
  // virage est **retiré**, les peintures reviennent à l'ardoise froide.
  'yamina': SANS_TEINTE,
  'boualem': SANS_TEINTE,
  'baton-des-citernes': 'equipements-ombres-v1',
  'porteuse-de-cruches': SANS_TEINTE,
  'pilote-de-la-carreira': SANS_TEINTE,
  'source-de-bimini': SANS_TEINTE,
  'haut-fond': SANS_TEINTE,
  'lame-de-mer': SANS_TEINTE,
  'le-routier': SANS_TEINTE,
  'eau-de-la-source': SANS_TEINTE,
  // Les bêtes et les gardiens — deuxième lot : les unes étaient trop claires,
  // les autres carrément absentes du registre. Leur bleu de nuit a été retiré
  // comme celui du premier lot : ce sont des peintures neutres, dévirées.
  'leviathan': SANS_TEINTE,
  'bakunawa': SANS_TEINTE,
  'jormungandr': SANS_TEINTE,
  // Le Seigneur des mâchoires est repeint en figure du Nil (Sabek, le
  // souverain crocodile) : révision dédiée, la peinture du village inondé
  // reste l'illustration alternative.
  'seigneur-des-machoires': 'tenebres-seigneur-machoires-nil-v2',
  'vipere-de-verre': SANS_TEINTE,
  'tour-des-flots': 'tours-souls-2026-v1',
  'sonneur-fele': SANS_TEINTE,
  'veilleuse-des-citernes': SANS_TEINTE,
  'silence-decume': SANS_TEINTE,
  // Dernier lot : les huit magies du verre et du ressac, plus le Kraken refait
  // — la première peinture donnait un serpent enroulé au navire, pas une bête
  // à tentacules. Le set Eau est clos : 27 cartes, toutes à l'huile.
  'kraken': SANS_TEINTE,
  'parade-du-verre': SANS_TEINTE,
  'brisure-de-verre': SANS_TEINTE,
  'ecueil': SANS_TEINTE,
  'contresort-des-abimes': SANS_TEINTE,
  'maree-contraire': SANS_TEINTE,
  'ressac': SANS_TEINTE,
  'courant-de-retour': SANS_TEINTE,
  // La lance et la hache sont tenues par leurs porteurs, au premier plan.
  'lance-de-givre': 'equipements-ombres-v1',
  'hache-de-la-banquise': 'equipements-ombres-v1',
  'sphere-de-rotation': 'equipements-ombres-v1',
  'pilon-du-fossoyeur': 'armes-flottantes-v1',
};
/**
 * La Tour Oubliée a d'abord été peinte en encrage BD, puis entièrement
 * reprise en peinture réaliste sombre (façon Souls) : la `?v=` change donc
 * l'URL de chaque peinture du set, et aucun cache ne peut resservir l'ancienne
 * direction artistique sous le même nom de fichier. Incrémenter à chaque
 * nouvelle passe sur le set.
 */
const SET_TOUR_OUBLIEE_ART_VERSION = 'souls-realiste-v1';
const SETS_MONDE_SAUVAGE = new Set(Object.values(RPG_MONDE_SAUVAGE_SET_IDS));
const SET_MONDE_SAUVAGE_ART_VERSION = 'monde-sauvage-creatures-v2';
/**
 * Les illustrations alternatives **affichées** — celles que le joueur a
 * achetées puis choisies pour remplacer la peinture de la passe Souls sur la
 * carte elle-même. La table est un simple index `carteId → alternative` :
 *
 *   - elle se **remplit** depuis la bourse (`définirIllustrationsAffichees`),
 *     au montage et à chaque achat, plutôt que d'être lue ici — un module de
 *     rendu ne connaît ni le stockage ni le compte ;
 *   - elle ne porte que des peintures **possédées** : c'est la bourse qui
 *     filtre, `normaliserIllustrations` recoupe déjà les affichées sur les
 *     achetées ;
 *   - elle ne change **que la face** d'une carte (`cardArt`) : les vignettes de
 *     furie et d'entité gardent leur propre illustration.
 */
const ILLUSTRATIONS_AFFICHEES = new Map();

/** Pose les illustrations choisies par le joueur (`['salem', …]`). */
export function definirIllustrationsAffichees(carteIds = []) {
  ILLUSTRATIONS_AFFICHEES.clear();
  for (const carteId of Array.isArray(carteIds) ? carteIds : []) {
    const alternative = alternativeDeCarte(carteId);
    if (alternative) ILLUSTRATIONS_AFFICHEES.set(alternative.carteId, alternative);
  }
  return ILLUSTRATIONS_AFFICHEES.size;
}

/** L'illustration alternative affichée sur une carte, ou `null`. */
export function illustrationAlternativeAffichee(id) {
  return ILLUSTRATIONS_AFFICHEES.get(cardArtId(id) ?? String(id ?? '')) ?? null;
}

export const cardArt = (id) => {
  const artId = cardArtId(id);
  // La peinture choisie par le joueur passe avant tout le reste : c'est elle
  // qu'il a payée, et c'est elle qu'il veut voir sur sa carte.
  const alternative = ILLUSTRATIONS_AFFICHEES.get(artId);
  if (alternative) return illustrationAlternativeUrl(alternative);
  const carte = cardById(artId);
  if (CARD_ART_WEBP.has(artId)) {
    return `${CARD_ART_BASE_URL}cards/${artId}.webp?v=${CARD_ART_WEBP_VERSION}`;
  }
  const revision = CARD_ART_CACHE_VERSIONS[artId]
    ?? (carte?.set === RPG_MONDE_SAUVAGE_SET_IDS.marees ? CARD_ART_MAREES_REVISION
      : carte?.set === RPG_TOUR_OUBLIEE_SET_ID ? SET_TOUR_OUBLIEE_ART_VERSION
      : SETS_MONDE_SAUVAGE.has(carte?.set) && carte.kind !== 'magie'
        ? SET_MONDE_SAUVAGE_ART_VERSION : undefined);
  return `${CARD_ART_BASE_URL}cards/${artId}.jpg${revision ? `?v=${revision}` : ''}`;
};

/**
 * Illustration d'une entité posée. Un Site peut fournir une suite d'arts
 * indexée par ses compteurs d'Heures : Bimini révèle ainsi une nouvelle
 * profondeur de la grotte à chaque retrait. Les autres cartes conservent leur
 * illustration imprimée habituelle.
 */
export const cardArtEntite = (entite) => {
  const carte = cardById(entite?.carteId);
  if (!carte) return '';
  const forme = rpgFormeEvolution(carte, entite);
  // Une forme fournit déjà une clé d’illustration : ne pas la résoudre à
  // nouveau comme carte (Tarek N3 réutilise « tarek », dont la face est N1).
  if (forme?.art) return entite.furieDeclenchee ? cardArtFurie({ art: forme.art }) : cardArt({ art: forme.art });
  if (carte.kind === 'site' && carte.site?.arts) {
    const restants = Math.max(0, Math.trunc(Number(entite?.heures?.restants) || 0));
    return cardArt(carte.site.arts[restants] ?? (entite.siteEveille ? carte.site.arts[1] : null) ?? carte.art ?? carte.id);
  }
  return cardArt(carte);
};

/**
 * Illustration « furie » d'une créature : tant que son état Furie est actif
 * (`entite.furieDeclenchee === true`), on affiche sa peinture alternative
 * transformée (verte et violette pour les mutants des Marées) ; dès qu'il retombe, la face normale revient.
 * Retourne l'URL de l'image `public/cards/<id>-furie.jpg` avec sa révision
 * de cache. Chaque porteur de Furie doit donc livrer ce fichier : le moteur
 * ne le demande que lorsque l'état est actif, mais ne devine pas son absence.
 */
export const cardArtFurie = (id) => {
  const artId = `${cardArtId(id)}-furie`;
  if (CARD_ART_WEBP.has(artId)) {
    return `${CARD_ART_BASE_URL}cards/${artId}.webp?v=${CARD_ART_WEBP_VERSION}`;
  }
  const revision = CARD_ART_CACHE_VERSIONS[artId]
    ?? (cardById(cardArtId(id))?.set === RPG_MONDE_SAUVAGE_SET_IDS.marees ? 'marees-furie-mutante-v1' : undefined);
  return `${CARD_ART_BASE_URL}cards/${artId}.jpg${revision ? `?v=${revision}` : ''}`;
};

/** Illustrations paysage peintes pour les faces imprimées et leurs Furies.
 * Une variante achetée ou une Furie doit toujours rester visible : tant que
 * sa propre version paysage manque, le plateau utilise son portrait entier. */
const ARTS_PAYSAGE = new Set([
  'rempart-des-sables-eternels', 'susanoo', 'orochi', 'cavalier-des-deux-sabres',
  'oni-de-la-fournaise', 'kagutsuchi-flamme-originelle', 'tojiro-le-pourfendeur',
  'daimyo-du-soleil-rouge', 'la-devoreuse', 'jarl-au-marteau-de-guerre',
  'celui-qui-juge', 'lecteur-du-dernier-nom', 'passeur-au-masque-de-chacal',
  'maitre-des-hieroglyphes', 'faucon-du-zenith', 'lionne-du-midi-ardent',
  'dame-aux-ailes-d-or', 'seigneur-des-machoires', 'galion-de-la-flotte',
  'le-chasseur-d-ocracoke', 'la-barbe-rousse', 'la-barbe-noire',
  'manticore-des-dunes', 'anqa-des-braises', 'ifrit-des-ergs',
  'cavalier-amazigh-du-desert', 'valkyrie-des-glaces', 'geant-des-banquises',
  'drakkar-a-tete-de-dragon', 'kraken', 'leviathan', 'jormungandr',
  'valkyrie-des-neuf-nuits', 'fleau-de-la-lune-noire', 'archonte-du-sablier-noir',
  'le-cavalier-sans-nom', 'le-cavalier-du-ressac-gele', 'griffon-des-dunes-gelees',
  'le-cavalier-du-cimetiere', 'le-cavalier-du-bucher',
  'archer-du-pachyderme-ardent', 'empereur-du-colisee', 'tour-des-tenebres',
  'souverain-de-la-lune-noire', 'tarek', 'tin-hinan-des-pistes',
  'kusayla-roi-des-imazighen', 'ifrit-al-ahmar', 'pere-des-corbeaux', 'maitre-du-marteau',
  'serpent-du-monde', 'maitre-des-corbeaux', 'samourai-du-dragon-rouge',
  'jarl-du-dernier-rempart', 'scorpion-de-l-eclipse', 'colosse-du-verre-ardent',
  'valkyrie-de-la-derniere-aurore', 'amiral-des-abysses', 'serpent-des-deux-rivages',
]);
const ARTS_PAYSAGE_FURIE = new Set([
  'jarl-du-dernier-rempart', 'jarl-au-marteau-de-guerre',
  'valkyrie-des-neuf-nuits', 'maitre-du-marteau',
]);
const ARTS_PAYSAGE_ALTERNATIFS = new Set([
  'susanoo', 'orochi', 'cavalier-des-deux-sabres', 'oni-de-la-fournaise',
  'kagutsuchi-flamme-originelle', 'tojiro-le-pourfendeur', 'daimyo-du-soleil-rouge',
  'la-devoreuse', 'celui-qui-juge', 'passeur-au-masque-de-chacal',
  'maitre-des-hieroglyphes', 'faucon-du-zenith', 'lionne-du-midi-ardent',
  'dame-aux-ailes-d-or', 'seigneur-des-machoires', 'galion-de-la-flotte',
  'le-chasseur-d-ocracoke', 'la-barbe-rousse', 'la-barbe-noire', 'anqa-des-braises',
  'ifrit-des-ergs', 'cavalier-amazigh-du-desert', 'valkyrie-des-glaces',
  'geant-des-banquises', 'drakkar-a-tete-de-dragon', 'kraken', 'leviathan',
  'jormungandr', 'tour-des-tenebres', 'tarek', 'ifrit-al-ahmar',
  'pere-des-corbeaux', 'serpent-du-monde',
]);
// Prolongements du décor destinés aux cartes occupant deux cases sur le plateau.
// Les fichiers d'origine restent disponibles pour les autres usages.
const ARTS_PAYSAGE_PLEIN = new Set([
  'jarl-au-marteau-de-guerre', 'susanoo', 'oni-de-la-fournaise',
  'kagutsuchi-flamme-originelle', 'maitre-des-hieroglyphes', 'tour-des-tenebres',
  'tin-hinan-des-pistes', 'lecteur-du-dernier-nom', 'archer-du-pachyderme-ardent',
  'daimyo-du-soleil-rouge', 'celui-qui-juge', 'passeur-au-masque-de-chacal', 'dame-aux-ailes-d-or',
  'tojiro-le-pourfendeur', 'galion-de-la-flotte', 'la-barbe-noire',
  'maitre-du-marteau', 'valkyrie-des-glaces',
  'anqa-des-braises', 'geant-des-banquises', 'ifrit-des-ergs',
  'rempart-des-sables-eternels', 'valkyrie-des-neuf-nuits',
  'le-cavalier-sans-nom', 'souverain-de-la-lune-noire', 'cavalier-des-deux-sabres', 'la-devoreuse',
  'archonte-du-sablier-noir', 'faucon-du-zenith', 'lionne-du-midi-ardent',
  'le-cavalier-du-bucher', 'le-cavalier-du-cimetiere', 'kusayla-roi-des-imazighen',
  'pere-des-corbeaux', 'valkyrie-de-la-derniere-aurore', 'tarek',
  'le-chasseur-d-ocracoke', 'manticore-des-dunes', 'le-cavalier-du-ressac-gele',
  'serpent-du-monde', 'griffon-des-dunes-gelees',
  'seigneur-des-machoires', 'la-barbe-rousse', 'cavalier-amazigh-du-desert',
  'ifrit-al-ahmar', 'amiral-des-abysses', 'drakkar-a-tete-de-dragon', 'empereur-du-colisee',
]);
// Les faces principales à trois cases ont leurs propres proportions panoramiques.
const ARTS_PAYSAGE_PLEIN_3 = new Set([
  'fleau-de-la-lune-noire', 'scorpion-de-l-eclipse', 'orochi', 'kraken', 'leviathan',
  'jormungandr', 'maitre-des-corbeaux', 'samourai-du-dragon-rouge',
  'jarl-du-dernier-rempart', 'colosse-du-verre-ardent', 'serpent-des-deux-rivages',
]);
const ARTS_PAYSAGE_PLEIN_FURIE = new Set(['jarl-au-marteau-de-guerre', 'maitre-du-marteau', 'valkyrie-des-neuf-nuits']);
const ARTS_PAYSAGE_PLEIN_ALTERNATIFS = new Set([
  'susanoo', 'oni-de-la-fournaise', 'celui-qui-juge', 'maitre-des-hieroglyphes',
  'galion-de-la-flotte', 'la-barbe-noire', 'ifrit-des-ergs', 'tojiro-le-pourfendeur',
  'la-devoreuse', 'faucon-du-zenith', 'dame-aux-ailes-d-or',
  'cavalier-des-deux-sabres', 'la-barbe-rousse', 'anqa-des-braises',
  'cavalier-amazigh-du-desert', 'geant-des-banquises', 'drakkar-a-tete-de-dragon',
  'tarek', 'ifrit-al-ahmar', 'pere-des-corbeaux', 'serpent-du-monde',
  'le-chasseur-d-ocracoke', 'valkyrie-des-glaces', 'kagutsuchi-flamme-originelle',
  'passeur-au-masque-de-chacal', 'seigneur-des-machoires', 'tour-des-tenebres',
  'daimyo-du-soleil-rouge', 'lionne-du-midi-ardent',
]);
// Les alternatives des monstres à trois cases utilisent un format panoramique distinct.
const ARTS_PAYSAGE_PLEIN_ALTERNATIFS_3 = new Set(['orochi', 'kraken', 'leviathan', 'jormungandr']);

export function cardArtPaysagePlateau(entite, largeur) {
  const artId = cardArtId(entite?.carteId);
  // Cette face a un prolongement distinct adapté au format trois cases.
  if (largeur === 3 && entite?.furieDeclenchee && artId === 'jarl-du-dernier-rempart') {
    return `${CARD_ART_BASE_URL}cards/landscape/plein/${artId}-furie.jpg?v=2`;
  }
  if (largeur === 3 && !entite?.furieDeclenchee && illustrationAlternativeAffichee(entite?.carteId)
      && ARTS_PAYSAGE_PLEIN_ALTERNATIFS_3.has(artId)) {
    return `${CARD_ART_BASE_URL}cards/landscape/plein/alt/${artId}.jpg?v=2`;
  }
  if (largeur === 3 && !entite?.furieDeclenchee && !illustrationAlternativeAffichee(entite?.carteId)
      && ARTS_PAYSAGE_PLEIN_3.has(artId)) {
    return `${CARD_ART_BASE_URL}cards/landscape/plein/${artId}.jpg?v=2`;
  }
  if (largeur === 2) {
    if (entite?.furieDeclenchee && ARTS_PAYSAGE_PLEIN_FURIE.has(artId)) {
      return `${CARD_ART_BASE_URL}cards/landscape/plein/${artId}-furie.jpg?v=2`;
    }
    if (!entite?.furieDeclenchee && illustrationAlternativeAffichee(entite?.carteId)
        && ARTS_PAYSAGE_PLEIN_ALTERNATIFS.has(artId)) {
      // Décor de Tojiro corrigé : perspective à taille humaine, sans ancien cache.
      const revision = artId === 'tojiro-le-pourfendeur' ? 4 : 2;
      return `${CARD_ART_BASE_URL}cards/landscape/plein/alt/${artId}.jpg?v=${revision}`;
    }
    if (!entite?.furieDeclenchee && !illustrationAlternativeAffichee(entite?.carteId)
        && ARTS_PAYSAGE_PLEIN.has(artId)) {
      return `${CARD_ART_BASE_URL}cards/landscape/plein/${artId}.jpg?v=${artId === 'archonte-du-sablier-noir' ? 'orbe-chaos-v2' : 2}`;
    }
  }
  return cardArtPaysage(entite);
}

/** La face réellement montrée sur la table, conservée aussi pour son départ. */
export function cardArtSurTable(entite, largeur = 1) {
  const paysage = largeur > 1;
  const portrait = cardById(entite?.carteId)?.evolution ? cardArtEntite(entite)
    : entite?.furieDeclenchee ? cardArtFurie(entite.carteId) : cardArtEntite(entite);
  const src = paysage ? (cardArtPaysagePlateau(entite, largeur) ?? portrait) : portrait;
  return { src, paysage, prolonge: paysage && src.includes('/cards/landscape/plein/') };
}

export function cardArtPaysage(entite) {
  if (!entite) return null;
  const artId = cardArtId(entite.carteId);
  if (entite.furieDeclenchee) return ARTS_PAYSAGE_FURIE.has(artId)
    ? `${CARD_ART_BASE_URL}cards/landscape/${artId}-furie.jpg?v=landscape-v1` : null;
  if (illustrationAlternativeAffichee(entite.carteId)) return ARTS_PAYSAGE_ALTERNATIFS.has(artId)
    ? `${CARD_ART_BASE_URL}cards/landscape/alt/${artId}.jpg?v=landscape-v1` : null;
  return ARTS_PAYSAGE.has(artId) ? `${CARD_ART_BASE_URL}cards/landscape/${artId}.jpg?v=${artId === 'archonte-du-sablier-noir' ? 'orbe-chaos-v2' : 'landscape-v1'}` : null;
}
