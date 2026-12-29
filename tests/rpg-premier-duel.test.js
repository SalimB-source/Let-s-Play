import test from 'node:test';
import assert from 'node:assert/strict';
import { PREMIER_DUEL, conseilPremierDuel, estPremierDuel, preparerPremierDuel, situationPremierDuel } from '../src/games/rpgPremierDuel.js';
import { placerEntraineur, selecteursEntraineur } from '../src/games/rpgEntraineur.js';
import { conseilAchat, conseilAttaque, issueAttaque, pouvoirPratique, traitsCreature } from '../src/games/rpgConseilCreatures.js';
import { conseilPouvoir, issuePouvoir } from '../src/games/rpgConseilPouvoirs.js';
import { rpgNouveauDuelAvance as duelAvance } from './helpers/rpg-duel-or.js';
import { chargerDuelSauve, sauverDuel } from '../src/games/rpgDuelSauve.js';
import { rpgActiverCapacite, rpgFinDeTour, rpgPeutAttaquer, rpgAmeliorerEtal, rpgAmeliorerStructure, rpgDemarrerManaEssai, rpgJouerCreature, rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_DECKS_PRECONSTRUITS, cardById } from '../src/games/rpgCards.js';
import { RPG_STORY_TOURS, deckHistoire } from '../src/games/rpgStoryTours.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { cleProgression, definirProprietaireProgression, ecrireProgression, lireProgression } from '../src/lib/progressionScope.js';

const memoire = () => {
  const m = new Map();
  return { getItem: (k) => m.get(k) ?? null, setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k) };
};
const etage = RPG_STORY_TOURS[0].etages[0];
const nouveau = () => rpgNouveauDuel({
  joueurDeck: RPG_DECKS_PRECONSTRUITS[0].cardIds, sorcierDeck: deckHistoire(etage.deck),
  modeMana: RPG_MODE_MANA_ESSAI, lignes: true, etal: true, structuresEvolutives: true, rng: () => 0.4,
});

test('le premier duel est le premier étage de la Conquête, jusqu’à la première victoire', () => {
  assert.equal(PREMIER_DUEL.etageId, etage.id);
  assert.equal(estPremierDuel(etage.id, { etagesVaincus: [] }), true);
  assert.equal(estPremierDuel(etage.id, null), true);
  assert.equal(estPremierDuel(etage.id, { etagesVaincus: [etage.id] }), false, 'rejoué, il retrouve sa force');
  assert.equal(estPremierDuel('listes-2', { etagesVaincus: [] }), false);
  assert.equal(estPremierDuel(undefined, { etagesVaincus: [] }), false, 'un duel libre n’est pas concerné');
});

test('l’allègement survit au premier tour et à une sauvegarde', () => {
  const normal = nouveau(); const duel = preparerPremierDuel(nouveau());
  assert.ok(duel.sorcier.pv < normal.sorcier.pv);
  assert.equal(duel.sorcier.pv, duel.sorcier.pvMax);
  rpgDemarrerManaEssai(normal); rpgDemarrerManaEssai(duel);
  assert.equal(duel.joueur.or - normal.joueur.or, PREMIER_DUEL.orBonus);
  const stockage = memoire();
  assert.equal(sauverDuel({ duel, etageId: etage.id }, stockage), true);
  assert.equal(chargerDuelSauve(stockage).duel.premierDuel, true);
});

const base = {
  monTour: true, attaque: null, or: 0, prochainOr: 2, creatures: 2, creaturesAdverses: 1, achat: null, arme: null,
  placesLibres: 0, creatureEnVente: true, niveauStructure: 2, prixStructure: 3, gainStructure: 1, peutStructure: false,
  coutMax: 3, coutMaxSuivant: 5, peutEtal: false, peutRenouveler: false, etalAVoir: false, pvGardien: 12, gardienIntact: true,
};
const ACHAT = { id: 'viking-des-neiges', nom: 'Viking des neiges', cout: 1, pourquoi: 'Une attaque de plus à chaque tour.', traits: [{ nom: 'Mêlée', texte: 'combat.' }] };
const ATTAQUE = { attaquantId: 'e1', nom: 'Loup', cibleId: null, conseillee: true, raison: 'La voie est libre.' };
const conseil = (changements) => {
  const c = conseilPremierDuel({ ...base, ...changements });
  assert.ok(!c || c.texte.length <= 150, `trop long pour le milieu de la table : ${c?.texte}`);
  assert.ok(!c || selecteursEntraineur(c).length, `rien à éclairer pour : ${c?.titre}`);
  return c;
};

