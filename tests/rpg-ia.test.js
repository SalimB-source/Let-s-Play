import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RPG_PV_JOUEUR,
  rpgBlesserCreature,
  rpgChoisirAttaquants,
  rpgChoisirBloqueurs,
  rpgCibleAuto,
  rpgEstProtegee,
  rpgLancerAttaque,
  rpgSorcierAnnonceSuivante,
  rpgSorcierResoudreAnnonce,
} from '../src/games/rpgDuel.js';
import {
  choisirCarteIA,
  rpgProfilIA,
  rpgDelaiReflexionIA,
  resultatBlocage,
  valeurEntite,
  RPG_NIVEAUX_IA,
  RPG_STYLES_IA,
} from '../src/games/rpgAI.js';
import { cardById, cardColors } from '../src/games/rpgCards.js';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

/** Duel prêt à être joué sans dépendre du mélange : mains vides, tables vides. */
const duelNu = (opts = {}) => rpgNouveauDuel({
  joueurDeck: [],
  sorcierDeck: [],
  rng: () => 0.5,
  ...opts,
});

const donner = (duel, cote, carteId) => duel[cote].main.push(carteId);

// Fixture de combat neutre : le Seigneur fournit un corps 6/6 ; ses
// mots-clés sans rapport avec le scénario sont désactivés explicitement.
const jouerGros = (duel, cote) => {
  const resultat = rpgJouerCreature(duel, cote, 'seigneur-des-machoires');
  if (resultat.entite) Object.assign(resultat.entite, { tenaciteDisponible: false, tribut: 0 });
  return resultat;
};
const donnerMana = (duel, cote, n) => { duel[cote].mana = { braise: n, eau: n, sable: n, neige: n }; };

// ── Ciblage ─────────────────────────────────────────────────────────────────

test('l’IA vise le kill, pas la première créature venue', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  // La Vipère arrive en premier sur la table, le Chien ensuite.
  donner(duel, 'joueur', 'vipere-de-verre');
  donner(duel, 'joueur', 'chien-du-guet');
  const vipere = rpgJouerCreature(duel, 'joueur', 'vipere-de-verre').entite;
quotaLibre(duel, 'joueur');   const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  // Seul le Chien meurt sous les 3 dégâts du Trait (la Vipère est trop pleine).
  Object.assign(vipere, { pv: 6, def: 6, pvMax: 6 });

  const trait = cardById('trait-de-braise');
  assert.equal(rpgCibleAuto(duel, 'sorcier', trait), chien.id,
    'le Trait vise le Chien 2/2 (kill) plutôt que la Vipère arrivée en premier');
  assert.notEqual(rpgCibleAuto(duel, 'sorcier', trait), vipere.id);
});

test('l’IA préfère le visage létal à un kill sur le plateau', () => {
  const duel = duelNu();
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'chien-du-guet'); // killable par le Trait…
  rpgJouerCreature(duel, 'joueur', 'chien-du-guet');
  duel.joueur.pv = 3; // …mais 3 dégâts au visage concluent la partie

  const trait = cardById('trait-de-braise');
  assert.equal(rpgCibleAuto(duel, 'sorcier', trait), 'sorcier',
    '3 dégâts garantis sur 3 PV : le burn part au visage');
});

// ── Blocages ────────────────────────────────────────────────────────────────

test('l’IA bloque les échanges favorables et refuse les blocages suicidaires', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'seigneur-des-machoires');
  const grosAttaquant = jouerGros(duel, 'joueur').entite; // 5/5
  donner(duel, 'sorcier', 'dune-marchante');
  const petiteDune = rpgJouerCreature(duel, 'sorcier', 'dune-marchante').entite; // 2/5
  grosAttaquant.ready = true;

  // 5/5 contre 2/5 : la Dune mourrait sans tuer — pas de blocage.
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [grosAttaquant.id]), {},
    'un bloqueur qui meurt sans tuer reste en réserve');

  // Inversé : la Dune 2/5 contre un Chien 2/2 — kill sans perdre la Dune.
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  chien.ready = true;
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [chien.id]), {
    [chien.id]: [petiteDune.id],
  }, 'tuer un attaquant en survivant : le blocage est joué');
});

test('l’IA interpose un chump block quand la partie se joue', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'seigneur-des-machoires');
  const grosAttaquant = jouerGros(duel, 'joueur').entite; // 5/5
  donner(duel, 'sorcier', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite; // 2/2
  grosAttaquant.ready = true;
  duel.sorcier.pv = 4; // les 5 dégâts directs tuent le sorcier

  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [grosAttaquant.id]), {
    [grosAttaquant.id]: [chien.id],
  }, 'sur 4 PV, le Chien s’interpose même sans espoir de tuer');
});

