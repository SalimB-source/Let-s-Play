import { DECKS_ESSAI_HISTORIQUES as RPG_MANA_ESSAI_DECKS } from './fixtures/legacyManaEssaiDecks.js';
import test from 'node:test';
import assert from 'node:assert/strict';

import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { CARD_FRAME_COLORS, RPG_ELEMENTS, MYTHIQUE_VITRINE_PAR_ELEMENT, cardById, cardCopyLimit } from '../src/games/rpgCards.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import {
  arriveeCiblePortee,
  rpgAttaquerSorcier,
  rpgDemarrerManaEssai,
  rpgLancerAttaque,
  rpgJouerCreature,
  rpgJouerArme,
  rpgAttaquerCreature,
  rpgSacrifierCreature,
  rpgBlesserCreature,
  rpgMulligan,
  rpgMulliganSorcier,
  rpgNombreTributs,
  rpgTributsDepuis,
  rpgTransfertsDepuis,
} from '../src/games/rpgDuel.js';
import { EFFETS_SPRITE, effetIcon, effetDeLigne, iconePourLigne, pastillesPourCarte } from '../src/games/effetIcons.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('pretre-de-la-bouche', 'momie-de-lin', 'ibis-des-comptes', 'veuve-des-urnes', 'dune-marchante');
/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

/* ── Le set Ténèbres : La Balance des Heures (doc 16) ──────────────────────── */

test('la cinquième couleur existe partout où l’élément se nomme', () => {
  assert.equal(RPG_ELEMENTS.length, 5);
  assert.equal(RPG_ELEMENTS[4], 'tenebres');
  const couleurs = Object.keys(CARD_FRAME_COLORS).filter((key) => !key.startsWith('arme') && key !== 'nature');
  assert.equal(couleurs.length, 31, '5 mono + 26 combinaisons (binômes, trinômes, quadrinômes et le tout-éléments)');
  assert.ok(CARD_FRAME_COLORS.nature, 'Nature reste un cadre réservé aux cartes IA du Monde sauvage');
  assert.ok(CARD_FRAME_COLORS.tenebres, 'la couleur mono Ténèbres');
  assert.ok(CARD_FRAME_COLORS['hybride-braise-eau-sable-neige-tenebres'], 'le repli à cinq couleurs');
  assert.equal(Object.keys(CARD_FRAME_COLORS).some((key) => key.startsWith('arme')), false,
    'aucune couleur de cadre spécifique aux armes ne subsiste, y compris pour Ténèbres');
  assert.equal(MYTHIQUE_VITRINE_PAR_ELEMENT.tenebres, 'la-devoreuse');
  assert.ok(cardById('la-devoreuse'));
});

test('les mécaniques du moteur sont posées sur les fiches qui les servent', () => {
  assert.equal(cardById('le-poids').effet.type, 'transfert');
  assert.equal(cardById('la-grande-pesee').effet.type, 'transfert');
  assert.equal(cardById('la-grande-pesee').effet.pioche, 2);
  assert.ok(cardById('la-grande-pesee').prixPv >= 1, 'la Grande Pesée se paie aussi en PV');
  assert.equal(cardById('nom-efface').effet.type, 'defausse-adverse');
  assert.equal(cardById('les-feuillets').effet.type, 'defaussePaquet');
  assert.equal(cardById('les-feuillets').effet.amount, 3);
  assert.equal(cardById('pretre-de-la-bouche').arrivee.type, 'transfert');
  assert.equal(cardById('pretre-de-la-bouche').arrivee.amount, 1);
  assert.equal(arriveeCiblePortee(cardById('pretre-de-la-bouche')), null, 'le transfert à l’arrivée ne désigne personne');
  assert.equal(cardById('ouvrier-du-natron').destruction.type, 'transfert');
  assert.equal(cardById('chacal-du-seuil').tribut, 1);
  assert.equal(cardById('celui-qui-juge').tribut, 2);
  assert.equal(cardById('khopesh-d-or').donne.tribut, 1, 'l’arme de Khéops porte le Tribut');
  // Français d’abord : le mot-clé se lit dans le texte, jamais « dégâts ».
  assert.match(cardById('chacal-du-seuil').text, /tribut/iu);
  assert.match(cardById('le-poids').text, /perd 2 PV/iu);
  assert.doesNotMatch(cardById('le-poids').text, /dégâts?/iu);
});

