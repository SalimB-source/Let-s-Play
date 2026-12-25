import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import {
  RPG_ENQUETES_TOURS, echosDeScene, enqueteDeTour, epilogueAvecChoix, gardienDeLEnquete, indicesDeTour, tourAttendChoix,
} from '../src/games/rpgEnqueteTours.js';
import { RPG_CONQUETE_RECIT_SCENES } from '../src/games/rpgConqueteRecit.js';
import { RPG_STORY_DECORS, personnageEtage, poseHistoire } from '../src/games/rpgStoryCast.js';
import { RPG_STORY_TOURS, tourHistoireParId } from '../src/games/rpgStoryTours.js';
import {
  fusionnerProgressionHistoire, marquerChoixTour, marquerEtageVaincu, marquerGardienEntendu,
  marquerSceneConqueteLue, normaliserProgressionHistoire, progressionHistoireVide,
} from '../src/games/rpgStory.js';

const SOUK = 'tour-du-souk';
const finir = (progression, ...tourIds) => tourIds.flatMap((id) => tourHistoireParId(id).etages)
  .reduce((etat, etage) => marquerEtageVaincu(etat, etage.id), progression);
const soukFini = () => finir(progressionHistoireVide(), 'tour-des-listes', SOUK);

test('chaque enquête couvre tous les étages de sa tour, avec un gardien réel et ses images', () => {
  const scenes = new Set(RPG_CONQUETE_RECIT_SCENES.map((scene) => scene.id));
  assert.deepEqual(Object.keys(RPG_ENQUETES_TOURS), RPG_STORY_TOURS.map((tour) => tour.id), 'chaque tour a son énigme, dans l’ordre');
  for (const [tourId, enquete] of Object.entries(RPG_ENQUETES_TOURS)) {
    const tour = RPG_STORY_TOURS.find((entree) => entree.id === tourId);
    assert.deepEqual(Object.keys(enquete.gardiens), tour.etages.map((etage) => etage.id));
    for (const etage of tour.etages) {
      const gardien = gardienDeLEnquete(etage.id);
      assert.ok(gardien.avant.some((ligne) => ligne.interlocuteur === etage.nom), `${etage.nom} parle avant son duel`);
      assert.ok(gardien.battu && gardien.indice, `${etage.nom} laisse un indice`);
      if (gardien.peinture) {
        assert.ok(existsSync(new URL(`../public/${gardien.peinture}`, import.meta.url)), gardien.peinture);
        continue;
      }
      assert.equal(gardien.personnage, personnageEtage(etage.id));
      assert.ok(existsSync(new URL(`../public/${RPG_STORY_DECORS[gardien.decor].fichier}`, import.meta.url)));
      for (const situation of [null, 'duel', 'apres']) {
        const fichier = poseHistoire(gardien.personnage, situation).split('?')[0];
        assert.ok(existsSync(new URL(`../public${fichier}`, import.meta.url)), fichier);
      }
    }
    if (!enquete.choix) {
      assert.equal(tourId, 'tour-des-souverains', 'seul le dénouement remplace le choix d’une tour');
      continue;
    }
    const ordre = RPG_CONQUETE_RECIT_SCENES.map((scene) => scene.id);
    const sommet = RPG_CONQUETE_RECIT_SCENES.findIndex((scene) => scene.tourId === tourId && scene.moment === 'sommet');
    assert.ok(Object.keys(enquete.echos).length > 0, `${tourId} : le choix revient plus tard`);
    assert.ok(Object.keys(enquete.echos).every((id) => ordre.indexOf(id) > sommet), `${tourId} : l’écho suit le choix`);
    const options = enquete.choix.options.map((option) => option.id);
    assert.equal(options.length, 2);
    for (const [sceneId, echo] of [...Object.entries(enquete.echos), ['', enquete.epilogueFinal]]) {
      if (sceneId) assert.ok(scenes.has(sceneId), sceneId);
      assert.deepEqual(Object.keys(echo), options, 'chaque choix a sa conséquence');
    }
  }
  assert.equal(enqueteDeTour('tour-inconnue'), null);
});

