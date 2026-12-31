import { RPG_CONQUETE_TOURS } from './rpgStoryTours.js';
import { RPG_TOUR_SAUVAGE_TOURS } from './rpgToursMondeSauvage.js';
import { objetDeTour, tourOuverteParObjets } from './rpgObjetsTours.js';
import { gardienDeLEnquete, optionDuChoixTour } from './rpgEnqueteTours.js';

/**
 * Le récit de la Conquête : Les routes de Veyra.
 *
 * Les Tours et les étages sont le parcours jouable ; les scènes ne créent
 * aucun duel, deck, coût ou verrou supplémentaire. Une ouverture se révèle
 * quand sa tour est accessible, une scène de sommet quand elle est conquise.
 */
export const RPG_CONQUETE_RECIT_ID = 'atlas-des-douze-seuils';
export const RPG_CONQUETE_RECIT_TITRE = 'Les routes de Veyra';
export const RPG_CONQUETE_RECIT_MONDE = 'Veyra';
export const RPG_CONQUETE_RECIT_PROMESSE = 'Les routes bougent et les douze terres s’isolent. Trouvez la cause, puis choisissez leur avenir.';

const scene = (id, chapitre, tourId, moment, etageId, titre, lieu, narration, dialogues = [], choixFinal = null) => Object.freeze({
  id, chapitre, tourId, moment, etageId, titre, lieu, narration,
  dialogues: Object.freeze(dialogues.map((ligne) => Object.freeze(ligne))),
  choixFinal: choixFinal ? Object.freeze(choixFinal) : null,
});

const fins = Object.freeze([
  Object.freeze({
    id: 'relier',
    titre: 'Ouvrir les routes',
    consequence: 'Ouvrir des passages sûrs, choisis ensemble. Chaque terre garde ses lois.',
    epilogue: 'Les douze terres choisissent ensemble où ouvrir des routes. Chaque terre garde ses lois et peut fermer un passage si le danger revient. Les voyageurs peuvent enfin se retrouver. Sur la marge de l’Atlas apparaît une côte inconnue, au-delà de toutes les routes de Veyra. Les six souverains signent un pacte : partir ensemble en expédition, sans revendiquer le territoire et sans qu’une seule couronne commande aux autres. Le cartographe cherchera un chemin de retour avant tout.',
  }),
  Object.freeze({
    id: 'preserver',
    titre: 'Garder les routes fermées',
    consequence: 'Laisser les passages fermés, mais partager les alertes et l’aide en cas de danger.',
    epilogue: 'Les frontières restent fermées. Les tours envoient des alertes dès qu’un danger approche et peuvent demander de l’aide. Les terres restent séparées, mais elles ne sont plus seules. Pourtant, l’Atlas révèle au-delà de Veyra une terre inconnue où aucune de ses règles ne tient. Les six souverains forment une expédition commune : leurs frontières restent chez eux, mais, devant l’inconnu, nul ne part seul. Leur premier devoir sera de comprendre le danger et de retrouver le chemin du retour.',
  }),
]);

export const RPG_CONQUETE_RECIT_FINS = fins;

