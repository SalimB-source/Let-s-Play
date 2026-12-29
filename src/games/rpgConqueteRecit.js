import { RPG_CONQUETE_TOURS } from './rpgStoryTours.js';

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
    'Le Grand Horloger vous montre la première carte. Elle mène au Souk. Une note dit que les chemins changent toujours à la même heure. Ce n’est pas un hasard : quelque chose les déplace.',
    [{ interlocuteur: 'Le Grand Horloger', texte: 'Je connais l’heure. Je ne sais pas qui déplace les routes.' }]),

  scene('atlas-02-entree', 2, 'tour-du-souk', 'entree', 'souk-1',
    'La carte du Souk', 'Tour du Souk · Les étals',
    'Au Souk, les voyageurs doivent payer pour emprunter certaines routes. La Reine des étals garde une carte ancienne. Le Marchand de sable vous aide à la retrouver, mais la Gardienne des ksour protège sa porte. Vous devez convaincre la Reine que la carte servira à tous.',
    [{ interlocuteur: 'Le Marchand de sable', texte: 'Quand une route disparaît, seuls les plus riches peuvent encore voyager.' }]),
  scene('atlas-02-sommet', 2, 'tour-du-souk', 'sommet', 'souk-4',
    'La route en boucle', 'Tour du Souk · Le grand marché',
    'La Reine vous montre son registre. Une cargaison arrive au même étal chaque jour, mais n’atteint jamais le port. Sa route tourne en rond. Sur la carte, le prochain chemin mène au désert.',
    [{ interlocuteur: 'La Reine des étals', texte: 'La cargaison repart toujours du même endroit. Elle n’arrive jamais.' }]),

  scene('atlas-03-entree', 3, 'tour-des-sables', 'entree', 'sables-1',
    'Les traces répétées', 'Tour des Sables · La mer de dunes',
    'Dans le désert, vous retrouvez les mêmes traces à plusieurs endroits. Le Dernier Fennec vous guide vers le cadran du Zénith. Il sait que la route se répète, mais il ignore pourquoi.',
    [{ interlocuteur: 'Le Dernier Fennec', texte: 'Les mêmes traces reviennent toujours. Ne perds pas le chemin de vue.' }]),
  scene('atlas-03-sommet', 3, 'tour-des-sables', 'sommet', 'sables-3',
    'La route qui recommence', 'Tour des Sables · Le Zénith',
    'L’Horloger du Zénith compare la carte et son cadran. À la même heure, la route revient à son point de départ. Ce n’est pas le temps qui recule : les chemins changent de place. Une vieille carte indique un passage sous la mer.',
    [{ interlocuteur: 'L’Horloger du Zénith', texte: 'Le cadran ne remonte pas le temps. Il montre quand la route bouge.' }]),

  scene('atlas-04-entree', 4, 'tour-des-abysses', 'entree', 'abysses-1',
    'La carte sous la mer', 'Tour des Abysses · Les citernes basses',
    'Le Pêcheur de perles trouve une carte dans une coquille. Elle montre un chemin sous la mer, entre le Souk et la côte. La Nageuse des puits repère un courant qui suit cette route. Le Sonneur d’écume entend une cloche au loin.',
    [{ interlocuteur: 'Le Pêcheur de perles', texte: 'Cette carte peut nous conduire jusqu’à l’autre rive.' }]),
  scene('atlas-04-sommet', 4, 'tour-des-abysses', 'sommet', 'abysses-4',
    'La cloche du port', 'Tour des Abysses · L’abîme',
    'Le Dévoreur de l’abîme vous rend la carte. La cloche vient du port des Corsaires. Elle sonne quand la marée découvre le passage. Vous savez maintenant comment rejoindre l’autre rive.',
    [{ interlocuteur: 'Le Dévoreur de l’abîme', texte: 'Le passage est sûr à marée basse. La carte n’est pas perdue.' }]),

  scene('atlas-05-entree', 5, 'tour-des-corsaires', 'entree', 'corsaires-1',
    'Les routes des Corsaires', 'Tour des Corsaires · Les chenaux de la Régence',
    'Les Corsaires connaissent les passages de la mer. La Mousse des galiotes vous indique le bon moment pour traverser. La Barbe-Rousse garde la carte qui mène au Fjord. Vous y voyez le même symbole de sablier que sur les autres cartes.',
    [{ interlocuteur: 'La Mousse des galiotes', texte: 'Attendez la marée basse. Le passage apparaîtra.' }]),
  scene('atlas-05-sommet', 5, 'tour-des-corsaires', 'sommet', 'corsaires-4',
    'Le symbole du Sablier', 'Tour des Corsaires · Le pont du vaisseau fantôme',
    'La Barbe-Rousse vous confie sa carte. Le symbole du sablier apparaît aussi sur les cartes des autres tours. Le Fjord conserve des archives qui pourraient expliquer ce signe.',
    [{ interlocuteur: 'La Barbe-Rousse', texte: 'Nous avons trouvé ce symbole partout. Les archives du Fjord vous donneront la réponse.' }]),

  scene('atlas-06-entree', 6, 'tour-du-fjord', 'entree', 'fjord-1',
    'Le pacte du Fjord', 'Tour du Fjord · Les archives de glace',
    'Au Fjord, les archives racontent un hiver où deux terres ont commencé à se rapprocher. Les gardiens ont fermé les routes pour protéger les habitants. La Valkyrie vous montre un vieux pacte : cette fermeture devait durer un seul hiver.',
    [{ interlocuteur: 'La Valkyrie du fjord', texte: 'Nous avons fermé les routes pour un temps. Nous ne savons plus comment les rouvrir.' }]),
  scene('atlas-06-sommet', 6, 'tour-du-fjord', 'sommet', 'fjord-4',
    'La machine du Fjord', 'Tour du Fjord · Le sommet des Neuf Hivers',
    'Le Maître des Neuf Hivers vous explique le pacte. Les gardiens ont utilisé le Sablier pour éloigner les terres. La machine devait s’arrêter après un hiver, mais elle a continué. Les instructions ont été gravées dans la Tour du Soleil rouge.',
    [{ interlocuteur: 'Le Maître des Neuf Hivers', texte: 'Nous avons gagné du temps. Nous n’avons pas su arrêter le Sablier.' }]),

  scene('atlas-07-entree', 7, 'tour-du-soleil-rouge', 'entree', 'soleil-1',
    'Une route gravée', 'Tour du Soleil rouge · Le torii',
    'Dans la Tour du Soleil rouge, les flammes de Kagutsuchi révèlent des instructions gravées dans la pierre. Le Daimyō veut les suivre, mais le Kenshi l’avertit : une route gravée pour toujours pourrait devenir dangereuse.',
    [{ interlocuteur: 'Le Kenshi du torii', texte: 'Une route doit pouvoir changer si elle n’est plus sûre.' }]),
  scene('atlas-07-sommet', 7, 'tour-du-soleil-rouge', 'sommet', 'soleil-4',
    'Deux chemins sûrs', 'Tour du Soleil rouge · Le Mont Ardent',
    'Le Daimyō lit les instructions sous la cendre. Elles montrent deux chemins possibles entre les mêmes terres. La machine peut donc laisser un choix au lieu de fermer toutes les routes. Les premières cartes sont conservées dans la Nécropole.',
    [{ interlocuteur: 'Le Daimyō du Soleil rouge', texte: 'La carte propose deux chemins. Les habitants choisiront le bon.' }]),

  scene('atlas-08-entree', 8, 'tour-de-la-necropole', 'entree', 'necropole-1',
    'Les cartes anciennes', 'Tour de la Nécropole · Les cryptes de basalte',
    'Dans la Nécropole, vous trouvez des cartes dessinées avant la Dérive. Elles montrent que les douze terres étaient reliées par plusieurs routes. Celle qui pèse vous rappelle qu’aucun souverain ne doit posséder toutes les cartes.',
    [{ interlocuteur: 'Celle qui pèse', texte: 'Une carte montre un passage. Elle ne donne à personne le droit de le posséder.' }]),
  scene('atlas-08-sommet', 8, 'tour-de-la-necropole', 'sommet', 'necropole-4',
    'Le nom effacé', 'Tour de la Nécropole · Le tribunal d’ébène',
    'La Dévoreuse des âmes vous montre une carte avec douze marques et un espace vide. Le vide a été laissé exprès : chaque terre doit pouvoir choisir sa route. Un nom a été effacé sur la carte. Les archives du Corbeau peuvent vous aider à le retrouver.',
    [{ interlocuteur: 'Celle qui pèse', texte: 'Le blanc n’est pas une erreur. Il laisse une place au choix.' }]),

  scene('atlas-09-entree', 9, 'tour-du-corbeau', 'entree', 'corbeau-1',
    'Le nom dans la neige', 'Tour du Corbeau · Le seuil des neuf nuits',
    'Dans la Tour du Corbeau, la neige devient noire autour d’un nom effacé. Le Maître des corbeaux retrouve ce nom dans les archives : L’Oublié, le premier cartographe. Il a effacé l’emplacement de la Tour Oubliée sur ses cartes.',
    [{ interlocuteur: 'La Vigie des neuf nuits', texte: 'Son nom a été effacé, mais ses cartes sont encore là.' }]),
  scene('atlas-09-sommet', 9, 'tour-du-corbeau', 'sommet', 'corbeau-4',
    'Le premier cartographe', 'Tour du Corbeau · Le Cercle des corbeaux',
    'Le Maître des corbeaux vous révèle la vérité. L’Oublié a construit le Sablier pour empêcher les terres de se heurter. Il a caché son nom et l’emplacement de la Tour Oubliée pour qu’aucun roi ne prenne la clé. Le Sablier renversé est la tour qui abrite la machine.',
    [{ interlocuteur: 'Le Maître des corbeaux', texte: 'Il voulait protéger les terres. Mais la machine a fini par les isoler.' }]),

  scene('atlas-10-entree', 10, 'tour-du-sablier-renverse', 'entree', 'sablier-1',
    'La tour à l’envers', 'Tour du Sablier renversé · Le cadran inversé',
    'La Tour du Sablier renversé abrite la machine. Ses cadrans montrent les routes qu’elle ouvre et celles qu’elle ferme. Les mêmes signes apparaissent sur les cartes des douze terres : la machine agit partout.',
    [{ interlocuteur: 'La Dame aux ailes d’or', texte: 'Pour être sûre, elle ferme même les routes sans danger.' }]),
  scene('atlas-10-sommet', 10, 'tour-du-sablier-renverse', 'sommet', 'sablier-7',
    'Pourquoi les routes bougent', 'Tour du Sablier renversé · Le dernier sablier',
    'Au dernier étage, le Sablier explique son travail : il éloigne les terres quand elles se rapprochent. Mais il ne sait pas reconnaître une route sûre. Il ferme tous les passages. Une carte cachée indique où trouver L’Oublié et la clé pour changer cette règle.',
    [{ interlocuteur: 'Le Sablier', texte: 'Je peux ouvrir ou fermer les routes. Je ne sais pas choisir lesquelles sont sûres.' }]),

  scene('atlas-11-entree', 11, 'tour-oubliee', 'entree', 'oubliee-1',
    'La tour cachée', 'Tour Oubliée · Le blanc entre les terres',
    'La Tour Oubliée n’apparaît sur aucune carte. L’Oublié l’a cachée pour que personne ne prenne la clé du Sablier. Le Fossoyeur sans nom vous ouvre la porte. Au sommet, le premier cartographe vous attend.',
    [{ interlocuteur: 'Le Fossoyeur sans nom', texte: 'La tour est cachée, pas détruite. La carte vous a montré où chercher.' }]),
  scene('atlas-11-sommet', 11, 'tour-oubliee', 'sommet', 'oubliee-6',
    'La clé du Sablier', 'Tour Oubliée · Le dernier nom',
    'Vous rencontrez L’Oublié. Il a construit le Sablier après qu’une collision a failli détruire deux terres. La machine devait fonctionner un hiver, mais elle ne s’est pas arrêtée seule. Il a caché la clé pour qu’aucun roi ne décide de l’avenir des routes. Il vous la confie et vous demande de réunir les dirigeants.',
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
  // ensuite la même expédition, racontée au fil des trois tours IA-only.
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
    'Au cœur du territoire, le Roi des colosses révèle une ancienne voie qui rejoint la côte. Le cartographe relie enfin le débarquement aux eaux intérieures sur son Atlas. L’expédition peut rentrer sans effacer les routes de Veyra ni revendiquer cette terre.',
    [{ interlocuteur: 'Le Roi des colosses forestiers', texte: 'Le chemin est ouvert. Emportez la carte, pas le territoire.' }]),
]);

