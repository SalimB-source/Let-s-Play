import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById, RPG_CREATURE_CARDS, RPG_HERO_CARDS, RPG_TOUR_CARDS, RPG_MAGIE_CARDS, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { rpgLancerMagie, rpgLancerAttaque,
  rpgBlesserCreature, rpgFinDeTour, rpgReglerHasard, rpgResoudreContresortBoualem,
  rpgResoudreArriveeCiblee, arriveeCiblePortee, rpgConsommerPresentations,
} from '../src/games/rpgDuel.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { cardArt, cardArtFurie } from '../src/games/rpgCardArt.js';
import { ligneDePose, RPG_LIGNE_FOND } from '../src/games/rpgLignes.js';
import { porteeDe, RPG_PORTEE_DISTANCE } from '../src/games/rpgPortees.js';
import { rpgJouerCreaturePrete as rpgJouerCreature } from './helpers/rpg-scene.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

function duel() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => 0.5 });
  for (const camp of ['joueur', 'sorcier']) d[camp].mana = { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 };
  return d;
}
function poser(d, camp, id) {
  d[camp].main.push(id);
  quotaLibre(d, camp); // scène préparée, pas une seconde invocation du tour
  const resultat = rpgJouerCreature(d, camp, id);
  assert.equal(resultat.ok, true, `${id} se joue`);
  return resultat.entite;
}

test('les créatures qui ont perdu l’Attaque ciblée restent à distance', () => {
  // L'équilibrage a retiré l'Attaque ciblée de douze fiches : aucune n'est
  // redevenue un corps à corps pour autant. Elles tirent à deux cases et se
  // rangent au fond, comme avant.
  const fichees = [
    'bouchra-guerriere-des-cretes', 'djinn-de-foudre', 'sorcier-du-ressac-noir', 'ifrit-al-ahmar',
    'pere-des-corbeaux', 'dame-des-neuf-mondes', 'tercio-de-cuivre', 'kagutsuchi-flamme-originelle',
    'ureus-du-seuil', 'maitre-des-hieroglyphes', 'faucon-du-zenith', 'dame-aux-ailes-d-or',
  ];
  for (const id of fichees) {
    const carte = cardById(id);
    assert.ok(carte, `${id} est au catalogue`);
    assert.equal(carte.coupRapide, undefined, `${id} ne vise plus`);
    assert.equal(carte.distance, true, `${id} reste « À distance »`);
    assert.equal(ligneDePose(carte), RPG_LIGNE_FOND, `${id} se range au fond`);
    assert.equal(porteeDe(carte), RPG_PORTEE_DISTANCE, `${id} frappe à deux cases`);
  }
});

test('fiches révisées et cartes ajoutées sont bien dans le catalogue', () => {
  const values = (id) => cardById(id);
  assert.equal(values('seigneur-des-machoires').overkill, true);
  assert.equal(values('le-brulot').cost, 3);
  assert.deepEqual([values('tercio-de-cuivre').atk, values('tercio-de-cuivre').def], [1, 4]);
  assert.deepEqual(values('tercio-de-cuivre').croissanceTour, { atk: 1, maximum: 3 });
  assert.equal(values('la-barbe-rousse').contreAttaque, true);
  assert.equal(values('cavalier-amazigh-du-desert').esquive, true);
  assert.equal(values('berserk-des-trois-hivers').overkill, undefined);
  assert.equal(values('berserk-du-crepuscule').overkill, true);
  assert.equal(values('feriel').cost, 3);
  assert.deepEqual([values('ifrit-al-ahmar').atk, values('ifrit-al-ahmar').def], [3, 7]);
  assert.equal(values('ifrit-al-ahmar').protection.contre, 'eau');
  assert.equal(values('dame-des-neuf-mondes').coupRapide, undefined, 'la Dame des neuf mondes ne vise plus');
  assert.equal(values('pere-des-corbeaux').arrivee.coutMax, 4);
  assert.equal(values('serpent-du-monde').arrivee.pioche, 3);
  assert.equal(values('hurlement-du-blizzard').effet.gelChance, 0.15);
  assert.equal(values('poigne-de-givre').cost, 2);
  assert.equal(values('verglas').effet.amount, 2);
  assert.equal(values('embuscade').effet.tours, 1);
  assert.deepEqual([values('salem').atk, values('salem').def], [3, 4]);
  assert.equal(values('salem').coupRapide, true);
  assert.deepEqual([values('tour-de-neige').atk, values('tour-de-neige').def], [0, 3]);
  assert.deepEqual([values('tour-des-flots').atk, values('tour-des-flots').def], [0, 4]);
  assert.ok(RPG_CREATURE_CARDS.some((c) => c.id === 'volva-soigneuse'));
  assert.ok(RPG_DUEL_CARDS.some((c) => c.id === 'braise-et-sable'));
  assert.deepEqual([values('volva-soigneuse').cost, values('volva-soigneuse').atk, values('volva-soigneuse').def, values('volva-soigneuse').furie], [3, 2, 3, 2]);
  assert.equal(values('braise-et-sable').kind, 'arme');
  assert.equal(values('braise-et-sable').bonus.atk, 1);
  assert.equal(values('braise-et-sable').donne.coupRapide, true);
  assert.equal(values('braise-et-sable').donne.coupCritique, 0.25);
  assert.equal(values('braise-et-sable').durabilite, 1);
});