export const RPG_CONQUETE_RECIT_SCENES = Object.freeze([
  scene('atlas-01-entree', 1, 'tour-des-listes', 'entree', 'listes-1',
    'La carte vide', 'Tour des Listes · Le répertoire',
    'Veyra compte douze terres. Autrefois, des routes sûres les reliaient. Maintenant, les chemins changent de place sans prévenir. On appelle cela la Dérive. Des familles se perdent et des villages restent isolés. Vous êtes cartographe. Votre Atlas est vide, mais il peut vous aider à trouver la cause.',
    [
      { interlocuteur: 'Vous', texte: 'Je veux retrouver des chemins sûrs pour tout le monde.' },
      { interlocuteur: 'L’Atlas', texte: 'Commence par la première tour. Cherche qui déplace les routes.' },
    ]),
  scene('atlas-01-sommet', 1, 'tour-des-listes', 'sommet', 'listes-5',
    'La première route', 'Tour des Listes · Le cadran',
    'Le Grand Horloger ouvre un registre caché : les noms de tous ceux que la Dérive a pris. Il vous montre aussi une première carte, vers le Souk. Une note dit que les chemins changent toujours à la même heure. Ce n’est pas un hasard : quelque chose les déplace.',
    [{ interlocuteur: 'Le Grand Horloger', texte: 'Je connais l’heure. Je ne sais pas qui déplace les routes.' }]),

  scene('atlas-02-entree', 2, 'tour-du-souk', 'entree', 'souk-1',
    'La carte du Souk', 'Tour du Souk · Les étals',
    'Au Souk, la même caisse quitte son étal chaque matin. Chaque soir, elle est revenue. Tout le monde l’a vue. Personne ne s’en étonne.',
    [
      { interlocuteur: 'Vous', texte: 'Pourquoi cette caisse revient-elle toujours ?' },
      { interlocuteur: 'Le Marchand de sable', texte: 'Elle revient, je la revends. Où est le problème ?' },
      { interlocuteur: 'La Reine des étals', texte: 'Laissez cette caisse, cartographe. Ici, certaines questions coûtent cher.' },
    ]),
  scene('atlas-02-sommet', 2, 'tour-du-souk', 'sommet', 'souk-4',
    'La route en boucle', 'Tour du Souk · Le grand marché',
    'La Reine ouvre son registre. La Dérive a replié cette route en boucle. Elle l’a su la première et n’a rien dit : chaque passage de la caisse payait l’Ogre des dettes. Sous le registre, une carte montre deux chemins : l’un va vers le désert, l’autre sous la mer.',
    [
      { interlocuteur: 'La Reine des étals', texte: 'Si j’avais parlé, l’Ogre aurait pris tous les étals.' },
      { interlocuteur: 'Vous', texte: 'Et les voyageurs perdus sur cette route ?' },
      { interlocuteur: 'La Reine des étals', texte: 'J’ai compté l’or. Pas les absents.' },
    ]),

  scene('atlas-03-entree', 3, 'tour-des-sables', 'entree', 'sables-1',
    'Les traces répétées', 'Tour des Sables · La mer de dunes',
    'Dans le désert, vous retrouvez les mêmes traces à plusieurs endroits. Le vent ne les efface jamais. Le Dernier Fennec vous guide vers le cadran du Zénith. Il sait que la route se répète, mais il ignore pourquoi.',
    [{ interlocuteur: 'Le Dernier Fennec', texte: 'Les mêmes traces reviennent toujours. Ne perds pas le chemin de vue.' }]),
  scene('atlas-03-sommet', 3, 'tour-des-sables', 'sommet', 'sables-3',
    'La route qui recommence', 'Tour des Sables · Le Zénith',
    'L’Horloger du Zénith compare la carte et son cadran. À la même heure, la route revient à son point de départ. Ce n’est pas le temps qui recule : les chemins changent de place. Une vieille carte montre où le marcheur allait ensuite : chez les Corsaires, par un passage sous la mer.',
    [{ interlocuteur: 'L’Horloger du Zénith', texte: 'Le cadran ne remonte pas le temps. Il montre quand la route bouge. Le marcheur l’avait compris avant tout le monde.' }]),

  scene('atlas-04-entree', 4, 'tour-des-abysses', 'entree', 'abysses-1',
    'La carte sous la mer', 'Tour des Abysses · Les citernes basses',
    'Le Pêcheur de perles trouve une carte dans une coquille. Elle montre un chemin sous la mer, entre le Souk et la côte. La Nageuse des puits repère un courant qui suit cette route. Et sous l’eau, là où il n’y a plus de clocher, une cloche sonne.',
    [{ interlocuteur: 'Le Pêcheur de perles', texte: 'Cette carte peut nous conduire jusqu’à l’autre rive.' }]),
  scene('atlas-04-sommet', 4, 'tour-des-abysses', 'sommet', 'abysses-4',
    'La cloche du port', 'Tour des Abysses · L’abîme',
    'Le Dévoreur de l’abîme vous rend la carte. C’est lui qui sonne la cloche du port englouti, pour prévenir les bateaux quand la mer se referme. À marée basse, le passage mène chez les Corsaires. Pour ne pas s’y perdre, il faut aussi savoir à quelle heure les routes bougent.',
    [{ interlocuteur: 'Le Dévoreur de l’abîme', texte: 'Le passage est sûr à marée basse. La carte n’est pas perdue.' }]),

  scene('atlas-05-entree', 5, 'tour-des-corsaires', 'entree', 'corsaires-1',
    'Les routes des Corsaires', 'Tour des Corsaires · Les chenaux de la Régence',
    'Les Corsaires connaissent les passages de la mer. Pourtant, des navires s’échouent en suivant leurs cartes. La Mousse des galiotes vous indique le bon moment pour traverser. La Barbe-Rousse garde la carte qui mène au Fjord. Vous y voyez le même symbole de sablier que sur les autres cartes.',
    [{ interlocuteur: 'La Mousse des galiotes', texte: 'Attendez la marée basse. Le passage apparaîtra.' }]),
  scene('atlas-05-sommet', 5, 'tour-des-corsaires', 'sommet', 'corsaires-4',
    'Le symbole du Sablier', 'Tour des Corsaires · Le pont du vaisseau fantôme',
    'La Barbe-Rousse vous confie sa carte, la vraie. Les fausses attirent les navires-prisons de la Chambre sur les rochers. Le symbole du sablier apparaît aussi sur les cartes des autres tours. Le Fjord conserve des archives qui pourraient expliquer ce signe.',
    [{ interlocuteur: 'La Barbe-Rousse', texte: 'Nous avons trouvé ce symbole partout. Les archives du Fjord vous donneront la réponse.' }]),

  scene('atlas-06-entree', 6, 'tour-du-fjord', 'entree', 'fjord-1',
    'Le pacte du Fjord', 'Tour du Fjord · Les archives de glace',
    'Au Fjord, les archives racontent un hiver où deux terres ont commencé à se rapprocher. Les gardiens ont fermé les routes pour protéger les habitants. La Valkyrie vous montre un vieux pacte : cette fermeture devait durer un seul hiver.',
    [{ interlocuteur: 'La Valkyrie du fjord', texte: 'Nous avons fermé les routes pour un seul hiver. Demandez au Maître pourquoi la porte est encore close.' }]),
  scene('atlas-06-sommet', 6, 'tour-du-fjord', 'sommet', 'fjord-4',
    'La machine du Fjord', 'Tour du Fjord · Le sommet des Neuf Hivers',
    'Le Maître des Neuf Hivers vous explique le pacte. Les gardiens ont utilisé le Sablier pour éloigner les terres. La machine devait s’arrêter après un hiver, mais elle a continué. Le jour de rouvrir la porte, il a eu peur. Les instructions ont été gravées dans la Tour du Soleil rouge. Les premières cartes, elles, dorment à la Nécropole.',
    [{ interlocuteur: 'Le Maître des Neuf Hivers', texte: 'Nous avons gagné du temps. Nous n’avons pas su arrêter le Sablier.' }]),

  scene('atlas-07-entree', 7, 'tour-du-soleil-rouge', 'entree', 'soleil-1',
    'Une route gravée', 'Tour du Soleil rouge · Le torii',
    'Dans la Tour du Soleil rouge, les flammes de Kagutsuchi révèlent des instructions gravées dans la pierre. Le Daimyō veut les suivre, mais le Kenshi l’avertit : une route gravée pour toujours pourrait devenir dangereuse.',
    [{ interlocuteur: 'Le Kenshi du torii', texte: 'Une route doit pouvoir changer si elle n’est plus sûre.' }]),
  scene('atlas-07-sommet', 7, 'tour-du-soleil-rouge', 'sommet', 'soleil-4',
    'Deux chemins sûrs', 'Tour du Soleil rouge · Le Mont Ardent',
    'Le Daimyō lit les instructions sous la cendre. Elles montrent deux chemins possibles entre les mêmes terres. La machine peut donc laisser un choix au lieu de fermer toutes les routes. Celui qui a gravé ces lignes n’a pas signé. Les archives du Corbeau gardent peut-être son nom.',
    [{ interlocuteur: 'Le Daimyō du Soleil rouge', texte: 'J’avais peur d’avoir deux chemins. J’aurais dû avoir peur de n’en avoir qu’un.' }]),

  scene('atlas-08-entree', 8, 'tour-de-la-necropole', 'entree', 'necropole-1',
    'Les cartes anciennes', 'Tour de la Nécropole · Les cryptes de basalte',
    'La Nécropole garde douze cartes dessinées avant la Dérive. Elles montrent toutes les routes entre les terres. Mais chaque nuit, une carte disparaît de son étui. Celle qui pèse vous rappelle qu’aucun souverain ne doit posséder toutes les cartes.',
    [{ interlocuteur: 'Celle qui pèse', texte: 'Une carte montre un passage. Elle ne donne à personne le droit de le posséder.' }]),
  scene('atlas-08-sommet', 8, 'tour-de-la-necropole', 'sommet', 'necropole-4',
    'Le nom effacé', 'Tour de la Nécropole · Le tribunal d’ébène',
    'La Dévoreuse des âmes vous laisse la dernière carte, avec douze marques et un espace vide. Le vide a été laissé exprès : chaque terre doit pouvoir choisir sa route. Un nom a été effacé sur la carte. Les archives du Corbeau peuvent vous aider à le retrouver.',
    [{ interlocuteur: 'Celle qui pèse', texte: 'Le blanc n’est pas une erreur. Il laisse une place au choix.' }]),

  scene('atlas-09-entree', 9, 'tour-du-corbeau', 'entree', 'corbeau-1',
    'Le nom dans la neige', 'Tour du Corbeau · Le seuil des neuf nuits',
    'Dans la Tour du Corbeau, la neige devient noire autour d’un nom effacé. Le Maître des corbeaux retrouve ce nom dans les archives : L’Oublié, le premier cartographe. Il a effacé l’emplacement de la Tour Oubliée sur ses cartes.',
    [{ interlocuteur: 'La Vigie des neuf nuits', texte: 'Son nom a été effacé, mais ses cartes sont encore là.' }]),
  scene('atlas-09-sommet', 9, 'tour-du-corbeau', 'sommet', 'corbeau-4',
    'Le premier cartographe', 'Tour du Corbeau · Le Cercle des corbeaux',
    'Le Maître des corbeaux vous révèle la vérité. L’Oublié a construit le Sablier pour empêcher les terres de se heurter. Il a fait effacer son nom et caché la Tour Oubliée pour qu’aucun roi ne prenne la clé. Le Sablier renversé est la tour qui abrite la machine.',
    [{ interlocuteur: 'Le Maître des corbeaux', texte: 'Il voulait protéger les terres. Mais la machine a fini par les isoler.' }]),

  scene('atlas-10-entree', 10, 'tour-du-sablier-renverse', 'entree', 'sablier-1',
    'La tour à l’envers', 'Tour du Sablier renversé · Le cadran inversé',
    'La Tour du Sablier renversé abrite la machine. Ses cadrans montrent les routes qu’elle ouvre et celles qu’elle ferme. Les mêmes signes apparaissent sur les cartes des douze terres : la machine agit partout.',
    [{ interlocuteur: 'La Dame aux ailes d’or', texte: 'Pour être sûre, elle ferme même les routes sans danger.' }]),
  scene('atlas-10-sommet', 10, 'tour-du-sablier-renverse', 'sommet', 'sablier-7',
    'Pourquoi les routes bougent', 'Tour du Sablier renversé · Le dernier sablier',
    'Au dernier étage, le Sablier explique son travail : il éloigne les terres quand elles se rapprochent. Chaque maître lui a demandé de fermer une route. Comme il ne sait pas reconnaître une route sûre, il les a toutes fermées. Une carte cachée indique où trouver L’Oublié et la clé pour changer cette règle.',
    [{ interlocuteur: 'Le Sablier', texte: 'Je peux ouvrir ou fermer les routes. Je ne sais pas choisir lesquelles sont sûres.' }]),

  scene('atlas-11-entree', 11, 'tour-oubliee', 'entree', 'oubliee-1',
    'La tour cachée', 'Tour Oubliée · Le blanc entre les terres',
    'La Tour Oubliée n’apparaît sur aucune carte. L’Oublié l’a cachée pour que personne ne prenne la clé du Sablier. Le Fossoyeur sans nom vous ouvre la porte. Au sommet, le premier cartographe vous attend.',
    [{ interlocuteur: 'Le Fossoyeur sans nom', texte: 'La tour est cachée, pas détruite. La carte vous a montré où chercher.' }]),
  scene('atlas-11-sommet', 11, 'tour-oubliee', 'sommet', 'oubliee-6',
    'La clé du Sablier', 'Tour Oubliée · Le dernier nom',
    'Vous rencontrez L’Oublié. Il a construit le Sablier après une collision entre deux terres. La machine devait fonctionner un hiver, mais elle ne s’est pas arrêtée seule. Il avait la clé, et il n’a jamais osé s’en servir. Il vous la confie et vous demande de réunir les dirigeants.',
    [{ interlocuteur: 'L’Oublié', texte: 'Je voulais protéger Veyra. J’ai laissé la machine décider à notre place.' }]),

  scene('atlas-12-entree', 12, 'tour-des-souverains', 'entree', 'souverains-1',
    'Les six souverains', 'Tour des Souverains · La salle des pactes',
    'À la Tour des Souverains, six dirigeants vous attendent. Ils veulent tous protéger leurs terres, mais ne sont pas d’accord : certains veulent rouvrir les routes, d’autres garder les frontières fermées. La clé permet de changer le Sablier. Il faut choisir une règle que tous peuvent accepter.',
    [{ interlocuteur: 'Le Daimyō aux six couronnes', texte: 'La clé vous donne le pouvoir de changer la machine. Elle ne vous donne pas le droit de décider pour tous.' }]),
  scene('atlas-12-denouement', 12, 'tour-des-souverains', 'sommet', 'souverains-6',
    'Le choix des terres', 'Tour des Souverains · Le dernier seuil',
    'Vous avez trouvé la clé et réuni les six dirigeants. Le Sablier attend une nouvelle règle. Vous pouvez ouvrir des routes sûres, choisies ensemble, ou garder les frontières fermées tout en partageant alertes et aide. Les douze terres doivent décider de leur avenir.',
    [
      { interlocuteur: 'Vous', texte: 'Une route doit aider les gens, pas donner du pouvoir à un seul roi.' },
      { interlocuteur: 'L’Atlas', texte: 'Le choix est clair. À vous de tracer la suite.' },
    ],
    { question: 'Que faire des routes entre les douze terres ?', options: fins }),

  // Épilogue jouable : les deux choix de Veyra restent acquis; ils ouvrent
  // ensuite la même expédition, racontée au fil des quatre tours IA-only.
  scene('expedition-13-entree', 13, 'tour-de-la-sylve', 'entree', 'sylve-1',
    'Le débarquement', 'Monde sauvage · La côte inconnue',
    'Après le choix des douze terres, les six souverains ont respecté le pacte d’expédition. Le cartographe pose le pied sur une côte inconnue et ajoute le débarquement à son Atlas. Des racines fraîches montent de la plage vers la forêt : le premier chemin conduit à la Sylve.',
    [{ interlocuteur: 'Le cartographe', texte: 'La côte est derrière nous. Je vais marquer chaque étape jusqu’aux eaux intérieures.' }]),
  scene('expedition-13-sommet', 13, 'tour-de-la-sylve', 'sommet', 'sylve-3',
    'La mémoire des racines', 'Monde sauvage · La Sylve des Anciens',
    'Au sommet de la Sylve, l’Ancien des frondaisons confirme que ces pistes existaient avant le débarquement. Veyra reconnaît dans les racines une route naturelle, vivante et sans couronne. Une trace rouge coupe pourtant la clairière et s’enfonce sous la canopée.',
    [{ interlocuteur: 'L’Ancien des frondaisons', texte: 'La forêt garde les chemins. Elle n’appartient à personne.' }]),
  scene('expedition-14-entree', 14, 'tour-des-predateurs', 'entree', 'predateurs-1',
    'La piste rouge', 'Monde sauvage · La Canopée',
    'La piste mène dans une canopée traversée de griffures. Les meutes occupent les passages étroits et chassent tout intrus. Les souverains avancent ensemble, sans quitter les repères que le cartographe vient de poser.',
    [{ interlocuteur: 'La Chasseuse des épines', texte: 'La piste est à nous. Si vous la suivez, la meute vous trouvera.' }]),
  scene('expedition-14-sommet', 14, 'tour-des-predateurs', 'sommet', 'predateurs-3',
    'Le passage du Tyran', 'Monde sauvage · Le territoire des prédateurs',
    'Le Tyran de la canopée finit par céder le passage. Au-delà de son territoire, la piste descend vers un réseau d’eaux intérieures. Les traces ne forment pas une route tracée par le Sablier : elles suivent le mouvement des troupeaux.',
    [{ interlocuteur: 'Le Tyran de la canopée', texte: 'Passez. Le gué appartient à ceux qui savent le traverser.' }]),
  scene('expedition-15-entree', 15, 'tour-des-colosses', 'entree', 'colosses-1',
    'Le gué des colosses', 'Monde sauvage · Les eaux intérieures',
    'La piste atteint un gué gardé par des troupeaux cuirassés. Les colosses barrent l’accès au cœur du territoire, mais leurs déplacements dessinent une voie entre les roseaux, les fougères et les eaux calmes.',
    [{ interlocuteur: 'Le Veilleur de la rive intérieure', texte: 'Le troupeau ouvre le gué à son rythme. N’essayez pas de le forcer.' }]),
  scene('expedition-15-sommet', 15, 'tour-des-colosses', 'sommet', 'colosses-3',
    'Le chemin du retour', 'Monde sauvage · Le cœur intérieur',
    'Au cœur du territoire, le Roi des colosses révèle une ancienne voie qui rejoint la côte. Le cartographe relie enfin le débarquement aux eaux intérieures sur son Atlas. Au large, une dernière tour émerge des récifs : le sanctuaire des Marées.',
    [{ interlocuteur: 'Le Roi des colosses forestiers', texte: 'Le chemin est ouvert. Emportez la carte, pas le territoire.' }]),
  scene('expedition-16-entree', 16, 'tour-des-marees', 'entree', 'marees-1',
    'La tour du large', 'Monde sauvage · Le sanctuaire des Marées',
    'La voie des colosses rejoint la côte orientale. Une tour dressée au milieu des récifs garde les passages marins. Sous ses arches, des carapaces anciennes et des bancs venimeux veillent sur le sanctuaire.',
    [{ interlocuteur: 'La Vigie des récifs', texte: 'La mer ouvre ses routes à ceux qui respectent ses gardiens.' }]),
  scene('expedition-16-sommet', 16, 'tour-des-marees', 'sommet', 'marees-3',
    'Le pacte des marées', 'Monde sauvage · La route du retour',
    'Le Léviathan apaise les courants. L’Atlas relie désormais la forêt, le gué et les récifs. L’expédition peut rentrer sans effacer les routes de Veyra ni revendiquer cette terre : le passage restera partagé avec les gardiens du large.',
    [{ interlocuteur: 'Le Léviathan des marées', texte: 'Tracez une route, pas une frontière. La mer ne se possède pas.' }]),
]);

