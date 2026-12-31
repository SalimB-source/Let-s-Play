import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import {
  RPG_DUEL_CARDS,
  RPG_ELEMENTS,
  cardById,
  cardColors,
  cardCopyLimit,
  carteJouableSansTerrain,
  creatureById,
  duelCardById,
  heroById,
  preparerDeckSorcierSansTerrain,
  rpgValiderDeck,
} from '../src/games/rpgCards.js';
import { CARD_ART_HAUTEUR, CARD_ART_LARGEUR, CARD_ART_MAREES_HAUTEUR, CARD_ART_MAREES_REVISION, cardArt, cardArtEntite } from '../src/games/rpgCardArt.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { COLLECTION_DEPART, normaliserCollection } from '../src/games/rpgCollection.js';
import { ajouterExemplaireAuPortefeuille, portefeuilleVide } from '../src/games/rpgCredits.js';
import { prixCarteCatalogue } from '../src/games/rpgCatalogueAchat.js';
import {
  RPG_COULEURS,
  rpgNouveauDuel,
  rpgJouerCreature,
  rpgActiverCapacite,
  rpgCiblesActivationLegales,
  rpgChampionsActivationLegales,
  rpgSorcierAnnonceSuivante,
  rpgSorcierResoudreAnnonce,
} from '../src/games/rpgDuel.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { puissanceCarte } from '../src/games/rpgCardPower.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';
import { definitionPastille, effetsDetailles, pastillesCarte, pastillesPourCarte } from '../src/games/effetIcons.js';
import { deckHistoire } from '../src/games/rpgStoryTours.js';
import { etageJouableParId } from '../src/games/rpgTourSemaine.js';
import { avatarDuel } from '../src/games/rpgDuelAvatars.js';
import { personnageEtage, personnageHistoire, portraitHistoire, RPG_STORY_OPPONENT_PORTRAITS } from '../src/games/rpgStoryCast.js';
import { REPLIQUE_DEFAITE_GENERIQUE, repliqueDefaite } from '../src/games/rpgRepliquesDefaite.js';
import {
  RPG_COLOSSES_CARTES,
  RPG_MAREES_CARTES,
  RPG_MONDE_SAUVAGE_SET_IDS,
  RPG_NATURE_CARTES,
  RPG_PREDATEURS_CARTES,
  RPG_TOUR_SAUVAGE_CARTES,
  RPG_TOUR_SAUVAGE_CREATURES,
  RPG_TOUR_SAUVAGE_DECKS,
  RPG_TOUR_SAUVAGE_TOURS,
  RPG_TOUR_SAUVAGE_JETONS,
  RPG_TOUR_SAUVAGE_MAGIES,
} from '../src/games/rpgToursMondeSauvage.js';

const compteRareties = (cartes) => Object.fromEntries(
  ['commune', 'inhabituelle', 'rare', 'mythique'].map((rarete) => [
    rarete,
    cartes.filter((carte) => carte.rarity === rarete).length,
  ]),
);

function dimensionsJpeg(data) {
  for (let i = 2; i < data.length;) {
    if (data[i] !== 0xff) { i += 1; continue; }
    const marqueur = data[i + 1];
    if ([0xc0, 0xc1, 0xc2, 0xc3].includes(marqueur)) {
      return { height: data.readUInt16BE(i + 5), width: data.readUInt16BE(i + 7) };
    }
    i += 2 + data.readUInt16BE(i + 2);
  }
  return null;
}

