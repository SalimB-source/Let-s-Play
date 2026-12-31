import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { effetsDetailles, effetsFurieInactifs, EFFET_ICONE, iconePourLigne } from '../src/games/effetIcons.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { RPG_MAREES_CARTES, RPG_TOUR_SAUVAGE_DECKS, RPG_TOUR_SAUVAGE_TOURS } from '../src/games/rpgToursMondeSauvage.js';
import { RPG_CONQUETE_LIEUX_MONDE_SAUVAGE, RPG_MONDE_SAUVAGE_SEGMENTS } from '../src/games/rpgConqueteCarteMondeSauvage.js';
import { normaliserProgressionHistoire, tourEstDebloquee } from '../src/games/rpgStory.js';
import { illustrationEcranChargementEtage } from '../src/games/rpgChargementEtage.js';
import { cardById } from '../src/games/rpgCards.js';
import { cardArt, cardArtSurTable } from '../src/games/rpgCardArt.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import * as duel from '../src/games/rpgDuel.js';
import * as moba from '../src/games/rpgMobaLocal.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(conquete, cote) {
  const deck = Array(20).fill('chien-du-guet');
  const d = (conquete ? moba.rpgMobaNouveauDuel : duel.rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
  Object.assign(d, { premierTour: false, numeroTour: 10, tour: cote, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id, slot = 0) {
  const tour = d.tour;
  d.tour = cote;
  d[cote].main.push(id);
  d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? moba.rpgMobaJouerCreature(d, cote, id, 'left', slot) : duel.rpgJouerCreature(d, cote, id);
  d.tour = tour;
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}
function finTour(d) {
  if (!d.moba) { duel.rpgFinDeTour(d); return; }
  const cote = d.tour;
  assert.ok(moba.rpgMobaTerminerTour(d, cote).ok);
  assert.ok(moba.rpgMobaPasserFinDeTour(d, autre(cote)).ok);
}

test('les tours terrestres suivent leurs biomes et les Marées sont au large oriental', () => {
  const lieux = RPG_CONQUETE_LIEUX_MONDE_SAUVAGE;
  assert.deepEqual([lieux['tour-de-la-sylve'].x, lieux['tour-de-la-sylve'].y], [34, 57]);
  assert.deepEqual([lieux['tour-des-predateurs'].x, lieux['tour-des-predateurs'].y], [63, 79]);
  assert.deepEqual([lieux['tour-des-colosses'].x, lieux['tour-des-colosses'].y], [48, 67]);
  assert.deepEqual([lieux['tour-des-marees'].x, lieux['tour-des-marees'].y], [87, 65]);
  for (let i = 1; i < RPG_MONDE_SAUVAGE_SEGMENTS.length; i++) {
    assert.equal(RPG_MONDE_SAUVAGE_SEGMENTS[i].depart, RPG_MONDE_SAUVAGE_SEGMENTS[i - 1].arrivee);
  }
});

test('les sauvegardes ayant terminé les Colosses ouvrent les Marées sans perdre leurs victoires', () => {
  const anciensEtages = RPG_TOUR_SAUVAGE_TOURS.slice(0, 3).flatMap(t => t.etages.map(e => e.id));
  const sauvegarde = { version: 3, etagesVaincus: anciensEtages };
  const avant = structuredClone(sauvegarde);
  const progression = normaliserProgressionHistoire(sauvegarde);
  assert.deepEqual(sauvegarde, avant, 'la sauvegarde source n’est pas modifiée');
  assert.deepEqual(progression.etagesVaincus, anciensEtages);
  assert.equal(progression.version, 3, 'pas de changement de version ni de remise à zéro');
  assert.equal(tourEstDebloquee(progression, 'tour-des-marees'), true);
  assert.equal(tourEstDebloquee({ etagesVaincus: anciensEtages.filter(id => id !== 'colosses-3') }, 'tour-des-marees'), false);
});

test('les trois paquets des Marées utilisent les seize cartes et les étages ont leurs panoramas', () => {
  const tour = RPG_TOUR_SAUVAGE_TOURS.at(-1);
  assert.equal(tour.id, 'tour-des-marees');
  assert.deepEqual(tour.etages.map(e => e.puissance), [33, 34, 35]);
  const jouees = new Set(tour.etages.flatMap(e => RPG_TOUR_SAUVAGE_DECKS[e.deck]));
  assert.deepEqual([...jouees].sort(), RPG_MAREES_CARTES.map(c => c.id).sort());
  for (const etage of tour.etages) assert.match(illustrationEcranChargementEtage(etage), new RegExp(`/${etage.id}\\.jpg\\?v=`));
  for (const carte of RPG_MAREES_CARTES) {
    assert.equal(carte.element, 'eau');
    assert.doesNotMatch(carte.typeLine, /Dinosaure/u, 'les reptiles marins ne reçoivent pas les bonus des dinosaures');
  }
});

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const nom = `${conquete ? 'MOBA' : 'Duel'} / ${cote}`;
  test(`${nom} : les soigneurs marins rendent les PV annoncés`, () => {
    const d = partie(conquete, cote);
    Object.assign(d[cote], { pv: 10, pvMax: 30 });
    const voie = d.moba?.lanes.find(l => l.id === 'left');
    if (voie) voie.hp[cote] = 10;
    const pv = () => voie ? voie.hp[cote] : d[cote].pv;
    poser(d, cote, 'hippocampe-des-herbiers');
    assert.equal(pv(), 11);
    poser(d, cote, 'sirene-des-brumes', 1);
    assert.equal(pv(), 13);
    if (voie) {
      assert.equal(d[cote].pv, 10, 'en MOBA, le soin va à sa voie, pas au sorcier');
      assert.equal(d.moba.lanes.find(l => l.id === 'right').hp[cote], 20);
    }
    assert.equal(d[autre(cote)].pv, d[autre(cote)].pvMax);
  });
  test(`${nom} : les auras marines renforcent leurs voisines, pas leur source ni les ennemis`, () => {
    for (const [id, bonus, statsSource] of [
      ['gardienne-du-corail', [0, 1], [3, 6]],
      ['leviathan-des-marees', [1, 1], [5, 8]],
    ]) {
      const d = partie(conquete, cote);
      const poisson = poser(d, cote, 'ichtyosaure-des-vagues');
      const source = poser(d, cote, id, 1);
      const ennemi = poser(d, autre(cote), 'ichtyosaure-des-vagues');
      assert.deepEqual([poisson.atk, poisson.def], [3 + bonus[0], 3 + bonus[1]]);
      assert.deepEqual([source.atk, source.def], statsSource);
      assert.deepEqual([ennemi.atk, ennemi.def], [3, 3]);
    }
  });
  test(`${nom} : la Méduse empoisonne au contact même si la riposte la tue`, () => {
    const d = partie(conquete, cote);
    const source = poser(d, cote, 'meduse-des-eaux-noires');
    const cible = poser(d, autre(cote), 'ichtyosaure-des-vagues');
    Object.assign(source, { ready: true, attaquee: false, malInvocation: false, interditePremierTour: false });
    if (conquete) {
      assert.ok(moba.rpgMobaDeclarerAttaqueIndividuelle(d, cote, source.id, cible.id).ok);
      assert.ok(moba.rpgMobaResoudreAttaqueIndividuelle(d, cote).ok);
    } else assert.ok(duel.rpgLancerAttaque(d, cote, [source.id], { [source.id]: [cible.id] }).ok);
    assert.equal(d[cote].creatures.includes(source), false);
    assert.equal(cible.pv, 2);
    assert.equal(cible.poison?.toursRestants, 2);
    finTour(d);
    assert.equal(cible.pv, 2, 'le Poison inflige 1, puis la Régénération de la survivante rend 1 PV');
    assert.equal(cible.poison?.toursRestants, 1);
  });
}

for (const carte of RPG_MAREES_CARTES) test(`MOBA : ${carte.name} entre sans bloquer l’adaptateur`, () => {
  const d = partie(true, 'sorcier');
  const e = poser(d, 'sorcier', carte.id);
  assert.equal(e.carteId, carte.id);
  assert.equal(e.mobaLane, 'left');
  assert.ok(d.sorcier.creatures.includes(e));
});

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const nom = `${conquete ? 'MOBA' : 'Duel'} / ${cote} / Régénération`;
  const tourDuPorteur = d => { d.tour = autre(cote); finTour(d); };
  test(`${nom} : soigne une seule fois au début du tour du propriétaire, jamais à la pose`, () => {
    const d = partie(conquete, cote);
    const e = poser(d, cote, 'ichtyosaure-des-vagues');
    duel.rpgBlesserCreature(d, cote, e.id, 2);
    assert.equal(e.pv, 1);
    poser(d, cote, 'ammonite-des-recifs', 1);
    assert.equal(e.pv, 1, 'une autre arrivée ne déclenche pas le soin');
    d.tour = cote;
    finTour(d);
    assert.equal(e.pv, 1, 'le tour adverse ne soigne pas le porteur');
    const plafond = e.pvMax;
    const attaqueEnFurie = e.atk;
    duel.rpgConsommerSoins(d);
    finTour(d);
    assert.deepEqual([e.pv, e.pvMax, e.atk], [2, plafond, attaqueEnFurie]);
    assert.deepEqual(duel.rpgConsommerSoins(d), [{ cote, entityId: e.id, montant: 1 }]);
    assert.equal(e.furieDeclenchee, true, 'il reste une blessure');
  });
  test(`${nom} : le soin complet éteint la Furie et la face mutante`, () => {
    const d = partie(conquete, cote);
    for (const id of ['ichtyosaure-des-vagues', 'serpent-des-tempetes']) {
      const e = poser(d, cote, id, id === 'ichtyosaure-des-vagues' ? 0 : 1);
      const attaque = e.atk, maximum = e.pvMax;
      duel.rpgBlesserCreature(d, cote, e.id, 1);
      assert.equal(e.furieDeclenchee, true);
      assert.ok(e.atk > attaque);
      assert.match(cardArtSurTable(e).src, /-furie\.jpg\?v=marees-furie-mutante-v1$/);
      tourDuPorteur(d);
      assert.deepEqual([e.pv, e.def, e.pvMax, e.atk, e.furieDeclenchee], [maximum, maximum, maximum, attaque, false]);
      assert.equal(cardArtSurTable(e).src, cardArt(id));
      // Une nouvelle blessure doit rallumer la même illustration.
      duel.rpgBlesserCreature(d, cote, e.id, 1);
      assert.equal(e.furieDeclenchee, true);
      assert.match(cardArtSurTable(e).src, /-furie\.jpg\?v=/);
      tourDuPorteur(d);
    }
  });
  test(`${nom} : pleine vie, aucun soin ni augmentation du maximum`, () => {
    const d = partie(conquete, cote);
    const e = poser(d, cote, 'ichtyosaure-des-vagues');
    const stats = [e.atk, e.def, e.pv, e.pvMax];
    duel.rpgConsommerSoins(d);
    tourDuPorteur(d);
    assert.deepEqual([e.atk, e.def, e.pv, e.pvMax], stats);
    assert.deepEqual(duel.rpgConsommerSoins(d), []);
  });
  test(`${nom} : le Silence neutralise le soin`, () => {
    const d = partie(conquete, cote);
    const e = poser(d, cote, 'ichtyosaure-des-vagues');
    duel.rpgBlesserCreature(d, cote, e.id, 1);
    e.silence = true;
    assert.equal(rpgCarteEvolution(cardById(e.carteId), e).regeneration, null);
    tourDuPorteur(d);
    assert.equal(e.pv, 2);
  });
  test(`${nom} : la Brûlure empêche la régénération`, () => {
    const d = partie(conquete, cote);
    const e = poser(d, cote, 'ichtyosaure-des-vagues');
    duel.rpgBlesserCreature(d, cote, e.id, 1);
    e.brulure = true;
    tourDuPorteur(d);
    assert.equal(e.pv, 1, 'la Brûlure inflige son dégât, sans soin ensuite');
  });
  test(`${nom} : le Poison mortel agit avant le soin et ne ressuscite personne`, () => {
    const d = partie(conquete, cote);
    const e = poser(d, cote, 'ichtyosaure-des-vagues');
    duel.rpgBlesserCreature(d, cote, e.id, 2);
    e.poison = { degats: 1, toursRestants: 2, sourceCarteId: 'meduse-des-eaux-noires', sourceCote: autre(cote) };
    tourDuPorteur(d);
    assert.equal(d[cote].creatures.includes(e), false);
    assert.ok(d[cote].cimetiere.includes(e.carteId));
  });
  test(`${nom} : la régénération ne reconstitue jamais l’armure d’une arme`, () => {
    const d = partie(conquete, cote);
    const e = poser(d, cote, 'ichtyosaure-des-vagues');
    // Corps 3 PV, armure de 2 épuisée, et une vraie blessure sur le corps.
    Object.assign(e, { pv: 2, def: 3, pvMax: 5, arme: { carteId: 'cuirasse-de-sel', armure: { max: 2, restant: 0 } } });
    tourDuPorteur(d);
    assert.equal(e.pv, 3);
    assert.deepEqual(e.arme.armure, { max: 2, restant: 0 });
    assert.equal(e.pvMax, 5);
    tourDuPorteur(d);
    assert.equal(e.pv, 3, 'le corps plein reste plein, sans réparer l’armure');
  });
}


