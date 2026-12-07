import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie, rpgActiverCapacite, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie, rpgMobaPasserSort, rpgMobaActiverEffetReponse, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode) {
  const d = (mode === 'conquete' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'], pvp: true, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, side, id) {
  d.tour = side; d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', 0) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function lancer(d, mode, side, id, cibleId, options = {}) {
  d.tour = side; d[side].main = [id];
  return mode === 'conquete' ? rpgMobaLancerMagie(d, side, id, cibleId, null, null, options)
    : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: id, cibleId })
      : rpgLancerMagie(d, side, id, cibleId);
}

test('les douze sorts de zone coûtent un or supplémentaire, sans augmenter les destructions ciblées', () => {
  const couts = { 'tempete-de-sable': 5, 'nuage-de-cendres': 5, 'vent-rouge': 4, 'brume-du-fjord': 3,
    'hurlement-du-blizzard': 5, verglas: 6, embuscade: 4, 'grand-hiver': 3,
    'tempete-de-foudre-et-de-givre': 6, 'neige-noire': 5, 'ressac-de-la-lune-noire': 7, 'la-derniere-pesee': 8,
    'chute-des-cieux': 2, 'effacement-des-faibles': 3, 'le-jugement-des-colosses': 5 };
  for (const [id, cout] of Object.entries(couts)) assert.equal(cardById(id).cost, cout, id);
});

for (const mode of ['duel', 'pvp', 'conquete']) for (const side of ['joueur', 'sorcier']) {
  for (const [sort, carte] of [['effacement-des-faibles', 'novice-des-cendres'], ['effacement-des-faibles', 'chien-du-guet'], ['effacement-des-faibles', 'garde-du-voile'],
    ['le-jugement-des-colosses', 'sentinelle-des-sables'], ['le-jugement-des-colosses', 'drake-des-marees'], ['chute-des-cieux', 'djinn-des-ailes-de-cendre']]) {
    test(`${mode} ${side} : ${sort} rembourse la moitié du coût imprimé de ${carte}`, () => {
      const d = partie(mode), owner = autre(side), cible = poser(d, owner, carte), avant = d[owner].or;
      assert.ok(lancer(d, mode, side, sort, cible.id).ok);
      assert.ok(!d[owner].creatures.includes(cible));
      assert.equal(d[owner].or, avant + Math.floor(cardById(carte).cost / 2));
      if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
    });
  }
  for (const condition of ['bouclier', 'jeton', 'protection']) test(`${mode} ${side} : pas de remboursement pour ${condition}`, () => {
    const d = partie(mode), owner = autre(side), cible = poser(d, owner, 'chien-du-guet'), avant = d[owner].or;
    if (condition === 'bouclier') cible.bouclier = 1;
    else if (condition === 'jeton') cible.jeton = true;
    else if (condition === 'protection') cible.protection = { contre: 'tenebres', toursRestants: Infinity };
    assert.ok(lancer(d, mode, side, 'effacement-des-faibles', cible.id).ok);
    assert.equal(d[owner].or, avant);
    assert.equal(d[owner].creatures.includes(cible), condition !== 'jeton');
  });
  test(`${mode} ${side} : Chute des cieux rembourse aussi une cible alliée`, () => {
    const d = partie(mode), cible = poser(d, side, 'chien-du-guet'); cible.envol = true;
    const avant = d[side].or;
    assert.ok(lancer(d, mode, side, 'chute-des-cieux', cible.id).ok);
    assert.ok(!d[side].creatures.includes(cible));
    assert.equal(d[side].or, avant - 2 + 1);
  });
  test(`${mode} ${side} : une destruction globale ne rembourse pas les victimes`, () => {
    const d = partie(mode), owner = autre(side), cible = poser(d, owner, 'chien-du-guet'), avant = d[owner].or;
    d.tour = side; d[side].main = ['la-derniere-pesee'];
    const r = mode === 'conquete' ? rpgMobaLancerMagie(d, side, 'la-derniere-pesee', null, 'left') : lancer(d, mode, side, 'la-derniere-pesee');
    assert.ok(r.ok, JSON.stringify(r));
    assert.ok(!d[owner].creatures.includes(cible)); assert.equal(d[owner].or, avant);
  });
}

for (const side of ['joueur', 'sorcier']) for (const contree of [false, true]) test(`Conquête ${side} : remboursement unique à la résolution, contrecarré=${contree}`, () => {
  let d = partie('conquete'), owner = autre(side), cible = poser(d, owner, 'ombre-des-hauts-fonds'), avant = d[owner].or;
  cible.infiltration = false;
  const r = lancer(d, 'conquete', side, 'effacement-des-faibles', cible.id, { ouvrirReponse: true });
  assert.ok(r.ok && r.sortEnAttente); assert.equal(d[owner].or, avant);
  d = JSON.parse(JSON.stringify(d));
  const resolution = contree ? rpgMobaActiverEffetReponse(d, owner, cible.id) : rpgMobaPasserSort(d, owner);
  assert.ok(resolution.ok, JSON.stringify(resolution));
  assert.equal(d[owner].or, avant + (contree ? 0 : Math.floor(cardById(cible.carteId).cost / 2)));
  const apres = d[owner].or;
  rpgMobaPasserSort(d, owner); assert.equal(d[owner].or, apres);
});

test('la destruction ciblée d’une capacité de créature ne rembourse pas', () => {
  const d = partie('duel'), cible = poser(d, 'sorcier', 'sentinelle-des-sables'), avant = d.sorcier.or;
  const source = poser(d, 'joueur', 'celui-qui-juge');
  Object.assign(source, { malInvocation: false, ready: true, tourPose: 0 });
  const r = rpgActiverCapacite(d, 'joueur', source.id, cible.id);
  assert.ok(r.ok, JSON.stringify(r)); assert.ok(!d.sorcier.creatures.includes(cible)); assert.equal(d.sorcier.or, avant);
});

test('les dégâts mortels ne remboursent pas, même infligés par une magie', () => {
  const d = partie('duel'), cible = poser(d, 'sorcier', 'chien-du-guet'), avant = d.sorcier.or;
  rpgBlesserCreature(d, 'sorcier', cible.id, 99, 'braise', null, 'magie', 'feux-de-kitsune', null, 'joueur');
  assert.ok(!d.sorcier.creatures.includes(cible)); assert.equal(d.sorcier.or, avant);
});