test('les 64 créatures du Monde sauvage ont leur peinture locale et passent par le résolveur plein art', () => {
  assert.equal(RPG_TOUR_SAUVAGE_CREATURES.length, 64);
  assert.equal(CARD_ART_LARGEUR, 768);
  assert.equal(CARD_ART_HAUTEUR, 960);
  for (const carte of RPG_TOUR_SAUVAGE_CREATURES) {
    const fichier = new URL(`../public/cards/${carte.id}.jpg`, import.meta.url);
    assert.ok(existsSync(fichier), `${carte.id} : peinture livrée`);
    const image = readFileSync(fichier);
    const marine = carte.set === RPG_MONDE_SAUVAGE_SET_IDS.marees;
    assert.deepEqual(dimensionsJpeg(image), { width: CARD_ART_LARGEUR, height: marine ? CARD_ART_MAREES_HAUTEUR : CARD_ART_HAUTEUR }, carte.id);
    if (marine) assert.deepEqual(dimensionsJpeg(image), { width: 768, height: 1024 }, `${carte.id} : vrai format 3:4`);
    assert.ok(image.length < 450_000, `${carte.id} : image allégée pour l’affichage en carte`);
    const revision = marine ? CARD_ART_MAREES_REVISION : 'monde-sauvage-creatures-v2';
    const url = `/cards/${carte.id}.jpg?v=${revision}`;
    assert.equal(cardArt(carte), url, `${carte.id} : URL cache-bustée`);
    assert.equal(cardArtEntite({ carteId: carte.id }), url, `${carte.id} : même peinture sur l’entité`);
  }
});

test('les quatre pools Monde sauvage ne contiennent que des créatures IA-only', () => {
  const pools = [RPG_NATURE_CARTES, RPG_PREDATEURS_CARTES, RPG_COLOSSES_CARTES, RPG_MAREES_CARTES];
  const ids = new Set();

  assert.deepEqual(pools.map((pool) => pool.length), [16, 16, 16, 16]);
  assert.equal(RPG_TOUR_SAUVAGE_CARTES.length, 64);
  assert.equal(RPG_TOUR_SAUVAGE_JETONS.length, 0);
  assert.equal(RPG_TOUR_SAUVAGE_CREATURES.length, 64);
  assert.equal(RPG_TOUR_SAUVAGE_MAGIES.length, 0);

  for (const [index, pool] of pools.entries()) {
    assert.deepEqual(compteRareties(pool), {
      commune: 7,
      inhabituelle: 4,
      rare: 3,
      mythique: 2,
    });

    for (const carte of pool) {
      assert.ok(carte.id && carte.name, 'chaque fiche possède un identifiant et un nom');
      assert.equal(ids.has(carte.id), false, `identifiant dupliqué : ${carte.id}`);
      ids.add(carte.id);
      assert.equal(carte.aiOnly, true, `${carte.id} est réservé à l’IA`);
      assert.equal(carte.set, Object.values(RPG_MONDE_SAUVAGE_SET_IDS)[index]);
      assert.equal(cardById(carte.id), carte, `${carte.id} est résolue par le lookup moteur`);
      assert.equal(RPG_DUEL_CARDS.some(({ id }) => id === carte.id), false, `${carte.id} reste hors catalogue`);
      assert.equal(carteJouableSansTerrain(carte), false, `${carte.id} est interdite aux decks joueurs`);
      assert.equal(carte.art, undefined, `${carte.id} n’impose aucun art non choisi`);

      assert.ok(['creature', 'hero'].includes(carte.kind), `${carte.id} est une fiche créature, jamais un sort ou un autre type`);
      assert.equal(creatureById(carte.id), carte, `${carte.id} est connue comme créature`);
      assert.equal(duelCardById(carte.id), carte, `${carte.id} est jouable par le lookup duel`);
      if (carte.kind === 'hero') assert.equal(heroById(carte.id), carte);
    }
  }

  assert.equal(ids.size, 64);
});