test('Tercio gagne +1/+0 au début de ses tours, jusqu’à +3/+0', () => {
  const d = duel();
  const tercio = poser(d, 'joueur', 'tercio-de-cuivre');
  assert.equal(tercio.atk, 1);
  for (let tour = 1; tour <= 4; tour += 1) {
    rpgFinDeTour(d);
    rpgFinDeTour(d);
    assert.equal(tercio.atk, 1 + Math.min(tour, 3));
  }
});

test('Tiziri cherche une Magie Rapide ou une Sorcellerie à son arrivée', () => {
  const d = duel();
  d.joueur.deck = ['grand-voile-blanc', 'hurlement-du-blizzard'];
  const tiziri = poser(d, 'joueur', 'tiziri-du-djurdjura');
  assert.ok(tiziri);
  assert.deepEqual(d.joueur.main, ['grand-voile-blanc']);
  assert.deepEqual(d.joueur.deck, ['hurlement-du-blizzard']);
});

test('Anqa balaie les ennemis et soigne les alliés lorsqu’elle revient', () => {
  const d = duel();
  const anqa = poser(d, 'joueur', 'anqa-des-braises');
  const amie = poser(d, 'joueur', 'chien-du-guet');
  const ennemi = poser(d, 'sorcier', 'dune-marchante');
  rpgBlesserCreature(d, 'joueur', amie.id, 1);
  rpgBlesserCreature(d, 'joueur', anqa.id, 4);
  assert.equal(d.joueur.retoursProgrammes[0].toursRestants, 4);
  for (let i = 0; i < 4; i += 1) rpgFinDeTour(d);
  const renaissance = d.joueur.creatures.find((e) => e.carteId === 'anqa-des-braises');
  assert.ok(renaissance);
  assert.equal(ennemi.pv, 3, 'la créature adverse subit 1 dégât au retour');
  assert.equal(amie.pv, 2, 'la créature alliée blessée récupère 1 PV');
});

test('la Völva arrive en soignant 3 PV à une créature alliée ciblée', () => {
  const carte = cardById('volva-soigneuse');
  assert.deepEqual(carte.arrivee, {
    type: 'soin-creatures', amount: 3, cible: 'creature-amie', choisirCible: true, cibleSoi: true,
  });
  assert.match(carte.text, /Quand la Völva arrive : une créature alliée ciblée — ou elle-même — récupère 3 PV\./);
  assert.equal(arriveeCiblePortee(carte), 'allie', 'la table allume les alliés, pas les adversaires');

  // Le soin ne panse QUE la créature désignée : sa voisine blessée garde sa plaie.
  const d = duel();
  const blessee = poser(d, 'joueur', 'cavalier-amazigh-du-desert');
  const voisine = poser(d, 'joueur', 'momie-de-lin');
  rpgBlesserCreature(d, 'joueur', blessee.id, 2);
  rpgBlesserCreature(d, 'joueur', voisine.id, 2);
  const pvBlessee = blessee.pv;
  const pvVoisine = voisine.pv;
  d.joueur.main.push('volva-soigneuse');
  const pose = rpgJouerCreature(d, 'joueur', 'volva-soigneuse', null, { cibleDifferee: true });
  assert.equal(pose.ok, true, 'la Völva entre en jeu');
  assert.ok(d.arriveeEnAttente, 'sa cible d’arrivée attend d’être désignée');
  assert.equal(rpgResoudreArriveeCiblee(d, 'joueur', blessee.id).ok, true);
  assert.equal(blessee.pv, Math.min(blessee.pvMax, pvBlessee + 3), 'la cible récupère 3 PV');
  assert.equal(voisine.pv, pvVoisine, 'la voisine n’est pas soignée');
});

