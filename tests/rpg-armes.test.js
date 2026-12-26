/**
 * Les armes du Sablier — le prototype du cinquième type de cartes.
 *
 * Quatre armes, une par élément, jouées depuis la main et attachées
 * directement à une créature alliée : bonus +attaque/+défense, mot-clé donné
 * (Infiltration, Envol, Rapidité, immunité) ou effet propre (les serpents du Bâton, à son
 * arrivée puis à la demande contre 3 manas), une seule par créature, et
 * l'arme tombe au cimetière quand son porteur quitte la table — détruit ou
 * renvoyé en main. Ces contrôles tiennent le catalogue, le moteur
 * (`rpgJouerArme`, `rpgActiverArme`), l'IA du sorcier et les decks.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import {
  rpgActiverArme,
  rpgFinDeTour,
  rpgBlesserCreature,
  rpgAttaquerCreature,
  rpgPeutBloquerAttaquant,
  rpgChoisirBloqueurs,
  rpgLancerAttaque,
  rpgEstProtegee,
  rpgSorcierActiverArmes,
} from '../src/games/rpgDuel.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { CATALOGUE_DU_COMPOSEUR, RPG_ARME_CARDS, cardById, carteEstArme, rpgValiderDeck } from '../src/games/rpgCards.js';
import { composerDeck } from '../src/games/rpgDeckComposer.js';
import { COLLECTION_DEPART, carteReveleePar } from '../src/games/rpgCollection.js';
import { rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgJouerArmeEnScene as rpgJouerArme } from './helpers/rpg-scene.js';

const duelVide = () => rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
const donner = (duel, cote, id) => duel[cote].main.push(id);
const manaPlein = (duel, cote) => { duel[cote].mana = { braise: 9, eau: 9, sable: 9, neige: 9 }; };

/** Pose une créature et rend son entité : le futur porteur. */
const poser = (duel, cote, id) => {
  donner(duel, cote, id);
  manaPlein(duel, cote);
  const res = rpgJouerCreature(duel, cote, id);
  assert.equal(res.ok, true, `${id} entre en jeu`);
  if (id === 'seigneur-des-machoires') Object.assign(res.entite, { tenaciteDisponible: false, tribut: 0 });
  return res.entite;
};

/** Attache une arme à un porteur et rend l'entité. */
const equiper = (duel, cote, armeId, entite) => {
  donner(duel, cote, armeId);
  manaPlein(duel, cote);
  const res = rpgJouerArme(duel, cote, armeId, entite.id);
  assert.equal(res.ok, true, `${armeId} s'attache à ${entite.name}`);
  return res.entite;
};

// ── Le catalogue ────────────────────────────────────────────────────────────

/**
 * Les dix équipements du Sable (`docs/rpg/14-equipements-du-sable.md`) sont
 * venus s'ajouter au prototype : pour que ces contrôles historiques restent
 * lisibles, ils continuent de ne regarder que les quatre armes d'origine. Le
 * lot a son propre fichier de tests (`tests/rpg-equipements-sable.test.js`).
 */
const LOT_EQUIPEMENTS_SABLE = [
  'sandales-de-tislit', 'cuirasse-de-sel', 'javelot-du-beffroi',
  'licou-du-chien-de-sable', 'boussole-du-hoggar', 'harnais-du-mehari',
  'masque-du-guetteur', 'jitte-d-amayas', 'lame-des-ergs', 'takouba-de-tin-hinan',
  'sphere-de-rotation',
];
const ARMES_PROTOTYPE = RPG_ARME_CARDS.filter((carte) => !LOT_EQUIPEMENTS_SABLE.includes(carte.id)
  && !['soldats-de-la-lune', 'serment-du-soleil-rouge'].includes(carte.set));

test('les armes entrent dans la collection comme les autres cartes', () => {
  assert.ok(COLLECTION_DEPART.includes('takouba-des-pistes'),
    'la Takouba commune appartient à tout le monde d’entrée');
  for (const id of ['baton-des-citernes', 'armure-de-cendres', 'lance-de-givre']) {
    assert.equal(COLLECTION_DEPART.includes(id), false, `${id} se conquiert`);
    assert.ok(carteReveleePar(id), `${id} est la récompense d’un étage des Tours`);
  }
});

