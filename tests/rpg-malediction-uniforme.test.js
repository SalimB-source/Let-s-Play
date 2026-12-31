import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, cardById } from '../src/games/rpgCards.js';
import { RPG_BOSS_CARTES } from '../src/games/rpgBossTours.js';
import { EFFET_DEFINITIONS, definitionCourtePastille, pastillesPourCarte } from '../src/games/effetIcons.js';
import { traitsCreature } from '../src/games/rpgConseilCreatures.js';
import { texteSurCarte } from '../src/games/rpgTexteCarte.js';
import { puissanceCarte } from '../src/games/rpgCardPower.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgBlesserCreature, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const sources = [...RPG_DUEL_CARDS, ...RPG_BOSS_CARTES].filter(carte => carte.malediction);
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';

for (const carte of sources) test(`${carte.id} : Malédiction sans rang, toujours -1/-0`, () => {
  assert.deepEqual(carte.malediction, { atk: 1, def: 0 });
  assert.doesNotMatch(carte.text, /Malédiction\s+\d|(?:gagnent|perdent) -2\/-0/u);
  const p = pastillesPourCarte(carte).find(p => p.cle === 'malediction');
  assert.equal(p.label, 'Malédiction');
  assert.equal(p.valeur, null);
  assert.match(definitionCourtePastille(p), /-1\/-0/);
  assert.match(texteSurCarte(carte).motsCles, /Malédiction/);
  assert.doesNotMatch(texteSurCarte(carte).motsCles, /Malédiction\s+\d/u);
});

test('le catalogue ne cache aucune autre variante, y compris dans une forme évoluée', () => {
  assert.equal(sources.length, 7);
  for (const carte of [...RPG_DUEL_CARDS, ...RPG_BOSS_CARTES]) {
    for (const forme of [carte, ...(carte.evolution?.niveaux ?? [])]) {
      if (forme.malediction) assert.deepEqual(forme.malediction, { atk: 1, def: 0 }, carte.id);
    }
  }
});

test('glossaire, conseil et évaluation ne réintroduisent pas un ancien rang', () => {
  const normale = cardById('dragon-de-la-malediction');
  const ancienne = { ...normale, malediction: { atk: 9, def: 7 } };
  assert.equal(puissanceCarte(ancienne), puissanceCarte(normale));
  assert.equal(EFFET_DEFINITIONS.malediction(9), EFFET_DEFINITIONS.malediction());
  const conseil = traitsCreature(ancienne).find(t => t.nom === 'Malédiction');
  assert.match(conseil.texte, /-1\/-0/);
  assert.doesNotMatch(conseil.texte, /9|7|\[object Object\]/);
});