// ── Attaques ────────────────────────────────────────────────────────────────

test('le sorcier attaque quand les dégâts sont gratuits, pas quand ils se donnent', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'fennec-des-decombres');
  const fennec = rpgJouerCreature(duel, 'sorcier', 'fennec-des-decombres').entite; // 3/1
  fennec.ready = true;

  // Plateau adverse vide : tout le monde part.
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), [fennec.id]);

  // Un mur 2/5 en face : le Fennec y mourrait pour rien — il reste.
  donner(duel, 'joueur', 'dune-marchante');
  const mur = rpgJouerCreature(duel, 'joueur', 'dune-marchante').entite;
  mur.ready = true;
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), [],
    '3/1 dans une 2/5 : pas d’assaut suicidaire');
});

test('le sorcier envoie tout quand le visage adverse ne survit pas', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'fennec-des-decombres');
  donner(duel, 'sorcier', 'fennec-des-decombres');
  const premier = rpgJouerCreature(duel, 'sorcier', 'fennec-des-decombres').entite;
  const second = rpgJouerCreature(duel, 'sorcier', 'fennec-des-decombres').entite;
  donner(duel, 'joueur', 'dune-marchante');
  const mur = rpgJouerCreature(duel, 'joueur', 'dune-marchante').entite; // tue les 3/1
  premier.ready = true;
  second.ready = true;
  mur.ready = true;

  // Sans enjeu : les deux Fennecs se gardent.
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), []);

  // Sur 3 PV, un seul Fennec passera de toute façon — 3 ≥ 3 : on conclut.
  duel.joueur.pv = 3;
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), [premier.id, second.id],
    'la ligne létale force l’assaut général');
});

// ── Tour complet ────────────────────────────────────────────────────────────

// ── Profils (crochets du mode Histoire) ─────────────────────────────────────

test('les profils IA se normalisent et couvrent niveaux et styles', () => {
  assert.deepEqual(RPG_NIVEAUX_IA, ['recit', 'normale', 'veilleur', 'sablier', 'oubliee']);
  assert.deepEqual(RPG_STYLES_IA, ['agressif', 'equilibre', 'prudent', 'controle']);
  const defaut = rpgProfilIA(null);
  assert.equal(defaut.niveau, 'normale');
  assert.equal(defaut.style, 'equilibre');
  assert.equal(defaut.tauxErreur, 0);
  const casse = rpgProfilIA({ niveau: 'impossible', style: 'chaotique' });
  assert.equal(casse.niveau, 'normale', 'un niveau inconnu retombe sur Normale');
  assert.equal(casse.style, 'equilibre');
  assert.ok(rpgProfilIA({ niveau: 'recit' }).tauxErreur > 0);
  assert.equal(rpgProfilIA({ niveau: 'veilleur' }).prescience, true);
  assert.equal(rpgProfilIA({ niveau: 'normale' }).profondeur, 2);
  assert.equal(rpgProfilIA({ niveau: 'veilleur' }).profondeur, 3);
  assert.ok(rpgProfilIA({ niveau: 'veilleur' }).largeur > rpgProfilIA({ niveau: 'normale' }).largeur);
  // Le Sablier (Tour du Sablier renversé) est le niveau terminal : il voit
  // un coup plus loin que le Veilleur, explore plus de réponses à chaque
  // pas, garde la prescience et ne se trompe jamais.
  const sablier = rpgProfilIA({ niveau: 'sablier' });
  assert.equal(sablier.profondeur, 4);
  assert.ok(sablier.largeur > rpgProfilIA({ niveau: 'veilleur' }).largeur);
  assert.equal(sablier.prescience, true);
  assert.equal(sablier.tauxErreur, 0);
  // L'Oublié (Tour Oubliée) est la seule marche au-dessus du Sablier : un coup
  // de plus, une réponse de plus, et les mêmes garanties.
  const oubliee = rpgProfilIA({ niveau: 'oubliee' });
  assert.equal(oubliee.profondeur, 5);
  assert.ok(oubliee.largeur > sablier.largeur);
  assert.equal(oubliee.prescience, true);
  assert.equal(oubliee.tauxErreur, 0);
});