test('la Völva seule sur la table se soigne elle-même, sans perdre son arrivée', () => {
  const d = duel();
  d.joueur.main.push('volva-soigneuse');
  const pose = rpgJouerCreature(d, 'joueur', 'volva-soigneuse', null, { cibleDifferee: true });
  assert.equal(pose.ok, true);
  assert.equal(rpgResoudreArriveeCiblee(d, 'joueur', pose.entite.id).ok, true,
    'elle-même est une cible légale');
  assert.match(d.log.at(-1), /plus de blessure à refermer/, 'le clic n’est pas perdu en silence');
});

test('la Völva a sa peinture de Furie, livrée et révisée', () => {
  const carte = cardById('volva-soigneuse');
  assert.equal(cardArtFurie(carte), '/cards/volva-soigneuse-furie.jpg?v=neige-furie-volva-charge-v2');
  assert.equal(cardArt(carte), '/cards/volva-soigneuse.jpg?v=volva-soigneuse-souls-v1',
    'la face calme garde sa peinture');
  const furie = fileURLToPath(new URL('../public/cards/volva-soigneuse-furie.jpg', import.meta.url));
  const calme = fileURLToPath(new URL('../public/cards/volva-soigneuse.jpg', import.meta.url));
  assert.ok(existsSync(furie), 'volva-soigneuse-furie.jpg est livré avec le jeu');
  assert.notEqual(readFileSync(furie).equals(readFileSync(calme)), true,
    'la charge en Furie a sa propre peinture, différente de la Völva calme');
});

test('la Furie de la Völva ne soigne plus personne : elle garde son +2 ATQ', () => {
  const d = duel();
  const völva = poser(d, 'joueur', 'volva-soigneuse');
  const amie = poser(d, 'joueur', 'chien-du-guet');
  rpgBlesserCreature(d, 'joueur', amie.id, 1);
  const pvAmie = amie.pv;
  rpgBlesserCreature(d, 'joueur', völva.id, 1);
  assert.equal(völva.furieDeclenchee, true, 'sa Furie s’allume toujours');
  assert.equal(völva.atk, 4, 'la Furie 2 ajoute +2 ATQ');
  assert.equal(amie.pv, pvAmie, 'la montée en furie ne soigne plus la rangée');
  // Le champ `soinFurie` a disparu du catalogue : plus aucune carte ne s'en
  // sert, et le moteur ne le lit plus.
  for (const carte of RPG_CREATURE_CARDS) {
    assert.equal(carte.soinFurie, undefined, `${carte.id} ne déclare plus de soin de Furie`);
  }
});

test('Tour de Neige gèle à son arrivée, mais pas en bloquant', () => {
  const d = duel();
  const attaquant = poser(d, 'joueur', 'dame-des-neuf-mondes');
  d.sorcier.main.push('tour-de-neige');
  const resultat = rpgJouerCreature(d, 'sorcier', 'tour-de-neige', attaquant.id);
  assert.equal(resultat.ok, true);
  const tour = resultat.entite;
  assert.ok(attaquant.gelToursRestants > 0, 'le gel d’arrivée reste actif');
  assert.equal(cardById('tour-de-neige').combat, undefined, 'aucun effet de gel au blocage');
  attaquant.gelToursRestants = 0;
  attaquant.ready = true; tour.ready = true;
  attaquant.coupRapide = false; // exercer le blocage ordinaire, pas l'Attaque ciblée
  const avant = tour.pv;
  const combat = rpgLancerAttaque(d, 'joueur', [attaquant.id], { [attaquant.id]: [tour.id] });
  assert.equal(combat.ok, true);
  assert.equal(attaquant.gelToursRestants, 0, 'bloquer ne gèle pas la Dame');
  assert.equal(tour.pv, avant - attaquant.atk, 'la Dame inflige ses dégâts normalement');
});

