/**
 * Les Lettres de Marque — le set Piraterie Sable + Eau (doc 18).
 *
 * L'Abordage prend sa cible À L'ARRIVÉE du capteur : quand la créature
 * accoste, la créature adverse ciblée de coût ≤ seuil (le coût du capteur
 * moins un) rejoint sa cale au lieu d'être détruite. La Cale la détient face
 * visible, une seule place ; il n'y a **pas** de rachat — la détenue ne revient
 * qu'en faisant quitter la table au capteur ; la Cargaison paie l'assurance du
 * convoi. Ces contrôles suivent la liste du doc 18 §12.10 :
 * la prise se fait à l'arrivée et remplace la destruction sans rien
 * déclencher, une seule place, la cale ne se rachète pas, la cale s'ouvre à
 * toute sortie de table — EN JEU quand le capteur meurt (statistiques de la
 * prise, aucun effet d'arrivée), en main sinon —, Tenacité et figures
 * refusent la cale (les boucliers,
 * eux, ne comptent plus : la prise ne blesse pas), jetons et effets créés ne
 * prennent rien, le sceau de la Lettre arme les arrivées du tour puis expire
 * mais la cale reste, Cargaison paie à la mort et à la prise, le Brûlot
 * embrase son tueur, et l'IA du sorcier choisit sa prize.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import {
  rpgNouveauDuel,
  rpgAttaquerCreature,
  rpgFinDeTour,
  rpgTourSorcierPreparationIA,
  rpgNombreDestructions,
  rpgResoudreArriveeCiblee,
  rpgResoudreSiteCible,
  rpgBlesserCreature,
  rpgPeutAttaquer,
} from '../src/games/rpgDuel.js';
import * as moteurDuel from '../src/games/rpgDuel.js';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { puissanceCarte } from '../src/games/rpgCardPower.js';
import { carteReveleePar } from '../src/games/rpgCollection.js';
import { RPG_LETTRES_DE_MARQUE_JETONS } from '../src/games/rpgLettresDeMarque.js';
import { cardArtEntite } from '../src/games/rpgCardArt.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgJouerArmeEnScene as rpgJouerArme } from './helpers/rpg-scene.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('scribe-des-feuillets', 'momie-de-lin', 'galion-de-la-flotte', 'la-barbe-rousse', 'vipere-de-verre', 'valkyrie-des-glaces', 'drakkar-a-tete-de-dragon');

const duelVide = () => rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
const duelEssai = () => {
  const duel = rpgNouveauDuel({
    joueurDeck: [], sorcierDeck: [],
    joueurCouleurs: ['sable', 'eau'], sorcierCouleurs: ['sable', 'eau'],
    modeMana: RPG_MODE_MANA_ESSAI,
  });
  // Le banc d’essai attend d’abord le choix de la première couleur de mana :
  // ici, les camps ont déjà leur réserve — on saute l’attente.
  duel.joueur.manaChoixEnAttente = false;
  duel.sorcier.manaChoixEnAttente = false;
  return duel;
};
const donner = (duel, cote, id) => duel[cote].main.push(id);
const mana = (duel, cote, n) => {
  duel[cote].or = (duel[cote].or ?? 0) + n;
  duel[cote].mana.sable += n;
  duel[cote].mana.eau += n;
  duel[cote].mana.braise += n;
  duel[cote].mana.neige += n;
  // La Barbe Noire est devenue une carte 100 % Ténèbres : son mana la suit.
  duel[cote].mana.tenebres += n;
};
const jouer = (duel, cote, id, cibleId = null) => rpgJouerCreature(duel, cote, id, cibleId);
const pret = (entite) => {
  entite.ready = true;
  entite.attaquee = false;
};
const art = (id) => fileURLToPath(new URL(`../public/cards/${id}.jpg`, import.meta.url));

/** Le Raïs de la galiote (2/2, Abordage 1 — coût 2 moins un) du joueur
 *  capture la Mousse (1/2) adverse DÈS SON ARRIVÉE en jeu. */
function priseDeBase(duel = duelVide(), victime = 'mousse-des-galiotes') {
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  donner(duel, 'sorcier', victime);
  const cible = jouer(duel, 'sorcier', victime).entite;
  donner(duel, 'joueur', 'rais-de-la-galiote');
  const rais = jouer(duel, 'joueur', 'rais-de-la-galiote', cible.id).entite;
  return { rais, cible };
}

test('la prise se fait à l’arrivée : rien ne se déclenche, ni compteur, ni cimetière, ni riposte', () => {
  const duel = duelVide();
  duel.sorcier.deck = ['tercio-de-cuivre', 'tercio-de-cuivre', 'mousse-des-galiotes'];
  const destructionsAvant = rpgNombreDestructions(duel);
  const { rais, cible } = priseDeBase(duel);
  assert.ok(rais.enCale, 'le Raïs détient sa victime dès son arrivée');
  assert.equal(rais.enCale.carteId, 'mousse-des-galiotes');
  assert.equal(rais.enCale.entite.name, 'Mousse des galiotes', 'la cale garde la présence prise');
  assert.equal(duel.sorcier.creatures.includes(cible), false, 'la prisonnière a quitté la table');
  assert.equal(duel.sorcier.cimetiere.includes('mousse-des-galiotes'), false, 'elle n’est pas au cimetière');
  assert.equal(duel.joueur.creatures.includes(rais), true, 'le capteur tient la table');
  assert.equal(rais.pv, rais.def, 'aucun combat : le capteur n’a rien encaissé');
  assert.equal(rpgNombreDestructions(duel), destructionsAvant, 'aucune destruction comptée : les quêtes ne bougent pas');
  assert.ok(duel.log.some((ligne) => ligne.includes('prend') && ligne.includes('cale')), 'la prise s’écrit au journal');
  assert.ok(duel.combatFeed.some((evenement) => evenement.type === 'prise'), 'le journal visuel montre la prise');
});

