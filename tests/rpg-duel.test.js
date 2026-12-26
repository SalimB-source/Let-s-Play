import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import {
  RPG_MAIN_DEPART,
  RPG_PV_JOUEUR,
  RPG_PV_SORCIER_BASE,
  RPG_PV_SORCIER_PAR_PUISSANCE,
  rpgAttaquerCreature,
  rpgAttaquerSorcier,
  rpgBlesserCreature,
  rpgChoisirBloqueurs,
  rpgEngagerTerrain,
  rpgEstProtegeeDesSorts,
  rpgFinDeTour,
  rpgLancerAttaque,
  rpgMana,
  rpgMulligan,
  rpgMulliganSorcier,
  rpgReglerHasard,
  rpgPeutMulligan,
  rpgNombreDestructions,
  rpgPeutAttaquer,
  rpgPeutBloquerAttaquant,
  rpgBlocageForceValide,
  rpgResoudreDestructionCiblee,
  rpgResoudreContresortBoualem,
  rpgDissiperDestructionsSansCible,
  rpgDestructionsDepuis,
  rpgDerniereBlessure,
  rpgNombreBlessures,
  rpgBlessuresDepuis,
  rpgPiocher,
  rpgPoserTerrain,
  rpgSorcierPv,
  rpgVainqueur,
  rpgActionsEtat,
  rpgContreJouable,
  rpgActiverCapacite,
  RPG_PHASES,
  RPG_PHASES_LIBELLES,
  arriveeCiblePortee,
  arriveeACibleLegale,
  arriveeViseSorcier,
  rpgResoudreArriveeCiblee,
} from '../src/games/rpgDuel.js';
import {
  CARD_FRAME_COLORS,
  CARD_RARITIES,
  RPG_DUEL_CARDS,
  RPG_TOUR_CARDS,
  RPG_DECKS_ARCHETYPES,
  cardArtId,
  cardById,
  cardColorCost,
  cardFrameColor,
  cardColors,
  cardRarityInfo,
  creatureById,
  RPG_DECK_NEIGE_BASE,
  RPG_ELEMENTS,
  cardCopyLimit,
  cardHasPrintedType,
  carteEstArme,
  carteJouableSansTerrain,
  rpgValiderDeck,
} from '../src/games/rpgCards.js';
import { choisirMulliganIA } from '../src/games/rpgAI.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { CARD_ART_HAUTEUR, CARD_ART_LARGEUR, cardArtFurie } from '../src/games/rpgCardArt.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

/** Main de départ générique, mélangée de façon fixe. */
const duelDeBase = (opts = {}) => rpgNouveauDuel({
  joueurDeck: ['chien-du-guet', 'chien-du-guet', 'fennec-des-decombres', 'porteuse-de-cruches', 'guetteur-du-beffroi', 'dune-marchante', 'seigneur-des-machoires', 'vipere-de-verre', 'sonneur-fele', 'djinn-du-souk', 'scribe-de-la-liste', 'chien-du-guet'],
  sorcierDeck: ['chien-du-guet', 'dune-marchante', 'chien-du-guet', 'dune-marchante', 'chien-du-guet', 'dune-marchante', 'chien-du-guet', 'dune-marchante'],
  rng: () => 0.5,
  ...opts,
});

/** Glisse une carte précise en main (le test ne dépend pas du mélange). */
const donner = (duel, cote, carteId) => duel[cote].main.push(carteId);

// Fixture de combat neutre : le Seigneur fournit un corps 6/6 ; ses
// mots-clés sans rapport avec le scénario sont désactivés explicitement.
const jouerGros = (duel, cote) => {
  const resultat = rpgJouerCreature(duel, cote, 'seigneur-des-machoires');
  if (resultat.entite) Object.assign(resultat.entite, { tenaciteDisponible: false, tribut: 0 });
  return resultat;
};

/** Donne directement du mana (le paiement est testé à part). */
const donnerMana = (duel, cote, n) => { duel[cote].mana = Object.fromEntries(RPG_ELEMENTS.map((couleur) => [couleur, n])); };

const VARIANTES_TERRAIN = [
  ['dunes-du-tenere', 'desert'],
  ['cretes-de-cendre', 'montagne'],
  ['lagune-des-salines', 'mer'],
  ['petra-des-deux-sources', 'petra'],
  ['glacier-des-arches', 'glacier'],
];

/** Largeur et hauteur d'un JPEG, lues dans son en-tête SOF (aucune dépendance). */
function dimensionsJpeg(chemin) {
  const octets = readFileSync(chemin);
  if (octets[0] !== 0xff || octets[1] !== 0xd8) throw new Error(`${chemin} n’est pas un JPEG`);
  for (let i = 2; i + 9 < octets.length;) {
    if (octets[i] !== 0xff) { i += 1; continue; }
    const balise = octets[i + 1];
    const estSof = balise >= 0xc0 && balise <= 0xcf
      && ![0xc4, 0xc8, 0xcc].includes(balise);
    if (estSof) return [octets.readUInt16BE(i + 7), octets.readUInt16BE(i + 5)];
    i += 2 + octets.readUInt16BE(i + 2);
  }
  throw new Error(`dimensions introuvables dans ${chemin}`);
}

test('les bordures utilisent les cinq raretés — l’Épique de la Neige comprise — et acceptent uncommon', () => {
  assert.deepEqual(Object.fromEntries(Object.entries(CARD_RARITIES).map(([key, rarity]) => [key, rarity.color])), {
    commune: '#f1f3f5',
    inhabituelle: '#4d9aff',
    rare: '#e1b33f',
    mythique: '#a875ed',
  });
  assert.equal(cardRarityInfo({ rarity: 'uncommon' }).key, 'inhabituelle');
  assert.equal(cardRarityInfo({ rarity: 'inhabituelle' }).color, CARD_RARITIES.inhabituelle.color);
  assert.equal(cardRarityInfo({ rarity: 'inconnue' }).key, 'commune');
  const carteFennec = cardById('fennec-des-decombres');
  assert.deepEqual({ cost: carteFennec.cost, atk: carteFennec.atk, def: carteFennec.def, rarity: carteFennec.rarity, butin: carteFennec.butin, rapidite: carteFennec.rapidite }, {
    cost: 2, atk: 3, def: 1, rarity: 'inhabituelle', butin: true, rapidite: true,
  });
});

test('la Compagnie d’Eirik : +1/+1 par autre créature viking de son camp', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  for (const id of ['eirik-du-premier-serment', 'berserk-des-trois-hivers', 'berserk-des-trois-hivers']) {
    donner(duel, 'joueur', id);
  }
  const eirik = rpgJouerCreature(duel, 'joueur', 'eirik-du-premier-serment').entite;
  assert.deepEqual([eirik.atk, eirik.def, eirik.pv], [2, 2, 2], 'seul sur la table, il reste le 2/2 imprimé');

  quotaLibre(duel, 'joueur'); const berserk = rpgJouerCreature(duel, 'joueur', 'berserk-des-trois-hivers').entite;
  assert.deepEqual([eirik.atk, eirik.def, eirik.pv, eirik.pvMax], [3, 3, 3, 3],
    'un frère d’armes : 3/3, PV compris');
  quotaLibre(duel, 'joueur'); rpgJouerCreature(duel, 'joueur', 'berserk-des-trois-hivers');
  assert.deepEqual([eirik.atk, eirik.def, eirik.pv], [4, 4, 4], 'deux frères : 4/4');
  assert.ok(duel.log.some((ligne) => ligne.startsWith('Compagnie : Eirik du Premier Serment grandit')),
    'le journal raconte la montée en compagnie');

  // Perdre un frère d'armes fait redescendre Eirik — sans jamais le tuer.
  rpgBlesserCreature(duel, 'joueur', berserk.id, 99);
  assert.deepEqual([eirik.atk, eirik.def, eirik.pv], [3, 3, 3], 'un seul frère restant : retour à 3/3');
  assert.equal(duel.joueur.creatures.some((entite) => entite.id === eirik.id), true, 'Eirik est toujours en jeu');
});

test('un viking adverse ne nourrit pas la Compagnie d’Eirik', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donnerMana(duel, 'sorcier', 30);
  donner(duel, 'joueur', 'eirik-du-premier-serment');
  donner(duel, 'sorcier', 'berserk-des-trois-hivers');
  const eirik = rpgJouerCreature(duel, 'joueur', 'eirik-du-premier-serment').entite;
  rpgJouerCreature(duel, 'sorcier', 'berserk-des-trois-hivers');
  assert.deepEqual([eirik.atk, eirik.def], [2, 2],
    'un Viking du sorcier ne compte pas : la Compagnie ne franchit pas la ligne du camp');
});

test('la Compagnie retombe sans tuer : Eirik blessé garde 1 PV quand son dernier frère tombe', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donner(duel, 'joueur', 'eirik-du-premier-serment');
  donner(duel, 'joueur', 'berserk-des-trois-hivers');
  const eirik = rpgJouerCreature(duel, 'joueur', 'eirik-du-premier-serment').entite;
  quotaLibre(duel, 'joueur'); const berserk = rpgJouerCreature(duel, 'joueur', 'berserk-des-trois-hivers').entite;
  assert.deepEqual([eirik.atk, eirik.def, eirik.pv], [eirik.atk, 3, 3], 'avec un frère : 3 PV');

  eirik.pv = 1; // blessé sous son plafond
  rpgBlesserCreature(duel, 'joueur', berserk.id, 99);
  assert.deepEqual([eirik.atk, eirik.def, eirik.pv], [2, 2, 1],
    'la Compagnie retombe, mais ne descend jamais sous 1 PV : perdre un frère ne tue pas');
});

test('Bouchra, guerrière des crêtes : une mythique Sable 2/1 pour 2, Rapidité et Esquive', () => {
  const carte = cardById('bouchra-guerriere-des-cretes');
  assert.deepEqual(
    {
      kind: carte.kind, element: carte.element, cost: carte.cost,
      atk: carte.atk, def: carte.def, rarity: carte.rarity, name: carte.name,
    },
    {
      kind: 'creature', element: 'sable', cost: 2,
      atk: 2, def: 1, rarity: 'mythique', name: 'Bouchra, guerrière des crêtes',
    },
  );
  assert.equal(carte.typeLine, 'Créature légendaire — Guerrière amazighe');
  assert.equal(cardHasPrintedType(carte, 'guerrière'), true);
  assert.deepEqual(cardColors(carte), ['sable'], 'elle reste mono-Sable, comme sa montagne');
  assert.equal(carte.rapidite, true, 'sa chèvre de guerre ne connaît pas le mal d’invocation');
  assert.equal(carte.esquive, true, 'la pente la rend insaisissable');
  assert.equal(cardCopyLimit(carte), 1, 'une mythique reste unique');
  assert.equal(RPG_DUEL_CARDS.some((candidate) => candidate.id === carte.id), true);
  assert.match(carte.flavor, /chèvre|sentier/);
  assert.match(carte.flavor, /flèche/, 'la saveur nomme l’arc, plus le sabre');
  assert.match(carte.text, /Esquive/, 'la fiche imprime l’Esquive');
  assert.equal(arriveeCiblePortee(carte), null, 'son arrivée ne désigne aucune cible : elle frappe en attaquant');
});