const scenesParId = new Map(RPG_CONQUETE_RECIT_SCENES.map((entree) => [entree.id, entree]));
const toursParId = new Map(RPG_CONQUETE_TOURS.map((tour, index) => [tour.id, { tour, index }]));

function etagesVaincus(progression) {
  return new Set(Array.isArray(progression?.etagesVaincus) ? progression.etagesVaincus : []);
}

function tourEstTerminee(tour, gagnees) {
  return tour.etages.length > 0 && tour.etages.every((etage) => gagnees.has(etage.id));
}

function tourEstOuverte(tourId, progression, gagnees) {
  const entree = toursParId.get(tourId);
  if (!entree) return false;
  const { tour, index } = entree;
  if (tourEstTerminee(tour, gagnees)) return true;
  const requisId = tour.deblocage?.tour;
  if (requisId) {
    const requis = toursParId.get(requisId)?.tour;
    return Boolean(requis && tourEstTerminee(requis, gagnees));
  }
  if (index === 0) return true;
  const precedente = RPG_CONQUETE_TOURS[index - 1];
  return Boolean(precedente && tourEstTerminee(precedente, gagnees));
}

export function conqueteSceneEstDisponible(scene, progression) {
  if (!scene) return false;
  const gagnees = etagesVaincus(progression);
  const tour = toursParId.get(scene.tourId)?.tour;
  if (!tour) return false;
  if (scene.moment === 'entree') return tourEstOuverte(scene.tourId, progression, gagnees);
  return tourEstTerminee(tour, gagnees);
}

