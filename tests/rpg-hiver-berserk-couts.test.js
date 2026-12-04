import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte, effetsDetailles } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie, rpgResoudreEchangeIndividuelClassique } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
function partie(mode, cote, or) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), pvp: true, lignes: mode !== 'Conquête', modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, tour: cote, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { main: [], deck: [], or, manaChoixEnAttente: false });
  return d;
}
function jouer(d, mode, cote, carteId) {
  if (mode === 'PvP') return rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId, emplacement: 1 });
  if (carteId === 'grand-hiver') return mode === 'Conquête' ? rpgMobaLancerMagie(d, cote, carteId, null, 'left') : rpgLancerMagie(d, cote, carteId);
  return mode === 'Conquête' ? rpgMobaJouerCreature(d, cote, carteId, 'left', 1) : rpgJouerCreature(d, cote, carteId, null, { emplacement: 1 });
}
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) for (const [carteId, cout] of [['grand-hiver', 2], ['berserk-du-crepuscule', 5]]) {
  test(`${mode} ${cote} : ${carteId} se paie exactement ${cout} or`, () => {
    const d = partie(mode, cote, cout); d[cote].main = [carteId];
    const r = jouer(d, mode, cote, carteId); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(d[cote].or, 0);
    if (carteId === 'berserk-du-crepuscule') {
      const e = d[cote].creatures.find(c => c.carteId === carteId); assert.ok(e);
      assert.equal(e.fauchage, false); assert.equal(e.atk, 3); assert.equal(e.def, 5);
      assert.equal(cardById(e.carteId).furie, 2); assert.equal(e.tribut, 2); assert.equal(e.overkill, true);
    }
  });
  test(`${mode} ${cote} : ${carteId} refusé avec ${cout - 1} or`, () => {
    const d = partie(mode, cote, cout - 1); d[cote].main = [carteId];
    assert.equal(jouer(d, mode, cote, carteId).ok, false);
    assert.equal(d[cote].or, cout - 1); assert.deepEqual(d[cote].main, [carteId]);
  });
}

test('catalogue : Grand Hiver coût 2, Berserk coût 5 sans Fauchage', () => {
  const hiver = cardById('grand-hiver'), berserk = cardById('berserk-du-crepuscule');
  assert.equal(hiver.cost, 2); assert.deepEqual(hiver.effet, { type: 'degats', amount: 1, cible: 'toutes-autres' });
  assert.equal(berserk.cost, 5); assert.equal(berserk.fauchage, undefined);
  assert.equal(pastillesPourCarte(berserk).some(p => p.cle === 'fauchage'), false);
  assert.doesNotMatch(effetsDetailles(berserk).texte, /fauchage/i);
});

for (const cote of ['joueur', 'sorcier']) test(`le Berserk ne blesse plus les voisins de sa cible (${cote})`, () => {
  const d = partie('Duel', cote, 50), adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const creature = (id, emplacement, carteId = 'chien-du-guet') => ({ id, carteId, name: id, emplacement, atk: 0, pv: 20, pvMax: 20, def: 20, ready: true, malInvocation: false, armes: [] });
  const a = creature('berserk', 1, 'berserk-du-crepuscule'); a.atk = 3;
  const cible = creature('cible', 1), gauche = creature('gauche', 0), droite = creature('droite', 2), diagonale = creature('diagonale', 6);
  d[cote].creatures = [a]; d[adv].creatures = [cible, gauche, droite, diagonale];
  d.phase = 'blocage'; d.fenetreReponse = true;
  d.combatDeclare = { cote, attaquants: [a.id], cibleIndividuelle: { cibleId: cible.id, ciblee: false } };
  assert.ok(rpgResoudreEchangeIndividuelClassique(d, cote, a.id, cible.id, false).ok);
  assert.equal(cible.pv, 17);
  for (const e of [gauche, droite, diagonale]) assert.equal(e.pv, 20);
  assert.equal(d.combatAnimations.some(a => a.type === 'fauchage'), false);
});
