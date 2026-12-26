import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgFinDeTour, rpgBlesserCreature, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaResoudreRecherche, rpgMobaPlacementCoherent, rpgMobaLancerMagie } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpCoteActif } from '../src/games/rpgPvp.js';
function partie(moba = false, pvp = true) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['eau', 'tenebres'], sorcierCouleurs: ['eau', 'tenebres'], modeMana: 'essai', lignes: !moba, pvp, rng: () => .99 });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id, emplacement = 0, options = {}) {
  d.tour = cote; d[cote].invocationNormaleJouee = false;
  if (d.moba) { d.moba.creaturesJouees[cote] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[cote] = []; }
  const retourIds = Array(retoursAuDeckInvocation(cardById(id), d, cote)).fill('chien-du-guet');
  d[cote].main.push(id, ...retourIds);
  const lane = emplacement < 2 ? 'left' : emplacement === 2 ? 'center' : 'right';
  const slot = emplacement < 2 ? emplacement : emplacement === 2 ? 0 : emplacement - 3;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, lane, slot, { retourIds, ...options })
    : rpgJouerCreature(d, cote, id, null, { emplacement, retourIds, ...options });
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function attente(d) { return d.renfortChoixEnAttente ?? d.mobaRechercheEnAttente; }
function choisir(d, cote, index) {
  if (d.moba) {
    const c = rpgCartesRenfortChoisi(d, cote).find(c => c.index === index && c.admissible);
    return rpgMobaResoudreRecherche(d, cote, c?.id ?? (index === null ? null : attente(d)?.placementRetour?.entite.carteId), index ?? undefined);
  }
  const id = attente(d)?.placementRetour?.entite.id;
  const r = rpgPvpAppliquer(d, cote, { type: 'choisir-renfort', index });
  return { ...r, entite: d[cote].creatures.find(e => e.id === id) };
}
for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  const mode = `${moba ? 'Conquête' : 'PvP'} ${cote}`;
  test(`${mode} : jeton de mort posé seul sur la première case libre, sans rien demander`, () => {
    const d = partie(moba), source = poser(d, cote, 'scarabee-du-natron'), allie = poser(d, cote, 'chien-du-guet', 1);
    rpgBlesserCreature(d, cote, source.id, 100);
    assert.ok(!attente(d));
    const jetons = d[cote].creatures.filter(e => e.jeton);
    assert.deepEqual(jetons.map(e => [e.carteId, e.emplacement]), [['shabti', 0]]);
    assert.equal(allie.emplacement, 1);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}

test('un groupe de jetons remplit les cases libres de gauche à droite, sans dépassement ni identifiants dupliqués', () => {
  const d = partie(), porteur = poser(d, 'joueur', 'chien-du-guet', 1);
  d.joueur.main.push('baton-des-citernes');
  assert.ok(rpgJouerArme(d, 'joueur', 'baton-des-citernes', porteur.id).ok);
  assert.ok(!attente(d));
  const jetons = d.joueur.creatures.filter(e => e.jeton);
  assert.deepEqual(jetons.map(e => e.emplacement), [0, 2, 3]);
  assert.equal(new Set(d.joueur.creatures.map(e => e.id)).size, 4);
  assert.equal(porteur.emplacement, 1);
});

test('PvP : un jeton créé pendant le tour adverse se pose seul et ne suspend pas ce tour', () => {
  const d = partie(), e = poser(d, 'sorcier', 'scarabee-du-natron', 2); d.tour = 'joueur';
  rpgBlesserCreature(d, 'sorcier', e.id, 100);
  assert.ok(!attente(d));
  assert.equal(rpgPvpCoteActif(d), 'joueur');
  assert.deepEqual(d.sorcier.creatures.map(c => [c.carteId, c.emplacement]), [['shabti', 0]]);
});

test('PvP : une partie suspendue sur l’ancien choix de case peut encore se terminer', () => {
  const d = partie(), e = poser(d, 'joueur', 'scarabee-du-natron');
  rpgBlesserCreature(d, 'joueur', e.id, 100);
  const [entite] = d.joueur.creatures.splice(0);
  delete entite.emplacement;
  d.renfortChoixEnAttente = { cote: 'joueur', renfort: true, sourceCarteId: 'scarabee-du-natron', placementRetour: { entite, type: 'jeton' } };
  const r = choisir(d, 'joueur', 0); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(r.entite.emplacement, 0); assert.ok(!attente(d));
});

test('solo : l’IA continue à placer automatiquement ses propres jetons', () => {
  const d = partie(false, false), e = poser(d, 'sorcier', 'scarabee-du-natron');
  rpgBlesserCreature(d, 'sorcier', e.id, 100);
  assert.ok(!attente(d)); assert.ok(d.sorcier.creatures.some(e => e.carteId === 'shabti'));
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : l’arme vivante crée son porteur et s’attache aussitôt`, () => {
  const d = partie(moba); d.joueur.main = ['lame-des-ergs'];
  const r = moba ? rpgMobaJouerArme(d, 'joueur', 'lame-des-ergs', null, { laneId: 'left', slot: 1 })
    : rpgJouerArme(d, 'joueur', 'lame-des-ergs', null);
  assert.ok(r.ok, JSON.stringify(r)); assert.ok(!attente(d));
  const [chien] = d.joueur.creatures;
  assert.equal(d.joueur.creatures.length, 1);
  assert.equal(chien.carteId, 'chien-de-sable');
  // En Conquête, la case touchée pour jouer l'arme reste celle du chien.
  assert.equal(chien.emplacement, moba ? 1 : 0);
  assert.equal(chien.arme?.carteId, 'lame-des-ergs');
  assert.equal(d.joueur.main.includes('lame-des-ergs'), false);
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
});

test('un retour d’exil attend toujours au lieu d’écraser un plateau plein', () => {
  const d = partie();
  for (let i = 0; i < 4; i++) poser(d, 'joueur', 'chien-du-guet', i);
  d.joueur.exil = ['chien-du-guet'];
  d.retoursExilFinTour = [{ cote: 'joueur', carteId: 'chien-du-guet' }];
  rpgFinDeTour(d);
  assert.ok(!attente(d)); assert.equal(d.joueur.creatures.length, 4);
  assert.deepEqual(d.joueur.exil, ['chien-du-guet']); assert.equal(d.retoursExilFinTour.length, 1);
});