test('l’entraîneur termine une attaque commencée avant tout le reste', () => {
  const tout = { attaque: ATTAQUE, achat: ACHAT, peutStructure: true, niveauStructure: 1, peutEtal: true };
  assert.equal(conseil(tout).id, 'attaquer');
  assert.equal(conseil(tout).entite, 'e1', 'une créature précise');
  assert.notEqual(conseil({ ...tout, attaque: { ...ATTAQUE, conseillee: false } }).id, 'attaquer', 'pas de sacrifice inutile');
  assert.match(conseil({ attaque: { ...ATTAQUE, conseillee: false } }).texte, /Loup reste en réserve/);
  assert.equal(conseil({ ...tout, menuOuvert: true }).cible, 'epees');
  assert.equal(conseil({ ...tout, menuOuvert: true, cibles: { directe: true, cibles: ['a'] } }).cible, 'gardien');
  assert.deepEqual(selecteursEntraineur(conseil({ attaque: { ...ATTAQUE, cibleId: 'x9', cibleNom: 'Momie' }, cibles: { directe: false, cibles: ['x9'] } })),
    ['.rpg-card--ennemi.is-ciblable[data-entity-id="x9"]']);
  assert.match(conseil({ cibles: { directe: false, cibles: ['a'] } }).texte, /protège le gardien.*Prioritaire/);
});

test('l’entraîneur enseigne l’économie dans l’ordre où elle sert', () => {
  const structure = conseil({ peutStructure: true, niveauStructure: 1, prixStructure: 1, achat: ACHAT, creatures: 0 });
  assert.equal(structure.cible, 'structure');
  assert.match(structure.texte, /« NIV\.2 » \(1 or\) : elle rapporte 1 or de plus par tour/);
  assert.equal(conseil({ achat: ACHAT, creatures: 0, peutEtal: true }).id, 'acheter');
  assert.equal(conseil({ achat: ACHAT, creatures: 2, creaturesAdverses: 3, peutEtal: true }).titre, 'Achetez Viking des neiges');
  assert.match(conseil({ achat: ACHAT, peutEtal: true }).texte, /coût 5, au lieu de 3/);
  assert.equal(conseil({ achat: ACHAT, etalAVoir: true, peutRenouveler: true }).id, 'renouveler');
  assert.match(conseil({ achat: ACHAT, peutStructure: true }).texte, /« NIV\.3 »/);
  assert.equal(conseil({ achat: ACHAT, peutStructure: true, niveauStructure: 3 }).id, 'acheter', 'le NIV.4 attend');
  assert.equal(conseil({ arme: { id: 'khopesh-d-or', nom: 'Khopesh d’or', cout: 2, gains: '+2 d’attaque', traits: [] }, peutRenouveler: true, placesLibres: 3 }).id, 'arme');
  assert.match(conseil({ peutRenouveler: true, placesLibres: 2 }).texte, /ne se remplit pas tout seul/);
  assert.equal(conseil({ peutRenouveler: true, placesLibres: 1 }).id, 'fin', 'une carte trop chère ne pousse pas à tout jeter');
  assert.match(conseil({ or: 2, prochainOr: 3 }).texte, /gardez 2 pièces d’or et en recevrez 3/);
});

test('l’entraîneur se tait hors du tour, sauf quand le duel attend une réponse', () => {
  assert.equal(conseil({ monTour: false }), null);
  assert.equal(conseil({ monTour: false, reponse: true }).cible, 'passer');
  assert.equal(conseil({ monTour: false, finAdverse: true }).cible, 'passer');
  assert.equal(conseil({ armeChoisie: true, achat: ACHAT }).cible, 'porteurs');
});