test('Nature sauvage donne +1/+1 permanent quand sa porteuse tue une créature', () => {
  const pools = [RPG_NATURE_CARTES, RPG_PREDATEURS_CARTES, RPG_COLOSSES_CARTES];
  const repartition = pools.map((pool) => pool
    .filter((carte) => carte.kind !== 'magie' && carte.natureSauvage)
    .map(({ id }) => id));
  assert.deepEqual(repartition, [
    ['eclaireur-des-racines', 'cueilletteuse-de-lichens', 'sentinelle-du-chene', 'cerf-des-lianes'],
    ['raptor-des-epines', 'troodon-des-fougeres', 'allosaure-des-racines', 'carnotaure-des-racines'],
    ['jeune-triceratops-des-dunes', 'sauropode-des-fougeres', 'diplodocus-des-fougeres', 'triceratops-du-dernier-rempart'],
  ]);

  for (const carte of RPG_TOUR_SAUVAGE_CREATURES.filter(({ natureSauvage }) => natureSauvage)) {
    assert.equal(carte.natureSauvage, true, `${carte.id} porte le mot-clé de son set`);
    assert.equal(carte.croissanceSurvieCombat, undefined, `${carte.id} ne grandit plus par simple survie`);
    assert.match(carte.text, /Nature sauvage — Chaque créature qu’elle tue lui donne définitivement \+1\/\+1/u, carte.id);
    assert.ok(pastillesCarte(carte).includes('href="#i-resonance"'), `${carte.id} reçoit une pastille visuelle`);
    const details = effetsDetailles(carte);
    const pastille = details.pastilles.find(({ cle }) => cle === 'natureSauvage');
    assert.ok(pastille, `${carte.id} expose la définition du mot-clé`);
    assert.match(pastille.description, /\+1\/\+1/u);
    assert.match(definitionPastille(pastille), /\+1 en attaque et \+1 en défense/u);
    assert.match(definitionPastille(pastille), /poison achève/u, 'le texte de règle couvre le poison fatal');
    assert.doesNotMatch(details.texte, /Nature sauvage/u, `${carte.id} ne répète pas le mot-clé dans le texte courant`);
    assert.ok(pastillesPourCarte(carte).some(({ cle }) => cle === 'natureSauvage'));
  }
});

test('la DEF des dinosaures augmente sans faire dépasser l’enveloppe commune du Raptor', () => {
  const fragilesRenforcees = ['eclaireur-des-racines', 'raptor-des-epines', 'troodon-des-fougeres'];
  assert.deepEqual(RPG_TOUR_SAUVAGE_CREATURES
    .filter(({ id }) => fragilesRenforcees.includes(id))
    .map(({ id, atk, def }) => [id, atk, def]), [
    ['eclaireur-des-racines', 1, 2],
    ['raptor-des-epines', 1, 2],
    ['troodon-des-fougeres', 2, 3],
  ]);
  assert.equal(RPG_TOUR_SAUVAGE_CREATURES.filter(({ natureSauvage, def }) => natureSauvage && def === 1).length, 0);
  assert.equal(cardById('dilophosaure-noir').defenseur, true);
  assert.equal(cardById('camptosaure-du-couvert').defenseur, true);
  assert.equal(cardById('brachiosaure-des-mares').defenseur, true);
  assert.match(cardById('brachiosaure-des-mares').text, /^Défenseur\./u);
});

test('les nouvelles capacités des Elfes, du Cerf, de l’Ombre et du Titan sont lisibles', () => {
  for (const id of ['garde-des-fougeres', 'sentinelle-du-chene']) {
    const elfe = cardById(id);
    assert.equal(elfe.activation?.effet?.type, 'gain-or');
    assert.equal(elfe.activation?.effet?.amount, 1);
    assert.match(texteActivation(elfe), /Gagnez une pièce d’or/u);
  }

  const cerf = cardById('cerf-des-lianes');
  assert.deepEqual(cerf.activation.effet, {
    type: 'combat', cible: 'creature', adversaireSeulement: true, sourceCible: 'creature-amie',
  });
  assert.match(texteActivation(cerf), /Une créature alliée choisie se bat/u);

  const ombre = cardById('ombre-des-marais');
  assert.deepEqual(ombre.activation.effet, {
    type: 'poison', cible: 'creatures-adverses', degats: 1, tours: 2, porteeGlobale: true,
  });
  assert.match(texteActivation(ombre), /Empoisonne toutes les créatures adverses/u);

  const titan = cardById('titanosaure-de-la-canopee');
  assert.deepEqual(titan.activation.effet.poison, { degats: 1, tours: 2 });
  assert.equal(titan.activation.effet.cible, 'toutes-creatures');
  assert.equal(titan.activation.effet.inclutAllies, true);
  assert.match(texteActivation(titan), /toutes les créatures des deux camps/u);
  assert.match(texteActivation(titan), /empoisonne les survivantes/u);
});

