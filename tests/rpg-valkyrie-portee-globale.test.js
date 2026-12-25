import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgResoudreArriveeCiblee, rpgResoudreEffetCreatureEnAttente, rpgCibleArriveeAPortee } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaResoudreArrivee, rpgMobaPasserEffetCreature, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirArriveeIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const ID = 'valkyrie-des-neuf-nuits';
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: Array(30).fill('viking-des-neiges'), sorcierDeck: Array(30).fill('viking-des-neiges'),
    joueurCouleurs: ['neige', 'tenebres'], sorcierCouleurs: ['neige', 'tenebres'], pvp: true, modeMana: 'essai', lignes: mode !== 'Conquête', rng: () => .99,
  });
  Object.assign(d, { numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const s of ['joueur', 'sorcier']) Object.assign(d[s], { main: [], or: 100, manaChoixEnAttente: false });
  return d;
}
function poser(d, mode, s, id, emplacement) {
  d.tour = s; d[s].or = 100; d[s].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, s, id, emplacement < 2 ? 'left' : 'right', 0)
    : mode === 'PvP' ? rpgPvpAppliquer(d, s, { type: 'jouer-carte', carteId: id, emplacement, cibleDifferee: true })
      : rpgJouerCreature(d, s, id, null, { emplacement, cibleDifferee: true });
  assert.ok(r.ok, JSON.stringify(r));
  return d[s].creatures.at(-1);
}
function cibler(d, mode, s, id) {
  return d.moba ? rpgMobaResoudreArrivee(d, s, id)
    : mode === 'PvP' ? rpgPvpAppliquer(d, s, { type: 'resoudre-arrivee', cibleId: id })
      : rpgResoudreArriveeCiblee(d, s, id);
}
function resoudre(d, mode, s) {
  if (!d.effetCreatureEnAttente) return;
  const r = d.moba ? rpgMobaPasserEffetCreature(d, autre(s))
    : mode === 'PvP' ? rpgPvpAppliquer(d, autre(s), { type: 'passer-effet' })
      : rpgResoudreEffetCreatureEnAttente(d, autre(s));
  assert.ok(r.ok, JSON.stringify(r));
}
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const s of ['joueur', 'sorcier']) {
  test(`Valkyrie des neuf nuits, ${mode} ${s} : exile à l'autre bout du plateau, coût 3 maximum, jamais un allié`, () => {
    const d = partie(mode), adv = autre(s);
    const cible = poser(d, mode, adv, 'viking-des-neiges', 3);
    const chere = poser(d, mode, adv, 'jarl-au-marteau-de-guerre', 0);
    const alliee = poser(d, mode, s, 'viking-des-neiges', d.moba ? 3 : 1);
    poser(d, mode, s, ID, 0);
    assert.equal(d.arriveeEnAttente?.carteId, ID);
    assert.ok(rpgCibleArriveeAPortee(d, s, cible));
    assert.equal(cibler(d, mode, s, alliee.id).ok, false, 'aucun allié');
    assert.equal(cibler(d, mode, s, chere.id).ok, false, 'coût supérieur à 3');
    if (d.moba) assert.equal(rpgMobaChoisirArriveeIA(d, s), cible.id);
    assert.ok(cibler(d, mode, s, cible.id).ok);
    resoudre(d, mode, s);
    assert.ok(d[adv].exil.includes('viking-des-neiges'));
    assert.ok(!d[adv].creatures.some((e) => e.id === cible.id));
    assert.ok(d[adv].creatures.some((e) => e.id === chere.id) && d[s].creatures.some((e) => e.id === alliee.id));
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}
test('le texte de la Valkyrie annonce le seuil, le camp et la portée', () => {
  assert.match(cardById(ID).text, /créature adverse de coût 3 ou moins, sans limite de distance/);
});