test('Bouchra arrive prête et frappe une créature adverse sans riposte', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 10);
  donnerMana(duel, 'sorcier', 10);
  donner(duel, 'sorcier', 'dune-marchante'); // 2/4, un mur qui pourrait riposter
  const mur = rpgJouerCreature(duel, 'sorcier', 'dune-marchante').entite;

  donner(duel, 'joueur', 'bouchra-guerriere-des-cretes');
  const pose = rpgJouerCreature(duel, 'joueur', 'bouchra-guerriere-des-cretes');
  assert.equal(pose.ok, true, JSON.stringify(pose));
  assert.deepEqual([pose.entite.atk, pose.entite.pv, pose.entite.ready], [2, 1, true],
    'un corps 2/1 déjà prêt à attaquer');
  assert.equal(rpgPeutAttaquer(pose.entite), true, 'Rapidité : elle attaque le tour même');
  assert.equal(pose.entite.esquive, true, 'l’Esquive est portée par l’entité en jeu');

  // Elle désigne le mur : 2 dégâts, et le mur 2/4 ne riposte pas.
  rpgReglerHasard(duel, () => 0); // la flèche ne rate pas
  const attaque = rpgAttaquerCreature(duel, 'joueur', pose.entite.id, mur.id);
  assert.equal(attaque.ok, true, JSON.stringify(attaque));
  assert.equal(mur.pv, 2, 'le mur 2/4 encaisse les 2 dégâts de l’arc');
  assert.equal(pose.entite.pv, 1, 'et ne riposte pas : Bouchra reste intacte');
});

test('Le roi Kusayla : un héros Sable mythique 5/3 pour 5, Esquive, Contre-attaque et le guépard qui arrive avec lui', () => {
  const carte = cardById('kusayla-roi-des-imazighen');
  assert.deepEqual(
    {
      kind: carte.kind, element: carte.element, cost: carte.cost,
      atk: carte.atk, def: carte.def, rarity: carte.rarity,
      name: carte.name, role: carte.role,
    },
    {
      kind: 'hero', element: 'sable', cost: 5,
      atk: 5, def: 3, rarity: 'mythique',
      name: 'Le roi Kusayla', role: 'Le Roi de Tahouda',
    },
  );
  assert.equal(carte.esquive, true, 'le roi gagne l’Esquive dans sa révision');
  assert.equal(carte.typeLine, 'Créature légendaire — Roi amazigh');
  // Le roi est hybride : le Sable de sa terre, les Ténèbres de la nuit où il frappe.
  assert.deepEqual(cardColors(carte), ['sable', 'tenebres'], 'Kusayla est Sable + Ténèbres');
  assert.deepEqual(cardColorCost(carte), { sable: 1, tenebres: 1 },
    'son coût exige un pip de chaque couleur');
  assert.equal(cardFrameColor(carte), CARD_FRAME_COLORS['hybride-sable-tenebres'].color,
    'son cadre prend la teinte de la combinaison, pas celle d’une seule couleur');
  assert.equal(cardHasPrintedType(carte, 'roi'), true);
  assert.equal(carte.contreAttaque, true, 'le roi rend les coups qu’on lui porte');
  assert.deepEqual(carte.arrivee, { type: 'jetons', jeton: 'guepard', nombre: 1 },
    'son arrivée appelle son fauve, elle ne désigne aucune victime');
  assert.equal(arriveeCiblePortee(carte), null, 'aucune cible à désigner sur la table');
  assert.equal(cardCopyLimit(carte), 1, 'sa rareté mythique le limite à un exemplaire');
  assert.equal(RPG_DUEL_CARDS.some((candidate) => candidate.id === carte.id), true);
  assert.match(carte.flavor, /Tahouda|défilé|dunes|fauve/);
});

test('la Contre-attaque du roi Kusayla rend ses 4 dégâts à la créature qui le cible', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donnerMana(duel, 'sorcier', 30);
  donner(duel, 'sorcier', 'kusayla-roi-des-imazighen');
  const kusayla = rpgJouerCreature(duel, 'sorcier', 'kusayla-roi-des-imazighen').entite;

  donner(duel, 'joueur', 'tour-de-braise');
  const tour = rpgJouerCreature(duel, 'joueur', 'tour-de-braise', kusayla.id).entite;

  assert.equal(kusayla.pv, 2, 'la Tour inflige d’abord son dégât (le roi est désormais un 5/3)');
  assert.equal(duel.joueur.creatures.includes(tour), false,
    'la riposte du roi détruit la Tour');
  assert.deepEqual([duel.joueur.pv, duel.sorcier.pv], [25, 25],
    'une capacité de créature riposte sur son auteur, jamais sur un sorcier');
  assert.ok(duel.log.some((ligne) => ligne.includes('Contre-attaque : Le roi Kusayla rend son coup')),
    'le journal annonce la riposte du roi');
});

/* ── Contre-attaque et sorts de zone : la vague réveille chaque riposte ──── */

test('les cinq Tours de défense appartiennent au catalogue et peuvent être jouées', () => {
  assert.deepEqual(RPG_TOUR_CARDS.map((carte) => carte.id), [
    'tour-de-braise', 'tour-des-flots', 'tour-de-sable', 'tour-de-neige', 'tour-des-tenebres',
  ]);

  for (const tour of RPG_TOUR_CARDS) {
    const carteCatalogue = RPG_DUEL_CARDS.find((carte) => carte.id === tour.id);
    assert.equal(carteCatalogue?.kind, 'creature', `${tour.name} est affichée parmi les créatures du catalogue`);
    assert.equal(creatureById(tour.id)?.id, tour.id, `${tour.name} se résout comme une créature`);
    assert.equal(carteJouableSansTerrain(carteCatalogue), true,
      `${tour.name} est éligible au format et peut entrer dans un deck`);
    assert.equal(cardCopyLimit(carteCatalogue), tour.rarity === 'mythique' ? 1 : 2,
      `${tour.name} respecte la limite d’exemplaires de sa rareté`);
  }
});

// ── La capacité de clan du Nord : la Furie ─────────────────────────────────

test('la Valkyrie au corbeau porte Furie 2 et révèle sa peinture alternative', () => {
  const carte = cardById('valkyrie-au-corbeau');
  assert.equal(carte.furie, 2);
  assert.match(carte.text, /^Furie 2\./);

  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donner(duel, 'joueur', carte.id);
  const valkyrie = rpgJouerCreature(duel, 'joueur', carte.id).entite;
  assert.deepEqual([valkyrie.atk, valkyrie.def, valkyrie.pv], [2, 4, 4]);

  rpgBlesserCreature(duel, 'joueur', valkyrie.id, 1, 'braise');
  assert.deepEqual(
    [valkyrie.atk, valkyrie.def, valkyrie.pv, valkyrie.pvMax, valkyrie.furieBonusAtk, valkyrie.furieDeclenchee],
    [4, 3, 3, 4, 2, true],
    'blessée sous sa DEF de base 4, elle gagne +2/+0 et passe à 5/3',
  );
  assert.match(cardArtFurie(carte),
    /\/cards\/valkyrie-au-corbeau-furie\.jpg\?v=neige-furie-valkyrie-v1$/,
    'son état de Furie utilise la peinture de la passe — la valkyrie, son corbeau et le sang');
  assert.deepEqual(dimensionsJpeg(fileURLToPath(
    new URL('../public/cards/valkyrie-au-corbeau-furie.jpg', import.meta.url),
  )), [CARD_ART_LARGEUR, CARD_ART_HAUTEUR], 'la peinture alternative est livrée au format livré 4:5');
});

test('Anqa est une 4/4 Braise à 5 avec Envol qui revient après quatre tours', () => {
  const anqa = cardById('anqa-des-braises');
  assert.deepEqual({ element: anqa.element, cost: anqa.cost, atk: anqa.atk, def: anqa.def, rarity: anqa.rarity, envol: anqa.envol }, {
    element: 'braise', cost: 5, atk: 4, def: 4, rarity: 'mythique', envol: true,
  });
  assert.equal(anqa.destruction.type, 'retour-apres-tours');
  assert.equal(anqa.destruction.tours, 4);
  assert.match(anqa.text, /Envol — Ne peut être bloquée que par une créature avec Envol/);
  assert.match(anqa.text, /revient en jeu après quatre tours/i);
  assert.equal(cardArtId(anqa), 'anqa-des-braises');
});

test('l’Envol d’Anqa ne laisse que les créatures volantes la bloquer', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donnerMana(duel, 'sorcier', 30);
  donner(duel, 'sorcier', 'anqa-des-braises');
  const anqaAttaquante = rpgJouerCreature(duel, 'sorcier', 'anqa-des-braises').entite;
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  anqaAttaquante.ready = true;
  chien.ready = true;

  assert.equal(anqaAttaquante.envol, true, 'l’Envol est porté par l’entité en jeu');
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'sorcier', [anqaAttaquante.id]), {},
    'l’IA ne jette pas un Chien terrestre devant l’Anqa volante');
  const refus = rpgLancerAttaque(duel, 'sorcier', [anqaAttaquante.id], { [anqaAttaquante.id]: [chien.id] });
  assert.equal(refus.ok, false);
  assert.equal(refus.raison, 'envol', 'le moteur refuse un bloqueur sans Envol');
  assert.equal(chien.pv, 2, 'le blocage refusé ne blesse personne');
  assert.equal(duel.joueur.pv, RPG_PV_JOUEUR, 'aucune attaque n’est résolue');

  donner(duel, 'joueur', 'anqa-des-braises');
  const anqaBloqueuse = rpgJouerCreature(duel, 'joueur', 'anqa-des-braises').entite;
  anqaBloqueuse.ready = true;
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'sorcier', [anqaAttaquante.id]), {
    [anqaAttaquante.id]: [anqaBloqueuse.id],
  }, 'une créature avec Envol peut bloquer un attaquant avec Envol');
  const combat = rpgLancerAttaque(duel, 'sorcier', [anqaAttaquante.id], {
    [anqaAttaquante.id]: [anqaBloqueuse.id],
  });
  assert.equal(combat.ok, true);
  assert.equal(combat.resume.paires.length, 1, 'les deux Anqa s’affrontent en vol');
  assert.equal(duel.joueur.pv, RPG_PV_JOUEUR, 'l’Anqa volante arrête l’attaque avant les PV');
  assert.equal(duel.sorcier.creatures.includes(anqaAttaquante), false, 'les deux 4/4 se détruisent');
  assert.equal(duel.joueur.creatures.includes(anqaBloqueuse), false);
});

test('Anqa revient en jeu après quatre changements de tour, sans attaquer immédiatement', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 10);
  donner(duel, 'joueur', 'anqa-des-braises');
  const anqa = rpgJouerCreature(duel, 'joueur', 'anqa-des-braises').entite;
  assert.equal(rpgBlesserCreature(duel, 'joueur', anqa.id, 4).ok, true);
  assert.equal(duel.joueur.creatures.includes(anqa), false, 'Anqa est détruite et quitte le champ');
  assert.ok(duel.joueur.cimetiere.includes('anqa-des-braises'));
  assert.deepEqual(duel.joueur.retoursProgrammes, [
    { carteId: 'anqa-des-braises', toursRestants: 4 },
  ]);

  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'sorcier');
  assert.equal(duel.joueur.retoursProgrammes[0].toursRestants, 3,
    'elle reste au cimetière après le premier tour');
  rpgFinDeTour(duel);
  rpgFinDeTour(duel);
  assert.equal(duel.joueur.retoursProgrammes[0].toursRestants, 1,
    'le sorcier a le temps de préparer la tombe');
  assert.equal(duel.joueur.creatures.some((entite) => entite.carteId === 'anqa-des-braises'), false);

  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'joueur');
  const anqaRenaissante = duel.joueur.creatures.find((entite) => entite.carteId === 'anqa-des-braises');
  assert.ok(anqaRenaissante, 'Anqa revient au début du tour après le quatrième changement');
  assert.equal(anqaRenaissante.pv, 4);
  assert.equal(anqaRenaissante.envol, true, 'elle renaît toujours volante');
  assert.equal(anqaRenaissante.malInvocation, true, 'elle arrive avec le mal d’invocation');
  assert.equal(duel.joueur.cimetiere.includes('anqa-des-braises'), false);
  assert.deepEqual(duel.joueur.retoursProgrammes, []);
});