const scenesParId = new Map(RPG_CONQUETE_RECIT_SCENES.map((entree) => [entree.id, entree]));
const toursParId = new Map(RPG_CONQUETE_TOURS.map((tour, index) => [tour.id, { tour, index }]));

function etagesVaincus(progression) {
  return new Set(Array.isArray(progression?.etagesVaincus) ? progression.etagesVaincus : []);
}

function tourEstTerminee(tour, gagnees) {
  return tour.etages.length > 0 && tour.etages.every((etage) => gagnees.has(etage.id));
}

/** Les tours historiques suivent leurs objets ; l’expédition suit les étapes
 * explicites déclarées par ses quatre tours. Une tour déjà commencée reste
 * rejouable, y compris avec une sauvegarde ancienne. */
function tourEstOuverte(tourId, gagnees) {
  const tour = toursParId.get(tourId)?.tour;
  if (!tour) return false;
  if (tourEstTerminee(tour, gagnees)) return true;
  const sauvage = RPG_TOUR_SAUVAGE_TOURS.find((entree) => entree.id === tourId);
  if (sauvage) {
    // Une ancienne sauvegarde garde l'accès aux tours déjà commencées.
    if (sauvage.etages.some((etage) => gagnees.has(etage.id))) return true;
    const requis = toursParId.get(sauvage.deblocage?.tour)?.tour;
    return Boolean(requis && tourEstTerminee(requis, gagnees));
  }
  return tourOuverteParObjets(tourId, [...gagnees]);
}

