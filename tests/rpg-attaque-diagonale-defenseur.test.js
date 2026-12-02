import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgAttaquerCreature } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { prioriteDefenseurVisuelle } from '../src/games/rpgPrioriteDefenseurVisuelle.js';
import { meleeFrappeEnDiagonale, positionDe } from '../src/games/rpgChamp.js';

const adverse = (side) => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(cote = 'joueur', pvp = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', lignes: true, pvp, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: cote, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) { d[c].main = []; d[c].or = 100; d[c].manaChoixEnAttente = null; }
  return d;
}
function poser(d, cote, slot) {
  const tour = d.tour; d.tour = cote; d[cote].main = ['chien-du-guet']; d[cote].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, cote, 'chien-du-guet', null, { emplacement: slot });
  d.tour = tour; assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.entite.emplacement, slot); Object.assign(r.entite, { malInvocation: false, ready: true, tourPose: 0 }); return r.entite;
}
const choix = (d, c, a) => rpgCiblesIndividuellesClassique(d, c, a.id);
const declare = (d, c, a, id, pvp) => pvp
  ? rpgPvpAppliquer(d, c, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: id })
  : rpgDeclarerAttaqueIndividuelleClassique(d, c, a.id, id);
const resout = (d, c, pvp) => pvp
  ? rpgPvpAppliquer(d, adverse(c), { type: 'bloquer', blocages: {} })
  : rpgResoudreAttaqueIndividuelleClassique(d, c);

