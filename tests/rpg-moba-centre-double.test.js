import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan } from '../src/games/rpgDuel.js';
import { mobaInfliger, mobaVoie } from '../src/games/rpgMoba.js';
import { rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgMobaChoisirAttaqueIndividuelleIA } from '../src/games/rpgMobaAI.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';
import { rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('pretre-de-la-bouche');

function partie() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side].mana, { sable: 30, braise: 30, tenebres: 30, eau: 30, neige: 30 });
  return d;
}
function tour(d, side) { if (d.tour !== side) rpgFinDeTour(d); assert.equal(d.tour, side); }
function poser(d, side, id, lane, opts = {}) {
  tour(d, side); d[side].main = [id];
  const result = rpgMobaJouerCreature(d, side, id, lane, 0, opts);
  assert.ok(result.ok, JSON.stringify(result));
  return result.entite;
}
function centre(d, side) { assert.ok(mobaInfliger(d.moba, side, 'center', 15).conquered); }

for (const side of ['joueur', 'sorcier']) {
  const ennemi = side === 'joueur' ? 'sorcier' : 'joueur';
  test(`${side} : le transfert d'arrivée du centre touche chaque flanc et émet deux événements`, () => {
    const d = partie(); tour(d, side); centre(d, side);
    mobaInfliger(d.moba, ennemi, 'left', 4); mobaInfliger(d.moba, ennemi, 'right', 4);
    d[side].main = ['pretre-de-la-bouche'];
    const result = rpgMobaJouerCreature(d, side, 'pretre-de-la-bouche', 'center', 0);
    assert.ok(result.ok, JSON.stringify(result));
    for (const lane of ['left', 'right']) {
      assert.equal(mobaVoie(d.moba, lane).hp[side], 17);
      assert.equal(mobaVoie(d.moba, lane).hp[ennemi], 19);
    }
    assert.deepEqual(result.damageEvents.map((e) => e.laneId).sort(), ['left', 'right']);
    assert.deepEqual(result.healingEvents.map((e) => e.laneId).sort(), ['left', 'right']);
    assert.ok(rpgMobaPlacementCoherent(d));
  });
  for (const flank of ['left', 'right']) test(`${side} : frappe directe du centre par ${flank}`, () => {
    const d = partie(); tour(d, side); centre(d, side);
    const source = poser(d, side, 'ashigaru-des-braises', 'center');
    source.ready = true;
    assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, side, source.id, null).raison, 'voie-obligatoire');
    assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, side, source.id, null, flank).ok);
    const result = rpgMobaResoudreAttaqueIndividuelle(d, side);
    assert.ok(result.ok, JSON.stringify(result));
    assert.ok(mobaVoie(d.moba, flank).hp[ennemi] < 20);
    assert.equal(mobaVoie(d.moba, flank === 'left' ? 'right' : 'left').hp[ennemi], 20);
    assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${side} : le Défenseur central protège les deux voies contre les attaques ciblées`, () => {
    const d = partie(); tour(d, ennemi); centre(d, ennemi);
    const garde = poser(d, ennemi, 'gardienne-des-portes-de-sable', 'center');
    const attaquant = poser(d, side, 'ashigaru-des-braises', 'left');
    attaquant.ready = true; attaquant.coupRapide = true;
    assert.deepEqual(rpgMobaCiblesIndividuelles(d, side, attaquant.id), { cibles: [garde.id], directe: false });
    assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, side, attaquant.id, null).raison, 'cible');
    assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, side, attaquant.id, garde.id).ok);
  });
  test(`${side} : l'IA transmet une voie pour l'attaque depuis le centre`, () => {
    const d = partie(); tour(d, side); centre(d, side);
    const source = poser(d, side, 'ashigaru-des-braises', 'center'); source.ready = true;
    const avant = JSON.stringify(d);
    const choix = rpgMobaChoisirAttaqueIndividuelleIA(d, side);
    assert.ok(choix && ['left', 'right'].includes(choix.voie), JSON.stringify(choix));
    assert.equal(JSON.stringify(d), avant);
    assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, side, choix.attaquantId, choix.cibleId, choix.voie).ok);
  });
}

test('le brouillard de la voie choisie arrête les deux blessures de l’échange central', () => {
  const d = partie();
  const defenseur = poser(d, 'sorcier', 'gardienne-des-portes-de-sable', 'left');
  tour(d, 'joueur'); centre(d, 'joueur');
  const source = poser(d, 'joueur', 'viking-des-neiges', 'center'); source.ready = true;
  const avant = [source.pv, defenseur.pv];
  d.brouillardCombatVoies = ['left'];
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', source.id, defenseur.id, 'left').ok);
  const resultat = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.ok(resultat.ok);
  assert.deepEqual(resultat.resume.blessures, []);
  assert.deepEqual([source.pv, defenseur.pv], avant);
});

test('la conquête effective d’un flanc ne retire pas la créature centrale adverse', () => {
  const d = partie(); centre(d, 'joueur');
  const centrale = poser(d, 'joueur', 'ashigaru-des-braises', 'center');
  const attaque = poser(d, 'sorcier', 'ashigaru-des-braises', 'left');
  attaque.ready = true; attaque.coupRapide = true;
  mobaVoie(d.moba, 'left').hp.joueur = 1;
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'sorcier', attaque.id, null).ok);
  const resultat = rpgMobaResoudreAttaqueIndividuelle(d, 'sorcier');
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(mobaVoie(d.moba, 'left').active, false);
  assert.ok(d.joueur.creatures.includes(centrale));
  assert.equal(mobaVoie(d.moba, 'center').slots.joueur[0], centrale.id);
  assert.ok(rpgMobaPlacementCoherent(d));
  tour(d, 'joueur'); centrale.ready = true;
  assert.equal(rpgMobaCiblesIndividuelles(d, 'joueur', centrale.id, 'right').directe, true);
});