export function conqueteSceneEstDisponible(scene, progression) {
  if (!scene) return false;
  const gagnees = etagesVaincus(progression);
  const tour = toursParId.get(scene.tourId)?.tour;
  if (!tour) return false;
  if (scene.moment === 'entree') return tourEstOuverte(scene.tourId, gagnees);
  return tourEstTerminee(tour, gagnees);
}

/** Les scènes à lire avant celle-ci : entrée avant sommet, objets gagnés dans
 * les parcours à carrefours, puis sommet de la tour précédente en expédition. */
function scenesPrealables(scene) {
  if (scene.moment !== 'entree') {
    return RPG_CONQUETE_RECIT_SCENES.filter((autre) => autre.moment === 'entree' && autre.tourId === scene.tourId);
  }
  const sauvage = RPG_TOUR_SAUVAGE_TOURS.find((entree) => entree.id === scene.tourId);
  const prerequis = objetDeTour(scene.tourId)?.requiert
    ?? (sauvage?.deblocage?.tour ? [sauvage.deblocage.tour] : []);
  return RPG_CONQUETE_RECIT_SCENES.filter((autre) => autre.moment === 'sommet' && prerequis.includes(autre.tourId));
}

function sceneEstLisible(scene, lues, progression) {
  return !lues.includes(scene.id) && conqueteSceneEstDisponible(scene, progression)
    && scenesPrealables(scene).every((autre) => lues.includes(autre.id));
}

