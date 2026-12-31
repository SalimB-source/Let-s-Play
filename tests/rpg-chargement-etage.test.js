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
import { RPG_CHARGEMENT_ETAGE_MS, RPG_CONSEILS_ETAGE, RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES, RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES_RECOMPOSEES, RPG_ETAGES_SAUVAGES_ILLUSTRATIONS_PANORAMIQUES, conseilChargementEtage, illustrationChargementEtage, illustrationEcranChargementEtage } from '../src/games/rpgChargementEtage.js';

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

function fichierPublicDepuisIllustration(illustration) {
  const chemin = new URL(illustration, 'https://example.test').pathname;
  return new URL(`../public${chemin}`, import.meta.url);
}

function verifierImage16x9(illustration, contexte) {
  const fichier = fichierPublicDepuisIllustration(illustration);
  assert.ok(existsSync(fichier), `${contexte} : ${fichier.pathname} est livré`);
  const [largeur, hauteur] = dimensionsJpeg(fichier);
  assert.ok(Math.abs(largeur / hauteur - 16 / 9) < 0.02,
    `${contexte} : l’image livrée fait ${largeur}×${hauteur}, ratio ${largeur / hauteur}`);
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
    const nomSource = new URL(illustration, 'https://example.test').pathname.split('/').at(-1).replace(/\.jpg$/i, '');
    const ecranAttendu = RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES_RECOMPOSEES.includes(nomSource)
      ? `/cards/landscape/chargement-16-9/${nomSource}.jpg?v=chargement-16-9-v1`
      : illustration;
    assert.equal(illustrationEcranChargementEtage(etage), ecranAttendu,
      `${etage.id} charge la composition 16:9 uniquement si sa source doit être corrigée`);
    const chemin = fichierPublicDepuisIllustration(illustration);
    assert.ok(existsSync(chemin), `${etage.id} : ${chemin.pathname} livré`);
    const conseil = conseilChargementEtage(etage.id);
    assert.ok(RPG_CONSEILS_ETAGE.includes(conseil));
    assert.ok(conseil.length > 30 && conseil.length < 180);
    assert.equal(conseilChargementEtage(etage.id), conseil);
  }
});

test('les douze étages sauvages conservent leur portrait et chargent chacun sa composition 16:9', () => {
  assert.equal(RPG_ETAGES_SAUVAGES_ILLUSTRATIONS_PANORAMIQUES.length, 12,
    'les douze paliers sauvages ont une composition dédiée');
  const illustrations = new Set();
  for (const tour of RPG_TOUR_SAUVAGE_TOURS) for (const etage of tour.etages) {
    const personnage = personnageEtage(etage.id);
    assert.ok(personnage, `${etage.id} a un gardien connu`);
    const portrait = portraitHistoire(personnage);
    assert.ok(RPG_STORY_OPPONENT_PORTRAITS[personnage], `${personnage} conserve son portrait canonique`);
    assert.equal(illustrationChargementEtage(etage), portrait,
      `${etage.id} garde le portrait utilisé par les autres vues`);
    assert.ok(existsSync(fichierPublicDepuisIllustration(portrait)), `${etage.id} conserve le fichier source du portrait`);

    const illustration = illustrationEcranChargementEtage(etage);
    assert.equal(illustration,
      `/sablier-conquete/tours/chargement-16-9/${etage.id}.jpg?v=${etage.id.startsWith('marees-') ? 'marees-mutantes-16-9-v1' : 'monde-sauvage-16-9-v2'}`,
      `${etage.id} charge sa nouvelle composition panoramique propre`);
    assert.deepEqual(dimensionsJpeg(fichierPublicDepuisIllustration(illustration)), [1600, 900],
      `${etage.id} est peint et livré sur une vraie toile 16:9`);
    assert.ok(!illustrations.has(illustration), `${etage.id} a une illustration propre à cet étage`);
    illustrations.add(illustration);
  }
  assert.equal(illustrations.size, 12, 'les douze étages ont douze compositions différentes');
});

test('toutes les images réellement chargées pour les étages narratifs et sauvages sont en 16:9', () => {
  const tours = [...RPG_STORY_TOURS, ...RPG_TOUR_SAUVAGE_TOURS];
  for (const tour of tours) for (const etage of tour.etages) {
    verifierImage16x9(illustrationEcranChargementEtage(etage), `${tour.id}/${etage.id}`);
  }
});

test('les panoramas dédiés et les compositions recomposées des étages sont livrés en 16:9', () => {
  assert.equal(RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES_RECOMPOSEES.length, 10,
    'les dix sources panoramiques trop larges ont une composition corrigée');
  assert.equal(new Set(RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES_RECOMPOSEES).size,
    RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES_RECOMPOSEES.length,
    'la liste des compositions panoramiques ne contient aucun doublon');
  for (const identifiant of RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES_RECOMPOSEES) {
    const etages = RPG_STORY_TOURS.flatMap(tour => tour.etages).filter(etage => {
      const source = illustrationChargementEtage(etage);
      return new URL(source, 'https://example.test').pathname.endsWith(`/${identifiant}.jpg`);
    });
    assert.ok(etages.length, `${identifiant} est utilisé par au moins un étage narratif`);
    const illustration = `/cards/landscape/chargement-16-9/${identifiant}.jpg?v=chargement-16-9-v1`;
    for (const etage of etages) {
      assert.equal(illustrationEcranChargementEtage(etage), illustration,
        `${etage.id} charge le dérivé 16:9`);
      verifierImage16x9(illustration, `${etage.id}/${identifiant}`);
    }
  }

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
    'les images 16:9 restent cadrées en paysage sans bandes vides');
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
