import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgBlesserCreature, rpgCartesRenfortChoisi, rpgNouveauDuel, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaResoudreRecherche } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
function partie(moba, side = 'joueur') {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), modeMana: 'essai', pvp: true, rng: () => .5 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true; d.tour = side;
  for (const s of ['joueur','sorcier']) { d[s].main = []; d[s].deck = []; d[s].manaChoixEnAttente = null; }
  return d;
}
function choisir(d, side, id) {
  const c = rpgCartesRenfortChoisi(d, side).find(x => x.id === id && x.admissible); assert.ok(c, `choix ${id}`);
  const r = d.moba ? rpgMobaResoudreRecherche(d, side, id, c.index) : rpgPvpAppliquer(d, side, {type:'choisir-renfort',index:c.index});
  assert.ok(r.ok, JSON.stringify(r));
}
for (const side of ['joueur','sorcier']) test(`Réveil de la horde : choix de carte en PvP ${side}`, () => {
  const d=partie(false,side); d[side].main=['reveil-de-la-horde']; d[side].cimetiere=['ureus-du-seuil','viking-des-neiges'];
  assert.ok(rpgPvpAppliquer(d,side,{type:'jouer-carte',carteId:'reveil-de-la-horde'}).ok);
  choisir(d,side,'ureus-du-seuil'); assert.equal(d[side].creatures[0].carteId,'ureus-du-seuil');
});
