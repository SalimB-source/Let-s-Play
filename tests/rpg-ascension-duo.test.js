import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_TOUR_OUBLIEE_JETONS } from '../src/games/rpgTourOubliee.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { RPG_DUEL_CARDS, RPG_JETON_CARDS, cardById, jetonById } from '../src/games/rpgCards.js';
import { rpgCandidatsCoutInvocationSpeciale } from '../src/games/rpgMobaEmbuscadesImprimees.js';
import { carteCorrespondMateriau, combinaisonsAscension, libelleRecetteAscension, validerMateriauxAscension } from '../src/games/rpgAscension.js';
import { cardArt, cardArtFurie } from '../src/games/rpgCardArt.js';
import {
  cibleRespecteCoutMax,
  rpgActionsEtat,
  rpgBlesserCreature,
  rpgJouerCreature,
  rpgLancerAttaque,
  rpgResoudreArriveeCiblee,
} from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaPasserEffetCreature, rpgMobaResoudreArrivee } from '../src/games/rpgMobaLocal.js';
import { rpgCombinaisonsSacrificesIA } from '../src/games/rpgAI.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { sacrificesInvocation } from '../src/games/rpgInvocation.js';
import { rpgMobaChoisirArriveeIA } from '../src/games/rpgMobaAI.js';

const JARL = 'jarl-du-dernier-rempart', SCORPION = 'scorpion-de-l-eclipse', COLOSSE = 'colosse-du-verre-ardent';
const CONVOI = 'convoi-des-dunes', RETOUR = 'retour-des-ensevelis', CONFLUENCE = 'confluence-des-etincelles', EVEIL = 'eveil-des-dunes';

const RECETTES = {
  [JARL]: ['berserk-des-trois-hivers', 'jarl-au-marteau-de-guerre'],
  [SCORPION]: ['scorpion-du-seuil', 'ureus-du-seuil', 'momie-de-lin'],
  [COLOSSE]: ['djinn-de-la-premiere-etincelle', 'djinn-de-la-flamme-mourante', 'dune-marchante'],
};
function nouveau(moba = false, options = {}) {
  const init = moba ? rpgMobaNouveauDuel : rpgNouveauDuel;
  const d = init({ joueurDeck: Array(30).fill('viking-des-neiges'), sorcierDeck: Array(30).fill('viking-des-neiges'), rng: () => .5, ...options });
  d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const s of ['joueur', 'sorcier']) { d[s].main = []; d[s].deck = []; d[s].manaChoixEnAttente = null; }
  return d;
}
function placeLibre(d, s, pref = null) {
  const voies = [...d.moba.lanes].filter(l => l.active).sort((a, b) => Number(b.id === pref) - Number(a.id === pref));
  for (const voie of voies) { const slot = voie.slots[s].indexOf(null); if (slot >= 0) return [voie.id, slot]; }
  throw new Error('Fixture sans place');
}
function poser(d, id, s = 'joueur', pref = null) {
  const cout = cardById(id).cost;
  const victimes = Array.from({ length: cout >= 7 ? 2 : cout >= 5 ? 1 : 0 }, () => poser(d, 'viking-des-neiges', s, pref));
  const tour = d.tour; d.tour = s; d[s].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[s] = false;
  d[s].main.push(id);
  // Certaines créatures paient un coût depuis qu'elles ont une Invocation
  // spéciale : le test pose toujours la carte normalement, coût compris.
  const coutSpecial = rpgCandidatsCoutInvocationSpeciale(d, s, id)[0];
  const opts = { sacrificeIds: victimes.map(e => e.id),
    ...(coutSpecial ? { choixCoutInvocation: coutSpecial } : {}) };
  let res;
  if (d.moba) {
    const place = victimes.length ? (() => { const v = d.moba.lanes.find(l => l.slots[s].includes(victimes[0].id)); return [v.id, v.slots[s].indexOf(victimes[0].id)]; })() : placeLibre(d, s, pref);
    res = rpgMobaJouerCreature(d, s, id, ...place, opts);
  } else res = rpgJouerCreature(d, s, id, null, opts);
  d.tour = tour;
  assert.ok(res.ok, `${id}: ${res.raison}`);
  return res.entite;
}
function materiaux(d, id, s = 'joueur') { return RECETTES[id].map((c, i) => poser(d, c, s, i === 2 ? 'right' : 'left')); }
function invoquer(d, id, victimes, cible = null, opts = {}) {
  const options = { sacrificeIds: victimes.map(e => e.id), ...opts };
  if (d.moba) {
    const lane = d.moba.lanes.find(l => l.slots.joueur.includes(victimes[0].id));
    return rpgMobaJouerCreature(d, 'joueur', id, lane.id, lane.slots.joueur.indexOf(victimes[0].id), options);
  }
  return rpgJouerCreature(d, 'joueur', id, cible, options);
}
function sansMutation(d, action) { const avant = JSON.stringify(d); const r = action(); assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant, r.raison); return r; }
const permutations = (xs) => xs.length <= 1 ? [xs] : xs.flatMap((x, i) => permutations(xs.filter((_, j) => j !== i)).map(ys => [x, ...ys]));

