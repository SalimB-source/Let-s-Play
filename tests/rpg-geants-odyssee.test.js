/**
 * Le Chant des Géants — six géants guerriers éparpillés sur les cinq couleurs.
 * ---------------------------------------------------------------------------
 * Inspiration : *L'Odyssée* de Christopher Nolan (2026) — Polyphème, le
 * Cyclope de la grotte, et les Lestrygons d'Antiphatès qui écrasent la flotte
 * à coups de rocs. Le cycle est **éparpillé** : deux Braise (le Cyclope et
 * son frère berger), une Eau, un Sable, une Neige, une Ténèbres — chaque
 * couleur du jeu reçoit son géant, aucune ne concentre le set.
 *
 * Identité de jeu : **Écrasement** (`overkill`). Cinq des six géants portent
 * le mot-clé ; le Lestrygon des brumes, gardien du port gelé, est le seul à
 * s'en écarter — il gèle à l'arrivée au lieu d'écraser. Chaque géant ajoute
 * un moment du voyage : le pan de falaise, la coque renvoyée au large, le
 * souffle qui fige, la malédiction criée dans le noir.
 *
 * Le cycle est vérifié sur trois plans, comme les cycles qui l'ont ouvert :
 *   1. l'identité imprimée (paliers, cadres, peintures livrées) ;
 *   2. la collection (hors dotation, étal, booster) ;
 *   3. le comportement **réel** dans le moteur — les effets réutilisent des
 *      hooks déjà éprouvés au catalogue, aucun n'ajoute de mécanique.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, openSync, readSync, closeSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  cardById, cardColors, cardFrameInfo, cardCopyLimit, cardHasShinyFrame,
  RPG_CREATURE_CARDS, RPG_DUEL_CARDS, RPG_ELEMENTS,
} from '../src/games/rpgCards.js';
import { cardArt, CARD_ART_LARGEUR, CARD_ART_HAUTEUR } from '../src/games/rpgCardArt.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { prixCarteDirecte } from '../src/games/rpgSoukDirect.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { pastillesPourCarte, effetsDetailles } from '../src/games/effetIcons.js';
import { tribusDeCarte } from '../src/games/rpgDeckAuto.js';
import { rpgLancerAttaque, rpgFinDeTour,
} from '../src/games/rpgDuel.js';
import { rpgNouveauDuelAvance as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

const BERGER = 'cyclope-berger';
const POLYPHEME = 'polypheme-le-cyclope';
const ANTIPHATES = 'antiphates-roi-des-lestrygons';
const ROCS = 'lestrygon-lanceur-de-rocs';
const BRUMES = 'lestrygon-des-brumes';
const AVEUGLE = 'polypheme-l-aveugle';

/** Les fiches du cycle : palier, rareté, couleur, prix à l'étal. */
const CYCLE = [
  { id: BERGER, element: 'braise', palier: [4, 4, 5], rarete: 'inhabituelle', prix: 80 },
  { id: POLYPHEME, element: 'braise', palier: [8, 9, 8], rarete: 'mythique', prix: 300 },
  { id: ANTIPHATES, element: 'eau', palier: [6, 7, 7], rarete: 'mythique', prix: 300 },
  { id: ROCS, element: 'sable', palier: [4, 4, 2], rarete: 'rare', prix: 150 },
  { id: BRUMES, element: 'neige', palier: [5, 5, 8], rarete: 'rare', prix: 150 },
  { id: AVEUGLE, element: 'tenebres', palier: [5, 6, 6], rarete: 'rare', prix: 150 },
];

const PLEIN = { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 };

/** Un duel aux réserves pleines ; `rng` figé pour un combat reproductible. */
function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  for (const camp of ['joueur', 'sorcier']) {
    d[camp].mana = { ...PLEIN };
    d[camp].or = 50;
    d[camp].deck = ['chien-du-guet', 'chien-du-guet', 'chien-du-guet'];
  }
  d.tour = 'joueur';
  return d;
}

function plein(d) {
  for (const camp of ['joueur', 'sorcier']) {
    d[camp].mana = { ...PLEIN };
    d[camp].or = 50;
  }
}

/** Pose une carte pour le camp qui joue : le tour suit le camp, pas l'inverse. */
function poser(d, camp, id, cibleId = null) {
  plein(d);
  d.tour = camp;
  d[camp].main.push(id);
  const resultat = rpgJouerCreature(d, camp, id, cibleId);
  assert.equal(resultat.ok, true, `${id} se joue (${resultat.raison ?? 'ok'})`);
  return resultat.entite;
}