test('le Veilleur réfléchit plus longtemps quand le plateau et sa main sont chargés', () => {
  const duel = duelNu({ sorcierIA: { niveau: 'veilleur' } });
  const delaiSimple = rpgDelaiReflexionIA(duel);
  duel.sorcier.main.push('fennec-des-decombres', 'trait-de-braise');
  duel.sorcier.creatures.push({ id: 'a', carteId: 'chien-du-guet', atk: 2, pv: 2, def: 2 });
  duel.joueur.creatures.push({ id: 'b', carteId: 'dune-marchante', atk: 2, pv: 5, def: 5 });
  assert.ok(rpgDelaiReflexionIA(duel) > delaiSimple);
  const duelNormal = duelNu({ sorcierIA: { niveau: 'normale' } });
  assert.ok(delaiSimple > rpgDelaiReflexionIA(duelNormal));
  // Le Sablier prend encore plus de recul que le Veilleur, à plateau égal.
  const duelSablier = duelNu({ sorcierIA: { niveau: 'sablier' } });
  assert.ok(rpgDelaiReflexionIA(duelSablier) > delaiSimple);
});

test('la recherche tactique simule ses coups sans modifier le duel réel', () => {
  const duel = duelNu({ sorcierIA: { niveau: 'veilleur', style: 'equilibre' } });
  duel.tour = 'sorcier';
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'fennec-des-decombres');
  donner(duel, 'sorcier', 'trait-de-braise');
  donner(duel, 'sorcier', 'dune-marchante');
  donner(duel, 'joueur', 'chien-du-guet');
  donnerMana(duel, 'joueur', 20);
  rpgJouerCreature(duel, 'joueur', 'chien-du-guet');
  const avantRecherche = structuredClone(duel);

  const coup = choisirCarteIA(duel, 'sorcier');
  assert.ok(coup, 'le Veilleur trouve un coup jouable');
  assert.deepEqual(duel, avantRecherche, 'les simulations n’altèrent ni la main ni le plateau réels');
});

test('le niveau Récit se trompe, la Normale joue le bon blocage', () => {
  const poserEchangeDeChiens = (duel) => {
    donnerMana(duel, 'joueur', 10);
    donnerMana(duel, 'sorcier', 10);
    donner(duel, 'joueur', 'chien-du-guet');
    donner(duel, 'sorcier', 'chien-du-guet');
    const attaquant = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
    rpgJouerCreature(duel, 'sorcier', 'chien-du-guet');
    attaquant.ready = true;
    return attaquant;
  };

  const duelNormale = duelNu();
  const attaquant = poserEchangeDeChiens(duelNormale);
  assert.deepEqual(rpgChoisirBloqueurs(duelNormale, 'joueur', [attaquant.id]),
    { [attaquant.id]: [duelNormale.sorcier.creatures[0].id] },
    'échange mutuel 2/2 : la Normale bloque');

  const duelRecit = duelNu({ sorcierIA: { niveau: 'recit' } });
  const attaquantRecit = poserEchangeDeChiens(duelRecit);
  // rng () => 0 déclenche systématiquement l’erreur volontaire du Récit.
  assert.deepEqual(
    rpgChoisirBloqueurs(duelRecit, 'joueur', [attaquantRecit.id], {}, { rng: () => 0 }),
    {},
    'le Récit rate volontairement ses blocages',
  );
});

test('le résultat de blocage suit l’échange simultané du moteur', () => {
  // Sahir 2/3 n'a plus de dégâts préalables : le Fennec 3/1 l'emporte avec lui.
  const sahir = { id: 'a', carteId: 'sahir-des-braises', atk: 2, def: 3, pv: 3, pvMax: 3, bouclier: 0, esquive: 0 };
  const fennec = { id: 'b', carteId: 'fennec-des-decombres', atk: 3, def: 1, pv: 1, pvMax: 1, bouclier: 0, esquive: 1 };
  assert.deepEqual(resultatBlocage(sahir, fennec),
    { attaquantMeurt: true, bloqueurMeurt: true, attaquantFurie: 0, bloqueurFurie: 0 },
    'les deux se tuent, sans Esquive innée pour sauver le Sahir');
});

// ── Les capacités du Nord dans la tête du sorcier ───────────────────────────

test('l’IA connaît la Résonance : une source vaut plus que ses seules statistiques', () => {
  // Deux 3/3 de démonstration : le Djinn, puis le Tengu, source de Résonance
  // samouraï. Les fiches donnent l’identité et les capacités ; les chiffres
  // sont égalisés pour isoler le prix de l’aura.
  const duel = duelNu();
  const djinn = { id: 'djinn', carteId: 'djinn-du-souk', name: 'Djinn du souk', atk: 3, def: 3, pv: 3, pvMax: 3, bouclier: 0, esquive: 0, ready: true, attaquee: false };
  const tengu = { id: 'tengu', carteId: 'tengu-du-mont-ardent', name: 'Tengu du mont ardent', atk: 3, def: 3, pv: 3, pvMax: 3, bouclier: 0, esquive: 0, ready: true, attaquee: false };
  duel.joueur.creatures.push(djinn, tengu);
  assert.ok(valeurEntite(tengu) > valeurEntite(djinn) - 0.001,
    'l’aura du Tengu compte dans sa valeur');
  assert.equal(rpgCibleAuto(duel, 'sorcier', cardById('trait-de-braise')), 'tengu',
    'le Trait de braise tue la source de Résonance plutôt que le 3/3 nu');
});

