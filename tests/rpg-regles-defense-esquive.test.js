import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { estDefenseur } from '../src/games/rpgDefenseur.js';
import { pastillesPourCarte, effetsDetailles } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgChanceEsquive, rpgChanceBlocage, rpgDeclencherBlocage, rpgReglerHasard, rpgBlesserCreature, rpgDefendre, rpgPeutAttaquer, rpgFinDeTour } from '../src/games/rpgDuel.js';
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

test('Esquive de base pour chaque créature ; les sources imprimées et les armes se cumulent', () => {
  const d = partie();
  const simple = poser(d, 'ashigaru-des-braises');
  const special = poser(d, 'onna-musha-des-cendres');
  pres(rpgChanceEsquive(simple), .08); pres(simple.esquiveChance, .08);
  pres(rpgChanceEsquive(special), .16); pres(special.esquiveChance, .16);
  d.joueur.main.push('cuirasse-de-sel');
  assert.ok(rpgJouerArme(d, 'joueur', 'cuirasse-de-sel', special.id).ok);
  pres(rpgChanceEsquive(special), .24);
  assert.equal(pastillesPourCarte(cardById('ashigaru-des-braises')).some(p => p.cle === 'esquive'), false);
  assert.ok(pastillesPourCarte(cardById('onna-musha-des-cendres')).some(p => p.cle === 'esquive'));
  assert.equal(pastillesPourCarte(cardById('cuirasse-de-sel')).some(p => p.cle === 'esquive'), false);
  const site = cardById('forge-des-rois-cendres');
  assert.equal(pastillesPourCarte(site).some(p => p.cle === 'esquive'), false);
  pres(rpgChanceEsquive({ carteId: site.id, esquiveChance: 0 }), 0);
});

test('l’effet Esquive cumule avec la base : seuil de 16 %', () => {
  for (const [jet, attendu] of [[.159, true], [.16, false]]) {
    const d = partie(); const e = poser(d, 'onna-musha-des-cendres');
    rpgReglerHasard(d, () => jet);
    const r = rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier');
    assert.equal(r.esquive, attendu);
  }
});

test('une présence restaurée garde ses sources et reçoit la nouvelle base une seule fois', () => {
  const ordinaire = { carteId: 'ashigaru-des-braises', esquive: false, esquiveChance: 0 };
  const ancienne = { carteId: 'onna-musha-des-cendres', esquive: true, esquiveChance: .25 };
  pres(rpgChanceEsquive(ordinaire), .08);
  pres(rpgChanceEsquive(ancienne), .16);
  pres(rpgChanceEsquive({ ...ancienne, esquiveChance: .08 }), .16);
  pres(rpgChanceEsquive({ ...ancienne, esquiveChance: .16, esquiveBaseIncluse: true }), .16);
  const d = partie(); const e = poser(d, 'ashigaru-des-braises');
  e.esquive = false; e.esquiveChance = 0; delete e.esquiveBaseIncluse;
  rpgReglerHasard(d, () => .079);
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier').esquive, true);
});

test('Esquive de base : seuil 8 %, effets alliés et sites exclus', () => {
  for (const [jet, attendu] of [[.079, true], [.08, false]]) {
    const d = partie(); const e = poser(d, 'ashigaru-des-braises');
    rpgReglerHasard(d, () => jet);
    const r = rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'attaque', null, null, 'sorcier');
    assert.equal(r.esquive, attendu);
  }
  const d = partie(); const e = poser(d, 'ashigaru-des-braises'); rpgReglerHasard(d, () => 0);
  assert.equal(rpgBlesserCreature(d, 'joueur', e.id, 1, null, null, 'capacite', null, null, 'joueur').esquive, false);
});

test('seuls les Défenseurs avec Blocage imprimé le possèdent, sans doublon', () => {
  for (const carte of RPG_DUEL_CARDS.filter(c => ['creature', 'hero'].includes(c.kind) && estDefenseur(c))) {
    const e = { carteId: carte.id, defenseur: true, blocage: carte.blocage ?? null };
    pres(rpgChanceBlocage(e), carte.blocage ? .08 : 0);
    assert.equal(pastillesPourCarte(carte).filter(p => p.cle === 'blocage').length, carte.blocage ? 1 : 0, carte.id);
  }
  const acquis = { carteId: 'ashigaru-des-braises', defenseurAccorde: true };
  pres(rpgChanceBlocage(acquis), 0);
  acquis.defenseurAccorde = false; pres(rpgChanceBlocage(acquis), 0);
});

test('Défendre donne Blocage, cumule 8 % et expire au début du prochain tour', () => {
  for (const [id, initial, attendu] of [['ashigaru-des-braises', 0, .08], ['chien-du-guet', .08, .16], ['garde-du-voile', 0, .08]]) {
    const d = partie(); const e = poser(d, id);
    pres(rpgChanceBlocage(e), initial);
    assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'defendre', entiteId: e.id }).ok);
    assert.equal(rpgPeutAttaquer(e), false); pres(rpgChanceBlocage(e), attendu);
    const def = e.def;
    rpgReglerHasard(d, () => attendu - .001); assert.equal(rpgDeclencherBlocage(d, 'joueur', e), true); assert.equal(e.def, def + 2);
    rpgReglerHasard(d, () => attendu); assert.equal(rpgDeclencherBlocage(d, 'joueur', e), false);
    rpgFinDeTour(d); rpgFinDeTour(d);
    assert.equal(e.defensePreparee, false); pres(rpgChanceBlocage(e), initial);
    assert.equal(e.def, def);
  }
});

test('Conquête applique les mêmes règles', () => {
  const d = rpgMobaNouveauDuel({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], rng: () => .99 });
  d.numeroTour = 10; d.premierTour = false; d.manaEssaiDemarre = true; d.mulliganFait = { joueur: true, sorcier: true }; d.joueur.or = 100; d.joueur.main = ['ashigaru-des-braises'];
  const pose = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'right', 0);
  assert.ok(pose.ok, JSON.stringify(pose));
  pose.entite.malInvocation = false;
  pres(rpgChanceEsquive(pose.entite), .08);
  assert.ok(rpgDefendre(d, 'joueur', pose.entite.id).ok);
  pres(rpgChanceBlocage(pose.entite), .08);
  assert.match(effetsDetailles({ ...cardById('ashigaru-des-braises'), defensePreparee: true }).pastilles.find(p => p.cle === 'blocage').description, /Défendre/);
});
