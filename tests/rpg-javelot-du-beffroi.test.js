import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { rpgNouveauDuel, rpgMulligan, rpgDemarrerManaEssai, rpgJouerCreature, rpgJouerArme, rpgActiverArme, rpgCiblesArmeLegales, rpgPeutActiverArme, rpgSorcierActiverArmes } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaCiblesArme, rpgMobaActiverArme, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirArmeIA } from '../src/games/rpgMobaAI.js';

function table(moba = false, pvp = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp, rng: () => .99 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  d.numeroTour = 10; return d;
}
function poser(d, side, lane, slot, distance = false) {
  d.tour = side; d[side].invocationNormaleJouee = false;
  if (d.moba?.creaturesJouees) d.moba.creaturesJouees[side] = false;
  const id = distance ? 'guetteur-du-beffroi' : 'chien-du-guet'; d[side].main = [id];
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, lane, slot) : rpgJouerCreature(d, side, id, null, { emplacement: distance ? null : slot });
  assert.ok(r.ok, JSON.stringify(r)); r.entite.pv = r.entite.pvMax = r.entite.def = 10; return r.entite;
}
function equiper(d, side, p) {
  d.tour = side; d[side].main = ['javelot-du-beffroi'];
  const r = d.moba ? rpgMobaJouerArme(d, side, 'javelot-du-beffroi', p.id) : rpgJouerArme(d, side, 'javelot-du-beffroi', p.id);
  assert.ok(r.ok, JSON.stringify(r));
}

test('fiche, textes et notes Conquête décrivent le nouvel effet sans portée fictive', () => {
  const c = cardById('javelot-du-beffroi');
  assert.equal(c.cost, 2); assert.deepEqual(c.bonus, { atk: 2, def: 0 });
  assert.equal(c.donne?.coupRapide, undefined);
  assert.match(texteActivation(c), /Une fois par tour.*1 dégât à une créature adverse ciblée/);
  assert.match(rpgMobaNotesCarte(c).join(' '), /même voie/);
  assert.doesNotMatch(rpgMobaNotesCarte(c).join(' '), /même colonne/);
  assert.match(texteActivation(cardById('marteau-du-tonnerre')), /3 dégâts.*1 dégât à chaque créature adjacente/);
});

test('Duel : cible ennemie, un seul point, pas de coût et une fois par tour', () => {
  const d = table(); const p = poser(d, 'joueur', null, 4, true); const cible = poser(d, 'sorcier', null, 0); const autre = poser(d, 'sorcier', null, 1);
  const atk = p.atk; equiper(d, 'joueur', p); assert.equal(p.atk, atk + 2); assert.equal(p.coupRapide, false); assert.equal(p.arme.durabilite, 1);
  assert.deepEqual(rpgCiblesArmeLegales(d, 'joueur', p.id).sort(), [cible.id, autre.id].sort());
  const avant = JSON.stringify(d); assert.equal(rpgActiverArme(d, 'joueur', p.id, { cibleId: p.id }).raison, 'cible'); assert.equal(JSON.stringify(d), avant);
  const mana = JSON.stringify(d.joueur.mana); assert.ok(rpgActiverArme(d, 'joueur', p.id, { cibleId: cible.id }).ok);
  assert.equal(cible.pv, 9); assert.equal(autre.pv, 10); assert.equal(JSON.stringify(d.joueur.mana), mana);
  assert.equal(rpgPeutActiverArme(d, 'joueur', p.id), false);
  assert.equal(rpgActiverArme(d, 'joueur', p.id, { cibleId: cible.id }).raison, 'deja-activee');
  d.numeroTour += 2; assert.ok(rpgActiverArme(d, 'joueur', p.id, { cibleId: cible.id }).ok); assert.equal(cible.pv, 8);
});

test('parade et disparition de la cible sont respectées', () => {
  const d = table(); const p = poser(d, 'joueur', null, 4, true); const c = poser(d, 'sorcier', null, 0);
  equiper(d, 'joueur', p); c.bouclier = 1;
  assert.ok(rpgActiverArme(d, 'joueur', p.id, { cibleId: c.id }).ok); assert.equal(c.pv, 10); assert.equal(c.bouclier, 0);
  d.numeroTour += 2; c.pv = c.def = 1;
  assert.ok(rpgActiverArme(d, 'joueur', p.id, { cibleId: c.id }).ok); assert.ok(!d.sorcier.creatures.includes(c));
});

test('PvP : cible alliée refusée puis cible adverse acceptée', () => {
  const d = table(false, true); const p = poser(d, 'joueur', null, 4, true); const c = poser(d, 'sorcier', null, 0); equiper(d, 'joueur', p);
  assert.equal(rpgPvpAppliquer(d, 'joueur', { type: 'activer', arme: true, entiteId: p.id, options: { cibleId: p.id } }).raison, 'cible');
  assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'activer', arme: true, entiteId: p.id, options: { cibleId: c.id } }).ok);
  assert.equal(d.sorcier.creatures.find(e => e.id === c.id).pv, 9);
});

test('Conquête : ciblage dans la voie, sorties cohérentes et IA', () => {
  const d = table(true); const p = poser(d, 'sorcier', 'left', 0, true); const c = poser(d, 'joueur', 'left', 0); const loin = poser(d, 'joueur', 'right', 0);
  equiper(d, 'sorcier', p); assert.deepEqual(rpgMobaCiblesArme(d, 'sorcier', p.id), [c.id]);
  assert.equal(rpgMobaActiverArme(d, 'sorcier', p.id, loin.id).raison, 'cible');
  const choix = rpgMobaChoisirArmeIA(d); assert.equal(choix.cibleId, c.id); c.pv = c.def = 1;
  assert.ok(rpgMobaActiverArme(d, 'sorcier', p.id, c.id).ok); assert.ok(!d.joueur.creatures.includes(c));
  assert.equal(loin.pv, 10); assert.ok(rpgMobaPlacementCoherent(d)); assert.equal(rpgMobaChoisirArmeIA(d), null);
});

test('IA Duel active le javelot', () => {
  const d = table(); const c = poser(d, 'joueur', null, 0); const p = poser(d, 'sorcier', null, 4, true); equiper(d, 'sorcier', p);
  assert.equal(rpgSorcierActiverArmes(d).length, 1); assert.equal(c.pv, 9);
});
