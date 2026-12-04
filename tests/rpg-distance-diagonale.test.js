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
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : À distance conserve ses diagonales avec Attaque ciblée`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 'sonneur-fele', 5);
    const gauche = poser(d, adversaire(cote), 'chien-du-guet', 0), droite = poser(d, adversaire(cote), 'chien-du-guet', 2);
    for (const ciblee of [false, true]) {
      a.coupRapide = ciblee;
      assert.deepEqual(new Set(choix(d, cote, a).cibles), new Set([gauche.id, droite.id]));
      if (pvp) assert.deepEqual(rpgCiblesIndividuellesClassique(rpgPvpVue(d, cote), 'joueur', a.id), choix(d, cote, a));
      for (const c of [gauche, droite]) {
        const copie = structuredClone(d);
        assert.ok(declare(copie, cote, a, c.id, pvp).ok);
      }
    }
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : tir aligné conservé et revalidé après déplacement`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 'sonneur-fele', 4), c = poser(d, adversaire(cote), 'chien-du-guet', 0);
    assert.deepEqual(choix(d, cote, a).cibles, [c.id]);
    assert.ok(declare(d, cote, a, c.id, pvp).ok);
    c.emplacement = 2; c.caseChoisie = true;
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

for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : l’Archère viking frappe en diagonale derrière une mêlée`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 'archere-viking-du-givre', 5);
    const adv = adversaire(cote);
    const ecran = poser(d, adv, 'viking-des-neiges', 2);
    const cible = poser(d, adv, 'sonneur-fele', 6);
    Object.assign(cible, { pv: 20, pvMax: 20, def: 20, atk: 0 });
    a.coupRapide = false;
    assert.ok(!choix(d, cote, a).cibles.includes(cible.id), 'une mêlée protège le fond contre un tir ordinaire');
    assert.ok(choix(d, cote, a).cibles.includes(ecran.id));
    a.coupRapide = true;
    assert.ok(choix(d, cote, a).cibles.includes(cible.id), 'Attaque ciblée traverse l’écran sans perdre la diagonale');
    if (pvp) assert.ok(rpgCiblesIndividuellesClassique(rpgPvpVue(d, cote), 'joueur', a.id).cibles.includes(cible.id));
    assert.ok(declare(d, cote, a, cible.id, pvp).ok);
    const pv = cible.pv, pvSource = a.pv;
    const r = resout(d, cote, pvp); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(Boolean(r.annule), false);
    assert.equal(cible.pv, pv - a.atk);
    assert.equal(a.pv, pvSource, 'la mêlée qui fait écran ne riposte pas');
    assert.equal(ecran.pv, ecran.pvMax);
  });
  test(`${cote} ${pvp ? 'PvP' : 'classique'} : Attaque ciblée sans À distance n’accorde pas les diagonales`, () => {
    const d = partie(cote, pvp), a = poser(d, cote, 'viking-des-neiges', 1);
    a.coupRapide = true;
    const c = poser(d, adversaire(cote), 'gerboise-des-ruines', 2);
    assert.ok(!choix(d, cote, a).cibles.includes(c.id));
    assert.equal(declare(d, cote, a, c.id, pvp).ok, false);
  });
}

for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  for (const changement of ['autre-diagonale', 'perte-distance', 'hors-arc', 'ecran-en-reponse']) {
    test(`${cote} ${pvp ? 'PvP' : 'classique'} : revalidation du tir ciblé (${changement})`, () => {
      const d = partie(cote, pvp), a = poser(d, cote, 'archere-viking-du-givre', 5);
      const adv = adversaire(cote), c = poser(d, adv, 'sonneur-fele', 6);
      Object.assign(c, { pv: 20, pvMax: 20, def: 20, atk: 0 });
      assert.ok(declare(d, cote, a, c.id, pvp).ok);
      if (changement === 'autre-diagonale') Object.assign(c, { emplacement: 4, caseChoisie: true });
      if (changement === 'perte-distance') Object.assign(a, { carteId: 'salem', distance: false, coupRapide: true });
      if (changement === 'hors-arc') Object.assign(c, { emplacement: 7, caseChoisie: true });
      if (changement === 'ecran-en-reponse') d[adv].creatures.push({ ...c, id: 'ecran-en-reponse', carteId: 'viking-des-neiges', emplacement: 2, distance: false });
      const doitAnnuler = ['perte-distance', 'hors-arc'].includes(changement);
      const r = resout(d, cote, pvp); assert.ok(r.ok, JSON.stringify(r));
      if (pvp) assert.equal(d.log.some(l => /l’attaque est annulée/.test(l)), doitAnnuler);
      else assert.equal(Boolean(r.annule), doitAnnuler);
      assert.equal(c.pv, doitAnnuler ? 20 : 20 - a.atk);
    });
  }
}