test('le seuil suit le barème « coût du capteur − 1 » : une créature qui coûte 5 prend tout ce qui coûte 4 ou moins', () => {
  // Le Raïs (coût 2, Abordage 1) prend la Mousse (1) mais pas le Pilote (2).
  const duel = duelVide();
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  donner(duel, 'sorcier', 'pilote-de-la-carreira');
  const pilote = jouer(duel, 'sorcier', 'pilote-de-la-carreira').entite;
  donner(duel, 'joueur', 'rais-de-la-galiote');
  assert.equal(jouer(duel, 'joueur', 'rais-de-la-galiote', pilote.id).ok, false, 'cible trop chère : la pose est refusée');
  assert.equal(duel.joueur.main.includes('rais-de-la-galiote'), true, 'la carte reste en main');
  // Même créature posée sans désignation : l’auto-pick ne trouve rien.
  const res = jouer(duel, 'joueur', 'rais-de-la-galiote');
  assert.equal(res.ok, true);
  assert.equal(res.entite.enCale, null, 'aucune prise sans cible de bon coût');

  // Le Cotre (coût 3, Abordage 2) prend le Pilote (2).
  const cotre = duelVide();
  mana(cotre, 'joueur', 10);
  mana(cotre, 'sorcier', 10);
  donner(cotre, 'sorcier', 'pilote-de-la-carreira');
  const pilote2 = jouer(cotre, 'sorcier', 'pilote-de-la-carreira').entite;
  donner(cotre, 'joueur', 'cotre-de-course');
  const resCotre = jouer(cotre, 'joueur', 'cotre-de-course', pilote2.id);
  assert.equal(resCotre.ok, true);
  assert.equal(resCotre.entite.enCale?.carteId, 'pilote-de-la-carreira', 'le Cotre prend le coût 2');

  // La Barbe-Rousse (coût 6, Abordage 5) prend le Galion (5) — voir aussi
  // le test Cargaison, qui rejoue ce cas complet avec les jetons.
  const amirale = duelVide();
  mana(amirale, 'joueur', 10);
  mana(amirale, 'sorcier', 10);
  donner(amirale, 'sorcier', 'galion-de-la-flotte');
  const galion = jouer(amirale, 'sorcier', 'galion-de-la-flotte').entite;
  donner(amirale, 'joueur', 'la-barbe-rousse');
  const resAmirale = jouer(amirale, 'joueur', 'la-barbe-rousse', galion.id);
  assert.equal(resAmirale.ok, true);
  assert.equal(resAmirale.entite.enCale?.carteId, 'galion-de-la-flotte', 'l’amirale prend le coût 5');
});

test('la désignation différée : la créature se pose, la table désigne, la prize tombe', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  donner(duel, 'sorcier', 'mousse-des-galiotes');
  const mousse = jouer(duel, 'sorcier', 'mousse-des-galiotes').entite;
  donner(duel, 'sorcier', 'tercio-de-cuivre');
  const tercio = jouer(duel, 'sorcier', 'tercio-de-cuivre').entite;
  // La page pose d'abord (`cibleDifferee`) : l'attente s'ouvre sur la table.
  donner(duel, 'joueur', 'rais-de-la-galiote');
  const res = rpgJouerCreature(duel, 'joueur', 'rais-de-la-galiote', null, { cibleDifferee: true });
  assert.equal(res.ok, true);
  assert.equal(res.arriveeEnAttente, true, 'le Raïs attend sa prize');
  assert.equal(duel.arriveeEnAttente?.abordage, 1, 'l’attente porte le seuil');
  assert.equal(duel.arriveeEnAttente?.carteId, 'rais-de-la-galiote');
  assert.equal(duel.joueur.creatures.includes(res.entite), true, 'le Raïs est déjà posé');
  // Un clic illégal (le Tercio coûte 3) est refusé, l'attente reste ouverte.
  assert.equal(rpgResoudreArriveeCiblee(duel, 'joueur', tercio.id).ok, false);
  assert.equal(duel.arriveeEnAttente?.abordage, 1, 'l’attente a survécu au clic illégal');
  assert.equal(duel.sorcier.creatures.includes(tercio), true, 'le Tercio n’a pas bougé');
  // Le clic légal prend la Mousse.
  const resolu = rpgResoudreArriveeCiblee(duel, 'joueur', mousse.id);
  assert.equal(resolu.ok, true);
  assert.equal(duel.arriveeEnAttente, null, 'l’attente est refermée');
  assert.equal(resolu.cible.carteId, 'mousse-des-galiotes');
  assert.equal(res.entite.enCale?.carteId, 'mousse-des-galiotes', 'la Mousse est en cale');
  // Sans cible légale sur la table, la pose différée n'ouvre aucune attente.
  const vide = duelVide();
  mana(vide, 'joueur', 10);
  donner(vide, 'joueur', 'cotre-de-course');
  const resVide = rpgJouerCreature(vide, 'joueur', 'cotre-de-course', null, { cibleDifferee: true });
  assert.equal(resVide.ok, true);
  assert.equal(resVide.arriveeEnAttente, undefined, 'table adverse vide : pas d’attente');
  assert.equal(vide.arriveeEnAttente ?? null, null);
});

