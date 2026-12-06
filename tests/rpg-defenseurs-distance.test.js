import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { RPG_DUEL_CARDS, cardById } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import * as e from '../src/games/rpgDuel.js';
import * as solo from '../src/games/rpgCombatIndividuelClassique.js';
import * as m from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const cartes = [
  ['archere-des-remparts-d-ocre', 'sable', 3, 2, 4],
  ['vigie-des-glaces', 'neige', 4, 3, 4],
  ['harponneur-des-digues', 'eau', 3, 2, 3],
];
for (const [id, element, cost, atk, def] of cartes) test(`${id} : nouvelle carte illustrée, jouable en Duel et Conquête, sans Blocage`, () => {
  const c = cardById(id);
  assert.deepEqual([c.element, c.cost, c.atk, c.def, c.defenseur, c.distance, c.blocage], [element, cost, atk, def, true, true, undefined]);
  assert.ok(RPG_DUEL_CARDS.includes(c));
  assert.ok(m.MOBA_CARTES_AUTORISEES.includes(id));
  assert.ok(existsSync(`public/cards/${id}.jpg`));
  assert.equal(cardArt(id), `/cards/${id}.jpg`);
  const image = readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url));
  assert.equal(image.readUInt16BE(0), 0xffd8);
  let dimensions;
  for (let i = 2; i + 9 < image.length;) {
    if (image[i] !== 0xff) { i++; continue; }
    const marker = image[i + 1];
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      dimensions = [image.readUInt16BE(i + 7), image.readUInt16BE(i + 5)]; break;
    }
    i += 2 + image.readUInt16BE(i + 2);
  }
  assert.deepEqual(dimensions, [768, 960]);
  assert.ok(image.length < 260 * 1024, 'illustration optimisée');
  assert.deepEqual(pastillesPourCarte(c).map(p => p.cle).sort(), id === 'vigie-des-glaces' ? ['clairvoyance', 'defenseur'] : ['defenseur']);
});

test('aucun Défenseur ne possède Blocage hors mode défense', () => {
  const defenseurs = RPG_DUEL_CARDS.filter(c => c.defenseur);
  const blocage = defenseurs.filter(c => c.blocage);
  assert.equal(blocage.length, 0);
  for (const c of defenseurs) {
    assert.equal(e.rpgChanceBlocage({ carteId: c.id, defenseur: true }), 0, c.id);
  }
  assert.equal(e.rpgChanceBlocage({ carteId: 'chien-du-guet' }), 0, 'aucun Blocage inné');
});

