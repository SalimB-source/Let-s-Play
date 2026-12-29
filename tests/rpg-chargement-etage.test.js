import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { RPG_TOUR_SAUVAGE_TOURS } from '../src/games/rpgToursMondeSauvage.js';
import { personnageEtage, portraitHistoire, RPG_STORY_OPPONENT_PORTRAITS } from '../src/games/rpgStoryCast.js';
import { illustrationEtageTour } from '../src/games/rpgEtageMiniature.js';
import { cardArt, cardArtPaysage } from '../src/games/rpgCardArt.js';
import { RPG_CHARGEMENT_ETAGE_MS, RPG_CONSEILS_ETAGE, RPG_ETAGES_ILLUSTRATIONS_MONDE_SAUVAGE, RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES, conseilChargementEtage, illustrationChargementEtage, illustrationEcranChargementEtage } from '../src/games/rpgChargementEtage.js';

function dimensionsJpeg(fichier) {
  const data = readFileSync(fichier);
  assert.equal(data.readUInt16BE(0), 0xffd8, `${fichier} est un JPEG`);
  for (let i = 2; i + 9 < data.length;) {
    if (data[i] !== 0xff) { i += 1; continue; }
    const balise = data[i + 1];
    if (balise >= 0xc0 && balise <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(balise)) {
      return [data.readUInt16BE(i + 7), data.readUInt16BE(i + 5)];
    }
    i += 2 + data.readUInt16BE(i + 2);
  }
  throw new Error(`${fichier} : dimensions JPEG introuvables`);
}

test('chargement d’étage : chaque image montre le gardien du palier et les fichiers sont livrés', () => {
  assert.equal(RPG_CHARGEMENT_ETAGE_MS, 3000);
  for (const tour of RPG_STORY_TOURS) for (const etage of tour.etages) {
    const adversaireId = illustrationEtageTour(etage);
    const illustration = illustrationChargementEtage(etage);
    const sourceAttendue = RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES.includes(adversaireId)
      ? `/cards/landscape/${adversaireId}.jpg?v=etage-panorama-v1`
      : cardArtPaysage({ carteId: adversaireId }) ?? cardArt(adversaireId);
    assert.equal(illustration, sourceAttendue,
      `${etage.id} affiche le panorama dédié ou l’illustration de son adversaire`);
    assert.equal(illustrationEcranChargementEtage(etage), illustration,
      `${etage.id} conserve son illustration de chargement historique`);
    const chemin = new URL(`../public${new URL(illustration, 'https://example.test').pathname}`, import.meta.url);
    assert.ok(existsSync(chemin), `${etage.id} : ${chemin.pathname} livré`);
    const conseil = conseilChargementEtage(etage.id);
    assert.ok(RPG_CONSEILS_ETAGE.includes(conseil));
    assert.ok(conseil.length > 30 && conseil.length < 180);
    assert.equal(conseilChargementEtage(etage.id), conseil);
  }
});

