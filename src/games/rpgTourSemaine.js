/**
 * La Tour de la semaine : trois gardiens, une règle spéciale, un butin.
 *
 * Elle change chaque lundi (heure du joueur) et se déduit de la date seule :
 * tout le monde affronte la même, sans serveur ni tirage à sauvegarder. Les
 * douze maîtres de tour se relaient au sommet, les sept règles aussi ; la même
 * affiche ne revient qu'après 84 semaines.
 *
 * Les gardiens viennent de la Conquête, avec leur deck, mais leur pacte et leur
 * niveau d'IA sont ceux de la semaine : la difficulté reste stable d'un lundi à
 * l'autre. Ces étages ne comptent jamais dans la progression de la Conquête ;
 * les victoires vivent dans le portefeuille (`etagesSemaine`), avec leur gain.
 *
 * L'identifiant d'un étage porte sa semaine (`semaine:2026-12-21:2`) : un duel
 * commencé le dimanche soir paie encore après minuit.
 */
import { RPG_REGLES_SEMAINE } from './rpgReglesSemaine.js';
import { RPG_STORY_TOURS, etageHistoireParId, prochainEtage } from './rpgStoryTours.js';
import { illustrationEtageTour } from './rpgEtageMiniature.js';
import { graineNumerique, rngSeme, tirerParmi } from './rpgHasard.js';

export const RPG_TOUR_SEMAINE_ID = 'tour-de-la-semaine';
/** La tour à conquérir pour ouvrir celle de la semaine. */
export const RPG_TOUR_SEMAINE_PREREQUIS = 'tour-des-listes';

/** Première victoire de la semaine sur chaque étage, puis butin du sommet. */
export const GAINS_SEMAINE = Object.freeze({ etages: Object.freeze([40, 60, 80]), butin: 240 });
export const TOTAL_SEMAINE = GAINS_SEMAINE.etages.reduce((somme, gain) => somme + gain, GAINS_SEMAINE.butin);

const PALIERS = Object.freeze([
  { puissance: 3, niveau: 'normale', atouts: null },
  { puissance: 7, niveau: 'veilleur', atouts: { pv: 5 } },
  { puissance: 11, niveau: 'sablier', atouts: { pv: 10 } },
]);

const JOUR_MS = 86_400_000;
const FORMAT_ID = /^semaine:(\d{4}-\d{2}-\d{2}):([1-3])$/;
/** Dix semaines de victoires : de quoi fusionner deux appareils, sans enfler. */
const VICTOIRES_MAX = 30;

const deuxChiffres = (n) => String(n).padStart(2, '0');

/** Le lundi de la semaine en cours, en date locale `AAAA-MM-JJ`. */
export function semaineCourante(horloge = Date.now()) {
  const date = new Date(horloge);
  const lundi = new Date(date.getFullYear(), date.getMonth(), date.getDate() - (date.getDay() + 6) % 7);
  return `${lundi.getFullYear()}-${deuxChiffres(lundi.getMonth() + 1)}-${deuxChiffres(lundi.getDate())}`;
}

/** Rang de la semaine depuis le lundi 5 janvier 1970, ou `null` si la date
 * n'existe pas ou n'est pas un lundi. */
function rangSemaine(semaine) {
  const instant = Date.parse(`${semaine}T00:00:00Z`);
  const rang = (instant / JOUR_MS - 4) / 7;
  return Number.isInteger(rang) && rang >= 0 && new Date(instant).toISOString().startsWith(semaine) ? rang : null;
}

const tours = new Map();

