import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { EFFET_ICONE, EFFET_LIBELLES, EFFET_DEFINITIONS, EFFETS_SPRITE, pastillesPourCarte } from '../src/games/effetIcons.js';
import { capacitesDuCatalogue, carteACapacite } from '../src/games/rpgCatalogueCapacites.js';
import { frappeSansReponse } from '../src/games/rpgClairvoyance.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const NINJA = 'ninja-samourai-des-ombres';
test('la frappe sans riposte ne constitue plus une capacité, un filtre ni une icône distincte', () => {
  const c = cardById(NINJA);
  assert.equal(c.infiltration, true); assert.equal(c.frappeSansRiposte, undefined);
  assert.deepEqual(pastillesPourCarte(c).map(p => p.cle), ['infiltration', 'honneur']);
  assert.match(c.text, /sans riposte sauf face à Clairvoyance/);
  assert.match(c.text, /déclaration de sa première attaque/);
  assert.doesNotMatch(c.text, /Frappe de l’ombre/);
  for (const dictionnaire of [EFFET_ICONE, EFFET_LIBELLES, EFFET_DEFINITIONS]) assert.equal(dictionnaire.frappeSansRiposte, undefined);
  assert.doesNotMatch(EFFETS_SPRITE, /i-frappe-ombre/);
  assert.ok(!capacitesDuCatalogue(RPG_DUEL_CARDS).some(c => c.cle === 'frappeSansRiposte'));
  assert.equal(carteACapacite(c, 'infiltration'), true);
  assert.equal(carteACapacite({ ...c, frappeSansRiposte: true }, 'frappeSansRiposte'), false);
  assert.ok(RPG_DUEL_CARDS.every(c => !c.frappeSansRiposte));
});
test('un ancien champ sérialisé ne donne aucune immunité après la perte d’Infiltration', () => {
  for (const infiltration of [false, true]) for (const clairvoyance of [false, true]) {
    const a = JSON.parse(JSON.stringify({ carteId: NINJA, infiltration, frappeSansRiposte: true }));
    assert.equal(frappeSansReponse(a, { clairvoyance }), infiltration && !clairvoyance);
  }
  assert.equal(frappeSansReponse(null, {}), false);
  assert.equal(frappeSansReponse({ coupRapide: true }, { clairvoyance: true }), false, 'la Contre-attaque reste distincte des ripostes ordinaires contre Attaque ciblée');
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  function table(clairvoyance = false) {
    const moba = mode === 'Conquête';
    const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['braise', 'tenebres'], sorcierCouleurs: ['braise', 'tenebres'], modeMana: 'essai', lignes: !moba, rng: () => .99 });
    Object.assign(d, { numeroTour: 10, tour: side, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
    for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
    function poser(camp, id) {
      d.tour = camp; d[camp].main.push(id); d[camp].invocationNormaleJouee = false;
      if (moba) d.moba.creaturesJouees[camp] = false;
      const r = moba ? rpgMobaJouerCreature(d, camp, id, 'left', 0) : rpgJouerCreature(d, camp, id, null, { emplacement: 0 });
      assert.ok(r.ok, JSON.stringify(r));
      Object.assign(r.entite, { ready: true, malInvocation: false, interditePremierTour: false, atk: 2, def: 20, pv: 20, pvMax: 20 });
      return r.entite;
    }
    // Le ninja n’appartient pas au vivier Conquête : même règle sur son infiltré audité.
    const a = poser(side, moba ? 'traqueur-des-dunes-muettes' : NINJA), adv = side === 'joueur' ? 'sorcier' : 'joueur', c = poser(adv, 'chien-du-guet');
    c.clairvoyance = clairvoyance; d.tour = side;
    const declare = () => moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, c.id, 'left')
      : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: c.id })
        : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, c.id);
    const resout = () => moba ? rpgMobaResoudreAttaqueIndividuelle(d, side)
      : mode === 'PvP' ? rpgPvpAppliquer(d, adv, { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(d, side);
    return { d, a, c, declare, resout };
  }
  test(`${mode} ${side} : la première attaque garde Infiltration, pas les attaques suivantes même sur une ancienne sauvegarde`, () => {
    const { d, a, c, declare, resout } = table();
    assert.equal(a.frappeSansRiposte, undefined, 'le moteur ne crée plus le champ obsolète');
    a.frappeSansRiposte = true; // Ancienne présence provenant d’une sauvegarde.
    assert.ok(declare().ok); assert.equal(a.infiltration, false);
    assert.equal(d.combatDeclare.cibleIndividuelle.infiltrationAnnoncee, true);
    assert.ok(resout().ok); assert.equal(c.pv, 18); assert.equal(a.pv, 20);
    rpgFinDeTour(d); rpgFinDeTour(d); d.tour = side;
    assert.ok(declare().ok); assert.ok(resout().ok);
    assert.equal(c.pv, 16); assert.equal(a.pv, 18, 'le ninja reçoit désormais la riposte normale');
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${side} : Clairvoyance riposte même à la première attaque du ninja`, () => {
    const { a, c, declare, resout } = table(true);
    assert.ok(declare().ok); assert.ok(resout().ok); assert.equal(a.pv, 18); assert.equal(c.pv, 18);
  });
}