test('le composeur remplit un quota d’armes comme les autres quotas', () => {
  const liste = composerDeck({
    identite: ['sable'],
    terrains: [],
    creatures: 1,
    magies: 0,
    armes: 2,
  }, CATALOGUE_DU_COMPOSEUR);
  assert.equal(liste.length, 3);
  // Les coûts des armes influencent leur classement : vérifier le quota sans
  // figer une préférence appelée à évoluer avec leur équilibrage.
  const armes = liste.map(cardById).filter(carteEstArme);
  assert.equal(armes.length, 2);
  assert.equal(armes.filter((carte) => carte.rarity === 'mythique').length, 1);
  assert.equal(armes.filter((carte) => carte.rarity === 'rare').length, 1);
  assert.equal(rpgValiderDeck(liste).ok, false, 'ce mini-paquet teste les quotas, pas le format de trente cartes');
});

// ── L'attachement ───────────────────────────────────────────────────────────

test('attacher une arme paie son mana et renforce le porteur tant qu’il la porte', () => {
  const duel = duelVide();
  const chien = poser(duel, 'joueur', 'chien-du-guet'); // 2/2
  equiper(duel, 'joueur', 'takouba-des-pistes', chien);
  assert.equal(chien.atk, 4, '2 + 2 d’attaque');
  assert.equal(chien.def, 3, 'et +1 de défense');
  assert.equal(chien.pv, 3);
  assert.equal(chien.pvMax, 3);
  assert.equal(chien.arme.carteId, 'takouba-des-pistes');
  assert.equal(duel.joueur.main.includes('takouba-des-pistes'), false, 'l’arme quitte la main');
  assert.equal(duel.joueur.cimetiere.includes('takouba-des-pistes'), false,
    'elle ne passe pas par le cimetière : elle est portée');
});

test('sans porteur désigné, l’arme refuse de partir et rien n’est payé', () => {
  const duel = duelVide();
  donner(duel, 'joueur', 'takouba-des-pistes');
  manaPlein(duel, 'joueur');
  const res = rpgJouerArme(duel, 'joueur', 'takouba-des-pistes', 'entite-absente');
  assert.equal(res.ok, false);
  assert.equal(res.raison, 'cible');
  assert.ok(duel.joueur.main.includes('takouba-des-pistes'), 'la carte reste en main');
  assert.equal(duel.joueur.mana.sable, 9, 'le mana est intact');
  // Et une arme ne se pose jamais comme une créature.
  poser(duel, 'joueur', 'chien-du-guet');
  assert.equal(rpgJouerCreature(duel, 'joueur', 'takouba-des-pistes').ok, false);
});

/** Les serpents des citernes présents sur la table d'un camp. */
const serpents = (duel, cote) => duel[cote].creatures
  .filter((entite) => entite.carteId === 'serpent-des-citernes');

test('le Bâton remplit les places libres de Serpents 1/1 permanents et ne s’active plus', () => {
  const duel = duelVide();
  const dune = poser(duel, 'joueur', 'dune-marchante');
  poser(duel, 'joueur', 'chien-du-guet');
  equiper(duel, 'joueur', 'baton-des-citernes', dune);
  assert.equal(dune.atk, 2);
  assert.equal(dune.pv, 7);
  assert.equal(serpents(duel, 'joueur').length, 2);
  for (const serpent of serpents(duel, 'joueur')) {
    assert.deepEqual([serpent.atk, serpent.pv, serpent.rapidite], [1, 1, false]);
    assert.notEqual(serpent.detruireFinDuTour, true);
  }
  assert.equal(rpgActiverArme(duel, 'joueur', dune.id).ok, false);
  rpgFinDeTour(duel);
  assert.equal(serpents(duel, 'joueur').length, 2);
});