for (const id of [JARL, SCORPION, COLOSSE]) for (const ordre of permutations(RECETTES[id].map((_, i) => i))) {
  test(`${id} : recette exacte dans l’ordre ${ordre.join(',')}`, () => {
    const d = nouveau(); const es = materiaux(d, id); const ids = ordre.map(i => es[i].id);
    assert.ok(validerMateriauxAscension(d.joueur, id, ids).ok);
    assert.equal(sacrificesInvocation(cardById(id), d, 'joueur', true), es.length);
    const quota = d.joueur.invocationNormaleJouee;
    const r = rpgJouerCreature(d, 'joueur', id, null, { sacrificeIds: ids }); assert.ok(r.ok, r.raison);
    assert.deepEqual(r.sacrificeIds, ids); assert.equal(d.joueur.invocationNormaleJouee, quota);
    assert.ok(!d.joueur.reserveAscension.includes(id));
    assert.ok(es.every(e => !d.joueur.creatures.some(v => v.id === e.id)));
  });
}

for (const [id, faux] of [
  [SCORPION, ['fennec-des-decombres', 'ureus-du-seuil', 'ureus-du-seuil']],
  [SCORPION, ['scorpion-du-seuil', 'ronin-du-soleil-rouge', 'ureus-du-seuil']],
  [COLOSSE, ['ashigaru-des-braises', 'djinn-de-la-flamme-mourante', 'dune-marchante']],
  [COLOSSE, ['djinn-de-la-premiere-etincelle', 'djinn-de-foudre', 'jarl-au-marteau-de-guerre']],
]) test(`${id} : un même total ne remplace jamais les rôles (${faux.join(', ')})`, () => {
  const d = nouveau(); const es = faux.map(c => poser(d, c));
  assert.equal(es.reduce((n, e) => n + cardById(e.carteId).cost, 0), 8);
  assert.equal(validerMateriauxAscension(d.joueur, id, es.map(e => e.id)).ok, false);
  assert.equal(combinaisonsAscension(d.joueur, id).length, 0);
  sansMutation(d, () => invoquer(d, id, es));
});

test('tous les jetons de créature ont un coût imprimé de 1 dans les catalogues', () => {
  const jetons = [...RPG_JETON_CARDS, ...RPG_TOUR_OUBLIEE_JETONS];
  assert.ok(jetons.length > 0);
  for (const jeton of jetons) {
    assert.equal(jeton.cost, 1, jeton.id);
    assert.equal(cardById(jeton.id).cost, 1, jeton.id);
    assert.equal(jetonById(jeton.id).cost, 1, jeton.id);
    assert.ok(!RPG_DUEL_CARDS.some(c => c.id === jeton.id));
  }
});

for (const moba of [false, true]) for (const [id, cartes] of [
  [JARL, ['archere-viking-du-givre', 'valkyrie-au-corbeau']],
  [COLOSSE, ['djinn-de-foudre', 'djinn-des-braises-voilees', 'dune-marchante']],
]) test(`${moba ? 'MOBA' : 'Duel'} : ${id} refuse d’autres cartes malgré un total de 8`, () => {
  const d = nouveau(moba); const es = cartes.map(c => poser(d, c));
  const ids = es.map(e => e.id);
  assert.equal(validerMateriauxAscension(d.joueur, id, ids).raison, 'ascension-recette');
  assert.equal(combinaisonsAscension(d.joueur, id).length, 0);
  assert.equal(rpgCombinaisonsSacrificesIA(d, 'joueur', cardById(id)).length, 0);
  sansMutation(d, () => invoquer(d, id, es));
});

