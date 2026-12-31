import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { illustrationEcranChargementEtage } from '../src/games/rpgChargementEtage.js';
import { RPG_CONQUETE_TOURS, RPG_STORY_TOURS, tousLesEtages, tousLesEtagesConquete, tourHistoireParId } from '../src/games/rpgStoryTours.js';
import {
  RPG_CONQUETE_RECIT_FINS,
  RPG_CONQUETE_RECIT_ID,
  RPG_CONQUETE_RECIT_SCENES,
  RPG_CONQUETE_RECIT_TITRE,
  RPG_CONQUETE_RECIT_MONDE,
  RPG_CONQUETE_RECIT_PROMESSE,
  conqueteSceneEstDisponible,
  lireSceneConquete,
  normaliserRecitConquete,
  prochaineSceneConquete,
  resumeRecitConquete,
} from '../src/games/rpgConqueteRecit.js';
import { recitHistoireVide } from '../src/games/rpgStoryFlow.js';
import {
  RPG_STORY_PREVIOUS_STORAGE_KEY,
  RPG_STORY_STORAGE_KEY,
  chargerProgressionHistoire,
  fusionnerProgressionHistoire,
  marquerEtageVaincu,
  marquerSceneConqueteLue,
  normaliserProgressionHistoire,
  progressionHistoireVide,
  sauverProgressionHistoire,
} from '../src/games/rpgStory.js';

function avecStockage(fn) {
  const donnees = new Map();
  const precedent = Object.getOwnPropertyDescriptor(globalThis, 'localStorage');
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: {
      getItem: (cle) => donnees.get(cle) ?? null,
      setItem: (cle, valeur) => donnees.set(cle, String(valeur)),
      removeItem: (cle) => donnees.delete(cle),
    },
  });
  try { return fn(donnees); } finally {
    if (precedent) Object.defineProperty(globalThis, 'localStorage', precedent);
    else delete globalThis.localStorage;
  }
}

function finirTour(progression, tourId) {
  const tour = tourHistoireParId(tourId);
  assert.ok(tour, `tour connue : ${tourId}`);
  return tour.etages.reduce((etat, etage) => marquerEtageVaincu(etat, etage.id), progression);
}

function dimensionsWebp(contenu, nom) {
  assert.equal(contenu.toString('ascii', 0, 4), 'RIFF', `${nom} est un conteneur RIFF`);
  assert.equal(contenu.toString('ascii', 8, 12), 'WEBP', `${nom} est bien un WebP`);
  assert.equal(contenu.toString('ascii', 12, 16), 'VP8 ', `${nom} utilise un flux WebP lossy attendu`);
  assert.deepEqual([...contenu.subarray(23, 26)], [0x9d, 0x01, 0x2a], `${nom} a un en-tête VP8 valide`);
  return {
    largeur: contenu.readUInt16LE(26) & 0x3fff,
    hauteur: contenu.readUInt16LE(28) & 0x3fff,
  };
}

