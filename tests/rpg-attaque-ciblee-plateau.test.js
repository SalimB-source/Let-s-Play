import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { cibleAPortee, filtrePortee, casesAPortee, sorcierAPortee } from '../src/games/rpgPortees.js';

const adverse = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(cote, pvp, distance) {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], modeMana: 'essai', lignes: true, pvp, rng: () => .99 });
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: null });
  const poser = (camp, emplacement) => {
    d.tour = camp; d[camp].main.push('chien-du-guet'); d[camp].invocationNormaleJouee = false;
    const r = rpgJouerCreature(d, camp, 'chien-du-guet', null, { emplacement });
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0, atk: 2, pv: 20, pvMax: 20, def: 20, esquive: false });
    d.tour = cote;
    return r.entite;
  };
  const a = poser(cote, 4);
  Object.assign(a, { coupRapide: true, distance });
  const cibles = [0, 3, 4, 7].map(slot => poser(adverse(cote), slot));
  // Les mêlées entrent au front : reproduire ensuite leurs déplacements.
  a.emplacement = 4; a.caseChoisie = true;
  cibles.forEach((e, i) => Object.assign(e, { emplacement: [0, 3, 4, 7][i], caseChoisie: true }));
  rpgReglerHasard(d, () => .99);
  return { d, a, cibles };
}
for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) for (const distance of [false, true]) {
  const nom = `${cote} ${pvp ? 'PvP' : 'Duel'} ${distance ? 'À distance' : 'sans À distance'}`;
  test(`${nom} : Attaque ciblée atteint les quatre coins, y compris le fond derrière un écran`, () => {
    const { d, a, cibles } = partie(cote, pvp, distance);
    const ids = cibles.map(e => e.id);
    assert.deepEqual(rpgCiblesIndividuellesClassique(d, cote, a.id).cibles, ids);
    if (pvp) assert.deepEqual(rpgCiblesIndividuellesClassique(rpgPvpVue(d, cote), 'joueur', a.id).cibles, ids);
    assert.ok(cibleAPortee(a, cibles[3]));
    assert.deepEqual(filtrePortee(d, a, cibles, cibles, cote), cibles);
    assert.deepEqual(casesAPortee(d, a, cibles, cote).map(c => c.index), [0, 3, 4, 7]);
    assert.equal(sorcierAPortee(d, cote, a), false, 'la portée globale est réservée aux créatures');
    for (const cible of cibles) {
      const copie = structuredClone(d);
      rpgReglerHasard(copie, () => .99);
      const r = pvp ? rpgPvpAppliquer(copie, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: cible.id })
        : rpgDeclarerAttaqueIndividuelleClassique(copie, cote, a.id, cible.id);
      assert.ok(r.ok, JSON.stringify(r));
      const resolution = pvp ? rpgPvpAppliquer(copie, adverse(cote), { type: 'bloquer', blocages: {} })
        : rpgResoudreAttaqueIndividuelleClassique(copie, cote);
      assert.ok(resolution.ok, JSON.stringify(resolution));
      assert.equal(copie[adverse(cote)].creatures.find(e => e.id === cible.id).pv, cible.pv - a.atk);
      assert.equal(copie[cote].creatures.find(e => e.id === a.id).pv, a.pv - (distance ? cible.atk : 0),
        distance ? 'la mêlée survivante répond au tir, même hors de sa portée d’attaque' : 'pas de riposte ordinaire sans À distance');
    }
  });
  test(`${nom} : le déplacement de la cible n’annule plus la frappe, mais perdre Attaque ciblée l’annule`, () => {
    for (const perdEffet of [false, true]) {
      const { d, a, cibles } = partie(cote, pvp, distance);
      const cible = cibles[3];
      assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, cible.id).ok);
      Object.assign(cible, { campPose: cote, emplacement: 3, caseChoisie: true });
      if (perdEffet) a.coupRapide = false;
      const r = rpgResoudreAttaqueIndividuelleClassique(d, cote);
      assert.ok(r.ok, JSON.stringify(r));
      assert.equal(Boolean(r.annule), perdEffet);
      assert.equal(cible.pv, perdEffet ? 20 : 18);
    }
  });
  test(`${nom} : les alliés, cibles absentes et infiltrées invisibles restent interdits`, () => {
    const { d, a, cibles } = partie(cote, pvp, distance);
    cibles[3].infiltration = true;
    assert.ok(!rpgCiblesIndividuellesClassique(d, cote, a.id).cibles.includes(cibles[3].id));
    for (const id of [a.id, 'absente', cibles[3].id]) {
      const avant = JSON.stringify(d);
      assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, id).ok, false);
      assert.equal(JSON.stringify(d), avant);
    }
  });
}
