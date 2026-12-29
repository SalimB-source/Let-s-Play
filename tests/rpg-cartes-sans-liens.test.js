import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, cardById, magieById, lienDeCarte, lienSatisfait, effetLie, bonusArmeLie, carteLiee } from '../src/games/rpgCards.js';
import { RPG_ASSOCIATIONS_SORTS } from '../src/games/rpgAssociationsSorts.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';

const recharge = /recharge pendant trois tours de son camp/i;
const bonusConditionnel = /Avec .+? en jeu\s*:/u;

test('aucune carte jouable ni aucun sort archivé ne porte encore de Lien', () => {
  for (const c of [...RPG_DUEL_CARDS, ...Object.keys(RPG_ASSOCIATIONS_SORTS).map(magieById)]) {
    assert.equal(c.lien, undefined, c.id);
    assert.equal(c.activation?.lienSort, undefined, c.id);
    assert.equal(c.activation?.texteLienSort, undefined, c.id);
    assert.doesNotMatch(c.text ?? '', bonusConditionnel, c.id);
  }
});

test('aucun texte de carte ne répète la cadence de recharge, à aucun niveau ni en Conquête', () => {
  for (const c of RPG_DUEL_CARDS) {
    for (let niveauEvolution = 1; niveauEvolution <= (c.evolution?.niveaux?.length ?? 1); niveauEvolution++) {
      const f = rpgCarteEvolution(c, { niveauEvolution });
      for (const fiche of [f, rpgMobaCartePourApercu(f)]) {
        assert.doesNotMatch(fiche.text ?? '', recharge, c.id);
        assert.doesNotMatch(texteActivation(fiche) ?? '', recharge, c.id);
        assert.doesNotMatch(texteActivation(fiche) ?? '', bonusConditionnel, c.id);
      }
    }
  }
});

test('les anciennes métadonnées de Lien ne réactivent aucun renfort', () => {
  const ancienne = { kind: 'arme', bonus: { atk: 1, def: 1 }, effet: { type: 'degats', amount: 2 },
    lien: { ancre: 'oni-de-la-fournaise', effet: { amount: 5 }, bonus: { atk: 3, def: 3 }, remplace: { cost: 0 } } };
  assert.equal(lienDeCarte(ancienne), null);
  assert.equal(lienSatisfait(ancienne, [cardById('oni-de-la-fournaise')]), false);
  assert.deepEqual(effetLie(ancienne, true), ancienne.effet);
  assert.deepEqual(bonusArmeLie(ancienne, true), ancienne.bonus);
  assert.equal(carteLiee(ancienne, true), ancienne);
});
