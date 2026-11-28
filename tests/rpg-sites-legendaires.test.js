import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RPG_SITES_LEGENDAIRES, rpgEtapeVisuelleSite } from '../src/games/rpgSitesLegendaires.js';
import { cardById, RPG_ELEMENTS, carteJouableSansTerrain } from '../src/games/rpgCards.js';
import { cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgNombreDestructions, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { mobaInfliger } from '../src/games/rpgMoba.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPlacementCoherent, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';

function preparer(duel) {
  duel.numeroTour = 20;
  for (const cote of ['joueur', 'sorcier']) for (const element of RPG_ELEMENTS) duel[cote].mana[element] = 30;
}
function pose(duel, cote, id) {
  duel[cote].main.push(id);
  duel[cote].invocationNormaleJouee = false;
  const res = rpgJouerCreature(duel, cote, id);
  assert.equal(res.ok, true, JSON.stringify(res));
  return res.entite;
}
function avancer(duel, n) { for (let i = 0; i < n; i++) { rpgFinDeTour(duel); rpgFinDeTour(duel); } }

test('dix sites jouables, deux par élément, illustrés et audités', () => {
  assert.equal(RPG_SITES_LEGENDAIRES.length, 10);
  for (const element of RPG_ELEMENTS) assert.equal(RPG_SITES_LEGENDAIRES.filter(c => c.element === element).length, 2);
  for (const fiche of RPG_SITES_LEGENDAIRES) {
    const carte = cardById(fiche.id);
    assert.equal(carte.kind, 'site'); assert.equal(carte.rarity, 'mythique');
    assert.ok(carteJouableSansTerrain(carte)); assert.ok(MOBA_CARTES_AUTORISEES.includes(carte.id));
    assert.ok(existsSync(new URL(`../public/cards/${carte.art}.jpg`, import.meta.url)));
    assert.match(cardArtEntite({ carteId: carte.id }), new RegExp(`${carte.id}\\.jpg`));
  }
});

test('chaque site se déclenche après ses Heures et rejoint une seule fois le cimetière, même sans cible', () => {
  for (const carte of RPG_SITES_LEGENDAIRES) {
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
    const site = pose(duel, 'joueur', carte.id);
    assert.equal(rpgPeutAttaquer(site), false);
    const morts = rpgNombreDestructions(duel);
    avancer(duel, carte.site.compteurs - 1);
    assert.equal(site.heures.restants, 1, carte.id);
    avancer(duel, 1);
    assert.ok(!duel.joueur.creatures.includes(site), carte.id);
    assert.equal(duel.joueur.cimetiere.filter(id => id === carte.id).length, 1, carte.id);
    assert.equal(rpgNombreDestructions(duel), morts, carte.id);
  }
});

test('les dix récompenses ont leur effet imprimé', () => {
  for (const carte of RPG_SITES_LEGENDAIRES) {
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
    const allie = pose(duel, 'joueur', 'ashigaru-des-braises');
    duel.tour = 'sorcier'; const ennemi = pose(duel, 'sorcier', 'ashigaru-des-braises'); duel.tour = 'joueur';
    // Grande réserve pour observer les dégâts et les soins sans décès incident.
    allie.pvMax = 10; allie.def = 10; allie.pv = 5; ennemi.pvMax = 10; ennemi.def = 10; ennemi.pv = 10; ennemi.atk = 5;
    const atk = allie.atk;
    const site = pose(duel, 'joueur', carte.id);
    duel.joueur.deck = Array(15).fill('ashigaru-des-braises'); duel.sorcier.deck = Array(15).fill('ashigaru-des-braises');
    const vie = duel.sorcier.pv, vieAllie = duel.joueur.pv;
    avancer(duel, carte.site.compteurs);
    assert.ok(!duel.joueur.creatures.includes(site), carte.id);
    switch (carte.id) {
      case 'forge-des-rois-cendres': assert.equal(ennemi.pv, 8); break;
      case 'sanctuaire-du-phoenix': assert.equal(allie.atk, atk + 2); assert.equal(allie.pvMax, 11); break;
      case 'observatoire-des-marees': assert.equal(allie.pv, 7); assert.equal(duel.joueur.main.length, carte.site.compteurs + 1); break;
      case 'abysses-des-sirens': assert.equal(ennemi.atk, 3); break;
      case 'temple-des-dunes-sans-fin': assert.equal(allie.atk, atk + 1); assert.equal(allie.pvMax, 12); break;
      case 'tombeau-des-soleils': assert.equal(allie.pv, 6); assert.equal(duel.joueur.main.length, carte.site.compteurs + 2); break;
      case 'citadelle-du-dernier-hiver': assert.equal(ennemi.pv, 9); assert.ok(ennemi.gelToursRestants > 0); break;
      case 'clairiere-des-neuf-givres': assert.equal(allie.pv, 9); assert.equal(allie.pvMax, 11); break;
      case 'necropole-des-noms-perdus': assert.equal(ennemi.atk, 4); assert.equal(ennemi.pv, 9); assert.equal(duel.joueur.main.length, carte.site.compteurs + 1); break;
      case 'puits-de-la-lune-noire': assert.equal(duel.sorcier.pv, vie - 2); assert.equal(duel.joueur.pv, vieAllie + 2); break;
      default: assert.fail(carte.id);
    }
  }
});

test('le plateau dessine un cube sans changer la carte en main', () => {
  const jsx = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-sites.css', import.meta.url), 'utf8');
  assert.match(jsx, /estSite \? \(\s*<span className="rpg-site-cube"/);
  assert.match(css, /width: 65%/); assert.match(css, /rotateX\(-90deg\)/);
  assert.match(jsx, /<CompteurCarte type="heures" valeur=\{entite.heures.restants\}/);
});

function conquete() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  for (const voie of duel.moba.lanes) if (voie.id !== 'center') voie.hp = { joueur: 10, sorcier: 10 };
  assert.ok(rpgMulligan(duel, 'joueur', []).ok); assert.ok(rpgMulligan(duel, 'sorcier', []).ok);
  assert.ok(rpgDemarrerManaEssai(duel).ok); preparer(duel);
  return duel;
}
function poserMoba(duel, cote, id, voie, slot = 0) {
  duel[cote].main.push(id); duel.moba.creaturesJouees[cote] = false;
  const res = rpgMobaJouerCreature(duel, cote, id, voie, slot);
  assert.equal(res.ok, true, JSON.stringify(res)); return res.entite;
}

test('Conquête : chaque site peut se poser et se résoudre sans cible', () => {
  for (const carte of RPG_SITES_LEGENDAIRES) {
    const duel = conquete(); const site = poserMoba(duel, 'joueur', carte.id, 'left');
    site.heures.restants = 1;
    avancer(duel, 1);
    assert.equal(duel.joueur.cimetiere.filter(id => id === carte.id).length, 1, carte.id);
    assert.equal(rpgMobaPlacementCoherent(duel), true, carte.id);
  }
});

test('Conquête : les récompenses de zone restent dans la voie du site', () => {
  const duel = conquete();
  duel.tour = 'sorcier';
  const gauche = poserMoba(duel, 'sorcier', 'ashigaru-des-braises', 'left');
  const droite = poserMoba(duel, 'sorcier', 'ashigaru-des-braises', 'right');
  for (const e of [gauche, droite]) { e.pv = 8; e.pvMax = 8; e.def = 8; }
  duel.tour = 'joueur';
  const site = poserMoba(duel, 'joueur', 'forge-des-rois-cendres', 'left'); site.heures.restants = 1;
  avancer(duel, 1);
  assert.equal(gauche.pv, 6); assert.equal(droite.pv, 8);
  assert.ok(rpgMobaPlacementCoherent(duel));
});

test('Conquête : le Puits soigne et frappe la bonne voie même en cas de conquête', () => {
  const duel = conquete();
  const voie = duel.moba.lanes.find(lane => lane.id === 'left');
  voie.hp.joueur = 5; voie.hp.sorcier = 2;
  const site = poserMoba(duel, 'joueur', 'puits-de-la-lune-noire', 'left'); site.heures.restants = 1;
  avancer(duel, 1);
  assert.equal(voie.hp.joueur, 7);
  assert.equal(duel.joueur.cimetiere.filter(id => id === site.carteId).length, 1);
  assert.ok(rpgMobaPlacementCoherent(duel));
});


test('Conquête : le centre conquis transmet les soins et dégâts aux deux flancs', () => {
  const duel = conquete();
  const centre = duel.moba.lanes.find(l => l.id === 'center'); centre.hp.sorcier = 1;
  assert.ok(mobaInfliger(duel.moba, 'joueur', 'center', 1).conquered);
  for (const voie of duel.moba.lanes.filter(l => l.id !== 'center')) voie.hp = { joueur: 5, sorcier: 10 };
  const site = poserMoba(duel, 'joueur', 'puits-de-la-lune-noire', 'center'); site.heures.restants = 1;
  avancer(duel, 1);
  for (const voie of duel.moba.lanes.filter(l => l.id !== 'center')) {
    assert.equal(voie.hp.joueur, 7); assert.equal(voie.hp.sorcier, 8);
  }
  assert.ok(rpgMobaPlacementCoherent(duel));
});

test('le protocole PvP accepte la pose de sites sans autoriser le tour adverse', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck });
  rpgMulligan(duel, 'joueur', []); rpgMulligan(duel, 'sorcier', []); preparer(duel);
  duel.joueur.main.push('forge-des-rois-cendres');
  duel.sorcier.main.push('puits-de-la-lune-noire');
  assert.equal(rpgPvpAppliquer(duel, 'sorcier', { type: 'jouer-carte', carteId: 'puits-de-la-lune-noire' }).ok, false);
  assert.equal(rpgPvpAppliquer(duel, 'joueur', { type: 'jouer-carte', carteId: 'forge-des-rois-cendres' }).ok, true);
  assert.equal(duel.joueur.creatures.at(-1).heures.restants, 2);
});