test('les 32 dinosaures du Monde sauvage reçoivent le poison standard par défaut', () => {
  const dinosaures = RPG_TOUR_SAUVAGE_CREATURES.filter(({ typeLine }) => /\bDinosaure\b/u.test(typeLine ?? ''));
  assert.equal(dinosaures.length, 32, '16 prédateurs et 16 colosses sont des dinosaures');
  for (const dinosaure of dinosaures) {
    assert.deepEqual(dinosaure.poison, { degats: 1, tours: 2 }, `${dinosaure.id} empoisonne ses cibles blessées`);
    assert.ok(pastillesPourCarte(dinosaure).some(({ cle }) => cle === 'poison'),
      `${dinosaure.id} affiche aussi la pastille Poison`);
  }
});

test('les 64 créatures restent dans une même enveloppe de puissance par rareté', () => {
  for (const rarete of ['commune', 'inhabituelle', 'rare', 'mythique']) {
    const puissances = RPG_TOUR_SAUVAGE_CREATURES
      .filter((carte) => carte.rarity === rarete)
      .map(puissanceCarte);
    const ecart = Math.max(...puissances) - Math.min(...puissances);
    // Les communes prédateurs ajoutent maintenant Poison à Rapidité/Nature
    // sauvage; l’enveloppe reste bornée à 2.5 malgré ces déclencheurs cumulés.
    assert.ok(ecart <= 2.5, `${rarete} : l’écart de puissance reste au plafond de 2.5 (actuel ${ecart.toFixed(2)})`);
  }
});

test('Nature est connue uniquement pour les fiches IA et ne rejoint pas les couleurs globales', () => {
  const nature = cardById('eclaireur-des-racines');
  assert.deepEqual(cardColors(nature), ['nature']);
  assert.deepEqual(cardColors({ element: 'nature' }), [], 'une carte ordinaire ne crée pas la couleur Nature');
  assert.equal(RPG_ELEMENTS.includes('nature'), false);
  assert.equal(RPG_COULEURS.includes('nature'), false);
  assert.equal(RPG_ELEMENTS.length, 5, 'la liste globale conserve ses cinq éléments');
});

test('Nature reste interdite aux decks joueurs et aux identités PvP', () => {
  const deckJoueur = RPG_DECKS_THEMATIQUES.find(({ id }) => id === 'sable').cardIds;
  const deckNatureIA = RPG_TOUR_SAUVAGE_DECKS['sylve-eclaireuse'];

  assert.throws(() => rpgNouveauDuel({
    joueurDeck: deckNatureIA,
    sorcierDeck: deckJoueur,
    modeMana: RPG_MODE_MANA_ESSAI,
  }), /identité/);
  assert.throws(() => rpgNouveauDuel({
    joueurDeck: deckJoueur,
    sorcierDeck: deckNatureIA,
    modeMana: RPG_MODE_MANA_ESSAI,
    pvp: true,
  }), /identité/);
});

test('les douze decks d’adversaires font 30 créatures, restent dans leur pool et respectent les quotas', () => {
  const setParPrefixe = [
    ['sylve-', RPG_MONDE_SAUVAGE_SET_IDS.nature, RPG_NATURE_CARTES],
    ['canopee-', RPG_MONDE_SAUVAGE_SET_IDS.predatory, RPG_PREDATEURS_CARTES],
    ['sous-bois-', RPG_MONDE_SAUVAGE_SET_IDS.colosses, RPG_COLOSSES_CARTES],
    ['marees-', RPG_MONDE_SAUVAGE_SET_IDS.marees, RPG_MAREES_CARTES],
  ];

  assert.equal(Object.keys(RPG_TOUR_SAUVAGE_DECKS).length, 12);
  for (const [deckId, deck] of Object.entries(RPG_TOUR_SAUVAGE_DECKS)) {
    const [, setId, pool] = setParPrefixe.find(([prefixe]) => deckId.startsWith(prefixe)) ?? [];
    assert.ok(setId, `${deckId} est rattaché à un pool connu`);
    assert.equal(deck.length, 30, `${deckId} contient 30 créatures`);
    assert.equal(rpgValiderDeck(deck).ok, false, `${deckId} n’est pas un deck joueur valide`);

    const idsPool = new Set(pool.map(({ id }) => id));
    const comptes = new Map();
    const couleurs = new Set();
    for (const id of deck) {
      const carte = cardById(id);
      assert.ok(['creature', 'hero'].includes(carte.kind), `${deckId} ne contient que des créatures`);
      assert.ok(idsPool.has(id), `${deckId} utilise seulement son set ${setId}`);
      assert.equal(carte.set, setId);
      comptes.set(id, (comptes.get(id) ?? 0) + 1);
      cardColors(carte).forEach((couleur) => couleurs.add(couleur));
    }
    assert.ok(couleurs.size >= 1 && couleurs.size <= 2, `${deckId} reste mono ou bicolore`);
    const expectedColors = deckId.startsWith('sylve-')
      ? ['nature']
      : deckId.startsWith('marees-') ? ['eau'] : deckId.startsWith('canopee-') ? ['braise', 'tenebres'] : ['eau', 'sable'];
    assert.deepEqual([...couleurs].sort(), expectedColors, `${deckId} garde l’identité de son tour`);
    for (const [id, nombre] of comptes) {
      assert.ok(nombre <= cardCopyLimit(cardById(id)), `${deckId} respecte la limite de ${id}`);
    }
  }
});