/** Un changement de tour, réserves regarnies : on teste l'effet, pas le mana. */
function tourSuivant(d) {
  rpgFinDeTour(d);
  plein(d);
}

/** Largeur/hauteur d'un JPEG lues dans son en-tête SOF (lecteur du dépôt). */
function dimensionsJpeg(chemin) {
  const descripteur = openSync(chemin, 'r');
  try {
    const entete = Buffer.alloc(64 * 1024);
    const lus = readSync(descripteur, entete, 0, entete.length, 0);
    for (let i = 2; i + 9 < lus;) {
      if (entete[i] !== 0xff) { i += 1; continue; }
      const balise = entete[i + 1];
      const estSof = balise >= 0xc0 && balise <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(balise);
      if (estSof) return [entete.readUInt16BE(i + 7), entete.readUInt16BE(i + 5)];
      i += 2 + entete.readUInt16BE(i + 2);
    }
  } finally {
    closeSync(descripteur);
  }
  throw new Error(`${chemin} : en-tête SOF introuvable`);
}

// ---------------------------------------------------------------------------
// 1. Le cycle comme ensemble : éparpillé sur les cinq couleurs
// ---------------------------------------------------------------------------

test('le cycle compte six Géants, tous de type Géant, un seul exemplaire chacun', () => {
  assert.equal(CYCLE.length, 6);
  for (const { id } of CYCLE) {
    const c = cardById(id);
    assert.ok(c, `${id} existe au catalogue`);
    assert.equal(c.kind ?? 'creature', 'creature');
    assert.match(c.typeLine, /Géant/u, `${id} est bien un Géant`);
    assert.equal(c.set, 'chant-des-geants', `${id} appartient au Chant des Géants`);
    assert.equal(cardColors(c).length, 1, `${id} est monocouleur : l'éparpillement passe par les couleurs, pas par les hybrides`);
    assert.equal(RPG_DUEL_CARDS.filter((carte) => carte.id === id).length, 1, 'un seul exemplaire au catalogue');
    assert.ok(RPG_CREATURE_CARDS.some((carte) => carte.id === id), `${id} est une créature du catalogue`);
  }
});

test('le cycle couvre les cinq couleurs : aucune n’est oubliée, la Braise en reçoit deux', () => {
  const comptes = Object.fromEntries(RPG_ELEMENTS.map((element) => [element, 0]));
  for (const { id } of CYCLE) {
    for (const couleur of cardColors(cardById(id))) comptes[couleur] += 1;
  }
  assert.deepEqual(comptes, { braise: 2, eau: 1, sable: 1, neige: 1, tenebres: 1 },
    'le Cyclope et son frère berger en Braise, un géant par couleur ensuite');
});

test('les géants varient leurs forces : Écrasement, Fauchage, destruction de site et aura de fin de tour', () => {
  for (const id of [BERGER, POLYPHEME, AVEUGLE]) {
    assert.equal(cardById(id).overkill, true, `${id} porte l’Écrasement`);
  }
  assert.equal(cardById(ANTIPHATES).fauchage, true, 'Antiphatès porte le Fauchage');
  assert.equal(cardById(ROCS).arrivee?.type, 'detruire-site-legendaire', 'Lestrygon lanceur de rocs détruit un site légendaire');
  assert.equal(cardById(BRUMES).defenseur, true, 'Lestrygon des brumes est Défenseur');
  assert.deepEqual(cardById(BRUMES).finTour, { type: 'degats-autour', amount: 2 }, 'Lestrygon des brumes inflige 2 dégâts autour en fin de tour');
});

test('la signature des géants : beaucoup de vie et une force de destruction', () => {
  // Un géant est une masse : attaque et défense élevées pour son coût. Chaque
  // géant du cycle tient la table (DEF ≥ 5) et la brise (ATK ≥ 4),
  // sauf le lanceur de rocs, rééquilibré en tireur fragile 4/2.
  for (const { id } of CYCLE) {
    const c = cardById(id);
    if (id === ROCS) { assert.deepEqual([c.atk, c.def], [4, 2]); continue; }
    assert.ok(c.atk >= 4, `${id} frappe fort : ${c.atk} ATK`);
    assert.ok(c.def >= 5, `${id} encaisse beaucoup : ${c.def} DEF`);
    assert.ok(c.atk + c.def >= 9, `${id} est une masse : ${c.atk + c.def} points de corps`);
  }
});

test('les six géants sont reconnus comme grosses bêtes par le deck-builder', () => {
  for (const { id } of CYCLE) {
    assert.ok(tribusDeCarte(cardById(id)).has('geant'), `${id} porte la tribu géant`);
  }
});