function partie(mode) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: [], sorcierDeck: [], modeMana: 'essai', pvp: true, rng: () => .99,
    lignes: mode !== 'Conquête', joueurCouleurs: ['tenebres', 'braise'], sorcierCouleurs: ['tenebres', 'braise'],
  });
  Object.assign(d, { tour: 'joueur', numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true,
    mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { or: 200, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  return d;
}
function poser(d, mode, cote, carteId, slot = 0, lane = 'left') {
  d.tour = cote; d[cote].or = 200; d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const retourIds = Array(retoursAuDeckInvocation(cardById(carteId), d, cote)).fill('chien-du-guet');
  d[cote].main.push(carteId, ...retourIds);
  const resultat = mode === 'Conquête' ? rpgMobaJouerCreature(d, cote, carteId, lane, slot, { retourIds })
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId, emplacement: slot, retourIds })
      : rpgJouerCreature(d, cote, carteId, null, { emplacement: slot, retourIds });
  assert.ok(resultat.ok, JSON.stringify(resultat));
  return d[cote].creatures.find(e => e.id === resultat.entite?.id) ?? d[cote].creatures.at(-1);
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : -1 par source, cumul, portée et défense inchangés`, () => {
    const d = partie(mode), ennemi = autre(cote);
    const proche = poser(d, mode, ennemi, 'anqa-des-braises');
    const loin = poser(d, mode, ennemi, 'anqa-des-braises', mode === 'Conquête' ? 0 : 3, 'right');
    const allie = poser(d, mode, cote, 'chien-du-guet', mode === 'Conquête' ? 0 : 3, 'right');
    rpgBlesserCreature(d, ennemi, proche.id, 1);
    proche.bouclier = 1;
    const defenses = [proche.def, proche.pv, proche.pvMax];
    const source = poser(d, mode, cote, 'dragon-de-la-malediction');
    assert.equal(proche.atk, 3);
    assert.equal(loin.atk, mode === 'Conquête' ? 4 : 3);
    assert.equal(allie.atk, 2);
    assert.deepEqual([proche.def, proche.pv, proche.pvMax], defenses);
    assert.equal(proche.bouclier, 1);
    poser(d, mode, cote, 'gardien-des-sept-sceaux', 1);
    assert.equal(proche.atk, 2);
    assert.equal(loin.atk, mode === 'Conquête' ? 4 : 2);
    rpgFinDeTour(d);
    assert.equal(proche.atk, 2, 'pas de cumul à chaque recalcul');
    assert.ok(rpgBlesserCreature(d, cote, source.id, 100).ok);
    assert.equal(proche.atk, 3, 'retirer une source ne rend que 1 ATQ');
    assert.deepEqual([proche.def, proche.pv, proche.pvMax], defenses);
    assert.equal(proche.bouclier, 1);
  });

  test(`${mode} ${cote} : une sauvegarde portant l’ancien -2 est corrigée sans perdre ses blessures`, () => {
    let d = partie(mode); const ennemi = autre(cote);
    const victime = poser(d, mode, ennemi, 'anqa-des-braises');
    poser(d, mode, cote, 'dragon-de-la-malediction');
    rpgBlesserCreature(d, ennemi, victime.id, 1);
    Object.assign(victime, { atk: 2, maledictionBonus: -2 });
    const defenses = [victime.def, victime.pv, victime.pvMax];
    d = JSON.parse(JSON.stringify(d));
    poser(d, mode, cote, 'chien-du-guet', 1);
    const reprise = d[ennemi].creatures.find(e => e.id === victime.id);
    assert.equal(reprise.atk, 3);
    assert.equal(reprise.maledictionBonus, -1);
    assert.deepEqual([reprise.def, reprise.pv, reprise.pvMax], defenses);
  });
  test(`${mode} ${cote} : le Silence garde ses règles sur la source et sur la victime`, () => {
    const d = partie(mode), ennemi = autre(cote);
    const victime = poser(d, mode, ennemi, 'anqa-des-braises');
    const source = poser(d, mode, cote, 'gardien-des-sept-sceaux');
    assert.equal(victime.atk, 3);
    source.silence = true;
    rpgFinDeTour(d);
    assert.equal(victime.atk, 4, 'une source réduite au Silence ne maudit plus');
    source.silence = false;
    victime.silence = true;
    rpgFinDeTour(d);
    assert.equal(victime.atk, 4, 'une victime réduite au Silence ne reçoit pas le malus');
    victime.silence = false;
    rpgFinDeTour(d);
    assert.equal(victime.atk, 3);
    assert.deepEqual([victime.def, victime.pv, victime.pvMax], [4, 4, 4]);
  });
}

test('même une ancienne fiche avec une puissance variable ne peut retirer plus de 1 ATQ', () => {
  const carte = cardById('dragon-de-la-malediction');
  const avant = carte.malediction;
  try {
    carte.malediction = { atk: 9, def: 7 };
    const d = partie('Duel');
    const victime = poser(d, 'Duel', 'sorcier', 'anqa-des-braises');
    poser(d, 'Duel', 'joueur', carte.id);
    assert.deepEqual([victime.atk, victime.def, victime.pv, victime.pvMax], [3, 4, 4, 4]);
  } finally { carte.malediction = avant; }
});