// ── Arrivées qui désignent leur cible ───────────────────────────────────────

test('le sorcier joue la Vipère : le venin mord, et l’annonce ne repart pas en boucle', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  duel.tour = 'sorcier';
  donner(duel, 'sorcier', 'vipere-de-verre');

  const annonce = rpgSorcierAnnonceSuivante(duel, () => 0.5);
  assert.equal(annonce?.carteId, 'vipere-de-verre', 'la Vipère est annoncée');
  assert.equal(annonce?.cibleId, chien.id, 'la morsure choisit sa victime');
  const res = rpgSorcierResoudreAnnonce(duel);
  assert.equal(res.ok, true, 'la carte annoncée se résout — elle ne repart pas en boucle');
  assert.equal(duel.sorcier.main.includes('vipere-de-verre'), false, 'la Vipère a quitté la main');
  assert.equal(chien.atk, 0, 'le venin retire 2 attaques');
  assert.ok(chien.empecheAttaqueToursRestants > 0, 'la victime ne peut pas attaquer');
  // L’annonce suivante porte sur autre chose : le sorcier ne réannonce pas
  // la même carte (la partie était bloquée en boucle avant).
  const suivante = rpgSorcierAnnonceSuivante(duel, () => 0.5);
  assert.notEqual(suivante?.carteId, 'vipere-de-verre', 'la Vipère n’est pas réannoncée');
});

test('la Vipère sans victime sur la table reste en main : la partie continue', () => {
  const duel = duelNu();
  duel.tour = 'sorcier';
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'vipere-de-verre');
  const annonce = rpgSorcierAnnonceSuivante(duel, () => 0.5);
  assert.equal(annonce, null, 'rien n’est annoncé : la morsure n’aurait personne à mordre');
  assert.equal(duel.sorcier.main.includes('vipere-de-verre'), true, 'la Vipère reste en main');
  assert.equal(duel.annonce, null, 'aucune fenêtre de réponse ne reste ouverte');
});

test('Bakunawa et Faiseur de passage : la lune et le passage se choisissent aussi', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  duel.tour = 'sorcier';
  donner(duel, 'sorcier', 'bakunawa');

  const annonce = rpgSorcierAnnonceSuivante(duel, () => 0.5);
  assert.equal(annonce?.carteId, 'bakunawa');
  assert.equal(annonce?.cibleId, chien.id, 'la lune choisit sa victime');
  assert.equal(rpgSorcierResoudreAnnonce(duel).ok, true, 'la Bakunawa se résout');
  assert.equal(duel.joueur.creatures.includes(chien), false, 'la créature choisie a perdu son combat contre Bakunawa');

  // Le Faiseur de passage : l’Infiltration va à un allié du sorcier.
  const duel2 = duelNu();
  donnerMana(duel2, 'joueur', 20);
  donnerMana(duel2, 'sorcier', 20);
  donner(duel2, 'sorcier', 'chien-du-guet');
  const allie = rpgJouerCreature(duel2, 'sorcier', 'chien-du-guet').entite;
  duel2.tour = 'sorcier';
  donner(duel2, 'sorcier', 'faiseur-de-passage');
  const annonce2 = rpgSorcierAnnonceSuivante(duel2, () => 0.5);
  assert.equal(annonce2?.carteId, 'faiseur-de-passage');
  assert.equal(annonce2?.cibleId, allie.id, 'le passage choisit son allié');
  assert.equal(rpgSorcierResoudreAnnonce(duel2).ok, true, 'le Faiseur se résout');
  assert.equal(allie.infiltration, true, 'l’allié passe sans être bloqué');
});

// ── Protection : l’IA respecte l’écran de couleur ───────────────────────────

/**
 * Tiziri est protégée contre la Braise de façon permanente : les coups d’une
 * carte Braise — attaque, capacité, magie — ne la touchent pas. L’Ifrit, 5/4
 * Braise, est le mur de référence de ce lot de tests.
 */
const ifritBraise = () => ({
  id: 'ifrit', carteId: 'ifrit-des-ergs', name: 'Ifrit des ergs',
  atk: 5, def: 4, pv: 4, pvMax: 4, bouclier: 0, esquive: 0, ready: true, attaquee: false,
});