export function conqueteRecitVide() {
  return { version: 1, scenesVues: [], choixFin: null };
}

/**
 * Ne conserve que le préfixe narratif cohérent : une sauvegarde trafiquée ne
 * peut pas révéler un dénouement sans avoir lu les scènes et conquis les tours.
 */
export function normaliserRecitConquete(value, progression = {}) {
  const demandees = new Set(Array.isArray(value?.scenesVues) ? value.scenesVues : []);
  const gagnees = etagesVaincus(progression);
  const etatParScene = { ...progression, etagesVaincus: [...gagnees] };
  const scenesVues = [];
  for (const entree of RPG_CONQUETE_RECIT_SCENES) {
    if (!demandees.has(entree.id) || !conqueteSceneEstDisponible(entree, etatParScene)) break;
    if (entree.choixFinal) {
      const choix = entree.choixFinal.options.some((option) => option.id === value?.choixFin) ? value.choixFin : null;
      if (!choix) break;
    }
    scenesVues.push(entree.id);
  }
  const finVue = scenesVues.includes('atlas-12-denouement');
  const choixFin = finVue && entreeFinConnue(value?.choixFin) ? value.choixFin : null;
  return { version: 1, scenesVues, choixFin };
}

function entreeFinConnue(id) {
  return fins.some((option) => option.id === id);
}