test('en PvP, chaque joueur peut résoudre le choix de Bimini sans action locale non synchronisée', async () => {
  const { rpgPvpVue } = await import('../src/games/rpgPvp.js');
  for (const cote of ['joueur', 'sorcier']) {
    const deck = Array(30).fill('ashigaru-des-braises');
    const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, pvp: true });
    rpgMulligan(duel, 'joueur', []); rpgMulligan(duel, 'sorcier', []); preparer(duel);
    duel.tour = cote;
    const cible = pose(duel, cote, 'ashigaru-des-braises');
    const site = pose(duel, cote, 'source-de-bimini');
    site.heures.restants = 1;
    avancer(duel, 1);
    assert.equal(duel.siteEnAttente?.cote, cote);
    assert.equal(rpgPvpVue(duel, cote).siteEnAttente.cote, 'joueur');
    assert.equal(rpgPvpAppliquer(duel, cote, { type: 'fin-de-tour' }).ok, false);
    assert.equal(rpgPvpAppliquer(duel, cote, { type: 'resoudre-site', cibleId: site.id }).ok, false);
    assert.equal(rpgPvpAppliquer(duel, cote, { type: 'resoudre-site', cibleId: cible.id }).ok, true);
    assert.equal(duel.siteEnAttente, null);
    assert.equal(duel[cote].cimetiere.filter(id => id === 'source-de-bimini').length, 1);
  }
});