for (const mode of ['duel', 'pvp', 'conquete']) for (const cote of ['joueur', 'sorcier']) for (const [id] of cartes) {
  test(`${mode} ${cote} ${id} : tir sur mêlée, sans riposte, mais ni tir sur À distance ni frappe directe`, () => {
    const moba = mode === 'conquete';
    const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
    const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: mode === 'pvp', joueurCouleurs: [...new Set(['sable', cardById(id).element])], sorcierCouleurs: [...new Set(['sable', cardById(id).element])], rng: () => .99 });
    Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
    for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 50, manaChoixEnAttente: false });
    const poser = (side, carteId) => {
      d.tour = side; d.phase = 'principale'; d[side].main = [carteId];
      const res = moba ? m.rpgMobaJouerCreature(d, side, carteId, 'left', 0) : e.rpgJouerCreature(d, side, carteId);
      assert.ok(res.ok, JSON.stringify(res));
      return res.entite;
    };
    let a = poser(cote, id);
    assert.equal(e.rpgPeutAttaquer(a), false, 'mal d’invocation conservé');
    let c = poser(adv, 'chien-du-guet');
    const actualiser = () => {
      a = d[cote].creatures.find(entite => entite.id === a.id);
      c = d[adv].creatures.find(entite => entite.id === c.id);
    };
    Object.assign(a, { ready: true, malInvocation: false, interditePremierTour: false });
    Object.assign(c, { atk: 9, def: 10, pv: 10, pvMax: 10, blocage: { chance: 0, def: 2 } });
    d.tour = cote; d.phase = 'principale'; e.rpgReglerHasard(d, () => .99);
    assert.equal(e.rpgChanceBlocage(a), 0);
    e.rpgReglerHasard(d, () => 0);
    assert.equal(e.rpgDeclencherBlocage(d, cote, a), false);
    e.rpgReglerHasard(d, () => .99);
    const choix = () => moba ? rpgMobaCiblesIndividuelles(d, cote, a.id, 'left') : solo.rpgCiblesIndividuellesClassique(d, cote, a.id);
    const declarer = cibleId => moba ? m.rpgMobaDeclarerAttaqueIndividuelle(d, cote, a.id, cibleId, 'left') : mode === 'pvp'
      ? rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId })
      : solo.rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, cibleId);
    assert.equal(choix().directe, false);
    assert.equal(declarer(null).ok, false);
    actualiser(); // Le protocole restaure une copie de la vue après un refus.
    c.distance = true;
    assert.ok(!choix().cibles.includes(c.id));
    assert.equal(declarer(c.id).ok, false);
    actualiser();
    c.distance = false;
    assert.ok(choix().cibles.includes(c.id));
    assert.ok(declarer(c.id).ok);
    const hp = a.pv;
    const res = moba ? m.rpgMobaResoudreAttaqueIndividuelle(d, cote) : mode === 'pvp'
      ? rpgPvpAppliquer(d, adv, { type: 'bloquer', blocages: {} }) : solo.rpgResoudreAttaqueIndividuelleClassique(d, cote);
    assert.ok(res.ok, JSON.stringify(res));
    actualiser();
    assert.equal(c.pv, 10 - a.atk);
    assert.equal(a.pv, hp, 'une cible de mêlée ne riposte pas au tir');
    if (moba) assert.ok(m.rpgMobaPlacementCoherent(d));
  });
}

for (const cote of ['joueur', 'sorcier']) for (const [id] of cartes) test(`${cote} ${id} : tir diagonal en Duel à lignes`, () => {
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  const d = e.rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', lignes: true, joueurCouleurs: [...new Set(['sable', cardById(id).element])], sorcierCouleurs: [...new Set(['sable', cardById(id).element])], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of [cote, adv]) { d[side].or = 50; d[side].manaChoixEnAttente = null; }
  const poser = (side, carteId, emplacement) => {
    d.tour = side; d[side].main = [carteId];
    const r = e.rpgJouerCreature(d, side, carteId, null, { emplacement }); assert.ok(r.ok, JSON.stringify(r));
    Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false }); return r.entite;
  };
  const a = poser(cote, id, 1), c = poser(adv, 'chien-du-guet', 0);
  d.tour = cote;
  assert.ok(solo.rpgCiblesIndividuellesClassique(d, cote, a.id).cibles.includes(c.id));
  assert.ok(solo.rpgDeclarerAttaqueIndividuelleClassique(d, cote, a.id, c.id).ok);
  assert.ok(solo.rpgResoudreAttaqueIndividuelleClassique(d, cote).ok);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : le Tercio ne reçoit Blocage qu’en mode défense`, () => {
  const d = (moba ? m.rpgMobaNouveauDuel : e.rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'eau'], sorcierCouleurs: ['sable', 'eau'], rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  d.joueur.or = 50; d.joueur.manaChoixEnAttente = false; d.joueur.main = ['tercio-de-cuivre'];
  const r = moba ? m.rpgMobaJouerCreature(d, 'joueur', 'tercio-de-cuivre', 'left', 0) : e.rpgJouerCreature(d, 'joueur', 'tercio-de-cuivre');
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(e.rpgChanceBlocage(r.entite), 0);
  r.entite.malInvocation = false;
  assert.ok(e.rpgDefendre(d, 'joueur', r.entite.id).ok);
  assert.equal(e.rpgChanceBlocage(r.entite), .16);
  e.rpgReglerHasard(d, () => .079);
  assert.equal(e.rpgDeclencherBlocage(d, 'joueur', r.entite), true);
  assert.equal(r.entite.def, cardById('tercio-de-cuivre').def + 2);
});