test('les pastilles et les lignes de règle lisent le Tribut et la défausse', () => {
  const pastillesDe = (id) => pastillesPourCarte(cardById(id))
    .map((pastille) => (pastille.valeur != null ? `${pastille.label} ${pastille.valeur}` : pastille.label));
  assert.ok(pastillesDe('chacal-du-seuil').includes('Tribut 1'));
  assert.ok(pastillesDe('le-poids').includes('Transfert'));
  assert.ok([...EFFETS_SPRITE.matchAll(/<symbol id="(i-[a-z-]+)"/g)].some((m) => m[1] === 'i-tribut'));
  assert.equal(effetIcon('tribut').includes('#i-tribut'), true);
  assert.equal(effetIcon('transfert').includes('#i-transfert'), true,
    'Le Poids (transfert) porte son icône propre, pas celle du Tribut');
  assert.equal(iconePourLigne(cardById('chacal-du-seuil'), cardById('chacal-du-seuil').text), 'tribut',
    '« Tribut 1 — … » ouvre la ligne : son icône passe avant toute autre');
  assert.equal(effetDeLigne(cardById('nom-efface'), cardById('nom-efface').text), 'defausse');
  assert.equal(effetDeLigne(cardById('le-poids'), cardById('le-poids').text), 'transfert',
    'sans motif imprimé, l’effet principal de la fiche tranche');
});

const rng = () => 0.5;
const deck = RPG_MANA_ESSAI_DECKS.find((candidate) => candidate.id === 'essai-mana-tenebres');
const nouveau = () => rpgNouveauDuel({
  joueurDeck: deck.cardIds,
  sorcierDeck: deck.cardIds,
  joueurCouleurs: ['tenebres'],
  sorcierCouleurs: ['tenebres'],
  modeMana: RPG_MODE_MANA_ESSAI,
  rng,
});
const installerMana = (duel) => {
  assert.equal(rpgMulligan(duel, 'joueur', [], rng).ok, true);
  assert.equal(rpgMulliganSorcier(duel, rng).ok, true);
  rpgDemarrerManaEssai(duel);
  duel.joueur.mana.tenebres = 50;
  duel.joueur.manaMax.tenebres = Math.max(duel.joueur.manaMax.tenebres ?? 0, 50);
};

test('moteur : le Tribut au combat remplit le même journal, sans carte source', () => {
  const duel = nouveau();
  installerMana(duel);
  duel.joueur.pv = 18;
  // Une créature prête portant Tribut 1, comme dans le test de Tribut existant :
  // elle touche le sorcier, la vie change de camp sans passer par un sort.
  duel.joueur.creatures.push({
    id: 'tribut-journal-test',
    carteId: 'chacal-du-seuil',
    name: 'Chacal du seuil',
    atk: 1,
    pv: 1,
    pvMax: 1,
    tribut: 1,
    ready: true,
    attaquee: false,
    jeton: false,
    armes: [],
    emplacement: 0,
  });
  const pvJoueurAvant = duel.joueur.pv;
  const pvSorcierAvant = duel.sorcier.pv;
  const attaque = rpgAttaquerSorcier(duel, 'joueur', 'tribut-journal-test');
  assert.equal(attaque.ok, true, JSON.stringify(attaque));
  assert.equal(duel.sorcier.pv, pvSorcierAvant - 3, '1 ATQ, +1/+0 de Tribut et le transfert de 1 PV');
  assert.equal(duel.joueur.pv, pvJoueurAvant, 'le transfert rend le PV payé pour activer le Tribut');
  const transferts = rpgTransfertsDepuis(duel);
  assert.equal(transferts.length, 1);
  assert.equal(transferts[0].coteSource, 'joueur');
  assert.equal(transferts[0].montant, 1);
  assert.equal(transferts[0].sourceCarteId, null, 'un Tribut au combat n’a pas de carte sort source');
});

