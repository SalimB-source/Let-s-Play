import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { estDefenseur } from '../src/games/rpgDefenseur.js';
import { pastillesPourCarte, effetsDetailles } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgChanceEsquive, rpgReglerHasard, rpgBlesserCreature, rpgDefendre, rpgPeutAttaquer, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';

function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, rng: () => .99 });
  d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true };
  d.joueur.or = d.sorcier.or = 100;
  return d;
}
function poser(d, id) {
  d.tour = 'joueur'; d.phase = 'principale'; d.joueur.main.push(id); d.joueur.invocationNormaleJouee = false;
  const res = rpgJouerCreature(d, 'joueur', id);
  assert.ok(res.ok, JSON.stringify(res));
  res.entite.malInvocation = false; res.entite.interditePremierTour = false;
  return res.entite;
}
const pres = (valeur, attendu) => assert.ok(Math.abs(valeur - attendu) < 1e-9, `${valeur} != ${attendu}`);

test('aucune Esquive innée ; les sources imprimées et les armes se cumulent', () => {
  const d = partie();
  const simple = poser(d, 'ashigaru-des-braises');
  const special = poser(d, 'onna-musha-des-cendres');
  pres(rpgChanceEsquive(simple), 0); pres(simple.esquiveChance, 0); assert.equal(simple.esquive, false);
  pres(rpgChanceEsquive(special), .08); pres(special.esquiveChance, .08);
  d.joueur.main.push('cuirasse-de-sel');
  assert.ok(rpgJouerArme(d, 'joueur', 'cuirasse-de-sel', special.id).ok);
  pres(rpgChanceEsquive(special), .16);
  assert.equal(pastillesPourCarte(cardById('ashigaru-des-braises')).some(p => p.cle === 'esquive'), false);
  assert.ok(pastillesPourCarte(cardById('onna-musha-des-cendres')).some(p => p.cle === 'esquive'));
  assert.equal(pastillesPourCarte(cardById('cuirasse-de-sel')).some(p => p.cle === 'esquive'), false);
  const site = cardById('forge-des-rois-cendres');
  assert.equal(pastillesPourCarte(site).some(p => p.cle === 'esquive'), false);
  pres(rpgChanceEsquive({ carteId: site.id, esquiveChance: 0 }), 0);
});

test('l’effet Esquive imprimé : seuil de 8 %', () => {
  for (const [jet, attendu] of [[.079, true], [.08, false]]) {
    const d = partie(); const e = poser(d, 'onna-musha-des-cendres');
    rpgReglerHasard(d, () => jet);
    const r = rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier');
    assert.equal(r.esquive, attendu);
  }
});

test('une présence restaurée garde ses sources et perd l’ancienne base innée', () => {
  const ordinaire = { carteId: 'ashigaru-des-braises', esquive: false, esquiveChance: 0 };
  const ancienne = { carteId: 'onna-musha-des-cendres', esquive: true, esquiveChance: .25 };
  pres(rpgChanceEsquive(ordinaire), 0);
  pres(rpgChanceEsquive({ ...ordinaire, esquive: true, esquiveChance: .08, esquiveBaseIncluse: true }), 0);
  pres(rpgChanceEsquive(ancienne), .08);
  pres(rpgChanceEsquive({ ...ancienne, esquiveChance: .16, esquiveBaseIncluse: true }), .08);
  const d = partie(); const e = poser(d, 'ashigaru-des-braises');
  e.esquive = true; e.esquiveChance = .08; delete e.esquiveSansBase; e.esquiveBaseIncluse = true;
  rpgReglerHasard(d, () => 0);
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier').esquive, false);
});

test('sans Esquive, aucun jet ne fait rater ; les effets alliés ne sont pas esquivés', () => {
  for (const jet of [0, .079, .08]) {
    const d = partie(); const e = poser(d, 'ashigaru-des-braises');
    rpgReglerHasard(d, () => jet);
    const r = rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier');
    assert.equal(r.esquive, false);
  }
  const d = partie(); const e = poser(d, 'onna-musha-des-cendres'); rpgReglerHasard(d, () => 0);
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'capacite', null, null, 'joueur').esquive, false);
});

test('aucun Défenseur n’a Blocage imprimé', () => {
  for (const carte of RPG_DUEL_CARDS.filter(c => ['creature', 'hero'].includes(c.kind) && estDefenseur(c))) {
    assert.equal(pastillesPourCarte(carte).filter(p => p.cle === 'blocage').length, 0, carte.id);
  }
});

test('Défendre donne +0/+2, utile au tour adverse et perdu à sa fin', () => {
  for (const id of ['ashigaru-des-braises', 'chien-du-guet', 'garde-du-voile']) {
    const d = partie(); const e = poser(d, id);
    const { def, pv, pvMax } = e;
    assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'defendre', entiteId: e.id }).ok);
    assert.equal(rpgPeutAttaquer(e), false);
    assert.deepEqual([e.def, e.pv, e.pvMax], [def + 2, pv + 2, pvMax + 2]);
    rpgFinDeTour(d);
    assert.equal(e.def, def + 2, 'le renfort tient pendant le tour adverse');
    rpgFinDeTour(d);
    assert.equal(e.defensePreparee, false);
    assert.deepEqual([e.def, e.pv, e.pvMax], [def, pv, pvMax]);
  }
});

test('Conquête applique les mêmes règles', () => {
  const d = rpgMobaNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], rng: () => .99 });
  d.numeroTour = 10; d.premierTour = false; d.manaEssaiDemarre = true; d.mulliganFait = { joueur: true, sorcier: true }; d.joueur.or = 100; d.joueur.main = ['ashigaru-des-braises'];
  const pose = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'right', 0);
  assert.ok(pose.ok, JSON.stringify(pose));
  pose.entite.malInvocation = false;
  pres(rpgChanceEsquive(pose.entite), 0);
  const { def } = pose.entite;
  assert.ok(rpgDefendre(d, 'joueur', pose.entite.id).ok);
  assert.equal(pose.entite.def, def + 2);
  assert.match(effetsDetailles({ ...cardById('ashigaru-des-braises'), defensePreparee: true }).pastilles.find(p => p.cle === 'blocage').description, /Défendre/);
});