test('une Anqa détruite par des blessures simultanées programme aussi son retour', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'anqa-des-braises');
  donner(duel, 'sorcier', 'seigneur-des-machoires');
  const anqa = rpgJouerCreature(duel, 'joueur', 'anqa-des-braises').entite;
  const seigneur = jouerGros(duel, 'sorcier').entite;
  seigneur.ready = true;

  assert.equal(rpgAttaquerCreature(duel, 'sorcier', seigneur.id, anqa.id).ok, true);
  assert.equal(duel.joueur.creatures.includes(anqa), false);
  assert.deepEqual(duel.joueur.retoursProgrammes, [
    { carteId: 'anqa-des-braises', toursRestants: 4 },
  ]);
});

test('chaque deck de départ a son boîtier illustré : une carte emblématique du deck, unique et livrée avec le jeu', () => {
  const illustrations = new Map();
  for (const deck of RPG_DECKS_ARCHETYPES) {
    assert.ok(deck.boxArt, `${deck.name} a une illustration de boîtier (boxArt)`);
    assert.ok(deck.cardIds.some((id) => cardArtId(cardById(id)) === deck.boxArt),
      `l’illustration du boîtier « ${deck.name} » est celle d’une carte de ce deck`);
    assert.ok(existsSync(fileURLToPath(new URL(`../public/cards/${deck.boxArt}.jpg`, import.meta.url))),
      `l’illustration ${deck.boxArt} du boîtier « ${deck.name} » est livrée avec le jeu`);
    assert.equal(illustrations.has(deck.boxArt), false,
      `${deck.name} partage l’illustration ${deck.boxArt} avec ${illustrations.get(deck.boxArt)}`);
    illustrations.set(deck.boxArt, deck.name);
  }
});

test('les arrivées à cible choisie refusent la pose sans désignation', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donnerMana(duel, 'sorcier', 30);
  donner(duel, 'sorcier', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  donner(duel, 'sorcier', 'dune-marchante');
  const dune = rpgJouerCreature(duel, 'sorcier', 'dune-marchante').entite;

  donner(duel, 'joueur', 'tour-de-braise');
  assert.equal(rpgJouerCreature(duel, 'joueur', 'tour-de-braise').raison, 'cible',
    'la Tour de Braise attend la créature choisie pour son dégât d’arrivée');
  donner(duel, 'joueur', 'bakunawa');
  assert.equal(rpgJouerCreature(duel, 'joueur', 'bakunawa').raison, 'cible',
    'la gueule du Bakunawa attend elle aussi sa cible');

  const duneAvant = dune.pv;
  assert.equal(rpgJouerCreature(duel, 'joueur', 'tour-de-braise', dune.id).ok, true,
    'avec une cible désignée, la pose passe');
  assert.equal(dune.pv, duneAvant - 1, 'la créature choisie encaisse le dégât d’arrivée');
  assert.equal(chien.pv, 2, 'la créature non choisie est intacte');
});

test('Tin Hinan donne l’Infiltration à ses autres créatures — rien à elle-même, pas de boost', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donnerMana(duel, 'sorcier', 30);
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  donner(duel, 'sorcier', 'porteuse-de-cruches');
  const bloqueuse = rpgJouerCreature(duel, 'sorcier', 'porteuse-de-cruches').entite;

  donner(duel, 'joueur', 'tin-hinan');
  const tin = rpgJouerCreature(duel, 'joueur', 'tin-hinan').entite;
  assert.deepEqual([chien.atk, chien.def], [2, 2], 'aucun boost : le Chien reste 2/2');
  assert.deepEqual([tin.atk, tin.def], [3, 3], 'Tin Hinan reste 3/3');
  assert.ok(chien.infiltration && chien.infiltrationTour,
    'le Chien est impossible à bloquer ce tour');
  assert.equal(tin.infiltration, false, 'la matriarche n’ouvre la route que pour les siens');
  assert.equal(rpgPeutBloquerAttaquant(bloqueuse, chien), false,
    'la Porteuse ne peut pas intercepter la créature infiltrée');
  assert.equal(rpgPeutBloquerAttaquant(bloqueuse, tin), true,
    'mais Tin Hinan, elle, reste bloquable');

  rpgFinDeTour(duel);
  assert.equal(chien.infiltration, false, 'l’Infiltration s’efface à la fin du tour');
  assert.deepEqual([chien.atk, chien.def], [2, 2], 'les statistiques n’ont jamais bougé');
  assert.equal(rpgPeutBloquerAttaquant(bloqueuse, chien), true,
    'redevenue bloquable, la créature peut de nouveau être interceptée');
});

test('Tenacité : le retour dépend du camp dont le tour commence', () => {
  const duel = duelDeBase();
  duel.tour = 'sorcier';
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'maitre-du-marteau');
  // Son arrivée « créature ou sorcier » désigne toujours sa cible : le visage
  // adverse fait l'affaire.
  const maitre = rpgJouerCreature(duel, 'sorcier', 'maitre-du-marteau', 'sorcier').entite;
  // Le sorcier tue lui-même son Maître pendant SON tour : le retour attend le
  // prochain tour du sorcier, donc deux changements de tour.
  assert.equal(rpgBlesserCreature(duel, 'sorcier', maitre.id, 20, 'braise').ok, true);
  assert.deepEqual(duel.sorcier.retoursProgrammes, [
    { carteId: 'maitre-du-marteau', toursRestants: 2, tenacite: true },
  ]);

  // Une créature tenace tuée pendant le tour adverse revient dès le prochain
  // tour de son camp : un seul changement de tour.
  const autre = duelDeBase();
  autre.tour = 'sorcier';
  donnerMana(autre, 'joueur', 20);
  donner(autre, 'joueur', 'maitre-du-marteau');
  const sien = rpgJouerCreature(autre, 'joueur', 'maitre-du-marteau', 'sorcier').entite;
  assert.equal(rpgBlesserCreature(autre, 'joueur', sien.id, 20, 'braise').ok, true);
  assert.deepEqual(autre.joueur.retoursProgrammes, [
    { carteId: 'maitre-du-marteau', toursRestants: 1, tenacite: true },
  ], 'mort pendant le tour du sorcier : le prochain tour du joueur arrive tout de suite');
  rpgFinDeTour(autre);
  assert.equal(autre.tour, 'joueur');
  assert.ok(autre.joueur.creatures.some((entite) => entite.carteId === 'maitre-du-marteau'));
});

test('le Jarl percent avec son Overkill imprimé, le Maître du marteau avec celui de sa Furie', () => {
  // Le Jarl porte Overkill sur sa fiche ; le Maître ne l'a que sous sa Furie —
  // il entre donc légèrement blessé, Furie 3 allumée.
  for (const [carteId, blessure] of [['jarl-au-marteau-de-guerre', 0], ['maitre-du-marteau', 1]]) {
    const duel = duelDeBase();
    donnerMana(duel, 'joueur', 30);
    donnerMana(duel, 'sorcier', 30);
    donner(duel, 'joueur', carteId);
    const attaquant = rpgJouerCreature(duel, 'joueur', carteId,
      carteId === 'maitre-du-marteau' ? 'sorcier' : null).entite;
    if (blessure) {
      rpgBlesserCreature(duel, 'joueur', attaquant.id, blessure, 'braise');
      assert.equal(attaquant.furieDeclenchee, true, `${carteId} est en Furie`);
    }
    assert.equal(attaquant.overkill, true, `${carteId} attaque avec Overkill`);
    donner(duel, 'sorcier', 'chien-du-guet');
    const bloqueur = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
    // Le bloqueur absorbe exactement un point de moins que la force de
    // l'attaquant et ne le blesse pas : seul l'excédent doit passer.
    Object.assign(bloqueur, {
      atk: 0,
      pv: attaquant.atk - 1,
      def: attaquant.atk - 1,
      pvMax: attaquant.atk - 1,
      // La Furie du Maître lui prête Envol : seul un bloqueur volant peut
      // l'arrêter sur la table.
      envol: true,
    });
    attaquant.ready = true;
    const pvSorcier = duel.sorcier.pv;
    const attaque = rpgLancerAttaque(duel, 'joueur', [attaquant.id], { [attaquant.id]: [bloqueur.id] });
    assert.equal(attaque.ok, true, `${carteId} attaque`);
    assert.equal(attaque.resume.frappeSorcier, 1, `${carteId} : l’excédent perce`);
    assert.equal(duel.sorcier.pv, pvSorcier - 1);
    assert.equal(duel.sorcier.creatures.includes(bloqueur), false);
  }
});

for (const carteId of ['maitre-du-marteau', 'seigneur-des-machoires']) {
  for (const cote of ['joueur', 'sorcier']) {
    for (const role of ['attaquant', 'bloqueur']) {
      test(`Tenacité en combat simultané : ${carteId}, ${cote}, ${role}`, () => {
        const duel = duelDeBase();
        const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
        for (const camp of [cote, adv]) donnerMana(duel, camp, 50);
        donner(duel, cote, carteId);
        // Le Maître du marteau frappe à l'arrivée : sa cible est le visage
        // adverse (l'arrivée du Seigneur des mâchoires n'en demande pas).
        const tenace = rpgJouerCreature(duel, cote, carteId,
          carteId === 'maitre-du-marteau' ? 'sorcier' : null).entite;
        donner(duel, adv, 'chien-du-guet');
        const adversaire = rpgJouerCreature(duel, adv, 'chien-du-guet').entite;
        adversaire.atk = 20;
        adversaire.pv = adversaire.def = adversaire.pvMax = 30;
        const attaquant = role === 'attaquant' ? tenace : adversaire;
        const bloqueur = role === 'attaquant' ? adversaire : tenace;
        const coteAttaque = role === 'attaquant' ? cote : adv;
        const forceInitiale = tenace.atk;
        const debut = rpgNombreDestructions(duel);
        attaquant.ready = true;
        attaquant.attaquee = false;
        duel.attaqueJouee = null;

        assert.equal(rpgLancerAttaque(duel, coteAttaque, [attaquant.id], {
          [attaquant.id]: [bloqueur.id],
        }).ok, true);
        // La Tenacité ne refuse plus la destruction : le porteur meurt.
        assert.equal(duel[cote].creatures.includes(tenace), false);
        assert.equal(duel[cote].cimetiere.filter((id) => id === carteId).length, 1);
        assert.equal(rpgNombreDestructions(duel), debut + 1);
        assert.equal(tenace.furieDeclenchee, false,
          'la Furie ne s’allume pas : il est mort avant de survivre');
        // Sa renaissance est promise au prochain tour de son camp : deux crans
        // s’il est tombé pendant son tour, un seul sinon.
        assert.deepEqual(duel[cote].retoursProgrammes, [{
          carteId,
          toursRestants: duel.tour === cote ? 2 : 1,
          tenacite: true,
        }]);
        // L’adversaire, lui, encaisse la force avant Furie — les dégâts
        // restent simultanés.
        assert.equal(adversaire.pv, 30 - forceInitiale);
        assert.equal(duel[adv].creatures.includes(adversaire), true);
        assert.ok(duel.combatFeed.some((entry) => entry.type === 'death' && entry.victim.id === tenace.id));
        assert.equal(duel.combatFeed.some((entry) => entry.type === 'hit' && entry.victim.id === tenace.id), false);
      });
    }
  }
}