export function conqueteRecitVide() {
  return { version: 1, scenesVues: [], choixFin: null, choixTours: {}, gardiensVus: [] };
}

/**
 * Ne conserve que les scènes dont tout le début a été lu : une sauvegarde trafiquée ne
 * peut pas révéler un dénouement sans avoir lu les scènes et conquis les tours.
 */
export function normaliserRecitConquete(value, progression = {}) {
  const demandees = new Set(Array.isArray(value?.scenesVues) ? value.scenesVues : []);
  const gagnees = etagesVaincus(progression);
  const etatParScene = { ...progression, etagesVaincus: [...gagnees] };
  const scenesVues = [];
  for (const entree of RPG_CONQUETE_RECIT_SCENES) {
    if (!demandees.has(entree.id) || !sceneEstLisible(entree, scenesVues, etatParScene)) continue;
    if (entree.choixFinal) {
      const choix = entree.choixFinal.options.some((option) => option.id === value?.choixFin) ? value.choixFin : null;
      if (!choix) continue;
    }
    scenesVues.push(entree.id);
  }
  const finVue = scenesVues.includes('atlas-12-denouement');
  const choixFin = finVue && entreeFinConnue(value?.choixFin) ? value.choixFin : null;
  return { version: 1, scenesVues, choixFin, ...normaliserEnquetes(value, gagnees) };
}