test('un bouclier coloré ne change pas le résultat simulé d’un combat', () => {
  const tiziri = {
    id: 'tiziri', carteId: 'tiziri-du-djurdjura', name: 'Tiziri',
    atk: 2, def: 1, pv: 1, pvMax: 1, bouclier: 0, esquive: 0,
    protection: { contre: 'braise', toursRestants: Infinity },
  };
  // Une attaque Braise tue cette 2/1, avec ou sans bouclier Braise.
  assert.deepEqual(resultatBlocage(ifritBraise(), tiziri),
    { attaquantMeurt: false, bloqueurMeurt: true, attaquantFurie: 0, bloqueurFurie: 0 },
    'le bouclier Braise ne bloque pas une attaque Braise');
  assert.deepEqual(resultatBlocage(ifritBraise(), { ...tiziri, protection: null }),
    { attaquantMeurt: false, bloqueurMeurt: true, attaquantFurie: 0, bloqueurFurie: 0 },
    'sans la protection, les 5 dégâts l’emportent');
  // Une protection d’une autre couleur ne protège de rien ici.
  assert.deepEqual(
    resultatBlocage(ifritBraise(), { ...tiziri, protection: { contre: 'tenebres', toursRestants: 2 } }),
    { attaquantMeurt: false, bloqueurMeurt: true, attaquantFurie: 0, bloqueurFurie: 0 },
    'protégée contre les Ténèbres, Tiziri reste vulnérable à la Braise',
  );
});

test('le bouclier coloré ne rend pas un bloqueur immunisé contre les attaques', () => {
  const duel = duelNu();
  duel.tour = 'sorcier';
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'ifrit-des-ergs');
  const ifrit = rpgJouerCreature(duel, 'sorcier', 'ifrit-des-ergs').entite;
  donner(duel, 'joueur', 'tiziri-du-djurdjura');
  const tiziri = rpgJouerCreature(duel, 'joueur', 'tiziri-du-djurdjura').entite;
  tiziri.protection = { contre: 'braise', toursRestants: Infinity };
  ifrit.ready = true;
  ifrit.attaquee = false;
  ifrit.overkill = false; // évite que le débordement rende l’attaque rentable malgré la protection
  assert.equal(rpgEstProtegee(tiziri, cardColors(cardById('ifrit-des-ergs'))), false,
    'le bouclier Braise ne bloque pas les attaques');

  // Le bouclier ne change pas les dégâts de combat : l’IA peut attaquer.
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), [ifrit.id],
    'l’IA peut attaquer le bloqueur normalement');

  // La même attaque redevient bonne quand le bloqueur n’est pas protégé :
  // le Chien 2/2 meurt sans emporter l’Ifrit.
  duel.joueur.creatures = duel.joueur.creatures.filter((entite) => entite.id !== tiziri.id);
  donner(duel, 'joueur', 'chien-du-guet');
  rpgJouerCreature(duel, 'joueur', 'chien-du-guet');
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), [ifrit.id],
    'face à un bloqueur vulnérable, l’Ifrit attaque');
});

test('l’IA ne sacrifie pas un bloqueur couvert seulement par un bouclier coloré', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'ifrit-des-ergs');
  const ifrit = rpgJouerCreature(duel, 'joueur', 'ifrit-des-ergs').entite;
  ifrit.ready = true;
  ifrit.attaquee = false;
  donner(duel, 'sorcier', 'tiziri-du-djurdjura');
  const tiziri = rpgJouerCreature(duel, 'sorcier', 'tiziri-du-djurdjura').entite;
  tiziri.protection = { contre: 'braise', toursRestants: Infinity };

  // Le combat serait mortel pour la bloqueuse malgré son bouclier.
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [ifrit.id]),
    {}, 'le bouclier ne protège pas Tiziri du combat');

  // Le moteur confirme que la bloqueuse meurt et riposte avant de tomber.
  const res = rpgLancerAttaque(duel, 'joueur', [ifrit.id], { [ifrit.id]: [tiziri.id] });
  assert.equal(res.ok, true);
  assert.equal(duel.sorcier.creatures.includes(tiziri), false, 'le combat détruit la bloqueuse');
  assert.equal(ifrit.pv, 1, 'la riposte 2/1 laisse l’Ifrit furtif à 1 PV sur ses 3 PV');
});

test('une table protégée contre sa couleur n’empêche pas une créature d’arriver', () => {
  // Le bouclier Sable ne bloque pas la capacité d'arrivée du Cavalier.
  const duel = duelNu();
  duel.tour = 'sorcier';
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'dune-marchante');
  const dune = rpgJouerCreature(duel, 'joueur', 'dune-marchante').entite;
  dune.protection = { contre: 'sable', toursRestants: Infinity };
  donner(duel, 'sorcier', 'cavalier-amazigh-du-desert');

  assert.equal(rpgEstProtegee(dune, cardColors(cardById('cavalier-amazigh-du-desert'))), false);
  const choix = choisirCarteIA(duel, 'sorcier');
  assert.equal(choix?.carteId, 'cavalier-amazigh-du-desert',
    'le Cavalier entre en jeu et peut cibler');
  assert.equal(choix.cibleId, dune.id, 'la capacité de créature peut viser le porteur');
});

