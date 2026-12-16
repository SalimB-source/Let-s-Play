import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RPG_SITES_LEGENDAIRES, rpgEtapeVisuelleSite } from '../src/games/rpgSitesLegendaires.js';
import { cardById, RPG_ELEMENTS, carteJouableSansTerrain } from '../src/games/rpgCards.js';
import { cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgNombreDestructions, rpgMulligan, rpgDemarrerManaEssai, rpgBlesserCreature, rpgActiverCapacite, rpgCiblesActivationLegales, rpgEnvoyerCreatureCimetiere, rpgResoudreSiteCible, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { mobaInfliger } from '../src/games/rpgMoba.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPlacementCoherent, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaResoudreSite, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';

function preparer(duel) {
  duel.numeroTour = 20;
  duel.joueur.or = duel.sorcier.or = 100;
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

test('quatorze sites jouables, illustrés et audités', () => {
  assert.equal(RPG_SITES_LEGENDAIRES.length, 14);
  for (const element of RPG_ELEMENTS) assert.ok(RPG_SITES_LEGENDAIRES.filter(c => c.element === element).length >= 2);
  for (const fiche of RPG_SITES_LEGENDAIRES) {
    const carte = cardById(fiche.id);
    assert.equal(carte.kind, 'site'); assert.ok(['mythique', 'rare'].includes(carte.rarity));
    assert.ok(carteJouableSansTerrain(carte)); assert.ok(MOBA_CARTES_AUTORISEES.includes(carte.id));
    assert.ok(existsSync(new URL(`../public/cards/${carte.art}.jpg`, import.meta.url)));
    assert.match(cardArtEntite({ carteId: carte.id }), new RegExp(`${carte.id}\\.jpg`));
  }
});

test('chaque site reste en jeu avec ses PV propres après ses Heures, même sans cible', () => {
  for (const carte of RPG_SITES_LEGENDAIRES) {
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
    const site = pose(duel, 'joueur', carte.id);
    assert.equal(rpgPeutAttaquer(site), false);
    assert.notEqual(site.pv, 10);
    assert.ok(rpgBlesserCreature(duel, 'joueur', site.id, 10).protegee);
    const morts = rpgNombreDestructions(duel);
    avancer(duel, carte.site.compteurs - 1);
    assert.equal(site.heures.restants, 1, carte.id);
    avancer(duel, 1);
    assert.ok(duel.joueur.creatures.includes(site), carte.id);
    assert.equal(site.pv, carte.site.pv, carte.id);
    assert.equal(duel.joueur.cimetiere.filter(id => id === carte.id).length, 0, carte.id);
    assert.equal(rpgNombreDestructions(duel), morts, carte.id);
  }
});

test('les dix récompenses ont leur effet imprimé', () => {
  for (const carte of RPG_SITES_LEGENDAIRES.filter(c => !c.site.orParTour)) {
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
    const allie = pose(duel, 'joueur', 'ashigaru-des-braises');
    duel.tour = 'sorcier'; const ennemi = pose(duel, 'sorcier', 'ashigaru-des-braises'); duel.tour = 'joueur';
    // Grande réserve pour observer les dégâts et les soins sans décès incident.
    allie.pvMax = 10; allie.def = 10; allie.pv = 5; ennemi.pvMax = 10; ennemi.def = 10; ennemi.pv = 10; ennemi.atk = 5;
    const atk = allie.atk;
    const site = pose(duel, 'joueur', carte.id);
    duel.joueur.deck = Array(15).fill('ashigaru-des-braises'); duel.sorcier.deck = Array(15).fill('ashigaru-des-braises');
    if (['sanctuaire-du-phoenix', 'tombeau-des-soleils'].includes(carte.id)) duel.joueur.cimetiere.push('ashigaru-des-braises');
    const vie = duel.sorcier.pv, vieAllie = duel.joueur.pv;
    avancer(duel, carte.site.compteurs);
    assert.ok(duel.joueur.creatures.includes(site), carte.id);
    if (['sanctuaire-du-phoenix', 'tombeau-des-soleils'].includes(carte.id)) {
      const choix = rpgCartesRenfortChoisi(duel, 'joueur').find(c => c.admissible);
      assert.ok(choix, carte.id);
      assert.equal(rpgResoudreRenfortChoisi(duel, 'joueur', choix.index).ok, true, carte.id);
      assert.ok(duel.joueur.creatures.some(e => e.carteId === 'ashigaru-des-braises'), carte.id);
    }
    switch (carte.id) {
      case 'forge-des-rois-cendres': assert.equal(ennemi.pv, 8); assert.equal(allie.pvMax, 11); break;
      case 'sanctuaire-du-phoenix': assert.equal(allie.atk, atk + 1); break;
      case 'observatoire-des-marees': assert.equal(allie.pv, 9); assert.equal(duel.joueur.main.length, 1); break;
      case 'abysses-des-sirens': assert.equal(ennemi.atk, 3); assert.ok(ennemi.venin?.atk < 0); break;
      case 'temple-des-dunes-sans-fin': assert.equal(allie.atk, atk + 2); break;
      case 'tombeau-des-soleils': assert.equal(allie.atk, atk); break;
      case 'citadelle-du-dernier-hiver': assert.equal(ennemi.pv, 10); assert.ok(ennemi.gelToursRestants > 0); break;
      case 'clairiere-des-neuf-givres': assert.equal(allie.pv, 8); break;
      case 'necropole-des-noms-perdus': assert.equal(ennemi.atk, 3); assert.equal(ennemi.pv, 8); break;
      case 'puits-de-la-lune-noire': assert.equal(duel.sorcier.pv, vie - 4); assert.equal(duel.joueur.pv, vieAllie + 4); break;
      default: assert.fail(carte.id);
    }
  }
});

test('le plateau dessine un carré sans changer la carte en main', () => {
  const jsx = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-sites.css', import.meta.url), 'utf8');
  assert.match(jsx, /siteCube \? \(\s*<span className="rpg-site-cube"/);
  assert.match(css, /width: 80%/); assert.match(css, /aspect-ratio: 1/); assert.doesNotMatch(css, /rotate[XYZ]\(/);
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
    assert.equal(site.pv, carte.site.pv, carte.id);
    assert.ok(duel.joueur.creatures.includes(site), carte.id);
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
  assert.ok(!duel.joueur.creatures.includes(site));
  assert.ok(duel.joueur.exil.includes(site.carteId));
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
    assert.equal(duel[cote].creatures.find(e => e.id === site.id)?.pv, 8);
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
  assert.equal(rpgEtapeVisuelleSite(cardById('source-de-bimini'), { heures: { restants: 1 } }), 2);
  assert.equal(rpgEtapeVisuelleSite(cardById('source-de-bimini'), { siteEveille: true }), 2);
  assert.match(cardArtEntite({ carteId: 'forge-des-rois-cendres', siteEveille: true }), /forge-des-rois-cendres-1\.jpg/);
  assert.match(cardArtEntite({ carteId: 'source-de-bimini', siteEveille: true }), /source-de-bimini-0\.jpg/);
});

test('les sites élémentaires possèdent une peinture distincte à chaque palier visible', () => {
  for (const carte of RPG_SITES_LEGENDAIRES.filter(c => !c.site.orParTour)) {
    const arts = Array.from({ length: carte.site.compteurs }, (_, i) => carte.site.arts[carte.site.compteurs - i]);
    assert.ok(arts.every(Boolean), `${carte.id} : aucune étape manquante`);
    assert.equal(new Set(arts).size, carte.site.compteurs, carte.id);
    const fichiers = arts.map((art) => readFileSync(new URL(`../public/cards/${art}.jpg`, import.meta.url)).toString('base64'));
    assert.equal(new Set(fichiers).size, carte.site.compteurs, `${carte.id} : peintures différentes`);
  }
});

test('le retrait des Heures fait progresser les étapes en Duel et en Conquête', () => {
  for (const carte of RPG_SITES_LEGENDAIRES.filter(c => !c.site.orParTour)) {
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

test('les auras suivent les nouvelles créatures et disparaissent avec leur source sans soigner les blessures', () => {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
  const site = pose(duel, 'joueur', 'sanctuaire-du-phoenix');
  avancer(duel, 3);
  const allie = pose(duel, 'joueur', 'ashigaru-des-braises');
  const fiche = cardById(allie.carteId);
  assert.equal(allie.atk, fiche.atk + 2);
  assert.equal(allie.pvMax, fiche.def + 1);
  rpgBlesserCreature(duel, 'joueur', allie.id, 1);
  rpgBlesserCreature(duel, 'joueur', site.id, 10);
  assert.equal(allie.atk, fiche.atk);
  assert.equal(allie.pvMax, fiche.def);
  assert.equal(allie.pv, Math.max(1, fiche.def - 1));
  assert.ok(duel.joueur.cimetiere.includes(site.carteId));
});

test('la pose des sites légendaires accepte chaque case des deux lignes', () => {
  for (let emplacement = 0; emplacement < 8; emplacement++) {
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], lignes: true });
    preparer(duel);
    Object.assign(duel, { lignes: true, manaEssaiDemarre: true, numeroTour: 20 });
    duel.joueur.main.push('forge-des-rois-cendres');
    const result = rpgJouerCreature(duel, 'joueur', 'forge-des-rois-cendres', null, { emplacement });
    assert.ok(result.ok, JSON.stringify(result));
    assert.equal(result.entite.emplacement, emplacement);
  }
});

for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode} : un site éveillé peut être attaqué, sans riposte`, () => {
    const moba = mode === 'conquete';
    const duel = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], pvp: mode === 'pvp', rng: () => .99 });
    preparer(duel);
    Object.assign(duel, { numeroTour: 20, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
    const poser = (cote, id) => {
      duel.tour = cote; duel[cote].invocationNormaleJouee = false; duel[cote].main = [id];
      if (moba) duel.moba.creaturesJouees[cote] = false;
      const r = moba ? rpgMobaJouerCreature(duel, cote, id, 'left', 0) : rpgJouerCreature(duel, cote, id);
      assert.ok(r.ok, JSON.stringify(r)); return r.entite;
    };
    const site = poser('sorcier', 'sanctuaire-du-phoenix');
    const attaquant = poser('joueur', 'chien-du-guet');
    Object.assign(attaquant, { ready: true, interditePremierTour: false, atk: 3, pv: 10, pvMax: 10, def: 10 });
    const cibles = () => moba ? rpgMobaCiblesIndividuelles(duel, 'joueur', attaquant.id).cibles : rpgCiblesIndividuellesClassique(duel, 'joueur', attaquant.id).cibles;
    assert.ok(!cibles().includes(site.id));
    duel.tour = 'sorcier'; site.heures.restants = 1;
    rpgFinDeTour(duel); rpgFinDeTour(duel);
    assert.equal(site.pv, 9);
    duel.tour = 'joueur'; attaquant.ready = true; attaquant.attaquee = false;
    assert.ok(cibles().includes(site.id));
    const a = moba ? rpgMobaDeclarerAttaqueIndividuelle(duel, 'joueur', attaquant.id, site.id, 'left') : mode === 'pvp' ? rpgPvpAppliquer(duel, 'joueur', { type: 'attaquer', declarer: true, attaquants: [attaquant.id], cibleId: site.id }) : rpgDeclarerAttaqueIndividuelleClassique(duel, 'joueur', attaquant.id, site.id);
    assert.ok(a.ok, JSON.stringify(a));
    const r = moba ? rpgMobaResoudreAttaqueIndividuelle(duel, 'joueur') : mode === 'pvp' ? rpgPvpAppliquer(duel, 'sorcier', { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(duel, 'joueur');
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(site.pv, 6); assert.equal(attaquant.pv, 10);
    duel.phase = 'principale'; attaquant.ready = true; attaquant.attaquee = false; attaquant.atk = 15;
    const a2 = moba ? rpgMobaDeclarerAttaqueIndividuelle(duel, 'joueur', attaquant.id, site.id, 'left') : mode === 'pvp' ? rpgPvpAppliquer(duel, 'joueur', { type: 'attaquer', declarer: true, attaquants: [attaquant.id], cibleId: site.id }) : rpgDeclarerAttaqueIndividuelleClassique(duel, 'joueur', attaquant.id, site.id);
    assert.ok(a2.ok, JSON.stringify(a2));
    const r2 = moba ? rpgMobaResoudreAttaqueIndividuelle(duel, 'joueur') : mode === 'pvp' ? rpgPvpAppliquer(duel, 'sorcier', { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(duel, 'joueur');
    assert.ok(r2.ok, JSON.stringify(r2));
    assert.ok(!duel.sorcier.creatures.includes(site));
    assert.ok(duel.sorcier.cimetiere.includes(site.carteId));
    assert.equal(attaquant.pv, 10);
    if (moba) assert.ok(rpgMobaPlacementCoherent(duel));
  });
}

test('une capacité ciblée blesse un site éveillé mais pas un site encore protégé', () => {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
  duel.tour = 'sorcier'; const site = pose(duel, 'sorcier', 'forge-des-rois-cendres');
  duel.tour = 'joueur'; const source = pose(duel, 'joueur', 'lionne-du-midi-ardent');
  source.malInvocation = false; duel.premierTour = false;
  assert.ok(!rpgCiblesActivationLegales(duel, 'joueur', source.id).includes(site.id));
  duel.tour = 'sorcier'; site.heures.restants = 1; rpgFinDeTour(duel); rpgFinDeTour(duel);
  duel.tour = 'joueur'; source.malInvocation = false;
  assert.ok(rpgCiblesActivationLegales(duel, 'joueur', source.id).includes(site.id));
  const resultat = rpgActiverCapacite(duel, 'joueur', source.id, site.id);
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(site.pv, 4);
});

test('Conquête : aura limitée à la voie et révoquée à la destruction', () => {
  const duel = conquete();
  const site = poserMoba(duel, 'joueur', 'sanctuaire-du-phoenix', 'left');
  site.heures.restants = 1; avancer(duel, 1);
  const memeVoie = poserMoba(duel, 'joueur', 'ashigaru-des-braises', 'left', 1);
  const autreVoie = poserMoba(duel, 'joueur', 'ashigaru-des-braises', 'right', 0);
  const fiche = cardById(memeVoie.carteId);
  assert.equal(memeVoie.atk, fiche.atk + 2);
  assert.equal(autreVoie.atk, fiche.atk);
  rpgBlesserCreature(duel, 'joueur', site.id, 10);
  assert.equal(memeVoie.atk, fiche.atk);
  assert.equal(autreVoie.atk, fiche.atk);
});

test('les auras se cumulent, ne se réappliquent pas et les malus à minimum restent réversibles', () => {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
  const cible = pose(duel, 'joueur', 'ashigaru-des-braises');
  const atkBase = cible.atk, pvBase = cible.pvMax;
  const premier = pose(duel, 'joueur', 'sanctuaire-du-phoenix');
  const second = pose(duel, 'joueur', 'temple-des-dunes-sans-fin');
  premier.heures.restants = second.heures.restants = 1; avancer(duel, 1);
  assert.equal(cible.atk, atkBase + 3); assert.equal(cible.pvMax, pvBase + 3);
  avancer(duel, 2);
  assert.equal(cible.atk, atkBase + 3); assert.equal(cible.pvMax, pvBase + 3);
  rpgBlesserCreature(duel, 'joueur', premier.id, 10);
  assert.equal(cible.atk, atkBase + 1); assert.equal(cible.pvMax, pvBase + 2);
  rpgBlesserCreature(duel, 'joueur', second.id, 12);
  assert.equal(cible.atk, atkBase); assert.equal(cible.pvMax, pvBase);

  duel.tour = 'sorcier';
  const abyss = pose(duel, 'sorcier', 'abysses-des-sirens'); abyss.heures.restants = 1;
  avancer(duel, 1);
  assert.equal(cible.atk, Math.max(1, atkBase - 2));
  rpgBlesserCreature(duel, 'sorcier', abyss.id, 10);
  assert.equal(cible.atk, atkBase);
});

test('la face carrée du Sanctuaire garde le haut du phénix visible en Duel et en Conquête', async () => {
  const { readFileSync } = await import('node:fs');
  const css = readFileSync(new URL('../src/games/rpg-sites.css', import.meta.url), 'utf8');
  const duel = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const moba = readFileSync(new URL('../src/games/RpgMobaBoard.jsx', import.meta.url), 'utf8');
  assert.match(css, /data-site-carte="sanctuaire-du-phoenix"[^}]*object-position:\s*center top/);
  assert.match(duel, /rpg-site-cube" data-site-carte=\{carte\?\.id\}/);
  assert.match(moba, /rpg-site-cube" data-site-carte=\{entity\.carteId\}/);
});


test('douze sites : effet continu à l’éveil, PV variés et sacrifice volontaire avant ou après', () => {
  const cartes = [...RPG_SITES_LEGENDAIRES.filter(c => !c.site.orParTour), cardById('source-de-bimini'), cardById('le-tresor-de-lima')];
  assert.ok(new Set(cartes.map(c => c.site.pv)).size >= 4);
  for (const carte of cartes) for (const eveille of [false, true]) {
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
    const allie = pose(duel, 'joueur', 'ashigaru-des-braises');
    const atk = allie.atk, pv = allie.pvMax;
    const site = pose(duel, 'joueur', carte.id);
    assert.ok(carte.site.effets.some(e => e.type === 'buff'), carte.id);
    assert.equal(allie.atk, atk); assert.equal(allie.pvMax, pv);
    if (eveille) {
      site.heures.restants = 1; avancer(duel, 1);
      if (duel.siteEnAttente) assert.ok(rpgResoudreSiteCible(duel, 'joueur', allie.id).ok);
      assert.equal(site.pv, carte.site.pv, carte.id);
      assert.ok(site.siteEveille);
      assert.ok(allie.auraSites && (allie.auraSites.atk !== 0 || allie.auraSites.def !== 0) || carte.site.effets.some(e => e.type === 'buff' && e.cible === 'creatures-adverses'), carte.id);
    }
    duel.tour = 'joueur'; duel.phase = 'principale';
    assert.ok(rpgEnvoyerCreatureCimetiere(duel, 'joueur', site.id).ok, carte.id);
    assert.ok(!duel.joueur.creatures.some(e => e.id === site.id));
    assert.equal(duel.joueur.cimetiere.filter(id => id === carte.id).length, 1);
    assert.deepEqual(allie.auraSites ?? { atk: 0, def: 0 }, { atk: 0, def: 0 }, carte.id);
  }
});

test('Conquête et PvP : le sacrifice retire le site et son aura de la bonne voie', () => {
  for (const mode of ['pvp', 'conquete']) {
    const duel = mode === 'conquete' ? conquete() : rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true });
    preparer(duel);
    duel.mulliganFait = { joueur: true, sorcier: true };
    const site = mode === 'conquete' ? poserMoba(duel, 'joueur', 'le-tresor-de-lima', 'left') : pose(duel, 'joueur', 'le-tresor-de-lima');
    site.heures.restants = 1; avancer(duel, 1);
    const allie = mode === 'conquete' ? poserMoba(duel, 'joueur', 'ashigaru-des-braises', 'left', 1) : pose(duel, 'joueur', 'ashigaru-des-braises');
    assert.equal(allie.atk, cardById(allie.carteId).atk + 1);
    duel.tour = 'joueur'; duel.phase = 'principale'; duel.joueur.manaChoixEnAttente = null;
    const result = mode === 'pvp' ? rpgPvpAppliquer(duel, 'joueur', { type: 'envoyer-cimetiere', entiteId: site.id }) : rpgEnvoyerCreatureCimetiere(duel, 'joueur', site.id);
    assert.ok(result.ok, JSON.stringify(result));
    assert.equal(duel.joueur.creatures.find(e => e.id === allie.id).atk, cardById(allie.carteId).atk);
    assert.ok(duel.joueur.cimetiere.includes(site.carteId));
    if (duel.moba) assert.ok(rpgMobaPlacementCoherent(duel));
  }
});

test('Bimini et Lima conservent leurs récompenses puis restent éveillés, même sans cible', () => {
  for (const cote of ['joueur', 'sorcier']) for (const id of ['source-de-bimini', 'le-tresor-de-lima']) {
    const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
    duel.tour = cote;
    const site = pose(duel, cote, id);
    site.heures.restants = 1;
    duel[cote].deck = Array(6).fill('ashigaru-des-braises');
    const mainAvant = duel[cote].main.length;
    avancer(duel, 1);
    assert.ok(duel[cote].creatures.includes(site));
    assert.equal(site.pv, cardById(id).site.pv);
    assert.equal(duel.siteEnAttente, null);
    assert.ok(!duel[cote].cimetiere.includes(id));
    if (id === 'le-tresor-de-lima') assert.equal(duel[cote].main.length, mainAvant + 3); // pioche normale + deux cartes
  }
});

test('le sacrifice volontaire de site respecte les tours et ne change pas les coûts de créature', () => {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] }); preparer(duel);
  const site = pose(duel, 'joueur', 'forge-des-rois-cendres');
  duel.tour = 'sorcier';
  assert.equal(rpgEnvoyerCreatureCimetiere(duel, 'joueur', site.id).ok, false);
  assert.ok(duel.joueur.creatures.includes(site));
  duel.tour = 'joueur';
  assert.ok(rpgEnvoyerCreatureCimetiere(duel, 'joueur', site.id).ok);
});

test('Conquête : Bimini consacre sa cible, reste en jeu et son aura cesse à son sacrifice', () => {
  const duel = conquete();
  const allie = poserMoba(duel, 'joueur', 'ashigaru-des-braises', 'left', 1);
  const autreVoie = poserMoba(duel, 'joueur', 'ashigaru-des-braises', 'right', 0);
  const base = allie.pvMax;
  const site = poserMoba(duel, 'joueur', 'source-de-bimini', 'left', 0);
  site.heures.restants = 1; avancer(duel, 1);
  assert.equal(duel.siteEnAttente?.entiteId, site.id);
  assert.equal(allie.pvMax, base + 1); assert.equal(autreVoie.pvMax, base);
  assert.ok(rpgMobaResoudreSite(duel, 'joueur', allie.id).ok);
  assert.equal(allie.pvMax, base + 4); assert.ok(allie.tenaciteDisponible && allie.bouclier);
  assert.equal(site.pv, 8); assert.ok(duel.joueur.creatures.includes(site));
  duel.phase = 'principale'; duel.joueur.manaChoixEnAttente = null;
  assert.ok(rpgEnvoyerCreatureCimetiere(duel, 'joueur', site.id).ok);
  assert.equal(allie.pvMax, base + 3, 'le don permanent reste, seule l’aura est retirée');
  assert.ok(rpgMobaPlacementCoherent(duel));
});