/** Un choix de tour attend sa conquête ; un gardien entendu doit exister. */
function normaliserEnquetes(value, gagnees) {
  const choixTours = {};
  for (const { tour } of toursParId.values()) {
    const optionId = value?.choixTours?.[tour.id];
    if (optionDuChoixTour(tour.id, optionId) && tourEstTerminee(tour, gagnees)) choixTours[tour.id] = optionId;
  }
  const entendus = Array.isArray(value?.gardiensVus) ? value.gardiensVus : [];
  return { choixTours, gardiensVus: [...new Set(entendus)].filter((etageId) => gardienDeLEnquete(etageId)).sort() };
}

/** Enregistre le choix du sommet, une seule fois. La scène du sommet compte
 * alors comme lue si elle est la prochaine de la chronique. */
export function choisirDansTour(progression, tourId, optionId) {
  const recit = normaliserRecitConquete(progression?.recitConquete, progression);
  if (recit.choixTours[tourId]) return recit;
  const choisi = normaliserRecitConquete({ ...recit, choixTours: { ...recit.choixTours, [tourId]: optionId } }, progression);
  if (!choisi.choixTours[tourId]) return recit;
  const sommet = RPG_CONQUETE_RECIT_SCENES.find((entree) => entree.tourId === tourId && entree.moment === 'sommet');
  return lireSceneConquete({ ...progression, recitConquete: choisi }, sommet?.id);
}

