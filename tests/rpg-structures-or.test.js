import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { RPG_DUEL_CARDS, RPG_ELEMENTS, cardById, cardTypeLine, carteJouableSansTerrain } from '../src/games/rpgCards.js';
import { cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgPeutAttaquer, rpgPeutBloquerAttaquant, rpgBlesserCreature, rpgReglerHasard, rpgEnvoyerCreatureCimetiere } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgRevenuBaseOr } from '../src/games/rpgRevenuOr.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPlacementCoherent, MOBA_CARTES_AUTORISEES, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';

function partie(mode, cote = 'joueur') {
  const deck = Array(40).fill('gardienne-des-portes-de-sable');
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], pvp: mode !== 'moba', lignes: false, rng: () => .99 });
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: false });
  return d;
}
function jouer(d, mode, cote, carteId, slot = 0) {
  d[cote].main.push(carteId);
  return mode === 'moba' ? rpgMobaJouerCreature(d, cote, carteId, slot === 1 ? 'left' : 'right', 0)
    : mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId }) : rpgJouerCreature(d, cote, carteId);
}
const revenu = camp => rpgRevenuBaseOr(camp.toursRevenuOr) + (camp.creatures.some(e => e.pv > 0 && !cardById(e.carteId)?.site) ? 0 : 1);

test('cinq structures de coût 2, une par couleur, illustrées et disponibles dans les deux modes', () => {
  assert.equal(RPG_STRUCTURES.length, 5);
  assert.deepEqual(RPG_STRUCTURES.map(c => c.element), RPG_ELEMENTS);
  for (const fiche of RPG_STRUCTURES) {
    const c = cardById(fiche.id);
    assert.ok(RPG_DUEL_CARDS.includes(c)); assert.ok(c.structure);
    assert.equal(cardTypeLine(c), 'Structure'); assert.equal(c.cost, 2); assert.equal(c.def, 5);
    assert.equal(c.site.orParTour, 1); assert.equal(c.site.compteurs, 0); assert.equal(c.site.pv, 5);
    assert.match(c.detailsRegles, /5 PV/);
    assert.ok(carteJouableSansTerrain(c)); assert.ok(MOBA_CARTES_AUTORISEES.includes(c.id));
    assert.match(c.text, /^Au début de votre tour : gagnez 1 or\. Vos créatures \S+ : \+.+\.$/);
    assert.equal(c.site.effets.length, 1); assert.equal(c.site.effets[0].element, c.element);
    assert.match(c.detailsRegles, /prochain tour/);
    assert.match(cardArtEntite({ carteId: c.id }), new RegExp(`${c.id}\\.jpg`));
    const image = readFileSync(new URL(`../public/cards/${c.art}.jpg`, import.meta.url));
    assert.ok(existsSync(new URL(`../public/cards/${c.art}.jpg`, import.meta.url)));
    assert.equal(image.readUInt16BE(0), 0xffd8);
  }
});

for (const mode of ['classique', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  for (const carte of RPG_STRUCTURES) test(`${mode} ${cote} : ${carte.id} coûte 2, rapporte 1 à chaque début de son tour sans Heures`, () => {
    let d = partie(mode, cote);
    const avant = d[cote].or;
    const pose = jouer(d, mode, cote, carte.id);
    assert.ok(pose.ok, JSON.stringify(pose));
    let entite = d[cote].creatures.find(e => e.carteId === carte.id);
    assert.equal(d[cote].or, avant - 2, 'pas de revenu à la pose');
    assert.equal(entite.pv, 5); assert.equal(entite.pvMax, 5); assert.equal(entite.indestructible, false);
    assert.equal(entite.heures, null, 'aucune fouille ni résolution différée');
    assert.equal(entite.siteEveille, true, 'ciblable immédiatement');
    assert.equal(rpgPeutAttaquer(entite), false);
    assert.equal(rpgPeutBloquerAttaquant(entite, { carteId: 'chien-du-guet' }), false);
    for (let tour = 0; tour < 3; tour++) {
      const or = d[cote].or;
      rpgFinDeTour(d); assert.notEqual(d.tour, cote);
      assert.equal(d[cote].or, or, 'aucun revenu au tour adverse');
      rpgFinDeTour(d); assert.equal(d.tour, cote);
      assert.equal(d[cote].or, or + revenu(d[cote]) + 1, 'revenu normal + exactement 1 or');
      assert.equal(d[cote].creatures.find(e => e.id === entite.id).pv, 5);
      if (mode === 'moba') assert.ok(rpgMobaPlacementCoherent(d));
      d = JSON.parse(JSON.stringify(d)); // le revenu survit à la sauvegarde / synchronisation PvP
    }
    const or = d[cote].or;
    assert.ok(rpgEnvoyerCreatureCimetiere(d, cote, entite.id).ok);
    const apresSacrifice = d[cote].or;
    assert.ok(apresSacrifice >= or);
    rpgFinDeTour(d); rpgFinDeTour(d);
    assert.equal(d[cote].or, apresSacrifice + revenu(d[cote]), 'plus aucun revenu après la sortie');
    if (mode === 'moba') assert.ok(rpgMobaPlacementCoherent(d));
  });
}

for (const mode of ['classique', 'pvp', 'moba']) test(`${mode} : or insuffisant refusé sans mutation`, () => {
  const d = partie(mode), carteId = RPG_STRUCTURES[0].id;
  d.joueur.or = 1; d.joueur.main = [carteId];
  const avant = JSON.stringify(d);
  const res = mode === 'moba' ? rpgMobaJouerCreature(d, 'joueur', carteId, 'right', 0)
    : mode === 'pvp' ? rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId }) : rpgJouerCreature(d, 'joueur', carteId);
  assert.equal(res.ok, false); assert.equal(JSON.stringify(d), avant);
});

