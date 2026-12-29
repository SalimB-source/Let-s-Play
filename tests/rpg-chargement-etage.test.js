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
import { RPG_CHARGEMENT_ETAGE_MS, RPG_CONSEILS_ETAGE, RPG_ETAGES_ILLUSTRATIONS_PANORAMIQUES, conseilChargementEtage, illustrationChargementEtage } from '../src/games/rpgChargementEtage.js';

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
    const chemin = new URL(`../public${new URL(illustration, 'https://example.test').pathname}`, import.meta.url);
    assert.ok(existsSync(chemin), `${etage.id} : ${chemin.pathname} livré`);
    const conseil = conseilChargementEtage(etage.id);
    assert.ok(RPG_CONSEILS_ETAGE.includes(conseil));
    assert.ok(conseil.length > 30 && conseil.length < 180);
    assert.equal(conseilChargementEtage(etage.id), conseil);
  }
});

test('les neuf étages du Monde sauvage chargent le portrait canonique de leur adversaire', () => {
  for (const tour of RPG_TOUR_SAUVAGE_TOURS) for (const etage of tour.etages) {
    const personnage = personnageEtage(etage.id);
    assert.ok(personnage, `${etage.id} a un gardien connu`);
    assert.ok(RPG_STORY_OPPONENT_PORTRAITS[personnage], `${personnage} a un portrait dédié`);
    const illustration = illustrationChargementEtage(etage);
    assert.equal(illustration, portraitHistoire(personnage));
    const chemin = new URL(`../public/${RPG_STORY_OPPONENT_PORTRAITS[personnage]}`, import.meta.url);
    assert.ok(existsSync(chemin), `${etage.id} charge ${chemin.pathname}`);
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
    const tour = RPG_STORY_TOURS[0];
    const demande = {tour, etage:tour.etages[0], index:0};
    const departs = [], annulations = [];
    const rendu = async (onPret, onAnnuler = () => annulations.push(true)) => act(async () => root.render(React.createElement(Chargement, {demande, onPret, onAnnuler})));
    document.getElementById('avant').focus();
    await rendu(() => departs.push('ancien'));
    assert.ok(document.querySelector('dialog[open]'));
    const sourceChargement = new URL(document.querySelector('dialog img').getAttribute('src'), window.location.origin);
    const sourceAttendue = new URL(illustrationChargementEtage(demande.etage), window.location.origin);
    assert.ok(sourceChargement.pathname.endsWith(sourceAttendue.pathname),
      'le dialogue charge l’image du gardien précis, pas celle de la tour entière');
    assert.equal(sourceChargement.search, sourceAttendue.search, 'la révision de cache de l’image est conservée');
    assert.equal(document.querySelector('dialog').getAttribute('aria-modal'), 'true');
    assert.equal(timers.size, 1);
    await avancer(1000);
    await rendu(requete => departs.push(requete.etage.id));
    assert.equal(timers.size, 1, 'le nouveau callback ne redémarre pas le délai');
    await avancer(1999); assert.deepEqual(departs, []);
    await avancer(1); assert.deepEqual(departs, ['listes-1']);
    await avancer(3000); assert.equal(departs.length, 1, 'un seul lancement');
    await act(async () => root.render(null));
    assert.equal(document.body.style.overflow, '');
    assert.equal(document.activeElement.id, 'avant');

    await rendu(() => departs.push('annulé'), () => { annulations.push(true); root.render(null); });
    await act(async () => document.querySelector('dialog button').click());
    assert.equal(annulations.length, 1);
    await avancer(3000); assert.deepEqual(departs, ['listes-1']);
    assert.equal(timers.size, 0);

    await rendu(() => departs.push('démonté'));
    const img = document.querySelector('dialog img');
    await act(async () => img.dispatchEvent(new window.Event('error')));
    assert.ok(img.src.endsWith('/sablier-de-bab-el-combat.jpg'));
    await act(async () => img.dispatchEvent(new window.Event('error')));
    assert.equal(img.hidden, true, 'un échec réseau ne boucle pas et ne masque pas le conseil');
    await act(async () => root.render(null));
    await avancer(3000); assert.deepEqual(departs, ['listes-1']);
  } finally {
    await act(async () => root.unmount()); await vite.close(); dom.window.close();
    for (const cle of cles) { if (avant[cle]) Object.defineProperty(globalThis, cle, avant[cle]); else delete globalThis[cle]; }
  }
});
