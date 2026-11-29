import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgAttaquerCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';

const adversaire = (cote) => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(cote = 'joueur', pvp = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', lignes: true, pvp, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, tour: cote, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) { d[camp].main = []; d[camp].manaChoixEnAttente = null; }
  rpgReglerHasard(d, () => .99);
  return d;
}
function poser(d, cote, id, emplacement) {
  const tour = d.tour; d.tour = cote; d[cote].main = [id]; d[cote].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, cote, id, null, { emplacement });
  d.tour = tour; assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.entite.emplacement, emplacement); return r.entite;
}
const choix = (d, cote, a) => rpgCiblesIndividuellesClassique(d, cote, a.id);
const declare = (d, cote, a, cible, pvp) => pvp
  ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: cible })
  : rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, cible);
const resout = (d, cote, pvp) => pvp
  ? rpgPvpAppliquer(d, adversaire(cote), { type: 'bloquer', blocages: {} })
  : rpgResoudreAttaqueIndividuelleClassique(d, cote);

for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : tireur au fond vise les deux diagonales de mêlée au front`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 'sonneur-fele', 5);
    const gauche = poser(d, adversaire(cote), 'chien-du-guet', 0);
    const droite = poser(d, adversaire(cote), 'chien-du-guet', 2);
    assert.ok(a.distance); a.atk = 1; a.pv = 5; gauche.pv = 5; gauche.atk = 4;
    assert.deepEqual(choix(d, cote, a), { cibles: [gauche.id, droite.id], directe: true });
    if (pvp) assert.deepEqual(rpgCiblesIndividuellesClassique(rpgPvpVue(d, cote), 'joueur', a.id), choix(d, cote, a));
    assert.ok(declare(d, cote, a, gauche.id, pvp).ok);
    assert.ok(resout(d, cote, pvp).ok);
    assert.equal(d[adversaire(cote)].creatures.find(e => e.id === gauche.id).pv, 4);
    assert.equal(d[cote].creatures.find(e => e.id === a.id).pv, 5, 'la mêlée ne riposte pas au tir');
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : cible devenue trop éloignée annule l’attaque`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 'sonneur-fele', 5), c = poser(d, adversaire(cote), 'chien-du-guet', 0);
    assert.ok(declare(d, cote, a, c.id, pvp).ok);
    c.emplacement = 4; c.caseChoisie = true; // fond adverse : trois rangées
    const pv = c.pv, sorcierPv = d[adversaire(cote)].pv;
    const result = resout(d, cote, pvp); assert.ok(result.ok);
    if (!pvp) assert.equal(result.annule, true);
    assert.equal(d[adversaire(cote)].creatures.find(e => e.id === c.id).pv, pv);
    assert.equal(d[adversaire(cote)].pv, sorcierPv);
  });
}

test('le tir diagonal étendu est limité à deux rangées et aux colonnes voisines', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), cible = poser(d, 'sorcier', 'chien-du-guet', 1);
  assert.ok(choix(d, 'joueur', a).cibles.includes(cible.id));
  cible.emplacement = 5; cible.caseChoisie = true;
  assert.ok(!choix(d, 'joueur', a).cibles.includes(cible.id), 'trois rangées sont trop loin');
  cible.emplacement = 2;
  assert.ok(!choix(d, 'joueur', a).cibles.includes(cible.id), 'une colonne plus loin reste interdite');
  a.coupRapide = true;
  assert.ok(choix(d, 'joueur', a).cibles.includes(cible.id), 'Attaque ciblée garde sa portée globale');
});

test('un tir étendu concerne la mêlée, sans élargir la portée des autres tireurs', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), cible = poser(d, 'sorcier', 'chien-du-guet', 1);
  cible.distance = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
  cible.distance = false; cible.coupRapide = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [], directe: true });
  cible.coupRapide = false;
  assert.ok(choix(d, 'joueur', a).cibles.includes(cible.id));
  a.distance = false;
  assert.ok(!choix(d, 'joueur', a).cibles.includes(cible.id), 'une mêlée conserve sa diagonale adjacente seulement');
});

