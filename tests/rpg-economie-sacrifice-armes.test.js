import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ARME_CARDS, cardById, armeById } from '../src/games/rpgCards.js';
import { RPG_TOUR_OUBLIEE_ARMES } from '../src/games/rpgTourOubliee.js';
import { rpgOrSacrifice } from '../src/games/rpgEconomie.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgEnvoyerCreatureCimetiere, rpgSacrifierCreature, rpgCoutEntite } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

function partie(moba = false, cote = 'joueur') {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
  d.numeroTour = 8; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true; d.tour = cote;
  for (const camp of ['joueur', 'sorcier']) { d[camp].or = 50; d[camp].main = []; d[camp].manaChoixEnAttente = false; }
  return d;
}
function poser(d, cote, id, slot = 0, lane = 'left') {
  d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  d[cote].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, lane, slot) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`);
  return r.entite;
}

test('paliers de sacrifice : 0–4, 5–6, 7+ ; site rapporte deux pièces', () => {
  for (const [cost, attendu] of [[0,1],[1,1],[4,1],[5,2],[6,2],[7,3],[8,3]])
    assert.equal(rpgOrSacrifice({ kind: 'creature', cost }), attendu, `coût ${cost}`);
  assert.equal(rpgOrSacrifice({ kind: 'site', cost: 10 }), 2);
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) {
  for (const [id, attendu] of [['samourai-du-torii', 1], ['faucon-du-zenith', 2], ['cavalier-des-deux-sabres', 2], ['maitre-des-corbeaux', 3], ['fleau-de-la-lune-noire', 3]]) {
    test(`${moba ? 'Conquête' : 'Duel'} ${cote} : sacrifice de ${id}`, () => {
      const d = partie(moba, cote), c = poser(d, cote, id), avant = d[cote].or;
      assert.ok(rpgEnvoyerCreatureCimetiere(d, cote, c.id).ok);
      assert.equal(d[cote].or, avant + attendu);
      assert.equal(rpgEnvoyerCreatureCimetiere(d, cote, c.id).ok, false);
      assert.equal(d[cote].or, avant + attendu);
      if (moba) assert.ok(rpgMobaPlacementCoherent(d));
    });
  }
}

for (const cote of ['joueur', 'sorcier']) test(`PvP ${cote} : prime et refus atomique`, () => {
  const d = partie(false, cote), c = poser(d, cote, 'cavalier-des-deux-sabres');
  c.attaquee = true;
  const avant = JSON.stringify(d);
  assert.equal(rpgPvpAppliquer(d, cote, { type: 'envoyer-cimetiere', entiteId: c.id }).ok, false);
  assert.equal(JSON.stringify(d), avant);
  d[cote].creatures.find(e => e.id === c.id).attaquee = false;
  const or = d[cote].or;
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'envoyer-cimetiere', entiteId: c.id }).ok);
  assert.equal(d[cote].or, or + 2);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : l’équipement ne modifie pas la prime imprimée`, () => {
  const d = partie(moba), c = poser(d, 'joueur', 'samourai-du-torii');
  d.joueur.main.push('grappin-d-abordage');
  const r = moba ? rpgMobaJouerArme(d, 'joueur', 'grappin-d-abordage', c.id) : rpgJouerArme(d, 'joueur', 'grappin-d-abordage', c.id);
  assert.ok(r.ok, JSON.stringify(r)); assert.equal(rpgCoutEntite(c), 5);
  const avant = d.joueur.or; assert.ok(rpgEnvoyerCreatureCimetiere(d, 'joueur', c.id).ok); assert.equal(d.joueur.or, avant + 1);
});

test('un sacrifice comme coût ne rapporte pas la prime', () => {
  const d = partie(), c = poser(d, 'joueur', 'cavalier-des-deux-sabres'), avant = d.joueur.or;
  d.modeMana = RPG_MODE_MANA_ESSAI;
  assert.ok(rpgSacrifierCreature(d, 'joueur', c.id).ok); assert.equal(d.joueur.or, avant);
});

test('chaque arme coûte une pièce de moins dans tous les catalogues', () => {
  const ancien = { 'sabre-maudit':3, 'braise-et-sable':3, 'khopesh-d-or':3, 'grappin-d-abordage':4, 'marteau-du-tonnerre':5, 'takouba-des-pistes':3, 'baton-des-citernes':5, 'armure-de-cendres':3, 'lance-de-givre':2, 'hache-de-la-banquise':3, 'sandales-de-tislit':2, 'cuirasse-de-sel':3, 'javelot-du-beffroi':2, 'jitte-d-amayas':3, 'lame-des-ergs':4, 'takouba-de-tin-hinan':5, 'sphere-de-rotation':3, 'arc-long-des-dunes':3, 'carquois-de-braise':2, 'arbalete-de-precision':3, 'arc-de-givre':3, 'lunette-du-guetteur':3, 'sabre-du-croissant-noir':3, 'lance-de-la-lune-givree':4, 'pilon-du-fossoyeur':2, 'licou-du-chien-de-sable':1, 'harnais-du-mehari':2, 'masque-du-guetteur':2 };
  const armes = [...RPG_ARME_CARDS, ...RPG_TOUR_OUBLIEE_ARMES, ...['licou-du-chien-de-sable', 'harnais-du-mehari', 'masque-du-guetteur'].map(armeById)];
  assert.deepEqual(new Set(armes.map(c => c.id)), new Set(Object.keys(ancien)));
  for (const c of armes) for (const reference of [c, cardById(c.id), armeById(c.id)]) assert.equal(reference.cost, Math.max(1, ancien[c.id] - 1), c.id);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : une arme coûte son nouveau prix et est refusée sans or`, () => {
  const d = partie(moba), c = poser(d, 'joueur', 'chien-du-guet');
  d.joueur.main.push('sandales-de-tislit'); d.joueur.or = 0;
  const jouer = () => moba ? rpgMobaJouerArme(d, 'joueur', 'sandales-de-tislit', c.id) : rpgJouerArme(d, 'joueur', 'sandales-de-tislit', c.id);
  assert.equal(jouer().ok, false); assert.equal(d.joueur.or, 0);
  d.joueur.or = 1; assert.ok(jouer().ok); assert.equal(d.joueur.or, 0);
});

for (const cote of ['joueur', 'sorcier']) test(`PvP ${cote} : l’arme est payée au nouveau prix`, () => {
  const d = partie(false, cote), c = poser(d, cote, 'chien-du-guet');
  d[cote].main.push('sandales-de-tislit'); d[cote].or = 1;
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: 'sandales-de-tislit', cibleId: c.id }).ok);
  assert.equal(d[cote].or, 0);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : les sacrifices d’Ascension ne rapportent pas d’or`, () => {
  const d = partie(moba); d.joueur.reserveAscension = ['samourai-du-dragon-rouge'];
  const a = poser(d, 'joueur', 'ronin-du-soleil-rouge', 0);
  const b = poser(d, 'joueur', 'onna-musha-des-cendres', 1, 'left');
  const avant = d.joueur.or, options = { sacrificeIds: [a.id, b.id] };
  const r = moba ? rpgMobaJouerCreature(d, 'joueur', 'samourai-du-dragon-rouge', 'right', 0, options) : rpgJouerCreature(d, 'joueur', 'samourai-du-dragon-rouge', null, options);
  assert.ok(r.ok, JSON.stringify(r)); assert.equal(d.joueur.or, avant - cardById('samourai-du-dragon-rouge').cost);
});
