import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaLancerMagie } from '../src/games/rpgMobaLocal.js';

function partie(mode, side = 'joueur', or = 50) {
  const d = (mode === 'conquete' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'neige'], sorcierCouleurs: ['sable', 'neige'], pvp: mode === 'pvp', rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of [d.joueur, d.sorcier]) Object.assign(camp, { or, manaChoixEnAttente: false, main: [], deck: [] });
  return d;
}
function lancer(d, mode, side, id, cibleId = null, options = {}) {
  return mode === 'conquete' ? rpgMobaLancerMagie(d, side, id, cibleId, id === 'la-derniere-pesee' ? 'left' : null, null, options)
    : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: id, cibleId })
      : rpgLancerMagie(d, side, id, cibleId);
}

test('le barème valorise les effets de plateau, les réanimations et les renforts permanents', () => {
  const cout = id => cardById(id).cost;
  assert.equal(cout('les-feuillets'), 1);
  assert.equal(cout('rapport-du-greffier'), 3);
  assert.equal(cout('la-derniere-pesee'), 8);
  assert.ok(cout('brume-du-fjord') < cout('hurlement-du-blizzard'));
  assert.ok(cout('hurlement-du-blizzard') < cout('verglas'));
  assert.ok(cout('effacement-des-faibles') < cout('le-jugement-des-colosses'));
  assert.ok(cout('retour-des-ensevelis') < cout('reanimation'));
  assert.ok(cout('veille-des-braises') < cout('ralliement-des-neiges'));
  assert.ok(cout('courant-de-retour') < cout('ressac-de-la-lune-noire'));
  assert.equal(cardById('offrande-de-lin').prixPv, 1);
  assert.equal(cardById('neige-noire').prixPv, 3);
  assert.equal(cardById('la-grande-pesee').prixPv, 1);
  assert.deepEqual(cardById('scalde-des-runes').activation.effet, { type: 'soin-creatures', amount: 2, etJoueur: 2 }, 'les capacités associées ne reçoivent pas le coût du sort');
});

for (const mode of ['duel', 'pvp', 'conquete']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : or insuffisant, aucun paiement ni mouvement de carte`, () => {
    for (const id of ['rapport-du-greffier', 'la-derniere-pesee']) {
      const d = partie(mode, side, cardById(id).cost - 1);
      d[side].main = [id]; d[side].deck = ['chien-du-guet', 'loup-des-neiges'];
      const avant = JSON.stringify(d);
      assert.equal(lancer(d, mode, side, id).ok, false);
      assert.equal(JSON.stringify(d), avant, id);
    }
  });
  test(`${mode} ${side} : une cible illégale ne consomme pas l’or du sort`, () => {
    const d = partie(mode, side, 10); d[side].main = ['feux-de-kitsune'];
    const avant = JSON.stringify(d);
    assert.equal(lancer(d, mode, side, 'feux-de-kitsune', 'cible-inexistante').ok, false);
    assert.equal(JSON.stringify(d), avant);
  });
}
