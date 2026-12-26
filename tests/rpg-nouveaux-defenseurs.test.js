import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_ELEMENTS, cardById } from '../src/games/rpgCards.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { rpgFinDeTour, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { estDefenseur } from '../src/games/rpgDefenseur.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgMobaJouerCreaturePrete as rpgMobaJouerCreature } from './helpers/rpg-scene.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('guetteuse-des-marees', 'dune-marchante');

const nouveaux = ['guerrier-au-bouclier-rond', 'amani-des-ksour', 'gardienne-de-la-balance', 'onna-musha-des-cendres'];
const sansDefenseur = ['gardienne-des-sables-ensevelis', 'gardienne-des-derniers-noms', 'guetteuse-des-marees', 'hatamoto-des-cendres', 'berserk-du-crepuscule'];
function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .9 });
  for (const c of ['joueur', 'sorcier']) d[c].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40]));
  return d;
}
function pose(d, c, id, cible = null, options = {}) {
  d[c].invocationNormaleJouee = false;
  d[c].main.push(id);
  const tour = d.tour; d.tour = c;
  const r = rpgJouerCreature(d, c, id, cible, options);
  d.tour = tour;
  assert.ok(r.ok, JSON.stringify(r));
  return r;
}

test('les quatre gardiens choisis portent Défenseur et gardent leurs capacités', () => {
  for (const id of nouveaux) {
    const carte = cardById(id);
    assert.equal(carte.defenseur, true, id);
    assert.match(carte.text, /Défenseur/, id);
    assert.equal(pastillesPourCarte(carte).filter(p => p.cle === 'defenseur').length, 1, id);
  }
  assert.equal(cardById('guerrier-au-bouclier-rond').arrivee, undefined);
  assert.equal(cardById('amani-des-ksour').aura.def, 1);
  assert.equal(cardById('gardienne-de-la-balance').destruction.type, 'soin');
  assert.equal(cardById('onna-musha-des-cendres').esquive, true);
  assert.equal(cardById('onna-musha-des-cendres').honneur, 1);
});


test('la prise en cale retire le Défenseur donné sans retirer le Défenseur imprimé', () => {
  const d = partie();
  const allie = pose(d, 'joueur', 'ashigaru-des-braises').entite;
  pose(d, 'joueur', 'veilleuse-des-citernes', allie.id);
  const capteur = pose(d, 'sorcier', 'rais-de-la-galiote', allie.id).entite;
  assert.equal(capteur.enCale?.entite.id, allie.id);
  assert.equal(estDefenseur(capteur.enCale.entite), false);

  const d2 = partie();
  const gardienne = pose(d2, 'joueur', 'gardienne-des-portes-de-sable').entite;
  pose(d2, 'joueur', 'veilleuse-des-citernes', gardienne.id);
  const cotre = pose(d2, 'sorcier', 'cotre-de-course', gardienne.id).entite;
  assert.equal(cotre.enCale?.entite.id, gardienne.id);
  assert.equal(estDefenseur(cotre.enCale.entite), true, 'la capacité imprimée subsiste');
});

test('une créature qui possède déjà Défenseur garde une seule pastille après le don', () => {
  const d = partie();
  const gardienne = pose(d, 'joueur', 'gardienne-des-portes-de-sable').entite;
  pose(d, 'joueur', 'veilleuse-des-citernes', gardienne.id);
  assert.equal(gardienne.defenseur, true);
  assert.equal(estDefenseur(gardienne), true);
  assert.equal(pastillesPourCarte({ ...cardById(gardienne.carteId), ...gardienne }).filter(p => p.cle === 'defenseur').length, 1);
});


test('les anciennes sauvegardes des quatre cartes retrouvent leur Défenseur imprimé', () => {
  for (const carteId of nouveaux) {
    const ancienne = { carteId, defenseur: false };
    assert.equal(estDefenseur(ancienne), true, carteId);
  }
});


test('les quatre nouveaux Défenseurs imposent leur priorité dès leur arrivée', () => {
  for (const id of nouveaux) {
    const d = partie();
    const gardien = pose(d, 'joueur', id).entite;
    const ennemi = pose(d, 'sorcier', 'ashigaru-des-braises').entite;
    assert.equal(estDefenseur(gardien), true, id);
    assert.deepEqual(rpgCiblesIndividuellesClassique(d, 'sorcier', ennemi.id), { cibles: [gardien.id], directe: false }, id);
  }
});

const autresGardiens = ['dune-marchante', 'veilleur-du-dernier-crepuscule'];