for (const moba of [false, true]) for (const [id, cartes] of [
  [JARL, ['gardien-viking-du-fjord', 'valkyrie-au-corbeau']],
  [SCORPION, ['scorpion-du-seuil', 'ureus-du-seuil', 'rodeuse-des-tombes']],
  [COLOSSE, ['djinn-de-la-premiere-etincelle', 'djinn-de-foudre', 'dune-marchante']],
]) test(`${moba ? 'MOBA' : 'Duel'} : ${id} refuse un total incorrect malgré les bons types`, () => {
  const d = nouveau(moba); const es = cartes.map(c => poser(d, c));
  assert.equal(validerMateriauxAscension(d.joueur, id, es.map(e => e.id)).raison, 'ascension-cout');
  assert.equal(combinaisonsAscension(d.joueur, id).length, 0);
  sansMutation(d, () => invoquer(d, id, es));
});

for (const moba of [false]) test(`${moba ? 'MOBA' : 'Duel'} : un Shabti ne remplace pas les cartes nommées du Scorpion`, () => {
  const d = nouveau(moba);
  const grand = poser(d, 'lecteur-du-dernier-nom');
  const scorpion = poser(d, 'scorpion-du-seuil');
  const momie = poser(d, 'momie-de-lin');
  momie.pv = 0; rpgActionsEtat(d);
  const jeton = d.joueur.creatures.find(e => e.carteId === 'shabti');
  assert.ok(jeton && jeton.jeton);
  const es = [scorpion, jeton, grand];
  assert.equal(validerMateriauxAscension(d.joueur, SCORPION, es.map(e => e.id)).raison, 'ascension-recette');
  sansMutation(d, () => invoquer(d, SCORPION, es));
});

test('trois sacrifices : ni présence dupliquée, ni mort, ni ancienne sélection ; coûts imprimés invariants', () => {
  const d = nouveau(); const es = materiaux(d, SCORPION);
  const ids = es.map(e => e.id);
  assert.equal(validerMateriauxAscension(d.joueur, SCORPION, [ids[0], ids[1], ids[1]]).raison, 'ascension-nombre');
  assert.equal(validerMateriauxAscension(d.joueur, SCORPION, ids.slice(0, 2)).raison, 'ascension-nombre');
  Object.assign(es[1], { cost: 99, coutBonusArme: 10, atk: 25 });
  assert.ok(validerMateriauxAscension(d.joueur, SCORPION, ids).ok);
  es[2].pv = 0; sansMutation(d, () => invoquer(d, SCORPION, es));
  es[2].pv = 1; d.joueur.creatures.pop(); sansMutation(d, () => invoquer(d, SCORPION, es));
});

test('les combinaisons et l’IA réutilisent les rôles exacts, y compris une sélection partielle', () => {
  const d = nouveau(); const es = materiaux(d, SCORPION); poser(d, 'ronin-du-soleil-rouge');
  const avant = JSON.stringify(d);
  const groupes = combinaisonsAscension(d.joueur, SCORPION, [es[1].id]);
  assert.equal(groupes.length, 1); assert.equal(groupes[0].length, 3);
  assert.deepEqual(rpgCombinaisonsSacrificesIA(d, 'joueur', cardById(SCORPION)).map(g => g.map(e => e.id)), groupes.map(g => g.map(e => e.id)));
  assert.equal(JSON.stringify(d), avant);
  assert.match(libelleRecetteAscension(JARL), /Berserk des trois hivers.*Jarl au marteau de guerre.*total 8/);
  assert.match(libelleRecetteAscension(SCORPION), /Scorpion du seuil.*Uræus du seuil.*Momie de lin.*total 8/);
});

