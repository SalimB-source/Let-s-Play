import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgSacrifierCreature, rpgActiverEffetReponse } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';

const ID = 'dune-marchante';
test('Dune : sacrifice et un dégât à chaque créature adverse, sans cible à choisir', () => {
  const carte = cardById(ID);
  assert.equal(carte.activation.cible, 'aucune');
  assert.equal(carte.activation.sacrificeSoi, true);
  assert.deepEqual([carte.cost, carte.atk, carte.def, carte.defenseur], [4, 2, 4, true]);
  for (const texte of [texteActivation(carte), texteActivationCourte(carte)]) {
    assert.match(texte, /Se sacrifie, puis inflige 1 dégât à toutes les créatures adverses/);
    assert.doesNotMatch(texte, /combat|ciblée/i);
  }
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) for (const scenario of ['normale', 'source-retirée', 'contrée']) test(`sacrifice Dune, ${moba ? 'Conquête' : 'duel'}, ${cote}, ${scenario} : vague adverse seulement`, () => {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], pvp: true, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { premierTour: false, numeroTour: 10, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const poser = (side, id, lane, slot) => {
    d.tour = side;
    Object.assign(d[side], { main: [id], or: 100, manaChoixEnAttente: false, invocationNormaleJouee: false });
    if (moba) d.moba.creaturesJouees[side] = false;
    const r = moba ? rpgMobaJouerCreature(d, side, id, lane, slot) : rpgJouerCreature(d, side, id);
    assert.ok(r.ok, JSON.stringify(r));
    if (d.effetCreatureEnAttente) assert.ok((moba ? rpgMobaPasserEffetCreature : rpgResoudreEffetCreatureEnAttente)(d, side === 'joueur' ? 'sorcier' : 'joueur').ok);
    r.entite.malInvocation = false;
    return r.entite;
  };
  const dune = poser(cote, ID, 'left', 0);
  const ami = poser(cote, 'chien-du-guet', 'right', 0);
  const proche = poser(adv, 'chien-du-guet', 'left', 0);
  const loin = poser(adv, 'chien-du-guet', 'right', 0);
  const repondante = scenario === 'contrée' ? poser(adv, 'sentinelle-du-brasier', 'center', 0) : null;
  const pvAvant = [proche.pv, loin.pv, ami.pv, d[adv].pv, d[cote].pv];
  d.tour = cote;
  const r = moba ? rpgMobaActiverCapacite(d, cote, dune.id, { cibleId: null }) : rpgActiverCapacite(d, cote, dune.id, null);
  assert.ok(r.ok, JSON.stringify(r));
  if (d.effetCreatureEnAttente) {
    assert.ok(d[cote].creatures.includes(dune), 'le sacrifice est une partie de la résolution, pas un coût');
    if (scenario === 'contrée') {
      assert.ok(rpgActiverEffetReponse(d, adv, repondante.id).ok);
      assert.ok(d[cote].creatures.includes(dune), 'aucun sacrifice si la capacité est contrée');
      assert.deepEqual([proche.pv, loin.pv, ami.pv, d[adv].pv, d[cote].pv], pvAvant);
      return;
    }
    if (scenario === 'source-retirée') assert.ok(rpgSacrifierCreature(d, cote, dune.id).ok);
    assert.ok((moba ? rpgMobaPasserEffetCreature : rpgResoudreEffetCreatureEnAttente)(d, adv).ok);
  }
  assert.ok(!d[cote].creatures.includes(dune));
  assert.equal(d[cote].cimetiere.filter(id => id === ID).length, 1);
  assert.deepEqual([proche.pv, loin.pv, ami.pv, d[adv].pv, d[cote].pv], [pvAvant[0] - 1, pvAvant[1] - 1, ...pvAvant.slice(2)]);
  assert.equal(rpgActiverCapacite(d, cote, dune.id, null).ok, false, 'pas de second sacrifice');
  if (moba) assert.ok(rpgMobaPlacementCoherent(d), 'la case sacrifiée est libérée');
});
