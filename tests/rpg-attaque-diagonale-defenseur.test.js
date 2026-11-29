import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgAttaquerCreature, rpgAttaquerSorcier } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { prioriteDefenseurVisuelle } from '../src/games/rpgPrioriteDefenseurVisuelle.js';

const adverse = (side) => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(cote = 'joueur', pvp = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', lignes: true, pvp, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: cote, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) { d[c].main = []; d[c].manaChoixEnAttente = null; }
  return d;
}
function poser(d, cote, slot) {
  const tour = d.tour; d.tour = cote; d[cote].main = ['chien-du-guet']; d[cote].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, cote, 'chien-du-guet', null, { emplacement: slot });
  d.tour = tour; assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.entite.emplacement, slot); return r.entite;
}
const choix = (d, c, a) => rpgCiblesIndividuellesClassique(d, c, a.id);
const declare = (d, c, a, id, pvp) => pvp
  ? rpgPvpAppliquer(d, c, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: id })
  : rpgDeclarerAttaqueIndividuelleClassique(d, c, a.id, id);
const resout = (d, c, pvp) => pvp
  ? rpgPvpAppliquer(d, adverse(c), { type: 'bloquer', blocages: {} })
  : rpgResoudreAttaqueIndividuelleClassique(d, c);

for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : diagonales adjacentes et sorcier si colonne libre`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 1), gauche = poser(d, adverse(cote), 0), droite = poser(d, adverse(cote), 2), loin = poser(d, adverse(cote), 3);
    assert.deepEqual(choix(d, cote, a), { cibles: [gauche.id, droite.id], directe: true });
    const avant = JSON.stringify(d);
    assert.equal(declare(d, cote, a, loin.id, pvp).ok, false);
    assert.equal(JSON.stringify(d), avant);
    const source = d[cote].creatures.find(e => e.id === a.id);
    assert.ok(declare(d, cote, source, gauche.id, pvp).ok);
    const hp = d[adverse(cote)].creatures.find(e => e.id === gauche.id).pv;
    assert.ok(resout(d, cote, pvp).ok);
    assert.ok((d[adverse(cote)].creatures.find(e => e.id === gauche.id)?.pv ?? 0) < hp);
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : Défenseur voisin même éloigné et refus atomique`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 0), normal = poser(d, adverse(cote), 0), garde = poser(d, adverse(cote), 1);
    a.emplacement = 4; a.caseChoisie = true; // fond contre front : pas une diagonale adjacente
    garde.defenseurAccorde = true;
    assert.deepEqual(choix(d, cote, a), { cibles: [garde.id], directe: false });
    const avant = JSON.stringify(d);
    assert.equal(declare(d, cote, a, normal.id, pvp).ok, false);
    assert.equal(JSON.stringify(d), avant);
    const source = d[cote].creatures.find(e => e.id === a.id);
    assert.ok(declare(d, cote, source, garde.id, pvp).ok);
    assert.ok(resout(d, cote, pvp).ok);
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : nouvel écran Défenseur annule la frappe directe annoncée`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 0), c = poser(d, adverse(cote), 1);
    assert.ok(declare(d, cote, a, null, pvp).ok);
    c.defenseurAccorde = true;
    const pv = d[adverse(cote)].pv;
    assert.ok(resout(d, cote, pvp).ok);
    assert.equal(d[adverse(cote)].pv, pv);
  });
}

test('diagonale sur la grille absolue et revalidation après déplacement', () => {
  const d = partie(), a = poser(d, 'joueur', 1), c = poser(d, 'sorcier', 0);
  // Le fond du joueur est trop éloigné de la diagonale du front adverse.
  a.emplacement = 5; a.caseChoisie = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
  a.emplacement = 1;
  assert.ok(declare(d, 'joueur', a, c.id, false).ok);
  c.campPose = 'joueur'; c.emplacement = 4; c.avancee = true; // fond allié : une diagonale à nouveau
  assert.ok(rpgCiblesIndividuellesClassique(d, 'joueur', a.id).cibles.includes(c.id));
  c.emplacement = 0; c.campPose = 'sorcier'; a.emplacement = 5;
  const pv = c.pv; const r = resout(d, 'joueur', false);
  assert.equal(r.annule, true); assert.equal(c.pv, pv);
});

test('un Défenseur hors des trois colonnes ne contraint pas les attaques ciblées', () => {
  const d = partie(), a = poser(d, 'joueur', 0), c = poser(d, 'sorcier', 1), garde = poser(d, 'sorcier', 3);
  garde.defenseurAccorde = true; a.coupRapide = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [c.id, garde.id], directe: true });
  assert.equal(prioriteDefenseurVisuelle(d, 'joueur', a.id), null);
  assert.ok(declare(d, 'joueur', a, c.id, false).ok);
  assert.ok(resout(d, 'joueur', false).ok);
});

test('deux Défenseurs accessibles imposent un choix, y compris à Attaque ciblée', () => {
  const d = partie(), a = poser(d, 'joueur', 1), g = poser(d, 'sorcier', 0), h = poser(d, 'sorcier', 2), c = poser(d, 'sorcier', 3);
  g.defenseurAccorde = true; h.defenseurAccorde = true; a.coupRapide = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [g.id, h.id], directe: false });
  const visuel = prioriteDefenseurVisuelle(d, 'joueur', a.id);
  assert.deepEqual([...visuel.prioritaires], [g.id, h.id]);
  assert.ok(visuel.protegees.has(c.id));
  assert.equal(declare(d, 'joueur', a, c.id, false).raison, 'cible');
});

test('Infiltration ignore la priorité et ne gagne pas la portée du Défenseur', () => {
  const d = partie(), a = poser(d, 'joueur', 0), g = poser(d, 'sorcier', 1);
  g.defenseurAccorde = true; a.emplacement = 4; a.caseChoisie = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [g.id], directe: false });
  a.infiltration = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
});

test('un Défenseur inaccessible ne contraint pas les autres attaques', () => {
  for (const type of ['envol', 'infiltration']) {
    const d = partie(), a = poser(d, 'joueur', 0), g = poser(d, 'sorcier', 1);
    g.defenseurAccorde = true; g[type] = true;
    assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
    assert.ok(declare(d, 'joueur', a, null, false).ok);
    assert.ok(resout(d, 'joueur', false).ok);
  }
});

test('raccourcis, IA et vue PvP suivent la même priorité', () => {
  const d = partie('sorcier', true), a = poser(d, 'sorcier', 0), g = poser(d, 'joueur', 1);
  a.emplacement = 4; a.caseChoisie = true; a.atk = 10; a.pv = 20; g.defenseurAccorde = true; g.atk = 0; g.pv = 1;
  const vue = rpgPvpVue(d, 'sorcier');
  assert.deepEqual(rpgCiblesIndividuellesClassique(vue, 'joueur', a.id), { cibles: [g.id], directe: false });
  assert.equal(rpgAttaquerSorcier(d, 'sorcier', a.id).raison, 'cible-obligatoire');
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(d)?.cibleId, g.id);
  assert.ok(rpgAttaquerCreature(d, 'sorcier', a.id, g.id).ok);
});

test('le raccourci à Attaque ciblée ignore un Défenseur distant de deux colonnes', () => {
  const d = partie(), a = poser(d, 'joueur', 0), c = poser(d, 'sorcier', 1), g = poser(d, 'sorcier', 3);
  a.coupRapide = true; g.defenseurAccorde = true;
  const r = rpgAttaquerSorcier(d, 'joueur', a.id, c.id);
  assert.ok(r.ok, JSON.stringify(r));
});

test('les quatre diagonales se lisent sur la grille partagée, sans viser une case latérale', () => {
  const d = partie(), a = poser(d, 'joueur', 1);
  const ennemis = [0, 1, 2, 3].map(slot => poser(d, 'sorcier', slot));
  a.campPose = 'sorcier'; a.emplacement = 1; a.avancee = true;
  Object.assign(ennemis[0], { campPose: 'sorcier', emplacement: 4, avancee: true });
  Object.assign(ennemis[1], { campPose: 'sorcier', emplacement: 6, avancee: true });
  Object.assign(ennemis[2], { campPose: 'joueur', emplacement: 0, avancee: true });
  Object.assign(ennemis[3], { campPose: 'joueur', emplacement: 2, avancee: true });
  assert.deepEqual(choix(d, 'joueur', a).cibles, ennemis.map(e => e.id));
  ennemis[3].campPose = 'sorcier'; ennemis[3].emplacement = 2; // même rangée : latéral, pas diagonal
  assert.ok(!choix(d, 'joueur', a).cibles.includes(ennemis[3].id));
});

test('une cible déjà annoncée reste fixée si un Défenseur apparaît en réponse', () => {
  const d = partie(), a = poser(d, 'joueur', 0), c = poser(d, 'sorcier', 0), g = poser(d, 'sorcier', 1);
  assert.ok(declare(d, 'joueur', a, c.id, false).ok);
  g.defenseurAccorde = true; const pv = c.pv;
  assert.ok(resout(d, 'joueur', false).ok);
  assert.ok((d.sorcier.creatures.find(e => e.id === c.id)?.pv ?? 0) < pv);
});
