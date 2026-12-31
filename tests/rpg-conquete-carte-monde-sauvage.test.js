import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  RPG_CARTE_MONDE_SAUVAGE_FICHIER,
  RPG_CARTE_MONDE_SAUVAGE_HAUTEUR,
  RPG_CARTE_MONDE_SAUVAGE_LARGEUR,
  RPG_CONQUETE_LIEUX_MONDE_SAUVAGE,
  RPG_MONDE_SAUVAGE_DEBARQUEMENT,
  RPG_MONDE_SAUVAGE_SEGMENTS,
  RPG_MONDE_SAUVAGE_TOUR_IDS,
  cheminMondeSauvage,
} from '../src/games/rpgConqueteCarteMondeSauvage.js';
import { RPG_CONQUETE_TOURS, RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { RPG_TOUR_SAUVAGE_TOURS } from '../src/games/rpgToursMondeSauvage.js';
import { resumeConquete } from '../src/games/rpgConqueteAccueil.js';
import { progressionHistoireVide, marquerEtageVaincu } from '../src/games/rpgStory.js';

function progressionApresSouverains() {
  return RPG_STORY_TOURS.at(-1).etages.reduce((progression, etage) => marquerEtageVaincu(progression, etage.id), progressionHistoireVide());
}

test('le Monde sauvage utilise exclusivement la peinture 4K approuvée, sans modifier Bab El', async () => {
  assert.equal(RPG_CARTE_MONDE_SAUVAGE_FICHIER, 'sablier-conquete/carte-monde-sauvage-4k.webp');
  assert.deepEqual([RPG_CARTE_MONDE_SAUVAGE_LARGEUR, RPG_CARTE_MONDE_SAUVAGE_HAUTEUR], [3840, 2160]);
  const image = await readFile(new URL(`../public/${RPG_CARTE_MONDE_SAUVAGE_FICHIER}`, import.meta.url));
  assert.equal(image.toString('ascii', 0, 4), 'RIFF', 'le fond est un WebP');
  assert.equal(image.toString('ascii', 8, 12), 'WEBP');
  assert.deepEqual([image.readUInt16LE(26) & 0x3fff, image.readUInt16LE(28) & 0x3fff], [3840, 2160]);

  const atlasBabEl = await readFile(new URL('../src/games/RpgConqueteCarte.jsx', import.meta.url), 'utf8');
  const atlasSauvage = await readFile(new URL('../src/games/RpgConqueteCarteMondeSauvage.jsx', import.meta.url), 'utf8');
  assert.match(atlasBabEl, /sablier-conquete\/carte-bab-el\.webp/);
  assert.doesNotMatch(atlasBabEl, /carte-monde-sauvage/);
  assert.match(atlasSauvage, /RPG_CARTE_MONDE_SAUVAGE_FICHIER/);
  const pageDuel = await readFile(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(pageDuel, /setCartePleinEcran\(true\); setAtlasMondeSauvage\(true\)/,
    'ouvrir l’expédition réarme le plein écran, même si Bab El avait été réduit');
});

test('le trajet continu part du débarquement côtier et relie les quatre tours vers l’intérieur', () => {
  assert.deepEqual(RPG_MONDE_SAUVAGE_TOUR_IDS, RPG_TOUR_SAUVAGE_TOURS.map(({ id }) => id));
  assert.deepEqual(RPG_MONDE_SAUVAGE_DEBARQUEMENT, {
    x: 91.5, y: 85.5, nom: 'Débarquement', region: 'LA CÔTE INCONNUE',
  });
  assert.deepEqual(RPG_MONDE_SAUVAGE_SEGMENTS.map(({ vers }) => vers), RPG_MONDE_SAUVAGE_TOUR_IDS);
  assert.equal(RPG_MONDE_SAUVAGE_SEGMENTS.length, 4);
  assert.deepEqual(RPG_MONDE_SAUVAGE_SEGMENTS[0].arrivee, RPG_CONQUETE_LIEUX_MONDE_SAUVAGE['tour-de-la-sylve']);
  assert.deepEqual(RPG_MONDE_SAUVAGE_SEGMENTS[1].depart, RPG_MONDE_SAUVAGE_SEGMENTS[0].arrivee);
  assert.deepEqual(RPG_MONDE_SAUVAGE_SEGMENTS[2].depart, RPG_MONDE_SAUVAGE_SEGMENTS[1].arrivee);
  assert.deepEqual(RPG_MONDE_SAUVAGE_SEGMENTS.at(-1).arrivee, RPG_CONQUETE_LIEUX_MONDE_SAUVAGE['tour-des-marees']);
  for (const { depart, arrivee } of RPG_MONDE_SAUVAGE_SEGMENTS) {
    assert.match(cheminMondeSauvage(depart, arrivee), new RegExp(`^M ${depart.x} ${depart.y} C .* ${arrivee.x} ${arrivee.y}$`));
  }
});

test('les illustrations des tours reposent dans leur cercle sans décaler le trajet', async () => {
  const css = await readFile(new URL('../src/games/rpg-conquete-carte-monde-sauvage.css', import.meta.url), 'utf8');
  assert.match(css, /\.rpg-atlas--monde-sauvage \.rpg-atlas-lieu__socle\s*\{\s*bottom:\s*35px/u,
    'le socle visuel conserve son ancrage sur le fond');
  assert.match(css, /\.rpg-atlas--monde-sauvage \.rpg-atlas-lieu > \.rpg-atlas-monument\s*\{\s*position:\s*relative;\s*left:\s*50%;\s*transform:\s*translate\(-50%,\s*-33%\);/u,
    'seule l’illustration remonte au-dessus de son cercle, sans déplacer les coordonnées du chemin');
  assert.match(css, /@media \(max-width:\s*850px\)[\s\S]*?\.rpg-atlas--monde-sauvage \.rpg-atlas-lieu > \.rpg-atlas-monument\s*\{\s*transform:\s*translate\(-50%,\s*-24%\);/u,
    'le pied reste aligné quand les marqueurs sont plus petits sur mobile');
});

test('la progression du nouvel atlas commence après les Souverains et reste séquentielle', () => {
  const vide = resumeConquete(progressionHistoireVide(), {}, RPG_CONQUETE_TOURS);
  const mondeVide = vide.tours.filter(({ tour }) => RPG_MONDE_SAUVAGE_TOUR_IDS.includes(tour.id));
  assert.equal(mondeVide.length, 4);
  assert.equal(mondeVide[0].ouverte, false);

  const bilanApresSouverains = resumeConquete(progressionApresSouverains(), {}, RPG_CONQUETE_TOURS);
  const mondeApresSouverains = bilanApresSouverains.tours.filter(({ tour }) => RPG_MONDE_SAUVAGE_TOUR_IDS.includes(tour.id));
  assert.deepEqual(mondeApresSouverains.map(({ ouverte }) => ouverte), [true, false, false, false]);
  const progressionApresSylve = RPG_TOUR_SAUVAGE_TOURS[0].etages.reduce((progression, etage) => marquerEtageVaincu(progression, etage.id), progressionApresSouverains());
  const bilanApresSylve = resumeConquete(progressionApresSylve, {}, RPG_CONQUETE_TOURS);
  assert.deepEqual(bilanApresSylve.tours.filter(({ tour }) => RPG_MONDE_SAUVAGE_TOUR_IDS.includes(tour.id)).map(({ ouverte }) => ouverte), [true, true, false, false]);
});

test('l’interface sépare les deux atlas, expose la porte après les Souverains et garde quatre repères', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const { JSDOM } = await import('jsdom');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const [{ default: CarteBabEl }, { default: CarteSauvage }] = await Promise.all([
      vite.ssrLoadModule('/src/games/RpgConqueteCarte.jsx'),
      vite.ssrLoadModule('/src/games/RpgConqueteCarteMondeSauvage.jsx'),
    ]);
    const avantSouverains = resumeConquete(progressionHistoireVide(), {}, RPG_STORY_TOURS);
    const progressionSouverains = progressionApresSouverains();
    const apresSouverains = resumeConquete(progressionSouverains, {}, RPG_CONQUETE_TOURS);
    const babElApresSouverains = resumeConquete(progressionSouverains, {}, RPG_STORY_TOURS);
    const objetsBabEl = babElApresSouverains.tours.map(({ objet }) => objet).filter(Boolean);
    const htmlBabElVerrouille = renderToStaticMarkup(React.createElement(CarteBabEl, {
      bilan: avantSouverains, selection: RPG_STORY_TOURS[0].id, onOpenExpedition() {},
    }));
    const htmlBabElOuvert = renderToStaticMarkup(React.createElement(CarteBabEl, {
      bilan: apresSouverains, selection: RPG_STORY_TOURS.at(-1).id, onOpenExpedition() {},
    }));
    const htmlBabElOutils = renderToStaticMarkup(React.createElement(CarteBabEl, {
      bilan: babElApresSouverains, selection: RPG_STORY_TOURS[0].id,
      pleinEcran: true, onToggleFullscreen() {}, onOpenExpedition() {},
    }));
    const htmlSauvage = renderToStaticMarkup(React.createElement(CarteSauvage, {
      bilan: apresSouverains, selection: RPG_TOUR_SAUVAGE_TOURS[0].id,
      objets: objetsBabEl, pleinEcran: true, onToggleFullscreen() {}, onBackToBabEl() {},
    }));
    const domBabElVerrouille = new JSDOM(htmlBabElVerrouille);
    const domBabElOuvert = new JSDOM(htmlBabElOuvert);
    const domBabElOutils = new JSDOM(htmlBabElOutils);
    const domSauvage = new JSDOM(htmlSauvage);
    try {
      assert.equal(domBabElVerrouille.window.document.querySelector('[data-open-monde-sauvage]'), null);
      assert.ok(domBabElOuvert.window.document.querySelector('[data-open-monde-sauvage]'));
      assert.equal(domBabElOuvert.window.document.querySelectorAll('[data-conquete-selection]').length, RPG_STORY_TOURS.length,
        'l’Atlas de Bab El garde exactement ses douze lieux');
      const sauvage = domSauvage.window.document;
      assert.ok(sauvage.querySelector('[data-map-monde-sauvage="oui"]'));
      assert.equal(sauvage.querySelector('[data-map-background]').getAttribute('data-map-background'), RPG_CARTE_MONDE_SAUVAGE_FICHIER);
      assert.equal(sauvage.querySelectorAll('[data-conquete-selection]').length, 4);
      const repereSylve = sauvage.querySelector('[data-conquete-selection="tour-de-la-sylve"]');
      assert.match(repereSylve.querySelector('img').getAttribute('src'), /tour-de-la-sylve\.webp\?v=sylve-tower-v2$/u, 'la miniature de la tour est cache-bustée');
      const imageTourSylve = await readFile(new URL('../public/sablier-conquete/tours/tour-de-la-sylve.webp', import.meta.url));
      assert.equal(imageTourSylve.toString('ascii', 0, 4), 'RIFF');
      assert.equal(imageTourSylve.toString('ascii', 8, 12), 'WEBP');
      assert.ok(imageTourSylve.length < 100_000, 'la miniature redessinée reste légère pour la carte');
      assert.equal(repereSylve.querySelector('.rpg-atlas-lieu__numero'), null, 'le chiffre d’index caché sous le nom est retiré');
      assert.equal(repereSylve.querySelector('.rpg-atlas-lieu__statut'), null, 'une tour ouverte ne réserve plus un emplacement au chiffre');
      assert.match(repereSylve.querySelector('.rpg-atlas-lieu__nom').textContent, /0\/3/u, 'la progression reste lisible dans le libellé');
      assert.equal(sauvage.querySelectorAll('.rpg-atlas-lieu__statut').length, 3, 'les cadenas des tours verrouillées restent visibles');
      assert.equal(sauvage.querySelectorAll('[data-trajet-vers]').length, 4);
      assert.ok(sauvage.querySelector('[data-trajet-vers="tour-de-la-sylve"]'));
      assert.ok(sauvage.querySelector('.rpg-monde-sauvage__debarquement'));
      const fiche = sauvage.querySelector('[data-tour-fiche="tour-de-la-sylve"]');
      assert.match(fiche.textContent, /EXPÉDITION 01 \/ 04/u);
      assert.match(sauvage.querySelector('.rpg-atlas__legende').textContent, /0 \/ 4 tours conquises/u);
      assert.ok(fiche, 'la fiche de la tour sélectionnée est affichée dès l’ouverture');
      assert.equal(fiche.hasAttribute('hidden'), false);
      assert.equal(fiche.parentElement.classList.contains('rpg-atlas__monde'), true,
        'la maquette reste dans la colonne de détail, pas en plein écran dans la peinture');
      const boutonJouer = fiche.querySelector('[data-tour-jouer="tour-de-la-sylve"]');
      assert.ok(boutonJouer, 'un bouton explicite permet de lancer la tour');
      assert.equal(boutonJouer.disabled, false);
      assert.match(boutonJouer.textContent, /Jouer la tour/);
      assert.ok(sauvage.querySelector('.rpg-atlas--plein-ecran'), 'le Monde sauvage s’ouvre en plein écran');
      const commandesBabEl = [...domBabElOutils.window.document.querySelectorAll('.rpg-atlas__outils > button')]
        .map((button) => button.getAttribute('aria-label'));
      const commandesSauvage = [...sauvage.querySelectorAll('.rpg-atlas__outils > button')]
        .map((button) => button.getAttribute('aria-label'));
      assert.deepEqual(commandesSauvage, [
        ...commandesBabEl.slice(0, 3), 'Retourner à l’Atlas de Bab El', commandesBabEl.at(-1),
      ], 'les contrôles sauvages reprennent l’ordre et les emplacements de Bab El, avec le retour à Bab El à la place de son accès expédition');
      assert.deepEqual([...sauvage.querySelectorAll('[data-atlas-control]')].map((button) => button.dataset.atlasControl),
        ['zoom', 'liste', 'objets', 'bab-el', 'plein-ecran']);
      assert.equal(sauvage.querySelector('.rpg-atlas__zoom'), null, 'le zoom est regroupé dans la barre d’outils commune');
      assert.equal(sauvage.querySelector('.rpg-atlas__defilements'), null, 'les flèches séparées ont disparu au profit des mêmes gestes de carte');
      assert.equal(objetsBabEl.length, RPG_STORY_TOURS.length, 'la commande objets affiche la collection existante de Bab El sans ajouter d’objets sauvages');
      assert.ok(sauvage.querySelector('.rpg-atlas__legende'));
      assert.equal(sauvage.querySelectorAll('canvas').length, 0);
    } finally {
      domBabElVerrouille.window.close();
      domBabElOuvert.window.close();
      domBabElOutils.window.close();
      domSauvage.window.close();
    }
  } finally {
    await vite.close();
  }
});

test('les quatre tours de l’expédition ont des miniatures illustrées dédiées et légères', async () => {
  for (const tour of RPG_TOUR_SAUVAGE_TOURS) {
    assert.ok(tour.miniature.startsWith('sablier-conquete/tours/'));
    assert.equal(tour.miniature, `sablier-conquete/tours/${tour.id}-portrait.webp`);
    const image = await readFile(new URL(`../public/${tour.miniature}`, import.meta.url));
    assert.equal(image.toString('ascii', 0, 4), 'RIFF');
    assert.equal(image.toString('ascii', 8, 12), 'WEBP');
    assert.equal(image.toString('ascii', 12, 16), 'VP8 ', `${tour.id} : miniature WebP opaque, sans alpha superflu`);
    assert.deepEqual([image.readUInt16LE(26) & 0x3fff, image.readUInt16LE(28) & 0x3fff], [320, 384]);
    assert.ok(image.length > 10000 && image.length < 100000, `${tour.id} : miniature WebP non vide et légère`);
  }
});
