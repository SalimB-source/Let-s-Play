import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { EFFET_DEFINITIONS, pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgDefendre, rpgReglerHasard, rpgFinDeTour } from '../src/games/rpgDuel.js';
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
  assert.match(EFFET_DEFINITIONS.blocage, /Défendre.*\+0\/\+2.*tour adverse/);
});

for (const mode of ['classique', 'pvp', 'moba']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : Défendre donne +0/+2 à coup sûr, sans rien de plus quand l’attaque arrive`, () => {
    const t = table(mode, side); const { atk, def, pv } = t.cible;
    t.cible.blocage = { chance: 1, def: 99 }; // capacité d'une ancienne sauvegarde : ignorée
    t.defendre();
    assert.deepEqual([t.cible.atk, t.cible.def, t.cible.pv, t.cible.pvMax], [atk, def + 2, pv + 2, pv + 2]);
    let jets = 0; rpgReglerHasard(t.d, () => { jets += 1; return 0; });
    const r = t.declarer(t.cible.id); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(jets, 0, 'aucun tirage à la déclaration');
    assert.equal(t.cible.def, def + 2);
    rpgReglerHasard(t.d, () => .99);
    assert.ok(t.resoudre().ok);
    if (mode === 'moba') assert.ok(rpgMobaPlacementCoherent(t.d));
  });
}

test('le renfort absorbe d’abord les coups, puis tombe à la fin du tour adverse sans blesser', () => {
  const t = table(); const { def, pv } = t.cible; t.a.atk = 2;
  t.defendre();
  assert.ok(t.declarer(t.cible.id).ok); assert.ok(t.resoudre().ok);
  assert.equal(t.cible.pv, pv, '2 dégâts sur +2');
  rpgFinDeTour(t.d);
  assert.deepEqual([t.cible.pv, t.cible.pvMax, t.cible.defensePreparee], [pv, pv, false]);
  assert.equal(t.cible.def, def);
});

test('une créature ne se défend qu’une fois par tour, et jamais après avoir attaqué', () => {
  const t = table(); t.defendre(); const { def } = t.cible;
  t.d.tour = t.adv;
  assert.equal(rpgDefendre(t.d, t.adv, t.cible.id).ok, false); assert.equal(t.cible.def, def);
  const u = table(); u.cible.attaquee = true; u.d.tour = u.adv;
  assert.equal(rpgDefendre(u.d, u.adv, u.cible.id).ok, false);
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
