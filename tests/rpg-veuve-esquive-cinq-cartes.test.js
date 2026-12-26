import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_ELEMENTS } from '../src/games/rpgCards.js';
import { rpgReglerHasard, rpgVainqueur, rpgAttaquerCreature } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { mobaVoie } from '../src/games/rpgMoba.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

function partie(moba = false, pvp = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), modeMana: 'essai', pvp, rng: () => .5 });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const s of ['joueur', 'sorcier']) { d[s].main = []; d[s].deck = []; d[s].manaChoixEnAttente = null; d[s].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40])); }
  return d;
}
function poser(d, side, id, lane = 'left', slot = 0, sacrificeIds = []) {
  d.tour = side; d[side].main.push(id); d[side].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[side] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, lane, slot, { sacrificeIds }) : rpgJouerCreature(d, side, id, null, { sacrificeIds });
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  const enemy = side === 'joueur' ? 'sorcier' : 'joueur';
  test(`Veuve paie puis pioche ${moba ? 'MOBA' : 'duel'} ${side}`, () => {
    const d = partie(moba); d[side].deck = ['papyrus']; const avant = moba ? mobaVoie(d.moba, 'left').hp[side] : d[side].pv;
    poser(d, side, 'veuve-des-urnes');
    assert.equal(moba ? mobaVoie(d.moba, 'left').hp[side] : d[side].pv, avant - 2); assert.deepEqual(d[side].main, ['papyrus']);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`Veuve paie même si elle perd ${moba ? 'MOBA' : 'duel'} ${side}`, () => {
    const d = partie(moba); d[side].deck = ['papyrus'];
    if (moba) { const left = mobaVoie(d.moba, 'left'); left.hp[side] = 2; const right = mobaVoie(d.moba, 'right'); right.active = false; right.conqueredBy = enemy; }
    else d[side].pv = 1;
    poser(d, side, 'veuve-des-urnes'); assert.equal(rpgVainqueur(d), enemy); assert.deepEqual(d[side].main, ['papyrus']);
    if (moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  for (const jet of [0.1, 0.9]) test(`Esquive de l'attaquant contre la réplique ${jet} ${moba ? 'MOBA' : 'duel'} ${side}`, () => {
    const d = partie(moba); const cible = poser(d, enemy, 'chacal-du-seuil'); const a = poser(d, side, 'chien-du-guet');
    a.esquive = true; a.esquiveChance = .15; a.ready = true; a.malInvocation = false;
    cible.blocage = null; rpgReglerHasard(d, () => jet);
    const dec = moba ? rpgMobaDeclarerAttaqueIndividuelle(d, side, a.id, cible.id, 'left') : rpgDeclarerAttaqueIndividuelleClassique(d, side, a.id, cible.id);
    assert.ok(dec.ok, JSON.stringify(dec));
    const res = moba ? rpgMobaResoudreAttaqueIndividuelle(d, side) : rpgResoudreAttaqueIndividuelleClassique(d, side);
    assert.ok(res.ok, JSON.stringify(res)); assert.equal(d[side].creatures.some(x => x.id === a.id), jet < .15); assert.equal(d[enemy].creatures.some(x => x.id === cible.id), false);
    if (jet < .15) assert.ok(d.log.some(line => line.includes('esquive')));
  });
}
test('Esquive de l’attaquant aussi dans le combat historique', () => {
  const d = partie(); const cible = poser(d, 'sorcier', 'chacal-du-seuil'); const a = poser(d, 'joueur', 'chien-du-guet');
  a.esquive = true; a.esquiveChance = .15; a.ready = true; a.malInvocation = false; cible.blocage = null;
  rpgReglerHasard(d, () => 0); assert.ok(rpgAttaquerCreature(d, 'joueur', a.id, cible.id).ok); assert.equal(a.pv, 2);
});
for (const side of ['joueur', 'sorcier']) test(`PvP : paiement mortel réellement appliqué par le protocole ${side}`, () => {
  const d = partie(false, true); d.tour = side; d[side].pv = 2; d[side].deck = ['papyrus']; d[side].main = ['veuve-des-urnes'];
  assert.ok(rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: 'veuve-des-urnes' }).ok);
  assert.equal(rpgVainqueur(d), side === 'joueur' ? 'sorcier' : 'joueur'); assert.deepEqual(d[side].main, ['papyrus']);
});
test('MOBA : payer depuis le centre rallié touche les deux voies latérales', () => {
  const d = partie(true); d.tour = 'joueur'; const center = mobaVoie(d.moba, 'center'); center.active = false; center.conqueredBy = 'joueur'; d.moba.centerJoined = { side: 'joueur', laneId: null };
  d.joueur.main = ['veuve-des-urnes']; d.joueur.deck = ['papyrus'];
  const left = mobaVoie(d.moba, 'left').hp.joueur, right = mobaVoie(d.moba, 'right').hp.joueur;
  const r = rpgMobaJouerCreature(d, 'joueur', 'veuve-des-urnes', 'center', 0); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(mobaVoie(d.moba, 'left').hp.joueur, left - 2); assert.equal(mobaVoie(d.moba, 'right').hp.joueur, right - 2); assert.ok(rpgMobaPlacementCoherent(d));
});
test('Susanoo attaque et esquive la réplique', () => {
  const d = partie(false), cible = poser(d, 'sorcier', 'chacal-du-seuil');
  const sacrifice = poser(d, 'joueur', 'chien-du-guet'); const a = poser(d, 'joueur', 'susanoo', 'left', 0, [sacrifice.id]);
  assert.ok(a.esquive); a.ready = true; a.malInvocation = false; rpgReglerHasard(d, () => 0.05);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, cible.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').ok);
  assert.equal(a.pv, 3); assert.ok(d.log.some(l => l.includes('esquive'))); assert.ok(!d.sorcier.creatures.includes(cible));
});
test('MOBA : paiement mortel conquiert une voie même sans finir la partie', () => {
  const d = partie(true); d.joueur.deck = ['papyrus']; mobaVoie(d.moba, 'left').hp.joueur = 2;
  poser(d, 'joueur', 'veuve-des-urnes'); assert.equal(mobaVoie(d.moba, 'left').conqueredBy, 'sorcier'); assert.equal(rpgVainqueur(d), null); assert.deepEqual(d.joueur.main, ['papyrus']); assert.ok(rpgMobaPlacementCoherent(d));
});

test('Bouclier parfait utilise les animations de Bouclier en doré, en duel et MOBA', () => {
  const page = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  const moba = readFileSync(new URL('../src/games/RpgMobaBoard.jsx', import.meta.url), 'utf8');
  assert.match(page, /<EgideBouclier montant=\{entite\.bouclier \?\? 0\} lumiere=\{Boolean\(entite\.bouclierLumiere\)\}/);
  assert.match(css, /\.rpg-bouclier-egide--lumiere,\s*\.rpg-bouclier-impact--lumiere\s*\{[^}]*255, 222, 130/s);
  assert.match(moba, /bouclier: \{ montant: 1, token, lumiere: true \}/);
});