test('les neuf étages sauvages chargent le panorama 16:9 de leur tour sans remplacer les portraits', () => {
  const imagesParTour = {
    'tour-de-la-sylve': 'tour-de-la-sylve-chargement.jpg',
    'tour-des-predateurs': 'tour-des-predateurs-chargement.jpg',
    'tour-des-colosses': 'tour-des-colosses-chargement.jpg',
  };
  assert.equal(Object.keys(RPG_ETAGES_ILLUSTRATIONS_MONDE_SAUVAGE).length, 9,
    'seuls les neuf étages des trois tours sauvages sont redirigés vers les panoramas');
  assert.equal(new Set(Object.values(RPG_ETAGES_ILLUSTRATIONS_MONDE_SAUVAGE)).size, 3,
    'chaque tour utilise sa propre scène de chargement');

  for (const tour of RPG_TOUR_SAUVAGE_TOURS) for (const etage of tour.etages) {
    const personnage = personnageEtage(etage.id);
    assert.ok(personnage, `${etage.id} a un gardien connu`);
    const portrait = portraitHistoire(personnage);
    assert.ok(RPG_STORY_OPPONENT_PORTRAITS[personnage], `${personnage} conserve son portrait canonique`);
    assert.equal(illustrationChargementEtage(etage), portrait,
      `${etage.id} garde le portrait utilisé par les autres vues`);
    const cheminPortrait = new URL(`../public${new URL(portrait, 'https://example.test').pathname}`, import.meta.url);
    assert.ok(existsSync(cheminPortrait), `${etage.id} : portrait conservé dans ${cheminPortrait.pathname}`);

    const fichierPanorama = imagesParTour[tour.id];
    assert.equal(RPG_ETAGES_ILLUSTRATIONS_MONDE_SAUVAGE[etage.id], fichierPanorama,
      `${etage.id} pointe vers le panorama de ${tour.id}`);
    const illustration = illustrationEcranChargementEtage(etage);
    assert.equal(illustration,
      `/sablier-conquete/tours/${fichierPanorama}?v=monde-sauvage-16x9-v1`);
    assert.notEqual(new URL(illustration, 'https://example.test').pathname,
      new URL(portrait, 'https://example.test').pathname,
      `${etage.id} affiche le nouveau fond panoramique plutôt que le portrait vertical`);

    const cheminPanorama = new URL(`../public${new URL(illustration, 'https://example.test').pathname}`, import.meta.url);
    assert.ok(existsSync(cheminPanorama), `${etage.id} : panorama livré dans ${cheminPanorama.pathname}`);
    const [largeur, hauteur] = dimensionsJpeg(cheminPanorama);
    assert.equal(largeur * 9, hauteur * 16, `${fichierPanorama} est exactement en 16:9`);
  }
});

test('les variantes panoramiques dédiées sont de vrais JPEG paysage et sont chargées par leurs étages', () => {
  assert.equal(RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES.length, 33,
    'les 33 illustrations portrait recensées disposent d’une variante panoramique dédiée');
  assert.equal(new Set(RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES).size, RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES.length,
    'la liste des variantes panoramiques ne contient aucun doublon');
  for (const adversaireId of RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES) {
    const fichier = new URL(`../public/cards/landscape/${adversaireId}.jpg`, import.meta.url);
    assert.ok(existsSync(fichier), `${adversaireId} : panorama livré`);
    const [largeur, hauteur] = dimensionsJpeg(fichier);
    assert.ok(largeur > hauteur, `${adversaireId} est bien en paysage`);
    assert.ok(Math.abs(largeur / hauteur - 16 / 9) < 0.02, `${adversaireId} est au format 16:9`);
    const etages = RPG_STORY_TOURS.flatMap(tour => tour.etages)
      .filter(etage => illustrationEtageTour(etage) === adversaireId);
    assert.ok(etages.length, `${adversaireId} est utilisé par au moins un étage`);
    for (const etage of etages) {
      assert.equal(illustrationChargementEtage(etage),
        `/cards/landscape/${adversaireId}.jpg?v=etage-panorama-v1`,
        `${etage.id} charge sa variante panoramique dédiée`);
    }
  }
});

test('chargement : chaque illustration couvre tout l’écran derrière le texte', () => {
  const css = readFileSync(new URL('../src/games/rpg-chargement-etage.css', import.meta.url), 'utf8');
  assert.match(css,
    /\.rpg-chargement-etage__illustration\s*\{[^}]*position:\s*absolute;[^}]*inset:\s*0;[^}]*width:\s*100%;[^}]*height:\s*100%;/,
    'le fond illustré couvre toute la surface du chargement');
  assert.match(css,
    /\.rpg-chargement-etage__illustration img\s*\{[^}]*object-fit:\s*cover;[^}]*object-position:\s*center 24%;/,
    'les portraits encore en repli restent cadrés en attendant leur variante dédiée');
});

