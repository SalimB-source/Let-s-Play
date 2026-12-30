import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { cardById, cardHasPrintedType, rpgValiderDeck } from '../src/games/rpgCards.js';
import { carteCorrespondMateriau, combinaisonsAscension, validerMateriauxAscension } from '../src/games/rpgAscension.js';
import { rpgJouerCreature, rpgFinDeTour, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaResoudreRecherche, rpgMobaPlacementCoherent, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';

const deck = id => RPG_DECKS_THEMATIQUES.find(d => d.id === id);
const compte = (d, id) => d.cardIds.filter(c => c === id).length;
const presences = d => d.cardIds.filter(id => ['creature', 'hero'].includes(cardById(id).kind))
  .map((carteId, i) => ({ id: `copie-${i}`, carteId, pv: cardById(carteId).def }));

for (const [id, minimum] of [['ascension-dragon', 4], ['ascension-rempart', 4], ['ascension-eclipse', 8], ['ascension-verre', 8]]) test(`${id} : tous les rôles sont représentés en plusieurs exemplaires, combinaisons pures`, () => {
  const d = deck(id), camp = { creatures: presences(d) }, avant = JSON.stringify(camp);
  // Potentiel de la liste, pas un champ illégal : on énumère les couples ou
  // triplets distincts qui pourront être réunis au fil de la partie.
  const groupes = combinaisonsAscension(camp, d.boxArt);
  assert.ok(groupes.length >= minimum, `${groupes.length} possibilités, attendu au moins ${minimum}`);
  for (const g of groupes) assert.ok(validerMateriauxAscension(camp, d.boxArt, g.map(e => e.id)).ok);
  assert.equal(JSON.stringify(camp), avant);
});


/** Répartition contrôlée d'un vrai préconstruit : aucune carte inventée ou
 * dépassant son nombre d'exemplaires ; les autres cartes restent en pioche. */
function partie(id, moba, main, cimetiere = []) {
  const d = deck(id), reste = [...d.cardIds];
  for (const c of [...main, ...cimetiere]) { const i = reste.indexOf(c); assert.ok(i >= 0, `${id} ne contient pas ${c}`); reste.splice(i, 1); }
  const p = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: d.cardIds, sorcierDeck: d.cardIds, modeMana: 'essai', rng: () => .5 });
  p.mulliganFait = { joueur: true, sorcier: true }; p.manaEssaiDemarre = true;
  p.joueur.main = [...main]; p.joueur.deck = reste; p.joueur.cimetiere = [...cimetiere];
  for (const s of ['joueur','sorcier']) p[s].manaChoixEnAttente = false;
  return p;
}
function resoudreRechercheDune(p) {
  const attente = p.moba ? p.mobaRechercheEnAttente : p.renfortChoixEnAttente;
  if (attente?.sourceCarteId !== 'dune-marchante') return;
  const choix = p.moba ? p.joueur.deck.find(id => ['Sort —', 'Sorcellerie'].some(t => (cardById(id)?.typeLine ?? '').includes(t))) : rpgCartesRenfortChoisi(p, 'joueur')[0]?.id;
  const r = p.moba ? rpgMobaResoudreRecherche(p, 'joueur', choix) : rpgResoudreRenfortChoisi(p, 'joueur', p.joueur.deck.indexOf(choix));
  assert.ok(r.ok, JSON.stringify(r));
}
function poser(p, id, lane = 'left', slot = 0, sacrificeIds = []) {
  const r = p.moba ? rpgMobaJouerCreature(p, 'joueur', id, lane, slot, { sacrificeIds }) : rpgJouerCreature(p, 'joueur', id, null, { sacrificeIds });
  assert.ok(r.ok, `${id} : ${r.raison}`); resoudreRechercheDune(p); return r.entite;
}
function tourSuivant(p) { rpgFinDeTour(p); assert.equal(p.tour, 'sorcier'); rpgFinDeTour(p); assert.equal(p.tour, 'joueur'); }
function ascension(p, id, materiaux) {
  assert.equal(p.moba ? p.moba.creaturesJouees.joueur : p.joueur.invocationNormaleJouee, true, 'quota normal déjà dépensé par une vraie pose');
  const es = materiaux.map(c => p.joueur.creatures.find(e => e.carteId === c)); assert.ok(es.every(Boolean));
  const physique = p.moba && p.moba.lanes.find(l => l.slots.joueur.includes(es[0].id));
  const e = poser(p, id, physique?.id, physique?.slots.joueur.indexOf(es[0].id), es.map(e => e.id));
  assert.ok(e); assert.equal(p.moba ? p.moba.creaturesJouees.joueur : p.joueur.invocationNormaleJouee, true);
  assert.ok(es.every(e => !p.joueur.creatures.includes(e))); assert.ok(!p.joueur.reserveAscension.includes(id));
  if (p.moba) assert.ok(rpgMobaPlacementCoherent(p));
}


