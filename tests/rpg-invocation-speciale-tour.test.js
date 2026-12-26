import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgJouerCreature, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgInvocationSpecialeSurSonTour } from '../src/games/rpgInvocation.js';
import { rpgMobaJouerCreature, rpgMobaInvocationSpecialeDisponible } from '../src/games/rpgMobaLocal.js';
import { effetsDetailles, texteCombatIndividuel } from '../src/games/effetIcons.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

const cible = 'le-chasseur-d-ocracoke';
const autre = (c) => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false, pvp = true) {
  const deck = Array(30).fill('chien-du-guet');
  const opts = { joueurDeck: deck, sorcierDeck: deck, rng: () => .5 };
  const d = moba ? rpgMobaNouveauDuel(opts) : rpgNouveauDuel({ ...opts, pvp, modeMana: RPG_MODE_MANA_ESSAI });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  return d;
}
function preparer(moba, pvp, side) {
  const d = partie(moba, pvp);
  // Poser une victime blessée puis un Djinn chez l'adversaire et revenir au camp testé.
  if (d.tour !== side) rpgFinDeTour(d);
  d[side].main = ['gardienne-des-portes-de-sable'];
  const ami = moba ? rpgMobaJouerCreature(d, side, d[side].main[0], 'left', 0) : rpgJouerCreature(d, side, d[side].main[0]);
  assert.ok(ami.ok, JSON.stringify(ami)); ami.entite.pv--;
  rpgFinDeTour(d);
  const ennemi = autre(side); d[ennemi].main = ['le-brulot'];
  const djinn = moba ? rpgMobaJouerCreature(d, ennemi, d[ennemi].main[0], 'left', 0) : rpgJouerCreature(d, ennemi, d[ennemi].main[0]);
  assert.ok(djinn.ok, JSON.stringify(djinn)); djinn.entite.detruireFinDuTour = false;
  rpgFinDeTour(d);
  d[side].main = [cible, 'chien-du-guet'];
  return { d, ami: ami.entite, djinn: djinn.entite };
}
test('les fiches ne mentionnent plus la pose spéciale', () => {
  const c = cardById(cible);
  assert.ok(!effetsDetailles(c).pastilles.some(p => p.cle === 'reactionTourAdverse'));
  for (const text of [texteCombatIndividuel(c), rpgMobaCartePourApercu(c).text]) {
    assert.doesNotMatch(text, /Invocation spéciale/i);
  }
});




for (const moba of [false, true]) for (const side of ['sorcier']) {
  for (const fenetre of ['annonce', 'combat', 'effet', 'fin', 'aucune']) {
    test(`${moba ? 'MOBA' : 'duel'} ${side} : aucune spéciale pendant ${fenetre} adverse, même avec drapeau interne`, () => {
      const { d, ami, djinn } = preparer(moba, true, side);
      d.tour = autre(side);
      d[side].main = [cible];
      d.fenetreReponse = fenetre !== 'aucune';
      if (fenetre === 'annonce') {
        if (moba) d.mobaSortEnAttente = { cote: d.tour, carteId: 'trait-de-braise' };
        else d.annonce = { cote: d.tour, carteId: 'trait-de-braise' };
      }
      if (fenetre === 'combat') d.combatDeclare = { cote: d.tour, attaquants: [djinn.id], ciblesAttaque: {} };
      if (fenetre === 'effet') d.effetCreatureEnAttente = { cote: d.tour };
      if (fenetre === 'fin') d.finDeTour = { cote: d.tour };
      const avant = JSON.stringify(d);
      assert.equal(rpgInvocationSpecialeSurSonTour(d, side, cardById(cible)), false);
      if (moba) {
        assert.equal(rpgMobaInvocationSpecialeDisponible(d, side, cible), false);
        assert.equal(rpgMobaJouerCreature(d, side, cible, 'left', 1, { sacrificeIds: [] }).ok, false);
      } else {
        assert.equal(rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: cible }).ok, false);
      }
      assert.equal(rpgJouerCreature(d, side, cible, null, { invocationSpecialeMoba: true, sacrificeIds: [] }).ok, false);
      assert.equal(JSON.stringify(d), avant);
      assert.ok(d[side].creatures.includes(ami));
    });
  }
}