test('les seize mutants ont Régénération 1, avec une règle complète et une pastille de soin', () => {
  for (const carte of RPG_MAREES_CARTES) {
    assert.equal(carte.regeneration, 1);
    assert.match(carte.text, /Régénération.*début de votre tour.*1 PV.*sans dépasser ses PV maximums/);
    const details = effetsDetailles(carte);
    const p = details.pastilles.find(p => p.cle === 'regeneration');
    assert.equal(p.valeur, 1);
    assert.equal(p.icone, EFFET_ICONE.soin);
    assert.match(p.description, /1 PV.*sans dépasser.*ni réparer l’armure/);
    assert.match(p.description, /Poison.*se résolvent d’abord/);
    assert.match(p.description, /Brûlure empêche.*Silence retire/);
    assert.doesNotMatch(details.texte, /Régénération/, 'la règle courte reste derrière sa pastille, sans doublon');
    assert.equal(iconePourLigne(carte, 'Régénération — Au début de votre tour, récupère 1 PV.'), 'regeneration');
  }
  assert.equal(cardById('chien-du-guet').regeneration, undefined);
  assert.equal(cardById('eclaireur-des-racines').regeneration, undefined);
  assert.equal(cardById('murene-des-failles').infiltration, true);
  assert.equal(cardById('murene-des-failles').rapidite, true);
  assert.equal(cardById('gardienne-du-corail').clairvoyance, true);
  assert.equal(cardById('gardienne-du-corail').aura.def, 1);
  assert.deepEqual(RPG_MAREES_CARTES.filter(c => c.furie).map(c => [c.id, c.furie]), [
    ['ichtyosaure-des-vagues', 1], ['serpent-des-tempetes', 2],
  ]);
});

