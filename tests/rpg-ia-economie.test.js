import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirCreatureIA } from '../src/games/rpgMobaAI.js';
import { rpgValeurEconomieIA, rpgBonusSourceOrIA } from '../src/games/rpgEconomieIA.js';
import { cardById } from '../src/games/rpgCards.js';

function partie(mode, cote, or = 2, tours = 2) {
  const deck = Array(40).fill('ashigaru-des-braises');
  const d = (mode === 'conquete' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], rng: () => .99,
  });
  Object.assign(d, { tour: cote, phase: 'principale', premierTour: false, numeroTour: tours * 2,
    mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { main: [], or, toursRevenuOr: tours, manaChoixEnAttente: false });
  return d;
}
function choisir(d, mode, cote, niveau = 'normale') {
  const avant = JSON.stringify(d);
  const coup = mode === 'conquete' ? rpgMobaChoisirCreatureIA(d, cote) : choisirCarteIA(d, cote, { ia: { niveau }, rng: () => .99 });
  assert.equal(JSON.stringify(d), avant, 'la réflexion ne modifie pas la partie');
  return coup;
}
function jouer(d, mode, cote, coup) {
  return mode === 'conquete'
    ? rpgMobaJouerCreature(d, cote, coup.id, coup.lane, coup.slot, { sacrificeIds: coup.sacrificeIds, choixCoutAuto: true })
    : rpgJouerCreature(d, cote, coup.carteId, coup.cibleId, { retourIds: coup.retourIds, emplacement: coup.emplacement });
}
for (const mode of ['duel', 'conquete']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode}/${cote} : investir tôt dans une Structure avant un petit corps`, () => {
    const d = partie(mode, cote);
    d[cote].main = ['ashigaru-des-braises', 'atelier-des-deniers-ardents'];
    const coup = choisir(d, mode, cote);
    assert.equal(coup?.carteId ?? coup?.id, 'atelier-des-deniers-ardents');
    assert.ok(jouer(d, mode, cote, coup).ok);
    assert.equal(d[cote].or, 0);
  });
  test(`${mode}/${cote} : jouer la grosse créature quand la réserve suffit`, () => {
    const d = partie(mode, cote, 8, 8);
    d[cote].main = ['atelier-des-deniers-ardents', 'ashigaru-des-braises', 'orochi', ...Array(8).fill('ashigaru-des-braises')];
    const coup = choisir(d, mode, cote);
    assert.equal(coup?.carteId ?? coup?.id, 'orochi');
    assert.ok(jouer(d, mode, cote, coup).ok);
    assert.ok(d[cote].creatures.some(e => e.carteId === 'orochi'));
  });
  test(`${mode}/${cote} : ne pas annoncer une grosse créature impayable`, () => {
    const d = partie(mode, cote, 2);
    d[cote].main = ['orochi', 'atelier-des-deniers-ardents', ...Array(8).fill('ashigaru-des-braises')];
    const coup = choisir(d, mode, cote);
    assert.equal(coup?.carteId ?? coup?.id, 'atelier-des-deniers-ardents');
    assert.ok(jouer(d, mode, cote, coup).ok);
  });
}

test('les revenus différés, la saturation et la fin de partie réduisent la priorité économique', () => {
  const d = partie('duel', 'joueur');
  const structure = cardById('atelier-des-deniers-ardents');
  const site = cardById('forge-des-monnaies-ardentes');
  const initial = rpgBonusSourceOrIA(d, 'joueur', structure);
  assert.ok(initial > rpgBonusSourceOrIA(d, 'joueur', site), 'les Heures retardent le rendement');
  d.joueur.creatures.push({ carteId: structure.id, pv: 5, siteEveille: true });
  assert.ok(rpgBonusSourceOrIA(d, 'joueur', structure) < initial);
  d.joueur.toursRevenuOr = 10;
  d.joueur.or = 8;
  assert.ok(rpgValeurEconomieIA(d, 'joueur') < initial / 4);
});

test('une menace mortelle réduit la valeur des investissements', () => {
  const d = partie('duel', 'joueur');
  d.joueur.creatures = [{ carteId: 'atelier-des-deniers-ardents', pv: 5, siteEveille: true }];
  const calme = rpgValeurEconomieIA(d, 'joueur');
  d.joueur.pv = 3;
  d.sorcier.creatures = [{ atk: 5 }];
  assert.ok(rpgValeurEconomieIA(d, 'joueur') < calme / 2);
});

for (const niveau of ['recit', 'normale', 'veilleur', 'sablier', 'oubliee']) {
  test(`${niveau} : économie tôt puis grosse créature dès que les 8 ors sont disponibles`, () => {
    const d = partie('duel', 'sorcier');
    d.sorcier.main = ['ashigaru-des-braises', 'atelier-des-deniers-ardents'];
    assert.equal(choisir(d, 'duel', 'sorcier', niveau)?.carteId, 'atelier-des-deniers-ardents');
    d.sorcier.or = 8;
    // Une structure d'un autre élément : l'Atelier renforcerait les petits corps Braise.
    d.sorcier.main = ['comptoir-des-marees', 'orochi', ...Array(8).fill('ashigaru-des-braises')];
    assert.equal(choisir(d, 'duel', 'sorcier', niveau)?.carteId, 'orochi');
  });
}
for (const mode of ['duel', 'conquete']) {
  test(`${mode} : investir aussi dans un Site légendaire producteur d’or`, () => {
    const d = partie(mode, 'sorcier', 4);
    d.sorcier.main = ['ashigaru-des-braises', 'forge-des-monnaies-ardentes', ...Array(4).fill('ashigaru-des-braises')];
    const coup = choisir(d, mode, 'sorcier');
    assert.equal(coup?.carteId ?? coup?.id, 'forge-des-monnaies-ardentes');
    assert.ok(jouer(d, mode, 'sorcier', coup).ok);
  });
}
