import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { estDefenseur } from '../src/games/rpgDefenseur.js';
import { estCreatureBouclier } from '../src/games/rpgBouclier.js';
import { rpgBlesserCreature, rpgJouerCreature, rpgNouveauDuel, rpgPeutAttaquer } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgMobaJouerCreature, rpgMobaNouveauDuel } from '../src/games/rpgMobaLocal.js';

const deck = Array(30).fill('chien-du-guet');
function partie(moba) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id) {
  d.tour = cote; d[cote].main = [id];
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0) : rpgJouerCreature(d, cote, id, null, { emplacement: 0 });
  assert.ok(r.ok, JSON.stringify(r));
  return Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0, esquiveChance: 0 });
}
for (const moba of [false, true]) for (const id of ['gardien-viking-du-fjord', 'garde-du-trone-givre']) {
  test(`${moba ? 'Conquête' : 'Duel'} : ${id} perd Défenseur tant que sa Furie est active`, () => {
    const d = partie(moba);
    const garde = poser(d, 'joueur', id);
    const attaquant = poser(d, 'sorcier', 'chien-du-guet');
    attaquant.defenseurSuspendu = true;
    const directe = () => (moba ? rpgMobaCiblesIndividuelles(d, 'sorcier', attaquant.id, 'left') : rpgCiblesIndividuellesClassique(d, 'sorcier', attaquant.id)).directe;
    assert.equal(estDefenseur(garde), true);
    assert.equal(directe(), false);
    assert.ok(!rpgPeutAttaquer(garde));

    rpgBlesserCreature(d, 'joueur', garde.id, 1);
    assert.equal(garde.furieDeclenchee, true);
    assert.equal(estDefenseur(garde), false);
    assert.equal(estCreatureBouclier(cardById(id), garde), false, 'l’écu disparaît aussi');
    assert.equal(directe(), true, 'il ne protège plus son camp');
    assert.ok(rpgPeutAttaquer(garde), 'il peut attaquer');
    assert.ok(d.log.some((ligne) => /entre en furie : \+1\/\+0\. Elle perd Défenseur\.$/.test(ligne)));
    garde.defenseurAccorde = true;
    assert.equal(estDefenseur(garde), false, 'un Défenseur prêté est perdu aussi');
    garde.defenseurAccorde = false;

    garde.pv = garde.pvMax ?? garde.def;
    rpgBlesserCreature(d, 'sorcier', attaquant.id, 0);
    garde.furieDeclenchee = false;
    assert.equal(estDefenseur(garde), true, 'la Furie retombée rend Défenseur');
  });
}
