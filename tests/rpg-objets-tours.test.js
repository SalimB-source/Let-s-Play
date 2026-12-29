import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { RPG_OBJETS_TOURS, effetObjet, imageObjetTour, objetEstGagne, objetsDuJoueur, tourOuverteParObjets } from '../src/games/rpgObjetsTours.js';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { fusionnerProgressionHistoire, marquerChoixTour, marquerSceneConqueteLue, normaliserProgressionHistoire, tourEstDebloquee } from '../src/games/rpgStory.js';
import { RPG_CONQUETE_RECIT_SCENES, prochaineSceneConquete, resumeRecitConquete } from '../src/games/rpgConqueteRecit.js';
import { RPG_ENQUETES_TOURS } from '../src/games/rpgEnqueteTours.js';

const IDS = RPG_STORY_TOURS.map((tour) => tour.id);
const etagesDe = (...ids) => RPG_STORY_TOURS.filter((tour) => ids.includes(tour.id)).flatMap((tour) => tour.etages.map((etage) => etage.id));
const ouvertes = (...ids) => IDS.filter((id) => tourOuverteParObjets(id, etagesDe(...ids)));
const lire = (progression, ...scenes) => scenes.reduce((etat, scene) => marquerSceneConqueteLue(etat, scene), progression);

test('un objet par tour, avec son image, réclamé seulement par des tours plus lointaines', () => {
  assert.deepEqual(RPG_OBJETS_TOURS.map((objet) => objet.tourId), IDS);
  for (const [rang, objet] of RPG_OBJETS_TOURS.entries()) {
    assert.ok(existsSync(new URL(`../public${imageObjetTour(objet)}`, import.meta.url)), objet.id);
    assert.ok(objet.requiert.every((id) => IDS.indexOf(id) >= 0 && IDS.indexOf(id) < rang), objet.id);
    assert.equal(objet.requiert.length === 0, rang === 0, 'seule la première tour est libre');
  }
});

test('deux carrefours : deux routes au choix, puis les deux objets', () => {
  const [listes, souk, sables, abysses, corsaires, fjord, soleil, necropole, corbeau] = IDS;
  assert.deepEqual(ouvertes(), [listes]);
  assert.deepEqual(ouvertes(listes, souk), [listes, souk, sables, abysses]);
  assert.ok(!ouvertes(listes, souk, abysses).includes(corsaires), 'il manque l’Aiguille');
  assert.ok(!ouvertes(listes, souk, sables).includes(corsaires), 'il manque la Conque');
  assert.ok(ouvertes(listes, souk, sables, abysses).includes(corsaires));
  const auFjord = [listes, souk, sables, abysses, corsaires, fjord];
  assert.deepEqual(ouvertes(...auFjord), [...auFjord, soleil, necropole]);
  assert.ok(!ouvertes(...auFjord, necropole).includes(corbeau));
  assert.ok(ouvertes(...auFjord, necropole, soleil).includes(corbeau));
  assert.match(effetObjet(souk, etagesDe(listes, souk)), /Tour des Sables et La Tour des Abysses/);
  assert.match(effetObjet(abysses, etagesDe(listes, souk, abysses)), /il vous manque encore l’Aiguille du Zénith, à gagner dans La Tour des Sables/);
});

test('une sauvegarde d’avant les objets garde chaque tour ouverte et reçoit ses objets', () => {
  const etages = RPG_STORY_TOURS.flatMap((tour) => tour.etages.map((etage) => ({ tour: tour.id, id: etage.id })));
  for (let n = 0; n <= etages.length; n += 1) {
    const vaincus = etages.slice(0, n).map(({ id }) => id);
    const finies = IDS.filter((id) => etagesDe(id).every((etage) => vaincus.includes(etage)));
    // L'ancienne règle : une tour s'ouvrait quand la précédente était finie.
    for (const id of IDS.slice(0, finies.length + 1)) assert.ok(tourOuverteParObjets(id, vaincus), `${n} étages : ${id}`);
    for (const id of finies) assert.ok(objetEstGagne(id, vaincus));
  }
  // Entrée plus loin avant l'ajout d'une tour : rien ne se referme.
  assert.ok(tourOuverteParObjets('tour-oubliee', etagesDe('tour-du-sablier-renverse')));
  assert.ok(tourOuverteParObjets('tour-du-corbeau', ['corbeau-1']));
});

test('le récit suit la route choisie, et deux appareils réunissent leurs lectures', () => {
  let depart = normaliserProgressionHistoire({ etagesVaincus: etagesDe('tour-des-listes', 'tour-du-souk') });
  depart = lire(depart, 'atlas-01-entree', 'atlas-01-sommet', 'atlas-02-entree', 'atlas-02-sommet');
  assert.equal(prochaineSceneConquete(depart).id, 'atlas-03-entree');
  assert.equal(prochaineSceneConquete(depart, 'tour-des-abysses').id, 'atlas-04-entree');

  const avec = (tour) => normaliserProgressionHistoire({ ...depart, etagesVaincus: [...depart.etagesVaincus, ...etagesDe(tour)] });
  const parAbysses = lire(avec('tour-des-abysses'), 'atlas-04-entree', 'atlas-04-sommet');
  assert.deepEqual(parAbysses.recitConquete.scenesVues.slice(-2), ['atlas-04-entree', 'atlas-04-sommet']);
  assert.deepEqual(normaliserProgressionHistoire(parAbysses), parAbysses, 'une route hors de l’ordre survit à la sauvegarde');
  assert.equal(resumeRecitConquete(parAbysses).prochaine.id, 'atlas-03-entree');
  assert.equal(lire(parAbysses, 'atlas-05-entree'), parAbysses, 'les Corsaires attendent les deux routes');

  const parSables = lire(avec('tour-des-sables'), 'atlas-03-entree', 'atlas-03-sommet');
  const { progression } = fusionnerProgressionHistoire(parAbysses, parSables);
  assert.equal(progression.recitConquete.scenesVues.length, 8);
  assert.ok(tourEstDebloquee(progression, 'tour-des-corsaires'));
  assert.equal(prochaineSceneConquete(progression).id, 'atlas-05-entree');
});

test('aucun choix fait dans une tour ne ferme une route, et la dernière règle suit la fin choisie', () => {
  let progression = normaliserProgressionHistoire({ etagesVaincus: etagesDe(...IDS) });
  for (const [tourId, enquete] of Object.entries(RPG_ENQUETES_TOURS)) {
    if (enquete.choix) progression = marquerChoixTour(progression, tourId, enquete.choix.options.at(-1).id);
  }
  assert.ok(IDS.every((id) => tourEstDebloquee(progression, id)));
  const texte = (choixFin) => objetsDuJoueur({ ...progression, recitConquete: { choixFin } }).at(-1).texte;
  assert.equal(new Set([texte(null), texte('relier'), texte('preserver')]).size, 3);
  assert.equal(RPG_CONQUETE_RECIT_SCENES.length, 30, 'la chronique inclut les six scènes de l’expédition');
});