test('la Dame ne gèle pas lorsqu’une Attaque ciblée contre la Tour de Neige rate', () => {
  const d = duel();
  const dame = poser(d, 'joueur', 'dame-des-neuf-mondes');
  d.sorcier.main.push('tour-de-neige');
  const tour = rpgJouerCreature(d, 'sorcier', 'tour-de-neige', dame.id).entite;
  dame.gelToursRestants = 0; dame.ready = true;
  const pvTour = tour.pv;
  rpgReglerHasard(d, () => 0);
  const res = rpgLancerAttaque(d, 'joueur', [dame.id], {}, null, null, { [dame.id]: tour.id });
  assert.equal(res.ok, true);
  assert.equal(res.resume.coupsRapides[0].rate, true);
  assert.equal(dame.gelToursRestants, 0);
  assert.equal(tour.pv, pvTour);
});

test('Tour des Flots renvoie son attaquant après les blessures', () => {
  const d = duel();
  const attaquant = poser(d, 'joueur', 'chien-du-guet');
  d.sorcier.main.push('tour-des-flots');
  d.tour = 'sorcier';
  const tour = rpgJouerCreature(d, 'sorcier', 'tour-des-flots').entite;
  d.tour = 'joueur';
  attaquant.ready = true; attaquant.malInvocation = false; tour.ready = true; tour.malInvocation = false;
  rpgReglerHasard(d, () => 0.99);
  const result = rpgLancerAttaque(d, 'joueur', [attaquant.id], { [attaquant.id]: [tour.id] });
  assert.equal(result.ok, true);
  assert.equal(tour.pv, tour.pvMax - 2);
  assert.ok(d.joueur.main.includes('chien-du-guet'));
  assert.equal(d.joueur.creatures.includes(attaquant), false);
});

test('Boualem contre l’effet ciblé, puis c’est son contrôleur qui désigne la nouvelle cible', () => {
  const d = duel();
  const boualem = poser(d, 'joueur', 'boualem');
  const autreCible = poser(d, 'joueur', 'chien-du-guet');
  d.sorcier.main.push('poigne-de-givre');
  d.tour = 'sorcier';
  const resultat = rpgLancerMagie(d, 'sorcier', 'poigne-de-givre', boualem.id);
  assert.equal(resultat.ok, true);
  assert.equal(boualem.boualemContresortDisponible, false);
  assert.equal(boualem.pv, boualem.pvMax, 'l’effet ne reste pas sur Boualem');
  // Le lanceur ne choisit rien : le sort attend la victime désignée par le
  // camp qui joue Boualem.
  assert.equal(autreCible.pv, autreCible.pvMax, 'rien n’est encore frappé');
  assert.equal(d.boualemEnAttente?.cote, 'joueur');
  // Un clic hors des cibles légales est refusé.
  assert.equal(rpgResoudreContresortBoualem(d, 'joueur', boualem.id).raison, 'cible');
  const choix = rpgResoudreContresortBoualem(d, 'joueur', autreCible.id);
  assert.equal(choix.ok, true);
  assert.equal(d.boualemEnAttente, null);
  assert.equal(autreCible.pv, autreCible.pvMax - 2, 'le sort relancé frappe la cible choisie par le joueur de Boualem');
});

test('Feux de kitsune fait 4 dégâts à une cible ou 2 dégâts à chacune de deux', () => {
  for (const separate of [false, true]) {
    const d = duel();
    const a = poser(d, 'sorcier', 'chien-du-guet');
    const b = poser(d, 'sorcier', 'dune-marchante');
    d.joueur.main.push('feux-de-kitsune');
    const ok = rpgLancerMagie(d, 'joueur', 'feux-de-kitsune', a.id, separate ? b.id : null);
    assert.equal(ok.ok, true);
    if (separate) {
      assert.equal(d.sorcier.creatures.includes(a), false, '2 dégâts détruisent le 2/2');
      assert.equal(b.pv, 2, 'la seconde cible reçoit 2 dégâts');
    } else {
      assert.equal(d.sorcier.creatures.includes(a), false, '4 dégâts détruisent la cible unique');
      assert.equal(b.pv, 4, 'la seconde créature reste intacte');
    }
  }
});

