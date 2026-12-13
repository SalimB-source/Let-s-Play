import { RPG_STORY_TOURS } from './rpgStoryTours.js';

/**
 * Le récit de la Conquête : L'Atlas des douze seuils.
 *
 * Les Tours et les étages sont le parcours jouable ; les scènes ne créent
 * aucun duel, deck, coût ou verrou supplémentaire. Une ouverture se révèle
 * quand sa tour est accessible, une scène de sommet quand elle est conquise.
 */
export const RPG_CONQUETE_RECIT_ID = 'atlas-des-douze-seuils';
export const RPG_CONQUETE_RECIT_TITRE = 'L’Atlas des douze seuils';
export const RPG_CONQUETE_RECIT_MONDE = 'Les Marches de Veyra';
export const RPG_CONQUETE_RECIT_PROMESSE = 'Douze tours. Une carte qui se réécrit. À vous de décider ce qu’une route relie.';

const scene = (id, chapitre, tourId, moment, etageId, titre, lieu, narration, dialogues = [], choixFinal = null) => Object.freeze({
  id, chapitre, tourId, moment, etageId, titre, lieu, narration,
  dialogues: Object.freeze(dialogues.map((ligne) => Object.freeze(ligne))),
  choixFinal: choixFinal ? Object.freeze(choixFinal) : null,
});

const fins = Object.freeze([
  Object.freeze({
    id: 'relier',
    titre: 'Relier les seuils',
    consequence: 'Partager l’Atlas et ouvrir des passages convenus. Les Marches restent distinctes ; aucune n’est absorbée par une autre.',
    epilogue: 'Les gardiens tracent ensemble les routes et chacun garde la clef de son seuil. Pour la première fois, l’Atlas montre des chemins que personne ne possède seul. Les voyageurs peuvent partir sans que leur terre cesse d’être la leur.',
  }),
  Object.freeze({
    id: 'preserver',
    titre: 'Préserver les seuils',
    consequence: 'Garder les frontières séparées, mais relier les tours par des signaux et des accords de secours.',
    epilogue: 'L’Atlas reste composé de douze feuilles distinctes. Les gardiens y ajoutent des signaux : chaque Marché peut avertir les autres quand la Dérive approche, sans ouvrir sa frontière. On ne confond plus la prudence avec l’oubli.',
  }),
]);

export const RPG_CONQUETE_RECIT_FINS = fins;