test('moteur : le Tribut transfère la vie au contact du sorcier', () => {
  const duel = nouveau();
  installerMana(duel);
  duel.joueur.pv = 18;
  duel.joueur.creatures.push({
    id: 'tribut-test',
    carteId: 'chacal-du-seuil',
    name: 'Chacal du seuil',
    atk: 1,
    pv: 1,
    pvMax: 1,
    tribut: 1,
    ready: true,
    attaquee: false,
    jeton: false,
    armes: [],
    emplacement: 0,
  });
  const source = duel.joueur.creatures.find((entite) => entite.id === 'tribut-test');
  const attaqueImprimee = source.atk;
  const avant = { joueur: duel.joueur.pv, sorcier: duel.sorcier.pv };
  const res = rpgAttaquerSorcier(duel, 'joueur', 'tribut-test');
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(duel.sorcier.pv, avant.sorcier - 1 - 1 - 1, '1 ATQ, +1/+0 de Tribut et le transfert de 1 PV');
  assert.equal(duel.joueur.pv, avant.joueur, 'le transfert compense le prix payé pour activer le Tribut');
  assert.equal(source.atk, attaqueImprimee, 'le +1/+0 ne modifie pas durablement l’ATQ');
  assert.ok(duel.log.some((ligne) => /Tribut :/u.test(ligne)), 'le journal nomme le Tribut');
});

test('le bonus de Tribut ne s’applique ni aux attaques contre les créatures ni aux blocages', () => {
  const duel = nouveau();
  installerMana(duel);
  const source = {
    id: 'tribut-contre-creature', carteId: 'chacal-du-seuil', name: 'Chacal',
    atk: 2, pv: 4, pvMax: 4, tribut: 1, ready: true, attaquee: false,
    jeton: false, armes: [], emplacement: 0,
  };
  const cible = {
    id: 'cible-creature', carteId: 'dune-marchante', name: 'Cible',
    atk: 0, pv: 5, pvMax: 5, def: 5, ready: true, attaquee: false,
    jeton: false, armes: [], emplacement: 0,
  };
  duel.joueur.creatures.push(source);
  duel.sorcier.creatures.push(cible);
  const pvSorcier = duel.sorcier.pv;
  assert.equal(rpgAttaquerCreature(duel, 'joueur', source.id, cible.id).ok, true);
  assert.equal(cible.pv, 3, 'la cible reçoit les 2 points d’ATQ, sans le Tribut');
  assert.equal(duel.sorcier.pv, pvSorcier, 'une attaque contre une créature ne touche pas le sorcier');
  assert.equal(source.atk, 2, 'l’ATQ de la source reste intacte');

  const blocage = nouveau();
  installerMana(blocage);
  const assaillant = {
    id: 'assaillant-sans-tribut', carteId: 'chien-du-guet', name: 'Assaillant',
    atk: 1, pv: 5, pvMax: 5, def: 5, ready: true, attaquee: false,
    jeton: false, armes: [], emplacement: 0,
  };
  const bloqueur = {
    id: 'bloqueur-avec-tribut', carteId: 'chacal-du-seuil', name: 'Bloqueur',
    atk: 2, pv: 5, pvMax: 5, def: 5, tribut: 2, ready: true, attaquee: false,
    jeton: false, armes: [], emplacement: 0,
  };
  blocage.sorcier.creatures.push(assaillant);
  blocage.joueur.creatures.push(bloqueur);
  const pvSorcierAvant = blocage.sorcier.pv;
  assert.equal(rpgLancerAttaque(blocage, 'sorcier', [assaillant.id], {
    [assaillant.id]: [bloqueur.id],
  }).ok, true);
  assert.equal(assaillant.pv, 3, 'un bloqueur avec Tribut riposte avec son ATQ normale de 2');
  assert.equal(bloqueur.pv, 4, 'le bloqueur reçoit la frappe normale de 1');
  assert.equal(blocage.sorcier.pv, pvSorcierAvant, 'le combat bloqué ne frappe pas le sorcier');
});

test('moteur : deux Tributs qui touchent le sorcier au même combat se cumulent', () => {
  const duel = nouveau();
  installerMana(duel);
  duel.joueur.pv = 18;
  for (let i = 0; i < 2; i += 1) {
    duel.joueur.creatures.push({
      id: `chacal-${i}`,
      carteId: 'chacal-du-seuil',
      name: `Chacal ${i}`,
      atk: 1,
      pv: 1,
      pvMax: 1,
      def: 1,
      tribut: 1,
      ready: true,
      attaquee: false,
      jeton: false,
      armes: [],
      emplacement: i,
    });
  }
  const avant = { joueur: duel.joueur.pv, sorcier: duel.sorcier.pv };
  const res = rpgLancerAttaque(duel, 'joueur', ['chacal-0', 'chacal-1'], { 'chacal-0': [], 'chacal-1': [] });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.equal(rpgNombreTributs(duel), 2, 'chaque Chacal déclenche son propre Tribut');
  assert.equal(duel.sorcier.pv, avant.sorcier - 2 - 2 - 2, 'deux frappes, +1/+0 de Tribut chacune et deux transferts');
  assert.equal(duel.joueur.pv, avant.joueur, 'les deux transferts rendent les deux prix payés');
});

