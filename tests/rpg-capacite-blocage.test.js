import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { EFFET_DEFINITIONS, pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgDefendre, rpgChanceBlocage, rpgDeclencherBlocage, rpgReglerHasard, rpgFinDeTour, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgPvpAppliquer, rpgPvpBrancherHasard } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirAttaqueIndividuelleIA } from '../src/games/rpgMobaAI.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function table(mode = 'classique', side = 'joueur', id = 'chien-du-guet') {
  const moba = mode === 'moba', adv = autre(side);
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], pvp: true, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, manaChoixEnAttente: false });
  function poser(camp, carteId) {
    d.tour = camp; d[camp].main = [carteId];
    const r = moba ? rpgMobaJouerCreature(d, camp, carteId, 'left', 0) : rpgJouerCreature(d, camp, carteId);
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
    return r.entite;
  }
  const cible = poser(adv, id), a = poser(side, 'ashigaru-des-braises');
  a.atk = 1; a.pv = a.pvMax = a.def = 20;
  const defendre = () => {
    d.tour = adv;
    const r = mode === 'pvp' ? rpgPvpAppliquer(d, adv, { type: 'defendre', entiteId: cible.id }) : rpgDefendre(d, adv, cible.id);
    assert.ok(r.ok, JSON.stringify(r)); d.tour = side;
  };
  const declarer = cibleId => moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, cibleId, 'left') : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId }) : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, cibleId);
  const resoudre = () => moba ? rpgMobaResoudreAttaqueIndividuelle(d, side) : mode === 'pvp' ? rpgPvpAppliquer(d, adv, { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, side);
  return { d, a, cible, side, adv, defendre, declarer, resoudre };
}

test('aucune carte ne possède Blocage imprimé ; les autres capacités restent présentes', () => {
  for (const c of RPG_DUEL_CARDS) {
    assert.equal(c.blocage, undefined, c.id);
    assert.doesNotMatch(c.text ?? '', /\bBlocage(?:\.|\s*—)/u, c.id);
    assert.ok(!pastillesPourCarte(c).some(p => p.cle === 'blocage'), c.id);
  }
  assert.ok(cardById('onna-musha-des-cendres').esquive);
  assert.ok(cardById('momie-de-lin').destruction);
  assert.equal(cardById('gardien-des-sept-sceaux').malediction.atk, 1);
  assert.equal(cardById('chien-du-guet').butin, true);
  assert.match(EFFET_DEFINITIONS.blocage, /Défendre.*16 %.*\+2 DEF/);
});

for (const mode of ['classique', 'pvp', 'moba']) for (const side of ['joueur', 'sorcier']) for (const [jet, bonus] of [[.159999, 2], [.16, 0]]) {
  test(`${mode} ${side} : le mode défense donne exactement 16 %, jet ${jet}`, () => {
    const t = table(mode, side); t.defendre();
    assert.equal(rpgChanceBlocage(t.cible), .16);
    const avant = t.cible.pv;
    rpgReglerHasard(t.d, () => jet);
    const r = t.declarer(t.cible.id); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(t.cible.pv, avant + bonus); assert.equal(t.cible.def, avant + bonus); assert.equal(t.cible.pvMax, avant + bonus);
    assert.equal(t.d.log.some(l => l.startsWith('Blocage :')), bonus > 0);
    assert.ok(t.resoudre().ok);
    if (mode === 'moba') assert.ok(rpgMobaPlacementCoherent(t.d));
  });
}

for (const mode of ['classique', 'pvp', 'moba']) test(`${mode} : une ancienne capacité ne donne rien hors mode défense, ni bonus supplémentaire en défense`, () => {
  const t = table(mode); t.cible.blocage = { chance: 1, def: 99 };
  assert.equal(rpgChanceBlocage(t.cible), 0);
  let jets = 0; rpgReglerHasard(t.d, () => { jets++; return 0; });
  const base = t.cible.pv;
  assert.ok(t.declarer(t.cible.id).ok); assert.equal(jets, 0); assert.equal(t.cible.pv, base);
  const u = table(mode); u.cible.blocage = { chance: 1, def: 99 }; u.defendre();
  assert.equal(rpgChanceBlocage(u.cible), .16);
  const pv = u.cible.pv; rpgReglerHasard(u.d, () => .15);
  assert.ok(u.declarer(u.cible.id).ok); assert.equal(u.cible.pv, pv + 2);
});