/** La tour d'une semaine donnée, toujours la même pour une même date. */
export function tourDeLaSemaine(semaine = semaineCourante()) {
  if (tours.has(semaine)) return tours.get(semaine);
  const rang = rangSemaine(semaine);
  if (rang === null) return null;
  // Cinq et douze sont premiers entre eux : douze sommets en douze semaines.
  const tourSommet = RPG_STORY_TOURS[(rang * 5) % RPG_STORY_TOURS.length];
  const rng = rngSeme(graineNumerique(`sablier-tour-semaine:${semaine}`));
  const autres = RPG_STORY_TOURS.filter((tour) => tour !== tourSommet && tour.id !== RPG_TOUR_SEMAINE_PREREQUIS);
  const tourUn = tirerParmi(autres, rng);
  const tourDeux = tirerParmi(autres.filter((tour) => tour !== tourUn), rng);
  const gardiens = [
    tirerParmi(tourUn.etages.slice(0, -1), rng),
    tirerParmi(tourDeux.etages.slice(0, -1), rng),
    tourSommet.etages.at(-1),
  ];
  const tour = Object.freeze({
    id: RPG_TOUR_SEMAINE_ID,
    nom: 'La Tour de la semaine',
    semaine,
    regle: RPG_REGLES_SEMAINE[rang % RPG_REGLES_SEMAINE.length],
    /** La tour dont elle emprunte la silhouette et la peinture. */
    monument: tourSommet.id,
    miniature: tourSommet.miniature,
    etages: Object.freeze(gardiens.map((gardien, index) => Object.freeze({
      id: `semaine:${semaine}:${index + 1}`,
      source: gardien.id,
      nom: gardien.nom,
      fonction: gardien.fonction,
      note: gardien.note,
      deck: gardien.deck,
      avatar: illustrationEtageTour(gardien),
      puissance: PALIERS[index].puissance,
      ia: { ...gardien.ia, niveau: PALIERS[index].niveau },
      ...(PALIERS[index].atouts ? { atouts: PALIERS[index].atouts } : {}),
      ...(gardien.boss ? { boss: gardien.boss } : {}),
    }))),
  });
  tours.set(semaine, tour);
  return tour;
}

/** Un étage de la semaine : `{ tour, etage, index }`, comme en Conquête. */
export function etageSemaineParId(etageId) {
  const lecture = FORMAT_ID.exec(typeof etageId === 'string' ? etageId : '');
  const tour = lecture && tourDeLaSemaine(lecture[1]);
  if (!tour) return null;
  const index = Number(lecture[2]) - 1;
  return { tour, etage: tour.etages[index], index };
}

/** Tout étage qu'un duel peut porter : la Conquête, puis la semaine. */
export const etageJouableParId = (etageId) => etageHistoireParId(etageId) ?? etageSemaineParId(etageId);

export function prochainEtageJouable(etageId) {
  const fiche = etageSemaineParId(etageId);
  return fiche ? fiche.tour.etages[fiche.index + 1] ?? null : prochainEtage(etageId);
}

/** Les victoires gardées au portefeuille : connues, uniques, les plus récentes. */
export function normaliserEtagesSemaine(value) {
  return [...new Set(Array.isArray(value) ? value : [])]
    .filter((id) => etageSemaineParId(id)).sort().slice(-VICTOIRES_MAX);
}

/** Un étage s'ouvre quand le précédent est tombé cette semaine-là. */
export function etageSemaineOuvert(etageId, etagesSemaine = []) {
  const fiche = etageSemaineParId(etageId);
  return Boolean(fiche) && (fiche.index === 0 || (etagesSemaine ?? []).includes(fiche.tour.etages[fiche.index - 1].id));
}

/** `{ total, vaincus, prochainId, complete }`, la forme des tours de Conquête. */
export function resumeTourSemaine(tour, etagesSemaine = []) {
  const prochain = tour.etages.find((etage) => !(etagesSemaine ?? []).includes(etage.id)) ?? null;
  const vaincus = prochain ? tour.etages.indexOf(prochain) : tour.etages.length;
  return { total: tour.etages.length, vaincus, prochainId: prochain?.id ?? null, complete: !prochain };
}

/** Ce que paie la première victoire : l'étage, et le butin au sommet. */
export function gainsEtageSemaine(etageId) {
  const fiche = etageSemaineParId(etageId);
  if (!fiche) return { etage: 0, butin: 0 };
  return {
    etage: GAINS_SEMAINE.etages[fiche.index],
    butin: fiche.index === fiche.tour.etages.length - 1 ? GAINS_SEMAINE.butin : 0,
  };
}

/** Ce qui reste à gagner cette semaine, butin du sommet compris. */
export function creditsRestantsSemaine(tour, etagesSemaine = []) {
  return tour.etages
    .filter((etage) => !(etagesSemaine ?? []).includes(etage.id))
    .reduce((somme, etage) => { const { etage: gain, butin } = gainsEtageSemaine(etage.id); return somme + gain + butin; }, 0);
}

/** Son entrée sur la carte de Conquête, de la même forme que les autres tours. */
export function entreeCarteSemaine(tour, etagesSemaine = []) {
  const resume = resumeTourSemaine(tour, etagesSemaine);
  return { tour, resume, ouverte: true, terminee: resume.complete, gains: { reste: creditsRestantsSemaine(tour, etagesSemaine) } };
}