for (const mode of ['classique', 'moba']) test(`${mode} : deux structures cumulent leurs revenus sans consommer le quota de créature`, () => {
  const d = partie(mode);
  assert.ok(jouer(d, mode, 'joueur', RPG_STRUCTURES[0].id, 0).ok);
  assert.ok(jouer(d, mode, 'joueur', RPG_STRUCTURES[1].id, 1).ok);
  if (mode === 'moba') {
    d.joueur.main.push('chien-du-guet');
    assert.ok(rpgMobaJouerCreature(d, 'joueur', 'chien-du-guet', 'left', 1).ok);
  } else assert.ok(jouer(d, mode, 'joueur', 'chien-du-guet').ok);
  const or = d.joueur.or;
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.equal(d.joueur.or, or + revenu(d.joueur) + 2);
});

for (const mode of ['classique', 'moba']) test(`${mode} : une structure est attaquable dès sa pose, sans riposte, et cesse de produire à sa destruction`, () => {
  const d = partie(mode), carte = RPG_STRUCTURES[0];
  assert.ok(jouer(d, mode, 'joueur', carte.id).ok);
  const structure = d.joueur.creatures[0];
  d.tour = 'sorcier';
  assert.ok(jouer(d, mode, 'sorcier', 'chien-du-guet').ok);
  const attaquant = d.sorcier.creatures[0];
  Object.assign(attaquant, { ready: true, malInvocation: false, interditePremierTour: false, atk: 5 });
  rpgReglerHasard(d, () => .99);
  const pv = attaquant.pv;
  const cibles = mode === 'moba' ? rpgMobaCiblesIndividuelles(d, 'sorcier', attaquant.id) : rpgCiblesIndividuellesClassique(d, 'sorcier', attaquant.id);
  assert.ok(cibles.cibles.includes(structure.id), JSON.stringify(cibles));
  const declaration = mode === 'moba' ? rpgMobaDeclarerAttaqueIndividuelle(d, 'sorcier', attaquant.id, structure.id, 'right') : rpgDeclarerAttaqueIndividuelleClassique(d, 'sorcier', attaquant.id, structure.id);
  assert.ok(declaration.ok, JSON.stringify(declaration));
  const res = mode === 'moba' ? rpgMobaResoudreAttaqueIndividuelle(d, 'sorcier') : rpgResoudreAttaqueIndividuelleClassique(d, 'sorcier');
  assert.ok(res.ok, JSON.stringify(res));
  assert.equal(attaquant.pv, pv, 'aucune riposte');
  assert.equal(d.joueur.creatures.includes(structure), false);
  assert.ok(d.joueur.cimetiere.includes(carte.id));
  const or = d.joueur.or; rpgFinDeTour(d);
  assert.equal(d.joueur.or, or + revenu(d.joueur));
  if (mode === 'moba') assert.ok(rpgMobaPlacementCoherent(d));
});

test('les structures prennent des dégâts dès leur arrivée, contrairement à un Site en fouille', () => {
  const d = partie('classique');
  assert.ok(jouer(d, 'classique', 'joueur', RPG_STRUCTURES[0].id).ok);
  const cible = d.joueur.creatures[0];
  const r = rpgBlesserCreature(d, 'joueur', cible.id, 1);
  assert.equal(r.recus, 1); assert.equal(cible.pv, 4);
  assert.ok(jouer(d, 'classique', 'joueur', 'forge-des-rois-cendres').ok);
  const site = d.joueur.creatures.at(-1);
  assert.equal(rpgBlesserCreature(d, 'joueur', site.id, 1).protegee, true);
});

for (const mode of ['classique', 'moba']) test(`${mode} : l’IA sait jouer une structure économique sans modifier son état pendant le choix`, async () => {
  const d = partie(mode, 'sorcier'); d.pvp = false;
  d.sorcier.main = [RPG_STRUCTURES[0].id];
  const avant = JSON.stringify(d);
  const choix = mode === 'moba'
    ? (await import('../src/games/rpgMobaAI.js')).rpgMobaChoisirCreatureIA(d, 'sorcier')
    : (await import('../src/games/rpgAI.js')).choisirCarteIA(d, 'sorcier', { rng: () => .99 });
  assert.ok(choix); assert.equal(choix.id ?? choix.carteId, RPG_STRUCTURES[0].id);
  assert.equal(JSON.stringify(d), avant);
});