// ---------------------------------------------------------------------------
// 2. Identité imprimée, cadre, peinture, collection, aperçu
// ---------------------------------------------------------------------------

for (const { id, element, palier, rarete, prix } of CYCLE) {
  test(`${id} : palier, cadre et rareté conformes`, () => {
    const c = cardById(id);
    assert.deepEqual([c.cost, c.atk, c.def], palier);
    assert.equal(c.rarity, rarete);
    assert.deepEqual(cardColors(c), [element]);
    assert.equal(cardFrameInfo(c).key, element, 'un cadre monocouleur, celui de sa couleur');
    assert.equal(cardHasShinyFrame(c), rarete === 'mythique', 'seules les mythiques brillent');
    assert.equal(cardCopyLimit(c), rarete === 'mythique' ? 1 : 2);
    assert.ok(c.text && c.flavor, 'texte de règle et citation sont écrits');
  });

  test(`${id} : peinture livrée en 768 × 960, sous le plafond`, () => {
    assert.equal(cardArt(cardById(id)), `/cards/${id}.jpg${id === AVEUGLE ? '?v=cyclope-oeil-unique-v2' : ''}`);
    const chemin = fileURLToPath(new URL(`../public/cards/${id}.jpg`, import.meta.url));
    assert.ok(existsSync(chemin), `${id}.jpg est livré`);
    assert.deepEqual(dimensionsJpeg(chemin), [CARD_ART_LARGEUR, CARD_ART_HAUTEUR]);
    assert.ok(readFileSync(chemin).length < 260 * 1024, 'sous les 260 Ko');
  });

  test(`${id} : hors dotation, vendu à l'étal, ouvrable en booster`, () => {
    assert.equal(COLLECTION_DEPART.includes(id), false, 'le cycle ne se donne pas d’entrée');
    assert.equal(prixCarteDirecte(id), prix);
    assert.equal(carteAuVivier(id), true);
  });

  test(`${id} : l'aperçu ne perd aucun mot hors la phrase d'Écrasement`, () => {
    // La phrase d'Écrasement est l'explication du mot-clé : elle vit dans la
    // définition de la pastille, pas dans l'aperçu — comme pour toutes les
    // cartes Overkill du catalogue. Tout le reste doit rester lisible.
    const c = cardById(id);
    const mots = (t) => new Set(String(t).toLowerCase().match(/[a-z0-9à-ÿ]+/gu) ?? []);
    const { pastilles, texte } = effetsDetailles(c);
    const affiches = mots([
      texte,
      ...pastilles.map((p) => (p.valeur != null ? `${p.label} ${p.valeur}` : p.label)),
      ...pastilles.map((p) => p.description),
    ].filter(Boolean).join(' '));
    const reste = c.text.replace(/Overkill — [^.]*\./u, '');
    for (const mot of mots(reste)) {
      assert.ok(affiches.has(mot), `« ${mot} » reste lisible dans l'aperçu`);
    }
  });
}

test('les pastilles du cycle nomment ses mots-clés, sans nouveau symbole', () => {
  const labels = (id) => pastillesPourCarte(cardById(id))
    .map((p) => (p.valeur != null ? `${p.label} ${p.valeur}` : p.label));
  assert.deepEqual(labels(BERGER), ['Overkill']);
  assert.deepEqual(labels(POLYPHEME), ['Overkill']);
  assert.deepEqual(labels(ANTIPHATES), ['Fauchage', 'Rebond']);
  assert.deepEqual(labels(ROCS), []);
  assert.deepEqual(labels(BRUMES), ['Défenseur']);
  assert.deepEqual(labels(AVEUGLE), ['Overkill', 'Malédiction 1']);
});

// ---------------------------------------------------------------------------
// 3. Comportements réels
// ---------------------------------------------------------------------------

test('Polyphème : le pan de falaise — 3 dégâts à une créature désignée, l’autre épargnée', () => {
  const d = duel();
  const cible = poser(d, 'sorcier', 'dune-marchante'); // 2/4
  const intacte = poser(d, 'sorcier', 'chien-du-guet');
  const geant = poser(d, 'joueur', POLYPHEME, cible.id);
  assert.ok(d.joueur.creatures.includes(geant));
  assert.equal(cible.pv, 1, '4 PV − 3 dégâts');
  assert.equal(intacte.pv, 2, 'la frappe est ciblée : la voisine est épargnée');
  assert.equal(d.sorcier.creatures.length, 2, 'le pan de falaise blesse, il n’exile pas');
});