export const RPG_CONQUETE_RECIT_SCENES = Object.freeze([
  scene('atlas-01-entree', 1, 'tour-des-listes', 'entree', 'listes-1',
    'Le trait sans nord', 'Tour des Listes · Le répertoire',
    'Veyra est un monde de douze Marches reliées par des tours. La Dérive déplace les routes sur les cartes, parfois d’un bord du monde à l’autre. Votre Atlas est vierge, sauf un trait pâle qui mène au répertoire des passages stables. Pour obtenir le premier azimut, il faut le gagner selon la Loi du Passage : un duel ouvre la voie, personne n’est condamné.',
    [
      { interlocuteur: 'Vous', texte: 'Je ne veux pas posséder cette route. Je veux comprendre pourquoi elle disparaît.' },
      { interlocuteur: 'L’Atlas', texte: 'Alors demandez le passage.' },
    ]),
  scene('atlas-01-sommet', 1, 'tour-des-listes', 'sommet', 'listes-5',
    'Le premier azimut', 'Tour des Listes · Le cadran supérieur',
    'Au sommet, le Grand Horloger remet la planche d’azimut. Son registre ne recense pas des voyageurs : il conserve des directions que la Dérive a déplacées. Douze traits ont été barrés à la même heure ; un seul reste lisible, celui qui traverse les étals du Souk.',
    [{ interlocuteur: 'Le Grand Horloger', texte: 'Je peux garder une route. Je ne peux pas l’empêcher de bouger.' }]),

  scene('atlas-02-entree', 2, 'tour-du-souk', 'entree', 'souk-1',
    'Le prix d’un passage', 'Tour du Souk · Les étals suspendus',
    'Au Souk, une route se négocie comme une denrée rare. Le Marchand de sable tient le premier repère de cuivre ; la Gardienne des ksour défend les portes de pierre, tandis que le Djinn du tournant veut que toute transaction se règle à sa manière. La Reine des étals détient la carte qui manque à votre Atlas.',
    [{ interlocuteur: 'Le Marchand de sable', texte: 'Une route vaut ce que les autres sont prêts à risquer pour la suivre.' }]),
  scene('atlas-02-sommet', 2, 'tour-du-souk', 'sommet', 'souk-4',
    'La cargaison immobile', 'Tour du Souk · Le grand marché',
    'La Reine des étals rend le repère, mais garde le manifeste d’une cargaison qui arrive au même étal à chaque marée. L’encre décrit un port noyé, une dune rouge, puis une heure qui recommence. La prochaine ligne de l’Atlas pointe vers la Tour des Sables.',
    [{ interlocuteur: 'La Reine des étals', texte: 'Le commerce tourne. Cette cargaison, elle, n’a jamais avancé.' }]),

  scene('atlas-03-entree', 3, 'tour-des-sables', 'entree', 'sables-1',
    'La distance qui se replie', 'Tour des Sables · La mer de dunes',
    'Dans les ergs, la même empreinte réapparaît à deux jours de marche d’intervalle. Le Dernier Fennec connaît les chemins que le vent efface ; l’Ifrit garde le passage vers le cadran du Zénith. Ici, la carte ne perd pas seulement le nord : elle semble raccourcir le trajet chaque fois que vous avancez.',
    [{ interlocuteur: 'Le Dernier Fennec', texte: 'Ne suivez pas mes traces. Vérifiez si elles sont bien les vôtres.' }]),
  scene('atlas-03-sommet', 3, 'tour-des-sables', 'sommet', 'sables-3',
    'L’heure qui revient', 'Tour des Sables · Le Zénith',
    'L’Horloger du Zénith vous laisse lire son cadran. Il ne compte ni les heures ni les cycles : son aiguille revient exactement à la même encoche chaque fois que deux routes approchent l’une de l’autre. Sous le verre, une seconde ligne plonge dans les Abysses.',
    [{ interlocuteur: 'L’Horloger du Zénith', texte: 'Je ne remonte pas le temps. Je maintiens une porte fermée.' }]),

  scene('atlas-04-entree', 4, 'tour-des-abysses', 'entree', 'abysses-1',
    'Les coordonnées noyées', 'Tour des Abysses · Les citernes basses',
    'Le Pêcheur de perles remonte des coordonnées gravées sur des coquilles. La Nageuse des puits connaît les courants silencieux ; le Sonneur d’écume entend une cloche sous le fond. Les repères noyés ne désignent pas des épaves, mais les entrées d’une route que la surface a oubliée.',
    [{ interlocuteur: 'Le Pêcheur de perles', texte: 'La mer ne garde rien. Elle le déplace jusqu’à ce qu’on sache où regarder.' }]),
  scene('atlas-04-sommet', 4, 'tour-des-abysses', 'sommet', 'abysses-4',
    'Le son sous le fond', 'Tour des Abysses · L’abîme',
    'Le Dévoreur de l’abîme rend la dernière perle, intacte. Lorsque vous la posez sur l’Atlas, les coordonnées des Abysses et celles du Souk s’alignent. Une cloche répond depuis la côte : les Corsaires connaissent la marée qui relie les deux.',
    [{ interlocuteur: 'Le Dévoreur de l’abîme', texte: 'Ce qui coule n’est pas perdu. Mais ce qui remonte change de rive.' }]),

  scene('atlas-05-entree', 5, 'tour-des-corsaires', 'entree', 'corsaires-1',
    'Le manifeste des marées', 'Tour des Corsaires · Les chenaux de la Régence',
    'Les manifestes des Corsaires cartographient les passages par marée plutôt que par distance. La Mousse des galiotes surveille le chenal ; le Négociant des rançons garde les comptes, et le Raïs commande la flotte. Tout converge vers la Barbe-Rousse et un pli scellé qui porte douze encoches.',
    [{ interlocuteur: 'La Mousse des galiotes', texte: 'Les routes maritimes ne mentent pas. Ceux qui les impriment, parfois.' }]),
  scene('atlas-05-sommet', 5, 'tour-des-corsaires', 'sommet', 'corsaires-4',
    'La lettre aux neuf entailles', 'Tour des Corsaires · Le pont du vaisseau fantôme',
    'La Barbe-Rousse vous cède le pli. Ce n’est pas un ordre d’abordage, mais une lettre de passage : neuf entailles y désignent le Fjord. Au revers, un sceau de sable porte toujours la même marque, comme si chaque tour recevait ses instructions d’une seule horloge.',
    [{ interlocuteur: 'La Barbe-Rousse', texte: 'Une lettre de marque ouvre une route. Elle ne décide pas qui la mérite.' }]),

  scene('atlas-06-entree', 6, 'tour-du-fjord', 'entree', 'fjord-1',
    'Le serment des Neuf Hivers', 'Tour du Fjord · Les archives de glace',
    'La Garde du fjord barre l’accès aux archives où les Neuf Hivers ont gravé leurs serments. La Meute des neiges et la Valkyrie défendent chacune une version du pacte. Le Maître des Neuf Hivers seul sait pourquoi les premières cartes portent une date d’hiver, puis neuf années de silence.',
    [{ interlocuteur: 'La Valkyrie du fjord', texte: 'Un serment ne protège pas une frontière. Il protège ceux qui doivent la traverser.' }]),
  scene('atlas-06-sommet', 6, 'tour-du-fjord', 'sommet', 'fjord-4',
    'La frontière consentie', 'Tour du Fjord · Le sommet des Neuf Hivers',
    'Le Maître des Neuf Hivers vous montre la première clause du pacte : deux Marches s’étaient rapprochées sans accord, et leurs paysages avaient commencé à se confondre. Les gardiens ont figé les passages, le temps de trouver une carte qui ne soit la propriété d’aucun souverain. La prochaine piste mène au feu rouge.',
    [{ interlocuteur: 'Le Maître des Neuf Hivers', texte: 'Nous avons gelé la route. Nous n’avons jamais juré de la garder gelée pour toujours.' }]),

  scene('atlas-07-entree', 7, 'tour-du-soleil-rouge', 'entree', 'soleil-1',
    'La braise du tracé', 'Tour du Soleil rouge · Le torii',
    'À la Tour du Soleil rouge, le feu de Kagutsuchi peut fixer une direction sur le papier sans que la Dérive l’efface. Mais une ligne brûlée ne se corrige pas. L’Ashigaru du guet vous oppose sa lance avant que le Rōnin et le Kenshi ne vous laissent approcher du Daimyō.',
    [{ interlocuteur: 'Le Kenshi du torii', texte: 'Un tracé durable n’est pas nécessairement un tracé juste.' }]),
  scene('atlas-07-sommet', 7, 'tour-du-soleil-rouge', 'sommet', 'soleil-4',
    'La cendre comme boussole', 'Tour du Soleil rouge · Le Mont Ardent',
    'Le Daimyō du Soleil rouge pose une cendre vive sur la carte, sans la brûler. Un passage s’y dessine, puis se divise en deux routes sûres. Sous leurs croisements, une gravure funéraire indique qu’il existe des cartes plus anciennes que le pacte des Neuf Hivers.',
    [{ interlocuteur: 'Le Daimyō du Soleil rouge', texte: 'La flamme peut tracer une route. Elle ne peut pas choisir à votre place.' }]),

  scene('atlas-08-entree', 8, 'tour-de-la-necropole', 'entree', 'necropole-1',
    'Les cartes de pierre', 'Tour de la Nécropole · Les cryptes de basalte',
    'Les tombeaux de la Nécropole ne gardent pas des trésors, mais des cartes gravées avant l’invention du cadran. L’Ouvrier du natron protège les cryptes basses ; le Chacal du seuil surveille les caveaux, et Celle qui pèse vous attend devant la Balance des Heures.',
    [{ interlocuteur: 'Celle qui pèse', texte: 'Une carte témoigne d’un passage. Elle ne donne à personne le droit de le posséder.' }]),
  scene('atlas-08-sommet', 8, 'tour-de-la-necropole', 'sommet', 'necropole-4',
    'La marge volontaire', 'Tour de la Nécropole · Le tribunal d’ébène',
    'La Dévoreuse des âmes rend une plaque portant les douze sceaux. Il ne manque pas une treizième tour : il manque une marge, un espace non attribué autour de l’Atlas. Le vide a été laissé exprès. Dans la neige noire du Corbeau, quelqu’un en connaît la raison.',
    [{ interlocuteur: 'Celle qui pèse', texte: 'Une carte complète qui ne laisse aucune place au choix est une frontière déguisée.' }]),

  scene('atlas-09-entree', 9, 'tour-du-corbeau', 'entree', 'corbeau-1',
    'La neige noire', 'Tour du Corbeau · Le seuil des neuf nuits',
    'La neige noircit là où un nom a été retiré d’une carte. La Vigie des neuf nuits suit cette trace ; la Veilleuse au corbeau noir et la Valkyrie des neuf nuits gardent les archives du Maître des corbeaux. Celui-ci reconnaît le sceau que l’on a tenté d’effacer de l’Atlas.',
    [{ interlocuteur: 'La Vigie des neuf nuits', texte: 'Le blanc tombe partout. Le noir, lui, sait toujours où se poser.' }]),
  scene('atlas-09-sommet', 9, 'tour-du-corbeau', 'sommet', 'corbeau-4',
    'Le nom que la carte a perdu', 'Tour du Corbeau · Le Cercle des corbeaux',
    'Le Maître des corbeaux identifie l’empreinte : celle du premier Traceur, appelé l’Oublié. Il s’est retiré de toutes les cartes pour empêcher qu’une seule main ne possède les douze routes. Le Sablier renversé conserve le mécanisme qui entretient cette séparation.',
    [{ interlocuteur: 'Le Maître des corbeaux', texte: 'L’Oublié n’a pas disparu. Il a refusé qu’on le transforme en destination.' }]),

  scene('atlas-10-entree', 10, 'tour-du-sablier-renverse', 'entree', 'sablier-1',
    'L’escalier à rebours', 'Tour du Sablier renversé · Le cadran inversé',
    'Les sept étages du Sablier renversé recomposent les styles des tours déjà franchies. La Dame aux ailes d’or, Kagutsuchi, Jörmungandr et les maîtres des autres couleurs défendent chacun une version du même mécanisme. Ici, les couloirs descendent quand l’Atlas croit monter.',
    [{ interlocuteur: 'La Dame aux ailes d’or', texte: 'Vous appelez cela revenir en arrière. Nous appelons cela empêcher la chute.' }]),
  scene('atlas-10-sommet', 10, 'tour-du-sablier-renverse', 'sommet', 'sablier-7',
    'Le gardien de la boucle', 'Tour du Sablier renversé · Le dernier sablier',
    'Au dernier palier, le Sablier révèle la fonction de la boucle : il renverse les routes chaque fois que deux Marches risquent de se confondre sans l’avoir choisi. Il n’a pas provoqué la Dérive ; il en a fait une prison pour éviter une collision. Sur sa face cachée, la marge volontaire de l’Atlas indique une tour absente.',
    [{ interlocuteur: 'Le Sablier', texte: 'Je ne vous ai pas volé la carte. Je l’ai pliée avant qu’elle ne déchire le monde.' }]),

  scene('atlas-11-entree', 11, 'tour-oubliee', 'entree', 'oubliee-1',
    'La tour hors-carte', 'Tour Oubliée · Le blanc entre les Marches',
    'Aucune route ne mène à la Tour Oubliée : elle apparaît dans la marge laissée vide. Le Fossoyeur sans nom garde la première salle ; la Dame aux crocs, Bou Jeloud, Aïcha Kandicha et Teryel défendent les étages que les anciennes cartes ont rayés. Au sommet, l’Oublié vous attend sans sceau à réclamer.',
    [{ interlocuteur: 'Le Fossoyeur sans nom', texte: 'Ce qui n’est pas dessiné n’est pas forcément inaccessible.' }]),
  scene('atlas-11-sommet', 11, 'tour-oubliee', 'sommet', 'oubliee-6',
    'La place de l’inconnu', 'Tour Oubliée · Le dernier nom',
    'L’Oublié n’a pas voulu effacer les Marches : il a effacé sa propre signature du premier Atlas. Une carte sans marge devient un ordre ; une carte sans passage devient une cage. Il vous confie le repère vierge et vous laisse décider si la prochaine route sera partagée ou seulement surveillée.',
    [{ interlocuteur: 'L’Oublié', texte: 'Ne me remettez pas sur la carte. Laissez-y la place de quelqu’un que vous ne connaissez pas encore.' }]),

  scene('atlas-12-entree', 12, 'tour-des-souverains', 'entree', 'souverains-1',
    'Les six couronnes', 'Tour des Souverains · La salle des pactes',
    'Au sommet du parcours, six souverains défendent six façons de garder une frontière. Salem, la Dame de l’Hiver, le Souverain de l’Éclipse, Bakunawa, la Dévoreuse et le Daimyo ne contestent pas votre carte : ils refusent qu’une seule voix décide de ce qu’elle relie. Six duels, six réponses, puis votre décision.',
    [{ interlocuteur: 'Le Daimyo aux six couronnes', texte: 'Vous avez obtenu le passage. Il vous reste à dire ce qu’il signifie.' }]),
  scene('atlas-12-denouement', 12, 'tour-des-souverains', 'sommet', 'souverains-6',
    'La carte à venir', 'Tour des Souverains · Le dernier seuil',
    'Les douze sceaux reposent autour de la marge vierge. Vous avez traversé les tours sans en devenir propriétaire. Les six couronnes acceptent que la dernière ligne soit tracée selon votre décision : des Marches reliées par des accords, ou des seuils séparés capables de s’avertir et de s’entraider.',
    [
      { interlocuteur: 'Vous', texte: 'Une route peut unir des terres sans les confondre.' },
      { interlocuteur: 'L’Atlas', texte: 'La dernière ligne vous appartient. La décision, elle, se partage.' },
    ],
    { question: 'Quel avenir tracez-vous pour les douze Marches ?', options: fins }),
]);

const scenesParId = new Map(RPG_CONQUETE_RECIT_SCENES.map((entree) => [entree.id, entree]));
const toursParId = new Map(RPG_STORY_TOURS.map((tour, index) => [tour.id, { tour, index }]));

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
  const precedente = RPG_STORY_TOURS[index - 1];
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
  const finVue = scenesVues.at(-1) === 'atlas-12-denouement';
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