test('le texte se tient au milieu et ne cache jamais la zone éclairée', () => {
  const ecran = { width: 390, height: 844 }; const panneau = { width: 366, height: 170 };
  const centre = { left: 12, top: 337 };
  assert.deepEqual(placerEntraineur(ecran, panneau, []), centre);
  assert.deepEqual(placerEntraineur(ecran, panneau, [{ left: 10, top: 735, width: 45, height: 60 }]), centre, 'une zone du bord ne le déplace pas');
  const creatures = [{ left: 180, top: 340, width: 80, height: 105 }, { left: 180, top: 450, width: 80, height: 105 }];
  const { top } = placerEntraineur(ecran, panneau, creatures);
  assert.ok(top + panneau.height <= 340 || top >= 555, 'il s’écarte des créatures du milieu');
  const paysage = placerEntraineur({ width: 844, height: 390 }, { width: 340, height: 110 }, [{ left: 380, top: 100, width: 90, height: 190 }]);
  assert.ok(paysage.left + 340 <= 380 || paysage.left >= 470, 'couché, il passe à côté');
});

// Un plateau prêt à combattre, avec le vrai moteur.
const table = () => {
  const d = duelAvance({ joueurDeck: [], sorcierDeck: [], rng: () => 0.9 });
  d.joueur.or = d.sorcier.or = 100;
  return d;
};
const poser = (d, cote, id) => {
  d[cote].main.push(id); d.tour = cote;
  const { ok, raison, entite } = rpgJouerCreature(d, cote, id);
  assert.ok(ok, raison);
  d.tour = 'joueur'; entite.ready = true; entite.malInvocation = false;
  return entite;
};

test('chaque créature des decks de départ est expliquée, en quatre lignes au plus', () => {
  for (const id of new Set(RPG_DECKS_PRECONSTRUITS.flatMap((deck) => deck.cardIds))) {
    const carte = cardById(id);
    if (!['creature', 'hero'].includes(carte.kind)) continue;
    const traits = traitsCreature(carte);
    assert.ok(traits.length >= 1 && traits.length <= 4, carte.name);
    assert.ok(traits.every(({ nom, texte }) => nom && texte && !/undefined|null|NaN/.test(nom + texte)), `${carte.name} : ${JSON.stringify(traits)}`);
    if (carte.defenseur) assert.equal(traits[0].nom, 'Défenseur', carte.name);
    else if (carte.distance) assert.equal(traits[0].nom, 'À distance', carte.name);
  }
});

test('ce que l’entraîneur dit de la riposte est vrai dans le moteur', () => {
  // À distance : pas de riposte si la cible de mêlée tombe, une riposte si elle survit.
  let d = table(); let tireur = poser(d, 'joueur', 'guetteuse-des-marees'); let proie = poser(d, 'sorcier', 'viking-des-neiges');
  assert.deepEqual({ ...issueAttaque(d, 'joueur', tireur.id, proie.id) }, { victoire: false, degatsGardien: 0, tue: true, reste: 0, meurt: false, perte: 0 });
  assert.match(conseilAttaque(d, 'joueur').raison, /À distance, Guetteuse des marées détruit Viking des neiges d’un seul coup : aucune riposte/);
  proie = poser(d, 'sorcier', 'berserk-des-trois-hivers');
  assert.equal(issueAttaque(d, 'joueur', tireur.id, proie.id).perte > 0, true);
  // Mêlée : la cible riposte même détruite.
  d = table(); const loup = poser(d, 'joueur', 'chien-du-guet'); proie = poser(d, 'sorcier', 'viking-des-neiges');
  const avant = JSON.stringify(d); const issue = issueAttaque(d, 'joueur', loup.id, proie.id);
  assert.equal(issue.tue, true); assert.equal(issue.perte, 2);
  assert.equal(JSON.stringify(d), avant, 'l’essai ne touche pas au duel');
});

test('face à un Défenseur, l’entraîneur le désigne et dit pourquoi', () => {
  const d = table(); poser(d, 'joueur', 'viking-des-neiges'); poser(d, 'sorcier', 'viking-des-neiges'); const garde = poser(d, 'sorcier', 'gardienne-des-portes-de-sable');
  const a = conseilAttaque(d, 'joueur');
  assert.equal(a.cibleId, garde.id);
  assert.match(a.raison, /est Défenseur : il faut l’attaquer en premier/);
});