// ── Les autres mécaniques du moteur dans la tête du sorcier ─────────────────

test('le venin anti-blocage retire le bloqueur de la liste de l’IA', () => {
  // La Vipère de verre et la lune de Bakunawa laissent la créature en vie mais
  // lui interdisent de bloquer (`empecheBlocageToursRestants`). La proposer
  // quand même fait refuser l’attaque entière par le moteur (`raison:
  // 'bloqueur'`) : le joueur perdait son tour de frappe.
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'joueur', 'chien-du-guet').entite;
  chien.ready = true;
  donner(duel, 'sorcier', 'seigneur-des-machoires');
  const seigneur = jouerGros(duel, 'sorcier').entite;
  seigneur.ready = false;
  seigneur.empecheBlocageToursRestants = 2; // mordu, la défense s'éteint

  // Un 6/6 tuerait le Chien sans mourir : sans l’interdit, l’IA le poserait.
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [chien.id]), {},
    'un bloqueur empoisonné n’est jamais proposé');
  const res = rpgLancerAttaque(duel, 'joueur', [chien.id],
    rpgChoisirBloqueurs(duel, 'joueur', [chien.id]));
  assert.equal(res.ok, true, 'l’attaque reste légale — le tour de frappe n’est pas perdu');
  assert.equal(duel.sorcier.pv, RPG_PV_JOUEUR - 2, 'les 2 dégâts passent');

  // Le venin expire : la même créature bloque de nouveau.
  seigneur.empecheBlocageToursRestants = 0;
  duel.tour = 'joueur';
  chien.ready = true;
  chien.attaquee = false;
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [chien.id]),
    { [chien.id]: [seigneur.id] }, 'sans venin, le 6/6 bloque à nouveau');
});

test('le Grand Voile blanc : l’IA n’attaque pas pour rien', () => {
  const duel = duelNu();
  duel.tour = 'sorcier';
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'sorcier', 'ifrit-des-ergs');
  const ifrit = rpgJouerCreature(duel, 'sorcier', 'ifrit-des-ergs').entite;
  ifrit.ready = true;
  duel.brouillardCombat = true; // « aucune créature n’inflige de dégâts de combat ce tour »

  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), [],
    'aucun dégât de combat ne passerait : l’Ifrit reste prêt');
  duel.brouillardCombat = false;
  assert.deepEqual(rpgChoisirAttaquants(duel, 'sorcier'), [ifrit.id],
    'le voile levé, la frappe repart');
});

test('Tenacité : l’IA sait que la créature meurt et revient au tour suivant', () => {
  const tenace = {
    id: 'tenace', carteId: 'seigneur-des-machoires', name: 'Seigneur des mâchoires',
    atk: 6, def: 6, pv: 4, pvMax: 6, bouclier: 0, esquive: 0, tenaciteDisponible: true,
  };
  // L’Ifrit 5/4 frappe 5 sur 4 PV : la Tenacité ne refuse plus la destruction.
  // Le Seigneur meurt, et l’Ifrit meurt de la riposte — un échange létal net.
  assert.deepEqual(resultatBlocage(ifritBraise(), tenace),
    { attaquantMeurt: true, bloqueurMeurt: true, attaquantFurie: 0, bloqueurFurie: 0 },
    'Tenacité ne trompe plus l’IA : les deux combattants meurent');
  // Une créature tenace vaut quand même un peu plus qu'une créature nue : sa
  // carte revient au tour suivant avec 1 point de défense.
  assert.ok(valeurEntite(tenace) > valeurEntite({ ...tenace, tenaciteDisponible: false }),
    'la renaissance promise garde une valeur tactique');

  // Sur la table : le Seigneur meurt en bloquant, sa carte promet son retour.
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'ifrit-des-ergs');
  const ifrit = rpgJouerCreature(duel, 'joueur', 'ifrit-des-ergs').entite;
  ifrit.ready = true;
  donner(duel, 'sorcier', 'seigneur-des-machoires');
  const seigneur = rpgJouerCreature(duel, 'sorcier', 'seigneur-des-machoires').entite;
  Object.assign(seigneur, { pv: 4, def: 4 });
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [ifrit.id]), {},
    'l’IA ne sacrifie plus son 6/6 pour un simple échange : la Tenacité ne le sauve plus');
  // La mort, elle, est bien réelle — et la carte promet son retour au prochain
  // tour de son camp (le sorcier, tué pendant le tour du joueur).
  assert.equal(rpgBlesserCreature(duel, 'sorcier', seigneur.id, 10, 'braise').ok, true);
  assert.equal(duel.sorcier.creatures.includes(seigneur), false, 'le Seigneur meurt');
  assert.ok(duel.sorcier.cimetiere.includes('seigneur-des-machoires'));
  assert.deepEqual(duel.sorcier.retoursProgrammes, [{
    carteId: 'seigneur-des-machoires', toursRestants: 1, tenacite: true,
  }], 'sa renaissance est promise au prochain tour du sorcier');
});