test('Bab El garde ses 12 tours et la chronique accompagne l’expédition', () => {
  assert.equal(RPG_CONQUETE_RECIT_ID, 'atlas-des-douze-seuils');
  assert.equal(RPG_CONQUETE_RECIT_TITRE, 'Les routes de Veyra');
  assert.equal(RPG_CONQUETE_RECIT_MONDE, 'Veyra');
  assert.equal(RPG_STORY_TOURS.length, 12);
  assert.equal(tousLesEtages().length, 55);
  assert.equal(RPG_CONQUETE_TOURS.length, 16);
  assert.equal(tousLesEtagesConquete().length, 67);
  assert.equal(RPG_CONQUETE_RECIT_SCENES.length, 32);
  assert.equal(new Set(RPG_CONQUETE_RECIT_SCENES.map((scene) => scene.id)).size, 32);

  RPG_STORY_TOURS.forEach((tour, index) => {
    const entree = RPG_CONQUETE_RECIT_SCENES[index * 2];
    const sommet = RPG_CONQUETE_RECIT_SCENES[index * 2 + 1];
    assert.equal(entree.tourId, tour.id, `${tour.id} : entrée`);
    assert.equal(entree.moment, 'entree');
    assert.equal(entree.etageId, tour.etages[0].id);
    assert.equal(sommet.tourId, tour.id, `${tour.id} : sommet`);
    assert.equal(sommet.moment, 'sommet');
    assert.equal(sommet.etageId, tour.etages.at(-1).id);
    assert.ok(Object.isFrozen(entree) && Object.isFrozen(sommet));
  });
  const expedition = RPG_CONQUETE_RECIT_SCENES.slice(24);
  assert.deepEqual(expedition.map(({ id, tourId, moment, etageId }) => [id, tourId, moment, etageId]), [
    ['expedition-13-entree', 'tour-de-la-sylve', 'entree', 'sylve-1'],
    ['expedition-13-sommet', 'tour-de-la-sylve', 'sommet', 'sylve-3'],
    ['expedition-14-entree', 'tour-des-predateurs', 'entree', 'predateurs-1'],
    ['expedition-14-sommet', 'tour-des-predateurs', 'sommet', 'predateurs-3'],
    ['expedition-15-entree', 'tour-des-colosses', 'entree', 'colosses-1'],
    ['expedition-15-sommet', 'tour-des-colosses', 'sommet', 'colosses-3'],
    ['expedition-16-entree', 'tour-des-marees', 'entree', 'marees-1'],
    ['expedition-16-sommet', 'tour-des-marees', 'sommet', 'marees-3'],
  ]);
  assert.equal(RPG_CONQUETE_RECIT_FINS.length, 2);
  assert.deepEqual(RPG_CONQUETE_RECIT_FINS.map((fin) => fin.id), ['relier', 'preserver']);
  assert.ok(RPG_CONQUETE_RECIT_SCENES[23].choixFinal, 'le choix de Veyra précède l’expédition');
});

test('l’histoire explique simplement le problème, sa cause et les deux choix', () => {
  assert.match(RPG_CONQUETE_RECIT_PROMESSE, /routes bougent.*douze terres s’isolent/);
  assert.match(RPG_CONQUETE_RECIT_SCENES[0].narration, /On appelle cela la Dérive/);
  const cause = RPG_CONQUETE_RECIT_SCENES.find((scene) => scene.id === 'atlas-10-sommet');
  assert.match(cause.narration, /le Sablier explique son travail/);
  assert.match(cause.narration, /ne sait pas reconnaître une route sûre/);
  assert.deepEqual(RPG_CONQUETE_RECIT_FINS.map((fin) => fin.titre), [
    'Ouvrir les routes', 'Garder les routes fermées',
  ]);
});

test('une entrée attend l’ouverture de sa tour, un sommet attend sa conquête complète', () => {
  let progression = progressionHistoireVide();
  assert.equal(conqueteSceneEstDisponible(RPG_CONQUETE_RECIT_SCENES[0], progression), true,
    'la première entrée est disponible sans combat préalable');
  assert.equal(conqueteSceneEstDisponible(RPG_CONQUETE_RECIT_SCENES[1], progression), false,
    'le sommet des Listes attend les cinq étages');
  assert.equal(conqueteSceneEstDisponible(RPG_CONQUETE_RECIT_SCENES[2], progression), false,
    'le Souk attend la Tour des Listes');

  progression = finirTour(progression, 'tour-des-listes');
  assert.equal(conqueteSceneEstDisponible(RPG_CONQUETE_RECIT_SCENES[1], progression), true);
  assert.equal(conqueteSceneEstDisponible(RPG_CONQUETE_RECIT_SCENES[2], progression), true);
  assert.equal(conqueteSceneEstDisponible(RPG_CONQUETE_RECIT_SCENES[4], progression), false,
    'aucune entrée ne saute la tour précédente');

  const sablier = finirTour(progression, 'tour-du-sablier-renverse');
  assert.equal(conqueteSceneEstDisponible(RPG_CONQUETE_RECIT_SCENES[20], sablier), true,
    'le verrou spécial de la Tour Oubliée suit le Sablier renversé');
});