export function entendreGardien(progression, etageId) {
  const recit = normaliserRecitConquete(progression?.recitConquete, progression);
  return normaliserRecitConquete({ ...recit, gardiensVus: [...recit.gardiensVus, etageId] }, progression);
}

function entreeFinConnue(id) {
  return fins.some((option) => option.id === id);
}

export function sceneConqueteParId(id) {
  return scenesParId.get(id) ?? null;
}

/** La prochaine scène lisible, dans cette tour seulement si `tourId` est donné. */
export function prochaineSceneConquete(progression, tourId = null) {
  const { scenesVues } = normaliserRecitConquete(progression?.recitConquete, progression);
  return RPG_CONQUETE_RECIT_SCENES.find((entree) => (!tourId || entree.tourId === tourId)
    && sceneEstLisible(entree, scenesVues, progression)) ?? null;
}

/** Marque un fragment lisible comme lu, ou clôt le récit avec un choix valide. */
export function lireSceneConquete(progression, sceneId, choixFin = null) {
  const recit = normaliserRecitConquete(progression?.recitConquete, progression);
  const suivante = sceneConqueteParId(sceneId);
  if (!suivante || !sceneEstLisible(suivante, recit.scenesVues, progression)) return recit;
  if (suivante.choixFinal && !suivante.choixFinal.options.some((option) => option.id === choixFin)) return recit;
  return {
    ...recit,
    scenesVues: RPG_CONQUETE_RECIT_SCENES.map(({ id }) => id).filter((id) => id === sceneId || recit.scenesVues.includes(id)),
    choixFin: suivante.choixFinal ? choixFin : recit.choixFin,
  };
}