test('le Bouclier de lumière avale la première attaque, l’IA le sait', () => {
  const dame = {
    id: 'dame', carteId: 'dame-aux-ailes-d-or', name: 'La Dame aux ailes d’or',
    atk: 3, def: 5, pv: 5, pvMax: 5, bouclier: 0, esquive: 0, bouclierLumiere: true,
  };
  // 5 dégâts sur 5 PV tueraient la Dame — le bouclier les absorbe.
  assert.deepEqual(resultatBlocage(ifritBraise(), dame),
    { attaquantMeurt: false, bloqueurMeurt: false, attaquantFurie: 0, bloqueurFurie: 0 },
    'le bouclier de lumière éteint la frappe de l’Ifrit');
  assert.equal(resultatBlocage(ifritBraise(), { ...dame, bouclierLumiere: false }).bloqueurMeurt, true,
    'bouclier éteint, la même frappe l’emporte');
});

test('Overkill : le Serpent du monde compte l’excédent qui perce le bloqueur', () => {
  // Le Serpent 5/6 contre un bloqueur 2/2 qui le retient : 3 dégâts filent
  // jusqu’au sorcier. Moteur et IA doivent être d’accord.
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'serpent-du-monde');
  const serpent = rpgJouerCreature(duel, 'joueur', 'serpent-du-monde').entite;
  serpent.ready = true;
  donner(duel, 'sorcier', 'chien-du-guet');
  const chien = rpgJouerCreature(duel, 'sorcier', 'chien-du-guet').entite;
  chien.ready = false;
  assert.equal(serpent.overkill, true, 'le Serpent du monde a bien Overkill');

  // Le blocage est forcé (une Tour doit bloquer) : le Chien 2/2 est interposé.
  const res = rpgLancerAttaque(duel, 'joueur', [serpent.id], { [serpent.id]: [chien.id] });
  assert.equal(res.ok, true);
  assert.equal(res.resume.frappeSorcier, 3, 'l’excédent perce : 3 dégâts au sorcier');
  assert.equal(duel.sorcier.pv, RPG_PV_JOUEUR - 3);
});

test('l’Appât de la meute : l’IA anticipe le blocage obligatoire', () => {
  const duel = duelNu();
  donnerMana(duel, 'joueur', 20);
  donnerMana(duel, 'sorcier', 20);
  donner(duel, 'joueur', 'ifrit-des-ergs');
  const ifrit = rpgJouerCreature(duel, 'joueur', 'ifrit-des-ergs').entite;
  ifrit.ready = true;
  donner(duel, 'sorcier', 'dune-marchante');
  const dune = rpgJouerCreature(duel, 'sorcier', 'dune-marchante').entite;
  dune.ready = false;
  // Marquée par l’Appât : elle DOIT bloquer la prochaine attaque du lanceur,
  // même si l’échange est mauvais pour elle.
  dune.blocageForce = { par: 'joueur' };
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', [ifrit.id]),
    { [ifrit.id]: [dune.id] }, 'le blocage forcé est compté dans la simulation');
});

test('attaque ciblée : l’IA évite une Contre-attaque fatale quand une autre cible existe', async () => {
  const { choisirCiblesRapidesIA, choisirAttaquantsIA } = await import('../src/games/rpgAI.js');
  const duel = duelNu();
  const attaquant = { id: 'a', carteId: 'chien-du-guet', name: 'Attaquant', atk: 3, pv: 2, pvMax: 2, coupRapide: true, ready: true, attaquee: false };
  const riposte = { id: 'r', carteId: 'chien-du-guet', name: 'Riposte', atk: 3, pv: 2, pvMax: 2, contreAttaque: true };
  const proie = { id: 'p', carteId: 'chien-du-guet', name: 'Proie', atk: 1, pv: 2, pvMax: 2 };
  duel.sorcier.creatures = [attaquant];
  duel.joueur.creatures = [riposte, proie];
  assert.equal(choisirCiblesRapidesIA(duel, 'sorcier', ['a']).a, 'p');
  duel.joueur.creatures = [riposte];
  duel.sorcier.pv = 20;
  assert.deepEqual(choisirAttaquantsIA(duel, 'sorcier'), [], 'une frappe suicidaire sans nécessité reste en réserve');
});

