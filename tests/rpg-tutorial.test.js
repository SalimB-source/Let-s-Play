import test from 'node:test';
import assert from 'node:assert/strict';
import {
  rpgAmeliorerStructure,
  rpgConditionEmbuscadeRemplie,
  rpgDemarrerManaEssai,
  rpgFinDeTour,
  rpgJouerArme,
  rpgJouerCreature,
  rpgLancerAttaque,
  rpgNouveauDuel,
  rpgOuvrirFenetreReponse,
  rpgPeutMulligan,
  rpgRenouvelerEtal,
  rpgResoudreArriveeCiblee,
} from '../src/games/rpgDuel.js';
import { RPG_DECKS_ARCHETYPES, cardById, cardHasPrintedType } from '../src/games/rpgCards.js';
import { RPG_MANA_ESSAI_MAIN_DEPART, RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { portefeuilleVide, reclamerRecompenseTutoriel } from '../src/games/rpgCredits.js';
import {
  RPG_TUTORIELS,
  appliquerManaInitialTutoriel,
  choisirManaTutoriel,
  cartesDeLaLecon,
  paquetDeLaLecon,
  preparerDuelTutoriel,
  preparerEtapeTutoriel,
  tutorielParId,
} from '../src/games/rpgTutorial.js';

const deckDe = (id) => RPG_DECKS_ARCHETYPES.find((deck) => deck.id === id)?.cardIds ?? [];

function duelDeLecon(tutoriel) {
  const duel = rpgNouveauDuel({
    joueurDeck: paquetDeLaLecon(tutoriel),
    sorcierDeck: deckDe(tutoriel.opponentDeckId),
    sorcierPuissance: 0,
    modeMana: RPG_MODE_MANA_ESSAI,
    rng: () => 0.37,
  });
  preparerDuelTutoriel(duel, tutoriel);
  assert.equal(rpgDemarrerManaEssai(duel).ok, true);
  appliquerManaInitialTutoriel(duel, tutoriel);
  return duel;
}

test('chaque carte manipulée existe et chaque annonce scénarisée est en main adverse', () => {
  for (const tutoriel of RPG_TUTORIELS) {
    for (const cardId of cartesDeLaLecon(tutoriel)) {
      assert.ok(cardById(cardId), `${tutoriel.id} référence une carte inconnue : ${cardId}`);
    }
    for (const etape of tutoriel.steps) {
      if (!etape.scriptedAnnonce) continue;
      assert.ok(tutoriel.opponentHand.includes(etape.scriptedAnnonce.cardId),
        `${tutoriel.id}/${etape.id} annonce une carte absente de la main du sorcier`);
    }
    assert.ok(cartesDeLaLecon(tutoriel).length >= tutoriel.openingHand.length);
  }
});

test('la préparation installe les mains et les scènes sans créer de mana', () => {
  for (const tutoriel of RPG_TUTORIELS) {
    const duel = duelDeLecon(tutoriel);
    assert.equal(duel.joueur.main.length, RPG_MANA_ESSAI_MAIN_DEPART, `${tutoriel.id} : main de départ mana-essai`);
    assert.deepEqual(duel.joueur.main.slice(0, tutoriel.openingHand.length), tutoriel.openingHand, `${tutoriel.id} : cartes guidées conservées`);
    assert.ok(tutoriel.playerDraws?.every((id) => duel.joueur.deck.includes(id)) ?? true, `${tutoriel.id} : pioches scénarisées réservées`);
    assert.equal(rpgPeutMulligan(duel, 'joueur'), false, `${tutoriel.id} : pas de mulligan`);
    assert.equal(duel.sorcier.main.length, RPG_MANA_ESSAI_MAIN_DEPART, `${tutoriel.id} : main adverse de départ mana-essai`);
    assert.deepEqual(duel.sorcier.main.slice(0, tutoriel.opponentHand.length), tutoriel.opponentHand);
    const autreTirage = rpgNouveauDuel({ joueurDeck: paquetDeLaLecon(tutoriel),
      sorcierDeck: deckDe(tutoriel.opponentDeckId), modeMana: RPG_MODE_MANA_ESSAI, rng: () => .91 });
    preparerDuelTutoriel(autreTirage, tutoriel);
    assert.deepEqual(autreTirage.joueur.main, duel.joueur.main, `${tutoriel.id} : compléments déterministes`);
    assert.ok(Object.values(duel.joueur.mana).every((montant) => montant === 0));
    assert.ok(Object.values(duel.sorcier.mana).every((montant) => montant === 0));
    for (const scene of tutoriel.stagedOpponent ?? []) {
      assert.ok(duel.sorcier.creatures.some((entite) => entite.carteId === scene.cardId),
        `${tutoriel.id} : ${scene.cardId} est en scène`);
    }
    for (const step of tutoriel.steps) {
      if (step.target?.startsWith('.card-row--equipe ')) {
        assert.equal(step.side, 'top', `${tutoriel.id}/${step.id} : une carte alliée place le panneau au-dessus`);
      }
      if (step.target?.startsWith('.card-row--ennemi ')) {
        assert.equal(step.side, 'bottom', `${tutoriel.id}/${step.id} : une carte ennemie place le panneau en dessous`);
      }
    }
  }
});

test('les tours guidés ne demandent ni ne produisent de mana', () => {
  for (const tutoriel of RPG_TUTORIELS) {
    const duel = duelDeLecon(tutoriel);
    rpgFinDeTour(duel);
    rpgFinDeTour(duel);
    assert.equal(duel.joueur.manaChoixEnAttente, false);
    assert.equal(choisirManaTutoriel(duel, tutoriel), false);
    assert.deepEqual(duel.joueur.manaSources, []);
    assert.ok(Object.values(duel.joueur.mana).every((montant) => montant === 0));
  }
});

test('la leçon Samouraï installe la Résonance et les deux jetons', () => {
  const tutoriel = tutorielParId('serment-du-soleil-rouge');
  const duel = duelDeLecon(tutoriel);
  assert.equal(rpgJouerCreature(duel, 'joueur', 'ashigaru-des-braises').ok, true);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  assert.equal(rpgJouerCreature(duel, 'joueur', 'samourai-du-torii').ok, true);
  const ashigaru = duel.joueur.creatures.find((entite) => entite.carteId === 'ashigaru-des-braises');
  assert.equal(ashigaru.atk, 2);
  assert.equal(ashigaru.pv, 2, 'la Résonance du torii renforce l’Ashigaru');
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  assert.equal(rpgJouerCreature(duel, 'joueur', 'daimyo-du-soleil-rouge').ok, true);
  assert.equal(duel.joueur.creatures.filter(e => e.carteId === 'samourai-du-daimyo').length, 1);
  assert.equal(duel.joueur.creatures.length, 4);

  rpgFinDeTour(duel);
  rpgFinDeTour(duel);
  const ids = duel.joueur.creatures.filter((entite) => entite.ready && !entite.attaquee).map((entite) => entite.id);
  assert.equal(ids.length, 4);
  const pvAvant = duel.sorcier.pv;
  rpgOuvrirFenetreReponse(duel, 'joueur');
  assert.equal(rpgLancerAttaque(duel, 'joueur', ids, null, null, null, {}, { attaqueDeclaree: true }).ok, true);
  assert.ok(duel.sorcier.pv < pvAvant);
  assert.deepEqual(duel.joueur.creatures.map((entite) => entite.atk).sort((a, b) => a - b), [2, 2, 3, 4],
    'seule la Résonance renforce les Samouraïs');
});

test('la leçon Neige montre l’aura adjacente, l’appel Viking et la Furie', () => {
  const tutoriel = tutorielParId('serment-des-neuf-hivers');
  assert.ok(tutoriel.steps.some((etape) => etape.id === 'appel-viking'),
    'la leçon nomme l’arrivée de la Valkyrie');
  const duel = duelDeLecon(tutoriel);
  const guerrier = rpgJouerCreature(duel, 'joueur', 'guerrier-au-bouclier-rond', null, { cibleDifferee: true });
  assert.equal(guerrier.ok, true);
  assert.equal(duel.arriveeEnAttente == null, true);
  assert.equal(guerrier.entite.bouclier ?? 0, 0);
  assert.deepEqual([guerrier.entite.atk, guerrier.entite.def, guerrier.entite.pv], [2, 3, 3],
    'le Guerrier est un Défenseur 2/3');
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  const mainAvantValkyrie = duel.joueur.main.length;
  const valkyrie = rpgJouerCreature(duel, 'joueur', 'valkyrie-au-corbeau');
  assert.equal(valkyrie.ok, true);
  assert.deepEqual([valkyrie.entite.atk, valkyrie.entite.def, valkyrie.entite.pv], [2, 5, 5],
    'la Valkyrie profite de l’aura adjacente du Guerrier (+0/+1)');
  assert.deepEqual(
    [guerrier.entite.atk, guerrier.entite.pv, guerrier.entite.pvMax],
    [2, 3, 3],
    'l’aura du Guerrier ne le renforce pas lui-même',
  );
  assert.equal(duel.joueur.main.length, mainAvantValkyrie,
    'poser la Valkyrie et piocher son arrivée laisse le même nombre de cartes en main');
  assert.equal(cardHasPrintedType(cardById(duel.joueur.main.at(-1)), 'viking'), true,
    'la carte amenée par la Valkyrie porte le type Viking');

  preparerEtapeTutoriel(duel, tutoriel.steps.find((etape) => etape.id === 'furie'));
  const berserk = duel.joueur.creatures.find((entite) => entite.carteId === 'berserk-des-trois-hivers');
  assert.ok(berserk, 'le Berserk est en scène');
  assert.deepEqual([berserk.atk, berserk.def, berserk.pv], [2, 5, 5],
    'le Berserk 2/4 reçoit +0/+1 de l’aura adjacente du Guerrier');
  rpgFinDeTour(duel);
  const ennemi = duel.sorcier.creatures.find((entite) => entite.carteId === 'viking-des-neiges');
  assert.ok(ennemi, 'le Viking adverse est en scène');
  assert.deepEqual([ennemi.atk, ennemi.def, ennemi.pv], [2, 1, 1]);
  const attaque = rpgLancerAttaque(duel, 'sorcier', [ennemi.id], { [ennemi.id]: [berserk.id] }, null,
    [ennemi.id], {}, { attaqueDeclaree: true });
  assert.equal(attaque.ok, true, JSON.stringify(attaque));
  assert.deepEqual(
    [berserk.furieDeclenchee, berserk.furieBonusAtk, berserk.atk, berserk.pv, berserk.pvMax],
    [true, 2, 4, 3, 5],
    'le Berserk tombe à 3 PV : sa Furie 2 lui donne +2/+0',
  );
  assert.equal(duel.sorcier.creatures.includes(ennemi), false,
    'le Viking 2/1 meurt sous la riposte du Berserk');
  assert.equal(duel.joueur.pv, 25, 'aucun dégât ne passe au joueur');
});

test('la leçon invoque le Porte-étendard et renforce les Vampires', () => {
  const tutoriel = tutorielParId('embuscade-de-la-lune-noire');
  const duel = duelDeLecon(tutoriel);
  const gardes = [...duel.joueur.creatures];
  const defenses = gardes.map(e => e.pvMax);
  const or = duel.joueur.or;
  const etendard = rpgJouerCreature(duel, 'joueur', 'porte-etendard-de-leclipse');
  assert.ok(etendard.ok, etendard.raison);
  assert.equal(duel.joueur.or, or - 4);
  assert.equal(duel.joueur.invocationNormaleJouee, true);
  assert.deepEqual(gardes.map(e => e.pvMax), defenses.map(pv => pv + 2));
  assert.equal(etendard.entite.pvMax, cardById('porte-etendard-de-leclipse').def + 2);
  assert.ok(rpgJouerCreature(duel, 'joueur', 'danseuse-des-ombres-de-dune').ok, 'une deuxième invocation reste possible');
});

test('la récompense d’un tutoriel n’est versée qu’une fois', () => {
  const tutoriel = RPG_TUTORIELS[1];
  const premier = reclamerRecompenseTutoriel(portefeuilleVide(), tutoriel.id, tutoriel.reward);
  assert.equal(premier.ok, true);
  assert.equal(premier.gain, tutoriel.reward);
  assert.deepEqual(premier.portefeuille.tutoriels, [tutoriel.id]);
  const second = reclamerRecompenseTutoriel(premier.portefeuille, tutoriel.id, tutoriel.reward);
  assert.equal(second.ok, false);
  assert.equal(second.raison, 'deja-reclame');
  assert.equal(second.gain, 0);
  const autre = reclamerRecompenseTutoriel(second.portefeuille, RPG_TUTORIELS[2].id, 150);
  assert.equal(autre.gain, 150, 'une autre leçon reste payable');
});

for (const [lecon, premiere, suivante] of [
  ['balance-des-heures', 'chacal-du-seuil', 'pretre-de-la-bouche'],
  ['serment-du-soleil-rouge', 'ashigaru-des-braises', 'samourai-du-torii'],
  ['serment-des-neuf-hivers', 'guerrier-au-bouclier-rond', 'valkyrie-au-corbeau'],
]) {
  test(`${lecon} : plusieurs invocations sont possibles pendant le même tour`, () => {
    const tutoriel = tutorielParId(lecon);
    const duel = duelDeLecon(tutoriel);
    const entree = rpgJouerCreature(duel, 'joueur', premiere, null, { cibleDifferee: true });
    assert.ok(entree.ok, entree.raison);
    if (duel.arriveeEnAttente) assert.ok(rpgResoudreArriveeCiblee(duel, 'joueur', entree.entite.id).ok);
    // La leçon peut proposer de passer le tour pour sa démonstration, mais
    // cette pause n'est pas une règle d'invocation.
    const seconde = rpgJouerCreature(duel, 'joueur', suivante, null, { cibleDifferee: true });
    assert.ok(seconde.ok, seconde.raison);
    assert.ok(duel.joueur.creatures.some((entite) => entite.carteId === suivante));
  });
}

test('la leçon du shop se joue avec la vraie économie, à la pièce près', () => {
  const tutoriel = tutorielParId('shop-et-structure');
  const duel = rpgNouveauDuel({
    joueurDeck: paquetDeLaLecon(tutoriel), sorcierDeck: deckDe(tutoriel.opponentDeckId), sorcierPuissance: 0,
    modeMana: RPG_MODE_MANA_ESSAI, lignes: true, etal: true, structuresEvolutives: tutoriel.economie,
    joueurStructure: tutoriel.structureId, rng: () => 0.37,
  });
  assert.equal(duel.manaEssaiDemarre, true, 'le premier tour s’ouvre sans mulligan');
  preparerDuelTutoriel(duel, tutoriel);
  assert.deepEqual(duel.joueur.main, [...tutoriel.openingHand, ...tutoriel.playerDraws]);
  assert.ok(duel.joueur.main.every((id) => cardById(id).cost <= 3), 'un étal de niveau 1');
  assert.equal(duel.joueur.structure.carteId, 'echoppe-des-dinars');
  assert.equal(duel.joueur.or, 1);
  assert.equal(rpgAmeliorerStructure(duel, 'joueur').niveau, 2);
  assert.equal(duel.joueur.or, 0);

  rpgFinDeTour(duel); rpgFinDeTour(duel);
  assert.equal(duel.joueur.or, 2, '1 or fixe et 1 or de la Structure');
  assert.equal(duel.joueur.main.length, 4, 'aucune carte n’arrive au début du tour');
  assert.equal(rpgJouerCreature(duel, 'joueur', 'tislit-des-aures').ok, true);
  assert.equal(duel.joueur.main.length, 3, 'la place achetée reste vide');
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').ok, true);
  assert.equal(duel.joueur.main.length, 4);
  assert.ok(!duel.joueur.main.includes('vieille-tortue-des-salines'), 'aucune carte n’est gardée');
  assert.equal(duel.joueur.or, 0);
  assert.equal(rpgRenouvelerEtal(duel, 'joueur').raison, 'etal-renouvele');
  assert.match(tutoriel.steps.find((etape) => etape.id === 'niveaux').text, /niveaux 2 à 6 coûtent 1, 3, 5, 8 puis 12 or/u);
});