// Une mêlée frappe les trois cases de la rangée qui lui fait face : sa colonne
// et les deux diagonales qui l'encadrent. Un tireur, l'Attaque ciblée et les
// portées d'effet gardent la colonne stricte — voir
// `rpg-distance-diagonale.test.js`.
for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : la mêlée frappe ses deux diagonales, rien au-delà`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 1);
    const [gauche, droite, loin] = [0, 2, 3].map(slot => poser(d, adverse(cote), slot));
    assert.deepEqual(choix(d, cote, a), { cibles: [gauche.id, droite.id], directe: true });
    if (pvp) assert.deepEqual(rpgCiblesIndividuellesClassique(rpgPvpVue(d, cote), 'joueur', a.id), choix(d, cote, a));
    const avant = JSON.stringify(d);
    assert.equal(declare(d, cote, a, loin.id, pvp).ok, false, 'deux colonnes d’écart : hors de l’arc');
    assert.equal(JSON.stringify(d), avant, 'aucune dépense/engagement sur un refus');
    assert.ok(declare(d, cote, a, gauche.id, pvp).ok);
    const sorcierHp = d[adverse(cote)].pv;
    assert.ok(resout(d, cote, pvp).ok);
    assert.equal(d[adverse(cote)].creatures.some(e => e.id === gauche.id), false, 'la diagonale encaisse la frappe');
    assert.equal(d[adverse(cote)].pv, sorcierHp, 'pas de redirection au sorcier');
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : la frappe directe reste ouverte quand la colonne est libre`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 1);
    [0, 2, 3].forEach(slot => poser(d, adverse(cote), slot));
    assert.equal(choix(d, cote, a).directe, true);
    assert.ok(declare(d, cote, a, null, pvp).ok);
    const hp = d[adverse(cote)].pv;
    assert.ok(resout(d, cote, pvp).ok);
    assert.ok(d[adverse(cote)].pv < hp);
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : un Défenseur diagonal impose sa priorité`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 0), normal = poser(d, adverse(cote), 0), garde = poser(d, adverse(cote), 1);
    garde.defenseurAccorde = true;
    assert.deepEqual(choix(d, cote, a), { cibles: [garde.id], directe: false });
    const visuel = prioriteDefenseurVisuelle(d, cote, a.id);
    assert.deepEqual([...visuel.prioritaires], [garde.id]);
    assert.deepEqual([...visuel.protegees], [normal.id], 'la diagonale ouverte couvre la créature alignée');
    assert.equal(declare(d, cote, a, normal.id, pvp).ok, false);
    assert.ok(declare(d, cote, a, garde.id, pvp).ok);
    assert.ok(resout(d, cote, pvp).ok);
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : Infiltration ignore la priorité du Défenseur diagonal`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 0), normal = poser(d, adverse(cote), 0), garde = poser(d, adverse(cote), 1);
    garde.defenseurAccorde = true; a.infiltration = true;
    assert.deepEqual(choix(d, cote, a), { cibles: [normal.id, garde.id], directe: false });
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : une cible déplacée sur la diagonale reste frappable`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 0), c = poser(d, adverse(cote), 0);
    assert.ok(declare(d, cote, a, c.id, pvp).ok);
    c.emplacement = 1; c.caseChoisie = true;
    const sorcierHp = d[adverse(cote)].pv;
    assert.ok(resout(d, cote, pvp).ok);
    assert.equal(d[adverse(cote)].creatures.some(e => e.id === c.id), false);
    assert.equal(d[adverse(cote)].pv, sorcierHp, 'pas de redirection gratuite au sorcier');
  });
}

test('l’arc d’une mêlée ne couvre que la rangée qui lui fait face', () => {
  const d = partie(), a = poser(d, 'joueur', 1);
  // rangée 2 col 1 ; la rangée d’en face est la 1 (front du sorcier).
  assert.deepEqual(positionDe(a, 'joueur'), { camp: 'joueur', index: 1, rangee: 2, colonne: 1 });
  const rideau = poser(d, 'sorcier', 0);
  for (const [campPose, emplacement, attendu, pourquoi] of [
    ['sorcier', 0, true, 'rangée d’en face, une colonne à gauche'],
    ['sorcier', 2, true, 'rangée d’en face, une colonne à droite'],
    ['sorcier', 4, false, 'deux rangées plus loin'],
    ['sorcier', 6, false, 'deux rangées plus loin'],
    ['joueur', 0, false, 'même rangée : à côté, pas devant'],
    ['joueur', 2, false, 'même rangée : à côté, pas devant'],
    ['joueur', 4, false, 'derrière l’attaquant'],
    ['joueur', 6, false, 'derrière l’attaquant'],
  ]) {
    rideau.campPose = campPose; rideau.emplacement = emplacement;
    assert.equal(meleeFrappeEnDiagonale(a, 'joueur', rideau, 'sorcier'), attendu, `${campPose}/${emplacement} : ${pourquoi}`);
    assert.equal(choix(d, 'joueur', a).cibles.includes(rideau.id), attendu, `${campPose}/${emplacement} : ${pourquoi}`);
  }
  // Derrière la médiane, l’arc suit la rangée occupée, pas la ligne d’origine.
  rideau.campPose = 'sorcier'; rideau.emplacement = 4; rideau.caseChoisie = true;
  a.campPose = 'sorcier'; a.emplacement = 1; a.caseChoisie = true;
  assert.equal(positionDe(a, 'joueur').rangee, 1, 'la mêlée occupe le front adverse');
  assert.ok(choix(d, 'joueur', a).cibles.includes(rideau.id), 'diagonale du fond adverse');
});

test('un Défenseur aligné impose la priorité ; Infiltration garde son exception', () => {
  const d = partie(), a = poser(d, 'joueur', 0), g = poser(d, 'sorcier', 0), fond = poser(d, 'sorcier', 1);
  fond.emplacement = 4; fond.caseChoisie = true;
  g.defenseurAccorde = true; a.coupRapide = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [g.id], directe: false });
  const visuel = prioriteDefenseurVisuelle(d, 'joueur', a.id);
  assert.ok(visuel.prioritaires.has(g.id)); assert.ok(visuel.protegees.has(fond.id));
  a.infiltration = true;
  assert.ok(choix(d, 'joueur', a).cibles.includes(fond.id));
});

test('un Défenseur aligné mais inaccessible ne protège pas le sorcier', () => {
  for (const type of ['envol', 'infiltration']) {
    const d = partie(), a = poser(d, 'joueur', 0), g = poser(d, 'sorcier', 0);
    g.defenseurAccorde = true; g[type] = true;
    assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
    assert.ok(declare(d, 'joueur', a, null, false).ok);
    assert.ok(resout(d, 'joueur', false).ok);
  }
});

test('raccourcis, IA et vue PvP visent également le Défenseur diagonal', () => {
  const d = partie('sorcier', true), a = poser(d, 'sorcier', 0), g = poser(d, 'joueur', 1);
  a.atk = 10; a.pv = 20; g.defenseurAccorde = true; g.atk = 0; g.pv = 1;
  const vue = rpgPvpVue(d, 'sorcier');
  assert.deepEqual(rpgCiblesIndividuellesClassique(vue, 'joueur', a.id), { cibles: [g.id], directe: false });
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(d)?.cibleId, g.id);
  assert.ok(rpgAttaquerCreature(d, 'sorcier', a.id, g.id).ok);
});

test('une cible alignée annoncée reste fixée si un Défenseur apparaît en réponse', () => {
  const d = partie(), a = poser(d, 'joueur', 0), c = poser(d, 'sorcier', 0), g = poser(d, 'sorcier', 1);
  g.emplacement = 4; g.caseChoisie = true;
  assert.ok(declare(d, 'joueur', a, c.id, false).ok);
  g.defenseurAccorde = true; const pv = c.pv;
  assert.ok(resout(d, 'joueur', false).ok);
  assert.ok((d.sorcier.creatures.find(e => e.id === c.id)?.pv ?? 0) < pv);
});