test('chaque premier étal propose un pouvoir abordable, sans changer les cartes du joueur', () => {
  for (const { id, cardIds } of RPG_DECKS_PRECONSTRUITS) for (let graine = 0; graine < 20; graine++) {
    let n = graine; const rng = () => ((n = (n * 16807 + 11) % 2147483647) / 2147483647);
    const duel = rpgNouveauDuel({ joueurDeck: cardIds, sorcierDeck: deckHistoire(etage.deck), modeMana: RPG_MODE_MANA_ESSAI, lignes: true, etal: true, structuresEvolutives: true, rng });
    const cartes = () => [...duel.joueur.main, ...duel.joueur.deck].sort().join();
    const avant = cartes(); const taille = duel.joueur.main.length;
    preparerPremierDuel(duel);
    assert.equal(cartes(), avant, id); assert.equal(duel.joueur.main.length, taille, id);
    assert.ok(duel.joueur.main.some((c) => cardById(c).cost <= PREMIER_DUEL.coutPouvoir && pouvoirPratique(cardById(c))), `${id} : ${duel.joueur.main}`);
  }
});

test('un pouvoir conseillé fait dans le moteur ce que l’entraîneur annonce', () => {
  const d = table(); const garde = poser(d, 'joueur', 'gardienne-des-portes-de-sable'); const loup = poser(d, 'sorcier', 'loup-des-neiges');
  const avant = JSON.stringify(d); const p = conseilPouvoir(d);
  assert.equal(JSON.stringify(d), avant, 'l’essai ne touche pas au duel');
  assert.deepEqual([p.entiteId, p.cibleId, p.conseillee], [garde.id, loup.id, true]);
  assert.match(p.raison, /Loup des neiges perd 1 PV et ne pourra pas attaquer à son prochain tour/);
  assert.match(p.traits[1].texte, /un Défenseur n’attaque pas, mais son pouvoir fonctionne/);
  assert.equal(conseilPouvoir(d, 'joueur', null, [garde.id]), null, 'un menu déjà consommé ne se rouvre pas');
  assert.equal(rpgActiverCapacite(d, 'joueur', p.entiteId, p.cibleId).ok, true);
  assert.equal(loup.pv, 1);
  assert.equal(conseilPouvoir(d), null, 'le pouvoir se recharge');
  // Étourdi, le loup ne peut attaquer au tour de son camp.
  rpgFinDeTour(d);
  assert.equal(d.tour, 'sorcier');
  assert.equal(rpgPeutAttaquer(d.sorcier.creatures.find((e) => e.id === loup.id)), false);
});

test('le pouvoir remplace l’attaque : il s’efface devant un coup gagnant', () => {
  const d = table(); poser(d, 'joueur', 'loup-des-neiges'); d.sorcier.pv = 2;
  assert.equal(conseilPouvoir(d).conseillee, false);
  d.sorcier.pv = 20;
  assert.equal(conseilPouvoir(d).conseillee, true, 'le premier pouvoir est une leçon');
  assert.match(conseilPouvoir(d).raison, /1 or tout de suite/);
});

test('un pouvoir de zone vise la rangée occupée, un pouvoir partagé ses deux cibles', () => {
  let d = table(); const tengu = poser(d, 'joueur', 'tengu-du-mont-ardent'); poser(d, 'sorcier', 'viking-des-neiges'); poser(d, 'sorcier', 'loup-des-neiges');
  const p = conseilPouvoir(d, 'joueur', tengu.id);
  assert.equal(p.zone.camp, 'sorcier');
  assert.equal(issuePouvoir(d, 'joueur', tengu.id, p).retirees.length, 2);
  assert.deepEqual(selecteursEntraineur(conseil({ pouvoir: p, visee: 'rangee' })), [`.card-row--ennemi [data-zone-sort="ancre"][data-ligne="${p.zone.ligne}"]`]);
  d = table(); const oni = poser(d, 'joueur', 'oni-de-la-fournaise'); poser(d, 'sorcier', 'viking-des-neiges'); poser(d, 'sorcier', 'loup-des-neiges');
  const q = conseilPouvoir(d, 'joueur', oni.id);
  assert.ok(q.cibleId && q.secondeId && q.cibleId !== q.secondeId);
  assert.equal(conseil({ pouvoir: q, visee: 'seconde', premiereCible: q.cibleId }).entite, q.secondeId);
  assert.equal(conseil({ pouvoir: q, visee: 'seconde', premiereCible: q.secondeId }).entite, q.secondeId, 'une autre première cible : la retoucher');
});

