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
import { CARD_ART_HAUTEUR, CARD_ART_LARGEUR, cardArt, cardArtEntite } from '../src/games/rpgCardArt.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { COLLECTION_DEPART, normaliserCollection } from '../src/games/rpgCollection.js';
import { ajouterExemplaireAuPortefeuille, portefeuilleVide } from '../src/games/rpgCredits.js';
import { prixCarteCatalogue } from '../src/games/rpgCatalogueAchat.js';
import {
  RPG_COULEURS,
  rpgNouveauDuel,
  rpgSorcierAnnonceSuivante,
  rpgSorcierResoudreAnnonce,
} from '../src/games/rpgDuel.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { puissanceCarte } from '../src/games/rpgCardPower.js';
import { definitionPastille, effetsDetailles, pastillesCarte, pastillesPourCarte } from '../src/games/effetIcons.js';
import { deckHistoire } from '../src/games/rpgStoryTours.js';
import { etageJouableParId } from '../src/games/rpgTourSemaine.js';
import { avatarDuel } from '../src/games/rpgDuelAvatars.js';
import { personnageEtage, personnageHistoire, portraitHistoire, RPG_STORY_OPPONENT_PORTRAITS } from '../src/games/rpgStoryCast.js';
import { REPLIQUE_DEFAITE_GENERIQUE, repliqueDefaite } from '../src/games/rpgRepliquesDefaite.js';
import {
  RPG_COLOSSES_CARTES,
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

test('les 48 créatures du Monde sauvage ont leur peinture locale et passent par le résolveur plein art', () => {
  assert.equal(RPG_TOUR_SAUVAGE_CREATURES.length, 48);
  assert.equal(CARD_ART_LARGEUR, 768);
  assert.equal(CARD_ART_HAUTEUR, 960);
  for (const carte of RPG_TOUR_SAUVAGE_CREATURES) {
    const fichier = new URL(`../public/cards/${carte.id}.jpg`, import.meta.url);
    assert.ok(existsSync(fichier), `${carte.id} : peinture livrée`);
    const image = readFileSync(fichier);
    assert.deepEqual(dimensionsJpeg(image), { width: CARD_ART_LARGEUR, height: CARD_ART_HAUTEUR }, carte.id);
    assert.ok(image.length < 450_000, `${carte.id} : image allégée pour l’affichage en carte`);
    const url = `/cards/${carte.id}.jpg?v=monde-sauvage-creatures-v2`;
    assert.equal(cardArt(carte), url, `${carte.id} : URL cache-bustée`);
    assert.equal(cardArtEntite({ carteId: carte.id }), url, `${carte.id} : même peinture sur l’entité`);
  }
});

test('les trois pools Monde sauvage ne contiennent que des créatures IA-only', () => {
  const pools = [RPG_NATURE_CARTES, RPG_PREDATEURS_CARTES, RPG_COLOSSES_CARTES];
  const ids = new Set();

  assert.deepEqual(pools.map((pool) => pool.length), [16, 16, 16]);
  assert.equal(RPG_TOUR_SAUVAGE_CARTES.length, 48);
  assert.equal(RPG_TOUR_SAUVAGE_JETONS.length, 0);
  assert.equal(RPG_TOUR_SAUVAGE_CREATURES.length, 48);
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

  assert.equal(ids.size, 48);
});

test('Nature sauvage est un +1/+1 permanent partagé par quatre créatures de chaque faction', () => {
  const pools = [RPG_NATURE_CARTES, RPG_PREDATEURS_CARTES, RPG_COLOSSES_CARTES];
  const repartition = pools.map((pool) => pool
    .filter((carte) => carte.kind !== 'magie' && carte.croissanceSurvieCombat)
    .map(({ id }) => id));
  assert.deepEqual(repartition, [
    ['eclaireur-des-racines', 'cueilletteuse-de-lichens', 'sentinelle-du-chene', 'cerf-des-lianes'],
    ['raptor-des-epines', 'troodon-des-fougeres', 'allosaure-des-racines', 'carnotaure-des-racines'],
    ['jeune-triceratops-des-dunes', 'sauropode-des-fougeres', 'diplodocus-des-fougeres', 'triceratops-du-dernier-rempart'],
  ]);

  for (const carte of RPG_TOUR_SAUVAGE_CREATURES.filter(({ croissanceSurvieCombat }) => croissanceSurvieCombat)) {
    assert.equal(carte.natureSauvage, true, `${carte.id} porte le mot-clé de son set`);
    assert.deepEqual(carte.croissanceSurvieCombat, { atk: 1, def: 1 }, carte.id);
    assert.match(carte.text, /Nature sauvage — Chaque combat contre une créature auquel elle survit/u, carte.id);
    assert.ok(pastillesCarte(carte).includes('href="#i-resonance"'), `${carte.id} reçoit une pastille visuelle`);
    const details = effetsDetailles(carte);
    const pastille = details.pastilles.find(({ cle }) => cle === 'natureSauvage');
    assert.ok(pastille, `${carte.id} expose la définition du mot-clé`);
    assert.match(pastille.description, /\+1\/\+1/u);
    assert.match(definitionPastille(pastille), /\+1 en attaque et \+1 en défense/u);
    assert.doesNotMatch(details.texte, /Nature sauvage/u, `${carte.id} ne répète pas le mot-clé dans le texte courant`);
    assert.ok(pastillesPourCarte(carte).some(({ cle }) => cle === 'natureSauvage'));
  }
});

test('les 48 créatures restent dans une même enveloppe de puissance par rareté', () => {
  for (const rarete of ['commune', 'inhabituelle', 'rare', 'mythique']) {
    const puissances = RPG_TOUR_SAUVAGE_CREATURES
      .filter((carte) => carte.rarity === rarete)
      .map(puissanceCarte);
    const ecart = Math.max(...puissances) - Math.min(...puissances);
    assert.ok(ecart <= 2, `${rarete} : l’écart de puissance reste sous 2 (actuel ${ecart.toFixed(2)})`);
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

test('les neuf decks d’adversaires font 20 créatures, restent dans leur pool et respectent les quotas', () => {
  const setParPrefixe = [
    ['sylve-', RPG_MONDE_SAUVAGE_SET_IDS.nature, RPG_NATURE_CARTES],
    ['canopee-', RPG_MONDE_SAUVAGE_SET_IDS.predatory, RPG_PREDATEURS_CARTES],
    ['sous-bois-', RPG_MONDE_SAUVAGE_SET_IDS.colosses, RPG_COLOSSES_CARTES],
  ];

  assert.equal(Object.keys(RPG_TOUR_SAUVAGE_DECKS).length, 9);
  for (const [deckId, deck] of Object.entries(RPG_TOUR_SAUVAGE_DECKS)) {
    const [, setId, pool] = setParPrefixe.find(([prefixe]) => deckId.startsWith(prefixe)) ?? [];
    assert.ok(setId, `${deckId} est rattaché à un pool connu`);
    assert.equal(deck.length, 20, `${deckId} contient 20 créatures`);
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
      : deckId.startsWith('canopee-') ? ['braise', 'tenebres'] : ['eau', 'sable'];
    assert.deepEqual([...couleurs].sort(), expectedColors, `${deckId} garde l’identité de son tour`);
    for (const [id, nombre] of comptes) {
      assert.ok(nombre <= cardCopyLimit(cardById(id)), `${deckId} respecte la limite de ${id}`);
    }
  }
});

test('les neuf étages Monde sauvage gardent leur deck IA et l’adversaire en joue une carte', () => {
  const themeJoueur = RPG_DECKS_THEMATIQUES.find(({ id }) => id === 'sable');
  const etages = RPG_TOUR_SAUVAGE_TOURS.flatMap(({ etages: niveaux }) => niveaux);
  const pageDuel = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  assert.match(pageDuel, /const cartesDeckSorcier = preparerDeckSorcierSansTerrain\(/,
    'RpgDuelPage ne repasse pas les decks IA-only dans le convertisseur du joueur');

  for (const source of etages) {
    const etage = etageJouableParId(source.id)?.etage;
    assert.equal(etage?.id, source.id, `${source.id} est résolu par le parcours de Conquête`);
    assert.equal(etage?.deck, source.deck, `${source.id} garde son deck déclaré`);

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

test('les neuf adversaires ont des portraits, avatars et répliques dédiés sans modifier le cast dialogué', () => {
  const idsAdversaires = RPG_TOUR_SAUVAGE_TOURS.flatMap(({ etages }) => etages.map(({ id }) => id));
  assert.equal(idsAdversaires.length, 9);
  for (const etageId of idsAdversaires) {
    const personnageId = personnageEtage(etageId);
    assert.ok(personnageId, `${etageId} a une identité narrative`);
    assert.equal(personnageHistoire(personnageId).portrait, null,
      `${personnageId} reste hors des portraits du cast dialogué de Bab El`);
    const portrait = RPG_STORY_OPPONENT_PORTRAITS[personnageId];
    assert.ok(portrait, `${personnageId} a sa peinture canonique`);
    assert.ok(existsSync(new URL(`../public/${portrait}`, import.meta.url)), `${portrait} est livré`);
    assert.equal(portraitHistoire(personnageId).split('?')[0], `/${portrait}`);
    assert.match(portraitHistoire(personnageId), /\?v=monde-sauvage-personnages-1$/);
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
