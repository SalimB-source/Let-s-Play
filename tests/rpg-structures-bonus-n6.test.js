import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { rpgBonusStructure, rpgCarteAuNiveau } from '../src/games/rpgStructuresNiveaux.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import * as duel from '../src/games/rpgDuel.js';
import * as moba from '../src/games/rpgMobaLocal.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
const bonus = {
  braise: [2, 0, 0, 0], eau: [0, 2, 0, 0], sable: [1, 1, 0, 0],
  neige: [0, 1, .2, 0], tenebres: [1, 0, 0, .15],
};
const stats = e => [e.atk, e.pv, e.pvMax, e.def];
function partie(conquete, cote, id) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (conquete ? moba.rpgMobaNouveauDuel : duel.rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck,
    joueurStructure: id, sorcierStructure: id, pvp: true, modeMana: 'essai', structuresEvolutives: true, rng: () => .99 });
  Object.assign(d, { premierTour: false, numeroTour: 10, tour: cote, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id = 'chien-du-guet', slot = 0, lane = 'left') {
  const tour = d.tour; d.tour = cote;
  d[cote].main.push(id); d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? moba.rpgMobaJouerCreature(d, cote, id, lane, slot) : duel.rpgJouerCreature(d, cote, id, null, { emplacement: slot });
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

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) for (const carte of RPG_STRUCTURES) {
  const nom = `${conquete ? 'Conquête' : 'Duel'} / ${cote} / ${carte.element}`;
  const [atk, def, gel, critique] = bonus[carte.element];
  test(`${nom} : le NIV.6 renforce immédiatement les alliés sans effacer les blessures`, () => {
    const d = partie(conquete, cote, carte.id);
    const e = poser(d, cote);
    const ennemi = poser(d, autre(cote));
    const statsEnnemi = stats(ennemi);
    duel.rpgBlesserCreature(d, cote, e.id, 1);
    const avant = stats(e);
    d[cote].structure.niveauStructure = 5;
    const or = d[cote].or;
    assert.deepEqual(duel.rpgAmeliorerStructure(d, cote), { ok: true, niveau: 6, prix: 8 });
    assert.equal(d[cote].or, or - 8);
    assert.deepEqual(stats(e), [avant[0] + atk, avant[1] + def, avant[2] + def, avant[3] + def]);
    assert.equal(e.pvMax - e.pv, 1, 'la blessure reste une blessure');
    assert.equal(e.gelCombatChanceSite ?? 0, gel);
    assert.equal(duel.rpgCritiqueEffectif(d, e)?.chance ?? 0, critique);
    assert.deepEqual(stats(ennemi), statsEnnemi);
    assert.equal(d[cote].structure.pv, 5, 'la Structure ne se renforce pas elle-même');
    assert.equal(d[cote].creatures.includes(d[cote].structure), false);

    const nouveau = poser(d, cote, 'chien-du-guet', conquete ? 0 : 1, 'right');
    const fiche = cardById(nouveau.carteId);
    assert.deepEqual(stats(nouveau), [fiche.atk + atk, fiche.def + def, fiche.def + def, fiche.def + def], 'les arrivants, même dans une autre voie, ont le bonus');
    assert.equal(nouveau.gelCombatChanceSite ?? 0, gel);
    assert.equal(nouveau.coupCritique?.chance ?? 0, critique);
    const niveau6 = stats(e);
    for (let i = 0; i < 4; i++) finTour(d);
    assert.deepEqual(stats(e), niveau6, 'aucun cumul à chaque début de tour');
    assert.equal(e.gelCombatChanceSite ?? 0, gel);
    assert.equal(e.coupCritique?.chance ?? 0, critique);
  });
  test(`${nom} : le bonus est réversible sous Silence et supporte une sauvegarde`, () => {
    let d = partie(conquete, cote, carte.id);
    const e = poser(d, cote);
    const avant = stats(e);
    d[cote].structure.niveauStructure = 5;
    assert.ok(duel.rpgAmeliorerStructure(d, cote).ok);
    const apres = stats(e);
    e.silence = true;
    finTour(d);
    assert.deepEqual(stats(e), avant);
    assert.equal(e.gelCombatChanceSite ?? 0, 0);
    assert.equal(e.coupCritique?.chance ?? 0, 0);
    delete e.silence;
    finTour(d);
    assert.deepEqual(stats(e), apres, 'le retour du bonus n’ajoute pas une deuxième copie');
    d = JSON.parse(JSON.stringify(d));
    duel.rpgReglerHasard(d, () => .99);
    finTour(d);
    assert.deepEqual(stats(d[cote].creatures[0]), apres);
    d[cote].structure.niveauStructure = 5;
    finTour(d);
    assert.deepEqual(stats(d[cote].creatures[0]), avant, 'un bonus de présence n’est pas permanent');
    assert.equal(d[cote].creatures[0].gelCombatChanceSite ?? 0, 0);
    assert.equal(d[cote].creatures[0].coupCritique?.chance ?? 0, 0);
  });
}

test('la faveur exige une Structure vivante au NIV.6 et les leçons restent sans bonus', () => {
  for (const carte of RPG_STRUCTURES) {
    for (const niveauStructure of [1, 2, 3, 4, 5]) assert.equal(rpgBonusStructure({ carteId: carte.id, niveauStructure, pv: 5 }), null);
    assert.equal(rpgBonusStructure({ carteId: carte.id, niveauStructure: 6, pv: 0 }), null);
    assert.equal(rpgBonusStructure({ carteId: carte.id, niveauStructure: 6, pv: 5, silence: true }), null);
    assert.equal(rpgBonusStructure({ carteId: carte.id, niveauStructure: 6, pv: 5 }), carte.bonusNiveau6);
    const d = partie(false, 'joueur', carte.id);
    d.structuresEvolutives = false;
    d.joueur.structure.niveauStructure = 6;
    const e = poser(d, 'joueur');
    assert.deepEqual(stats(e), [2, 2, 2, 2]);
    assert.equal(e.gelCombatChanceSite ?? 0, 0);
    assert.equal(e.coupCritique?.chance ?? 0, 0);
    assert.match(rpgCarteAuNiveau(carte, { carteId: carte.id, niveauStructure: 6 }).text, /10 or\. Bonus continu/);
  }
});

for (const conquete of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  test(`${conquete ? 'Conquête' : 'Duel'} / ${cote} : Neige gèle réellement et Ténèbres donne les critiques en combat`, () => {
    for (const element of ['neige', 'tenebres']) {
      const carte = RPG_STRUCTURES.find(c => c.element === element);
      const d = partie(conquete, cote, carte.id);
      d[cote].structure.niveauStructure = 6;
      const a = poser(d, cote);
      const c = poser(d, autre(cote));
      Object.assign(c, { atk: 0, def: 20, pv: 20, pvMax: 20 });
      Object.assign(a, { ready: true, attaquee: false, malInvocation: false, interditePremierTour: false });
      duel.rpgReglerHasard(d, () => .1);
      if (conquete) {
        assert.ok(moba.rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, c.id).ok);
        assert.ok(moba.rpgMobaResoudreAttaqueIndividuelle(d, cote).ok);
      } else assert.ok(duel.rpgLancerAttaque(d, cote, [a.id], { [a.id]: [c.id] }).ok);
      if (element === 'neige') assert.ok(c.gelToursRestants > 0);
      else assert.equal(c.pv, 14, '(2 ATQ de base +1 ATQ) ×2');
    }
  });
}

