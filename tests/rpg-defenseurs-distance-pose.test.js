import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { caseChoisissable, casesLibresPour, ligneDePose, RPG_LIGNE_FOND } from '../src/games/rpgLignes.js';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const tireurs = RPG_DUEL_CARDS.filter(c => c.defenseur && c.distance);
function partie(cote) {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['neige'], lignes: true, modeMana: 'essai', pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d[cote], { or: 100, manaChoixEnAttente: false });
  return d;
}
for (const carte of tireurs) {
  test(`${carte.name} : seules les cases arrière sont proposées à la pose`, () => {
    assert.equal(ligneDePose(carte), RPG_LIGNE_FOND);
    assert.equal(ligneDePose(carte.id), RPG_LIGNE_FOND);
    for (let i = 0; i < 8; i++) assert.equal(caseChoisissable(carte, i), i >= 4);
    assert.deepEqual(casesLibresPour({ creatures: [] }, carte), [4, 5, 6, 7]);
  });
  for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) for (const emplacement of [null, 0, 6]) {
    test(`${pvp ? 'PvP' : 'Duel'} ${cote}, ${carte.name}, case ${emplacement} : arrive derrière`, () => {
      const d = partie(cote); d[cote].main = [carte.id];
      const r = pvp
        ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: carte.id, emplacement })
        : rpgJouerCreature(d, cote, carte.id, null, { emplacement });
      assert.ok(r.ok, JSON.stringify(r));
      const e = d[cote].creatures.find(e => e.carteId === carte.id);
      assert.ok(e); assert.equal(e.emplacement, emplacement === 6 ? 6 : 4);
      assert.equal(e.distance, true); assert.equal(e.defenseur, true);
      assert.equal(d[cote].or, 100 - carte.cost);
    });
  }
}
test('un Défenseur à distance ne se rabat pas devant lorsque le fond est plein', () => {
  const carte = tireurs[0], d = partie('joueur');
  d.joueur.creatures = [4, 5, 6, 7].map(emplacement => ({ id: `occupe-${emplacement}`, carteId: 'chien-du-guet', emplacement, campPose: 'joueur', pv: 2, def: 2 }));
  d.joueur.main = [carte.id];
  assert.deepEqual(casesLibresPour(d.joueur, carte), []);
  const avant = JSON.stringify(d);
  assert.equal(rpgJouerCreature(d, 'joueur', carte.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
});