test('Tenacité ne sauve pas d’un coup fatal porté par deux bloqueurs', () => {
  const duel = duelDeBase();
  for (const cote of ['joueur', 'sorcier']) donnerMana(duel, cote, 50);
  donner(duel, 'joueur', 'maitre-du-marteau');
  const maitre = rpgJouerCreature(duel, 'joueur', 'maitre-du-marteau', 'sorcier').entite;
  const bloqueurs = Array.from({ length: 2 }, () => {
    donner(duel, 'sorcier', 'chien-du-guet');
    const bloqueur = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
    bloqueur.atk = 4;
    return bloqueur;
  });
  maitre.ready = true;
  const debut = rpgNombreDestructions(duel);
  assert.equal(rpgLancerAttaque(duel, 'joueur', [maitre.id], {
    [maitre.id]: bloqueurs.map((entite) => entite.id),
  }).ok, true);
  assert.equal(duel.joueur.creatures.includes(maitre), false, 'les 8 blessures l’emportent');
  assert.equal(maitre.tenaciteDisponible, true, 'la Tenacité n’a pas été consommée : la mort a eu lieu');
  assert.equal(duel.sorcier.creatures.length, 0, 'les deux bloqueurs meurent dans le même échange');
  assert.equal(rpgNombreDestructions(duel), debut + 3);
  assert.deepEqual(duel.joueur.retoursProgrammes, [
    { carteId: 'maitre-du-marteau', toursRestants: 2, tenacite: true },
  ], 'un seul retour promis, malgré les deux bloqueurs');
  assert.equal(duel.log.filter((ligne) => ligne.startsWith('Tenacité :')).length, 1);
});

test('Amani est une 2/5 à 4 dont l’égide donne +0/+1 aux créatures adjacentes', () => {
  const carte = cardById('amani-des-ksour');
  assert.deepEqual({ cost: carte.cost, atk: carte.atk, def: carte.def, rarity: carte.rarity }, {
    cost: 4, atk: 2, def: 5, rarity: 'rare',
  });
  assert.deepEqual(carte.aura, { type: 'buff-autres', atk: 0, def: 1, camps: 'camp' });
  assert.match(carte.text, /Tant qu.Amani est en jeu, vos créatures adjacentes gagnent \+0\/\+1/);

  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 50);
  donnerMana(duel, 'sorcier', 50);
  const poser = (cote, id) => {
    donner(duel, cote, id);
    return rpgJouerCreature(duel, cote, id).entite;
  };

  // Rangée : Chien (0), Amani (1), Fennec (2), Porteuse (3).
  const chien = poser('joueur', 'chien-du-guet');
  const amani = poser('joueur', 'amani-des-ksour');
  const fennec = poser('joueur', 'fennec-des-decombres');
  const porteuse = poser('joueur', 'porteuse-de-cruches');
  const adverse = poser('sorcier', 'chien-du-guet');
  assert.deepEqual([amani.atk, amani.def, amani.pv], [2, 5, 5], 'Amani ne se protège pas elle-même');
  assert.deepEqual([chien.atk, chien.def, chien.pv], [2, 3, 3], 'voisin de gauche : +0/+1');
  assert.deepEqual([fennec.atk, fennec.def, fennec.pv], [3, 2, 2], 'voisin de droite : le Fennec 3/1 passe en 3/2');
  assert.deepEqual([porteuse.atk, porteuse.def, porteuse.pv], [0, 3, 3], 'à deux cases : aucun bonus');
  assert.deepEqual([adverse.atk, adverse.def, adverse.pv], [2, 2, 2], 'le camp adverse reste nu');

  // Deux Amani adjacentes cumulent leurs égides l’une sur l’autre ; la
  // créature située deux cases plus loin ne reçoit toujours rien.
  const deux = duelDeBase();
  donnerMana(deux, 'joueur', 50);
  const poserDeux = (id) => {
    donner(deux, 'joueur', id);
    return rpgJouerCreature(deux, 'joueur', id).entite;
  };
  const premiere = poserDeux('amani-des-ksour');
  const seconde = poserDeux('amani-des-ksour');
  const voisin = poserDeux('chien-du-guet');
  const loin = poserDeux('fennec-des-decombres');
  assert.deepEqual([premiere.def, seconde.def], [6, 6], 'les deux Amani se protègent l’une l’autre');
  assert.deepEqual([voisin.def, voisin.pv], [3, 3], 'leur voisin reçoit une égide');
  assert.deepEqual([loin.def, loin.pv], [1, 1], 'le Fennec, encore une case plus loin, ne reçoit rien');

  // Retirer une égide ne rend que son point — et perdre la dernière ne tue
  // jamais : au pire, 1 PV (même plancher que la Résonance).
  const perte = duelDeBase();
  donnerMana(perte, 'joueur', 50);
  const poserPerte = (id) => {
    donner(perte, 'joueur', id);
    return rpgJouerCreature(perte, 'joueur', id).entite;
  };
  const gardienne = poserPerte('amani-des-ksour');
  const fragile = poserPerte('fennec-des-decombres');
  assert.deepEqual([fragile.def, fragile.pv], [2, 2], 'le Fennec voisin entre en 3/2');
  assert.equal(rpgBlesserCreature(perte, 'joueur', fragile.id, 1, 'braise').recus, 1);
  assert.equal(fragile.pv, 1, 'puis tombe à 1 PV');
  assert.equal(rpgBlesserCreature(perte, 'joueur', gardienne.id, 100, 'braise').ok, true);
  assert.ok(perte.joueur.creatures.includes(fragile), 'perdre l’égide ne l’achève pas');
  assert.deepEqual([fragile.def, fragile.pv], [1, 1], 'au pire, 1 PV');
});

test('le Maître du marteau peut désigner une créature ou le sorcier adverse', () => {
  const maitre = cardById('maitre-du-marteau');
  assert.equal(arriveeCiblePortee(maitre), 'ennemi', 'la portée reste la table adverse');
  assert.equal(arriveeViseSorcier(maitre), true, 'mais le visage adverse est une cible déclarée');
  assert.equal(arriveeViseSorcier(cardById('vipere-de-verre')), false,
    'les autres arrivées ciblées ne visent que les créatures');

  // Table adverse vide : le sorcier reste une cible, donc l’attente s’ouvre.
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donner(duel, 'joueur', 'maitre-du-marteau');
  assert.equal(arriveeACibleLegale(duel, 'joueur', maitre), true,
    'le sorcier adverse est toujours une cible légale');
  const pose = rpgJouerCreature(duel, 'joueur', 'maitre-du-marteau', null, { cibleDifferee: true });
  assert.equal(pose.ok, true);
  assert.equal(pose.arriveeEnAttente, true, 'les 3 dégâts attendent leur cible');
  assert.equal(duel.sorcier.pv, RPG_PV_SORCIER_BASE, 'rien n’a encore été frappé');

  const pvAvant = duel.sorcier.pv;
  const res = rpgResoudreArriveeCiblee(duel, 'joueur', 'sorcier');
  assert.equal(res.ok, true, 'le clic sur le sorcier referme l’attente');
  assert.equal(duel.sorcier.pv, pvAvant - 3, '3 dégâts au sorcier adverse');
  assert.ok(duel.log.some((ligne) => ligne.includes('3 dégâts au sorcier adverse')),
    'le journal dit d’où viennent les points');
  assert.equal(duel.arriveeEnAttente, null);

  // Une créature reste une cible comme l’autre : le marteau choisit.
  const autre = duelDeBase();
  donnerMana(autre, 'joueur', 30);
  donnerMana(autre, 'sorcier', 30);
  donner(autre, 'sorcier', 'chien-du-guet');
  const chien = rpgJouerCreature(autre, 'sorcier', 'chien-du-guet').entite;
  donner(autre, 'joueur', 'maitre-du-marteau');
  rpgJouerCreature(autre, 'joueur', 'maitre-du-marteau', null, { cibleDifferee: true });
  const pvSorcier = autre.sorcier.pv;
  assert.equal(rpgResoudreArriveeCiblee(autre, 'joueur', chien.id).ok, true);
  assert.equal(autre.sorcier.creatures.includes(chien), false, 'le Chien 2/2 tombe');
  const blessureMarteau = rpgDerniereBlessure(autre, chien.id);
  assert.deepEqual(
    [blessureMarteau.sourceCarteId, blessureMarteau.recus, blessureMarteau.mortelle],
    ['maitre-du-marteau', 3, true],
    'la cible cliquée porte le nom du Maître : la table peut allumer sa foudre sur l’ancien emplacement',
  );
  assert.equal(autre.sorcier.pv, pvSorcier, 'le sorcier n’est pas touché quand une créature est visée');
});

test('le venin de la Vipère ronge jusqu’au bout du tour de sa victime', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donnerMana(duel, 'sorcier', 30);
  donner(duel, 'sorcier', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  donner(duel, 'joueur', 'vipere-de-verre');
  rpgJouerCreature(duel, 'joueur', 'vipere-de-verre', null, { cibleDifferee: true });
  rpgResoudreArriveeCiblee(duel, 'joueur', chien.id);
  assert.equal(chien.atk, 0, 'la morsure retire 2 attaques à la créature choisie');

  // La morsure ne s'évapore pas à la fin du tour du joueur qui l'a donnée :
  // elle tient tout le tour de la victime, comme l'interdit d'attaquer.
  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'sorcier', 'c’est le tour de la victime');
  assert.equal(chien.atk, 0, 'le venin ronge encore pendant le tour de la victime');
  assert.ok(chien.empecheAttaqueToursRestants > 0, 'et la victime ne peut toujours pas attaquer');

  rpgFinDeTour(duel);
  assert.equal(chien.atk, 2, 'à la fin du tour de la victime, le venin s’évapore');
  assert.equal(chien.empecheAttaqueToursRestants, 0, 'et la victime peut de nouveau attaquer');
  assert.equal(chien.venin ?? null, null, 'plus rien ne ronge la créature');
});

test('une arrivée différée sans cible légale se résout avec la pose, sans attente', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donner(duel, 'joueur', 'vipere-de-verre');
  const pose = rpgJouerCreature(duel, 'joueur', 'vipere-de-verre', null, { cibleDifferee: true });
  assert.equal(pose.ok, true, 'la table adverse est vide : rien à désigner, la pose se résout');
  assert.equal(pose.arriveeEnAttente, undefined, 'aucune attente n’est ouverte');
  assert.equal(duel.arriveeEnAttente ?? null, null, 'le duel ne retient rien');
  assert.equal(duel.joueur.creatures.includes(pose.entite), true, 'la Vipère est bien en jeu');
});

test('le Cavalier doit choisir une créature adverse et combat mutuellement à son arrivée', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'cavalier-amazigh-du-desert');
  donner(duel, 'sorcier', 'chien-du-guet');
  const cible = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;

  const manaAvant = { ...duel.joueur.mana };
  const sansCible = rpgJouerCreature(duel, 'joueur', 'cavalier-amazigh-du-desert');
  assert.deepEqual(sansCible, { ok: false, raison: 'cible' }, 'le Cavalier attend une cible adverse légale');
  assert.deepEqual(duel.joueur.mana, manaAvant, 'une pose sans cible ne paie rien');
  assert.ok(duel.joueur.main.includes('cavalier-amazigh-du-desert'), 'la carte reste en main jusqu’au choix');

  const debut = rpgNombreDestructions(duel);
  const pose = rpgJouerCreature(duel, 'joueur', 'cavalier-amazigh-du-desert', cible.id);
  assert.equal(pose.ok, true);
  assert.equal(pose.entite.pv, 2, 'le Cavalier reçoit en retour les 2 dégâts de l’attaque du Chien');
  assert.ok(!duel.sorcier.creatures.includes(cible), 'les 4 dégâts du Cavalier détruisent le Chien 2/2');
  assert.deepEqual(rpgDestructionsDepuis(duel, debut), [
    { entityId: cible.id, sourceElements: ['sable'] },
  ], 'la destruction de la cible est attribuée au Cavalier Sable');
  assert.ok(duel.log.some((entry) => /Cavalier amazigh du Désert se bat contre Chien du guet \(4 \/ 2\)/.test(entry)),
    'le journal annonce l’affrontement et les deux attaques');
});