for (const carte of RPG_STRUCTURES) {
  test(`${carte.element} : le vrai Silence de la Professeure neutralise la faveur sans la rendre permanente`, () => {
    const d = partie(false, 'sorcier', carte.id);
    d.sorcier.structure.niveauStructure = 6;
    const e = poser(d, 'sorcier');
    d.tour = 'joueur';
    d.joueur.main.push('professeure-du-temps');
    const r = duel.rpgJouerCreature(d, 'joueur', 'professeure-du-temps', null, { cibleDifferee: true });
    assert.ok(r.ok, JSON.stringify(r));
    assert.ok(duel.rpgResoudreArriveeCiblee(d, 'joueur', e.id).ok);
    assert.equal(e.silence, true);
    assert.deepEqual(stats(e), [2, 2, 2, 2]);
    assert.equal(e.gelCombatChanceSite ?? 0, 0);
    assert.equal(e.coupCritique?.chance ?? 0, 0);
    finTour(d);
    assert.deepEqual(stats(e), [2, 2, 2, 2]);
  });
}

for (const conquete of [false, true]) {
  test(`${conquete ? 'Conquête' : 'Duel'} : la faveur s’additionne aux Sites, sans étendre leur portée ni renforcer les Sites`, () => {
    const d = partie(conquete, 'joueur', 'echoppe-des-dinars');
    const site = poser(d, 'joueur', 'forge-des-rois-cendres');
    const statsSite = stats(site);
    const gauche = poser(d, 'joueur', 'ashigaru-des-braises', 1);
    const droite = poser(d, 'joueur', 'ashigaru-des-braises', conquete ? 0 : 2, 'right');
    site.heures.restants = 1;
    finTour(d); finTour(d);
    assert.ok(site.siteEveille);
    const avantGauche = stats(gauche), avantDroite = stats(droite);
    if (conquete) assert.equal(gauche.pvMax, droite.pvMax + 1, 'l’aura de la Forge reste dans sa voie');
    d.joueur.structure.niveauStructure = 5;
    d.joueur.structureAmelioree = false;
    assert.ok(duel.rpgAmeliorerStructure(d, 'joueur').ok);
    assert.deepEqual(stats(gauche), avantGauche.map(n => n + 1));
    assert.deepEqual(stats(droite), avantDroite.map(n => n + 1));
    assert.equal(site.atk, statsSite[0]);
    assert.equal(site.pvMax, cardById(site.carteId).site.pv);
  });
}