test('chargement : délai exact, rerender sans redémarrage, annulation et démontage sans lancement tardif', async () => {
  const dom = new JSDOM('<!doctype html><button id="avant">Choisir</button><div id="root"></div>', { url: 'http://localhost/', pretendToBeVisual: true });
  const cles = ['window', 'document', 'IS_REACT_ACT_ENVIRONMENT'];
  const avant = Object.fromEntries(cles.map(cle => [cle, Object.getOwnPropertyDescriptor(globalThis, cle)]));
  Object.assign(globalThis, { window: dom.window, document: dom.window.document, IS_REACT_ACT_ENVIRONMENT: true });
  let horloge = 0, sequence = 0;
  const timers = new Map();
  dom.window.setTimeout = (fn, ms) => { const id = ++sequence; timers.set(id, { fn, fin:horloge+ms }); return id; };
  dom.window.clearTimeout = id => timers.delete(id);
  const avancer = async ms => {
    horloge += ms;
    await act(async () => { for (const [id, timer] of [...timers]) if (timer.fin <= horloge) { timers.delete(id); timer.fn(); } });
  };
  const vite = await createServer({ server: {middlewareMode:true, hmr:false}, appType:'custom', logLevel:'silent' });
  const root = createRoot(document.getElementById('root'));
  try {
    const { default: Chargement } = await vite.ssrLoadModule('/src/games/RpgChargementEtage.jsx');
    const tour = RPG_TOUR_SAUVAGE_TOURS[0];
    const demande = {tour, etage:tour.etages[0], index:0};
    const departs = [], annulations = [];
    const rendu = async (onPret, onAnnuler = () => annulations.push(true)) => act(async () => root.render(React.createElement(Chargement, {demande, onPret, onAnnuler})));
    document.getElementById('avant').focus();
    await rendu(() => departs.push('ancien'));
    assert.ok(document.querySelector('dialog[open]'));
    const sourceChargement = new URL(document.querySelector('dialog img').getAttribute('src'), window.location.origin);
    const sourceAttendue = new URL(illustrationEcranChargementEtage(demande.etage), window.location.origin);
    assert.ok(sourceChargement.pathname.endsWith(sourceAttendue.pathname),
      'le dialogue charge le panorama 16:9 dédié au chargement de la tour');
    assert.equal(sourceChargement.search, sourceAttendue.search, 'la révision de cache de l’image est conservée');
    assert.equal(document.querySelector('dialog').getAttribute('aria-modal'), 'true');
    assert.equal(timers.size, 1);
    await avancer(1000);
    await rendu(requete => departs.push(requete.etage.id));
    assert.equal(timers.size, 1, 'le nouveau callback ne redémarre pas le délai');
    await avancer(1999); assert.deepEqual(departs, []);
    await avancer(1); assert.deepEqual(departs, ['sylve-1']);
    await avancer(3000); assert.equal(departs.length, 1, 'un seul lancement');
    await act(async () => root.render(null));
    assert.equal(document.body.style.overflow, '');
    assert.equal(document.activeElement.id, 'avant');

    await rendu(() => departs.push('annulé'), () => { annulations.push(true); root.render(null); });
    await act(async () => document.querySelector('dialog button').click());
    assert.equal(annulations.length, 1);
    await avancer(3000); assert.deepEqual(departs, ['sylve-1']);
    assert.equal(timers.size, 0);

    await rendu(() => departs.push('démonté'));
    const img = document.querySelector('dialog img');
    await act(async () => img.dispatchEvent(new window.Event('error')));
    assert.ok(img.src.endsWith('/sablier-de-bab-el-combat.jpg'));
    await act(async () => img.dispatchEvent(new window.Event('error')));
    assert.equal(img.hidden, true, 'un échec réseau ne boucle pas et ne masque pas le conseil');
    await act(async () => root.render(null));
    await avancer(3000); assert.deepEqual(departs, ['sylve-1']);
  } finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const cle of cles) { if (avant[cle]) Object.defineProperty(globalThis, cle, avant[cle]); else delete globalThis[cle]; }
  }
});