test('le gel de la Citadelle ne traite jamais un site adverse comme une créature', () => {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
  duel.tour = 'sorcier'; const autreSite = pose(duel, 'sorcier', 'le-tresor-de-lima'); autreSite.heures.restants = 10;
  duel.tour = 'joueur'; const citadelle = pose(duel, 'joueur', 'citadelle-du-dernier-hiver'); citadelle.heures.restants = 1;
  avancer(duel, 1);
  assert.equal(autreSite.gelToursRestants ?? 0, 0);
  assert.ok(duel.sorcier.creatures.includes(autreSite));
});


test('chaque site progresse visuellement à chaque Heure retirée sans changer sa fiche', () => {
  for (const carte of RPG_SITES_LEGENDAIRES) {
    for (let restants = carte.site.compteurs; restants >= 1; restants -= 1) {
      const entite = { carteId: carte.id, heures: { restants } };
      assert.equal(rpgEtapeVisuelleSite(carte, entite), carte.site.compteurs - restants, carte.id);
      const art = carte.site.arts[restants] ?? carte.id;
      assert.ok(existsSync(new URL(`../public/cards/${art}.jpg`, import.meta.url)), `${carte.id} étape ${restants}`);
      assert.match(cardArtEntite(entite), new RegExp(`${art}\\.jpg`));
    }
    assert.equal(carte.art, carte.id, 'la fiche conserve sa peinture initiale');
  }
  assert.equal(rpgEtapeVisuelleSite(cardById('source-de-bimini'), { heures: { restants: 1 } }), 0);
});

test('tous les sites possèdent une peinture distincte à chaque palier visible', () => {
  for (const carte of RPG_SITES_LEGENDAIRES) {
    const arts = Array.from({ length: carte.site.compteurs }, (_, i) => carte.site.arts[carte.site.compteurs - i]);
    assert.ok(arts.every(Boolean), `${carte.id} : aucune étape manquante`);
    assert.equal(new Set(arts).size, carte.site.compteurs, carte.id);
    const fichiers = arts.map((art) => readFileSync(new URL(`../public/cards/${art}.jpg`, import.meta.url)).toString('base64'));
    assert.equal(new Set(fichiers).size, carte.site.compteurs, `${carte.id} : peintures différentes`);
  }
});

test('le retrait des Heures fait progresser les étapes en Duel et en Conquête', () => {
  for (const carte of RPG_SITES_LEGENDAIRES) {
    for (const moba of [false, true]) {
      const duel = moba ? conquete() : rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
      if (!moba) preparer(duel);
      const entite = moba ? poserMoba(duel, 'joueur', carte.id, 'left') : pose(duel, 'joueur', carte.id);
      assert.equal(rpgEtapeVisuelleSite(carte, entite), 0);
      let artPrecedent = cardArtEntite(entite);
      for (let etape = 1; etape < carte.site.compteurs; etape += 1) {
        avancer(duel, 1);
        assert.equal(entite.heures.restants, carte.site.compteurs - etape, `${carte.id} ${moba ? 'Conquête' : 'Duel'}`);
        assert.equal(rpgEtapeVisuelleSite(carte, entite), etape);
        const art = cardArtEntite(entite);
        assert.notEqual(art, artPrecedent, `${carte.id} : changement d'illustration`);
        artPrecedent = art;
      }
    }
  }
});
