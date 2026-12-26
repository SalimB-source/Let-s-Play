import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie } from '../src/games/rpgMobaLocal.js';

const ID = 'le-dernier-savoir';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'], modeMana: 'essai', pvp: true, rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of [d.joueur, d.sorcier]) Object.assign(camp, { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id = 'gardienne-des-portes-de-sable') {
  const tour = d.tour; d.tour = cote; d[cote].main = [id];
  const res = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0) : rpgJouerCreature(d, cote, id);
  assert.ok(res.ok, JSON.stringify(res)); d.tour = tour;
  return res.entite;
}
function preparer(d, cote) {
  d[cote].or = 4; d[cote].main = [ID];
  d.joueur.deck = ['chien-du-guet', 'loup-des-neiges'];
  d.sorcier.deck = ['chien-du-guet', 'loup-des-neiges'];
}
function lancer(d, mode, cote, cibleId, ouvrirReponse = false) {
  return mode === 'Conquête' ? rpgMobaLancerMagie(d, cote, ID, cibleId, null, null, { ouvrirReponse })
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: ID, cibleId })
      : rpgLancerMagie(d, cote, ID, cibleId);
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : cible inexistante, manque d’or ou tour adverse ne consomment rien`, () => {
    for (const raison of ['cible', 'or', 'tour']) {
      const d = partie(mode, cote), cible = poser(d, autre(cote)); preparer(d, cote);
      if (raison === 'or') d[cote].or = 3;
      if (raison === 'tour') d.tour = autre(cote);
      const avant = JSON.stringify(d);
      assert.equal(lancer(d, mode, cote, raison === 'cible' ? 'absente' : cible.id).ok, false);
      assert.equal(JSON.stringify(d), avant);
    }
  });
}
