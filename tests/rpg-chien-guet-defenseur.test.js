import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import * as e from '../src/games/rpgDuel.js';
import * as solo from '../src/games/rpgCombatIndividuelClassique.js';
import * as m from '../src/games/rpgMobaLocal.js';

test('Chien du guet : sans Défenseur, coût 2 et 2/2 ; Blocage et Butin conservés', () => {
  const c = cardById('chien-du-guet');
  assert.deepEqual([c.cost, c.atk, c.def, c.defenseur, c.butin], [2, 2, 2, undefined, true]);
  assert.deepEqual(c.blocage, { chance: .08, def: 2 });
  assert.ok(!pastillesPourCarte(c).some(p => p.cle === 'defenseur'));
  assert.doesNotMatch(c.text, /Défenseur/);
});
for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) for (const directe of [false, true]) test(`${moba ? 'Conquête' : 'Duel/PvP'} ${cote} : attaque ${directe ? 'directement l’adversaire et déclenche Butin' : 'une créature'}`, () => {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  e.rpgReglerHasard(d, () => .99);
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  function poser(camp) {
    d.tour = camp; d.phase = 'principale';
    Object.assign(d[camp], { main: ['chien-du-guet'], or: 10, manaChoixEnAttente: false });
    const r = moba ? m.rpgMobaJouerCreature(d, camp, 'chien-du-guet', 'left', 0) : e.rpgJouerCreature(d, camp, 'chien-du-guet');
    assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false });
    return r.entite;
  }
  const chien = poser(cote);
  const declarer = moba ? m.rpgMobaDeclarerAttaqueIndividuelle : solo.rpgDeclarerAttaqueIndividuelleClassique;
  const resoudre = moba ? m.rpgMobaResoudreAttaqueIndividuelle : solo.rpgResoudreAttaqueIndividuelleClassique;
  assert.equal(chien.defenseur, false);
  const cible = directe ? null : poser(adv);
  if (cible) cible.atk = 0;
  const orAvant = d[cote].or;
  const vieAdverse = () => moba ? d.moba.lanes.find(v => v.id === 'left').hp[adv] : d[adv].pv;
  const pvAvant = vieAdverse();
  d.tour = cote; d.phase = 'principale';
  assert.ok(declarer(d, cote, chien.id, cible?.id ?? null, 'left').ok);
  assert.ok(resoudre(d, cote).ok);
  assert.ok(chien.attaquee);
  if (directe) {
    assert.equal(d[cote].or, orAvant + 1);
    assert.equal(vieAdverse(), pvAvant - 2);
  } else assert.ok(cible.pv <= 0 || !d[adv].creatures.includes(cible));
});