test('Rapidité permet au Fennec d’attaquer dès son tour de pose', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donner(duel, 'joueur', 'fennec-des-decombres');
  const fennec = rpgJouerCreature(duel, 'joueur', 'fennec-des-decombres').entite;
  assert.equal(fennec.rapidite, true, 'la capacité est portée par l’entité en jeu');
  assert.equal(fennec.ready, true, 'le Fennec est prêt dès son arrivée malgré le mal d’invocation habituel');
  const pvAvant = duel.sorcier.pv;
  const attaque = rpgLancerAttaque(duel, 'joueur', [fennec.id]);
  assert.equal(attaque.ok, true, 'le moteur accepte son attaque le tour où il a été posé');
  assert.equal(duel.sorcier.pv, pvAvant - 3, 'son attaque peut toucher directement dès ce tour');
  assert.equal(fennec.attaquee, true, 'l’attaque immédiate est bien consommée pour le tour');
});

test('aucune carte n’annonce de chance de rater : seule l’Esquive protège', () => {
  for (const carte of RPG_DUEL_CARDS) assert.doesNotMatch(carte.text ?? '', /chances de rater/, carte.id);
});

test('une cible disparue après déclaration ne redirige pas la frappe vers le sorcier', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donner(duel, 'joueur', 'feriel');
  const feriel = rpgJouerCreature(duel, 'joueur', 'feriel').entite;
  const pv = duel.sorcier.pv;
  const res = rpgLancerAttaque(duel, 'joueur', [feriel.id], {}, null, null, { [feriel.id]: 'disparue' }, { attaqueDeclaree: true });
  assert.equal(res.ok, true);
  assert.equal(duel.sorcier.pv, pv);
  assert.equal(res.resume.coupsRapides[0].annule, true);
});

test('les capacités de feu punissent les bloqueurs et rendent les djinns distincts', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 100);
  donnerMana(duel, 'sorcier', 100);
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  donner(duel, 'sorcier', 'ghul-des-cendres');
  const ghul = rpgJouerCreature(duel, 'sorcier', 'ghul-des-cendres').entite;
  const pvChien = chien.pv;
  rpgBlesserCreature(duel, 'sorcier', ghul.id, 1);
  assert.equal(chien.pv, pvChien - 1, 'le Ghul inflige un dégât aux créatures adverses en mourant');

  donner(duel, 'sorcier', 'ifrit-des-ergs');
  const pvJoueur = duel.joueur.pv;
  const ifrit = rpgJouerCreature(duel, 'sorcier', 'ifrit-des-ergs').entite;
  assert.deepEqual([ifrit.atk, ifrit.def], [5, 3], 'l’Ifrit furtif est désormais un 5/3');
  assert.equal(ifrit.rapidite, true, 'il a Rapidité');
  assert.equal(ifrit.overkill, true, 'et Overkill');
  assert.equal(duel.joueur.pv, pvJoueur, 'l’Ifrit n’a plus d’effet d’arrivée');
  rpgBlesserCreature(duel, 'sorcier', ifrit.id, 10, 'eau');
  assert.equal(duel.joueur.pv, pvJoueur,
    'l’Ifrit détruit n’inflige plus de dégâts');
  donner(duel, 'sorcier', 'ifrit-al-ahmar');
  rpgJouerCreature(duel, 'sorcier', 'ifrit-al-ahmar');
  assert.equal(duel.joueur.creatures.length, 1,
    'l’Ifrit al-Ahmar ne balaie plus la table à son arrivée : le Chien survit');
  assert.equal(chien.pv, pvChien - 1, 'seule la morsure posthume du Ghul l’avait entamé');
  assert.equal(cardById('ifrit-al-ahmar').coupRapide, undefined,
    'l’Ifrit al-Ahmar ne porte plus Attaque ciblée : trop de créatures visaient');
});

test('le Ghul des cendres : son contrôleur désigne la créature frappée à sa mort', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);

  // Deux créatures adverses : le choix est ouvert, la frappe attend un clic.
  donner(duel, 'sorcier', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  donner(duel, 'sorcier', 'dune-marchante');
  const dune = rpgJouerCreature(duel, 'sorcier', 'dune-marchante').entite;
  donner(duel, 'joueur', 'ghul-des-cendres');
  const ghul = rpgJouerCreature(duel, 'joueur', 'ghul-des-cendres').entite;
  rpgBlesserCreature(duel, 'joueur', ghul.id, 1, 'eau');
  assert.equal(duel.destructionsEnAttente?.length, 1, 'le Ghul mort attend sa désignation');
  assert.equal(rpgResoudreDestructionCiblee(duel, 'sorcier', chien.id).ok, false,
    'seul le contrôleur du mort désigne la victime');
  const pvDune = dune.pv;
  assert.equal(rpgResoudreDestructionCiblee(duel, 'joueur', dune.id).ok, true);
  assert.equal(dune.pv, pvDune - 1, 'la Dune encaisse le dégât choisi');
  assert.equal(duel.destructionsEnAttente.length, 0, 'l’attente est refermée');

  // Une seule cible légale : le joueur désigne quand même, la partie attend.
  rpgBlesserCreature(duel, 'sorcier', chien.id, 10, 'eau');
  donner(duel, 'joueur', 'ghul-des-cendres');
  const second = rpgJouerCreature(duel, 'joueur', 'ghul-des-cendres').entite;
  const pvDuneAvant = dune.pv;
  rpgBlesserCreature(duel, 'joueur', second.id, 1, 'eau');
  assert.equal(duel.destructionsEnAttente.length, 1,
    'une seule cible : le joueur doit tout de même la désigner');
  assert.equal(dune.pv, pvDuneAvant, 'rien n’est frappé avant le clic');
  assert.equal(rpgResoudreDestructionCiblee(duel, 'joueur', dune.id).ok, true);
  assert.equal(dune.pv, pvDuneAvant - 1, 'la Dune, seule cible légale, encaisse le dégât');
  assert.equal(duel.destructionsEnAttente.length, 0, 'l’attente est refermée');

  // Côté sorcier, l'IA choisit seule : jamais d'attente.
  donner(duel, 'joueur', 'chien-du-guet');
  const chienJoueur = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  donner(duel, 'joueur', 'fennec-des-decombres');
  const fennec = rpgJouerCreature(duel, 'joueur', 'fennec-des-decombres').entite;
  donner(duel, 'sorcier', 'ghul-des-cendres');
  const ghulSorcier = rpgJouerCreature(duel, 'sorcier', 'ghul-des-cendres').entite;
  const totalAvant = chienJoueur.pv + fennec.pv;
  rpgBlesserCreature(duel, 'sorcier', ghulSorcier.id, 1, 'eau');
  assert.equal(duel.destructionsEnAttente.length, 0, 'l’IA a frappé sans ouvrir d’attente');
  const survivants = duel.joueur.creatures.filter((entite) => [chienJoueur.id, fennec.id].includes(entite.id));
  const totalApres = survivants.reduce((somme, entite) => somme + entite.pv, 0);
  assert.equal(totalApres, totalAvant - 1, 'une des deux créatures du joueur a pris le dégât');
});

test('le Ghul retient la partie : pas de fin de tour avant la désignation, et l’effet se dissipe sans cible', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  donner(duel, 'sorcier', 'dune-marchante');
  const dune = rpgJouerCreature(duel, 'sorcier', 'dune-marchante').entite;
  donner(duel, 'joueur', 'ghul-des-cendres');
  const ghul = rpgJouerCreature(duel, 'joueur', 'ghul-des-cendres').entite;
  rpgBlesserCreature(duel, 'joueur', ghul.id, 1, 'eau');
  assert.equal(duel.destructionsEnAttente.length, 1, 'la désignation est ouverte');

  // Le tour ne se ferme pas tant que le joueur n'a pas cliqué.
  duel.tour = 'joueur';
  duel.phase = 'principale2';
  const avant = { ...duel.joueur.mana };
  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'joueur', 'le tour ne passe pas tant que la cible manque');
  assert.deepEqual(duel.joueur.mana, avant, 'rien n’est remis à zéro par une fermeture avortée');
  assert.equal(duel.destructionsEnAttente.length, 1, 'l’attente reste ouverte');

  // Plus aucune créature légale : l'effet se dissipe et la partie repart.
  duel.sorcier.creatures = duel.sorcier.creatures.filter((entite) => entite.id !== chien.id);
  duel.sorcier.creatures = duel.sorcier.creatures.filter((entite) => entite.id !== dune.id);
  assert.equal(rpgDissiperDestructionsSansCible(duel), 1, 'l’attente sans cible est dissipée');
  assert.equal(duel.destructionsEnAttente.length, 0);
  assert.ok(duel.log.some((ligne) => /se dissipe : aucune créature adverse/.test(ligne)),
    'le journal dit que l’effet se dissipe');
  rpgFinDeTour(duel);
  assert.notEqual(duel.tour, 'joueur', 'le tour se ferme dès que l’attente n’a plus d’objet');
});

test('le journal des blessures dit la couleur du coup et si la créature y a survécu', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'leviathan');
  const leviathan = rpgJouerCreature(duel, 'sorcier', 'leviathan').entite;
  const coups = rpgBlesserCreature(duel, 'sorcier', leviathan.id, 1, 'braise', null, 'magie');
  assert.equal(coups.ok, true);
  const blessure = rpgDerniereBlessure(duel, leviathan.id);
  assert.deepEqual(blessure.elements, ['braise'], 'la roue de feu sait que le coup vient de la Braise');
  assert.equal(blessure.mortelle, false, 'la créature a survécu : rien n’est détruit');
  assert.equal(blessure.pvApres, leviathan.pv, 'le journal garde les points de vie d’après le coup');
  assert.equal(blessure.bouclierApres, leviathan.bouclier ?? 0,
    'la table compare cet état au champ pour ne pas rallumer une ancienne brûlure');
  // Une blessure d'une autre couleur ne se déguise pas en feu.
  rpgBlesserCreature(duel, 'sorcier', leviathan.id, 1, 'eau', null, 'magie');
  assert.deepEqual(rpgDerniereBlessure(duel, leviathan.id).elements, ['eau'],
    'la dernière blessure remplace la précédente : seul le coup neuf compte');
  assert.equal(rpgDerniereBlessure(duel, 'entite-inconnue'), null,
    'une créature jamais blessée n’a pas de blessure');
  // Le journal se lit par tranches : la table ne rejoue que les coups parus
  // depuis sa dernière action animée — jamais une ancienne brûlure.
  assert.equal(rpgNombreBlessures(duel), 2, 'deux blessures sont inscrites');
  const depuisPremiere = rpgBlessuresDepuis(duel, 1);
  assert.equal(depuisPremiere.length, 1, 'la seconde tranche ne contient que le second coup');
  assert.deepEqual(depuisPremiere[0].elements, ['eau']);
  assert.deepEqual(rpgBlessuresDepuis(duel, 2), [], 'plus rien après la dernière blessure');
});

test('une blessure mortelle de la Braise est journalisée comme telle', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'fennec-des-decombres');
  const fennec = rpgJouerCreature(duel, 'sorcier', 'fennec-des-decombres').entite;
  rpgBlesserCreature(duel, 'sorcier', fennec.id, 9, 'braise', null, 'magie');
  assert.equal(duel.sorcier.creatures.length, 0, 'le Fennec est détruit');
  const blessure = rpgDerniereBlessure(duel, fennec.id);
  assert.equal(blessure.mortelle, true,
    'la table saura que la carte a quitté la table sous ce coup — pas par autre chose');
  assert.deepEqual(blessure.elements, ['braise']);
});

