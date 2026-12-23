import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgBonusReconstructionOr, rpgProchainRevenuOr, rpgRevenuBaseOr } from '../src/games/rpgRevenuOr.js';
import { rpgNouveauDuel, rpgFinDeTour, rpgJouerCreature, rpgEnvoyerCreatureCimetiere, rpgBlesserCreature, rpgMulligan, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote = 'joueur') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['braise', 'sable'], sorcierCouleurs: ['braise', 'sable'],
    modeMana: 'essai', pvp: mode === 'PvP', rng: () => .99,
  });
  Object.assign(d, { tour: cote, numeroTour: 10, premierTour: false, phase: 'principale',
    manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 50, main: [], manaChoixEnAttente: false });
  rpgReglerHasard(d, () => .99);
  return d;
}
function poser(d, mode, cote, id, slot = 0) {
  d[cote].main.push(id);
  const r = mode === 'Conquête' ? rpgMobaJouerCreature(d, cote, id, 'left', slot)
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: id }) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r));
  return d[cote].creatures.find(e => e.carteId === id);
}
function fin(d, mode) {
  if (mode === 'PvP') assert.ok(rpgPvpAppliquer(d, d.tour, { type: 'fin-de-tour' }).ok);
  else rpgFinDeTour(d);
}
const baseSuivante = (d, cote) => rpgRevenuBaseOr(d[cote].toursRevenuOr + 1);
/** `supplement` : secours et sources, en plus du palier de base du tour. */
function cycle(d, mode, cote, supplement) {
  const base = baseSuivante(d, cote), attendu = base + supplement;
  const prevision = rpgProchainRevenuOr(d, cote), or = d[cote].or;
  assert.equal(prevision, attendu);
  fin(d, mode);
  assert.equal(d[cote].or, or, 'aucun paiement au début du tour adverse');
  fin(d, mode);
  assert.equal(d.tour, cote);
  assert.equal(d[cote].or, or + attendu, 'la réserve conservée reçoit exactement la prévision');
  const events = d.animationsOr.filter(e => e.cause === 'tour' && e.cote === cote);
  assert.equal(events.at(-1).montant, base + rpgBonusReconstructionOr(d, cote), 'versement de base et secours au coffre, hors revenus des cartes');
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : plateau vide, occupé, puis sacrifice sans secours immédiat`, () => {
    const d = partie(mode, cote);
    cycle(d, mode, cote, 1);
    const c = poser(d, mode, cote, 'chien-du-guet');
    cycle(d, mode, cote, 0);
    const or = d[cote].or, adv = d[autre(cote)].or;
    const res = mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'envoyer-cimetiere', entiteId: c.id })
      : rpgEnvoyerCreatureCimetiere(d, cote, c.id);
    assert.ok(res.ok, JSON.stringify(res));
    assert.equal(d[cote].or, or + 1, 'seul le sacrifice est payé, pas la reconstruction');
    assert.equal(d[autre(cote)].or, adv, 'aucune prime pour un sacrifice');
    const recharge = JSON.parse(JSON.stringify(d));
    cycle(recharge, mode, cote, 1);
    cycle(recharge, mode, cote, 1);
  });

  test(`${mode} ${cote} : une Structure ne bloque pas le secours, un Défenseur oui`, () => {
    const d = partie(mode, cote);
    poser(d, mode, cote, 'echoppe-des-dinars');
    cycle(d, mode, cote, 2); // 1 reconstruction + 1 Structure
    poser(d, mode, cote, 'gardien-de-la-porte-ardente', 1);
    cycle(d, mode, cote, 1); // le Défenseur reste une créature combattante
    const vue = rpgPvpVue(d, 'sorcier');
    assert.equal(rpgProchainRevenuOr(vue, cote === 'joueur' ? 'sorcier' : 'joueur'), baseSuivante(d, cote) + 1);
  });

  test(`${mode} ${cote} : perdre sa dernière créature attend le prochain tour propre`, () => {
    const d = partie(mode, cote), c = poser(d, mode, cote, 'chien-du-guet');
    const or = d[cote].or, adv = d[autre(cote)].or;
    rpgBlesserCreature(d, cote, c.id, 999, null, null, 'sort', null, null, autre(cote));
    assert.equal(d[cote].or, or, 'aucun secours instantané à la mort');
    assert.equal(d[autre(cote)].or, adv);
    cycle(d, mode, cote, 1);
  });

  test(`${mode} ${cote} : secours figé avant les morts et retours de début de tour`, () => {
    const d = partie(mode, cote), c = poser(d, mode, cote, 'chien-du-guet');
    Object.assign(c, { pv: 1, brulure: true, brulureSourceCote: autre(cote) });
    d.tour = autre(cote);
    let or = d[cote].or, base = baseSuivante(d, cote);
    assert.equal(rpgProchainRevenuOr(d, cote), baseSuivante(d, cote));
    fin(d, mode);
    assert.equal(d[cote].or, or + base, 'mort par brûlure après le revenu : pas de secours rétroactif');
    assert.equal(d[cote].creatures.length, 0);
    assert.equal(rpgProchainRevenuOr(d, cote), baseSuivante(d, cote) + 1);
    // Un retour programmé n'est pas encore une présence sur le plateau.
    d[cote].retoursProgrammes.push({ carteId: 'chien-du-guet', toursRestants: 1,
      tenacite: true, ...(d.moba ? { mobaLane: 'left' } : {}) });
    d.tour = autre(cote);
    or = d[cote].or; base = baseSuivante(d, cote);
    fin(d, mode);
    assert.equal(d[cote].or, or + base + 1, 'retour après le revenu : le secours reste acquis');
    assert.equal(d[cote].creatures.length, 1);
    assert.equal(rpgProchainRevenuOr(d, cote), baseSuivante(d, cote));
  });

  for (const cout of [1, 4, 5, 6, 7, 8]) test(`${mode} ${cote} : aucune prime d’effet pour coût ${cout}`, () => {
    const d = partie(mode, cote), c = poser(d, mode, cote, 'chien-du-guet');
    const carte = RPG_DUEL_CARDS.find(e => ['creature', 'hero'].includes(e.kind) && e.cost === cout
      && !e.ascension && !e.destruction && !e.honneur && !e.tenacite && e.id !== 'polypheme-le-cyclope');
    assert.ok(carte, `fiche de coût ${cout}`);
    c.carteId = carte.id;
    const or = d[cote].or, adv = d[autre(cote)].or;
    rpgBlesserCreature(d, cote, c.id, 999, null, null, 'sort', null, null, autre(cote));
    assert.equal(d[autre(cote)].or, adv);
    assert.equal(d[cote].or, or);
    rpgBlesserCreature(d, cote, c.id, 999, null, null, 'sort', null, null, autre(cote));
    assert.equal(d[autre(cote)].or, adv, 'aucune prime même sur un mort');
  });
}

for (const mode of ['Duel', 'Conquête']) test(`${mode} : premier tour et mulligans sans double versement`, () => {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: Array(20).fill('chien-du-guet'), sorcierDeck: Array(20).fill('chien-du-guet'), pvp: true,
  });
  assert.equal(d.joueur.or, 2);
  assert.equal(d.sorcier.or, 0, 'attend son premier tour');
  assert.equal(d.animationsOr.length, 1);
  assert.equal(d.animationsOr[0].montant, 2);
  for (const cote of ['joueur', 'sorcier']) rpgMulligan(d, cote, []);
  assert.equal(d.joueur.or, 2, 'le mulligan ne rejoue pas le premier revenu');
  assert.equal(d.sorcier.or, 0);
  rpgFinDeTour(d);
  assert.equal(d.sorcier.or, 2);
});

test('lecture seule : Sites, Structures, morts et retours ne bloquent pas, toute créature vivante compte', () => {
  const d = { joueur: { creatures: [
    { carteId: 'echoppe-des-dinars', pv: 5 },
    { carteId: 'forge-des-rois-cendres', pv: 10 },
    { carteId: 'chien-du-guet', pv: 0 },
  ], main: ['chien-du-guet'], retoursProgrammes: [{ carteId: 'chien-du-guet' }] } };
  assert.equal(rpgBonusReconstructionOr(d), 1);
  for (const proprietes of [{}, { defenseur: true }, { jeton: true }, { gelToursRestants: 2 }, { etourdi: true }, { atk: 0 }]) {
    d.joueur.creatures.push({ carteId: 'chien-du-guet', pv: 1, ...proprietes });
    const avant = JSON.stringify(d);
    assert.equal(rpgBonusReconstructionOr(d), 0);
    assert.equal(JSON.stringify(d), avant);
    d.joueur.creatures.pop();
  }
});