test('les bonus se cumulent, expirent en fin de tour, et le mode défense expire au prochain tour du propriétaire', () => {
  const t = table(); t.defendre(); const base = t.cible.def;
  rpgReglerHasard(t.d, () => 0);
  assert.ok(rpgDeclencherBlocage(t.d, t.adv, t.cible));
  assert.ok(rpgDeclencherBlocage(t.d, t.adv, t.cible));
  assert.equal(t.cible.def, base + 4); assert.equal(t.cible.pvMax, base + 4);
  rpgFinDeTour(t.d);
  assert.equal(t.cible.def, base); assert.equal(t.cible.pv, base);
  assert.equal(t.cible.defensePreparee, false); assert.equal(rpgChanceBlocage(t.cible), 0);
});

test('une cible étourdie, morte, absente ou un Site ne peut pas déclencher Blocage', () => {
  for (const etat of [{ etourdissementToursRestants: 1 }, { pv: 0 }, { carteId: 'forge-des-rois-cendres' }]) {
    const t = table(); t.defendre(); Object.assign(t.cible, etat);
    rpgReglerHasard(t.d, () => 0);
    const avant = t.cible.def;
    assert.equal(rpgDeclencherBlocage(t.d, t.adv, t.cible), false, JSON.stringify(etat));
    assert.equal(t.cible.def, avant);
  }
  const t = table(); t.defendre(); t.d[t.adv].creatures = [];
  assert.equal(rpgDeclencherBlocage(t.d, t.adv, t.cible), false);
});

test('refus et attaque directe ne tirent pas Blocage ; une attaque annulée après déclaration garde son bonus', () => {
  const t = table(); t.defendre(); let jets = 0;
  rpgReglerHasard(t.d, () => { jets++; return 0; });
  assert.equal(t.declarer('absente').ok, false); assert.equal(jets, 0);
  const base = t.cible.pv;
  assert.ok(t.declarer(t.cible.id).ok); assert.equal(jets, 1);
  t.d[t.side].creatures = [];
  assert.ok(t.resoudre().annule); assert.equal(t.cible.pv, base + 2);
  const u = table(); u.defendre(); u.cible.infiltration = true;
  rpgReglerHasard(u.d, () => { jets++; return 0; });
  assert.ok(u.declarer(null).ok); assert.equal(jets, 1);
});

test('Blocage et Esquive restent des jets indépendants', () => {
  const t = table('classique', 'joueur', 'onna-musha-des-cendres'); t.defendre(); t.a.coupRapide = true;
  const base = t.cible.pv; const sequence = [0, .5, 0]; let n = 0;
  rpgReglerHasard(t.d, () => sequence[n++] ?? .99);
  assert.ok(t.declarer(t.cible.id).ok); assert.ok(t.resoudre().ok);
  assert.equal(n, 3); assert.equal(t.cible.pv, base + 2);
});

test('une magie ciblée ne déclenche pas Blocage', () => {
  const t = table(); t.defendre(); t.d.joueur.main = ['feux-de-kitsune'];
  rpgReglerHasard(t.d, () => .99);
  const r = rpgLancerMagie(t.d, 'joueur', 'feux-de-kitsune', t.cible.id); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(t.d.log.some(l => l.startsWith('Blocage :')), false);
});

test('le hasard PvP reste rejouable et les simulations IA ne consomment pas de jet', () => {
  const t = table('pvp'); t.defendre(); rpgPvpBrancherHasard(t.d, 4);
  const copie = structuredClone(t.d); rpgPvpBrancherHasard(copie);
  assert.ok(t.declarer(t.cible.id).ok);
  assert.ok(rpgPvpAppliquer(copie, t.side, { type: 'attaquer', declarer: true, attaquants: [t.a.id], cibleId: t.cible.id }).ok);
  assert.deepEqual(t.d.hasard, copie.hasard);
  assert.deepEqual(t.d[t.adv].creatures, copie[t.adv].creatures);
  for (const mode of ['classique', 'moba']) {
    const u = table(mode); u.defendre(); let jets = 0;
    rpgReglerHasard(u.d, () => { jets++; return 0; });
    const avant = JSON.stringify(u.d);
    (mode === 'moba' ? rpgMobaChoisirAttaqueIndividuelleIA : rpgChoisirAttaqueIndividuelleClassiqueIA)(u.d, u.side);
    assert.equal(jets, 0); assert.equal(JSON.stringify(u.d), avant);
  }
});