for (const [theme, ascensionId] of [
  ['ascension-dragon', 'samourai-du-dragon-rouge'], ['lionne', 'samourai-du-dragon-rouge'],
  ['ascension-eclipse', 'scorpion-de-l-eclipse'],
  ['ascension-verre', 'colosse-du-verre-ardent'], ['vikings', 'valkyrie-de-la-derniere-aurore'], ['ascension-rempart', 'valkyrie-de-la-derniere-aurore'],
  ['corsaires', 'amiral-des-abysses'], ['corsaires', 'serpent-des-deux-rivages'],
  ['vikings', 'jarl-du-dernier-rempart'], ['ascension-rempart', 'jarl-du-dernier-rempart'],
]) test(`${theme} : matériaux nommés et Ascension ${ascensionId} dans la réserve`, () => {
  const d = deck(theme), carte = cardById(ascensionId);
  assert.equal(d.cardIds.length, 30); assert.ok(rpgValiderDeck(d.cardIds).ok);
  assert.deepEqual(rpgMobaValiderDeck(d), { ok: true });
  for (const role of carte.ascension.materiaux) {
    const attendu = theme.startsWith('ascension-') ? 2 : 1;
    assert.ok(compte(d, role.carteId) >= attendu, `${theme} : il faut au moins ${attendu} exemplaire(s) de ${role.carteId}`);
  }
  assert.ok(combinaisonsAscension({ creatures: presences(d) }, ascensionId).length > 0);
  assert.ok(!d.cardIds.includes(ascensionId));
  for (const creer of [rpgNouveauDuel, rpgMobaNouveauDuel]) {
    const p = creer({ joueurDeck: d.cardIds, sorcierDeck: d.cardIds, rng: () => .5 });
    assert.ok(p.joueur.reserveAscension.includes(ascensionId));
    assert.ok([...p.joueur.main, ...p.joueur.deck].every(id => !cardById(id).ascension));
  }
});

for (const moba of [false]) for (const theme of ['vikings', 'ascension-rempart']) test(`${theme} : invocation réelle de la Valkyrie (${moba ? 'MOBA' : 'Duel'})`, () => {
  const p = partie(theme, moba, ['guerrier-au-bouclier-rond', 'gardien-viking-du-fjord']);
  poser(p, 'guerrier-au-bouclier-rond'); tourSuivant(p); poser(p, 'gardien-viking-du-fjord', 'left', 1);
  ascension(p, 'valkyrie-de-la-derniere-aurore', ['guerrier-au-bouclier-rond', 'gardien-viking-du-fjord']);
});
for (const moba of [false]) test(`corsaires : invocation réelle de l’Amiral (${moba ? 'MOBA' : 'Duel'})`, () => {
  const p = partie('corsaires', moba, ['rais-de-la-galiote', 'la-vengeance-de-la-reine-anne']);
  poser(p, 'rais-de-la-galiote'); tourSuivant(p); poser(p, 'la-vengeance-de-la-reine-anne', 'left', 1);
  ascension(p, 'amiral-des-abysses', ['rais-de-la-galiote', 'la-vengeance-de-la-reine-anne']);
});

for (const moba of [false]) test(`Forge des samouraïs : invocation réelle du Dragon (${moba ? 'MOBA' : 'Duel'})`, () => {
  const p = partie('lionne', moba, ['ronin-du-soleil-rouge', 'onna-musha-des-cendres']);
  poser(p, 'ronin-du-soleil-rouge'); tourSuivant(p); poser(p, 'onna-musha-des-cendres', 'left', 1);
  ascension(p, 'samourai-du-dragon-rouge', ['ronin-du-soleil-rouge', 'onna-musha-des-cendres']);
});
