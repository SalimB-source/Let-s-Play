import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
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

test('Bab El garde ses 12 tours et le récit ajoute l’expédition du Monde sauvage', () => {
  assert.equal(RPG_CONQUETE_RECIT_ID, 'atlas-des-douze-seuils');
  assert.equal(RPG_CONQUETE_RECIT_TITRE, 'Les routes de Veyra');
  assert.equal(RPG_CONQUETE_RECIT_MONDE, 'Veyra');
  assert.equal(RPG_STORY_TOURS.length, 12);
  assert.equal(tousLesEtages().length, 55);
  assert.equal(RPG_CONQUETE_TOURS.length, 15);
  assert.equal(tousLesEtagesConquete().length, 64);
  assert.equal(RPG_CONQUETE_RECIT_SCENES.length, 30);
  assert.equal(new Set(RPG_CONQUETE_RECIT_SCENES.map((scene) => scene.id)).size, 30);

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
  assert.equal(resume.lues, 30);
  assert.equal(resume.total, 30);
  assert.equal(resume.terminee, true);
  assert.equal(resume.choixFin, 'relier');
  assert.equal(prochaineSceneConquete(progression), null);
  assert.equal(progression.etagesVaincus.length, 64, 'les scènes ne créent ni ne suppriment d’étage');
  assert.equal(new Set(progression.etagesVaincus).size, 64);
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

test('les scènes de Veyra gardent leurs illustrations; l’expédition utilise les maquettes sans inventer de portraits', () => {
  const dossierIllustrations = new URL('../public/sablier-conquete/recit/', import.meta.url);
  const dossierIllustrationsMobiles = new URL('../public/sablier-conquete/recit/mobile/', import.meta.url);
  const lecteur = readFileSync(new URL('../src/games/RpgConqueteRecit.jsx', import.meta.url), 'utf8');
  const styles = readFileSync(new URL('../src/games/rpg-conquete-recit.css', import.meta.url), 'utf8');
  const fichiers = readdirSync(dossierIllustrations);
  const fichiersWebp = fichiers.filter((nom) => /^atlas-\d{2}-(?:entree|sommet|denouement)-\d{2}\.webp$/.test(nom));
  const fichiersMobiles = readdirSync(dossierIllustrationsMobiles)
    .filter((nom) => /^atlas-\d{2}-(?:entree|sommet|denouement)-\d{2}\.webp$/.test(nom));
  const scenesVeyra = RPG_CONQUETE_RECIT_SCENES.filter((scene) => scene.id.startsWith('atlas-'));
  const scenesExpedition = RPG_CONQUETE_RECIT_SCENES.filter((scene) => scene.id.startsWith('expedition-'));

  assert.equal(RPG_CONQUETE_RECIT_SCENES.length, 30);
  assert.equal(scenesVeyra.length, 24, 'les scènes historiques de Veyra restent illustrées');
  assert.equal(scenesExpedition.length, 6, 'les six scènes nouvelles utilisent les couvertures des tours');
  assert.equal(fichiersWebp.length, 48, 'le dossier desktop conserve ses 48 images finales');
  assert.equal(fichiersMobiles.length, 48, 'chaque image desktop a sa variante mobile dédiée');
  assert.match(lecteur, /cheminsIllustrationsScene = \(sceneId, nombre = 2\)/,
    'le lecteur construit deux liens d’illustration pour chaque scène');
  assert.match(lecteur, /desktop:\s*`\$\{BASE_URL\}sablier-conquete\/recit\/\$\{nom\}`/,
    'chaque illustration garde sa source desktop historique');
  assert.match(lecteur, /mobile:\s*`\$\{BASE_URL\}sablier-conquete\/recit\/mobile\/\$\{nom\}`/,
    'chaque illustration possède une URL portrait mobile distincte');
  assert.match(lecteur, /<source media="\(max-width: 899px\)" srcSet=\{image\.mobileSrc\}/,
    'picture sélectionne la source portrait sur les petits écrans');
  assert.match(styles, /rpg-conquete-lecture__image\s*\{[^}]*transition:\s*opacity\s+1\.8s/s,
    'les couches des illustrations se fondent progressivement');
  assert.match(styles, /rpg-conquete-lecture__image--active\s*\{\s*opacity:\s*1;/,
    'la couche courante reste visible pendant le fondu');
  assert.match(styles, /@keyframes rpg-conquete-image-zoom-lent[\s\S]*?to\s*\{\s*scale:\s*1\.04;/,
    'le mouvement de caméra reste limité à un zoom très léger');
  assert.match(styles, /@media \(max-width: 899px\)[\s\S]*?aspect-ratio:\s*9\s*\/\s*16;[\s\S]*?object-fit:\s*contain;/,
    'sur mobile, le cadre portrait reste entier en 9:16');
  assert.match(styles, /@media \(max-width: 899px\)[\s\S]*?\.rpg-conquete-lecture__panneau\s*\{[^}]*max-height:\s*min\(30dvh,\s*260px\);/s,
    'sur mobile, le panneau de texte est limité pour laisser voir l’illustration');
  assert.match(styles, /@media \(max-width: 899px\)[\s\S]*?\.rpg-conquete-lecture__pied > p\s*\{\s*display:\s*none;/s,
    'le texte d’aide ne prend pas de place sous le panneau sur mobile');
  assert.match(styles, /@media \(min-width: 900px\)[\s\S]*?aspect-ratio:\s*16\s*\/\s*9;[\s\S]*?object-fit:\s*contain;/,
    'sur PC, le cadre 16:9 historique reste entier, sans recadrage');
  assert.match(styles, /data-conquete-image-layer-index="2"[^}]*animation-delay:\s*-20s;/,
    'les deux images ont des mouvements de zoom décalés');
  for (const scene of scenesVeyra) {
    assert.ok(lecteur.includes(`'${scene.id}': cheminsIllustrationsScene('${scene.id}')`),
      `${scene.id} est reliée aux deux formats`);
    for (let index = 1; index <= 2; index += 1) {
      const nom = `${scene.id}-${String(index).padStart(2, '0')}.webp`;
      assert.ok(fichiersWebp.includes(nom), `${nom} desktop existe`);
      assert.ok(statSync(new URL(nom, dossierIllustrations)).size > 0, `${nom} desktop n’est pas vide`);
      assert.ok(fichiersMobiles.includes(nom), `${nom} mobile existe`);
      const imageMobile = readFileSync(new URL(nom, dossierIllustrationsMobiles));
      const dimensions = dimensionsWebp(imageMobile, nom);
      assert.deepEqual(dimensions, { largeur: 765, hauteur: 1360 }, `${nom} est exportée en 9:16 exact`);
      assert.ok(Math.abs(dimensions.largeur / dimensions.hauteur - 9 / 16) < 0.001,
        `${nom} conserve le ratio de source 9:16`);
    }
  }
  for (const scene of scenesExpedition) {
    const tour = tourHistoireParId(scene.tourId);
    const etage = tour?.etages.find((entree) => entree.id === scene.etageId);
    assert.ok(tour?.miniature.startsWith('sablier-conquete/tours/'), `${scene.id} utilise la couverture 3D de sa tour`);
    assert.equal(etage?.avatar, null, `${scene.id} n’invente pas de référence de personnage`);
    assert.equal(lecteur.includes(`'${scene.id}': cheminsIllustrationsScene('${scene.id}')`), false,
      `${scene.id} attend ses références de portrait avant de recevoir de nouvelles illustrations`);
  }
  assert.match(lecteur, /const miniature = tour\?\.miniature\?\.startsWith\('sablier-conquete\/tours\/'\)/,
    'l’expédition retombe sur la maquette de tour déjà livrée');
  for (const nom of fichiersMobiles) {
    assert.ok(scenesVeyra.some((scene) => nom.startsWith(`${scene.id}-`)),
      `${nom} correspond à une illustration historique de Veyra`);
    assert.ok(statSync(new URL(nom, dossierIllustrationsMobiles)).size > 0, `${nom} mobile n’est pas vide`);
  }
  assert.equal(fichiersWebp.some((nom) => nom.endsWith('-03.webp')), false,
    'les anciennes troisièmes images ne restent pas dans le dossier final');
});
