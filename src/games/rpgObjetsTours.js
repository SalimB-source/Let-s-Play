import { RPG_STORY_TOURS } from './rpgStoryTours.js';

/**
 * Les objets des tours : chaque maître vaincu en remet un, et les tours
 * suivantes les réclament. Deux carrefours laissent choisir sa route (Sables
 * ou Abysses, Soleil rouge ou Nécropole), puis demandent les deux objets.
 *
 * Un objet n'est jamais enregistré : il se déduit des étages vaincus. Une
 * sauvegarde ancienne possède donc d'office ceux de ses tours terminées. Il
 * ne dépend pas des choix du sommet et ne donne aucun bonus en duel.
 */
const objet = (tourId, id, nom, texte, requiert = []) => Object.freeze({ tourId, id, nom, texte, requiert: Object.freeze(requiert) });

/** `requiert` : les tours dont il faut l'objet pour entrer dans `tourId`. */
export const RPG_OBJETS_TOURS = Object.freeze([
  objet('tour-des-listes', 'lampe', 'La Lampe de la Souffleuse',
    'À sa lumière, l’encre grattée réapparaît.'),
  objet('tour-du-souk', 'sceau-reine', 'Le Sceau de la Reine',
    'Les gardes s’écartent devant lui, au désert comme au port.', ['tour-des-listes']),
  objet('tour-des-sables', 'aiguille', 'L’Aiguille du Zénith',
    'Elle tremble quand une route va bouger.', ['tour-du-souk']),
  objet('tour-des-abysses', 'conque', 'La Conque du Dévoreur',
    'Elle répète la cloche engloutie quand la mer se referme.', ['tour-du-souk']),
  objet('tour-des-corsaires', 'carte', 'La Vraie Carte de la Barbe-Rousse',
    'La seule carte juste de la côte. Un sablier marque son coin.', ['tour-des-sables', 'tour-des-abysses']),
  objet('tour-du-fjord', 'sceau-hivers', 'Le Sceau des Neuf Hivers',
    'Le sceau du pacte. Les anciens gardiens le reconnaissent.', ['tour-des-corsaires']),
  objet('tour-du-soleil-rouge', 'braise', 'La Braise du Mont Ardent',
    'Elle fait fondre la neige noire, même celle qui cache un nom.', ['tour-du-fjord']),
  objet('tour-de-la-necropole', 'empreinte', 'L’Empreinte du nom gratté',
    'Un relevé au charbon. Il manque un nom, mais sa forme est là.', ['tour-du-fjord']),
  objet('tour-du-corbeau', 'plume', 'La Plume du corbeau sans nom',
    'Elle pointe toujours vers celui que le corbeau attend.', ['tour-du-soleil-rouge', 'tour-de-la-necropole']),
  objet('tour-du-sablier-renverse', 'grain', 'Le Grain suspendu',
    'La machine a cessé de le faire tomber. Il montre ce que les cartes cachent.', ['tour-du-corbeau']),
  objet('tour-oubliee', 'cle', 'La Clé du Sablier',
    'L’Oublié n’a jamais osé la tourner. Il vous la confie.', ['tour-du-corbeau', 'tour-du-sablier-renverse']),
  objet('tour-des-souverains', 'regle', 'La Règle de Veyra',
    'Douze terres, une table, une nouvelle règle pour la machine.', ['tour-oubliee']),
]);

const PAR_TOUR = new Map(RPG_OBJETS_TOURS.map((entree) => [entree.tourId, entree]));
const TOURS = new Map(RPG_STORY_TOURS.map((tour) => [tour.id, tour]));

export function objetDeTour(tourId) {
  return PAR_TOUR.get(tourId) ?? null;
}

/** L'image détourée de l'objet (voir scripts/generate-objets-tours.mjs). */
export function imageObjetTour(entree, baseUrl = '/') {
  return `${baseUrl}sablier-conquete/objets/${entree.id}.webp`;
}

function tourConquise(tourId, etagesVaincus) {
  const tour = TOURS.get(tourId);
  return Boolean(tour?.etages.length) && tour.etages.every((etage) => etagesVaincus.includes(etage.id));
}

/**
 * L'objet est gagné quand tous les étages de sa tour sont vaincus. Une
 * sauvegarde plus ancienne que les objets a pu entrer plus loin sans lui : une
 * tour déjà entamée prouve que le joueur avait le droit d'y être.
 */
export function objetEstGagne(tourId, etagesVaincus = []) {
  return tourConquise(tourId, etagesVaincus) || toursOuvertesPar(tourId)
    .some((tour) => tour.etages.some((etage) => etagesVaincus.includes(etage.id)) || objetEstGagne(tour.id, etagesVaincus));
}

/** Les objets que cette tour réclame, avec `gagne` pour chacun. */
export function objetsRequis(tourId, etagesVaincus = []) {
  return (PAR_TOUR.get(tourId)?.requiert ?? [])
    .map((id) => ({ ...PAR_TOUR.get(id), gagne: objetEstGagne(id, etagesVaincus) }));
}

/** Les tours que cet objet aide à ouvrir. */
export function toursOuvertesPar(tourId) {
  return RPG_OBJETS_TOURS.filter((entree) => entree.requiert.includes(tourId)).map((entree) => TOURS.get(entree.tourId));
}

/** La tour est ouverte si ses objets sont réunis. Entamée, elle le reste. */
export function tourOuverteParObjets(tourId, etagesVaincus = []) {
  if (!PAR_TOUR.has(tourId)) return false;
  return objetsRequis(tourId, etagesVaincus).every((entree) => entree.gagne);
}

/** La dernière règle de la machine est celle que le joueur a choisie. */
const TEXTES_REGLE = Object.freeze({
  relier: 'Les routes s’ouvrent là où les douze terres le décident ensemble.',
  preserver: 'Les routes restent fermées, mais aucune terre n’appelle plus en vain.',
});

/** Les douze objets, avec `gagne` pour chacun. */
export function objetsDuJoueur(progression) {
  const regle = TEXTES_REGLE[progression?.recitConquete?.choixFin];
  return RPG_OBJETS_TOURS.map((entree) => ({
    ...entree,
    ...(entree.id === 'regle' && regle ? { texte: regle } : {}),
    gagne: objetEstGagne(entree.tourId, progression?.etagesVaincus),
  }));
}

const enListe = (noms) => new Intl.ListFormat('fr').format(noms);

/** Ce que l'objet vient de changer : les tours ouvertes, ou ce qui manque encore. */
export function effetObjet(tourId, etagesVaincus = []) {
  const tours = toursOuvertesPar(tourId).map((tour) => ({ tour, manquants: objetsRequis(tour.id, etagesVaincus).filter((entree) => !entree.gagne) }));
  const ouvertes = tours.filter(({ manquants }) => !manquants.length).map(({ tour }) => tour.nom);
  if (ouvertes.length) return `Il vous ouvre ${enListe(ouvertes)}.`;
  // La plus proche d'abord : celle à qui il manque le moins d'objets.
  const proche = tours.sort((a, b) => a.manquants.length - b.manquants.length)[0];
  if (!proche) return 'Votre Atlas est complet.';
  const { nom, tourId: ou } = proche.manquants[0];
  return `Pour ouvrir ${proche.tour.nom}, il vous manque encore ${nom[0].toLowerCase()}${nom.slice(1)}, à gagner dans ${TOURS.get(ou).nom}.`;
}
