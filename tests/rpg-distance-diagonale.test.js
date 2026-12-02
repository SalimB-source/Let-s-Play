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
  for (const camp of ['joueur', 'sorcier']) { d[camp].main = []; d[camp].or = 100; d[camp].manaChoixEnAttente = null; }
  rpgReglerHasard(d, () => .99);
  return d;
}
function poser(d, cote, id, emplacement) {
  const tour = d.tour; d.tour = cote; d[cote].main = [id]; d[cote].invocationNormaleJouee = false;
  const r = rpgJouerCreature(d, cote, id, null, { emplacement });
  d.tour = tour; assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.entite.emplacement, emplacement); Object.assign(r.entite, { malInvocation: false, ready: true, tourPose: 0 }); return r.entite;
}
const choix = (d, cote, a) => rpgCiblesIndividuellesClassique(d, cote, a.id);
const declare = (d, cote, a, cible, pvp) => pvp
  ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: cible })
  : rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, cible);
const resout = (d, cote, pvp) => pvp
  ? rpgPvpAppliquer(d, adversaire(cote), { type: 'bloquer', blocages: {} })
  : rpgResoudreAttaqueIndividuelleClassique(d, cote);

for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : ni À distance ni Attaque ciblée n’attaquent en diagonale`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 'sonneur-fele', 5);
    const gauche = poser(d, adversaire(cote), 'chien-du-guet', 0), droite = poser(d, adversaire(cote), 'chien-du-guet', 2);
    for (const mot of ['distance', 'coupRapide', 'envol', 'infiltration']) {
      a[mot] = true;
      assert.deepEqual(choix(d, cote, a), { cibles: [], directe: true });
      if (pvp) assert.deepEqual(rpgCiblesIndividuellesClassique(rpgPvpVue(d, cote), 'joueur', a.id), choix(d, cote, a));
      for (const c of [gauche, droite]) {
        const avant = JSON.stringify(d);
        assert.equal(declare(d, cote, a, c.id, pvp).ok, false);
        assert.equal(JSON.stringify(d), avant);
      }
    }
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : tir aligné conservé et revalidé après déplacement`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 'sonneur-fele', 4), c = poser(d, adversaire(cote), 'chien-du-guet', 0);
    assert.deepEqual(choix(d, cote, a).cibles, [c.id]);
    assert.ok(declare(d, cote, a, c.id, pvp).ok);
    c.emplacement = 1; c.caseChoisie = true;
    const pv = c.pv;
    assert.ok(resout(d, cote, pvp).ok);
    assert.equal(d[adversaire(cote)].creatures.find(e => e.id === c.id).pv, pv);
  });
}

test('la géométrie des empreintes larges n’interdit pas un vrai alignement', async () => {
  const { attaqueEnDiagonale } = await import('../src/games/rpgChamp.js');
  const { filtrePortee, casesAPortee } = await import('../src/games/rpgPortees.js');
  const d = partie(); const a = poser(d, 'joueur', 'chien-du-guet', 0), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  assert.equal(attaqueEnDiagonale(a, 'joueur', c, 'sorcier'), true);
  assert.deepEqual(filtrePortee(d, a, [c], [c], 'joueur'), []);
  assert.deepEqual(casesAPortee(d, a, [c], 'joueur'), []);
  a.largeurCases = 2;
  assert.equal(attaqueEnDiagonale(a, 'joueur', c, 'sorcier'), false);
  assert.ok(choix(d, 'joueur', a).cibles.includes(c.id));
  a.largeurCases = 1; c.largeurCases = 2; c.emplacement = 0; a.emplacement = 1;
  assert.equal(attaqueEnDiagonale(a, 'joueur', c, 'sorcier'), false);
  assert.ok(choix(d, 'joueur', a).cibles.includes(c.id));
});

test('le voisinage des effets et des déplacements garde ses diagonales', async () => {
  const { distanceEntreCreatures, attaqueEnDiagonale } = await import('../src/games/rpgChamp.js');
  const { cibleDeLEffetAPortee } = await import('../src/games/rpgPortees.js');
  const d = partie(), a = poser(d, 'joueur', 'chien-du-guet', 0), c = poser(d, 'sorcier', 'chien-du-guet', 1);
  assert.equal(attaqueEnDiagonale(a, 'joueur', c, 'sorcier'), true);
  assert.equal(distanceEntreCreatures(a, 'joueur', c, 'sorcier'), 1);
  assert.equal(cibleDeLEffetAPortee(d, 'joueur', a.id, c, 'sorcier', 1), true, 'pas de restriction nouvelle sur les effets');
});