test('les decks de la Sylve mêlent soins rares, venin, charge et dégâts de zone', () => {
  const soinsAttendus = {
    'sylve-eclaireuse': 3,
    'sylve-gardiennes': 3,
    'sylve-ancien': 1,
  };
  for (const [deckId, nombreSoins] of Object.entries(soinsAttendus)) {
    const deck = RPG_TOUR_SAUVAGE_DECKS[deckId];
    const arrivees = deck.map(cardById).filter((carte) => carte.arrivee);
    const types = [...new Set(arrivees.map(({ arrivee }) => arrivee.type))].sort();
    assert.deepEqual(types, ['combat', 'debuff', 'degats', 'soin'], `${deckId} propose quatre familles d’arrivée`);
    assert.equal(deck.filter((id) => ['soin', 'soin-creatures'].includes(cardById(id).arrivee?.type)).length, nombreSoins,
      `${deckId} garde seulement ${nombreSoins} soin(s) sur 30 cartes`);
  }

  assert.deepEqual(cardById('herboriste-des-marais').arrivee, {
    type: 'debuff', cible: 'creature', atk: -1, def: -1, tours: 1, jusquaFinTourAdverse: true,
  }, 'le venin affaiblit une cible ennemie jusqu’à la fin de son prochain tour');
  assert.equal(cardById('cerf-des-lianes').arrivee.type, 'combat', 'le Cerf charge une cible à son arrivée');
  assert.deepEqual(cardById('ancien-du-ruisseau').arrivee, {
    type: 'degats', amount: 2, cible: 'toutes-creatures', exclutSites: true,
  }, 'l’Ancien frappe toutes les créatures adverses sans toucher aux sites');
  assert.equal(cardById('garde-des-fougeres').contreAttaque, true, 'les épines de la Garde punissent les attaques et les effets de créature');
});