export function sceneConqueteParId(id) {
  return scenesParId.get(id) ?? null;
}

export function prochaineSceneConquete(progression) {
  const recit = normaliserRecitConquete(progression?.recitConquete, progression);
  const suivante = RPG_CONQUETE_RECIT_SCENES[recit.scenesVues.length] ?? null;
  return conqueteSceneEstDisponible(suivante, progression) ? suivante : null;
}

export function sceneVerrouilleeConquete(progression) {
  const recit = normaliserRecitConquete(progression?.recitConquete, progression);
  return RPG_CONQUETE_RECIT_SCENES[recit.scenesVues.length] ?? null;
}

/** Marque le prochain fragment comme lu, ou clôt le récit avec un choix valide. */
export function lireSceneConquete(progression, sceneId, choixFin = null) {
  const recit = normaliserRecitConquete(progression?.recitConquete, progression);
  const suivante = RPG_CONQUETE_RECIT_SCENES[recit.scenesVues.length] ?? null;
  if (!suivante || suivante.id !== sceneId || !conqueteSceneEstDisponible(suivante, progression)) return recit;
  if (suivante.choixFinal && !suivante.choixFinal.options.some((option) => option.id === choixFin)) return recit;
  return {
    version: 1,
    scenesVues: [...recit.scenesVues, suivante.id],
    choixFin: suivante.choixFinal ? choixFin : recit.choixFin,
  };
}

export function resumeRecitConquete(progression) {
  const recit = normaliserRecitConquete(progression?.recitConquete, progression);
  const suivante = RPG_CONQUETE_RECIT_SCENES[recit.scenesVues.length] ?? null;
  return {
    lues: recit.scenesVues.length,
    total: RPG_CONQUETE_RECIT_SCENES.length,
    terminee: recit.scenesVues.length === RPG_CONQUETE_RECIT_SCENES.length && Boolean(recit.choixFin),
    prochaine: suivante,
    disponible: conqueteSceneEstDisponible(suivante, progression),
    choixFin: recit.choixFin,
  };
}

export function fusionnerRecitsConquete(local, distant, progression) {
  const localNormalise = normaliserRecitConquete(local, progression);
  const distantNormalise = normaliserRecitConquete(distant, progression);
  const principal = localNormalise.scenesVues.length >= distantNormalise.scenesVues.length
    ? localNormalise : distantNormalise;
  const choixFin = localNormalise.choixFin ?? distantNormalise.choixFin;
  return normaliserRecitConquete({ ...principal, choixFin }, progression);
}