test('une capacité de mort ne se déclenche pas sur une prise : le Ghul capturé ne frappe personne', () => {
  // Le Ghul des cendres : 1/1, sa mort inflige 1 dégât à une créature désignée.
  // Pris en cale par le Cotre (Abordage 2) du sorcier à son arrivée : rien.
  const duel = duelVide();
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  donner(duel, 'joueur', 'ghul-des-cendres');
  const ghul = jouer(duel, 'joueur', 'ghul-des-cendres').entite;
  donner(duel, 'sorcier', 'cotre-de-course');
  const cotre = jouer(duel, 'sorcier', 'cotre-de-course', ghul.id).entite;
  assert.equal(cotre.enCale?.carteId, 'ghul-des-cendres', 'le Ghul est pris, pas détruit');
  assert.equal(duel.destructionsEnAttente, undefined, 'aucune désignation de cible en attente');
  assert.equal(JSON.stringify(duel.log).includes('désignez'), false, 'le journal ne demande rien');
  assert.equal(duel.joueur.cimetiere.includes('ghul-des-cendres'), false, 'le Ghul n’est pas au cimetière');
  // Même créature, morte d’une attaque ordinaire : la capacité part bien.
  const duel2 = duelVide();
  mana(duel2, 'joueur', 10);
  mana(duel2, 'sorcier', 10);
  donner(duel2, 'joueur', 'ghul-des-cendres');
  const ghul2 = jouer(duel2, 'joueur', 'ghul-des-cendres').entite;
  donner(duel2, 'sorcier', 'chien-du-guet');
  const tercio = jouer(duel2, 'sorcier', 'chien-du-guet').entite;
  pret(tercio);
  rpgAttaquerCreature(duel2, 'sorcier', tercio.id, ghul2.id);
  assert.equal(duel2.joueur.cimetiere.includes('ghul-des-cendres'), true, 'sans Abordage, le Ghul meurt');
  assert.equal(duel2.destructionsEnAttente?.length, 1, 'sa mort déclenche la désignation de sa victime');
  assert.ok(duel2.log.some((ligne) => ligne.includes('désignez')), 'la désignation s’écrit au journal');

  // La Momie de lin (coût 3) capturée par La Barbe-Rousse (Abordage 5) ne
  // laisse pas de Shabti : la prise court-circuite les « quand meurt » à
  // jetons comme les « quand meurt » à dégâts.
  const momie = duelVide();
  mana(momie, 'joueur', 10);
  mana(momie, 'sorcier', 10);
  momie.joueur.mana = { braise: 6, eau: 6, sable: 6, neige: 6, tenebres: 6 };
  donner(momie, 'joueur', 'momie-de-lin');
  const lin = jouer(momie, 'joueur', 'momie-de-lin').entite;
  donner(momie, 'sorcier', 'la-barbe-rousse');
  const amirale = jouer(momie, 'sorcier', 'la-barbe-rousse', lin.id).entite;
  assert.equal(amirale.enCale?.carteId, 'momie-de-lin', 'la Momie est prise');
  assert.equal(momie.joueur.creatures.length, 0, 'aucun jeton Shabti n’a surgi de ses bandelettes');
  assert.equal(JSON.stringify(momie.log).includes('Shabti'), false, 'le journal n’en parle même pas');
  assert.equal(momie.sorcier.creatures.filter((entite) => entite.carteId === 'corsaire').length, 1,
    'l’unique Corsaire a bien débarqué, lui');

  // Le Harakiri du Soleil rouge non plus : pris, le Samouraï du torii (coût 4)
  // ne frappe personne en tombant — La Barbe-Rousse le prend vif.
  const duelHarakiri = duelVide();
  mana(duelHarakiri, 'joueur', 10);
  mana(duelHarakiri, 'sorcier', 10);
  duelHarakiri.joueur.mana = { braise: 6, eau: 6, sable: 6, neige: 6, tenebres: 6 };
  donner(duelHarakiri, 'joueur', 'samourai-du-torii');
  const samourai = jouer(duelHarakiri, 'joueur', 'samourai-du-torii').entite;
  donner(duelHarakiri, 'sorcier', 'la-barbe-rousse');
  const amiralePrenue = jouer(duelHarakiri, 'sorcier', 'la-barbe-rousse', samourai.id).entite;
  assert.equal(amiralePrenue.enCale?.carteId, 'samourai-du-torii', 'le Samouraï est pris');
  assert.equal(amiralePrenue.pv, amiralePrenue.def, 'aucun combat, aucune riposte : aucune dernière frappe d’Harakiri');
  assert.equal(JSON.stringify(duelHarakiri.log).includes('Harakiri'), false, 'le journal ignore le Harakiri');
});

test('une seule place en cale : le Grappin ne reprend pas sur un porteur déjà plein', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  // Le Raïs du joueur capture la Mousse du sorcier.
  const { rais } = priseDeBase(duel);
  assert.ok(rais.enCale, 'la première victime est en cale');
  // Le Grappin s'attache au Raïs déjà plein : aucune désignation ne s'ouvre,
  // la seconde Mousse reste sur la table.
  donner(duel, 'sorcier', 'mousse-des-galiotes');
  const seconde = jouer(duel, 'sorcier', 'mousse-des-galiotes').entite;
  donner(duel, 'joueur', 'grappin-d-abordage');
  assert.equal(rpgJouerArme(duel, 'joueur', 'grappin-d-abordage', rais.id).ok, true);
  assert.equal(duel.arriveeEnAttente ?? null, null, 'un porteur plein n’ouvre aucune désignation');
  assert.equal(duel.sorcier.creatures.includes(seconde), true, 'la seconde Mousse tient la table');
  assert.equal(rais.enCale.carteId, 'mousse-des-galiotes', 'et la cale n’a pas changé de main');
  // Chaque capteur a SA place : un second Raïs prend la seconde Mousse.
  donner(duel, 'joueur', 'rais-de-la-galiote');
  const secondRais = jouer(duel, 'joueur', 'rais-de-la-galiote', seconde.id).entite;
  assert.equal(secondRais.enCale?.carteId, 'mousse-des-galiotes', 'l’autre cale s’est remplie');
});

test('la cale ne se rachète pas : seul un départ de table du capteur libère la détenue', () => {
  const duel = duelVide();
  const { rais } = priseDeBase(duel);
  // Le moteur ne connaît plus de rachat : aucun export de rançon ne subsiste.
  for (const nom of ['rpgRanconner', 'rpgPeutRanconner', 'rpgPriXRancon', 'rpgSorcierRanconnerIA']) {
    assert.equal(nom in moteurDuel, false, `${nom} a disparu du moteur : le rachat n’existe plus`);
  }
  // Le propriétaire a beau avoir du mana plein et son tour, la cale reste fermée.
  duel.tour = 'sorcier';
  mana(duel, 'sorcier', 10);
  duel.finDeTour = { cote: 'joueur' };
  assert.ok(rais.enCale, 'la Mousse reste détenue tant que le Raïs tient la table');
  assert.equal(duel.sorcier.creatures.length, 0, 'aucune créature ne revient d’elle-même');
  assert.equal(duel.sorcier.main.includes('mousse-des-galiotes'), false, 'et rien n’arrive en main');
  duel.finDeTour = null;
});