test('deux autres gardiens ont Défenseur sans perdre leurs capacités imprimées', () => {
  for (const id of autresGardiens) {
    const carte = cardById(id);
    assert.equal(carte.defenseur, true, id);
    assert.match(carte.text, /Défenseur/, id);
    assert.equal(pastillesPourCarte(carte).filter(p => p.cle === 'defenseur').length, 1, id);
    assert.equal(estDefenseur({ carteId: id, defenseur: false }), true, `ancienne sauvegarde : ${id}`);
  }
  assert.equal(cardById('dune-marchante').arrivee.type, 'recherche-deck-categories');
  assert.equal(cardById('veilleur-du-dernier-crepuscule').contreAttaque, true);
});

test('ces gardiens attirent les attaques ciblées en classique et PvP', () => {
  for (const pvp of [false, true]) for (const id of autresGardiens) {
    const d = partie(); d.pvp = pvp;
    const allie = pose(d, 'joueur', 'ashigaru-des-braises').entite;
    const ennemi = pose(d, 'sorcier', 'ashigaru-des-braises').entite;
    const gardien = pose(d, 'joueur', id).entite;
    assert.equal(estDefenseur(gardien), true, id);
    assert.equal(estDefenseur(allie), false);
    assert.deepEqual(rpgCiblesIndividuellesClassique(d, 'sorcier', ennemi.id), { cibles: [gardien.id], directe: false }, `${id}, PvP=${pvp}`);
  }
});

test('ces gardiens attirent les attaques ciblées dans leur voie en MOBA', () => {
  for (const id of autresGardiens) {
    const deck = Array(20).fill('ashigaru-des-braises');
    const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .9 });
    assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
    for (const camp of ['joueur', 'sorcier']) d[camp].mana = Object.fromEntries(RPG_ELEMENTS.map(e => [e, 40]));
    rpgFinDeTour(d);
    d.sorcier.main = ['ashigaru-des-braises'];
    const ennemi = rpgMobaJouerCreature(d, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
    assert.ok(ennemi, id);
    rpgFinDeTour(d);
    d.joueur.main = [id];
    const r = rpgMobaJouerCreature(d, 'joueur', id, 'left', 0);
    assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`);
    assert.deepEqual(rpgMobaCiblesIndividuelles(d, 'sorcier', ennemi.id, 'left'), { cibles: [r.entite.id], directe: false }, id);
  }
});


test('la priorité du Veilleur protège son allié et sa Contre-attaque riposte toujours', () => {
  const d = partie();
  const tireur = pose(d, 'joueur', 'ashigaru-des-braises').entite;
  const allie = pose(d, 'sorcier', 'ashigaru-des-braises').entite;
  const veilleur = pose(d, 'sorcier', 'veilleur-du-dernier-crepuscule').entite;
  tireur.ready = true; tireur.malInvocation = false; tireur.coupRapide = true;
  assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', tireur.id, allie.id).raison, 'cible');
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', tireur.id, veilleur.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').ok);
  assert.ok(!d.joueur.creatures.some(e => e.id === tireur.id), 'la riposte détruit le tireur');
  assert.ok(d.log.some(ligne => ligne.includes('Contre-attaque : Veilleur du dernier crépuscule')));
});

test('les cinq cartes perdent seulement leur Défenseur imprimé, même dans les sauvegardes', () => {
  for (const carteId of sansDefenseur) {
    const carte = cardById(carteId);
    assert.equal(carte.defenseur, undefined, carteId);
    assert.doesNotMatch(carte.text, /Défenseur/i, carteId);
    assert.ok(!pastillesPourCarte(carte).some(p => p.cle === 'defenseur'), carteId);

    const ancienne = { carteId, defenseur: true, provocation: true };
    assert.equal(estDefenseur(ancienne), false, carteId);
    assert.equal(estDefenseur({ ...ancienne, defenseurAccorde: true }), true, carteId);
  }
  const gardienneSable = cardById('gardienne-des-sables-ensevelis');
  assert.equal(gardienneSable.arrivee.type, 'renfort-choisi');
  assert.equal(gardienneSable.arrivee.bouclierRenfort, true);
  assert.equal(cardById('gardienne-des-derniers-noms').destruction.type, 'renfort-ascension');
  assert.equal(cardById('guetteuse-des-marees').arrivee.type, 'exil-temporaire');
  const hatamoto = cardById('hatamoto-des-cendres');
  assert.equal(hatamoto.honneur, 1);
  assert.match(hatamoto.text, /Harakiri/);
  assert.deepEqual(hatamoto.coupCritique, { chance: 0.08, fois: 2 });
  const berserk = cardById('berserk-du-crepuscule');
  assert.equal(berserk.furie, 2);
  assert.equal(berserk.overkill, true);
  assert.equal(berserk.tribut, 2);
});