test('Infiltration : le porteur du Takouba ne peut pas être bloqué, tant qu’il le porte', () => {
  const duel = duelVide();
  const chien = poser(duel, 'joueur', 'chien-du-guet'); // 2/2
  const dune = poser(duel, 'sorcier', 'dune-marchante');
  const anqa = poser(duel, 'sorcier', 'anqa-des-braises'); // volante de naissance
  assert.equal(rpgPeutBloquerAttaquant(dune, chien), true, 'sans le Takouba, le Chien se bloque normalement');
  equiper(duel, 'joueur', 'takouba-des-pistes', chien); // +2/+0 et Infiltration
  assert.equal(chien.atk, 4);
  assert.equal(chien.pv, 3, 'la Takouba donne aussi +1 de défense');
  assert.equal(chien.infiltration, true);
  assert.equal(rpgPeutBloquerAttaquant(dune, chien), false, 'aucun bloqueur au sol ne l’arrête');
  assert.equal(rpgPeutBloquerAttaquant(anqa, chien), false, 'pas même un bloqueur volant');
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [chien.id]) ?? {}, {},
    'l’IA adverse ne propose aucun bloqueur contre un inbloquable');

  chien.ready = true;
  const tentative = rpgLancerAttaque(duel, 'joueur', [chien.id], { [chien.id]: [dune.id] });
  assert.equal(tentative.ok, false, 'le blocage est refusé par le moteur');
  assert.equal(tentative.raison, 'infiltration');
  const pvSorcier = duel.sorcier.pv;
  const res = rpgLancerAttaque(duel, 'joueur', [chien.id], { [chien.id]: [] });
  assert.equal(res.ok, true);
  assert.equal(res.resume.frappeSorcier, 4, 'ses 4 dégâts passent entièrement');
  assert.equal(duel.sorcier.pv, pvSorcier - 4);

  // L’arme remplacée, l’Infiltration s’en va avec elle.
  const duel2 = duelVide();
  const chien2 = poser(duel2, 'joueur', 'chien-du-guet');
  const dune2 = poser(duel2, 'sorcier', 'dune-marchante');
  equiper(duel2, 'joueur', 'takouba-des-pistes', chien2);
  equiper(duel2, 'joueur', 'baton-des-citernes', chien2); // le Takouba tombe au cimetière
  assert.equal(chien2.infiltration, false, 'sans le Takouba, plus d’Infiltration');
  assert.equal(rpgPeutBloquerAttaquant(dune2, chien2), true, 'et le porteur redevient bloquable');
});

// ── Le sort de l'arme quand le porteur part ─────────────────────────────────

test('quand le porteur meurt, son arme tombe au cimetière avec lui', () => {
  const duel = duelVide();
  const chien = poser(duel, 'joueur', 'chien-du-guet');
  equiper(duel, 'joueur', 'takouba-des-pistes', chien);
  rpgBlesserCreature(duel, 'joueur', chien.id, 99, 'braise', null, 'magie');
  assert.equal(duel.joueur.creatures.length, 0);
  assert.ok(duel.joueur.cimetiere.includes('chien-du-guet'), 'la créature est au cimetière');
  assert.ok(duel.joueur.cimetiere.includes('takouba-des-pistes'), 'et son arme aussi');
  assert.equal(duel.joueur.main.includes('takouba-des-pistes'), false, 'jamais en main');
});

// ── L'Armure de cendres : +3/+3, Rapidité, immunité contre la Braise ───────

test('l’Armure donne +0/+2, sans Rapidité ni immunité', () => {
  const duel = duelVide();
  const chien = poser(duel, 'joueur', 'chien-du-guet');
  equiper(duel, 'joueur', 'armure-de-cendres', chien);
  assert.equal(chien.atk, 2);
  assert.equal(chien.pv, 4);
  assert.equal(chien.rapidite, false);
  assert.equal(rpgEstProtegee(chien, 'braise'), false);
  equiper(duel, 'joueur', 'takouba-des-pistes', chien);
  assert.equal(chien.contreAttaque, false);
});

test('le sorcier peut contrer l’arme du joueur, comme une créature', () => {
  const duel = duelVide();
  const chien = poser(duel, 'joueur', 'chien-du-guet');
  donner(duel, 'sorcier', 'contresort-des-abimes');
  manaPlein(duel, 'sorcier');
  donner(duel, 'joueur', 'armure-de-cendres');
  manaPlein(duel, 'joueur');
  const res = rpgJouerArme(duel, 'joueur', 'armure-de-cendres', chien.id);
  assert.equal(res.ok, true);
  assert.equal(res.contre, true, 'le sorcier répond par son contresort « carte »');
  assert.equal(chien.arme, null);
  assert.equal(chien.atk, 2, 'aucun bonus n’a été posé');
  assert.ok(duel.joueur.cimetiere.includes('armure-de-cendres'), 'l’arme contrée est défaussée');
});

// ── L'IA du sorcier ─────────────────────────────────────────────────────────

