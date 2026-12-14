import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard, rpgAttaquerCreature } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function scene(cote, pvp, colonne = 2) {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', lignes: true, pvp, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { main: [], or: 100, manaChoixEnAttente: null });
  const poser = (camp, id, emplacement) => {
    d.tour = camp; Object.assign(d[camp], { main: [id], invocationNormaleJouee: false });
    const r = rpgJouerCreature(d, camp, id, null, { emplacement }); assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { malInvocation: false, ready: true }); return r.entite;
  };
  const a = poser(cote, 'chien-du-guet', 1), b = poser(autre(cote), 'sonneur-fele', 4 + colonne);
  Object.assign(a, { atk: 3, pv: 10, pvMax: 10, def: 10 });
  Object.assign(b, { atk: 1, pv: 8, pvMax: 8, def: 8 });
  d.tour = cote; rpgReglerHasard(d, () => .99);
  const choix = () => rpgCiblesIndividuellesClassique(d, cote, a.id).cibles;
  const annoncer = () => {
    d.tour = cote;
    return pvp ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: b.id })
      : rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, b.id);
  };
  const resoudre = () => pvp ? rpgPvpAppliquer(d, autre(cote), { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, cote);
  return { d, a, b, poser, choix, annoncer, resoudre };
}
for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  const nom = `${cote} ${pvp ? 'PvP' : 'Duel'}`;
  for (const colonne of [0, 2]) test(`${nom} : atteint le tireur du fond en diagonale ${colonne === 0 ? 'gauche' : 'droite'} si le passage est libre`, () => {
    const { d, a, b, choix, annoncer, resoudre } = scene(cote, pvp, colonne);
    assert.ok(choix().includes(b.id));
    if (pvp) assert.ok(rpgCiblesIndividuellesClassique(rpgPvpVue(d, cote), 'joueur', a.id).cibles.includes(b.id));
    assert.ok(annoncer().ok); assert.ok(resoudre().ok);
    assert.equal(b.pv, 5); assert.equal(a.pv, 9, 'échange de mêlée avec riposte du tireur');
  });
  for (const blocage of ['devant-attaquant', 'devant-tireur', 'les-deux']) test(`${nom} : refuse si une créature occupe ${blocage}`, () => {
    const { d, a, b, poser, choix, annoncer } = scene(cote, pvp);
    if (blocage !== 'devant-tireur') poser(autre(cote), 'chien-du-guet', 1);
    if (blocage !== 'devant-attaquant') poser(autre(cote), 'chien-du-guet', 2);
    d.tour = cote; assert.ok(!choix().includes(b.id)); assert.equal(annoncer().ok, false);
    assert.equal(a.pv, 10);
  });
  test(`${nom} : une créature ailleurs au front ne ferme pas ce passage`, () => {
    const { d, b, poser, choix } = scene(cote, pvp); poser(autre(cote), 'chien-du-guet', 3); d.tour = cote;
    assert.ok(choix().includes(b.id));
  });
  for (const emplacement of [1, 2]) test(`${nom} : l’arrivée d’un écran en réponse annule le coup (case ${emplacement})`, () => {
    const { b, poser, annoncer, resoudre } = scene(cote, pvp);
    const e = poser(autre(cote), 'chien-du-guet', 3);
    assert.ok(annoncer().ok);
    const pv = b.pv;
    // Représente un écran amené dans le passage par une réponse.
    e.emplacement = emplacement;
    assert.ok(resoudre().ok); assert.equal(b.pv, pv);
  });
  test(`${nom} : ne gagne pas une portée de deux colonnes ni l’accès au fond contre une mêlée`, () => {
    const s = scene(cote, pvp, 3); assert.ok(!s.choix().includes(s.b.id));
    s.b.emplacement = 6; s.b.distance = false; assert.ok(!s.choix().includes(s.b.id));
    s.b.coupRapide = true; assert.ok(!s.choix().includes(s.b.id), 'Attaque ciblée seule n’est pas À distance');
    s.b.distance = true; s.a.emplacement = 5; assert.ok(!s.choix().includes(s.b.id), 'pas depuis le fond allié');
  });
  test(`${nom} : Envol et Infiltration restent des restrictions de cible`, () => {
    const s = scene(cote, pvp); s.b.infiltration = true; assert.ok(!s.choix().includes(s.b.id));
    s.a.clairvoyance = true; assert.ok(s.choix().includes(s.b.id));
    s.b.infiltration = false; s.b.envol = true; assert.ok(!s.choix().includes(s.b.id));
    s.a.envol = true; assert.ok(s.choix().includes(s.b.id));
  });
  test(`${nom} : une créature invisible au front bloque aussi le passage physique`, () => {
    const s = scene(cote, pvp); const e = s.poser(autre(cote), 'chien-du-guet', 1); e.infiltration = true; s.d.tour = cote;
    assert.ok(!s.choix().includes(s.b.id));
  });
  test(`${nom} : un Défenseur À distance au fond n’ignore pas l’écran devant l’attaquant`, () => {
    const s = scene(cote, pvp); s.b.defenseur = true;
    assert.ok(s.choix().includes(s.b.id));
    s.poser(autre(cote), 'chien-du-guet', 1); s.d.tour = cote; assert.ok(!s.choix().includes(s.b.id));
  });
}

test('l’IA peut choisir le tireur exposé au fond en diagonale', () => {
  const { d, a, b } = scene('sorcier', false); b.pv = 1;
  const r = rpgChoisirAttaqueIndividuelleClassiqueIA(d, 'sorcier');
  assert.equal(r?.attaquantId, a.id); assert.equal(r?.cibleId, b.id);
});

test('le raccourci historique valide la nouvelle diagonale', () => {
  const { d, a, b } = scene('joueur', false);
  assert.ok(rpgAttaquerCreature(d, 'joueur', a.id, b.id).ok); assert.equal(b.pv, 5);
});