test('la mort du capteur rend la détenue EN JEU, avec ses statistiques de prise et sans effet d’arrivée', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  // Tislit des aures (1/1, arrivée : piochez une carte) est la proie du Raïs.
  donner(duel, 'sorcier', 'tislit-des-aures');
  const tislit = jouer(duel, 'sorcier', 'tislit-des-aures').entite;
  // Elle a grandi avant la prise : ce sont CES chiffres que la cale garde.
  tislit.atk = 3;
  tislit.def = 4;
  tislit.pvMax = 4;
  tislit.pv = 4;
  const deckApresArrivee = duel.sorcier.deck.length;
  donner(duel, 'joueur', 'rais-de-la-galiote');
  const rais = jouer(duel, 'joueur', 'rais-de-la-galiote', tislit.id).entite;
  assert.equal(rais.enCale?.carteId, 'tislit-des-aures', 'la prise se fait à l’arrivée');
  assert.equal(duel.sorcier.creatures.includes(tislit), false, 'la détenue quitte le champ');

  // Le Raïs meurt au combat : sa cale s’ouvre et la détenue revient sur le champ.
  donner(duel, 'sorcier', 'anqa-des-braises');
  const anqa = jouer(duel, 'sorcier', 'anqa-des-braises').entite;
  pret(anqa);
  rpgAttaquerCreature(duel, 'sorcier', anqa.id, rais.id);
  assert.equal(duel.joueur.creatures.includes(rais), false, 'le capteur est mort');
  const revenue = duel.sorcier.creatures.find((entite) => entite.carteId === 'tislit-des-aures');
  assert.ok(revenue, 'la détenue revient en jeu, pas en main');
  assert.equal(revenue.atk, 3, 'l’attaque de la prise est rendue');
  assert.equal(revenue.def, 4, 'la défense de la prise aussi');
  assert.equal(revenue.pv, 4, 'avec ses points de vie d’avant la cale');
  assert.equal(duel.sorcier.main.includes('tislit-des-aures'), false, 'elle ne repasse pas en main');
  assert.equal(duel.sorcier.cimetiere.includes('tislit-des-aures'), false, 'elle n’est pas au cimetière non plus');
  assert.equal(duel.sorcier.deck.length, deckApresArrivee, 'aucun effet d’arrivée ne se rejoue');
  assert.equal(revenue.malInvocation, true, 'mal d’invocation : le retour n’offre pas d’attaque gratuite');
  assert.match(duel.log.at(-2) ?? duel.log.at(-1) ?? '', /revient en jeu avec 3\/4/,
    'le journal dit le retour et ses chiffres');
});

test('la cale s’ouvre à la mort du capteur : en jeu, ou en main quand le champ est plein', () => {
  // Mort du capteur : la détenue revient EN JEU.
  const mort = duelVide();
  const { rais: raisMort } = priseDeBase(mort);
  assert.equal(rpgBlesserCreature(mort, 'joueur', raisMort.id, 99).ok, true);
  assert.equal(mort.joueur.creatures.includes(raisMort), false, 'le capteur est mort');
  assert.ok(mort.sorcier.creatures.some((entite) => entite.carteId === 'mousse-des-galiotes'),
    'sa cale s’est ouverte en jeu, chez son propriétaire');
  assert.equal(mort.sorcier.main.includes('mousse-des-galiotes'), false, 'pas en main : le capteur a coulé');

  // Champ plein chez le propriétaire : pas de place, la carte repart en main.
  const plein = duelEssai();
  const { rais: raisPlein } = priseDeBase(plein);
  mana(plein, 'sorcier', 20);
  let pose;
  do {
    donner(plein, 'sorcier', 'chacal-du-seuil');
    pose = jouer(plein, 'sorcier', 'chacal-du-seuil');
  } while (pose.ok);
  assert.equal(pose.raison, 'champ-plein');
  assert.equal(rpgBlesserCreature(plein, 'joueur', raisPlein.id, 99).ok, true);
  assert.ok(plein.sorcier.main.includes('mousse-des-galiotes'),
    'sans place libre, la détenue retourne en main au lieu de déborder du champ');
});

test('la capture d’un capteur ouvre sa propre cale : la prisonnière du prisonnier s’échappe', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  // Le Raïs du joueur capture la Mousse du sorcier.
  const { rais, mousse } = priseDeBase(duel);
  assert.ok(rais.enCale);
  assert.equal(duel.sorcier.creatures.includes(mousse), false);
  // Le Cotre du sorcier (Abordage 2) ARRIVE et prend le Raïs (coût 2) : la
  // cale du Raïs s'ouvre avant sa propre capture — la Mousse s'échappe.
  donner(duel, 'sorcier', 'cotre-de-course');
  const cotre = jouer(duel, 'sorcier', 'cotre-de-course', rais.id).entite;
  assert.ok(cotre.enCale, 'le Cotre détient le Raïs');
  assert.equal(cotre.enCale.carteId, 'rais-de-la-galiote');
  assert.ok(duel.sorcier.main.includes('mousse-des-galiotes'), 'la cale du Raïs s’est ouverte avant sa capture');
});

test('la Tenacité refuse la cale, les boucliers ne comptent plus : la prise ne blesse pas', () => {
  const tenacite = duelVide();
  mana(tenacite, 'joueur', 10);
  mana(tenacite, 'sorcier', 10);
  donner(tenacite, 'sorcier', 'mousse-des-galiotes');
  const mousse = jouer(tenacite, 'sorcier', 'mousse-des-galiotes').entite;
  mousse.tenaciteDisponible = true;
  // Désignée d'avance : la pose est refusée.
  donner(tenacite, 'joueur', 'rais-de-la-galiote');
  assert.equal(jouer(tenacite, 'joueur', 'rais-de-la-galiote', mousse.id).ok, false,
    'on ne prend pas ce qui refuse de mourir : cible illégale');
  // Posé sans désignation : l'auto-pick l'ignore, aucune prise.
  const rais = jouer(tenacite, 'joueur', 'rais-de-la-galiote').entite;
  assert.equal(rais.enCale, null, 'la Mousse tenace n’a pas été prise');
  assert.equal(tenacite.sorcier.creatures.includes(mousse), true, 'elle tient la table');
  // Elle meurt normalement au combat, et sa renaissance est promise.
  pret(rais);
  rpgAttaquerCreature(tenacite, 'joueur', rais.id, mousse.id);
  assert.equal(tenacite.sorcier.cimetiere.length, 1, 'la Mousse tenace tombe comme les autres');
  assert.ok(
    tenacite.sorcier.retoursProgrammes?.some((retour) => retour.carteId === 'mousse-des-galiotes' && retour.tenacite),
    'sa renaissance est promise au prochain tour de son camp',
  );

  // Un bouclier n'empêche plus la prise : la capture ne passe pas par les
  // blessures — la Mousse blindée part en cale, intacte sous ses plaques.
  const bouclier = duelVide();
  mana(bouclier, 'joueur', 10);
  mana(bouclier, 'sorcier', 10);
  donner(bouclier, 'sorcier', 'mousse-des-galiotes');
  const blindee = jouer(bouclier, 'sorcier', 'mousse-des-galiotes').entite;
  blindee.bouclier = 5;
  donner(bouclier, 'joueur', 'rais-de-la-galiote');
  const raisBlindage = jouer(bouclier, 'joueur', 'rais-de-la-galiote', blindee.id).entite;
  assert.equal(raisBlindage.enCale?.carteId, 'mousse-des-galiotes', 'le bouclier n’a rien arrêté');
  assert.equal(bouclier.sorcier.cimetiere.length, 0, 'personne n’est mort');
});