test('moteur : chaque créature qui touche le sorcier laisse son propre Tribut', () => {
  const duel = nouveau();
  installerMana(duel);
  duel.joueur.pv = 18;
  for (let i = 0; i < 2; i += 1) {
    duel.joueur.creatures.push({
      id: `chacal-fil-${i}`,
      carteId: 'chacal-du-seuil',
      name: `Chacal ${i}`,
      atk: 1,
      pv: 1,
      pvMax: 1,
      def: 1,
      tribut: 1,
      ready: true,
      attaquee: false,
      jeton: false,
      armes: [],
      emplacement: i,
    });
  }
  const res = rpgLancerAttaque(duel, 'joueur', ['chacal-fil-0', 'chacal-fil-1'], {
    'chacal-fil-0': [],
    'chacal-fil-1': [],
  });
  assert.equal(res.ok, true, JSON.stringify(res));
  assert.deepEqual(rpgTributsDepuis(duel), [
    { entityId: 'chacal-fil-0', cote: 'joueur', montant: 1 },
    { entityId: 'chacal-fil-1', cote: 'joueur', montant: 1 },
  ], 'la table peut tracer un fil par créature, pas un fil fusionné');
});

test('moteur : un Tribut du sorcier nomme le camp adverse', () => {
  const duel = nouveau();
  installerMana(duel);
  duel.sorcier.pv = 20;
  duel.sorcier.creatures.push({
    id: 'chacal-ennemi',
    carteId: 'chacal-du-seuil',
    name: 'Chacal adverse',
    atk: 1,
    pv: 1,
    pvMax: 1,
    def: 1,
    tribut: 1,
    ready: true,
    attaquee: false,
    jeton: false,
    armes: [],
    emplacement: 0,
  });
  const attaque = rpgAttaquerSorcier(duel, 'sorcier', 'chacal-ennemi');
  assert.equal(attaque.ok, true, JSON.stringify(attaque));
  assert.deepEqual(rpgTributsDepuis(duel), [
    { entityId: 'chacal-ennemi', cote: 'sorcier', montant: 1 },
  ], 'le fil se trace aussi quand c’est le sorcier qui encaisse le Tribut');
});


const poserTenebres = (duel, id) => {
  duel.joueur.main.push(id);
  quotaLibre(duel, 'joueur'); // scène préparée, pas une seconde invocation du tour
  const resultat = rpgJouerCreature(duel, 'joueur', id);
  assert.equal(resultat.ok, true, JSON.stringify(resultat));
  return resultat.entite;
};

test('moteur : le Chacal du seuil 2/1 attaque dès son arrivée avec Rapidité et Tribut', () => {
  const carte = cardById('chacal-du-seuil');
  assert.equal(carte.rapidite, true);
  assert.equal(carte.atk, 2);
  assert.equal(carte.def, 1);
  assert.match(carte.text, /Rapidité/);
  assert.ok(pastillesPourCarte(carte).some((p) => p.label === 'Rapidité'));
  const duel = nouveau();
  installerMana(duel);
  duel.joueur.pv = 20;
  const adverse = duel.sorcier.pv;
  const chacal = poserTenebres(duel, 'chacal-du-seuil');
  assert.equal(chacal.ready, true);
  // Ce scénario isole Rapidité après l’ouverture : le garde-fou du premier
  // tour n’est pas le sujet du test.
  chacal.interditePremierTour = false;
  assert.equal(rpgAttaquerSorcier(duel, 'joueur', chacal.id).ok, true);
  assert.equal(duel.sorcier.pv, adverse - 4, '2 d’attaque, +1/+0 de Tribut et 1 PV transféré');
  assert.equal(duel.joueur.pv, 20, 'le prix payé est compensé par le transfert au contact');
});