test('le venin, la charge et la vague de racines se résolvent sur le champ', () => {
  const themeJoueur = RPG_DECKS_THEMATIQUES.find(({ id }) => id === 'sable');
  const creatureTest = (id, atk, def, pv = def) => ({
    id, carteId: 'chien-du-guet', name: id, atk, def, pv, pvMax: def, emplacement: 0, mobaLane: null,
  });
  const preparerDuel = (carteId, cibles = []) => {
    const duel = rpgNouveauDuel({
      joueurDeck: themeJoueur.cardIds,
      sorcierDeck: RPG_TOUR_SAUVAGE_DECKS['sylve-eclaireuse'],
      sorcierPuissance: 24,
      sorcierIA: { niveau: 'oubliee', style: 'prudent' },
      modeMana: RPG_MODE_MANA_ESSAI,
      rng: () => 0.5,
      lignes: true,
      etal: true,
      structuresEvolutives: true,
    });
    Object.assign(duel, { tour: 'sorcier', phase: 'principale', premierTour: false, numeroTour: 2 });
    Object.assign(duel.sorcier, { or: 100, main: [carteId], invocationNormaleJouee: false, manaChoixEnAttente: false });
    duel.joueur.creatures.push(...cibles);
    return duel;
  };

  const cibleVenin = creatureTest('cible-venin', 3, 3);
  const venin = preparerDuel('herboriste-des-marais', [cibleVenin]);
  assert.equal(rpgJouerCreature(venin, 'sorcier', 'herboriste-des-marais', cibleVenin.id).ok, true);
  assert.deepEqual([cibleVenin.atk, cibleVenin.def, cibleVenin.pv], [2, 2, 2]);
  assert.deepEqual(cibleVenin.venin, { atk: -1, def: -1, toursRestants: 1 });

  const cibleCharge = creatureTest('cible-charge', 2, 3);
  const charge = preparerDuel('cerf-des-lianes', [cibleCharge]);
  assert.equal(rpgJouerCreature(charge, 'sorcier', 'cerf-des-lianes', cibleCharge.id).ok, true);
  assert.equal(charge.joueur.creatures.includes(cibleCharge), false, 'la charge abat la cible');
  const cerf = charge.sorcier.creatures.find(({ carteId }) => carteId === 'cerf-des-lianes');
  assert.ok(cerf, 'le Cerf reste en jeu après sa charge');
  assert.deepEqual([cerf.atk, cerf.def, cerf.pv, cerf.pvMax], [4, 2, 2, 4],
    'le Cerf gagne +1/+1 en tuant la cible, puis reste blessé par sa riposte');

  const cibleRacines = creatureTest('cible-racines', 2, 3);
  const racines = preparerDuel('druidesse-des-clairieres', [cibleRacines]);
  assert.equal(rpgJouerCreature(racines, 'sorcier', 'druidesse-des-clairieres', cibleRacines.id).ok, true);
  assert.equal(cibleRacines.pv, 1, 'les racines infligent les 2 dégâts annoncés');

  const robuste = creatureTest('cible-robuste', 1, 5, 5);
  const fragile = creatureTest('cible-fragile', 2, 2, 2);
  const vague = preparerDuel('ancien-du-ruisseau', [robuste, fragile]);
  assert.equal(rpgJouerCreature(vague, 'sorcier', 'ancien-du-ruisseau').ok, true);
  assert.deepEqual(vague.joueur.creatures.map(({ id, pv }) => [id, pv]), [['cible-robuste', 3]],
    'les racines blessent toutes les cibles adverses et éliminent la plus fragile');
});