test('le jeton Corsaire n’accoste pas : créé par effet, il ne prend rien', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  donner(duel, 'sorcier', 'mousse-des-galiotes');
  const mousse = jouer(duel, 'sorcier', 'mousse-des-galiotes').entite;
  // La Barbe-Rousse débarque un Corsaire par effet, pas depuis la main :
  // il ne déclenche donc pas l'Abordage.
  donner(duel, 'joueur', 'la-barbe-rousse');
  const amirale = jouer(duel, 'joueur', 'la-barbe-rousse', mousse.id).entite;
  const corsaires = duel.joueur.creatures.filter((entite) => entite.carteId === 'corsaire');
  assert.equal(corsaires.length, 1, 'un seul Corsaire a débarqué');
  assert.ok(corsaires.every((entite) => entite.enCale === null), 'aucun Corsaire n’a pris la moindre prize');
  // Même la fiche du jeton ne porte plus le mot-clé : il n’y a plus rien à
  // prêter à ce qui ne se joue pas depuis la main.
  assert.equal(RPG_LETTRES_DE_MARQUE_JETONS[0].abordage, undefined, 'la fiche du Corsaire est muette');
});

test('le Pilote de la Carreira cherche une carte Navire dans le deck à son arrivée', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 12);
  mana(duel, 'sorcier', 12);
  donner(duel, 'sorcier', 'mousse-des-galiotes');
  const mousse = jouer(duel, 'sorcier', 'mousse-des-galiotes').entite;
  // Le paquet contient un Navire noyé parmi d'autres cartes : le Pilote le
  // tire et le met en main, sans toucher à la table.
  duel.joueur.deck = ['fennec-des-decombres', 'drakkar-a-tete-de-dragon', 'chien-du-guet'];
  donner(duel, 'joueur', 'pilote-de-la-carreira');
  const pilote = jouer(duel, 'joueur', 'pilote-de-la-carreira').entite;
  assert.equal(pilote.enCale, null, 'le Pilote ne prend rien lui-même');
  assert.equal(duel.sorcier.creatures.includes(mousse), true, 'la Mousse tient encore la table');
  assert.ok(!duel.joueur.prochaineArriveeAbordage, 'le Pilote n’ouvre plus de routier d’Abordage');
  assert.ok(!duel.joueur.abordageDesArrivees, 'aucun drapeau de tour n’est levé');
  assert.ok(duel.joueur.main.includes('drakkar-a-tete-de-dragon'), 'le Navire cherché rejoint la main');
  assert.equal(duel.joueur.deck.includes('drakkar-a-tete-de-dragon'), false, 'le Navire a quitté le deck');
  assert.equal(duel.joueur.deck.length, 2, 'une seule carte est sortie du paquet');

  // Sans Navire au deck, l'arrivée se dissipe sans rien déplacer.
  const sec = duelVide();
  mana(sec, 'joueur', 10);
  sec.joueur.deck = ['fennec-des-decombres', 'chien-du-guet'];
  donner(sec, 'joueur', 'pilote-de-la-carreira');
  const deckAvant = sec.joueur.deck.length;
  const mainAvant = sec.joueur.main.length;
  assert.equal(jouer(sec, 'joueur', 'pilote-de-la-carreira').ok, true);
  assert.equal(sec.joueur.deck.length, deckAvant, 'aucune carte sortie du paquet sans Navire');
  assert.equal(sec.joueur.main.length, mainAvant - 1, 'le Pilote quitte la main sans être remplacé par une recherche');
});

test('le Négociant des prises encaisse sa commission à chaque créature mise en cale', () => {
  const duel = duelVide();
  duel.joueur.deck = ['fennec-des-decombres', 'fennec-des-decombres'];
  mana(duel, 'joueur', 10);
  mana(duel, 'sorcier', 10);
  // Le Négociant du joueur regarde la mer ; le Raïs du sorcier ARRIVE et
  // prend la Mousse du joueur (coût 1 ≤ seuil 1) : la commission tombe à la
  // prise, sans rien payer.
  donner(duel, 'joueur', 'negociant-des-ranscons');
  jouer(duel, 'joueur', 'negociant-des-ranscons');
  donner(duel, 'joueur', 'mousse-des-galiotes');
  const mousse = jouer(duel, 'joueur', 'mousse-des-galiotes').entite;
  const deckAvant = duel.joueur.deck.length;
  donner(duel, 'sorcier', 'rais-de-la-galiote');
  const rais = jouer(duel, 'sorcier', 'rais-de-la-galiote', mousse.id).entite;
  assert.ok(rais.enCale, 'le Raïs du sorcier détient la Mousse du joueur');
  assert.equal(duel.joueur.deck.length, deckAvant - 1, 'le Négociant a pioché sa commission à la prise');
});

test('l’IA du sorcier choisit sa prise la plus précieuse parmi les légales', () => {
  const prise = duelVide();
  mana(prise, 'joueur', 10);
  mana(prise, 'sorcier', 10);
  donner(prise, 'joueur', 'mousse-des-galiotes');
  jouer(prise, 'joueur', 'mousse-des-galiotes');
  donner(prise, 'joueur', 'le-brulot');
  const brulot = jouer(prise, 'joueur', 'le-brulot').entite;
  donner(prise, 'joueur', 'tercio-de-cuivre');
  const tercio = jouer(prise, 'joueur', 'tercio-de-cuivre').entite; // coût 3 : trop cher
  donner(prise, 'sorcier', 'cotre-de-course');
  const cotre = jouer(prise, 'sorcier', 'cotre-de-course').entite;
  assert.equal(cotre.enCale?.carteId, 'mousse-des-galiotes',
    'le Brûlot coûte 3 et dépasse désormais le seuil de prise du Cotre');
  assert.equal(prise.joueur.creatures.includes(brulot), true);
  assert.equal(prise.joueur.creatures.includes(tercio), true, 'le Tercio coûteux reste sur la table');
});