test('Antiphatès : les rocs pleuvent — la coque visée repart en main, puis une carte piochée', () => {
  const d = duel();
  const cible = poser(d, 'sorcier', 'chien-du-guet'); // coût 2, sous le seuil de 4
  const geant = poser(d, 'joueur', ANTIPHATES, cible.id);
  assert.ok(d.joueur.creatures.includes(geant));
  assert.equal(d.sorcier.creatures.length, 0, 'la coque visée quitte la table');
  assert.equal(d.sorcier.main.includes('chien-du-guet'), true, 'elle repart dans la main de son propriétaire');
  assert.equal(d.sorcier.cimetiere.includes('chien-du-guet'), false, 'ce n’est pas une destruction');
  assert.equal(d.joueur.main.length, 1, 'Antiphatès fait piocher son propriétaire');
  assert.ok(d.log.some((ligne) => /Chien du guet retourne dans la main/u.test(ligne)));
});

test('Lestrygon des brumes : défenseur qui inflige 2 dégâts autour de lui en fin de tour (allié et adversaire)', () => {
  const d = duel();
  const allie = poser(d, 'joueur', 'chien-du-guet'); // 2/2, emplacement 0 (front joueur)
  allie.emplacement = 0;
  const brumes = poser(d, 'joueur', BRUMES); // 5/8, emplacement 1 (front joueur, adjacent à 0)
  brumes.emplacement = 1;
  const adv = poser(d, 'sorcier', 'dune-marchante'); // 2/4, emplacement 1 (front sorcier, adjacent à front joueur 1)
  adv.emplacement = 1;
  tourSuivant(d); // fin de tour joueur -> passe au sorcier, déclenche finTour de BRUMES
  assert.equal(allie.pv, 0, 'l’allié adjacent subit 2 dégâts');
  assert.equal(adv.pv, 2, 'l’adversaire adjacent subit 2 dégâts (4 − 2)');
  assert.equal(brumes.pv, 8, 'Lestrygon des brumes ne s’inflige pas ses propres dégâts');
});

test('Polyphème l’aveuglé : sa malédiction ôte 1 ATK à toute la table adverse', () => {
  const d = duel();
  const premiere = poser(d, 'sorcier', 'dune-marchante'); // 2 ATK
  const seconde = poser(d, 'sorcier', 'chien-du-guet'); // 2 ATK
  poser(d, 'joueur', AVEUGLE);
  assert.equal(premiere.maledictionBonus, -1, 'la malédiction s’applique à la première');
  assert.equal(seconde.maledictionBonus, -1, '…et à la seconde : c’est une aura, pas un ciblage');
  assert.equal(premiere.atk, 1, '2 − 1 ATK tant que l’aveuglé est en jeu');
  assert.equal(seconde.atk, 1);
});

test('Cyclope berger : l’Écrasement — l’excédent de ses dégâts traverse le bloqueur et atteint le sorcier', () => {
  const d = duel();
  const geant = poser(d, 'joueur', BERGER); // 4/5
  tourSuivant(d);
  tourSuivant(d);
  const bloqueur = poser(d, 'sorcier', 'chien-du-guet'); // 2/2
  geant.ready = true;
  bloqueur.ready = true;
  const pvSorcierAvant = d.sorcier.pv;
  const combat = rpgLancerAttaque(d, 'joueur', [geant.id], { [geant.id]: [bloqueur.id] });
  assert.equal(combat.ok, true);
  assert.equal(bloqueur.pv, 0, 'le bloqueur tombe sous les 4 dégâts');
  assert.equal(d.sorcier.creatures.includes(bloqueur), false, 'le bloqueur est détruit');
  assert.equal(d.sorcier.pv, pvSorcierAvant - 2, '2 dégâts d’excédent (4 − 2) percent jusqu’au sorcier');
  assert.equal(geant.pv, 3, 'le géant encaisse les 2 dégâts du bloqueur : 5 − 2');
});

test('Lestrygon lanceur de rocs : il frappe à distance et détruit un site légendaire adverse à l’arrivée', () => {
  const d = duel();
  assert.equal(cardById(ROCS).distance, true, 'le rocher part de loin');
  const site = poser(d, 'sorcier', 'forge-des-rois-cendres');
  assert.equal(d.sorcier.creatures.includes(site), true, 'le site légendaire adverse est en jeu');
  const geant = poser(d, 'joueur', ROCS, site.id);
  assert.ok(d.joueur.creatures.includes(geant));
  assert.equal(d.sorcier.creatures.includes(site), false, 'le site légendaire adverse est détruit');
  assert.ok(d.sorcier.cimetiere.includes('forge-des-rois-cendres'), 'le site détruit part au cimetière');
});