test('une cible inaccessible ou Défenseur prioritaire garde ses règles', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), c = poser(d, 'sorcier', 'chien-du-guet', 1), g = poser(d, 'sorcier', 'chien-du-guet', 0);
  c.infiltration = true;
  assert.ok(!choix(d, 'joueur', a).cibles.includes(c.id));
  a.clairvoyance = true;
  assert.ok(choix(d, 'joueur', a).cibles.includes(c.id));
  g.defenseurAccorde = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [g.id], directe: false });
});

test('le front accessible protège le fond de sa colonne du tir diagonal lointain', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), front = poser(d, 'sorcier', 'chien-du-guet', 1), fond = poser(d, 'sorcier', 'chien-du-guet', 0);
  a.emplacement = 0; a.caseChoisie = true; fond.emplacement = 5; fond.caseChoisie = true;
  assert.deepEqual(choix(d, 'joueur', a).cibles, [front.id]);
  front.infiltration = true;
  assert.ok(choix(d, 'joueur', a).cibles.includes(fond.id));
});

test('la position réelle après passage de la ligne médiane détermine la portée', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  a.campPose = 'sorcier'; a.emplacement = 4; a.avancee = true;
  c.campPose = 'joueur'; c.emplacement = 5; c.avancee = true;
  assert.ok(!choix(d, 'joueur', a).cibles.includes(c.id), 'trois rangées malgré les camps propriétaires');
  c.emplacement = 1;
  assert.ok(choix(d, 'joueur', a).cibles.includes(c.id));
});

test('les raccourcis et l’IA utilisent le même ciblage', () => {
  const d = partie('sorcier'), a = poser(d, 'sorcier', 'sonneur-fele', 4), c = poser(d, 'joueur', 'chien-du-guet', 1);
  a.atk = 2; a.pv = 20; c.pv = 1; c.atk = 10;
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(d)?.cibleId, c.id);
  assert.ok(rpgAttaquerCreature(d, 'sorcier', a.id, c.id).ok);
});

test('un tireur adjacent reste une cible valide et riposte ; un volant de mêlée reste visable', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  c.distance = true; c.envol = true;
  assert.ok(!choix(d, 'joueur', a).cibles.includes(c.id));
  a.emplacement = 0; a.caseChoisie = true; a.atk = 1; a.pv = 10; c.atk = 2; c.pv = 10;
  assert.ok(choix(d, 'joueur', a).cibles.includes(c.id));
  assert.ok(declare(d, 'joueur', a, c.id, false).ok);
  assert.ok(resout(d, 'joueur', false).ok);
  assert.equal(a.pv, 8);
  const d2 = partie(), tireur = poser(d2, 'joueur', 'sonneur-fele', 4), volant = poser(d2, 'sorcier', 'chien-du-guet', 1);
  volant.envol = true;
  assert.ok(choix(d2, 'joueur', tireur).cibles.includes(volant.id));
});

test('une cible diagonale étendue ne bloque pas la frappe directe', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  assert.ok(choix(d, 'joueur', a).cibles.includes(c.id));
  const pv = d.sorcier.pv;
  assert.ok(declare(d, 'joueur', a, null, false).ok);
  assert.ok(resout(d, 'joueur', false).ok);
  assert.ok(d.sorcier.pv < pv);
});

test('un écran dans un autre camp physique ne protège pas la cible avancée', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), cible = poser(d, 'sorcier', 'chien-du-guet', 1), autre = poser(d, 'sorcier', 'chien-du-guet', 2);
  a.campPose = 'sorcier'; a.emplacement = 0;
  cible.campPose = 'joueur'; cible.emplacement = 5;
  autre.emplacement = 1;
  assert.ok(choix(d, 'joueur', a).cibles.includes(cible.id));
});

test('la perte d’À distance après l’annonce annule le tir étendu', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  assert.ok(declare(d, 'joueur', a, c.id, false).ok);
  a.distance = false;
  const pv = c.pv;
  assert.equal(resout(d, 'joueur', false).annule, true);
  assert.equal(c.pv, pv);
});

test('un Défenseur inaccessible laisse le tir diagonal et la frappe directe disponibles', () => {
  const d = partie(), a = poser(d, 'joueur', 'sonneur-fele', 4), c = poser(d, 'sorcier', 'chien-du-guet', 1), g = poser(d, 'sorcier', 'chien-du-guet', 0);
  g.defenseurAccorde = true; g.infiltration = true;
  assert.deepEqual(choix(d, 'joueur', a), { cibles: [c.id], directe: true });
});