test('un hybride peut prendre un rôle, jamais deux : appariement sans dépendance à l’ordre', () => {
  const d = nouveau(); const a = poser(d, 'djinn-de-foudre'), b = poser(d, 'djinn-de-foudre');
  const c = { ascension: { nombre: 2, coutTotal: 4, materiaux: [{ element: 'sable', cout: 1 }, { element: 'braise', cout: 3 }] } };
  assert.ok(carteCorrespondMateriau(a.carteId, { element: 'braise', cout: 2 }));
  assert.ok(validerMateriauxAscension(d.joueur, c, [b.id, a.id]).ok); // Anciens coûts individuels ignorés.
  assert.equal(validerMateriauxAscension(d.joueur, c, [a.id, a.id]).ok, false);
  assert.equal(combinaisonsAscension(d.joueur, c).length, 1);
});

test('Scorpion : détruit les créatures blessées des deux camps sans toucher aux autres', () => {
  const d = nouveau(); const es = materiaux(d, SCORPION);
  const cible = poser(d, 'gardien-viking-du-fjord', 'sorcier'); const intacte = poser(d, 'viking-des-neiges', 'sorcier');
  const allie = poser(d, 'gardien-viking-du-fjord');
  rpgBlesserCreature(d, 'sorcier', cible.id, 1); rpgBlesserCreature(d, 'joueur', allie.id, 1);
  const r = invoquer(d, SCORPION, es); assert.ok(r.ok, r.raison);
  assert.ok(!d.sorcier.creatures.some(e => e.id === cible.id)); assert.ok(!d.joueur.creatures.some(e => e.id === allie.id));
  assert.ok(d.sorcier.creatures.some(e => e.id === intacte.id)); assert.equal(r.entite.defenseur, true);
});

test('Colosse : Bouclier et Défenseur, sans Contre-attaque', () => {
  const d = nouveau(); const es = materiaux(d, COLOSSE);
  const r = invoquer(d, COLOSSE, es); assert.ok(r.ok, r.raison);
  assert.equal(r.entite.bouclier, 1); assert.equal(r.entite.defenseur, true); assert.equal(r.entite.contreAttaque, false);
  assert.equal(d.renfortChoixEnAttente?.sourceCarteId, COLOSSE);
});

test('PvP : recette à trois contrôlée par l’arbitre, réserve publique et quota normal préservé', () => {
  const d = nouveau(false, { pvp: true }); const es = materiaux(d, SCORPION); d.joueur.invocationNormaleJouee = true;
  const r = rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId: SCORPION, sacrificeIds: es.map(e => e.id) });
  assert.ok(r.ok, r.raison); assert.ok(!d.joueur.reserveAscension.includes(SCORPION)); assert.equal(d.joueur.invocationNormaleJouee, true);
  assert.ok(rpgPvpVue(d, 'sorcier').sorcier.reserveAscension.includes(JARL));
});

test('les huit nouveaux arts sont de vrais JPEG 768×960, optimisés et datés ; Furie distincte', () => {
  const ids = [JARL, `${JARL}-furie`, SCORPION, COLOSSE, CONVOI, RETOUR, CONFLUENCE, EVEIL];
  const hash = id => createHash('sha256').update(readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url))).digest('hex');
  for (const id of ids) {
    const bytes = readFileSync(new URL(`../public/cards/${id}.jpg`, import.meta.url));
    assert.equal(bytes.readUInt16BE(0), 0xffd8); assert.ok(bytes.length < 260 * 1024);
    let dimensions;
    for (let i = 2; i + 9 < bytes.length;) {
      if (bytes[i] !== 0xff) { i++; continue; }
      const marker = bytes[i + 1];
      if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) { dimensions = [bytes.readUInt16BE(i + 7), bytes.readUInt16BE(i + 5)]; break; }
      i += 2 + bytes.readUInt16BE(i + 2);
    }
    assert.deepEqual(dimensions, [768, 960], id);
    assert.match(id.endsWith('-furie') ? cardArtFurie(JARL) : cardArt(id), /\.jpg\?v=/);
  }
  assert.notEqual(hash(JARL), hash(`${JARL}-furie`));
});

test('Scorpion : sa vague ne dépend pas du coût de la créature blessée', () => {
  const d = nouveau(); const es = materiaux(d, SCORPION); const cible = poser(d, 'gardien-viking-du-fjord', 'sorcier');
  rpgBlesserCreature(d, 'sorcier', cible.id, 1); Object.assign(cible, { coutBonusArme: 10, cost: 99 });
  assert.ok(invoquer(d, SCORPION, es).ok); assert.ok(!d.sorcier.creatures.some(e => e.id === cible.id));
});