for (const conquete of [false, true]) {
  test(`${conquete ? 'Conquête' : 'Duel'} : le bonus de DEF ne soigne pas une blessure ni ne répare l’armure`, () => {
    const d = partie(conquete, 'joueur', 'comptoir-des-marees');
    const e = poser(d, 'joueur', 'ichtyosaure-des-vagues');
    // Armure déjà détruite et corps à 2/3 PV : une vraie blessure subsiste.
    Object.assign(e, { pvMax: 5, pv: 2, def: 2, arme: { carteId: 'cuirasse-de-sel', armure: { max: 2, restant: 0 } } });
    d.joueur.structure.niveauStructure = 5;
    assert.ok(duel.rpgAmeliorerStructure(d, 'joueur').ok);
    assert.deepEqual(e.arme.armure, { max: 2, restant: 0 });
    assert.deepEqual([e.pv, e.pvMax], [4, 7]);
    assert.equal(e.furieDeclenchee, true, 'le corps reste blessé à 4/5 PV propres');
  });
}

for (const cote of ['joueur', 'sorcier']) {
  test(`PvP / ${cote} : l’intention d’amélioration au NIV.6 et la vue publique partagent le bonus`, () => {
    const d = partie(false, cote, 'atelier-des-deniers-ardents');
    const e = poser(d, cote);
    d[cote].structure.niveauStructure = 5;
    assert.ok(rpgPvpAppliquer(d, cote, { type: 'ameliorer-structure' }).ok);
    assert.equal(e.atk, 4);
    assert.equal(rpgPvpVue(d, autre(cote)).sorcier.creatures[0].atk, 4);
    assert.equal(rpgPvpAppliquer(d, cote, { type: 'ameliorer-structure' }).ok, false);
    assert.equal(e.atk, 4, 'une intention répétée n’ajoute aucun bonus');
  });
}

test('le critique de la Structure s’ajoute au critique imprimé, sans le remplacer', () => {
  const d = partie(false, 'joueur', 'tribut-des-cryptes');
  const e = poser(d, 'joueur', 'tislit-des-aures');
  const avant = e.coupCritique.chance;
  d.joueur.structure.niveauStructure = 5;
  assert.ok(duel.rpgAmeliorerStructure(d, 'joueur').ok);
  assert.ok(Math.abs(e.coupCritique.chance - avant - .15) < 1e-9);
  d.joueur.structure.niveauStructure = 5;
  finTour(d);
  assert.equal(e.coupCritique.chance, avant);
});
