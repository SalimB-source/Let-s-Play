import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { rpgNouveauDuelRiche as rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { cardById, RPG_CREATURE_CARDS, RPG_HERO_CARDS, RPG_TOUR_CARDS, RPG_MAGIE_CARDS } from '../src/games/rpgCards.js';
import {
  rpgLancerAttaque,
  rpgBlesserCreature,
  rpgFinDeTour,
  rpgReglerHasard,
  rpgResoudreArriveeCiblee,
} from '../src/games/rpgDuel.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { cardArt, cardArtFurie } from '../src/games/rpgCardArt.js';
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
