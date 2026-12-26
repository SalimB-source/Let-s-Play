import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_MAGIE_CARDS } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgLancerMagie } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaLancerMagie } from '../src/games/rpgMobaLocal.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side = 'joueur') {
  const d = (mode === 'conquete' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['eau', 'neige'], sorcierCouleurs: ['eau', 'neige'], pvp: mode === 'pvp', rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of [d.joueur, d.sorcier]) Object.assign(camp, { or: 50, manaChoixEnAttente: false, main: [], deck: [] });
  return d;
}
function lancer(d, mode, side, id, lane = null, cible = null, ouvrirReponse = false) {
  return mode === 'conquete' ? rpgMobaLancerMagie(d, side, id, cible, lane, null, { ouvrirReponse })
    : mode === 'pvp' ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: id, cibleId: cible })
      : rpgLancerMagie(d, side, id, cible);
}

for (const mode of ['duel', 'pvp', 'conquete']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : aucune des 42 sorcelleries ne part pendant le tour adverse, même en réponse`, () => {
    for (const carte of RPG_MAGIE_CARDS) for (const phase of ['principale', 'blocage', 'fin']) {
      const d = partie(mode, autre(side));
      d[side].main = [carte.id]; d.phase = phase;
      if (phase === 'blocage') d.combatDeclare = { cote: autre(side), attaquants: [], ciblesAttaque: {} };
      if (phase === 'fin') d.finDeTour = { cote: autre(side) };
      d.fenetreReponse = phase !== 'principale';
      d.magieGratuite = { cote: side };
      const avant = JSON.stringify(d);
      const r = lancer(d, mode, side, carte.id);
      assert.equal(r.ok, false, `${carte.id} / ${phase}`);
      assert.equal(JSON.stringify(d), avant, `${carte.id} : refus sans perte de carte, or, PV ni effet`);
    }
  });
}