test('les activations d’or, de combat, de poison et de zone appliquent leurs effets', () => {
  const themeJoueur = RPG_DECKS_THEMATIQUES.find(({ id }) => id === 'sable');
  const creerDuel = () => {
    const duel = rpgNouveauDuel({
      joueurDeck: themeJoueur.cardIds,
      sorcierDeck: RPG_TOUR_SAUVAGE_DECKS['sylve-eclaireuse'],
      sorcierPuissance: 24,
      sorcierIA: { niveau: 'oubliee', style: 'equilibre' },
      modeMana: RPG_MODE_MANA_ESSAI,
      lignes: true,
      rng: () => 0.5,
    });
    Object.assign(duel, { tour: 'sorcier', phase: 'principale', premierTour: false, numeroTour: 10 });
    Object.assign(duel.sorcier, { or: 20, main: [], invocationNormaleJouee: false, manaChoixEnAttente: false });
    return duel;
  };
  const creerCreature = (id, carteId, atk, def, pv = def, emplacement = 0) => ({
    id, carteId, name: cardById(carteId).name, atk, def, pv, pvMax: def,
    emplacement, ready: true, malInvocation: false, tourPose: 0, mobaLane: null,
  });

  const economie = creerDuel();
  const garde = creerCreature('garde-test', 'garde-des-fougeres', 1, 3);
  economie.sorcier.creatures.push(garde);
  const orAvant = economie.sorcier.or;
  assert.equal(rpgActiverCapacite(economie, 'sorcier', garde.id, null).ok, true);
  assert.equal(economie.sorcier.or, orAvant + 1, 'l’activation crédite exactement une pièce');

  const poison = creerDuel();
  const ombre = creerCreature('ombre-test', 'ombre-des-marais', 4, 5);
  const victimePoison = creerCreature('victime-poison', 'chien-du-guet', 1, 4);
  poison.sorcier.creatures.push(ombre);
  poison.joueur.creatures.push(victimePoison);
  assert.equal(rpgActiverCapacite(poison, 'sorcier', ombre.id, null).ok, true);
  assert.deepEqual(victimePoison.poison, {
    degats: 1, toursRestants: 2, sourceCarteId: ombre.carteId,
    sourceCote: 'sorcier', sourceCreatureId: ombre.id,
  }, 'le Poison activé garde la créature qui l’a inoculé');

  const zone = creerDuel();
  const titan = creerCreature('titan-test', 'titanosaure-de-la-canopee', 7, 9);
  const allie = creerCreature('allie-test', 'chien-du-guet', 2, 4, 4, 1);
  const survivante = creerCreature('survivante-test', 'chien-du-guet', 1, 3, 3, 0);
  const fragile = creerCreature('fragile-test', 'chien-du-guet', 1, 2, 1, 1);
  const site = creerCreature('site-test', 'forge-des-rois-cendres', 0, 6, 6, 2);
  zone.sorcier.creatures.push(titan, allie);
  zone.joueur.creatures.push(survivante, fragile, site);
  assert.equal(rpgActiverCapacite(zone, 'sorcier', titan.id, null).ok, true);
  assert.equal(titan.pv, 8, 'la vague atteint aussi le Titan');
  assert.equal(allie.pv, 3, 'la vague atteint les créatures alliées');
  assert.equal(survivante.pv, 2, 'la créature adverse survit aux dégâts de zone');
  assert.equal(zone.joueur.creatures.some(({ id }) => id === fragile.id), false, 'la victime mortelle ne reçoit pas de poison');
  assert.equal(site.pv, 6, 'les Sites restent hors de la vague');
  for (const cible of [titan, allie, survivante]) {
    assert.equal(cible.poison?.degats, 1, `${cible.name} reçoit le Poison après les dégâts`);
    assert.equal(cible.poison?.toursRestants, 2);
    assert.equal(cible.poison?.sourceCreatureId, titan.id);
  }

  const combat = creerDuel();
  const cerf = creerCreature('cerf-test', 'cerf-des-lianes', 3, 4);
  const champion = creerCreature('champion-test', 'chien-du-guet', 4, 5);
  const adversaire = creerCreature('adversaire-test', 'chien-du-guet', 1, 2);
  combat.sorcier.creatures.push(cerf, champion);
  combat.joueur.creatures.push(adversaire);
  assert.deepEqual(rpgCiblesActivationLegales(combat, 'sorcier', cerf.id), [adversaire.id]);
  assert.ok(rpgChampionsActivationLegales(combat, 'sorcier', cerf.id).includes(champion.id));
  const resolutionCombat = rpgActiverCapacite(combat, 'sorcier', cerf.id, adversaire.id, { championId: champion.id });
  assert.equal(resolutionCombat.ok, true, JSON.stringify(resolutionCombat));
  assert.equal(combat.joueur.creatures.some(({ id }) => id === adversaire.id), false,
    'le champion choisi combat bien la cible adverse');
  assert.equal(champion.pv, 4, 'le champion encaisse simultanément les dégâts adverses');
});

