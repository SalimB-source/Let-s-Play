import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { cardById } from '../src/games/rpgCards.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgJouerCreature, rpgJouerArme, rpgActiverArme, rpgPeutActiverArme, rpgSorcierActiverArmes } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaCiblesArme, rpgMobaActiverArme, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirMarteauIA } from '../src/games/rpgMobaAI.js';

function table(moba = false, pvp = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp, rng: () => .99 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  d.numeroTour = 10;
  return d;
}
function poser(d, side, pos, lane = null) {
  d.tour = side;
  d[side].invocationNormaleJouee = false;
  if (d.moba?.creaturesJouees) d.moba.creaturesJouees[side] = false;
  d[side].main = ['chien-du-guet'];
  const r = lane ? rpgMobaJouerCreature(d, side, 'chien-du-guet', lane, pos)
    : rpgJouerCreature(d, side, 'chien-du-guet', null, { emplacement: pos });
  assert.ok(r.ok, JSON.stringify(r));
  r.entite.pv = r.entite.pvMax = r.entite.def = 10;
  return r.entite;
}
function equiper(d, side, e, moba = false) {
  d.tour = side; d[side].main = ['marteau-du-tonnerre'];
  const r = moba ? rpgMobaJouerArme(d, side, 'marteau-du-tonnerre', e.id) : rpgJouerArme(d, side, 'marteau-du-tonnerre', e.id);
  assert.ok(r.ok, JSON.stringify(r));
}

test('fiche et ciblage, dégâts adjacents des deux camps et limite par tour', () => {
  const d = table();
  const porteur = poser(d, 'joueur', 3), allie = poser(d, 'joueur', 0);
  const cible = poser(d, 'sorcier', 0), voisin = poser(d, 'sorcier', 1), loin = poser(d, 'sorcier', 3);
  equiper(d, 'joueur', porteur);
  const mana = JSON.stringify(d.joueur.mana);
  assert.equal(cardById('marteau-du-tonnerre').cost, 5);
  const avant = JSON.stringify(d);
  assert.equal(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: 'inconnue' }).raison, 'cible');
  assert.equal(JSON.stringify(d), avant);
  assert.ok(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: cible.id }).ok);
  assert.deepEqual([cible.pv, voisin.pv, allie.pv, loin.pv, porteur.pv], [7, 9, 9, 10, 10]);
  assert.equal(JSON.stringify(d.joueur.mana), mana);
  assert.equal(rpgPeutActiverArme(d, 'joueur', porteur.id), false);
  assert.equal(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: cible.id }).raison, 'deja-activee');
  d.numeroTour += 2;
  assert.ok(rpgActiverArme(d, 'joueur', porteur.id, { cibleId: allie.id }).ok);
  assert.equal(allie.pv, 6);
});

test('la zone est figée et la mort de la cible ou du porteur ne supprime pas les autres dégâts', () => {
  const d = table(); const p = poser(d, 'joueur', 0); const c = poser(d, 'sorcier', 0); const v = poser(d, 'sorcier', 1);
  equiper(d, 'joueur', p); p.pv = p.def = 1; c.pv = c.def = 3;
  assert.ok(rpgActiverArme(d, 'joueur', p.id, { cibleId: c.id }).ok);
  assert.equal(v.pv, 9);
  assert.ok(!d.sorcier.creatures.includes(c) && !d.joueur.creatures.includes(p));
  assert.ok(d.joueur.cimetiere.includes('marteau-du-tonnerre'));
});

test('protection, parade et position réelle campPose', () => {
  const d = table(); const p = poser(d, 'joueur', 3); const c = poser(d, 'sorcier', 0); const v = poser(d, 'sorcier', 1); const a = poser(d, 'joueur', 0);
  equiper(d, 'joueur', p); v.bouclier = 1; a.campPose = 'sorcier'; a.emplacement = 5;
  assert.ok(rpgActiverArme(d, 'joueur', p.id, { cibleId: c.id }).ok);
  assert.equal(c.pv, 7); assert.equal(v.pv, 10); assert.equal(v.bouclier, 0); assert.equal(a.pv, 9);
});

test('une parade protège la cible sans arrêter les dégâts aux voisins', () => {
  const d = table(); const p = poser(d, 'joueur', 3); const c = poser(d, 'sorcier', 0); const v = poser(d, 'sorcier', 1);
  equiper(d, 'joueur', p); c.bouclier = 1;
  assert.ok(rpgActiverArme(d, 'joueur', p.id, { cibleId: c.id }).ok);
  assert.equal(c.pv, 10); assert.equal(c.bouclier, 0); assert.equal(v.pv, 9);
});

test('PvP transmet et valide la cible côté arbitre', () => {
  const d = table(false, true); const p = poser(d, 'joueur', 3); const c = poser(d, 'sorcier', 0);
  equiper(d, 'joueur', p);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer', arme: true, entiteId: p.id, options: { cibleId: 'intrus' } }).raison, 'cible');
  assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'activer', arme: true, entiteId: p.id, options: { cibleId: c.id } }).ok);
  assert.equal(d.sorcier.creatures.find(e => e.id === c.id).pv, 7);
});

test('IA Duel active son marteau sur une créature adverse', () => {
  const d = table(); const c = poser(d, 'joueur', 0); const p = poser(d, 'sorcier', 3); equiper(d, 'sorcier', p);
  assert.equal(rpgSorcierActiverArmes(d).length, 1); assert.equal(c.pv, 7);
});

test('Conquête : même voie seulement, cible validée, sorties synchronisées', () => {
  const d = table(true); const p = poser(d, 'joueur', 0, 'left'); const a = poser(d, 'joueur', 1, 'left');
  const c = poser(d, 'sorcier', 0, 'left'), v = poser(d, 'sorcier', 1, 'left'), loin = poser(d, 'sorcier', 0, 'center');
  equiper(d, 'joueur', p, true);
  assert.ok(rpgMobaCiblesArme(d, 'joueur', p.id).includes(c.id));
  assert.ok(!rpgMobaCiblesArme(d, 'joueur', p.id).includes(loin.id));
  assert.equal(rpgMobaActiverArme(d, 'joueur', p.id, loin.id).raison, 'cible');
  c.pv = c.def = 3;
  assert.ok(rpgMobaActiverArme(d, 'joueur', p.id, c.id).ok);
  assert.deepEqual([p.pv, a.pv, v.pv, loin.pv], [9, 9, 9, 10]);
  assert.ok(!d.sorcier.creatures.includes(c)); assert.ok(rpgMobaPlacementCoherent(d));
  assert.deepEqual(rpgMobaCiblesArme(d, 'joueur', p.id), []);
});

test('IA Conquête choisit une cible et respecte la limite', () => {
  const d = table(true); const c = poser(d, 'joueur', 0, 'left'); const p = poser(d, 'sorcier', 0, 'left');
  equiper(d, 'sorcier', p, true);
  const choix = rpgMobaChoisirMarteauIA(d); assert.equal(choix?.cibleId, c.id);
  assert.ok(rpgMobaActiverArme(d, 'sorcier', p.id, choix.cibleId).ok);
  assert.equal(rpgMobaChoisirMarteauIA(d), null);
});