test('l’entraîneur mène le pouvoir jusqu’au bout, étape par étape', () => {
  const pouvoir = { entiteId: 'e2', nom: 'Gardienne', cibleId: 'x9', cibleNom: 'Loup', conseillee: true, raison: 'Loup perd 1 PV, sans riposte.', traits: [{ nom: 'Pouvoir ⚡', texte: 'x' }] };
  const tout = { pouvoir, attaque: ATTAQUE, achat: ACHAT };
  assert.deepEqual([conseil(tout).id, conseil(tout).entite, conseil(tout).traits.length], ['pouvoir', 'e2', 1]);
  assert.equal(conseil({ ...tout, menuPouvoir: 'e2', menuOuvert: true }).cible, 'eclair');
  assert.equal(conseil({ ...tout, menuPouvoir: 'e2', visee: 'cible' }).entite, 'x9');
  assert.equal(conseil({ ...tout, visee: 'activer' }).cible, 'activer');
  assert.equal(conseil({ ...tout, attaque: { ...ATTAQUE, victoire: true } }).id, 'attaquer', 'gagner passe d’abord');
  assert.equal(conseil({ ...tout, pouvoir: { ...pouvoir, conseillee: false } }).id, 'attaquer');
});

test('l’achat conseillé : une attaquante d’abord, puis un Défenseur pour la protéger', () => {
  const d = table(); const jouable = () => true;
  d.joueur.main = ['gardienne-des-portes-de-sable', 'viking-des-neiges'];
  assert.match(conseilAchat(d, jouable).pourquoi, /personne ne vous protège|Personne ne vous protège/, 'un pouvoir à pratiquer passe devant');
  d.joueur.main = ['loup-des-neiges', 'viking-des-neiges'];
  assert.match(conseilAchat(d, jouable).pourquoi, /Son pouvoir ⚡ servira dès votre prochain tour/);
  d.joueur.main = []; poser(d, 'joueur', 'viking-des-neiges'); poser(d, 'sorcier', 'viking-des-neiges');
  d.joueur.main = ['gardienne-des-portes-de-sable', 'viking-des-neiges'];
  const achat = conseilAchat(d, jouable);
  assert.equal(achat.id, 'gardienne-des-portes-de-sable');
  assert.match(achat.pourquoi, /personne ne vous protège/);
  assert.match(achat.traits[0].texte, /protège votre sorcier et vos autres créatures/);
  assert.equal(conseilAchat(d, () => false), null);
});

test('sur un vrai premier tour : la Structure, puis une créature, puis la suite', () => {
  const duel = preparerPremierDuel(nouveau()); rpgDemarrerManaEssai(duel);
  const lire = () => conseilPremierDuel({ ...situationPremierDuel(duel, (id) => (cardById(id).cost ?? 0) <= duel.joueur.or), monTour: true });
  assert.equal(lire().id, 'structure');
  assert.equal(rpgAmeliorerStructure(duel, 'joueur').ok, true);
  assert.equal(lire().id, 'acheter');
  assert.equal(situationPremierDuel(duel, () => true).prochainOr, 2, 'la Structure améliorée est comptée');
  assert.equal(rpgAmeliorerEtal(duel, 'joueur').ok, true);
  duel.joueur.main = duel.joueur.main.map(() => 'tislit-des-aures');
  assert.equal(situationPremierDuel(duel, () => true).etalAVoir, true, 'aucune carte plus chère n’est sortie');
});

test('la partie d’un visiteur rejoint le compte qu’il crée, et lui seul', () => {
  const stockage = memoire();
  try {
    definirProprietaireProgression(null);
    ecrireProgression('letsplay_essai', 'partie-invitee', stockage);
    definirProprietaireProgression('nouveau');
    assert.equal(lireProgression('letsplay_essai', stockage), 'partie-invitee');
    assert.equal(stockage.getItem(cleProgression('letsplay_essai', 'nouveau')), 'partie-invitee');
    definirProprietaireProgression('autre');
    assert.equal(lireProgression('letsplay_essai', stockage), null);
  } finally { definirProprietaireProgression(null); }
});
