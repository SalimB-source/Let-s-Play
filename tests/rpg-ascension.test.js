import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import {
  RPG_ASCENSION_CARDS, RPG_DUEL_CARDS, RPG_DECK_SOLEIL_ROUGE_BASE,
  cardById, carteJouableSansTerrain, duelCardById, rpgValiderDeck,
} from '../src/games/rpgCards.js';
import {
  combinaisonsAscension,
  coutImprimeAscension,
  reserveAscensionInitiale,
  timingAscensionValide,
  validerMateriauxAscension,
} from '../src/games/rpgAscension.js';
import { rpgBlesserCreature, rpgJouerCreature, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { effetsDetailles, texteCombatIndividuel } from '../src/games/effetIcons.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';
import { invocationPossible, sacrificesInvocation } from '../src/games/rpgInvocation.js';
import { rpgCombinaisonsSacrificesIA } from '../src/games/rpgAI.js';
import { validerDeckManaEssai } from '../src/games/rpgManaEssai.js';
import { MOBA_CARTES_AUTORISEES, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';

const DRAGON = 'samourai-du-dragon-rouge';
const fiche = cardById(DRAGON);
const deck = () => Array(20).fill('ashigaru-des-braises');
const nouveau = (options = {}) => {
  const duel = rpgNouveauDuel({ joueurDeck: deck(), sorcierDeck: deck(), rng: () => .5, joueurReserveAscension: [DRAGON], sorcierReserveAscension: [DRAGON], ...options });
  duel.numeroTour = 10; // Les matériaux sont déjà disponibles dans ces scénarios.
  duel.mulliganFait = { joueur: true, sorcier: true };
  if (duel.modeMana) duel.manaEssaiDemarre = true;
  return duel;
};
const poser = (duel, id, cote = 'joueur') => {
  const tour = duel.tour;
  duel.tour = cote;
  duel[cote].invocationNormaleJouee = false;
  duel[cote].main.push(id);
  const res = rpgJouerCreature(duel, cote, id);
  duel.tour = tour;
  assert.ok(res.ok, res.raison);
  return res.entite;
};
const paire = (duel, cote = 'joueur') => ['ronin-du-soleil-rouge', 'onna-musha-des-cendres'].map((id) => poser(duel, id, cote));
const invoquer = (duel, victimes, options = {}) => rpgJouerCreature(duel, 'joueur', DRAGON, null, { sacrificeIds: victimes.map((e) => e.id), ...options });
const sansMutation = (duel, action) => {
  const avant = JSON.stringify(duel);
  const res = action();
  assert.equal(res.ok, false);
  assert.equal(JSON.stringify(duel), avant, `refus atomique : ${res.raison}`);
  return res;
};

test('Ascension : un Dragon Samouraï 7/7 avec Contre-attaque, Esquive, Défenseur et Coup critique, hors pioche', () => {
  assert.equal(RPG_ASCENSION_CARDS.length, 7);
  assert.equal(duelCardById(DRAGON), fiche);
  assert.equal(fiche.atk, 7); assert.equal(fiche.def, 7); assert.equal(fiche.contreAttaque, true); assert.ok(!fiche.overkill);
  assert.equal(fiche.esquive, true); assert.equal(fiche.defenseur, true);
  assert.deepEqual(fiche.coupCritique, { chance: 0.08, fois: 2 });
  assert.equal(fiche.typeLine, 'Créature d’Ascension — Dragon · Samouraï');
  assert.deepEqual(fiche.ascension.materiaux.map(r => r.carteId), ['ronin-du-soleil-rouge', 'onna-musha-des-cendres']);
  assert.equal(fiche.ascension.coutTotal, fiche.cost);
  assert.equal(RPG_DUEL_CARDS.some((c) => c.id === DRAGON), false);
  assert.equal(carteJouableSansTerrain(fiche), false);
  assert.equal(MOBA_CARTES_AUTORISEES.includes(DRAGON), false);
});

test('les Ascensions présentent une recette concise dans tous les aperçus', () => {
  const recettes = {
    'samourai-du-dragon-rouge': 'Ascension — Rōnin du Soleil rouge + Onna-musha des cendres. Coût total : 7.',
    'jarl-du-dernier-rempart': 'Ascension — Berserk des trois hivers + Jarl au marteau de guerre. Coût total : 8.',
    'scorpion-de-l-eclipse': 'Ascension — Scorpion du seuil + Uræus du seuil + Momie de lin. Coût total : 8.',
    'colosse-du-verre-ardent': 'Ascension — Djinn de la première étincelle + Djinn de la flamme mourante + Dune marchante. Coût total : 8.',
    'valkyrie-de-la-derniere-aurore': 'Ascension — Guerrier au bouclier rond + Gardien viking du fjord. Coût total : 5.',
    'amiral-des-abysses': 'Ascension — Raïs de la galiote + La légende du Hollandais volant. Coût total : 6.',
    'serpent-des-deux-rivages': 'Ascension — Cotre de course + La légende du Hollandais volant. Coût total : 7.',
  };
  for (const carte of RPG_ASCENSION_CARDS) {
    const attendu = recettes[carte.id];
    assert.ok(attendu, carte.id);
    for (const rendu of [carte, rpgMobaCartePourApercu(carte)]) {
      for (const texte of [rendu.text, texteCombatIndividuel(rendu), effetsDetailles(rendu).texte]) {
        assert.ok(texte.startsWith(attendu), `${carte.id} : ${texte}`);
        assert.doesNotMatch(texte, /mana|invocation normale/i, carte.id);
      }
    }
  }
});

for (const sourceType of ['attaque', 'capacite']) test(`Dragon : Esquive à 8 % face à ${sourceType}`, () => {
  for (const [jet, esquive] of [[0.0799, true], [0.08, false]]) {
    const duel = nouveau();
    const res = invoquer(duel, paire(duel)); assert.ok(res.ok, res.raison);
    const dragon = res.entite;
    let jets = 0;
    rpgReglerHasard(duel, () => { jets += 1; return jet; });
    const coup = rpgBlesserCreature(duel, 'joueur', dragon.id, 2, 'sable', null, sourceType, null, null, 'sorcier');
    assert.equal(coup.ok, true); assert.equal(coup.esquive, esquive);
    assert.equal(coup.recus, esquive ? 0 : 2); assert.equal(dragon.pv, esquive ? 7 : 5);
    assert.equal(jets, 1, 'un seul jet par effet');
  }
});

test('Dragon : Esquive ne refuse pas une capacité alliée', () => {
  const duel = nouveau(); const res = invoquer(duel, paire(duel)); assert.ok(res.ok, res.raison);
  let jets = 0;
  rpgReglerHasard(duel, () => { jets += 1; return 0; });
  const coup = rpgBlesserCreature(duel, 'joueur', res.entite.id, 2, 'braise', null, 'capacite', null, null, 'joueur');
  assert.equal(coup.esquive, false); assert.equal(res.entite.pv, 5); assert.equal(jets, 0);
});

test('chaque camp commence avec une réserve indépendante, sérialisable, jamais piochée', () => {
  const duel = nouveau({ joueurDeck: [DRAGON, ...deck()] });
  assert.deepEqual(duel.joueur.reserveAscension, [DRAGON]);
  assert.deepEqual(duel.sorcier.reserveAscension, [DRAGON]);
  assert.notEqual(duel.joueur.reserveAscension, duel.sorcier.reserveAscension);
  assert.ok(!duel.joueur.main.includes(DRAGON) && !duel.joueur.deck.includes(DRAGON));
  assert.deepEqual(JSON.parse(JSON.stringify(duel)).joueur.reserveAscension, [DRAGON]);
  assert.deepEqual(reserveAscensionInitiale([DRAGON, DRAGON, 'chien-du-guet', 'inconnue']), [DRAGON]);
  assert.deepEqual(nouveau({ joueurReserveAscension: [] }).joueur.reserveAscension, []);
});

test('aucun constructeur de paquet classique, mana-essai ou MOBA n’accepte une Ascension', () => {
  const ids = [...RPG_DECK_SOLEIL_ROUGE_BASE]; ids[0] = DRAGON;
  assert.equal(rpgValiderDeck(ids).ok, false);
  const paquet = { cardIds: ids, elements: ['braise', 'sable'] };
  assert.equal(validerDeckManaEssai(paquet).ok, false);
  assert.equal(rpgMobaValiderDeck(paquet).ok, false);
});

for (const quota of [false, true]) test(`une Ascension ne change pas le quota normal (${quota})`, () => {
  const duel = nouveau(); const victimes = paire(duel);
  duel.joueur.invocationNormaleJouee = quota;
  assert.ok(invoquer(duel, victimes).ok);
  assert.equal(duel.joueur.invocationNormaleJouee, quota);
  if (!quota) {
    duel.joueur.main.push('ashigaru-des-braises');
    assert.ok(rpgJouerCreature(duel, 'joueur', 'ashigaru-des-braises').ok, 'invocation normale encore disponible');
  }
});

test('le coût vient de l’imprimé, pas des buffs, de l’arme ou d’un champ cost forgé', () => {
  const duel = nouveau(); const victimes = paire(duel);
  Object.assign(victimes[0], { cost: 100, atk: 30, def: 30, coutBonusArme: 12 });
  assert.equal(coutImprimeAscension(victimes[0]), 3);
  assert.ok(invoquer(duel, victimes).ok);
});

for (const [libelle, transformer] of [
  ['un seul sacrifice', (d, v) => [v[0].id]],
  ['trois sacrifices', (d, v) => [...v.map((e) => e.id), poser(d, 'ashigaru-des-braises').id]],
  ['le même corps deux fois', (d, v) => [v[0].id, v[0].id]],
  ['une présence inexistante', (d, v) => [v[0].id, 'presence-absente']],
  ['une créature adverse', (d, v) => [v[0].id, poser(d, 'onna-musha-des-cendres', 'sorcier').id]],
]) test(`${libelle} : refus sans aucun sacrifice ni perte de carte`, () => {
  const duel = nouveau(); const victimes = paire(duel); const ids = transformer(duel, victimes);
  sansMutation(duel, () => rpgJouerCreature(duel, 'joueur', DRAGON, null, { sacrificeIds: ids }));
});

for (const [ids, raison] of [
  [['ronin-du-soleil-rouge', 'kenshi-de-la-forge'], 'ascension-cout'],
  [['onna-musha-des-cendres', 'onna-musha-des-cendres'], 'ascension-cout'],
  [['ronin-du-soleil-rouge', 'tengu-du-mont-ardent'], 'ascension-type'],
]) test(`${ids.join(' + ')} : le type et le total doivent être exacts`, () => {
  const duel = nouveau(); const victimes = ids.map((id) => poser(duel, id));
  assert.equal(invocationPossible(duel, 'joueur', fiche), false);
  assert.equal(sansMutation(duel, () => invoquer(duel, victimes)).raison, raison);
});

test('deux copies ne remplacent pas deux cartes nommées ; la sélection partielle garde les recettes exactes', () => {
  const duel = nouveau(); const a = poser(duel, 'ronin-du-soleil-rouge'); const b = poser(duel, 'ronin-du-soleil-rouge');
  const c = poser(duel, 'onna-musha-des-cendres');
  const variante = { ...fiche, cost: 6, ascension: { ...fiche.ascension, coutTotal: 6 } };
  assert.equal(validerMateriauxAscension(duel.joueur, variante, [a.id, b.id]).raison, 'ascension-recette');
  assert.deepEqual(combinaisonsAscension(duel.joueur, fiche, [a.id]).map((g) => g.map((e) => e.id)), [[a.id, c.id]]);
  for (const groupe of rpgCombinaisonsSacrificesIA(duel, 'joueur', fiche)) assert.ok(validerMateriauxAscension(duel.joueur, fiche, groupe.map((e) => e.id)).ok);
  assert.equal(sacrificesInvocation(fiche, duel, 'joueur', true), 2, 'une Embuscade ne supprime jamais la recette');
});

for (const [libelle, changer] of [
  ['tour adverse', (d) => { d.tour = 'sorcier'; }],
  ['phase d’attaque', (d) => { d.phase = 'attaque'; }],
  ['réponse en cours', (d) => { d.fenetreReponse = true; }],
  ['mulligan non terminé', (d) => { d.mulliganFait.joueur = false; }],
  ['effet de mort en attente', (d) => { d.destructionsEnAttente = [{ cote: 'joueur' }]; }],
  ['partie terminée', (d) => { d.fin = { gagnant: 'sorcier' }; }],
]) test(`pas d’Ascension pendant : ${libelle}`, () => {
  const duel = nouveau(); const victimes = paire(duel); changer(duel);
  assert.equal(timingAscensionValide(duel, 'joueur'), false);
  assert.equal(sansMutation(duel, () => invoquer(duel, victimes)).raison, 'ascension-timing');
});

test('aucune carte de réserve ne peut être réinvoquée sans y être encore présente', () => {
  const duel = nouveau(); const victimes = paire(duel); duel.joueur.reserveAscension = [];
  duel.joueur.main.push(DRAGON); // une main forgée ne permet pas de contourner la zone.
  assert.equal(sansMutation(duel, () => invoquer(duel, victimes)).raison, 'pas-en-reserve');
});

test('PvP : le serveur valide la réserve et les sacrifices, pour les deux sièges', () => {
  for (const cote of ['joueur', 'sorcier']) {
    const duel = nouveau({ pvp: true }); const victimes = paire(duel, cote); duel.tour = cote;
    const res = rpgPvpAppliquer(duel, cote, { type: 'jouer-carte', carteId: DRAGON, sacrificeIds: victimes.map((e) => e.id) });
    assert.ok(res.ok, res.raison); assert.deepEqual(duel[cote].reserveAscension, []);
    assert.ok(duel[cote].creatures.some((e) => e.carteId === DRAGON));
    assert.deepEqual(rpgPvpVue(duel, cote).sorcier.reserveAscension, [DRAGON], 'réserves consultables sans dévoiler la main');
  }
});

test('PvP : un total illégal n’est jamais accepté par l’arbitre', () => {
  const duel = nouveau({ pvp: true }); const victimes = [poser(duel, 'ronin-du-soleil-rouge'), poser(duel, 'kenshi-de-la-forge')];
  sansMutation(duel, () => rpgPvpAppliquer(duel, 'joueur', { type: 'jouer-carte', carteId: DRAGON, sacrificeIds: victimes.map((e) => e.id) }));
});

test('les deux plateaux ont une zone consultable ; la réserve reste accessible au doigt', () => {
  const duel = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const moba = readFileSync(new URL('../src/games/RpgMobaBoard.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-ascension.css', import.meta.url), 'utf8');
  assert.match(duel, /<ZoneReserveAscension duel=\{duel\} cote="joueur"/);
  assert.match(duel, /<ZoneReserveAscension duel=\{duel\} cote="sorcier"/);
  assert.match(moba, /<ZoneReserveAscension duel=\{duel\} cote=\{side\}/);
  assert.match(css, /rpg-battle--touch[\s\S]*?grid-area: enemy-mana/);
  assert.match(css, /rpg-battle--touch[\s\S]*?grid-area: mana/);
});


test('les sacrifices ne déclenchent pas Harakiri et l’Ascension arrive normalement', () => {
  const duel = nouveau(); const victimes = paire(duel); duel.sorcier.pv = 1;
  const res = invoquer(duel, victimes);
  assert.ok(res.ok); assert.notEqual(res.dissipe, true); assert.equal(duel.sorcier.pv, 1);
  assert.ok(victimes.every((e) => !duel.joueur.creatures.some((c) => c.id === e.id)));
  assert.ok(victimes.every((e) => duel.joueur.cimetiere.includes(e.carteId)));
  assert.ok(duel.joueur.creatures.some((e) => e.carteId === DRAGON));
  assert.deepEqual(duel.joueur.reserveAscension, []);
});