test('le modèle ne permet ni saut de fragment, ni lecture d’un sommet prématuré', () => {
  let progression = progressionHistoireVide();
  assert.equal(prochaineSceneConquete(progression).id, 'atlas-01-entree');
  assert.deepEqual(lireSceneConquete(progression, 'atlas-01-sommet'), progression.recitConquete,
    'une scène autre que la prochaine est refusée');

  progression = marquerSceneConqueteLue(progression, 'atlas-01-entree');
  assert.deepEqual(progression.recitConquete.scenesVues, ['atlas-01-entree']);
  assert.equal(prochaineSceneConquete(progression), null,
    'le sommet reste verrouillé après lecture de l’entrée tant que les étages ne sont pas conquis');
  assert.equal(marquerSceneConqueteLue(progression, 'atlas-01-sommet'), progression,
    'la scène verrouillée ne modifie pas l’état');

  progression = finirTour(progression, 'tour-des-listes');
  assert.equal(prochaineSceneConquete(progression).id, 'atlas-01-sommet');
  progression = marquerSceneConqueteLue(progression, 'atlas-01-sommet');
  assert.equal(prochaineSceneConquete(progression).id, 'atlas-02-entree');
});

test('la chronique des douze terres puis l’expédition se termine sans modifier les tours jouables', () => {
  let progression = progressionHistoireVide();
  for (const scene of RPG_CONQUETE_RECIT_SCENES) {
    if (scene.moment === 'sommet') progression = finirTour(progression, scene.tourId);
    if (scene.choixFinal) {
      const avant = progression;
      progression = marquerSceneConqueteLue(progression, scene.id, 'choix-invalide');
      assert.equal(progression, avant, 'aucun choix inconnu ne clôt le récit');
      progression = marquerSceneConqueteLue(progression, scene.id, 'relier');
    } else {
      progression = marquerSceneConqueteLue(progression, scene.id);
    }
  }

  const resume = resumeRecitConquete(progression);
  assert.equal(resume.lues, 32);
  assert.equal(resume.total, 32);
  assert.equal(resume.terminee, true);
  assert.equal(resume.choixFin, 'relier');
  assert.equal(prochaineSceneConquete(progression), null);
  assert.equal(progression.etagesVaincus.length, 67, 'les scènes ne créent ni ne suppriment d’étage');
  assert.equal(new Set(progression.etagesVaincus).size, 67);
});

test('normalisation coupe les faux fragments et migrations v2 gardent l’ancien récit en archive', () => {
  const progressionTruquee = normaliserProgressionHistoire({
    version: 3,
    etagesVaincus: [],
    recit: null,
    recitConquete: {
      version: 1,
      scenesVues: RPG_CONQUETE_RECIT_SCENES.map((scene) => scene.id),
      choixFin: 'relier',
    },
  });
  assert.deepEqual(progressionTruquee.recitConquete.scenesVues, ['atlas-01-entree']);
  assert.equal(progressionTruquee.recitConquete.choixFin, null);

  avecStockage((stockage) => {
    const recitArchive = recitHistoireVide();
    stockage.set(RPG_STORY_PREVIOUS_STORAGE_KEY, JSON.stringify({
      version: 2,
      etagesVaincus: ['listes-1', 'listes-2'],
      recit: recitArchive,
    }));
    const migree = chargerProgressionHistoire();
    assert.equal(migree.version, 3);
    assert.deepEqual(migree.etagesVaincus, ['listes-1', 'listes-2']);
    assert.ok(migree.recit, 'l’ancienne campagne reste conservée pour ne pas perdre sa sauvegarde');
    assert.deepEqual(migree.recitConquete.scenesVues, [],
      'le curseur de l’ancienne campagne n’est jamais converti en fragments nouveaux');
    migree.recitConquete = marquerSceneConqueteLue(migree, 'atlas-01-entree').recitConquete;
    assert.equal(sauverProgressionHistoire(migree), true);
    const relue = chargerProgressionHistoire();
    assert.deepEqual(relue.etagesVaincus, ['listes-1', 'listes-2']);
    assert.deepEqual(relue.recit, migree.recit);
    assert.deepEqual(relue.recitConquete.scenesVues, ['atlas-01-entree']);
    assert.ok(stockage.has(RPG_STORY_STORAGE_KEY));
  });
});

test('la fusion distante est monotone pour étages et fragments, sans mélanger les anciens récits', () => {
  let local = progressionHistoireVide();
  local = marquerSceneConqueteLue(local, 'atlas-01-entree');
  const distant = finirTour({
    ...progressionHistoireVide(),
    recit: { campagneId: 'derniere-liste', scenesVues: ['listes-1-avant'], choix: {} },
  }, 'tour-des-listes');
  const distantAvecRecit = marquerSceneConqueteLue(marquerSceneConqueteLue(distant, 'atlas-01-entree'), 'atlas-01-sommet');
  const fusion = fusionnerProgressionHistoire(local, distantAvecRecit);
  assert.equal(fusion.progression.etagesVaincus.length, 5);
  assert.deepEqual(fusion.progression.recitConquete.scenesVues, ['atlas-01-entree', 'atlas-01-sommet']);
  assert.deepEqual(fusion.progression.recit, distantAvecRecit.recit,
    'la chronique de Conquête fusionne séparément de l’archive historique');
});