test('Chercheuse Sable et Braise : récupère une arme au hasard à son arrivée, pour les deux camps', () => {
  const c = cardById('chercheuse-des-armes-ensevelies');
  assert.deepEqual([c.cost, c.atk, c.def, c.colors], [3, 2, 2, ['sable', 'braise']]);
  assert.deepEqual(c.colorCost, { sable: 1, braise: 1 });
  for (const cote of ['joueur', 'sorcier']) {
    const d = duel(); d.tour = cote; d[cote].deck = ['chien-du-guet', 'sabre-maudit', 'hache-de-la-banquise'];
    const avant = [...d[cote].deck]; poser(d, cote, c.id);
    assert.deepEqual(d[cote].main, ['hache-de-la-banquise']);
    assert.deepEqual(d[cote].deck, avant.slice(0, 2));
  }
});

test('Chercheuse : le Sabre maudit est trouvé comme arme sans changer son type de sort', () => {
  assert.equal(cardById('sabre-maudit').kind, 'magie');
  for (const cote of ['joueur', 'sorcier']) {
    for (const [jet, attendu] of [[0, 'sabre-maudit'], [0.99, 'hache-de-la-banquise']]) {
      const d = duel(); d.tour = cote;
      d[cote].deck = ['chien-du-guet', 'sabre-maudit', 'trait-de-braise', 'hache-de-la-banquise'];
      let appels = 0;
      rpgReglerHasard(d, () => { appels += 1; return jet; });
      poser(d, cote, 'chercheuse-des-armes-ensevelies');
      assert.deepEqual(d[cote].main, [attendu]);
      assert.deepEqual(d[cote].deck, ['chien-du-guet', 'sabre-maudit', 'trait-de-braise', 'hache-de-la-banquise'].filter(id => id !== attendu));
      assert.equal(appels, 1);
      assert.ok(rpgConsommerPresentations(d).some(e => e.type === 'recherche' && e.cote === cote && e.carteId === attendu));
    }
  }
});

test('Chercheuse : récupère le seul Sabre du deck puis peut le porter', () => {
  const d = duel();
  d.joueur.deck = ['chien-du-guet', 'sabre-maudit', 'trait-de-braise'];
  const chercheuse = poser(d, 'joueur', 'chercheuse-des-armes-ensevelies');
  assert.deepEqual(d.joueur.main, ['sabre-maudit']);
  assert.deepEqual(d.joueur.deck, ['chien-du-guet', 'trait-de-braise']);
  assert.equal(rpgLancerMagie(d, 'joueur', 'sabre-maudit', chercheuse.id).ok, true);
  assert.deepEqual(chercheuse.armes, ['sabre-maudit']);
  assert.equal(chercheuse.volDeVie, true);
});

test('Chercheuse : l’IA valorise le Sabre comme les autres armes', () => {
  const score = (carteId) => {
    const d = duel(); d.tour = 'sorcier';
    d.sorcier.main = ['chercheuse-des-armes-ensevelies']; d.sorcier.deck = [carteId];
    return choisirCarteIA(d, 'sorcier', { profil: { profondeur: 0, tauxErreur: 0, style: 'equilibre' }, rng: () => 0.5 }).score;
  };
  assert.equal(score('sabre-maudit'), score('hache-de-la-banquise'));
  assert.ok(score('sabre-maudit') > score('trait-de-braise'));
});

test('Chercheuse : aucun changement au deck si aucune arme ne reste', () => {
  const d = duel(); d.joueur.deck = ['chien-du-guet', 'trait-de-braise'];
  poser(d, 'joueur', 'chercheuse-des-armes-ensevelies');
  assert.deepEqual(d.joueur.main, []);
  assert.deepEqual(d.joueur.deck, ['chien-du-guet', 'trait-de-braise']);
});

test('la Chercheuse est disponible et l’IA sait évaluer sa recherche d’arme', () => {
  const id = 'chercheuse-des-armes-ensevelies';
  assert.ok(COLLECTION_DEPART.includes(id));
  assert.ok(existsSync(fileURLToPath(new URL(`../public/cards/${id}.jpg`, import.meta.url))));
  const d = duel(); d.tour = 'sorcier'; d.sorcier.main = [id]; d.sorcier.deck = ['sabre-maudit'];
  assert.equal(choisirCarteIA(d, 'sorcier')?.carteId, id);
});
