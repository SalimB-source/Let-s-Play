import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { carteReveleePar, COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { vivierRayon } from '../src/games/rpgBoosters.js';
import { rpgJouerCreature, rpgFinDeTour, rpgLancerAttaque, rpgPeutBloquerAttaquant, rpgChoisirAttaquants } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgNouveauDuelAvance as rpgNouveauDuel } from './helpers/rpg-duel-or.js';

const cartes = [
  ['djinn-des-braises-voilees', 2, 2, 1, 'souk-1'],
  ['djinn-de-la-flamme-mourante', 3, 2, 2, 'souk-2'],
  ['djinn-du-dernier-brasier', 4, 4, 3, 'sables-1'],
  ['djinn-de-la-premiere-etincelle', 1, 2, 1, 'souk-1'],
  ['djinn-de-la-fleche-ardente', 3, 3, 1, 'souk-2'],
  ['djinn-des-ailes-de-cendre', 4, 3, 2, 'sables-1'],
];
const duelNeuf = () => {
  const duel = rpgNouveauDuel({ joueurDeck: Array(20).fill('chien-du-guet'), sorcierDeck: Array(20).fill('chien-du-guet'), rng: () => 0.9 });
  duel.joueur.mana = { braise: 30, sable: 30, neige: 30, eau: 30, tenebres: 30 };
  duel.sorcier.mana = { braise: 30, sable: 30, neige: 30, eau: 30, tenebres: 30 };
  // Le coût se règle en or depuis la refonte du paiement (`rpgPeutPayer`) :
  // sans réserve, chaque pose de ce fichier échouerait sur `raison: 'mana'`.
  duel.joueur.or = 60;
  duel.sorcier.or = 60;
  return duel;
};
const poser = (duel, cote, id) => {
  // Le moteur refuse une pose hors de son tour (`raison: 'pas-votre-tour'`) :
  // on place la créature sous le tour de son camp, puis on rend la main.
  const tour = duel.tour;
  duel.tour = cote;
  duel[cote].main.push(id);
  const res = rpgJouerCreature(duel, cote, id);
  duel.tour = tour;
  assert.equal(res.ok, true, `${id} : ${res.raison ?? ''}`);
  return res.entite;
};

test('les six Djinns Braise ont leurs illustrations, pastilles et accès au Souk', () => {
  for (const [id, cost, atk, def, etage] of cartes) {
    const carte = cardById(id);
    assert.deepEqual([carte.kind, carte.element, carte.cost, carte.atk, carte.def, carte.rarity], ['creature', 'braise', cost, atk, def, 'rare']);
    assert.match(carte.typeLine, /Djinn/);
    assert.equal(carte.furtif, true); assert.equal(carte.ephemere, true); assert.equal(carte.rapidite, true);
    assert.ok(pastillesPourCarte(carte).some(p => p.label === 'Furtivité'));
    assert.match(carte.text, /Furtivité.*[Dd]étruit à la fin du tour/);
    assert.ok(existsSync(new URL(`../public/cards/${id}.jpg`, import.meta.url)));
    assert.equal(carteReveleePar(id)?.etageId, etage);
    assert.equal(COLLECTION_DEPART.includes(id), false);
    assert.ok(vivierRayon('souk').includes(id));
  }
});

test('Furtif : chaque Djinn peut attaquer immédiatement et est détruit à la fin du tour des deux camps', () => {
  for (const [id] of cartes) for (const cote of ['joueur', 'sorcier']) {
    const duel = duelNeuf(); duel.tour = cote;
    const djinn = poser(duel, cote, id);
    assert.equal(djinn.ready, true, id);
    assert.equal(djinn.detruireFinDuTour, true, id);
    rpgFinDeTour(duel);
    assert.equal(duel[cote].creatures.includes(djinn), false, id);
    assert.ok(duel[cote].cimetiere.includes(id), id);
  }
});

test('le Djinn voilé est imblocable et celui de la flamme mourante fait piocher', () => {
  const duel = duelNeuf();
  const voile = poser(duel, 'joueur', 'djinn-des-braises-voilees');
  const chien = poser(duel, 'sorcier', 'chien-du-guet');
  assert.equal(rpgPeutBloquerAttaquant(chien, voile), false);
  const avant = duel.joueur.main.length;
  poser(duel, 'joueur', 'djinn-de-la-flamme-mourante');
  assert.equal(duel.joueur.main.length, avant + 1);
});

