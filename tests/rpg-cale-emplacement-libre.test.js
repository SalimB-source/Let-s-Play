import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgSacrifierCreature, rpgEmplacementsChamp } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaPlacementCoherent, rpgMobaResoudreArrivee } from '../src/games/rpgMobaLocal.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgCasesPose } from '../src/games/rpgRecul.js';
import { campPoseDe } from '../src/games/rpgChamp.js';

const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), pvp: true, modeMana: 'essai', lignes: mode === 'Duel à lignes', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id, emplacement, cible = null) {
  d.tour = cote; d[cote].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', emplacement, { cibleId: cible }) : rpgJouerCreature(d, cote, id, cible, { emplacement });
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function capturer(d, cote, victime) {
  const capteur = poser(d, autre(cote), 'cotre-de-course', d.moba ? victime.emplacement : 1, victime.id);
  if (d.moba && d.arriveeEnAttente) assert.ok(rpgMobaResoudreArrivee(d, autre(cote), victime.id).ok);
  assert.equal(capteur.enCale?.entite, victime);
  return capteur;
}
function liberer(d, cote, capteur) {
  const r = rpgSacrifierCreature(d, autre(cote), capteur.id);
  assert.ok(r.ok, JSON.stringify(r));
}

for (const mode of ['Duel à lignes', 'Duel classique', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode}, ${cote} : l’ancienne case occupée n’est pas réutilisée au retour de cale`, () => {
    const d = partie(mode), victime = poser(d, cote, 'chien-du-guet', 0);
    victime.atk = 5; victime.pv = victime.pvMax = victime.def = 6;
    const capteur = capturer(d, cote, victime);
    const occupant = poser(d, cote, 'chien-du-guet', 0);
    const deck = [...d[cote].deck];
    liberer(d, cote, capteur);
    assert.ok(d[cote].creatures.includes(victime));
    assert.equal(occupant.emplacement, 0);
    assert.equal(victime.emplacement, 1, 'la détenue prend la première case réellement libre');
    assert.deepEqual([victime.atk, victime.def, victime.pv], [5, 6, 6]);
    assert.equal(victime.malInvocation, true);
    assert.deepEqual(d[cote].deck, deck);
    const cases = rpgEmplacementsChamp(d[cote], mode === 'Duel à lignes' ? 8 : 5, cote);
    assert.equal(cases[0], occupant); assert.equal(cases[1], victime);
    const vue = rpgPvpVue(d, cote);
    assert.deepEqual(vue.joueur.creatures.map(c => c.emplacement).sort(), [0, 1]);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode}, ${cote} : une ancienne case encore libre peut être reprise`, () => {
    const d = partie(mode), victime = poser(d, cote, 'chien-du-guet', 1);
    const capteur = capturer(d, cote, victime);
    liberer(d, cote, capteur);
    assert.ok(d[cote].creatures.includes(victime)); assert.equal(victime.emplacement, 1);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}

for (const cote of ['joueur', 'sorcier']) test(`Duel à lignes, ${cote} : une détenue avancée revient chez elle, pas sur un occupant adverse`, () => {
  const d = partie('Duel à lignes'), victime = poser(d, cote, 'chien-du-guet', 0);
  victime.campPose = autre(cote); victime.avancee = true; victime.caseChoisie = true;
  const capteur = capturer(d, cote, victime);
  const occupant = poser(d, cote, 'chien-du-guet', 0);
  liberer(d, cote, capteur);
  assert.equal(campPoseDe(victime, cote), cote);
  assert.equal(victime.emplacement, 1);
  assert.equal(occupant.emplacement, 0);
  assert.equal(rpgCasesPose(d, cote, 'front').find(c => c.index === 0).occupant, occupant);
  assert.equal(rpgCasesPose(d, cote, 'front').find(c => c.index === 1).occupant, victime);
});

for (const cote of ['joueur', 'sorcier']) test(`Duel à lignes, ${cote} : ligne pleine, retour en main sans chevauchement`, () => {
  const d = partie('Duel à lignes'), victime = poser(d, cote, 'chien-du-guet', 0);
  const capteur = capturer(d, cote, victime);
  const occupants = [0, 1, 2, 3].map(i => poser(d, cote, 'chien-du-guet', i));
  d[cote].deck = ['rapport-du-greffier'];
  liberer(d, cote, capteur);
  assert.deepEqual(d[cote].creatures, occupants);
  assert.ok(d[cote].main.includes(victime.carteId));
  assert.deepEqual(d[cote].deck, ['rapport-du-greffier']);
  assert.deepEqual(occupants.map(c => c.emplacement), [0, 1, 2, 3]);
});

for (const cote of ['joueur', 'sorcier']) test(`Duel à lignes, ${cote} : une tireuse libérée prend une case libre du fond`, () => {
  const d = partie('Duel à lignes'), victime = poser(d, cote, 'tislit-des-aures', 4);
  // La tireuse a avancé avant sa capture ; le retour respecte sa ligne d’arrivée.
  victime.emplacement = 0; victime.campPose = autre(cote); victime.avancee = true;
  const capteur = capturer(d, cote, victime);
  const occupant = poser(d, cote, 'tislit-des-aures', 4);
  liberer(d, cote, capteur);
  assert.ok(d[cote].creatures.includes(victime));
  assert.equal(occupant.emplacement, 4);
  assert.equal(victime.emplacement, 5);
  assert.equal(rpgCasesPose(d, cote, 'fond').find(c => c.index === 4).occupant, occupant);
  assert.equal(rpgCasesPose(d, cote, 'fond').find(c => c.index === 5).occupant, victime);
});
