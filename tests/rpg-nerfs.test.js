import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rpgLancerAttaque,
  rpgFinDeTour,
  rpgEstProtegee,
  rpgResoudreArriveeCiblee,
  rpgBlesserCreature,
  rpgPeutAttaquer,
  rpgChoisirAttaquants,
  rpgPeutEngagerPourMana,
  rpgEngagerPourMana,
} from '../src/games/rpgDuel.js';
import { rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgJouerArmeEnScene as rpgJouerArme } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

/** Le helper du script d'origine : chaque vérification devient un assert. */
function ok(nom, condition, detail = '') {
  assert.ok(condition, detail ? `${nom} — ${detail}` : nom);
}

function duelAvecMains(joueurIds = [], sorcierIds = []) {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
  duel.joueur.main = [...joueurIds];
  duel.sorcier.main = [...sorcierIds];
  // Le mana classique vient des terrains posés, retirés du jeu : on remplit la\n  // réserve directement, assez pour payer tout ce que les tests jouent.
  for (const camp of [duel.joueur, duel.sorcier]) {
    camp.mana = { braise: 12, eau: 12, sable: 12, neige: 12, tenebres: 12 };
  }
  return duel;
}

test('Tin Hinan', () => {
{
  const duel = duelAvecMains(['tin-hinan', 'chien-du-guet']);
  rpgJouerCreature(duel, 'joueur', 'chien-du-guet');
  const chien = duel.joueur.creatures[0];
  const atkChienAvant = chien.atk;
  const res = rpgJouerCreature(duel, 'joueur', 'tin-hinan');
  ok('pose de Tin Hinan', res.ok);
  const tin = duel.joueur.creatures.find((e) => e.carteId === 'tin-hinan');
  ok('le Chien gagne Infiltration', chien.infiltration === true && chien.infiltrationTour === true);
  ok('Tin Hinan ne gagne rien', tin.infiltration !== true, `infiltration=${tin.infiltration}`);
  ok('pas de boost de stats', chien.atk === atkChienAvant, `atk ${atkChienAvant}→${chien.atk}`);
}

// ─── 4. HEURES : compte à rebours du Guetteur ────────────────────────────────
});

test('Vipère / Bakunawa', () => {
{
  const duel = duelAvecMains(['vipere-de-verre']);
  duel.sorcier.main = ['chien-du-guet'];
  rpgJouerCreature(duel, 'sorcier', 'chien-du-guet');
  const chien = duel.sorcier.creatures[0];
  const res = rpgJouerCreature(duel, 'joueur', 'vipere-de-verre', null, { cibleDifferee: true });
  ok('pose avec désignation différée', res.ok);
  const res2 = rpgResoudreArriveeCiblee(duel, 'joueur', chien.id);
  ok('venin appliqué', res2.ok);
  ok('chien à 0 attaque', chien.atk === 0, `atk=${chien.atk}`);
  ok('interdit d\'attaque marqué', chien.empecheAttaqueToursRestants >= 1, `${chien.empecheAttaqueToursRestants}`);
}

// ─── 7. TIZIRI SANS PRODUCTION DE MANA ───────────────────────────────────────
});

test('Tiziri ne peut plus être engagée pour produire du mana', () => {
  const duel = duelAvecMains(['tiziri-du-djurdjura']);
  rpgJouerCreature(duel, 'joueur', 'tiziri-du-djurdjura');
  const tiziri = duel.joueur.creatures[0];
  const eauAvant = duel.joueur.mana.eau;
  ok('sans production de mana', !rpgPeutEngagerPourMana(duel, 'joueur', tiziri.id));
  ok('activation refusée', !rpgEngagerPourMana(duel, 'joueur', tiziri.id).ok);
  ok('réserve inchangée', duel.joueur.mana.eau === eauAvant);
  ok('Tiziri non engagée', !tiziri.attaquee);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  ok('toujours sans production au tour suivant', !rpgPeutEngagerPourMana(duel, 'joueur', tiziri.id));

// ─── 8. RÉANIMATION : cimetière → table ─────────────────────────────────────
});

test('Anqa', () => {
{
  const duel = duelAvecMains(['anqa-des-braises']);
  rpgJouerCreature(duel, 'joueur', 'anqa-des-braises');
  const anqa = duel.joueur.creatures[0];
  rpgBlesserCreature(duel, 'joueur', anqa.id, 10, ['braise']);
  const programmes = duel.joueur.retoursProgrammes;
  ok('retour programmé sur 4 tours', programmes.length === 1 && programmes[0].toursRestants === 4,
    JSON.stringify(programmes));
}
});


for (const cote of ['joueur', 'sorcier']) {
  test(`Vipère : ${cote} ne peut pas sélectionner ni attaquer avec la victime avant expiration`, () => {
    const adverse = cote === 'joueur' ? 'sorcier' : 'joueur';
    const duel = duelAvecMains();
    duel[cote].main = ['fennec-des-decombres', 'chien-du-guet'];
    const victime = rpgJouerCreature(duel, cote, 'fennec-des-decombres').entite;
quotaLibre(duel, cote);     const libre = rpgJouerCreature(duel, cote, 'chien-du-guet').entite;
    duel.tour = adverse;
    duel[adverse].main = ['vipere-de-verre'];
    assert.equal(rpgJouerCreature(duel, adverse, 'vipere-de-verre', victime.id).ok, true);
    assert.equal(victime.atk, 1, 'la victime conserve une attaque positive');
    rpgFinDeTour(duel);
    assert.equal(duel.tour, cote);
    assert.equal(victime.ready, true);
    assert.equal(rpgPeutAttaquer(victime), false);
    assert.equal(rpgPeutAttaquer(libre), true);
    // Sans défenseur, l’IA voudrait envoyer toutes les créatures disponibles.
    duel[adverse].creatures = [];
    for (const niveau of ['recit', 'normale', 'veilleur', 'sablier']) {
      assert.deepEqual(rpgChoisirAttaquants(duel, cote, { ia: { niveau } }), [libre.id]);
    }
    const avant = structuredClone(duel);
    assert.deepEqual(rpgLancerAttaque(duel, cote, [victime.id, libre.id]),
      { ok: false, raison: 'pas-pret' });
    assert.deepEqual(duel, avant, 'le refus ne modifie pas le duel');
    assert.equal(rpgLancerAttaque(duel, cote, [libre.id]).ok, true);
    rpgFinDeTour(duel);
    assert.equal(victime.empecheAttaqueToursRestants, 0);
    rpgFinDeTour(duel);
    assert.equal(rpgPeutAttaquer(victime), true);
    assert.equal(rpgLancerAttaque(duel, cote, [victime.id]).ok, true);
  });
}
