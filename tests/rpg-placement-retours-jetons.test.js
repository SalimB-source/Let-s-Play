import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgLancerMagie, rpgFinDeTour, rpgBlesserCreature, rpgResoudreArriveeCiblee, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi, rpgConsommerArriveesCreature, rpgSyncCompteurEntites } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaResoudreRecherche, rpgMobaResoudreArrivee, rpgMobaPlacementCoherent, rpgMobaLancerMagie } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpVue, rpgPvpCoteActif } from '../src/games/rpgPvp.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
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
  test(`${mode} : réanimation en deux choix, arrivée seulement après la case`, () => {
    const d = partie(moba);
    d[cote].cimetiere = ['ombre-des-hauts-fonds'];
    poser(d, cote, 'passeur-au-masque-de-chacal');
    const candidat = rpgCartesRenfortChoisi(d, cote).find(c => c.id === 'ombre-des-hauts-fonds');
    assert.ok(candidat);
    const deck = d[cote].deck.length, or = d[cote].or;
    assert.ok(choisir(d, cote, candidat.index).ok);
    assert.ok(attente(d).placementRetour);
    assert.equal(d[cote].creatures.filter(e => e.carteId === 'ombre-des-hauts-fonds').length, 0);
    assert.equal(d[cote].deck.length, deck);
    const avant = JSON.stringify(d);
    assert.equal(choisir(d, autre(cote), 1).ok, false);
    assert.equal(JSON.stringify(d), avant);
    const copie = JSON.parse(JSON.stringify(d)); rpgSyncCompteurEntites(copie);
    const places = rpgCartesRenfortChoisi(copie, cote);
    const index = places.at(-1).index;
    const r = choisir(copie, cote, index); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(r.entite.emplacement, index);
    assert.equal(copie[cote].deck.length, deck - 1);
    assert.equal(copie[cote].or, or);
    assert.equal(choisir(copie, cote, index).ok, false);
    if (moba) assert.ok(rpgMobaPlacementCoherent(copie));
  });
  test(`${mode} : jeton de mort, refus des cases occupées et de la mauvaise ligne`, () => {
    const d = partie(moba), source = poser(d, cote, 'scarabee-du-natron'), allie = poser(d, cote, 'chien-du-guet', 1);
    rpgBlesserCreature(d, cote, source.id, 100);
    assert.ok(attente(d)?.placementRetour);
    assert.equal(d[cote].creatures.filter(e => e.jeton).length, 0);
    const possibles = rpgCartesRenfortChoisi(d, cote).map(c => c.index);
    assert.ok(!possibles.includes(allie.emplacement));
    if (!moba) assert.ok(possibles.every(i => i < 4));
    const avant = JSON.stringify(d);
    assert.equal(choisir(d, cote, allie.emplacement).ok, false);
    assert.equal(JSON.stringify(d), avant);
    const r = choisir(d, cote, possibles.at(-1)); assert.ok(r.ok, JSON.stringify(r));
    assert.ok(r.entite.jeton); assert.equal(r.entite.carteId, 'shabti');
    assert.equal(r.entite.emplacement, possibles.at(-1));
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} : retour d’exil suspend le changement de tour jusqu’au choix`, () => {
    const d = partie(moba), cible = poser(d, cote, 'chien-du-guet');
    poser(d, cote, 'guetteuse-des-marees', 1, { cibleDifferee: true });
    const r = moba ? rpgMobaResoudreArrivee(d, cote, cible.id) : rpgResoudreArriveeCiblee(d, cote, cible.id);
    assert.ok(r.ok, JSON.stringify(r));
    rpgConsommerArriveesCreature(d);
    rpgFinDeTour(d);
    assert.ok(attente(d)?.placementRetour);
    assert.equal(d.tour, cote);
    assert.equal(d[cote].creatures.some(e => e.id === cible.id), false);
    assert.equal(rpgConsommerArriveesCreature(d).length, 0);
    const copie = JSON.parse(JSON.stringify(d));
    const index = rpgCartesRenfortChoisi(copie, cote).at(-1).index;
    const retour = choisir(copie, cote, index); assert.ok(retour.ok, JSON.stringify(retour));
    assert.notEqual(retour.entite.id, cible.id); assert.equal(retour.entite.emplacement, index);
    assert.equal(copie.tour, autre(cote));
    assert.equal(copie.transitionRetours, null);
    const events = rpgConsommerArriveesCreature(copie).filter(e => e.origine === 'retour-exil');
    assert.equal(events.length, 1); assert.equal(events[0].exilEntityId, cible.id);
    if (moba) assert.ok(rpgMobaPlacementCoherent(copie));
  });
  test(`${mode} : Tenacité attend la case, revient à 1 PV et ne rejoue pas le début du tour`, () => {
    const d = partie(moba), e = poser(d, cote, 'chien-du-guet'); e.tenaciteDisponible = true;
    rpgBlesserCreature(d, cote, e.id, 100);
    if (moba) mobaRetirer(d.moba, cote, e.id);
    rpgFinDeTour(d); rpgFinDeTour(d);
    assert.ok(attente(d)?.placementRetour);
    assert.equal(d[cote].creatures.length, 0);
    const deck = d[cote].deck.length, or = d[cote].or;
    const r = choisir(d, cote, rpgCartesRenfortChoisi(d, cote).at(-1).index);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(r.entite.pv, 1);
    assert.equal(r.entite.tenaciteDisponible, false);
    assert.equal(d[cote].deck.length, deck); // le choix ne rejoue pas la pioche de début de tour
    assert.equal(d[cote].or, or);
    assert.equal(d.transitionRetours, null);
    assert.equal(d.combatAnimations.filter(a => a.type === 'retour-tenacite').length, 1);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}

test('un groupe de jetons se place un par un, sans dépassement ni identifiants dupliqués', () => {
  const d = partie(), porteur = poser(d, 'joueur', 'chien-du-guet');
  d.joueur.main.push('baton-des-citernes');
  assert.ok(rpgJouerArme(d, 'joueur', 'baton-des-citernes', porteur.id).ok);
  assert.equal(d.joueur.creatures.length, 1);
  const indices = [], ids = [];
  let copie = JSON.parse(JSON.stringify(d));
  while (attente(copie)?.placementRetour) {
    rpgSyncCompteurEntites(copie);
    const index = rpgCartesRenfortChoisi(copie, 'joueur').at(-1).index;
    const r = choisir(copie, 'joueur', index); assert.ok(r.ok, JSON.stringify(r));
    indices.push(index); ids.push(r.entite.id);
    copie = JSON.parse(JSON.stringify(copie));
    assert.ok(ids.length <= 3);
  }
  assert.deepEqual(indices, [3, 2, 1]);
  assert.equal(new Set(ids).size, 3); assert.equal(copie.joueur.creatures.length, 4);
  assert.ok(copie.joueur.creatures.some(e => e.id === porteur.id && e.emplacement === 0));
});

test('une réanimation À distance ne propose que le fond et les intentions hors ligne sont rejetées', () => {
  const d = partie(); d.joueur.cimetiere = ['djinn-de-la-flamme-mourante']; d.joueur.main = ['reanimation'];
  assert.ok(rpgLancerMagie(d, 'joueur', 'reanimation').ok);
  assert.ok(choisir(d, 'joueur', 0).ok);
  assert.ok(rpgCartesRenfortChoisi(d, 'joueur').every(c => c.index >= 4));
  const avant = JSON.stringify(d); assert.equal(choisir(d, 'joueur', 2).ok, false); assert.equal(JSON.stringify(d), avant);
  assert.ok(choisir(d, 'joueur', 7).ok);
  assert.equal(d.joueur.creatures[0].emplacement, 7);
});

test('PvP : seul le propriétaire pose le jeton, y compris pendant le tour adverse et dans la vue inversée', () => {
  const d = partie(), e = poser(d, 'sorcier', 'scarabee-du-natron'); d.tour = 'joueur';
  rpgBlesserCreature(d, 'sorcier', e.id, 100);
  assert.equal(rpgPvpCoteActif(d), 'sorcier');
  const vue = rpgPvpVue(d, 'sorcier');
  assert.equal(attente(vue).cote, 'joueur');
  assert.ok(rpgCartesRenfortChoisi(vue, 'joueur').length);
  assert.deepEqual(rpgCartesRenfortChoisi(vue, 'sorcier'), []);
  assert.ok(choisir(d, 'sorcier', 3).ok);
  assert.equal(d.sorcier.creatures[0].emplacement, 3);
});

test('solo : l’IA continue à placer automatiquement ses propres jetons', () => {
  const d = partie(false, false), e = poser(d, 'sorcier', 'scarabee-du-natron');
  rpgBlesserCreature(d, 'sorcier', e.id, 100);
  assert.ok(!attente(d)); assert.ok(d.sorcier.creatures.some(e => e.carteId === 'shabti'));
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : l’arme vivante attend son porteur puis s’attache sans nouveau paiement`, () => {
  const d = partie(moba); d.joueur.main = ['lame-des-ergs'];
  const r = moba ? rpgMobaJouerArme(d, 'joueur', 'lame-des-ergs', null, { laneId: 'left', slot: 0 })
    : rpgJouerArme(d, 'joueur', 'lame-des-ergs', null);
  assert.ok(r.ok, JSON.stringify(r)); assert.ok(attente(d)?.placementRetour);
  const or = d.joueur.or;
  const placement = choisir(d, 'joueur', rpgCartesRenfortChoisi(d, 'joueur').at(-1).index);
  assert.ok(placement.ok, JSON.stringify(placement));
  assert.equal(placement.entite.carteId, 'chien-de-sable');
  assert.equal(placement.entite.arme?.carteId, 'lame-des-ergs');
  assert.equal(d.joueur.or, or); assert.equal(d.joueur.main.includes('lame-des-ergs'), false);
  if (moba) assert.ok(rpgMobaPlacementCoherent(d));
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) test(`${moba ? 'Conquête' : 'PvP'} ${cote} : la cible d’arrivée n’est choisie qu’après le placement du retour`, () => {
  const d = partie(moba), adv = autre(cote), cible = poser(d, adv, 'chien-du-guet', moba ? 0 : 3);
  d.tour = cote;
  d[cote].exil = ['vipere-de-verre'];
  d.retoursExilFinTour = [{ cote, carteId: 'vipere-de-verre', ...(moba ? { mobaLane: 'left', mobaSlot: 0 } : {}) }];
  const atk = cible.atk;
  rpgFinDeTour(d);
  assert.ok(attente(d)?.placementRetour); assert.equal(d.arriveeEnAttente, null);
  assert.equal(cible.atk, atk);
  const r = choisir(d, cote, moba ? 0 : 3); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(d.arriveeEnAttente?.entiteId, r.entite.id);
  assert.equal(d.transitionRetours?.etape, 'exil'); assert.equal(cible.atk, atk);
  const arrivee = moba ? rpgMobaResoudreArrivee(d, cote, cible.id) : rpgResoudreArriveeCiblee(d, cote, cible.id);
  assert.ok(arrivee.ok, JSON.stringify(arrivee));
  assert.equal(d[adv].creatures.find(e => e.id === cible.id).atk, Math.max(0, atk - 2));
  assert.equal(d.transitionRetours, null); assert.equal(d.tour, adv);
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

test('plusieurs retours d’exil ont chacun leur placement et conservent leur ordre après sauvegarde', () => {
  let d = partie();
  d.joueur.exil = ['chien-du-guet', 'viking-des-neiges'];
  d.retoursExilFinTour = [{ cote: 'joueur', carteId: 'chien-du-guet' }, { cote: 'joueur', carteId: 'viking-des-neiges' }];
  rpgFinDeTour(d);
  assert.equal(attente(d).placementRetour.entite.carteId, 'chien-du-guet');
  assert.ok(choisir(d, 'joueur', 3).ok);
  assert.equal(attente(d).placementRetour.entite.carteId, 'viking-des-neiges');
  assert.equal(d.tour, 'joueur'); assert.equal(d.joueur.creatures.length, 1);
  d = JSON.parse(JSON.stringify(d));
  assert.ok(choisir(d, 'joueur', 1).ok);
  assert.deepEqual(d.joueur.creatures.map(e => [e.carteId, e.emplacement]), [['chien-du-guet', 3], ['viking-des-neiges', 1]]);
  assert.equal(d.tour, 'sorcier'); assert.equal(d.transitionRetours, null);
});