test('le dernier brasier a Overkill et perce avec ses dégâts excédentaires', () => {
  const duel = duelNeuf(); const djinn = poser(duel, 'joueur', 'djinn-du-dernier-brasier');
  const bloqueur = poser(duel, 'sorcier', 'chien-du-guet');
  const pv = duel.sorcier.pv;
  assert.equal(rpgLancerAttaque(duel, 'joueur', [djinn.id], { [djinn.id]: [bloqueur.id] }).ok, true);
  assert.equal(duel.sorcier.pv, pv - 2);
});


test('le Djinn de la flèche doit choisir une cible et celui des ailes vole', () => {
  const duel = duelNeuf();
  const tireur = poser(duel, 'joueur', 'djinn-de-la-fleche-ardente');
  const ailé = poser(duel, 'joueur', 'djinn-des-ailes-de-cendre');
  const chien = poser(duel, 'sorcier', 'chien-du-guet');
  assert.equal(tireur.coupRapide, true);
  assert.equal(rpgLancerAttaque(duel, 'joueur', [tireur.id], {}).raison, 'cible-obligatoire');
  assert.equal(ailé.envol, true);
  assert.equal(rpgPeutBloquerAttaquant(chien, ailé), false);
  assert.equal(rpgLancerAttaque(duel, 'joueur', [tireur.id], {}, null, null, { [tireur.id]: chien.id }).ok, true);
});


test('le Djinn de foudre conserve Rapidité et gagne Furtivité', () => {
  const carte = cardById('djinn-de-foudre');
  assert.deepEqual([carte.cost, carte.atk, carte.def, carte.rapidite, carte.furtif, carte.ephemere], [2, 2, 1, true, true, true]);
  assert.match(carte.text, /Furtivité — Détruit à la fin du tour/);
  assert.ok(pastillesPourCarte(carte).some((p) => p.label === 'Furtivité'));
  for (const cote of ['joueur', 'sorcier']) {
    const duel = duelNeuf(); duel.tour = cote;
    const djinn = poser(duel, cote, carte.id);
    assert.equal(djinn.ready, true);
    assert.equal(djinn.detruireFinDuTour, true);
    rpgFinDeTour(duel);
    assert.ok(!duel[cote].creatures.includes(djinn));
    assert.ok(duel[cote].cimetiere.includes(carte.id));
  }
});

/** Duel en mode essai avec les deux lignes, comme sur le plateau : l'adversaire
 * occupe la colonne 0 du front, l'attaquant la même colonne au fond, si bien
 * que la frappe directe est fermée et qu'il faut choisir une créature. */
const duelDeuxLignes = (sorcierId, joueurId) => {
  const duel = rpgNouveauDuel({
    joueurDeck: [], sorcierDeck: [],
    joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'],
    modeMana: RPG_MODE_MANA_ESSAI, lignes: true, rng: () => 0.5,
  });
  duel.premierTour = false;
  const placer = (cote, id, emplacement) => {
    duel.tour = cote; duel.phase = 'principale'; duel[cote].or = 60;
    duel[cote].main = [...duel[cote].main, id];
    const res = rpgJouerCreature(duel, cote, id, null, { emplacement });
    assert.equal(res.ok, true, `${id} : ${res.raison ?? ''}`);
    return res.entite;
  };
  const defense = placer('joueur', joueurId, 0);
  const attaquant = placer('sorcier', sorcierId, 4);
  duel.tour = 'sorcier'; duel.phase = 'principale';
  return { duel, defense, attaquant };
};

test('Furtif : voué à la fin du tour, le Djinn attaque au lieu de s’éteindre sans frapper', () => {
  // Le Tengu du mont ardent riposte à distance : le Djinn 2/1 meurt dans
  // l'échange. La fin du tour le reprenait de toute façon — mourir au combat
  // ne lui coûte rien, et l'IA doit l'envoyer, en combat individuel comme en
  // déclaration collective.
  const { duel, defense, attaquant } = duelDeuxLignes('djinn-de-la-premiere-etincelle', 'tengu-du-mont-ardent');
  assert.equal(attaquant.detruireFinDuTour, true);
  defense.defenseurAccorde = true; // sinon il frapperait le joueur
  assert.equal(rpgCiblesIndividuellesClassique(duel, 'sorcier', attaquant.id).directe, false);
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier'),
    { attaquantId: attaquant.id, cibleId: defense.id });
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), [attaquant.id]);
});

test('la remise éphémère ne couvre pas un corps durable : il reste au camp', () => {
  const { duel, attaquant } = duelDeuxLignes('archer-samourai-des-cendres', 'tengu-du-mont-ardent');
  assert.equal(Boolean(attaquant.detruireFinDuTour), false);
  assert.equal(attaquant.atk > 0, true);
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier'), null);
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), []);
});