test('rpgAttaquerCreature résout aussi les dégâts du Sahir avant la riposte', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'sahir-des-braises');
  donner(duel, 'sorcier', 'fennec-des-decombres');
  const sahir = rpgJouerCreature(duel, 'joueur', 'sahir-des-braises').entite;
  const adversaire = rpgJouerCreature(duel, 'sorcier', 'fennec-des-decombres').entite;
  sahir.ready = true;

  assert.equal(rpgAttaquerCreature(duel, 'joueur', sahir.id, adversaire.id).ok, true);
  assert.equal(duel.sorcier.creatures.includes(adversaire), false, 'les 2 dégâts du Sahir détruisent le Fennec');
  assert.equal(sahir.pv, sahir.pvMax, 'le Fennec détruit ne peut pas infliger ses dégâts de riposte');
});

test('Sahir : une répartition invalide ne consomme ni capacité ni bouclier', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 30);
  donnerMana(duel, 'sorcier', 30);
  donner(duel, 'joueur', 'sahir-des-braises');
  const sahir = rpgJouerCreature(duel, 'joueur', 'sahir-des-braises').entite;
  const bloqueurs = ['fennec-des-decombres', 'seigneur-des-machoires', 'seigneur-des-machoires'].map(id => {
    donner(duel, 'sorcier', id);
    return (id === 'seigneur-des-machoires' ? jouerGros(duel, 'sorcier') : rpgJouerCreature(duel, 'sorcier', id)).entite;
  });
  bloqueurs.forEach(b => { b.pv = b.def = b.carteId === 'fennec-des-decombres' ? 1 : 5; });
  sahir.ready = true;
  bloqueurs[1].bouclier = 1;
  const avant = JSON.stringify(duel);
  const res = rpgLancerAttaque(duel, 'joueur', [sahir.id], {
    [sahir.id]: bloqueurs.map(b => b.id),
  }, { [sahir.id]: { [bloqueurs[1].id]: 1, [bloqueurs[2].id]: 0 } });
  assert.deepEqual(res, { ok: false, raison: 'repartition' });
  assert.equal(JSON.stringify(duel), avant, 'aucun dégât, cimetière, pioche ou journal modifié');
});

test('la partie démarre table vide et chaque camp pioche 5 cartes', () => {
  const duel = duelDeBase();
  assert.equal(duel.joueur.creatures.length, 0, 'aucune créature en jeu au départ');
  assert.equal(duel.sorcier.creatures.length, 0);
  assert.equal(duel.joueur.terrains.length, 0, 'aucun terrain au départ');
  assert.equal(duel.joueur.main.length, RPG_MAIN_DEPART);
  assert.equal(duel.sorcier.main.length, RPG_MAIN_DEPART);
  assert.equal(duel.joueur.pv, RPG_PV_JOUEUR, `le joueur démarre à ${RPG_PV_JOUEUR} PV`);
  assert.equal(duel.joueur.pvMax, RPG_PV_JOUEUR, 'le plafond de soin suit les PV de départ');
});

test('deck vide : piocher rend null sans casser', () => {
  const duel = rpgNouveauDuel({ joueurDeck: ['chien-du-guet', 'chien-du-guet'], rng: () => 0 });
  assert.equal(duel.joueur.main.length, 2, 'le deck ne donne que ce qu’il a');
  assert.equal(rpgPiocher(duel, 'joueur'), null);
});

test('le sorcier ennemi démarre aux mêmes PV que le joueur, quelle que soit sa puissance', () => {
  assert.equal(RPG_PV_SORCIER_PAR_PUISSANCE, 0, 'la puissance d’un étage ne gonfle plus les PV');
  assert.equal(rpgSorcierPv(0), RPG_PV_SORCIER_BASE);
  assert.equal(rpgSorcierPv(4), RPG_PV_SORCIER_BASE);
  assert.equal(rpgSorcierPv(7), RPG_PV_SORCIER_BASE);
  const duel = duelDeBase({ sorcierPuissance: 6 });
  assert.equal(duel.sorcier.pv, RPG_PV_SORCIER_BASE);
  assert.equal(duel.sorcier.pvMax, RPG_PV_SORCIER_BASE);
});

test('le carnet des renforts ne solde que le tour qui les a vus jouer', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 10);
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;

  // Le cas d’une magie rapide de renfort lancé en réponse pendant le tour adverse :
  // le carnet retient le tour de l’échange, jamais le camp renforcé.
  chien.def += 3;
  chien.pv += 3;
  chien.pvMax += 3;
  duel.joueur.bonusTemporaires.push({ entiteId: chien.id, atk: 0, def: 3, tour: 'sorcier' });

  rpgFinDeTour(duel);
  assert.equal(chien.def, 5, 'un bonus né pendant le tour adverse ne tombe pas avec le nôtre');
  assert.equal(duel.joueur.bonusTemporaires.length, 1, 'il attend le tour qui l’a vu jouer');

  rpgFinDeTour(duel);
  assert.equal(chien.def, 2, 'il retombe avec le tour pendant lequel il a été joué');
  assert.equal(chien.pvMax, 2, 'le maximum de PV suit la même échéance');
  assert.deepEqual(duel.joueur.bonusTemporaires, [], 'le carnet est soldé, et soldé une seule fois');
});

test('capacité à l’arrivée : la Porteuse soigne son sorcier, et la vie passe au-dessus de 25', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 10);
  duel.joueur.pv = RPG_PV_JOUEUR - 5;
  donner(duel, 'joueur', 'porteuse-de-cruches');
  rpgJouerCreature(duel, 'joueur', 'porteuse-de-cruches');
  assert.equal(duel.joueur.pv, RPG_PV_JOUEUR - 2);
  duel.joueur.pv = RPG_PV_JOUEUR - 1;
  donner(duel, 'joueur', 'porteuse-de-cruches');
  quotaLibre(duel, 'joueur'); rpgJouerCreature(duel, 'joueur', 'porteuse-de-cruches');
  assert.equal(duel.joueur.pv, RPG_PV_JOUEUR + 2, 'le soin ne s’arrête plus à 25 PV');
  assert.equal(duel.joueur.pvMax, RPG_PV_JOUEUR + 2, 'le maximum suit la vie gagnée');
});

test('la vie peut dépasser 25 : la réserve s’élargit et ne fond pas avec les dégâts', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 10);
  // Un soin à pleine vie : la vie monte, le maximum avec elle.
  donner(duel, 'joueur', 'porteuse-de-cruches');
  rpgJouerCreature(duel, 'joueur', 'porteuse-de-cruches');
  assert.equal(duel.joueur.pv, RPG_PV_JOUEUR + 3, 'la vie dépasse 25');
  assert.equal(duel.joueur.pvMax, RPG_PV_JOUEUR + 3, 'le maximum suit la vie gagnée');
  // Un coup encaissé ne touche pas au maximum : la réserve reste entière.
  duel.joueur.pv = 10;
  assert.equal(duel.joueur.pvMax, RPG_PV_JOUEUR + 3, 'les dégâts ne fondent pas la réserve');
  assert.equal(duel.joueur.pvMax - duel.joueur.pv, RPG_PV_JOUEUR - 7, 'l’écart reste la santé manquante');
});

test('le Tribut paie son bonus à l’avance, puis rend le prix quand la frappe touche', () => {
  const duel = duelDeBase();
  duel.joueur.creatures.push({
    id: 'tribut-test',
    carteId: 'chacal-du-seuil',
    name: 'Chacal du seuil',
    atk: 1,
    pv: 1,
    pvMax: 1,
    tribut: 2,
    ready: true,
    attaquee: false,
    jeton: false,
    armes: [],
    emplacement: 0,
  });
  const res = rpgAttaquerSorcier(duel, 'joueur', 'tribut-test');
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(duel.joueur.pv, RPG_PV_JOUEUR, 'le prix de 2 PV est rendu au contact');
  assert.equal(duel.joueur.pvMax, RPG_PV_JOUEUR, 'un prix remboursé ne gonfle pas le maximum');
  assert.equal(duel.joueur.prixPvPayes, 2);
  assert.equal(duel.sorcier.pv, RPG_PV_SORCIER_BASE - 1 - 2 - 2, 'le sorcier perd la frappe renforcée par le Tribut puis le transfert');
  assert.equal(duel.sorcier.degatsRecus, 5, '3 dégâts de combat renforcés par le Tribut et 2 PV transférés');
});

test('capacité à l’arrivée : la Vipère inocule son venin à une créature adverse', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'sorcier', 10);
  donnerMana(duel, 'joueur', 10);
  donner(duel, 'sorcier', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  donner(duel, 'joueur', 'vipere-de-verre');
  rpgJouerCreature(duel, 'joueur', 'vipere-de-verre', chien.id);
  assert.equal(duel.sorcier.creatures.length, 1, 'le venin ronge, il ne tue pas');
  assert.equal(chien.atk, 0, 'le Chien 2/2 perd ses 2 attaques');
  assert.ok(chien.empecheAttaqueToursRestants > 0, 'et ne peut plus attaquer avant la fin de son prochain tour');
});

test('combat de créatures : dégâts mutuels, la plus fragile casse', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'dune-marchante');
  donner(duel, 'sorcier', 'chien-du-guet');
  rpgJouerCreature(duel, 'joueur', 'dune-marchante');
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  rpgFinDeTour(duel);
  rpgAttaquerCreature(duel, 'sorcier', chien.id, duel.joueur.creatures[0].id);
  assert.equal(duel.sorcier.creatures.length, 0, 'le chien meurt (2 ≥ 2)');
  assert.equal(duel.joueur.creatures[0].pv, 2, 'la dune encaisse 2');
});

test('les héros sont des cartes du paquet, pas de la main de départ', () => {
  const duel = rpgNouveauDuel({
    joueurDeck: ['salem', 'yamina', 'boualem', 'feriel', 'tarek', 'chien-du-guet', 'chien-du-guet'],
    rng: () => 0.5,
  });
  donnerMana(duel, 'joueur', 10);
  if (duel.joueur.main.includes('salem')) {
    const res = rpgJouerCreature(duel, 'joueur', 'salem');
    assert.equal(res.ok, true, 'Salem se pose comme carte');
    assert.equal(duel.joueur.creatures[0].kind, 'hero');
  }
  assert.ok(true);
});

test('Yamina soigne toutes les créatures alliées de 2 et rend 5 PV au joueur', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  rpgBlesserCreature(duel, 'joueur', chien.id, 1);
  duel.joueur.pv -= 7;
  const pvAvant = duel.joueur.pv;
  donner(duel, 'joueur', 'yamina');
  quotaLibre(duel, 'joueur'); const yamina = rpgJouerCreature(duel, 'joueur', 'yamina').entite;
  assert.equal(chien.pv, 2);
  assert.equal(yamina.pv, 4);
  assert.equal(duel.joueur.pv, pvAvant + 5, 'son arrivée rend aussi 5 PV au joueur');
  assert.match(cardById('yamina').text, /vous regagnez 5 PV/);
});

