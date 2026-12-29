import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

function partie(moba, cote) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: true, rng: () => .99 });
  d.numeroTour = 10; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const c of ['joueur', 'sorcier']) { d[c].or = 100; d[c].main = []; d[c].manaChoixEnAttente = false; }
  d.tour = cote;
  return d;
}
function poser(d, cote, id, slot) {
  d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  d[cote].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', slot) : rpgJouerCreature(d, cote, id);
  assert.ok(r.ok, JSON.stringify(r));
  r.entite.ready = true; r.entite.malInvocation = false; r.entite.interditePremierTour = false;
  return r.entite;
}
function refuserSansMutation(d, action, raison) {
  const avant = JSON.stringify(d);
  assert.equal(action().raison, raison);
  assert.equal(JSON.stringify(d), avant);
}

for (const cote of ['joueur', 'sorcier']) test(`PvP ${cote} : les intentions de combat et de sacrifice respectent la même règle`, () => {
  const d = partie(false, cote);
  const a = poser(d, cote, 'ronin-du-soleil-rouge', 0);
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  assert.ok(rpgPvpAppliquer(d, cote, { type: 'attaquer', declarer: true, attaquants: [a.id] }).ok);
  assert.ok(rpgPvpAppliquer(d, adv, { type: 'bloquer', blocages: {} }).ok);
  if (d[cote].manaChoixEnAttente) assert.ok(rpgPvpAppliquer(d, cote, { type: 'choix-mana', couleur: d[cote].couleurs[0] }).ok);
  refuserSansMutation(d, () => rpgPvpAppliquer(d, cote, { type: 'envoyer-cimetiere', entiteId: a.id }), 'creature-non-sacrifiable');
  assert.equal(d[cote].creatures.find((e) => e.id === a.id)?.attaquee, true);
});