test('les douze étages Monde sauvage gardent leur deck IA et l’adversaire en joue une carte', () => {
  const themeJoueur = RPG_DECKS_THEMATIQUES.find(({ id }) => id === 'sable');
  const etages = RPG_TOUR_SAUVAGE_TOURS.flatMap(({ etages: niveaux }) => niveaux);
  const pageDuel = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(pageDuel, /const cartesDeckSorcier = preparerDeckSorcierSansTerrain\(/,
    'RpgDuelPage ne repasse pas les decks IA-only dans le convertisseur du joueur');

  for (const source of etages) {
    const etage = etageJouableParId(source.id)?.etage;
    assert.equal(etage?.id, source.id, `${source.id} est résolu par le parcours de Conquête`);
    assert.equal(etage?.deck, source.deck, `${source.id} garde son deck déclaré`);
    assert.equal(etage?.ia?.niveau, 'oubliee', `${source.id} utilise le niveau maximal de l’IA`);
    assert.ok(etage?.puissance >= 24, `${source.id} reste au sommet de la pression de Conquête`);
    assert.deepEqual(etage?.atouts, { pv: 20 }, `${source.id} commence avec le pacte maximal de PV`);

    const deckDeclare = deckHistoire(etage.deck);
    const deckIA = preparerDeckSorcierSansTerrain(deckDeclare);
    assert.deepEqual(deckIA, deckDeclare, `${source.id} ne passe pas dans le convertisseur de deck joueur`);

    const duel = rpgNouveauDuel({
      joueurDeck: themeJoueur.cardIds,
      sorcierDeck: deckIA,
      sorcierPuissance: etage.puissance,
      sorcierIA: etage.ia,
      sorcierAtouts: etage.atouts,
      modeMana: RPG_MODE_MANA_ESSAI,
      lignes: true,
      etal: true,
      structuresEvolutives: true,
      rng: () => 0.5,
    });
    const paquetCharge = [...duel.sorcier.main, ...duel.sorcier.deck].sort();
    assert.deepEqual(paquetCharge, [...deckDeclare].sort(), `${source.id} : le sorcier pioche uniquement dans son deck`);
    assert.ok(paquetCharge.every((id) => cardById(id)?.aiOnly === true), `${source.id} conserve son pool IA-only`);

    const mainInitiale = [...duel.sorcier.main];
    assert.ok(mainInitiale.length > 0, `${source.id} : l’étal adverse se remplit depuis son paquet`);
    assert.ok(mainInitiale.every((id) => deckDeclare.includes(id)), `${source.id} : aucune carte de secours dans l’étal`);
    duel.sorcier.or = 20;
    duel.sorcier.invocationNormaleJouee = false;
    duel.tour = 'sorcier';
    duel.phase = 'principale';
    duel.premierTour = false;
    duel.numeroTour = 2;

    const annonce = rpgSorcierAnnonceSuivante(duel, () => 0.5);
    assert.ok(annonce && deckDeclare.includes(annonce.carteId),
      `${source.id} : l’IA annonce une carte réellement tirée de son deck`);
    assert.equal(cardById(annonce.carteId)?.aiOnly, true);
    const resolution = rpgSorcierResoudreAnnonce(duel);
    assert.equal(resolution.ok, true, `${source.id} : l’annonce est résolue`);
    assert.ok(duel.sorcier.creatures.some(({ carteId }) => carteId === annonce.carteId),
      `${source.id} : l’IA pose réellement une carte de son deck`);
  }
});

test('les douze adversaires ont des portraits, avatars et répliques dédiés sans modifier le cast dialogué', () => {
  const idsAdversaires = RPG_TOUR_SAUVAGE_TOURS.flatMap(({ etages }) => etages.map(({ id }) => id));
  assert.equal(idsAdversaires.length, 12);
  for (const etageId of idsAdversaires) {
    const personnageId = personnageEtage(etageId);
    assert.ok(personnageId, `${etageId} a une identité narrative`);
    assert.equal(personnageHistoire(personnageId).portrait, null,
      `${personnageId} reste hors des portraits du cast dialogué de Bab El`);
    const portrait = RPG_STORY_OPPONENT_PORTRAITS[personnageId];
    assert.ok(portrait, `${personnageId} a sa peinture canonique`);
    assert.ok(existsSync(new URL(`../public/${portrait}`, import.meta.url)), `${portrait} est livré`);
    assert.equal(portraitHistoire(personnageId).split('?')[0], `/${portrait}`);
    assert.match(portraitHistoire(personnageId), personnageId.startsWith('marees-')
      ? /\?v=marees-mutantes-v1$/ : /\?v=monde-sauvage-personnages-1$/);
    assert.match(avatarDuel(personnageId), new RegExp(`sablier-story/visages/${personnageId}\\.webp\\?v=`));
    assert.notEqual(repliqueDefaite(personnageId), REPLIQUE_DEFAITE_GENERIQUE,
      `${personnageId} garde une réplique de défaite liée à son lieu`);
  }
});

test('les fiches IA-only ne peuvent être acquises dans la collection ou au Souk', () => {
  const id = 'eclaireur-des-racines';
  assert.equal(COLLECTION_DEPART.includes(id), false);
  assert.deepEqual(normaliserCollection([id]), []);
  assert.equal(prixCarteCatalogue(id), null);
  assert.equal(ajouterExemplaireAuPortefeuille(portefeuilleVide(), id).ajoute, false);
});