test('rien ne rend une prise trop chère : même riche, l’IA ne rachète plus la cale adverse', () => {
  // La disparition de la rançon vaut aussi pour l'IA : sa préparation de tour
  // ne paie plus rien pour récupérer une créature détenue.
  const cher = duelVide();
  mana(cher, 'joueur', 10);
  mana(cher, 'sorcier', 10);
  donner(cher, 'sorcier', 'galion-de-la-flotte');
  const galion = jouer(cher, 'sorcier', 'galion-de-la-flotte').entite;
  donner(cher, 'joueur', 'la-barbe-rousse');
  const amirale = jouer(cher, 'joueur', 'la-barbe-rousse', galion.id).entite;
  assert.equal(amirale.enCale?.carteId, 'galion-de-la-flotte', 'le Galion est détenu');
  cher.tour = 'sorcier';
  mana(cher, 'sorcier', 10);
  rpgTourSorcierPreparationIA(cher);
  assert.ok(amirale.enCale, 'le Galion croupit en cale : l’IA ne rachète pas');
  assert.equal(cher.sorcier.main.includes('galion-de-la-flotte'), false, 'rien ne revient en main');
});

test('La Barbe Noire maudit tout le camp adverse tant qu’elle est en jeu', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 20);
  mana(duel, 'sorcier', 20);
  // Le Tercio (coût 2) sera la proie de l'Abordage 4 ; la Rousse (coût 5)
  // reste sur la table et sert de témoin du malus.
  donner(duel, 'sorcier', 'tercio-de-cuivre');
  const tercio = jouer(duel, 'sorcier', 'tercio-de-cuivre').entite;
  donner(duel, 'sorcier', 'la-barbe-rousse');
  const rousse = jouer(duel, 'sorcier', 'la-barbe-rousse').entite;
  const atkRousse = rousse.atk;
  donner(duel, 'joueur', 'chien-du-guet');
  const mien = jouer(duel, 'joueur', 'chien-du-guet').entite;
  const atkMien = mien.atk;
  const pvSorcier = duel.sorcier.pv;

  donner(duel, 'joueur', 'la-barbe-noire');
  const noire = jouer(duel, 'joueur', 'la-barbe-noire', tercio.id).entite;
  assert.ok(noire.enCale?.carteId === 'tercio-de-cuivre', 'l’Abordage 4 a pris le Tercio à l’arrivée');
  assert.deepEqual([noire.atk, noire.def, noire.defenseur], [4, 5, true],
    'la Noire est un 4/5 fixe avec Défenseur — plus aucun visage');
  assert.equal(noire.visage, undefined, 'le champ `visage` a disparu des entités');
  assert.equal(rousse.atk, atkRousse - 2, 'la créature adverse déjà en jeu perd 2 ATQ');
  assert.equal(mien.atk, atkMien, 'son propre camp est épargné');
  assert.equal(duel.sorcier.pv, pvSorcier, 'le sorcier adverse n’est pas une créature');

  // Une créature qui arrive APRÈS la source est maudite elle aussi.
  donner(duel, 'sorcier', 'chien-du-guet');
  const nouveau = jouer(duel, 'sorcier', 'chien-du-guet').entite;
  assert.equal(nouveau.atk, 0, '2/2 → 0/2 : le plancher de 0 est respecté');
  assert.equal(nouveau.def, 2, 'la défense ne bouge pas (-2/-0)');

  // Le malus ne se rejoue pas à chaque rafraîchissement : la table bouge,
  // les chiffres restent stables.
  rpgFinDeTour(duel);
  rpgFinDeTour(duel);
  assert.equal(rousse.atk, atkRousse - 2, 'aucune dérive au fil des tours');
  assert.equal(nouveau.atk, 0);

  // Quand la source quitte la table, la Malédiction se lève partout.
  assert.equal(rpgBlesserCreature(duel, 'joueur', noire.id, 100, 'braise').ok, true);
  assert.equal(rousse.atk, atkRousse, 'la Rousse retrouve son attaque');
  assert.equal(nouveau.atk, 2, 'le nouveau venu aussi');
  assert.ok(duel.log.some((ligne) => ligne.startsWith('La Malédiction se lève')),
    'le journal annonce la levée du malus');
});

test('les révisions des cartes corsaires affichent les bons chiffres et effets', () => {
  const renegat = cardById('le-renegat');
  assert.deepEqual([renegat.cost, renegat.atk, renegat.def], [3, 3, 3]);
  const pilote = cardById('pilote-de-la-carreira');
  assert.deepEqual([pilote.cost, pilote.atk, pilote.def], [2, 2, 1]);

  const galion = cardById('galion-de-la-flotte');
  assert.equal(galion.abordage, 4);
  assert.doesNotMatch(galion.text, /Cargaison/);
  const barbeRousse = cardById('la-barbe-rousse');
  assert.equal(barbeRousse.abordage, 5);
  assert.doesNotMatch(barbeRousse.text, /créez un jeton Corsaire/);
});

test('La légende du Hollandais volant (ex-Vengeance) : 2/4 avec Attaque ciblée, +2/+0 et Butin uniquement quand sa cale est occupée', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 12);
  mana(duel, 'sorcier', 12);
  assert.equal(cardById('la-vengeance-de-la-reine-anne').name, 'La légende du Hollandais volant',
    'la Vengeance a changé de nom — son identifiant, lui, demeure pour les collections');
  donner(duel, 'sorcier', 'mousse-des-galiotes');
  const mousse = jouer(duel, 'sorcier', 'mousse-des-galiotes').entite;
  donner(duel, 'joueur', 'la-vengeance-de-la-reine-anne');
  const hollandais = jouer(duel, 'joueur', 'la-vengeance-de-la-reine-anne', mousse.id).entite;

  assert.equal(hollandais.pvMax, 4, 'le vaisseau fantôme est un 2/4');
  assert.equal(hollandais.coupRapide, true, 'avec Attaque ciblée');
  assert.equal(hollandais.enCale?.carteId, 'mousse-des-galiotes', 'il garde son Abordage 3');
  assert.equal(hollandais.atk, 4, 'la cale comble donne +2 attaque');
  assert.equal(hollandais.butin, true, 'la cale comble donne Butin');

  // La cale ne se rachète pas : il faut tuer le Hollandais pour que la Mousse
  // quitte sa cale — et comme la mort rend en jeu, elle n'arrive pas en main.
  assert.equal(rpgBlesserCreature(duel, 'joueur', hollandais.id, 99).ok, true);
  assert.equal(hollandais.enCale, null);
  assert.equal(hollandais.atk, 2, 'le bonus disparaît avec la prisonnière');
  assert.equal(hollandais.butin, false, 'le Butin conditionnel disparaît lui aussi');
});