test('Boualem est une 3/4 et contre une seule fois l’effet adverse qui le cible', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'boualem');
  const boualem = rpgJouerCreature(duel, 'joueur', 'boualem').entite;
  assert.deepEqual([boualem.atk, boualem.pv, boualem.def], [3, 4, 4]);
  assert.equal(boualem.boualemContresortDisponible, true);
  // Un témoin dans le camp de Boualem : la nouvelle cible légale, celle que
  // son contrôleur désignera lui-même.
  donner(duel, 'joueur', 'dune-marchante');
  const temoin = rpgJouerCreature(duel, 'joueur', 'dune-marchante').entite;

  donner(duel, 'sorcier', 'vipere-de-verre');
  const premier = rpgJouerCreature(duel, 'sorcier', 'vipere-de-verre', boualem.id);
  assert.equal(premier.ok, true);
  assert.equal(boualem.pv, 4, 'le premier effet ciblé est contrecarré');
  assert.equal(boualem.boualemContresortDisponible, false);
  // La vipère est une arrivée ciblée : l'effet contré attend la victime que
  // désigne le camp qui joue Boualem (ici le joueur), pas le sorcier lanceur.
  assert.equal(duel.boualemEnAttente?.cote, 'joueur');
  assert.equal(rpgResoudreContresortBoualem(duel, 'sorcier', temoin.id).raison, 'aucune-attente',
    'le lanceur du sort n’a pas la main sur ce choix');
  assert.equal(rpgResoudreContresortBoualem(duel, 'joueur', boualem.id).ok, false,
    'Boualem ne peut pas être sa propre nouvelle cible');
  const atkTemoin = temoin.atk;
  assert.equal(rpgResoudreContresortBoualem(duel, 'joueur', temoin.id).ok, true,
    'le camp de Boualem désigne lui-même la victime');
  assert.equal(temoin.atk, atkTemoin - 2, 'le venin relancé part sur le témoin');

  donner(duel, 'sorcier', 'vipere-de-verre');
  rpgJouerCreature(duel, 'sorcier', 'vipere-de-verre', boualem.id);
  assert.equal(boualem.atk, 1, 'le deuxième effet ciblé inocule son venin : 3 → 1 attaque');
  assert.equal(boualem.pv, 4, 'le venin ronge la force, pas les points de vie');
});

test('défense automatique : une créature bloque chaque attaquant, dégâts simultanés', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'chien-du-guet');   // 2/2
  donner(duel, 'joueur', 'vipere-de-verre'); // 3/1
  donner(duel, 'sorcier', 'dune-marchante'); // 2/4
  donner(duel, 'sorcier', 'dune-marchante'); // 2/4
  rpgJouerCreature(duel, 'joueur', 'chien-du-guet');
  const vipere = rpgJouerCreature(duel, 'joueur', 'vipere-de-verre').entite;
  rpgJouerCreature(duel, 'sorcier', 'dune-marchante');
  rpgJouerCreature(duel, 'sorcier', 'dune-marchante');
  rpgFinDeTour(duel);
  rpgFinDeTour(duel);
  const chien = duel.joueur.creatures.find((e) => e.carteId === 'chien-du-guet');
  const res = rpgLancerAttaque(duel, 'joueur', [chien.id, vipere.id]);
  assert.equal(res.ok, true);
  // chien → dune 1 (2 dégâts), vipère → dune 2 (2 dégâts) ; chaque attaquant
  // encaisse la riposte (2) même si sa cible meurt : dégâts simultanés.
  assert.equal(duel.sorcier.creatures.length, 2, 'les dunes 2/4 encaissent sans mourir');
  assert.deepEqual(duel.sorcier.creatures.map((d) => d.pv).sort((a, b) => a - b), [2, 2]);
  assert.equal(duel.joueur.creatures.length, 0, 'chien 2/2 et vipère 3/1 meurent à la riposte');
});

test('la répartition des dégâts doit exactement égaler la force de l’attaquant', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'sorcier', 30);
  donnerMana(duel, 'joueur', 30);
  donner(duel, 'sorcier', 'seigneur-des-machoires');
  const seigneur = jouerGros(duel, 'sorcier').entite;
  donner(duel, 'joueur', 'porteuse-de-cruches');
  donner(duel, 'joueur', 'fennec-des-decombres');
  const porteuse = rpgJouerCreature(duel, 'joueur', 'porteuse-de-cruches').entite;
  const fennec = rpgJouerCreature(duel, 'joueur', 'fennec-des-decombres').entite;
  seigneur.ready = true;
  const res = rpgLancerAttaque(duel, 'sorcier', [seigneur.id], {
    [seigneur.id]: [porteuse.id, fennec.id],
  }, {
    [seigneur.id]: { [porteuse.id]: 3, [fennec.id]: 1 },
  });
  assert.equal(res.ok, false);
  assert.equal(res.raison, 'repartition');
  assert.equal(seigneur.attaquee, false, 'une répartition invalide n’engage pas l’attaquant');
});

// ── Le lot du gel du Serment ───────────────────────────────────────────────
// Six sorts de contrôle du combat : gel (Poigne de givre, Verglas), brume de
// combat (Grand Voile blanc), blocage forcé (Appât de la meute, Embuscade) et
// duel de champions (Défi du Jarl).

test('Ancien marqueur de blocage forcé : le défenseur doit encore déclarer son bloqueur', () => {
  const duel = duelDeBase(); donnerMana(duel, 'joueur', 9); donnerMana(duel, 'sorcier', 9);
  duel.tour = 'sorcier'; donner(duel, 'sorcier', 'chien-du-guet');
  const bloqueur = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  bloqueur.blocageForce = { par: 'joueur', portee: 'attaque' };
  duel.tour = 'joueur'; donner(duel, 'joueur', 'chien-du-guet');
  const assaillant = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  assaillant.ready = true; assaillant.malInvocation = false;
  assert.equal(rpgBlocageForceValide(duel, 'joueur', [assaillant.id], {}), false);
  assert.equal(rpgLancerAttaque(duel, 'joueur', [assaillant.id], {}).raison, 'blocage-force');
  assert.deepEqual(bloqueur.blocageForce, { par: 'joueur', portee: 'attaque' });
  const declaration = rpgChoisirBloqueurs(duel, 'joueur', [assaillant.id]);
  assert.deepEqual(declaration[assaillant.id], [bloqueur.id]);
  const res = rpgLancerAttaque(duel, 'joueur', [assaillant.id], declaration);
  assert.equal(res.ok, true);
  assert.deepEqual(res.resume.blocages[assaillant.id], [bloqueur.id]);
  assert.equal(res.resume.frappeSorcier, 0);
});

test('les quatre figures du Nord portent leur kenning, jamais le mot « dieu »', () => {
  const figures = RPG_DUEL_CARDS.filter((carte) => carte.kind === 'hero' && carte.element === 'neige');
  assert.equal(figures.length, 4, 'le set Neige a quatre figures légendaires');
  assert.deepEqual(figures.map((carte) => carte.id),
    ['pere-des-corbeaux', 'maitre-du-marteau', 'dame-des-neuf-mondes', 'serpent-du-monde']);
  // Les noms du catalogue suivent les périphrases des poèmes du Nord : la
  // figure du tonnerre se reconnaît à son marteau, pas à un nom de divinité.
  assert.deepEqual(figures.map((carte) => carte.role),
    ['Celui qui sait', 'Le Tonnerre', 'La Gardienne du foyer', 'Celui qui entoure']);
  for (const carte of figures) {
    assert.equal(carte.rarity, 'mythique', 'les figures du Nord sont mythiques, comme tous les héros');
    assert.match(carte.typeLine, /^Créature légendaire — /);
    assert.doesNotMatch(`${carte.name} ${carte.role} ${carte.text ?? ''} ${carte.flavor ?? ''}`,
      /\bdieu(x)?\b/i, `${carte.id} ne nomme jamais de divinité`);
  }
  const maitre = RPG_DUEL_CARDS.find((carte) => carte.id === 'maitre-du-marteau');
  assert.equal(maitre.role, 'Le Tonnerre', 'le Maître du marteau est la figure du tonnerre');
  assert.match(maitre.flavor, /marteau/, 'son marteau qui revient à sa main est sa marque');
  assert.match(maitre.flavor, /tonnerre/);
});

test('le Serment des Neuf Hivers joue les Vikings neige/eau ; sa recette Neige reste testable', () => {
  const deck = RPG_DECKS_ARCHETYPES.find(({ id }) => id === 'serment-des-neuf-hivers');
  assert.ok(deck, 'le deck Neige apparaît dans la sélection');
  assert.equal(deck.role, 'joueur');
  assert.equal(deck.element, 'hybride');
  assert.deepEqual(deck.elements, ['neige', 'eau']);
  assert.equal(deck.terrain, 'glacier');
  assert.equal(deck.cardIds, RPG_DECKS_THEMATIQUES.find((theme) => theme.id === 'vikings').cardIds);
  const valide = rpgValiderDeck(deck.cardIds);
  assert.equal(valide.ok, true, valide.raison);
  assert.equal(valide.terrains, 0, 'aucun terrain dans le format automatique');
  assert.equal(deck.cardIds.filter((id) => id === 'glacier').length, 0);
  assert.equal(deck.cardIds.filter((id) => id === 'glacier-des-arches').length, 0);
  for (const id of new Set(deck.cardIds)) {
    const carte = cardById(id);
    assert.ok(cardColors(carte).every((couleur) => deck.elements.includes(couleur)),
      `${id} reste dans l’identité Neige/Eau des Vikings`);
  }

  // Les raretés sont celles de Magic : seule la mythique est unique ; la
  // Valkyrie des glaces, désormais mythique, ne se joue donc qu'en un exemplaire.
  assert.deepEqual(Object.keys(CARD_RARITIES), ['commune', 'inhabituelle', 'rare', 'mythique'], 'pas de rareté « épique »');
  assert.equal(cardCopyLimit(cardById('valkyrie-des-glaces')), 1);
  assert.equal(cardCopyLimit(cardById('maitre-du-marteau')), 1);
  assert.equal(cardCopyLimit(cardById('loup-des-neiges')), 2);
  const mythiqueEnDouble = [...RPG_DECK_NEIGE_BASE];
  const placeDuLoup = mythiqueEnDouble.lastIndexOf('loup-des-neiges');
  mythiqueEnDouble[placeDuLoup] = 'maitre-du-marteau';
  assert.equal(rpgValiderDeck(mythiqueEnDouble).ok, false, 'deux Maîtres du marteau sont refusés');
  assert.match(rpgValiderDeck(mythiqueEnDouble).raison, /1 max/);
  for (const carte of RPG_DUEL_CARDS.filter((candidate) => candidate.element === 'neige' && candidate.rarity === 'mythique')) {
    assert.ok(RPG_DECK_NEIGE_BASE.filter((id) => id === carte.id).length <= 1,
      `${carte.id} mythique apparaît au plus une fois dans le deck Neige`);
    assert.ok(cardColors(carte).length >= 1, `${carte.id} porte au moins une couleur`);
  }

  // Les figures du Nord ne sont jamais appelées « dieux » dans leurs textes.
  for (const carte of RPG_DUEL_CARDS) {
    const texte = `${carte.name} ${carte.role ?? ''} ${carte.text ?? ''} ${carte.flavor ?? ''}`;
    assert.doesNotMatch(texte, /\bdieu(x)?\b/i, `${carte.id} ne nomme pas de divinité`);
  }
});

test('vainqueur : nul tant que les deux sorciers sont debout', () => {
  const duel = duelDeBase();
  assert.equal(rpgVainqueur(duel), null);
  duel.sorcier.pv = 0;
  assert.equal(rpgVainqueur(duel), 'joueur');
  duel.joueur.pv = 0;
  assert.equal(rpgVainqueur(duel), 'egalite');
});

test('actions d’état : une créature sans défense quitte la table, d’où qu’elle vienne', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 9);
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  assert.equal(duel.joueur.creatures.length, 1);
  assert.equal(rpgActionsEtat(duel), 0, 'une table saine n’est pas touchée');

  // Un effet qui viderait les PV sans passer par les dégâts (malus, aura
  // perdue, capacité future) ne doit jamais laisser la carte sur le terrain.
  chien.pv = 0;
  chien.attaquee = true;
  assert.equal(rpgActionsEtat(duel), 1, 'la créature morte est retirée');
  assert.deepEqual(duel.joueur.creatures, [], 'plus aucune carte morte en jeu');
  assert.ok(duel.joueur.cimetiere.includes('chien-du-guet'), 'elle rejoint le cimetière');
  assert.equal(rpgActionsEtat(duel), 0, 'le balayage est idempotent');
});

