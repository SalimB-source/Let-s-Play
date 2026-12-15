import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { caseChoisissable, casesLibresPour, ligneDePose, RPG_LIGNE_FOND } from '../src/games/rpgLignes.js';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const tireurs = [
  'archere-des-remparts-d-ocre', 'vigie-des-glaces',
  'harponneur-des-digues', 'lestrygon-lanceur-de-rocs',
].map(id => RPG_DUEL_CARDS.find(c => c.id === id)).filter(Boolean);
function partie(cote, carte) {
  const couleurs = [carte.element];
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: couleurs, sorcierCouleurs: couleurs,
    lignes: true, modeMana: 'essai', pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false,
    manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d[cote], { or: 100, manaChoixEnAttente: false });
  return d;
}

test('les quatre anciennes créatures Défenseur gardent leur pose au fond grâce à À distance', () => {
  assert.equal(tireurs.length, 4);
  for (const carte of tireurs) {
    assert.equal(carte.distance, true, carte.id);
    assert.equal(Boolean(carte.defenseur), false, carte.id);
    assert.equal(ligneDePose(carte), RPG_LIGNE_FOND, carte.id);
    assert.equal(ligneDePose(carte.id), RPG_LIGNE_FOND, carte.id);
    for (let i = 0; i < 8; i++) assert.equal(caseChoisissable(carte, i), i >= 4, `${carte.id}, case ${i}`);
    assert.deepEqual(casesLibresPour({ creatures: [] }, carte), [4, 5, 6, 7]);
  }
});

for (const carte of tireurs) for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) for (const emplacement of [null, 0, 6]) {
  test(`${pvp ? 'PvP' : 'Duel'} ${cote}, ${carte.name}, case ${emplacement} : arrive derrière`, () => {
    const d = partie(cote, carte); d[cote].main = [carte.id];
    const r = pvp
      ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: carte.id, emplacement })
      : rpgJouerCreature(d, cote, carte.id, null, { emplacement });
    assert.ok(r.ok, JSON.stringify(r));
    const e = d[cote].creatures.find(e => e.carteId === carte.id);
    assert.ok(e); assert.equal(e.emplacement, emplacement === 6 ? 6 : 4);
    assert.equal(e.distance, true); assert.equal(Boolean(e.defenseur), false);
    assert.equal(d[cote].or, 100 - carte.cost);
  });
}

test('un tireur ne se rabat pas devant lorsque le fond est plein', () => {
  const carte = tireurs[0], d = partie('joueur', carte);
  d.joueur.creatures = [4, 5, 6, 7].map(emplacement => ({ id: `occupe-${emplacement}`, carteId: 'chien-du-guet', emplacement, campPose: 'joueur', pv: 2, def: 2 }));
  d.joueur.main = [carte.id];
  assert.deepEqual(casesLibresPour(d.joueur, carte), []);
  const avant = JSON.stringify(d);
  assert.equal(rpgJouerCreature(d, 'joueur', carte.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
});