test('la Prime du Chasseur d’Ocracoke pioche quand il détruit une créature pirate qualifiée', () => {
  const duel = duelVide();
  mana(duel, 'joueur', 12);
  mana(duel, 'sorcier', 12);
  donner(duel, 'sorcier', 'cotre-de-course');
  const cotre = jouer(duel, 'sorcier', 'cotre-de-course').entite;
  donner(duel, 'joueur', 'le-chasseur-d-ocracoke');
  const chasseur = jouer(duel, 'joueur', 'le-chasseur-d-ocracoke').entite;
  duel.joueur.deck = ['mousse-des-galiotes'];
  const mainAvant = duel.joueur.main.length;

  pret(chasseur);
  assert.equal(rpgAttaquerCreature(duel, 'joueur', chasseur.id, cotre.id).ok, true);
  assert.equal(duel.sorcier.creatures.some((entite) => entite.id === cotre.id), false);
  assert.equal(duel.joueur.main.length, mainAvant + 1, 'la Prime fait piocher exactement une carte');
  assert.equal(chasseur.coupRapide, true);
  assert.equal(chasseur.atk, 3, 'le Chasseur est un 3/6');
  assert.equal(chasseur.pvMax, 6);
  assert.ok(!cardById(chasseur.carteId).insaisissable, 'Insaisissable lui a été retiré');
  assert.equal(cardById(chasseur.carteId).traquePirates, 3, 'il traque à +3/+0');
});

test('La Traque du Chasseur : +3/+0 contre les proies de la course, rien contre les autres', () => {
  // — Contre une proie (La Barbe-Rousse, 4/5 avec Abordage) : 3 + 3 = 6
  // dégâts la font sombrer malgré ses 5 PV, et la Prime paie en sus.
  const duel = duelVide();
  mana(duel, 'joueur', 12);
  mana(duel, 'sorcier', 12);
  donner(duel, 'sorcier', 'la-barbe-rousse');
  const proie = jouer(duel, 'sorcier', 'la-barbe-rousse').entite;
  donner(duel, 'joueur', 'le-chasseur-d-ocracoke');
  const chasseur = jouer(duel, 'joueur', 'le-chasseur-d-ocracoke').entite;
  duel.joueur.deck = ['mousse-des-galiotes'];
  const mainAvant = duel.joueur.main.length;
  pret(chasseur);
  assert.equal(rpgAttaquerCreature(duel, 'joueur', chasseur.id, proie.id).ok, true);
  assert.equal(duel.sorcier.creatures.some((entite) => entite.id === proie.id), false,
    'la Traque achève une proie que ses 3 d’attaque seuls épargnaient');
  assert.ok(duel.joueur.creatures.includes(chasseur), 'le Chasseur survit à la riposte de 4');
  assert.equal(duel.joueur.main.length, mainAvant + 1, 'la Prime pioche sur la traque réussie');
  assert.ok(duel.log.some((ligne) => ligne.startsWith('Traque')), 'la Traque s’écrit au journal');

  // — Contre une créature ordinaire (Tercio de cuivre, 2/4, aucun mot de la
  // course) : 3 dégâts seulement, elle tient, aucune Traque à consigner.
  const neutre = duelVide();
  mana(neutre, 'joueur', 12);
  mana(neutre, 'sorcier', 12);
  donner(neutre, 'sorcier', 'tercio-de-cuivre');
  const tercio = jouer(neutre, 'sorcier', 'tercio-de-cuivre').entite;
  donner(neutre, 'joueur', 'le-chasseur-d-ocracoke');
  const chasseur2 = jouer(neutre, 'joueur', 'le-chasseur-d-ocracoke').entite;
  pret(chasseur2);
  const journalAvant = neutre.log.length;
  assert.equal(rpgAttaquerCreature(neutre, 'joueur', chasseur2.id, tercio.id).ok, true);
  assert.ok(neutre.sorcier.creatures.includes(tercio), 'facé à la loi ordinaire : 3 dégâts n’entament que 3 PV');
  assert.equal(tercio.pv, 1);
  assert.equal(neutre.log.slice(journalAvant).some((ligne) => ligne.startsWith('Traque')), false,
    'rien à traquer sur une cible qui ne fait pas la course');
});

test('la Source de Bimini porte ses trois Heures, change d’étape et consacre définitivement une créature', () => {
  const duel = duelVide(); duel.numeroTour = 20; duel.premierTour = false;
  mana(duel, 'joueur', 20);
  donner(duel, 'joueur', 'tercio-de-cuivre');
  const cible = jouer(duel, 'joueur', 'tercio-de-cuivre').entite;
  cible.pv = 1;
  cible.def = 1;
  duel.joueur.invocationNormaleJouee = false;
  donner(duel, 'joueur', 'source-de-bimini');
  const source = jouer(duel, 'joueur', 'source-de-bimini').entite;

  assert.equal(source.heures.restants, 3);
  assert.match(cardArtEntite(source), /source-de-bimini\.jpg/);
  assert.equal(rpgPeutAttaquer(source), false, 'un Site ne peut jamais attaquer');
  rpgBlesserCreature(duel, 'joueur', source.id, 99, 'braise');
  assert.ok(duel.joueur.creatures.includes(source), 'la Source est indestructible');

  rpgFinDeTour(duel); // tour du sorcier
  rpgFinDeTour(duel); // tour du joueur : 2
  assert.equal(source.heures.restants, 2);
  assert.match(cardArtEntite(source), /source-de-bimini-2\.jpg/);
  rpgFinDeTour(duel);
  rpgFinDeTour(duel); // 1
  assert.equal(source.heures.restants, 1);
  assert.match(cardArtEntite(source), /source-de-bimini-1\.jpg/);
  rpgFinDeTour(duel);
  rpgFinDeTour(duel); // 0, choix
  assert.equal(source.heures, null);
  assert.match(cardArtEntite(source), /source-de-bimini-0\.jpg/);
  assert.equal(duel.siteEnAttente?.recompense, 'bimini');
  assert.ok(duel.joueur.creatures.includes(source), 'la Source reste en jeu pendant le choix');
  assert.equal(rpgResoudreSiteCible(duel, 'joueur', source.id).ok, false);
  assert.ok(duel.joueur.creatures.includes(source), 'un choix invalide ne consomme pas le Site');

  const res = rpgResoudreSiteCible(duel, 'joueur', cible.id);
  assert.equal(res.ok, true);
  assert.equal(cible.atk, 7, 'le Tercio a grandi trois fois (+3) avant la consécration (+3)');
  assert.equal(cible.pvMax, 8);
  assert.equal(cible.pv, 8, 'la créature est entièrement soignée après le +3/+3');
  assert.equal(cible.def, 8);
  assert.equal(cible.bouclier, 1);
  assert.equal(cible.tenaciteDisponible, true);
  assert.equal(duel.siteEnAttente, null);
  assert.ok(duel.joueur.creatures.includes(source), 'le Site reste éveillé après sa résolution');
  assert.equal(source.pv, 8);
  assert.equal(duel.joueur.cimetiere.filter(id => id === 'source-de-bimini').length, 0);
});