test('chaque Furie aquatique a une peinture différente livrée au format 3:4', () => {
  for (const carte of RPG_MAREES_CARTES.filter(c => c.furie)) {
    const normal = readFileSync(new URL(`../public/cards/${carte.id}.jpg`, import.meta.url));
    const furie = readFileSync(new URL(`../public/cards/${carte.id}-furie.jpg`, import.meta.url));
    assert.equal(normal.equals(furie), false);
    assert.ok(furie.length < 450000);
    let dimensions = null;
    for (let i = 2; i + 9 < furie.length;) {
      if (furie[i] !== 0xff) { i++; continue; }
      const marqueur = furie[i + 1];
      if ([0xc0, 0xc1, 0xc2].includes(marqueur)) {
        dimensions = [furie.readUInt16BE(i + 7), furie.readUInt16BE(i + 5)];
        break;
      }
      i += 2 + furie.readUInt16BE(i + 2);
    }
    assert.deepEqual(dimensions, [768, 1024]);
  }
});

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  test(`${conquete ? 'MOBA' : 'Duel'} / ${cote} : la Gardienne peut viser la Murène infiltrée`, () => {
    const d = partie(conquete, cote);
    const voir = poser(d, cote, 'gardienne-du-corail');
    const aveugle = poser(d, cote, 'ichtyosaure-des-vagues', 1);
    const murene = poser(d, autre(cote), 'murene-des-failles');
    d.tour = cote;
    const cibles = e => (conquete ? rpgMobaCiblesIndividuelles(d, cote, e.id, 'left')
      : rpgCiblesIndividuellesClassique(d, cote, e.id)).cibles;
    assert.ok(cibles(voir).includes(murene.id));
    assert.equal(cibles(aveugle).includes(murene.id), false);
  });
}

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  for (const id of ['ichtyosaure-des-vagues', 'serpent-des-tempetes']) {
    test(`${conquete ? 'MOBA' : 'Duel'} / ${cote} / ${id} : Poison et Dégradation ensemble uniquement en Furie`, () => {
      const d = partie(conquete, cote);
      const source = poser(d, cote, id);
      const cible = poser(d, autre(cote), 'chien-du-guet');
      Object.assign(cible, { atk: 0, pv: 40, def: 40, pvMax: 40 });
      const frapper = () => {
        d.tour = cote;
        d.attaqueJouee = null; // plusieurs échanges isolés pour tester chaque état
        d.phase = 'principale';
        Object.assign(source, { ready: true, attaquee: false, malInvocation: false, interditePremierTour: false });
        if (conquete) {
          assert.ok(moba.rpgMobaDeclarerAttaqueIndividuelle(d, cote, source.id, cible.id).ok);
          assert.ok(moba.rpgMobaResoudreAttaqueIndividuelle(d, cote).ok);
        } else assert.ok(duel.rpgLancerAttaque(d, cote, [source.id], { [source.id]: [cible.id] }).ok);
      };
      frapper();
      assert.equal(cible.poison, null, 'à pleine vie, aucun Poison');
      assert.equal(cible.degradation, null, 'à pleine vie, aucune Dégradation');
      duel.rpgBlesserCreature(d, cote, source.id, 1);
      assert.equal(source.furieDeclenchee, true);
      let fiche = rpgCarteEvolution(cardById(id), source);
      assert.deepEqual(fiche.poison, { degats: 1, tours: 2 });
      assert.deepEqual(fiche.degradation, { tours: 2 });
      frapper();
      assert.equal(cible.poison?.toursRestants, 2);
      assert.equal(cible.degradation?.toursRestants, 2);
      const avant = [cible.atk, cible.pv, cible.pvMax];
      finTour(d);
      assert.equal(cible.poison?.toursRestants, 1);
      assert.equal(cible.degradation?.toursRestants, 1);
      assert.equal(cible.pv, avant[1] - 2, '1 dégât de Poison puis -1 PV de Dégradation');
      assert.equal(cible.pvMax, avant[2] - 1);
      finTour(d);
      assert.equal(source.furieDeclenchee, false, 'la régénération éteint la Furie');
      fiche = rpgCarteEvolution(cardById(id), source);
      assert.equal(fiche.poison, undefined);
      assert.equal(fiche.degradation, undefined);
      assert.equal(cible.poison?.toursRestants, 1, 'le soin de la source ne nettoie pas les afflictions déjà posées');
      frapper();
      assert.equal(cible.poison?.toursRestants, 1, 'une frappe hors Furie ne rafraîchit pas Poison');
      assert.equal(cible.degradation?.toursRestants, 1, 'ni Dégradation');
      duel.rpgBlesserCreature(d, cote, source.id, 1);
      assert.equal(source.furieDeclenchee, true);
      frapper();
      assert.equal(cible.poison?.toursRestants, 2, 'nouvelle Furie : rafraîchit sans cumuler');
      assert.equal(cible.degradation?.toursRestants, 2);
      source.silence = true;
      fiche = rpgCarteEvolution(cardById(id), source);
      assert.equal(fiche.poison, null);
      assert.equal(fiche.degradation, null);
      assert.equal(cardById(id).poison, undefined, 'le catalogue ne gagne jamais de Poison permanent');
      assert.equal(cardById(id).degradation, undefined);
    });
  }
}


test('les pastilles Poison et Dégradation de Furie suivent la capacité, pas les afflictions reçues', () => {
  for (const id of ['ichtyosaure-des-vagues', 'serpent-des-tempetes']) {
    const c = cardById(id);
    const e = { carteId: id, pv: 2, furieDeclenchee: false, poison: { toursRestants: 2 }, degradation: { toursRestants: 2 } };
    assert.deepEqual(effetsFurieInactifs(c, e), ['poison', 'degradation']);
    assert.deepEqual(effetsFurieInactifs(c), ['poison', 'degradation']);
    const details = effetsDetailles(c);
    for (const cle of ['poison', 'degradation']) {
      assert.match(details.pastilles.find(p => p.cle === cle).label, /furie/);
    }
    e.furieDeclenchee = true;
    assert.deepEqual(effetsFurieInactifs(c, e), []);
    e.silence = true;
    assert.deepEqual(effetsFurieInactifs(c, e), ['poison', 'degradation']);
  }
});
