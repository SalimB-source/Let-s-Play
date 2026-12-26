import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan, rpgPeutRepondre } from '../src/games/rpgDuel.js';
import { rpgMobaChoisirEmbuscadeIA } from '../src/games/rpgMobaAI.js';
import { rpgMobaPeutEmbuscade, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature, rpgMobaJouerArmeEnScene as rpgMobaJouerArme } from './helpers/rpg-scene.js';

const parties = () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side].mana, { sable: 30, braise: 30, eau: 30, neige: 30, tenebres: 30 });
  return d;
};
const withEnemy = (d, id = 'ashigaru-des-braises') => {
  rpgFinDeTour(d);
  d.sorcier.main = [id];
  const result = rpgMobaJouerCreature(d, 'sorcier', id, 'left', 0);
  assert.ok(result.ok, JSON.stringify(result));
  rpgFinDeTour(d);
  return result.entite;
};

test('aucune Embuscade hors tour, pendant les réponses, ni sans condition', () => {
  const d = parties();
  withEnemy(d);
  d.joueur.main = ['chacal-du-seuil'];
  for (const phase of ['combat', 'fin']) {
    d.phase = phase;
    assert.equal(rpgMobaPeutEmbuscade(d, 'joueur', 'chacal-du-seuil'), false);
    assert.equal(rpgMobaJouerCreature(d, 'joueur', 'chacal-du-seuil', 'right', 0).ok, false);
  }
  d.phase = 'principale';
  d.fenetreReponse = true;
  assert.equal(rpgMobaPeutEmbuscade(d, 'joueur', 'chacal-du-seuil'), false);
  d.fenetreReponse = false;
  assert.equal(rpgMobaJouerCreature(d, 'sorcier', 'chacal-du-seuil', 'right', 0).ok, false);
  assert.equal(rpgJouerCreature(d, 'sorcier', 'chacal-du-seuil').ok, false, 'moteur également verrouillé');
  assert.equal(rpgMobaChoisirEmbuscadeIA(d, 'sorcier'), null);
  d.sorcier.main = ['chacal-du-seuil']; d.joueur.main = [];
  assert.equal(rpgPeutRepondre(d, 'sorcier'), false);
  d.sorcier.creatures = []; // condition de Chacal retirée sans toucher au plateau allié
  assert.equal(rpgMobaPeutEmbuscade(d, 'joueur', 'chacal-du-seuil'), false);
});

test('Sandales MOBA : +1/+1 pendant son tour, sans Rapidité ni réaction', () => {
  const d = parties();
  d.joueur.main = ['gardienne-des-portes-de-sable', 'sandales-de-tislit', 'cuirasse-de-sel'];
  const porteur = rpgMobaJouerCreature(d, 'joueur', 'gardienne-des-portes-de-sable', 'left', 0).entite;
  assert.ok(porteur);
  const avant = { atk: porteur.atk, def: porteur.def, pv: porteur.pv, pvMax: porteur.pvMax };
  const res = rpgMobaJouerArme(d, 'joueur', 'sandales-de-tislit', porteur.id);
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(porteur.arme?.carteId, 'sandales-de-tislit');
  assert.equal(porteur.rapidite, false);
  assert.deepEqual([porteur.atk, porteur.def, porteur.pv, porteur.pvMax], [avant.atk + 1, avant.def + 1, avant.pv + 1, avant.pvMax + 1]);
  d.moba.armesJouees.joueur = false; // Vérifier séparément le retrait du bonus à la substitution.
  assert.ok(rpgMobaJouerArme(d, 'joueur', 'cuirasse-de-sel', porteur.id).ok);
  assert.equal(porteur.atk, avant.atk);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('Sandales MOBA : aucune réponse à une attaque adverse, même sur la voie attaquée', () => {
  const d = parties();
  rpgFinDeTour(d);
  d.sorcier.main = ['gardienne-des-portes-de-sable', 'sandales-de-tislit'];
  const porteur = rpgMobaJouerCreature(d, 'sorcier', 'gardienne-des-portes-de-sable', 'left', 0).entite;
  assert.ok(porteur);
  rpgFinDeTour(d);
  d.joueur.main = ['ashigaru-des-braises'];
  const attaquant = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d); rpgFinDeTour(d);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', attaquant.id, porteur.id, 'left').ok);
  const avant = JSON.stringify(d);
  assert.equal(rpgMobaJouerArme(d, 'sorcier', 'sandales-de-tislit', porteur.id).ok, false);
  assert.equal(JSON.stringify(d), avant);
  assert.equal(rpgMobaPlacementCoherent(d), true);
});


test('moteur direct : le drapeau spécial ne permet pas de contourner les conditions', () => {
  const d = parties();
  d.joueur.main = ['cavalier-des-deux-sabres'];
  const before = JSON.stringify(d);
  assert.equal(rpgJouerCreature(d, 'joueur', 'cavalier-des-deux-sabres', null,
    { invocationSpecialeMoba: true }).ok, false);
  assert.equal(JSON.stringify(d), before);
});