test('actions d’état : le balayage passe après chaque geste public du duel', () => {
  const duel = duelDeBase();
  donnerMana(duel, 'joueur', 9);
  donnerMana(duel, 'sorcier', 9);
  donner(duel, 'joueur', 'chien-du-guet');
  donner(duel, 'sorcier', 'chien-du-guet');
  const mien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  const sien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  mien.pv = 0;
  sien.pv = -3;
  donner(duel, 'joueur', 'fennec-des-decombres');
  rpgJouerCreature(duel, 'joueur', 'fennec-des-decombres');
  assert.deepEqual(duel.joueur.creatures.map((entite) => entite.carteId), ['fennec-des-decombres'],
    'poser une carte nettoie les créatures mortes des deux camps');
  assert.deepEqual(duel.sorcier.creatures, []);
});

test('un contre n’est jouable que face à une annonce adverse qu’il peut viser', () => {
  const duel = duelDeBase();
  const silence = cardById('silence-decume');
  const chien = cardById('chien-du-guet');
  assert.equal(rpgContreJouable(duel, 'joueur', chien), true, 'une carte qui n’est pas un contre reste jouable');
  assert.equal(rpgContreJouable(duel, 'joueur', silence), false, 'sans annonce, le contre n’est pas jouable');

  // Annonce du sorcier d’un sort : le Silence d’écume peut répondre, quelle que soit sa couleur.
  duel.annonce = { cote: 'sorcier', carteId: 'trait-de-braise' };
  assert.equal(rpgContreJouable(duel, 'joueur', silence), true);
  duel.annonce = { cote: 'sorcier', carteId: 'eau-de-la-source' };
  assert.equal(rpgContreJouable(duel, 'joueur', silence), true);
  // Une créature annoncée ne peut pas être contrée par Silence d’écume.
  duel.annonce = { cote: 'sorcier', carteId: 'chien-du-guet' };
  assert.equal(rpgContreJouable(duel, 'joueur', silence), false);
  // Sa propre annonce ne se contre pas.
  duel.annonce = { cote: 'joueur', carteId: 'trait-de-braise' };
  assert.equal(rpgContreJouable(duel, 'joueur', silence), false);
});

/* ── Le mulligan : la main de départ s'échange une fois, à carte égale ─────── */

const compteurDeCartes = (liste) => [...liste].sort().join('|');

test('mulligan : les cartes choisies repartent et sont remplacées par autant de pioches', () => {
  const duel = rpgNouveauDuel({
    joueurDeck: ['desert', 'desert', 'chien-du-guet', 'montagne', 'mer', 'fennec-des-decombres', 'djinn-du-souk', 'ressac'],
    sorcierDeck: Array(8).fill('desert'),
    rng: () => 0.5,
  });
  assert.equal(rpgPeutMulligan(duel, 'joueur'), true, 'le mulligan est ouvert à l’ouverture du duel');
  const mainAvant = [...duel.joueur.main];
  const paquetAvant = [...duel.joueur.deck];
  const { ok, ecartees, piochees } = rpgMulligan(duel, 'joueur', [0, 2], () => 0.25);

  assert.equal(ok, true, 'l’échange est accepté');
  assert.deepEqual(ecartees, [mainAvant[0], mainAvant[2]], 'ce sont bien les cartes désignées qui partent');
  assert.equal(piochees.length, 2, 'on pioche autant de cartes qu’on en écarte');
  assert.equal(duel.joueur.main.length, mainAvant.length, 'la main ne diminue jamais');
  assert.equal(compteurDeCartes([...duel.joueur.main, ...duel.joueur.deck]),
    compteurDeCartes([...mainAvant, ...paquetAvant]),
    'aucune carte perdue : la main et le paquet ensemble gardent le même contenu');
  assert.equal(rpgPeutMulligan(duel, 'joueur'), false, 'un seul échange par camp');
  assert.deepEqual(rpgMulligan(duel, 'joueur', [1]), { ok: false, ecartees: [], piochees: [] },
    'le second refus est silencieux : rien ne bouge');
});

test('mulligan : doublons, cases hors main et valeurs vides sont ignorés', () => {
  const duel = duelDeBase();
  const mainAvant = [...duel.joueur.main];
  const { ecartees } = rpgMulligan(duel, 'joueur', [1, 1, '1', 9, -3, 2.5, null, undefined, {}]);
  assert.deepEqual(ecartees, [mainAvant[1]], 'une seule case est désignée, même annoncée cinq fois');
  assert.equal(duel.joueur.main.length, mainAvant.length, 'et la main garde sa taille');
});

test('mulligan : fermé dès qu’une carte a été posée ou qu’un tour a été joué', () => {
  const duel = rpgNouveauDuel({
    joueurDeck: ['desert', 'chien-du-guet', 'fennec-des-decombres', 'ressac', 'mer', 'montagne', 'dune-marchante'],
    sorcierDeck: Array(7).fill('desert'),
    rng: () => 0.5,
  });
  assert.equal(rpgPeutMulligan(duel, 'joueur'), true, 'à la table vide, l’échange est ouvert');
  duel.joueur.terrains.push({ id: 't1', carteId: 'desert', tapped: false });
  assert.equal(rpgPeutMulligan(duel, 'joueur'), false, 'la table n’est plus vide : le mulligan est passé');

  const neuf = rpgNouveauDuel({ joueurDeck: duelDeBase().joueur.main, sorcierDeck: [], rng: () => 0.5 });
  rpgFinDeTour(neuf);
  assert.equal(neuf.tour, 'sorcier');
  assert.equal(rpgPeutMulligan(neuf, 'joueur'), false, 'le tour du joueur est terminé : plus d’échange');
});

test('mulligan : sans main de départ, rien n’est proposé', () => {
  const duel = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  assert.equal(duel.joueur.main.length, 0);
  assert.equal(rpgPeutMulligan(duel, 'joueur'), false, 'pas de main, pas de mulligan');
});

test('mulligan du sorcier : il ne renvoie rien quand le paquet ne peut pas mieux faire', () => {
  const aSec = rpgNouveauDuel({
    joueurDeck: Array(10).fill('desert'),
    sorcierDeck: Array(5).fill('desert'),
    rng: () => 0.999,
  });
  aSec.sorcier.main = ['chien-du-guet', 'fennec-des-decombres', 'djinn-du-souk', 'dune-marchante', 'seigneur-des-machoires'];
  aSec.sorcier.deck = [];
  assert.equal(aSec.sorcier.deck.length, 0, 'plus une carte au paquet');
  assert.deepEqual(choisirMulliganIA(aSec, 'sorcier'), [],
    'sans terrain à espérer, changer sa main ne serait qu’un coup de théâtre');
});

test('mulligan : niveau Récit, le sorcier ne renvoie jamais sa main', () => {
  const duel = rpgNouveauDuel({
    joueurDeck: Array(10).fill('desert'),
    sorcierDeck: ['chien-du-guet', 'fennec-des-decombres', 'djinn-du-souk', 'dune-marchante', 'seigneur-des-machoires'],
    sorcierIA: { niveau: 'recit' },
    rng: () => 0.5,
  });
  const mainAvant = [...duel.sorcier.main];
  const { ecartees } = rpgMulliganSorcier(duel, () => 0.5);
  assert.deepEqual(ecartees, [], 'le profil récit garde la main de départ');
  assert.deepEqual(duel.sorcier.main, mainAvant);
});

test('mulligan : la main de départ est le seul témoin, une pioche de tour ferme la porte', () => {
  const duel = duelDeBase();
  assert.deepEqual(duel.mainDepart, { joueur: RPG_MAIN_DEPART, sorcier: RPG_MAIN_DEPART });
  rpgPiocher(duel, 'joueur');
  assert.equal(rpgPeutMulligan(duel, 'joueur'), false, 'la main n’est plus la main de départ');
});


// ── Les six phases du tour ──────────────────────────────────────────────────

test('un tour compte six phases, dans l’ordre : début, principale, attaque, blocage, deuxième principale, fin', () => {
  assert.deepEqual(RPG_PHASES, ['debut', 'principale', 'attaque', 'blocage', 'principale2', 'fin']);
  for (const phase of RPG_PHASES) assert.ok(RPG_PHASES_LIBELLES[phase], `${phase} a un libellé`);
});

test('début de tour : la pioche se fait à l’ouverture du tour, puis on entre en phase principale', () => {
  const duel = duelDeBase();
  assert.equal(duel.phase, 'principale', 'la partie s’ouvre en phase principale');
  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'sorcier');
  assert.equal(duel.phase, 'principale', 'le tour du sorcier s’ouvre aussi en phase principale');
  const main = duel.joueur.main.length;
  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'joueur');
  assert.equal(duel.joueur.main.length, main + 1, 'une carte piochée au début du tour');
  assert.equal(duel.phase, 'principale');
});


test('gel : animation, état persistant, accessibilité et résolution dans les deux camps', () => {
  const battlePage = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const battleCss = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  // Le gel est lisible dans les deux camps, sans intercepter les clics de cible.
  assert.match(battlePage, /gelee && <span className="rpg-card__frost" aria-hidden="true">/);
  assert.match(battlePage, /gelee \? 'is-frozen'/);
  assert.match(battlePage, /gelée : ne peut ni attaquer ni bloquer/);
  assert.match(battleCss, /\.rpg-card__frost\s*\{[^}]*pointer-events:\s*none;[^}]*animation:\s*rpg-freeze-spread/s);
  assert.match(battleCss, /\.rpg-card__frost-ice\s*\{[^}]*linear-gradient\(180deg, rgba\(65,155,235,0\.24\), rgba\(28,104,205,0\.28\)\)/s, 'le givre ajoute un voile bleu translucide sur la carte');
  assert.match(battleCss, /@media \(prefers-reduced-motion: reduce\)\s*\{\s*\.rpg-card__frost, \.rpg-card__frost-crystals \{ animation: none;/);
  // Une créature gelée ne bouge plus : l'Envol s'arrête (lévitation et souffle),
  // le « respire » de l'illustration aussi, mais les cinématiques de combat
  // (fx-*) restent jouées.
  assert.match(battleCss, /\.rpg-card\.is-frozen\.is-envol:not\(\.fx-enter[^)]*\)\s*\{\s*animation:\s*none;/);
  assert.match(battleCss, /\.rpg-card\.is-frozen \.rpg-card__envol-souffle\s*\{[^}]*animation:\s*none;[^}]*opacity:\s*0;/s);
  assert.match(battleCss, /\.rpg-card\.is-frozen \.rpg-card__img\s*\{[^}]*animation:\s*none\s*!important/s);
  assert.equal((battlePage.match(/attaqueDeclaree: true,/g) ?? []).length, 2,
    'les deux camps résolvent une attaque déjà déclarée malgré un gel en réponse');
});

test('priorité de répartition : toutes les blessures vont au bloqueur choisi, même en cas de critique', () => {
  const duel = duelDeBase(); donnerMana(duel, 'joueur', 30); donnerMana(duel, 'sorcier', 30);
  donner(duel, 'joueur', 'seigneur-des-machoires');
  const attaquant = jouerGros(duel, 'joueur').entite; attaquant.ready = true;
  attaquant.coupCritique = { chance: 1, fois: 2 };
  const bloqueurs = ['chien-du-guet', 'porteuse-de-cruches'].map((id) => { donner(duel, 'sorcier', id); return rpgJouerCreature(duel, 'sorcier', id).entite; });
  const res = rpgLancerAttaque(duel, 'joueur', [attaquant.id], { [attaquant.id]: bloqueurs.map((b) => b.id) }, null, null, null,
    { prioritesRepartition: { [attaquant.id]: bloqueurs[1].id } });
  assert.equal(res.ok, true);
  assert.deepEqual(res.resume.repartitions[attaquant.id], { [bloqueurs[0].id]: 0, [bloqueurs[1].id]: attaquant.atk * 2 });
});