test('les indices suivent les victoires et le choix attend la fin de la tour', () => {
  let progression = finir(progressionHistoireVide(), 'tour-des-listes');
  progression = marquerEtageVaincu(progression, 'souk-1');
  assert.deepEqual(indicesDeTour(SOUK, progression.etagesVaincus).map((indice) => indice.trouve), [true, false, false, false]);
  assert.equal(tourAttendChoix(SOUK, progression), false);
  assert.deepEqual(marquerChoixTour(progression, SOUK, 'taire').recitConquete.choixTours, {}, 'aucun choix avant le sommet');
  assert.equal(tourAttendChoix(SOUK, soukFini()), true);
  assert.equal(tourAttendChoix('tour-des-sables', soukFini()), false, 'une tour non finie n’attend rien');
  const toutFini = finir(progressionHistoireVide(), ...RPG_STORY_TOURS.map((tour) => tour.id));
  assert.equal(tourAttendChoix('tour-des-souverains', toutFini), false, 'le dénouement pose la dernière question');
});

test('le choix est définitif, lit la scène du sommet et survit aux lectures suivantes', () => {
  let progression = soukFini();
  for (const id of ['atlas-01-entree', 'atlas-01-sommet', 'atlas-02-entree']) progression = marquerSceneConqueteLue(progression, id);
  assert.deepEqual(marquerChoixTour(progression, SOUK, 'inconnu').recitConquete.choixTours, {});
  progression = marquerChoixTour(progression, SOUK, 'denoncer');
  assert.deepEqual(progression.recitConquete.choixTours, { [SOUK]: 'denoncer' });
  assert.equal(progression.recitConquete.scenesVues.at(-1), 'atlas-02-sommet');
  assert.equal(marquerChoixTour(progression, SOUK, 'taire').recitConquete.choixTours[SOUK], 'denoncer');
  progression = marquerSceneConqueteLue(progression, 'atlas-03-entree');
  assert.equal(progression.recitConquete.choixTours[SOUK], 'denoncer');
  assert.equal(tourAttendChoix(SOUK, progression), false);
});

test('un joueur qui n’a rien lu peut choisir sans débloquer de scène', () => {
  const progression = marquerChoixTour(soukFini(), SOUK, 'taire');
  assert.equal(progression.recitConquete.choixTours[SOUK], 'taire');
  assert.deepEqual(progression.recitConquete.scenesVues, []);
});

test('le choix change la suite de l’histoire, pas les victoires', () => {
  const avant = soukFini();
  assert.deepEqual(marquerChoixTour(avant, SOUK, 'taire').etagesVaincus, avant.etagesVaincus);
  assert.deepEqual(echosDeScene('atlas-03-entree', {}), []);
  assert.notDeepEqual(echosDeScene('atlas-03-entree', { [SOUK]: 'taire' }), echosDeScene('atlas-03-entree', { [SOUK]: 'denoncer' }));
  assert.equal(epilogueAvecChoix('Fin.', {}), 'Fin.');
  assert.match(epilogueAvecChoix('Fin.', { [SOUK]: 'denoncer' }), /^Fin\.\n\nAu Souk, un registre/);
  const tousLesChoix = Object.fromEntries(Object.entries(RPG_ENQUETES_TOURS)
    .filter(([, enquete]) => enquete.choix).map(([id, enquete]) => [id, enquete.choix.options[1].id]));
  assert.equal(epilogueAvecChoix('Fin.', tousLesChoix).split('\n\n').length, 12, 'la fin rappelle les onze choix');
});

test('anciennes sauvegardes, données inconnues et fusion entre appareils', () => {
  const ancienne = normaliserProgressionHistoire({ ...soukFini(), recitConquete: { version: 1, scenesVues: ['atlas-01-entree'], choixFin: null } });
  assert.deepEqual(ancienne.recitConquete, { version: 1, scenesVues: ['atlas-01-entree'], choixFin: null, choixTours: {}, gardiensVus: [] });
  const truquee = normaliserProgressionHistoire({ recitConquete: { choixTours: { [SOUK]: 'taire' }, gardiensVus: ['souk-1', 'souk-1', 'x', 3] } });
  assert.deepEqual(truquee.recitConquete.choixTours, {});
  assert.deepEqual(truquee.recitConquete.gardiensVus, ['souk-1']);
  const local = marquerGardienEntendu(soukFini(), 'souk-2');
  const distant = marquerChoixTour(marquerGardienEntendu(soukFini(), 'souk-1'), SOUK, 'taire');
  const { recitConquete } = fusionnerProgressionHistoire(local, distant).progression;
  assert.deepEqual(recitConquete.gardiensVus, ['souk-1', 'souk-2']);
  assert.equal(recitConquete.choixTours[SOUK], 'taire');
});
