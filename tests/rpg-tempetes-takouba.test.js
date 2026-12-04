import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, armeById } from '../src/games/rpgCards.js';
import { zoneFormeCarte } from '../src/games/rpgZoneCartes.js';
import { casesDeZone, zoneDepuisAncre } from '../src/games/rpgZones.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie, rpgJouerArme, rpgAttaquerSorcier } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), pvp: true, lignes: !moba, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { main: [], deck: [], or: 100, manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, emplacement, carteId = 'chien-du-guet') {
  d.tour = cote; d[cote].main.push(carteId); d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', emplacement) : rpgJouerCreature(d, cote, carteId, null, { emplacement });
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}
function lancer(d, cote, carteId, zone, pvp = false) {
  d.tour = cote; d[cote].main.push(carteId);
  return pvp ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId, zone }) : rpgLancerMagie(d, cote, carteId, null, null, { zone });
}

test('les fiches et la géométrie décrivent une ligne de trois cases et une colonne ciblée', () => {
  assert.equal(zoneFormeCarte('tempete-de-sable'), 'rangee3');
  assert.equal(zoneFormeCarte('tempete-de-foudre-et-de-givre'), 'colonne');
  assert.equal(casesDeZone(zoneDepuisAncre('rangee3', 'sorcier', 3)).length, 3);
  assert.match(effetsDetailles(cardById('tempete-de-sable')).texte, /ligne ciblée de 3 cases consécutives/);
  assert.match(effetsDetailles(cardById('tempete-de-foudre-et-de-givre')).texte, /colonne ciblée/);
});

for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  const mode = `${pvp ? 'protocole PvP' : 'moteur'}, ${cote}`;
  for (const colonne of [0, 1]) test(`Sable : seulement trois cases consécutives (${mode}, départ ${colonne})`, () => {
    const d = partie(), adv = autre(cote);
    const front = [0, 1, 2, 3].map(i => poser(d, adv, i));
    const fond = poser(d, adv, 4, 'ashigaru-des-braises');
    const allie = poser(d, cote, 1);
    for (const e of [...front, fond, allie]) e.pv = e.pvMax = e.def = 10;
    const zone = { forme: 'rangee3', camp: adv, ligne: 'front', colonne };
    const or = d[cote].or;
    assert.ok(lancer(d, cote, 'tempete-de-sable', zone, pvp).ok);
    for (const [i, e] of front.entries()) assert.equal(e.pv, i >= colonne && i < colonne + 3 ? 7 : 10, `case ${i}`);
    assert.equal(fond.pv, 10); assert.equal(allie.pv, 10);
    assert.equal(d[cote].or, or - cardById('tempete-de-sable').cost);
  });
  test(`Foudre et givre : dégâts et animation limités à la colonne (${mode})`, () => {
    const d = partie();
    const atteintes = [], horsZone = [];
    for (const camp of [cote, autre(cote)]) {
      atteintes.push(poser(d, camp, 1), poser(d, camp, 5, 'ashigaru-des-braises'));
      horsZone.push(poser(d, camp, 2), poser(d, camp, 6, 'ashigaru-des-braises'));
    }
    for (const e of [...atteintes, ...horsZone]) e.pv = e.pvMax = e.def = 10;
    const zone = { forme: 'colonne', colonne: 1 };
    assert.ok(lancer(d, cote, 'tempete-de-foudre-et-de-givre', zone, pvp).ok);
    for (const e of atteintes) assert.equal(e.pv, 7);
    for (const e of horsZone) assert.equal(e.pv, 10);
    const animation = d.combatAnimations.findLast(a => a.type === 'tempete-foudre');
    assert.ok(animation);
    assert.deepEqual([...animation.cibles].sort(), atteintes.map(e => e.id).sort());
    if (pvp) assert.ok(rpgPvpVue(d, cote).combatAnimations.some(a => a.type === 'tempete-foudre'));
  });
}

for (const carteId of ['tempete-de-sable', 'tempete-de-foudre-et-de-givre']) test(`${carteId} : une forme incorrecte est refusée avant paiement`, () => {
  const d = partie();
  const or = d.joueur.or;
  const r = lancer(d, 'joueur', carteId, { forme: 'rangee', camp: 'sorcier', ligne: 'front' });
  assert.equal(r.ok, false); assert.equal(r.raison, 'zone');
  assert.equal(d.joueur.or, or); assert.ok(d.joueur.main.includes(carteId));
});

test('Sable : le Faucon renforce les dégâts sans élargir la ligne', () => {
  const d = partie();
  const cibles = [0, 1, 2, 3].map(i => poser(d, 'sorcier', i));
  for (const e of cibles) e.pv = e.pvMax = e.def = 10;
  poser(d, 'joueur', 4, 'faucon-du-zenith');
  assert.ok(lancer(d, 'joueur', 'tempete-de-sable', { forme: 'rangee3', camp: 'sorcier', ligne: 'front', colonne: 0 }).ok);
  assert.deepEqual(cibles.map(e => e.pv), [6, 6, 6, 10]);
});