test('le Trésor de Lima porte deux Heures puis fait piocher deux cartes', () => {
  const duel = duelVide(); duel.numeroTour = 20; duel.premierTour = false;
  mana(duel, 'joueur', 10);
  donner(duel, 'joueur', 'le-tresor-de-lima');
  const tresor = jouer(duel, 'joueur', 'le-tresor-de-lima').entite;
  duel.joueur.deck = ['mousse-des-galiotes', 'tercio-de-cuivre', 'le-brulot', 'haut-fond'];

  assert.equal(tresor.heures.restants, 2);
  rpgFinDeTour(duel);
  rpgFinDeTour(duel); // pioche de tour + une Heure restante
  assert.equal(tresor.heures.restants, 1);
  assert.equal(duel.joueur.main.length, 1);
  rpgFinDeTour(duel);
  rpgFinDeTour(duel); // pioche de tour + les deux cartes du Trésor
  assert.equal(tresor.heures, null);
  assert.equal(duel.joueur.main.length, 4, 'deux pioches normales et deux cartes du Trésor');
  assert.equal(duel.joueur.deck.length, 0);
  assert.ok(duel.joueur.creatures.includes(tresor), 'le Trésor reste éveillé');
  assert.equal(tresor.pv, 7);
  assert.equal(duel.joueur.cimetiere.filter(id => id === 'le-tresor-de-lima').length, 0);
});

test('les quatre nouvelles cartes pirates sont révélées avec leurs peintures d’étapes', () => {
  assert.equal(cardById('la-vengeance-de-la-reine-anne').rarity, 'rare');
  assert.equal(cardById('la-vengeance-de-la-reine-anne').name, 'La légende du Hollandais volant');
  assert.equal(cardById('le-chasseur-d-ocracoke').rarity, 'mythique');
  assert.equal(cardById('source-de-bimini').kind, 'site');
  assert.equal(cardById('source-de-bimini').rarity, 'mythique');
  assert.equal(cardById('le-tresor-de-lima').site.compteurs, 2);
  assert.equal(carteReveleePar('la-vengeance-de-la-reine-anne')?.etageId, 'sables-2');
  assert.equal(carteReveleePar('le-tresor-de-lima')?.etageId, 'sables-2');
  assert.equal(carteReveleePar('le-chasseur-d-ocracoke')?.etageId, 'sables-3');
  assert.equal(carteReveleePar('source-de-bimini')?.etageId, 'sables-3');

  for (const id of [
    'la-vengeance-de-la-reine-anne', 'le-chasseur-d-ocracoke',
    'source-de-bimini', 'source-de-bimini-2', 'source-de-bimini-1', 'source-de-bimini-0',
    'le-tresor-de-lima', 'le-tresor-de-lima-1', 'le-tresor-de-lima-0',
  ]) {
    assert.ok(existsSync(art(id)), `${id} a sa peinture plein art`);
  }
  assert.ok(puissanceCarte(cardById('source-de-bimini')) > 40, 'le Site mythique valorise sa récompense différée');
});


test('les Sites achevés restent éveillés des deux camps même sans cible ni cartes, sans destruction', () => {
  for (const cote of ['joueur', 'sorcier']) {
    for (const id of ['source-de-bimini', 'le-tresor-de-lima']) {
      const duel = duelVide(); duel.numeroTour = 20; duel.premierTour = false; duel.tour = cote; mana(duel, cote, 20); donner(duel, cote, id);
      const site = jouer(duel, cote, id).entite;
      const avant = rpgNombreDestructions(duel);
      site.heures.restants = 1;
      duel.tour = cote === 'joueur' ? 'sorcier' : 'joueur';
      rpgFinDeTour(duel);
      assert.ok(duel[cote].creatures.includes(site)); assert.equal(site.pv, cardById(id).site.pv);
      assert.equal(duel[cote].cimetiere.filter(c => c === id).length, 0);
      assert.equal(rpgNombreDestructions(duel), avant);
      rpgFinDeTour(duel); rpgFinDeTour(duel);
      assert.equal(duel[cote].cimetiere.filter(c => c === id).length, 0);
    }
  }
});

test('la Source du sorcier reste éveillée après la consécration automatique', () => {
  const duel = duelVide(); duel.numeroTour = 20; duel.premierTour = false; duel.tour = 'sorcier'; mana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'tercio-de-cuivre'); const cible = jouer(duel, 'sorcier', 'tercio-de-cuivre').entite;
  duel.sorcier.invocationNormaleJouee = false;
  donner(duel, 'sorcier', 'source-de-bimini'); const site = jouer(duel, 'sorcier', 'source-de-bimini').entite;
  site.heures.restants = 1; const avant = cible.atk;
  duel.tour = 'joueur'; rpgFinDeTour(duel);
  assert.equal(cible.atk, avant + 4); // croissance au début du tour et don de Bimini
  assert.ok(duel.sorcier.creatures.includes(site));
  assert.equal(duel.sorcier.cimetiere.filter(id => id === 'source-de-bimini').length, 0);
  assert.equal(duel.siteEnAttente, null);
});