test('l’Ouvrier du natron est une 1/1 pour 1 mana et transfère 1 PV à sa mort', () => {
  const carte = cardById('ouvrier-du-natron');
  assert.equal(carte.cost, 1);
  assert.equal(carte.atk, 1);
  assert.equal(carte.def, 1);
  assert.deepEqual(carte.destruction, { type: 'transfert', amount: 1 });
  const duel = nouveau();
  installerMana(duel);
  duel.joueur.pv = 20;
  const ouvrier = poserTenebres(duel, 'ouvrier-du-natron');
  assert.equal(ouvrier.atk, 1);
  assert.equal(ouvrier.pv, 1);
  const adverse = duel.sorcier.pv;
  rpgBlesserCreature(duel, 'joueur', ouvrier.id, 1);
  assert.ok(!duel.joueur.creatures.some((c) => c.id === ouvrier.id), 'l’Ouvrier est au cimetière');
  assert.equal(duel.sorcier.pv, adverse - 1, 'le sorcier adverse perd 1 PV');
  assert.equal(duel.joueur.pv, 21, 'vous en gagnez 1');
});

test('l’Ibis des comptes gagne Envol et conserve son arrivée de pioche-défausse', () => {
  const carte = cardById('ibis-des-comptes');
  assert.equal(carte.envol, true);
  assert.equal(carte.cost, 3);
  assert.equal(carte.atk, 2);
  assert.equal(carte.def, 2);
  assert.deepEqual(carte.arrivee, { type: 'pioche-defausse', pioche: 1, defausse: 1 });
  assert.match(carte.text, /Envol/);
  assert.ok(pastillesPourCarte(carte).some((p) => p.label === 'Envol'));
  const duel = nouveau();
  installerMana(duel);
  const ibis = poserTenebres(duel, 'ibis-des-comptes');
  assert.equal(ibis.envol, true);
});


test('la Momie crée un Shabti à sa mort, pas à son arrivée', () => {
  const carte = cardById('momie-de-lin');
  assert.equal(carte.arrivee, undefined);
  assert.deepEqual(carte.destruction, { type: 'jetons', jeton: 'shabti', nombre: 1 });
  assert.match(carte.text, /meurt/);
  const duel = nouveau();
  installerMana(duel);
  const momie = poserTenebres(duel, 'momie-de-lin');
  assert.equal(duel.joueur.creatures.filter((c) => c.carteId === 'shabti').length, 0);
  rpgBlesserCreature(duel, 'joueur', momie.id, momie.pv);
  assert.ok(!duel.joueur.creatures.some((c) => c.id === momie.id));
  const shabtis = duel.joueur.creatures.filter((c) => c.carteId === 'shabti');
  assert.equal(shabtis.length, 1);
  for (const shabti of shabtis) {
    assert.equal(shabti.atk, 1);
    assert.equal(shabti.pv, 1);
    assert.equal(shabti.malInvocation, true);
  }
});


test('La Dernière Pesée est une sorcellerie mythique Ténèbres à 8 mana', () => {
  const carte = cardById('la-derniere-pesee');
  assert.equal(carte.kind, 'magie');
  assert.equal(carte.cost, 8);
  assert.equal(carte.rarity, 'mythique');
  assert.equal(carte.element, 'tenebres');
  assert.ok(!carte.instant);
  assert.equal(cardCopyLimit(carte), 2, 'une mythique peut figurer deux fois dans un deck');
  assert.equal(carte.text, 'Détruisez toutes les créatures.');
  assert.ok(pastillesPourCarte(carte).some((p) => p.label === 'Destruction totale'));
});


const equiperKhopesh = (duel, porteur) => {
  duel.joueur.main.push('khopesh-d-or');
  assert.equal(rpgJouerArme(duel, 'joueur', 'khopesh-d-or', porteur.id).ok, true);
};

test('Khopesh : le porteur et son arme vont au cimetière sans résurrection', () => {
  const duel = nouveau(); installerMana(duel);
  const porteur = poserTenebres(duel, 'chacal-du-seuil');
  equiperKhopesh(duel, porteur);
  assert.equal(porteur.tribut, 2);
  rpgBlesserCreature(duel, 'joueur', porteur.id, 10);
  assert.ok(!duel.joueur.creatures.some((c) => c.carteId === porteur.carteId));
  assert.ok(duel.joueur.cimetiere.includes('khopesh-d-or'));
  assert.ok(duel.joueur.cimetiere.includes(porteur.carteId));
});