test('en danger létal l’IA utilise plusieurs bloqueurs même précieux', () => {
  const duel = duelNu();
  duel.sorcier.pv = 10;
  const attaquants = ['a', 'b', 'c'].map((id) => ({ id, carteId: 'chien-du-guet', name: id, atk: 5, pv: 8, pvMax: 8, ready: true }));
  const bloqueurs = ['x', 'y'].map((id) => ({ id, carteId: 'seigneur-des-machoires', name: id, atk: 1, pv: 2, pvMax: 2, ready: true }));
  duel.joueur.creatures = attaquants;
  duel.sorcier.creatures = bloqueurs;
  const blocages = rpgChoisirBloqueurs(duel, 'joueur', attaquants.map((e) => e.id));
  assert.equal(Object.keys(blocages).length, 2, 'deux sacrifices sont nécessaires pour survivre');
});

test('l’IA tient compte des dégâts Overkill qui traversent un premier blocage', () => {
  const duel = duelNu();
  duel.sorcier.pv = 5;
  const a = { id: 'a', carteId: 'chien-du-guet', name: 'Overkill', atk: 7, pv: 2, pvMax: 2, overkill: true, ready: true };
  const b = { id: 'b', carteId: 'chien-du-guet', name: 'Autre', atk: 3, pv: 8, pvMax: 8, ready: true };
  const x = { id: 'x', carteId: 'chien-du-guet', name: 'Garde', atk: 2, pv: 2, pvMax: 2, ready: true };
  const y = { id: 'y', carteId: 'chien-du-guet', name: 'Sacrifice', atk: 1, pv: 1, pvMax: 1, ready: true };
  duel.joueur.creatures = [a, b]; duel.sorcier.creatures = [x, y];
  const blocages = rpgChoisirBloqueurs(duel, 'joueur', ['a', 'b']);
  assert.ok(blocages.a?.length && blocages.b?.length, 'le second attaquant ne doit pas passer à cause des dégâts résiduels');
});

test('face à Overkill l’IA privilégie le bloqueur qui absorbe assez pour survivre', () => {
  const duel = duelNu();
  duel.sorcier.pv = 5;
  duel.joueur.creatures = [{ id: 'a', carteId: 'chien-du-guet', name: 'Overkill', atk: 7, pv: 9, pvMax: 9, overkill: true, ready: true }];
  duel.sorcier.creatures = [
    { id: 'x', carteId: 'chien-du-guet', name: 'Jeton', atk: 1, pv: 1, pvMax: 1, jeton: true, ready: true },
    { id: 'y', carteId: 'chien-du-guet', name: 'Garde', atk: 1, pv: 4, pvMax: 4, ready: true },
  ];
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', ['a']), { a: ['y'] });
});

test('l’IA réunit plusieurs bloqueurs contre un Overkill encore létal', () => {
  const duel = duelNu(); duel.sorcier.pv = 3;
  duel.joueur.creatures = [{ id: 'a', carteId: 'chien-du-guet', name: 'Overkill', atk: 7, pv: 12, pvMax: 12, overkill: true, ready: true }];
  duel.sorcier.creatures = ['x', 'y'].map((id) => ({ id, carteId: 'chien-du-guet', name: id, atk: 1, pv: 3, pvMax: 3, ready: true }));
  const blocages = rpgChoisirBloqueurs(duel, 'joueur', ['a']);
  assert.deepEqual(new Set(blocages.a), new Set(['x', 'y']));
});

test('l’IA réserve son bloqueur volant à l’attaque que les autres ne peuvent pas bloquer', () => {
  const duel = duelNu(); duel.sorcier.pv = 20;
  const sol = { id: 'sol', carteId: 'chien-du-guet', name: 'Sol', atk: 5, pv: 2, pvMax: 2, ready: true };
  const air = { id: 'air', carteId: 'chien-du-guet', name: 'Air', atk: 3, pv: 2, pvMax: 2, envol: true, ready: true };
  const volant = { id: 'volant', carteId: 'chien-du-guet', name: 'Volant', atk: 3, pv: 6, pvMax: 6, envol: true, ready: true };
  const terrestre = { id: 'terrestre', carteId: 'chien-du-guet', name: 'Terrestre', atk: 2, pv: 6, pvMax: 6, ready: true };
  duel.joueur.creatures = [sol, air]; duel.sorcier.creatures = [volant, terrestre];
  assert.deepEqual(rpgChoisirBloqueurs(duel, 'joueur', ['sol', 'air']), { air: ['volant'], sol: ['terrestre'] });
});