test('les dialogues plein écran utilisent les compositions 16:9 et gardent les portraits mobiles', () => {
  const dossierIllustrations = new URL('../public/sablier-conquete/recit/', import.meta.url);
  const dossierIllustrationsMobiles = new URL('../public/sablier-conquete/recit/mobile/', import.meta.url);
  const lecteur = readFileSync(new URL('../src/games/RpgConqueteRecit.jsx', import.meta.url), 'utf8');
  const visuel = readFileSync(new URL('../src/games/RpgVisuelGardien.jsx', import.meta.url), 'utf8');
  const stylesVisuel = readFileSync(new URL('../src/games/rpg-visuel-gardien.css', import.meta.url), 'utf8');
  const styles = readFileSync(new URL('../src/games/rpg-conquete-recit.css', import.meta.url), 'utf8');
  const fichiers = readdirSync(dossierIllustrations);
  const fichiersWebp = fichiers.filter((nom) => /^atlas-\d{2}-(?:entree|sommet|denouement)-\d{2}\.webp$/.test(nom));
  const fichiersMobiles = readdirSync(dossierIllustrationsMobiles)
    .filter((nom) => /^atlas-\d{2}-(?:entree|sommet|denouement)-\d{2}\.webp$/.test(nom));
  const scenesVeyra = RPG_CONQUETE_RECIT_SCENES.filter((scene) => scene.id.startsWith('atlas-'));
  const scenesExpedition = RPG_CONQUETE_RECIT_SCENES.filter((scene) => scene.id.startsWith('expedition-'));

  assert.equal(RPG_CONQUETE_RECIT_SCENES.length, 32);
  assert.equal(scenesVeyra.length, 24, 'les scènes historiques de Veyra restent illustrées');
  assert.equal(scenesExpedition.length, 8, 'les scènes nouvelles utilisent les couvertures des tours');
  assert.equal(fichiersWebp.length, 48, 'les 48 images desktop restent suivies');
  assert.equal(fichiersMobiles.length, 48, 'chaque image desktop garde sa variante mobile');
  for (const scene of RPG_CONQUETE_RECIT_SCENES) {
    assert.ok(tousLesEtagesConquete().some(({ etage }) => etage.id === scene.etageId), `${scene.id} a un étage connu`);
  }
  for (const { etage } of tousLesEtages()) {
    const chemin = illustrationEcranChargementEtage(etage).split('?')[0];
    assert.match(chemin, /\/cards\/landscape\//, `${etage.nom} a une illustration panoramique`);
    assert.ok(existsSync(new URL(`../public${chemin}`, import.meta.url)), chemin);
  }
  assert.match(lecteur, /cheminsIllustrationsScene = \(sceneId, nombre = 2\)/,
    'le lecteur construit deux liens d’illustration par fragment historique');
  assert.match(lecteur, /desktop:\s*`\$\{BASE_URL\}sablier-conquete\/recit\/\$\{nom\}`/,
    'chaque illustration garde sa source desktop');
  assert.match(lecteur, /mobile:\s*`\$\{BASE_URL\}sablier-conquete\/recit\/mobile\/\$\{nom\}`/,
    'chaque illustration possède une source mobile distincte');
  assert.match(lecteur, /<source media="\(max-width: 899px\) and \(orientation: portrait\)" srcSet=\{image\.mobileSrc\}/,
    'les téléphones debout prennent la source portrait');
  assert.match(styles, /rpg-conquete-lecture__image\s*\{[^}]*transition:\s*opacity\s+1\.8s/s,
    'les couches d’images se fondent progressivement');
  assert.match(styles, /rpg-conquete-lecture__image--active\s*\{\s*opacity:\s*1;/);
  assert.match(styles, /@keyframes rpg-conquete-image-zoom-lent[\s\S]*?to\s*\{\s*scale:\s*1\.04;/,
    'le mouvement de caméra reste limité à un zoom léger');
  assert.match(styles, /@media \(max-width: 899px\) and \(orientation: portrait\)[\s\S]*?aspect-ratio:\s*9\s*\/\s*16;[\s\S]*?object-fit:\s*contain;/,
    'sur téléphone debout, le cadre portrait reste entier en 9:16');
  assert.match(styles, /@media \(max-width: 700px\)[\s\S]*?\.rpg-conquete-lecture__bande\s*\{[^}]*max-height:\s*min\(30dvh,\s*260px\);/s,
    'la bande de lecture est limitée pour laisser voir l’image');
  assert.match(styles, /@media \(min-width: 900px\)[\s\S]*?aspect-ratio:\s*16\s*\/\s*9;[\s\S]*?object-fit:\s*contain;/,
    'sur grand écran, le cadre 16:9 reste entier');
  assert.match(styles, /data-conquete-image-layer-index="2"[^}]*animation-delay:\s*-20s;/,
    'les deux images ont des mouvements de zoom décalés');
  assert.doesNotMatch(lecteur + styles, /rpg-conquete-lecture__panneau/,
    'aucun panneau opaque ne recouvre les personnages');
  assert.match(visuel, /rpg-visuel__paysage" src=\{illustrationEcranChargementEtage\(etage\)\}/,
    'les dialogues plein écran utilisent les mêmes compositions 16:9 que le chargement');
  assert.match(visuel, /const imagePaysage = portraitSauvage \? illustrationEcranChargementEtage\(etage\) : miniature;/,
    'les gardiens sans couche de décor utilisent aussi leur composition 16:9');
  assert.match(visuel, /const imageCarte = portraitSauvage \?\? miniature;/,
    'le portrait canonique reste réservé à la carte mobile et ses autres usages');
  const [partout, telephoneDebout] = stylesVisuel.split('@media (max-width: 899px) and (orientation: portrait)');
  assert.match(partout, /rpg-visuel__paysage \{ object-fit: cover/);
  assert.match(partout, /rpg-visuel__carte \{ display: none; \}/);
  assert.match(telephoneDebout, /rpg-visuel__paysage \{ display: none; \}/);

  for (const scene of scenesVeyra) {
    assert.ok(lecteur.includes(`'${scene.id}': cheminsIllustrationsScene('${scene.id}')`), `${scene.id} est reliée aux deux formats`);
    for (let index = 1; index <= 2; index += 1) {
      const nom = `${scene.id}-${String(index).padStart(2, '0')}.webp`;
      assert.ok(fichiersWebp.includes(nom), `${nom} desktop existe`);
      assert.ok(statSync(new URL(nom, dossierIllustrations)).size > 0, `${nom} desktop n’est pas vide`);
      assert.ok(fichiersMobiles.includes(nom), `${nom} mobile existe`);
      const dimensions = dimensionsWebp(readFileSync(new URL(nom, dossierIllustrationsMobiles)), nom);
      assert.deepEqual(dimensions, { largeur: 765, hauteur: 1360 }, `${nom} est exportée en 9:16 exact`);
    }
  }
  for (const scene of scenesExpedition) {
    const tour = tourHistoireParId(scene.tourId);
    const etage = tour?.etages.find((entree) => entree.id === scene.etageId);
    assert.ok(tour?.miniature.startsWith('sablier-conquete/tours/'), `${scene.id} utilise la couverture 3D de sa tour`);
    assert.equal(etage?.avatar, null, `${scene.id} n’invente pas de référence de personnage`);
    assert.equal(lecteur.includes(`'${scene.id}': cheminsIllustrationsScene('${scene.id}')`), false,
      `${scene.id} attend ses références avant de recevoir de nouvelles illustrations`);
  }
  assert.match(lecteur, /const miniature = tour\?\.miniature\?\.startsWith\('sablier-conquete\/tours\/'\)/,
    'l’expédition retombe sur la maquette de tour déjà livrée');
  for (const nom of fichiersMobiles) {
    assert.ok(scenesVeyra.some((scene) => nom.startsWith(`${scene.id}-`)), `${nom} correspond à une illustration historique`);
    assert.ok(statSync(new URL(nom, dossierIllustrationsMobiles)).size > 0, `${nom} mobile n’est pas vide`);
  }
});
