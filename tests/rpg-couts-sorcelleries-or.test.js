import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MAGIE_CARDS, cardById, magieById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgLancerMagie, rpgPeutPayer } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaLancerMagie, rpgMobaPasserSort, rpgMobaActiverEffetReponse, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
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

test('les 42 sorcelleries ont un coût imprimé entier, positif et commun au catalogue et au moteur', () => {
  assert.equal(RPG_MAGIE_CARDS.length, 42);
  for (const c of RPG_MAGIE_CARDS) {
    assert.ok(Number.isInteger(c.cost) && c.cost >= 1 && c.cost <= 8, c.id);
    assert.equal(cardById(c.id).cost, c.cost);
    assert.equal(magieById(c.id).cost, c.cost);
    assert.equal(rpgPeutPayer({ or: c.cost - 1, pv: 25 }, c), false, c.id);
    assert.equal(rpgPeutPayer({ or: c.cost, pv: 25 }, c), true, c.id);
  }
});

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
  for (const id of ['rapport-du-greffier', 'la-derniere-pesee']) test(`${mode} ${side} : ${id} paie exactement son coût en or`, () => {
    const cost = cardById(id).cost;
    const d = partie(mode, side, cost);
    d[side].main = [id]; d[side].deck = ['chien-du-guet', 'loup-des-neiges'];
    assert.equal(lancer(d, mode, side, id).ok, true);
    assert.equal(d[side].or, 0);
    assert.equal(d[autre(side)].or, cost);
    assert.equal(d[side].cimetiere.filter(c => c === id).length, 1);
    if (id === 'rapport-du-greffier') assert.equal(d[side].main.length, 2);
  });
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

for (const side of ['joueur', 'sorcier']) test(`Conquête ${side} : la réservation paie une seule fois, même après sérialisation`, () => {
  let d = partie('conquete', side, 3);
  d[side].main = ['rapport-du-greffier']; d[side].deck = ['chien-du-guet', 'loup-des-neiges'];
  const r = lancer(d, 'conquete', side, 'rapport-du-greffier', null, { ouvrirReponse: true });
  assert.ok(r.ok && r.sortEnAttente);
  assert.equal(d[side].or, 0);
  assert.equal(d[side].deck.length, 2, 'la pioche attend la résolution');
  d = JSON.parse(JSON.stringify(d));
  assert.ok(rpgMobaPasserSort(d, autre(side)).ok);
  assert.equal(d[side].or, 0, 'aucun second paiement');
  assert.equal(d[side].main.length, 2);
});

test('Conquête : un sort contrecarré récupère la moitié de son coût sans résoudre son effet', () => {
  const d = partie('conquete', 'sorcier');
  d.sorcier.main = ['ombre-des-hauts-fonds'];
  const contre = rpgMobaJouerCreature(d, 'sorcier', 'ombre-des-hauts-fonds', 'left', 0).entite;
  assert.ok(contre);
  Object.assign(contre, { malInvocation: false, ready: true, tourPose: 0, contrePrepare: true });
  d.tour = 'joueur'; d.joueur.or = 3;
  d.joueur.main = ['rapport-du-greffier']; d.joueur.deck = ['chien-du-guet', 'loup-des-neiges'];
  assert.ok(lancer(d, 'conquete', 'joueur', 'rapport-du-greffier', null, { ouvrirReponse: true }).sortEnAttente);
  assert.ok(rpgMobaActiverEffetReponse(d, 'sorcier', contre.id).ok);
  assert.equal(d.joueur.or, 1);
  assert.equal(d.joueur.deck.length, 2);
  assert.deepEqual(d.joueur.main, []);
  assert.ok(d.joueur.cimetiere.includes('rapport-du-greffier'));
});

test('le coût en or ne remplace pas le Prix en PV et la faveur du Kraken reste une exception explicite', () => {
  const d = partie('duel', 'joueur', 2);
  d.joueur.main = ['offrande-de-lin'];
  assert.ok(rpgLancerMagie(d, 'joueur', 'offrande-de-lin').ok);
  assert.equal(d.joueur.or, 0);
  assert.equal(d.joueur.pv, 24);
  d.joueur.main = ['offrande-de-lin']; d.magieGratuite = { cote: 'joueur' };
  assert.ok(rpgLancerMagie(d, 'joueur', 'offrande-de-lin').ok);
  assert.equal(d.joueur.or, 0);
  assert.equal(d.joueur.pv, 23, 'le Prix en PV reste dû même avec la faveur');
  assert.equal(d.magieGratuite, null);
});