export function resumeRecitConquete(progression) {
  const recit = normaliserRecitConquete(progression?.recitConquete, progression);
  const lisible = prochaineSceneConquete(progression);
  return {
    lues: recit.scenesVues.length,
    total: RPG_CONQUETE_RECIT_SCENES.length,
    terminee: recit.scenesVues.length === RPG_CONQUETE_RECIT_SCENES.length && Boolean(recit.choixFin),
    prochaine: lisible ?? RPG_CONQUETE_RECIT_SCENES.find(({ id }) => !recit.scenesVues.includes(id)) ?? null,
    disponible: Boolean(lisible),
    choixFin: recit.choixFin,
  };
}

export function fusionnerRecitsConquete(local, distant, progression) {
  const localNormalise = normaliserRecitConquete(local, progression);
  const distantNormalise = normaliserRecitConquete(distant, progression);
  const choixFin = localNormalise.choixFin ?? distantNormalise.choixFin;
  return normaliserRecitConquete({
    // Deux appareils ont pu prendre chacun une route différente.
    scenesVues: [...localNormalise.scenesVues, ...distantNormalise.scenesVues],
    choixFin,
    choixTours: { ...distantNormalise.choixTours, ...localNormalise.choixTours },
    gardiensVus: [...distantNormalise.gardiensVus, ...localNormalise.gardiensVus],
  }, progression);
}