test('le sorcier ne peut pas activer le Bâton', () => {
  const duel = duelVide();
  const dune = poser(duel, 'sorcier', 'dune-marchante');
  equiper(duel, 'sorcier', 'baton-des-citernes', dune);
  assert.equal(serpents(duel, 'sorcier').length, 3);
  duel.tour = 'sorcier';
  assert.equal(rpgSorcierActiverArmes(duel).length, 0);
});

test('contré par le sorcier, le Bâton n’appelle aucun serpent', () => {
  const duel = duelVide();
  const chien = poser(duel, 'joueur', 'chien-du-guet');
  donner(duel, 'sorcier', 'contresort-des-abimes');
  manaPlein(duel, 'sorcier');
  donner(duel, 'joueur', 'baton-des-citernes');
  manaPlein(duel, 'joueur');
  const res = rpgJouerArme(duel, 'joueur', 'baton-des-citernes', chien.id);
  assert.equal(res.contre, true, 'le sorcier contre le Bâton annoncé');
  assert.equal(chien.arme, null, 'le Bâton n’est jamais porté');
  assert.equal(serpents(duel, 'joueur').length, 0, 'et aucun serpent n’arrive');
});

// ── La Hache de la banquise : le prix de l'attachement ─────────────────────

test('la Hache de la banquise mord son porteur (1 dégât) puis le renforce de +3/+0 sans parade', () => {
  const duel = duelVide();
  const dune = poser(duel, 'joueur', 'dune-marchante'); // 2/4
  equiper(duel, 'joueur', 'hache-de-la-banquise', dune);
  assert.equal(dune.atk, 5, '2 + 3 d’attaque');
  assert.equal(dune.def, 3, 'la Hache ne change pas la défense : la morsure, elle, suit les PV');
  assert.equal(dune.pv, 3, 'elle a d’abord mordu son porteur : 4 − 1');
  assert.equal(dune.pvMax, 4, 'la morsure est une blessure, pas une amputation du maximum');
  assert.equal(dune.bouclier, 0, 'la Hache ne donne pas de bouclier');
  assert.equal(dune.arme.carteId, 'hache-de-la-banquise');
  // La parade ne prévient pas les dégâts : seul un sort la fait tomber.
  rpgBlesserCreature(duel, 'joueur', dune.id, 2, 'braise', null, 'magie');
  assert.equal(dune.bouclier, 0);
  assert.equal(dune.pv, 1, 'les 2 dégâts passent : 3 − 2');
});

test('un porteur qui succombe à la morsure ne porte rien : l’arme tombe avec lui', () => {
  const duel = duelVide();
  duel.numeroTour = 2; // La Hache est jouable dès le tour correspondant à son coût.
  const ghul = poser(duel, 'joueur', 'ghul-des-cendres'); // 2/1
  assert.equal(ghul.pv, 1);
  donner(duel, 'joueur', 'hache-de-la-banquise');
  manaPlein(duel, 'joueur');
  const res = rpgJouerArme(duel, 'joueur', 'hache-de-la-banquise', ghul.id);
  assert.equal(res.ok, true, 'l’attachement a bien eu lieu — puis la morsure a suivi');
  assert.equal(duel.joueur.creatures.length, 0, 'le porteur meurt de la morsure');
  assert.ok(duel.joueur.cimetiere.includes('ghul-des-cendres'));
  assert.ok(duel.joueur.cimetiere.includes('hache-de-la-banquise'),
    'l’arme rejoint le cimetière avec le porteur qu’elle a tué');
  assert.equal(duel.joueur.main.includes('hache-de-la-banquise'), false, 'elle a quitté la main');
});

test('l’IA ne confie pas la Hache à un porteur qui mourrait de sa morsure', () => {
  const duel = duelVide();
  const ghul = poser(duel, 'sorcier', 'ghul-des-cendres'); // 2/1
  duel.tour = 'sorcier';
  donner(duel, 'sorcier', 'hache-de-la-banquise');
  manaPlein(duel, 'sorcier');
  const choix = choisirCarteIA(duel, 'sorcier', () => 0.5);
  assert.equal(choix?.carteId === 'hache-de-la-banquise' ? choix.cibleId : null, null,
    'aucune cible : le Ghul ne survivrait pas au dégât de l’attachement');
  assert.equal(ghul.pv, 1, 'et personne n’a été blessé');
});
