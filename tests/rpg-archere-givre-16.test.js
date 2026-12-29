import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgReglerHasard, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const ARCHERE = 'archere-viking-du-givre';
const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba, side) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', joueurCouleurs: ['neige'], sorcierCouleurs: ['neige'], lignes: !moba, rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, side, carte, slot) {
  d.tour = side; d[side].main = [carte]; d[side].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[side] = false;
  // En Conquête, les indices suivent les cinq cases physiques du plateau.
  const res = d.moba ? rpgMobaJouerCreature(d, side, carte, slot < 2 ? 'left' : slot === 2 ? 'center' : 'right', slot < 2 ? slot : slot === 2 ? 0 : slot - 3)
    : rpgJouerCreature(d, side, carte, null, { emplacement: slot });
  assert.ok(res.ok, `${carte} ${side} slot ${slot}: ${JSON.stringify(res)}`);
  Object.assign(res.entite, { ready: true, malInvocation: false, tourPose: 0 });
  return res.entite;
}
function scene(moba, side) {
  const d = partie(moba, side), adv = autre(side);
  const source = poser(d, side, ARCHERE, moba ? 0 : 4);
  // Trois au front ; en Duel, la quatrième tient l'autre rangée et doit être épargnée.
  const cibles = [0, 1, 2].map(i => poser(d, adv, 'chien-du-guet', i));
  cibles.push(moba ? poser(d, adv, 'chien-du-guet', 3) : poser(d, adv, 'guetteur-corbeau', 4));
  for (const cible of cibles) Object.assign(cible, { pv: 8, pvMax: 8, def: 8, esquive: 0 });
  d.tour = side; d.joueur.main = []; d.sorcier.main = [];
  return { d, source, cibles, adv };
}
function salve(mode, d, side, source) {
  const zone = mode === 'Conquête' ? rpgMobaChoixActivation(d, side, source.id)[0].zone
    : { forme: 'rangee', camp: autre(side), ligne: 'front' };
  const res = mode === 'Conquête' ? rpgMobaActiverCapacite(d, side, source.id, { cibleId: null, zone })
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: source.id, zone })
      : rpgActiverCapacite(d, side, source.id, null, { zone });
  assert.ok(res.ok, JSON.stringify(res));
  if (d.effetCreatureEnAttente) {
    const suite = d.moba ? rpgMobaPasserEffetCreature(d, autre(side)) : rpgResoudreEffetCreatureEnAttente(d, autre(side));
    assert.ok(suite.ok, JSON.stringify(suite));
  }
}

test('fiche : À distance conservé, Attaque ciblée retirée, gel à 16 % au combat et dans la Salve', () => {
  const carte = cardById(ARCHERE);
  assert.equal(carte.distance, true);
  assert.equal(carte.coupRapide, undefined);
  assert.equal(carte.gelCombatChance, .16);
  assert.equal(carte.activation.effet.gelChance, .16);
  assert.doesNotMatch(carte.text, /Attaque ciblée|8 %/);
  assert.match(carte.text, /16 %/);
  assert.match(texteActivation(carte), /16 % de chances de geler chacune/);
  assert.ok(!pastillesPourCarte(carte).some(p => p.cle === 'coupRapide'));
});

for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) for (const [jet, gele] of [[.159, true], [.16, false]]) {
  test(`${moba ? 'Conquête' : 'Duel'} ${side} : gel de combat au seuil ${jet}`, () => {
    const { d, source, cibles } = scene(moba, side);
    rpgReglerHasard(d, () => jet);
    const declaration = moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, source.id, cibles[0].id)
      : rpgDeclarerAttaqueIndividuelleClassique(d, side, source.id, cibles[0].id);
    assert.ok(declaration.ok, JSON.stringify(declaration));
    const res = moba ? rpgMobaResoudreAttaqueIndividuelle(d, side) : rpgResoudreAttaqueIndividuelleClassique(d, side);
    assert.ok(res.ok, JSON.stringify(res));
    assert.equal(cibles[0].gelToursRestants > 0, gele);
  });
}
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  for (const [jet, gele] of [[.159, true], [.16, false]]) test(`${mode} ${side} : Salve, seuil ${jet}, uniquement la rangée choisie`, () => {
    const { d, source, cibles } = scene(mode === 'Conquête', side);
    rpgReglerHasard(d, () => jet);
    salve(mode, d, side, source);
    // Conquête n'a qu'une rangée par camp : les quatre cibles y sont.
    const touchee = i => i < 3 || mode === 'Conquête';
    cibles.forEach((cible, i) => {
      assert.equal(cible.pv, touchee(i) ? 7 : 8);
      assert.equal(cible.gelToursRestants > 0, touchee(i) && gele);
    });
    assert.equal(source.gelToursRestants > 0, false);
  });
  test(`${mode} ${side} : chaque créature touchée fait son propre jet de gel`, () => {
    const { d, source, cibles } = scene(mode === 'Conquête', side);
    // Les jets de blessure ne rencontrent aucune esquive. Chaque nouveau
    // survivant blessé tire ensuite son jet propre : succès, échec, succès.
    const tires = new Set();
    rpgReglerHasard(d, () => {
      const index = cibles.findIndex((c, i) => c.pv === 7 && !tires.has(i));
      if (index < 0) return .99;
      tires.add(index);
      return index === 1 ? .16 : .159;
    });
    salve(mode, d, side, source);
    assert.equal(tires.size, mode === 'Conquête' ? 4 : 3);
    assert.deepEqual(cibles.map(c => c.gelToursRestants > 0), [true, false, true, mode === 'Conquête']);
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) test(`${mode} ${side} : aucune tentative de gel sur une créature protégée ou une case hors zone`, () => {
  const { d, source, cibles } = scene(mode === 'Conquête', side);
  cibles[1].protectionSortsContre = ['neige'];
  rpgReglerHasard(d, () => .159);
  salve(mode, d, side, source);
  assert.deepEqual(cibles.map(c => c.pv), [7, 8, 7, mode === 'Conquête' ? 7 : 8]);
  assert.deepEqual(cibles.map(c => c.gelToursRestants > 0), [true, false, true, mode === 'Conquête']);
});