test('Takouba : seulement +2/+2, aucun déclencheur ni capacité activée', () => {
  const c = armeById('takouba-de-tin-hinan');
  assert.deepEqual(c.bonus, { atk: 2, def: 2 });
  for (const cle of ['activation', 'porteurAttaque', 'porteurBlesse', 'porteurBlesseCreature', 'porteurBlesseSorcier']) assert.equal(c[cle], undefined, cle);
  assert.doesNotMatch(effetsDetailles(c).texte, /pioch|chien|jeton/i);
  assert.equal(c.cost, 4); assert.equal(c.porteeArme, 'melee');
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) test(`Takouba : blesser une créature ne pioche plus (${moba ? 'Conquête' : 'Duel'}, ${cote})`, () => {
  const d = partie(moba), porteur = poser(d, cote, 0), cible = poser(d, autre(cote), 0);
  d.tour = cote; d[cote].main = ['takouba-de-tin-hinan']; d[cote].deck = ['rapport-du-greffier'];
  const avant = { atk: porteur.atk, def: porteur.def };
  const r = moba ? rpgMobaJouerArme(d, cote, 'takouba-de-tin-hinan', porteur.id) : rpgJouerArme(d, cote, 'takouba-de-tin-hinan', porteur.id);
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(porteur.atk, avant.atk + 2); assert.equal(porteur.def, avant.def + 2);
  porteur.ready = true; porteur.malInvocation = false; porteur.interditePremierTour = false;
  cible.pv = cible.pvMax = cible.def = 20;
  const attaque = moba ? rpgMobaDeclarerAttaqueIndividuelle(d, cote, porteur.id, cible.id, 'left') : rpgDeclarerAttaqueIndividuelleClassique(d, cote, porteur.id, cible.id);
  assert.ok(attaque.ok, JSON.stringify(attaque));
  assert.ok((moba ? rpgMobaResoudreAttaqueIndividuelle(d, cote) : rpgResoudreAttaqueIndividuelleClassique(d, cote)).ok);
  assert.ok(cible.pv < 20);
  assert.deepEqual(d[cote].deck, ['rapport-du-greffier']); assert.deepEqual(d[cote].main, []);
});

for (const cote of ['joueur', 'sorcier']) test(`Takouba : toucher le sorcier ne crée plus de Chien de sable (${cote})`, () => {
  const d = partie(), e = poser(d, cote, 0);
  d.tour = cote; d[cote].main = ['takouba-de-tin-hinan'];
  assert.ok(rpgJouerArme(d, cote, 'takouba-de-tin-hinan', e.id).ok);
  e.ready = true; e.malInvocation = false; e.interditePremierTour = false;
  const pv = d[autre(cote)].pv;
  const r = rpgAttaquerSorcier(d, cote, e.id); assert.ok(r.ok, JSON.stringify(r));
  assert.ok(d[autre(cote)].pv < pv);
  assert.equal(d[cote].creatures.length, 1);
  assert.equal(d[cote].creatures.some(c => c.carteId === 'chien-de-sable'), false);
});

for (const cote of ['joueur', 'sorcier']) test(`Sable : la ligne du fond est ciblable sans atteindre le front (${cote})`, () => {
  const d = partie(), adv = autre(cote);
  const front = poser(d, adv, 0);
  const fond = [4, 5, 6, 7].map(i => poser(d, adv, i, 'ashigaru-des-braises'));
  for (const e of [front, ...fond]) e.pv = e.pvMax = e.def = 10;
  assert.ok(lancer(d, cote, 'tempete-de-sable', { forme: 'rangee3', camp: adv, ligne: 'fond', colonne: 1 }).ok);
  assert.equal(front.pv, 10); assert.deepEqual(fond.map(e => e.pv), [10, 7, 7, 7]);
});

test('Foudre : une mort conserve son éclair, les cases hors colonne restent intactes', () => {
  const d = partie(), e = poser(d, 'sorcier', 0), horsZone = poser(d, 'sorcier', 1);
  const pv = horsZone.pv;
  assert.ok(lancer(d, 'joueur', 'tempete-de-foudre-et-de-givre', { forme: 'colonne', colonne: 0 }).ok);
  assert.ok(!d.sorcier.creatures.includes(e)); assert.equal(horsZone.pv, pv);
  assert.deepEqual(d.combatAnimations.findLast(a => a.type === 'tempete-foudre').cibles, [e.id]);
});

test('Foudre : une colonne vide ne dévie pas les dégâts vers une autre colonne', () => {
  const d = partie(), e = poser(d, 'sorcier', 0), pv = e.pv;
  assert.ok(lancer(d, 'joueur', 'tempete-de-foudre-et-de-givre', { forme: 'colonne', colonne: 3 }).ok);
  assert.equal(e.pv, pv);
  assert.deepEqual(d.combatAnimations.findLast(a => a.type === 'tempete-foudre').cibles, []);
});

for (const cote of ['joueur', 'sorcier']) test(`Conquête : la Takouba ne crée pas de Chien en touchant une voie (${cote})`, () => {
  const d = partie(true), e = poser(d, cote, 0);
  d.tour = cote; d[cote].main = ['takouba-de-tin-hinan'];
  assert.ok(rpgMobaJouerArme(d, cote, 'takouba-de-tin-hinan', e.id).ok);
  e.ready = true; e.malInvocation = false; e.interditePremierTour = false;
  const voie = d.moba.lanes.find(l => l.id === 'left'), pv = voie.hp[autre(cote)];
  const r = rpgMobaDeclarerAttaqueIndividuelle(d, cote, e.id, null, 'left');
  assert.ok(r.ok, JSON.stringify(r));
  assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, cote).ok);
  assert.ok(voie.hp[autre(cote)] < pv);
  assert.equal(d[cote].creatures.length, 1);
});
