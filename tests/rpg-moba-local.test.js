import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan, rpgReglerHasard, rpgVainqueur } from '../src/games/rpgDuel.js';
import { cardById, RPG_MAGIE_CARDS } from '../src/games/rpgCards.js';
import { rpgMobaResoudreSite, rpgMobaCandidatsRecherche, rpgMobaResoudreRecherche, rpgMobaPlacementCoherent, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaResoudreArrivee, rpgMobaDeclarerAttaque, rpgMobaLancerAttaque, rpgMobaLancerMagie, rpgMobaMulligan, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPasserSort, rpgMobaPasserCreature, rpgMobaDefausser, MOBA_CARTES_AUTORISEES, MOBA_DECK_ESSAI } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirMagieIA } from '../src/games/rpgMobaAI.js';
import { CARTES_COMBAT_AUDITEES } from '../src/games/rpgMobaAudit.js';
import { mobaInfliger, mobaRetirer, mobaVoie } from '../src/games/rpgMoba.js';
import { rpgNouveauDuelAvance as rpgNouveauDuel, rpgMobaNouveauDuelAvance as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

/** Scène préparée : la règle n'autorise qu'une invocation normale par camp et
 * par tour, mais un test qui installe un plateau en pose plusieurs. */
function quotaLibre(duel, cote) {
  if (duel?.moba) duel.moba.creaturesJouees[cote] = false;
  else if (duel?.[cote]) duel[cote].invocationNormaleJouee = false;
}

function terminerEtPasser(duel, side) {
  const result = rpgMobaTerminerTour(duel, side);
  return result.reponse ? rpgMobaPasserFinDeTour(duel, result.reponse) : result;
}

function partie() {
  const deck = Array(12).fill('gardienne-des-portes-de-sable');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => 0.5 });
  // Les scénarios historiques commencent avec les voies latérales déjà blessées.
  for (const lane of duel.moba.lanes) if (lane.id !== 'center') lane.hp = { joueur: 10, sorcier: 10 };
  assert.equal(rpgMulligan(duel, 'joueur', []).ok, true);
  assert.equal(rpgMulligan(duel, 'sorcier', []).ok, true);
  assert.equal(rpgDemarrerManaEssai(duel).ok, true);
  return duel;
}

test('local turn changes give the second seat control of its own slots', () => {
  const duel = partie();
  duel.joueur.mana.sable = 3;
  assert.equal(rpgMobaJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable', 'center', 0).ok, true);
  assert.equal(rpgMobaJouerCreature(duel, 'sorcier', 'gardienne-des-portes-de-sable', 'center', 0).raison, 'pas-votre-tour');
  rpgFinDeTour(duel);
  duel.sorcier.mana.sable = 3;
  assert.equal(duel.tour, 'sorcier');
  assert.equal(rpgMobaJouerCreature(duel, 'sorcier', 'gardienne-des-portes-de-sable', 'center', 0).ok, true);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
  assert.ok(mobaVoie(duel.moba, 'center').slots.sorcier[0]);
});

test('out-of-band battlefield changes fail closed rather than moving cards', () => {
  const duel = partie();
  duel.joueur.mana.sable = 3;
  const { entite } = rpgMobaJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable', 'left', 0);
  entite.emplacement = 2;
  const before = JSON.stringify(duel);
  assert.equal(rpgMobaPlacementCoherent(duel), false);
  assert.equal(rpgMobaJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable', 'right', 0).raison, 'etat-incoherent');
  assert.equal(JSON.stringify(duel), before);
});

function partieCombat() {
  const deck = Array(12).fill('ashigaru-des-braises');
  const duel = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => 0.5 });
  // Scénarios historiques : les voies latérales sont déjà à mi-vie.
  for (const lane of duel.moba.lanes) if (lane.id !== 'center') lane.hp = { joueur: 10, sorcier: 10 };
  rpgMulligan(duel, 'joueur', []);
  rpgMulligan(duel, 'sorcier', []);
  rpgDemarrerManaEssai(duel);
  duel.joueur.mana.braise = 10;
  return duel;
}

function poserCombattants(duel, adversaireVoie = null) {
  const attacker = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(duel);
  duel.sorcier.mana.braise = 10;
  const blocker = adversaireVoie && rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', adversaireVoie, 0).entite;
  rpgFinDeTour(duel);
  return { attacker, blocker };
}

test('real engine attack rejects an opposing blocker from another lane without mutation', () => {
  const duel = partieCombat();
  const { attacker, blocker } = poserCombattants(duel, 'center');
  const before = JSON.stringify(duel);
  assert.equal(rpgMobaLancerAttaque(duel, 'joueur', [attacker.id], { [attacker.id]: [blocker.id] }).ok, false);
  assert.equal(JSON.stringify(duel), before);
});

test('end-of-turn discard belongs to the active player and uses their choices', () => {
  const duel = partie();
  duel.joueur.manaChoixEnAttente = false;
  duel.joueur.main.push('gardienne-des-portes-de-sable', 'gardienne-des-portes-de-sable', 'gardienne-des-portes-de-sable', 'gardienne-des-portes-de-sable', 'gardienne-des-portes-de-sable');
  const count = duel.joueur.main.length;
  assert.ok(count > 6);
  assert.equal(terminerEtPasser(duel, 'sorcier').raison, 'pas-votre-tour');
  assert.equal(terminerEtPasser(duel, 'joueur').defausse, count - 6);
  assert.equal(duel.tour, 'joueur');
  assert.equal(rpgMobaDefausser(duel, 'sorcier', 0).raison, 'timing');
  assert.equal(rpgMobaDefausser(duel, 'joueur', 999).raison, 'hors-main');
  assert.equal(rpgMobaDefausser(duel, 'joueur').raison, 'hors-main');
  assert.equal(duel.joueur.main.length, count);
  while (duel.defausseEnAttente) assert.equal(rpgMobaDefausser(duel, 'joueur', 0).ok, true);
  assert.equal(duel.joueur.main.length, 6);
  assert.equal(duel.joueur.cimetiere.length, count - 6);
  assert.deepEqual(terminerEtPasser(duel, 'joueur'), { ok: true, tour: 'sorcier' });
  assert.equal(duel.tour, 'sorcier');
  assert.equal(rpgMobaDefausser(duel, 'joueur', 0).raison, 'timing');
});

test('turn and mulligan actions are refused after MOBA victory', () => {
  const duel = partie();
  mobaInfliger(duel.moba, 'joueur', 'left', 10);
  mobaInfliger(duel.moba, 'joueur', 'right', 10);
  const before = JSON.stringify(duel);
  assert.equal(terminerEtPasser(duel, 'joueur').raison, 'partie-terminee');
  assert.equal(rpgMobaDefausser(duel, 'joueur', 0).raison, 'partie-terminee');
  assert.equal(rpgMobaMulligan(duel, 'joueur', []).raison, 'partie-terminee');
  assert.equal(JSON.stringify(duel), before);
});

test('empty MOBA decks do not cause fatigue or make legacy wizard HP decide victory', () => {
  const duel = partieCombat();
  duel.joueur.deck = [];
  duel.sorcier.deck = [];
  duel.sorcier.pv = 1;
  duel.sorcier.fatigue = 4;
  const lanesBefore = JSON.stringify(duel.moba.lanes);
  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'sorcier');
  assert.equal(duel.sorcier.pv, 1);
  assert.equal(duel.sorcier.fatigue, 4);
  assert.equal(JSON.stringify(duel.moba.lanes), lanesBefore);
  duel.sorcier.pv = 0;
  assert.equal(rpgVainqueur(duel), null);
  rpgFinDeTour(duel);
  assert.equal(duel.tour, 'joueur');
  assert.equal(duel.joueur.fatigue, 0);
  assert.equal(duel.joueur.pv, 25);
  assert.equal(rpgVainqueur(duel), null);
  mobaInfliger(duel.moba, 'joueur', 'left', 10);
  mobaInfliger(duel.moba, 'joueur', 'right', 10);
  assert.equal(rpgVainqueur(duel), 'joueur');
});

test('ordinary mana-essai fatigue and wizard victory remain unchanged', () => {
  const deck = Array(12).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, joueurCouleurs: ['braise'], sorcierCouleurs: ['braise'], modeMana: 'essai', pvp: true, rng: () => .5 });
  rpgMulligan(duel, 'joueur', []); rpgMulligan(duel, 'sorcier', []); rpgDemarrerManaEssai(duel);
  duel.sorcier.deck = [];
  rpgFinDeTour(duel);
  assert.equal(duel.sorcier.fatigue, 1);
  assert.equal(duel.sorcier.pv, 24);
  duel.sorcier.pv = 0;
  assert.equal(rpgVainqueur(duel), 'joueur');
});

test('turn transitions reject an inconsistent lane state without mutation', () => {
  const duel = partieCombat();
  duel.joueur.main.push('ashigaru-des-braises');
  const entity = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  entity.mobaLane = 'right';
  let before = JSON.stringify(duel);
  assert.equal(rpgMobaTerminerTour(duel, 'joueur').raison, 'etat-incoherent');
  assert.equal(JSON.stringify(duel), before);
  entity.mobaLane = 'left';
  assert.equal(rpgMobaTerminerTour(duel, 'joueur').ok, true);
  entity.mobaLane = 'right';
  before = JSON.stringify(duel);
  assert.equal(rpgMobaPasserFinDeTour(duel, 'sorcier').raison, 'etat-incoherent');
  assert.equal(JSON.stringify(duel), before);
});


test('shield-bearing creature can choose itself when it is the only ally', () => {
  const duel = partieCombat();
  duel.joueur.main.push('tour-de-sable'); duel.joueur.mana.sable = 10;
  const played = rpgMobaJouerCreature(duel, 'joueur', 'tour-de-sable', 'center', 0);
  assert.equal(played.arriveeEnAttente, true);
  assert.equal(rpgMobaResoudreArrivee(duel, 'joueur', played.entite.id).ok, true);
  assert.equal(played.entite.bouclier, 1);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('Lionne may enter an empty board without waiting for a nonexistent target', () => {
  const duel = partieCombat();
  duel.joueur.main.push('lionne-du-midi-ardent'); duel.joueur.mana.braise = 10;
  const result = rpgMobaJouerCreature(duel, 'joueur', 'lionne-du-midi-ardent', 'center', 0);
  assert.equal(result.ok, true);
  assert.ok(!duel.arriveeEnAttente);
  assert.ok(!duel.effetCreatureEnAttente);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('targeted attack goes to its lane when enemies exist only in other lanes', () => {
  const duel = partieCombat(); rpgFinDeTour(duel); duel.sorcier.mana.braise = 10;
  rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'right', 0);
  rpgFinDeTour(duel); duel.joueur.mana.braise = 10; duel.joueur.main.push('feriel');
  const attacker = rpgMobaJouerCreature(duel, 'joueur', 'feriel', 'left', 0).entite;
  assert.equal(rpgMobaDeclarerAttaque(duel, 'joueur', [attacker.id]).ok, true);
  assert.equal(rpgMobaLancerAttaque(duel, 'joueur', [attacker.id], {}, { declaree: true }).ok, true);
  assert.equal(mobaVoie(duel.moba, 'left').hp.sorcier, 10 - attacker.atk);
  assert.equal(mobaVoie(duel.moba, 'right').hp.sorcier, 10);
});

test('only a defender in the same lane attracts targeted attacks', () => {
  const duel = partieCombat(); rpgFinDeTour(duel); duel.sorcier.mana.braise = 10;
  duel.sorcier.main.push('ashigaru-des-braises', 'ashigaru-des-braises');
  const target = rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
  quotaLibre(duel, 'sorcier');
  const defender = rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'left', 1).entite;
  defender.defenseur = true;
  rpgFinDeTour(duel); duel.joueur.mana.braise = 10; duel.joueur.main.push('feriel');
  const attacker = rpgMobaJouerCreature(duel, 'joueur', 'feriel', 'left', 0).entite;
  assert.equal(rpgMobaDeclarerAttaque(duel, 'joueur', [attacker.id], { [attacker.id]: target.id }).raison, 'cible');
  assert.equal(rpgMobaDeclarerAttaque(duel, 'joueur', [attacker.id], { [attacker.id]: defender.id }).ok, true);
});

test('a disappeared targeted creature does not redirect its attack to lane HP', () => {
  const duel = partieCombat(); rpgFinDeTour(duel); duel.sorcier.mana.braise = 10;
  const target = rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(duel); duel.joueur.mana.braise = 10; duel.joueur.main.push('feriel');
  const attacker = rpgMobaJouerCreature(duel, 'joueur', 'feriel', 'left', 0).entite;
  assert.equal(rpgMobaDeclarerAttaque(duel, 'joueur', [attacker.id], { [attacker.id]: target.id }).ok, true);
  // Model a target leaving during the response window, including lane cleanup.
  duel.sorcier.creatures = duel.sorcier.creatures.filter((entity) => entity.id !== target.id);
  assert.equal(mobaRetirer(duel.moba, 'sorcier', target.id).ok, true);
  assert.equal(rpgMobaLancerAttaque(duel, 'joueur', [attacker.id], {}, { declaree: true }).ok, true);
  assert.equal(mobaVoie(duel.moba, 'left').hp.sorcier, 10);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('Rempart starts at level 1 without granting the level 3 shields on entry', () => {
  const duel = partieCombat(); duel.joueur.mana.sable = 20;
  const a = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  const b = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'right', 0).entite;
  rpgFinDeTour(duel); duel.sorcier.mana.braise = 10;
  const enemy = rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'center', 0).entite;
  rpgFinDeTour(duel); duel.joueur.mana.sable = 20; duel.joueur.main.push('rempart-des-sables-eternels');
  const result = rpgMobaJouerCreature(duel, 'joueur', 'rempart-des-sables-eternels', 'center', 0);
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(a.bouclier, 0); assert.equal(b.bouclier, 0); assert.equal(result.entite.bouclier, 0);
  assert.equal(result.entite.niveauEvolution, 1);
  assert.equal(enemy.bouclier, 0); assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('La Dévoreuse only targets enemies; without one it never gets stuck on an allied target', () => {
  const duel = partieCombat(); duel.joueur.mana.tenebres = 15;
  const ally = rpgMobaJouerCreature(duel, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  duel.joueur.main.push('la-devoreuse');
  const result = rpgMobaJouerCreature(duel, 'joueur', 'la-devoreuse', 'right', 0);
  assert.equal(result.ok, true, JSON.stringify(result));
  assert.equal(result.arriveeEnAttente ?? false, false);
  assert.ok(!duel.arriveeEnAttente); assert.ok(duel.joueur.creatures.includes(ally));
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('Kraken enters without waiting when there is no eligible ship', () => {
  const duel = partieCombat(); duel.joueur.mana.eau = 10; duel.joueur.main.push('kraken');
  const result = rpgMobaJouerCreature(duel, 'joueur', 'kraken', 'center', 0);
  assert.equal(result.ok, true, JSON.stringify(result)); assert.ok(!result.arriveeEnAttente);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('Pilote searches a ship, or completes automatically with no eligible card', () => {
  for (const candidates of [true, false]) {
    const duel = partieCombat(); duel.joueur.mana.eau = 20;
    duel.joueur.main = ['pilote-de-la-carreira'];
    duel.joueur.deck = candidates ? ['ressac', 'drakkar-a-tete-de-dragon'] : ['ressac'];
    assert.equal(rpgMobaJouerCreature(duel, 'joueur', 'pilote-de-la-carreira', 'center', 0).ok, true);
    if (candidates) {
      assert.deepEqual(rpgMobaCandidatsRecherche(duel, 'joueur'), ['drakkar-a-tete-de-dragon']);
      assert.equal(rpgMobaResoudreRecherche(duel, 'joueur', 'drakkar-a-tete-de-dragon').ok, true);
      assert.ok(duel.joueur.main.includes('drakkar-a-tete-de-dragon'));
    } else assert.ok(!duel.mobaRechercheEnAttente);
    assert.equal(rpgMobaPlacementCoherent(duel), true);
  }
});

test('victory by a second lane conquest ends combat without pending Butin choices', () => {
  const duel = partieCombat(); duel.joueur.mana.sable = 10;
  mobaInfliger(duel.moba, 'joueur', 'right', 10); mobaInfliger(duel.moba, 'joueur', 'left', 7);
  duel.joueur.main.push('fennec-des-decombres');
  const source = rpgMobaJouerCreature(duel, 'joueur', 'fennec-des-decombres', 'left', 0).entite;
  assert.equal(rpgMobaDeclarerAttaque(duel, 'joueur', [source.id]).ok, true);
  assert.equal(rpgMobaLancerAttaque(duel, 'joueur', [source.id], {}, { declaree: true }).ok, true);
  assert.equal(duel.moba.winner, 'joueur'); assert.ok(!duel.defausseEnAttente);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('Tiziri does not stall when no eligible creature with an effect remains in the deck', () => {
  const duel = partieCombat(); duel.joueur.mana.sable = 10;
  duel.joueur.main = ['tiziri-du-djurdjura']; duel.joueur.deck = ['chien-du-guet', 'ifrit-des-ergs'];
  assert.equal(rpgMobaJouerCreature(duel, 'joueur', 'tiziri-du-djurdjura', 'left', 0).ok, true);
  assert.ok(!duel.mobaRechercheEnAttente); assert.equal(rpgMobaTerminerTour(duel, 'joueur').ok, true);
});

test('Susanoo enters without a target when no eligible creature exists', () => {
  const duel = partieCombat(); duel.joueur.mana.braise = 20; duel.joueur.main = ['susanoo'];
  const result = rpgMobaJouerCreature(duel, 'joueur', 'susanoo', 'center', 0);
  assert.equal(result.ok, true); assert.ok(!result.arriveeEnAttente);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});

test('les créatures Tribut non-Overkill activées transfèrent après une frappe réelle', () => {
  for (const [id, tribute] of [['chacal-du-seuil', 1], ['veilleuse-au-corbeau-noir', 1], ['faucon-du-zenith', 3]]) {
    const duel = partieCombat(); Object.assign(duel.joueur.mana, { eau: 20, neige: 20, tenebres: 20, sable: 20 });
    duel.joueur.or = 20;
    duel.joueur.main = [id]; mobaInfliger(duel.moba, 'sorcier', 'right', 2);
    const entity = rpgMobaJouerCreature(duel, 'joueur', id, 'right', 0).entite;
    assert.ok(entity, id);
    entity.ready = true;
    entity.interditePremierTour = false;
    entity.malInvocation = false;
    const oldAtk = entity.atk, legacy = [duel.joueur.pv, duel.sorcier.pv];
    assert.equal(rpgMobaDeclarerAttaque(duel, 'joueur', [entity.id]).ok, true, id);
    const result = rpgMobaLancerAttaque(duel, 'joueur', [entity.id], {}, { declaree: true });
    assert.equal(result.ok, true, id);
    assert.equal(mobaVoie(duel.moba, 'right').hp.sorcier, 10 - oldAtk - 2 * tribute, id);
    assert.equal(mobaVoie(duel.moba, 'right').hp.joueur, 8, `${id}: le transfert rembourse le prix payé`);
    assert.ok(result.damageEvents.some((event) => event.tribut && event.damage === tribute), id);
    assert.ok(result.healingEvents.some((event) => event.healing === tribute), id);
    assert.deepEqual([duel.joueur.pv, duel.sorcier.pv], legacy);
    assert.equal(rpgMobaPlacementCoherent(duel), true, id);
  }
});

test('le bonus du Tribut comme son transfert exigent une frappe directe contre le sorcier', () => {
  for (const mode of ['creature', 'fog', 'targeted']) {
    const duel = partieCombat(); rpgFinDeTour(duel); duel.sorcier.mana.braise = 20;
    duel.sorcier.or = 20;
    const blocker = mode === 'fog'
      ? null : rpgMobaJouerCreature(duel, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
    if (blocker) blocker.pv = blocker.pvMax = blocker.def = 10;
    rpgFinDeTour(duel); duel.joueur.mana.tenebres = 20; duel.joueur.mana.neige = 20; duel.joueur.mana.sable = 20;
    duel.joueur.or = 20;
    const id = mode === 'targeted' ? 'faucon-du-zenith' : 'chacal-du-seuil';
    duel.joueur.main = [id];
    const source = rpgMobaJouerCreature(duel, 'joueur', id, 'left', 0).entite;
    source.ready = true; source.interditePremierTour = false; source.malInvocation = false;
    const attaqueImprimee = source.atk;
    const pvBloqueurAvant = blocker?.pv;
    if (mode === 'fog') duel.brouillardCombatVoies = ['left'];
    const cibles = mode === 'fog' ? {} : { [source.id]: blocker.id };
    assert.equal(rpgMobaDeclarerAttaque(duel, 'joueur', [source.id], cibles).ok, true);
    const result = rpgMobaLancerAttaque(duel, 'joueur', [source.id], {}, { declaree: true });
    assert.equal(result.ok, true); assert.ok(!result.damageEvents.some((event) => event.tribut), mode);
    assert.equal(mobaVoie(duel.moba, 'left').hp.sorcier, 10, mode);
    if (blocker) {
      assert.equal(blocker.pv, pvBloqueurAvant - attaqueImprimee,
        `${mode}: une frappe contre une créature n’ajoute pas le Tribut`);
    }
    assert.equal(rpgMobaPlacementCoherent(duel), true);
  }
});

test('Tribut transfers on a surviving lane hit but cannot heal after a lethal conquest', () => {
  for (const directConquest of [false, true]) {
    const duel = partieCombat(); duel.joueur.mana.tenebres = 20; duel.joueur.or = 20; duel.joueur.main = ['chacal-du-seuil'];
    mobaInfliger(duel.moba, 'sorcier', 'left', 4);
    mobaInfliger(duel.moba, 'joueur', 'left', directConquest ? 8 : 5);
    const source = rpgMobaJouerCreature(duel, 'joueur', 'chacal-du-seuil', 'left', 0).entite;
    source.ready = true;
    source.interditePremierTour = false;
    source.malInvocation = false;
    assert.equal(rpgMobaDeclarerAttaque(duel, 'joueur', [source.id]).ok, true);
    const result = rpgMobaLancerAttaque(duel, 'joueur', [source.id], {}, { declaree: true });
    assert.equal(result.ok, true);
    assert.equal(mobaVoie(duel.moba, 'left').conqueredBy, directConquest ? 'joueur' : null);
    assert.equal(mobaVoie(duel.moba, 'left').hp.joueur, directConquest ? 5 : 6);
    assert.equal(result.damageEvents.filter((event) => event.tribut).length, directConquest ? 0 : 1);
    assert.equal(rpgMobaPlacementCoherent(duel), true);
  }
});

test('Valkyrie: a failed freeze roll preserves both camps’ ability to act', () => {
  const duel = partieCombat(); duel.joueur.mana.sable = 20; duel.joueur.main = ['gardienne-des-portes-de-sable'];
  const ally = rpgMobaJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable', 'left', 0).entite;
  rpgFinDeTour(duel); duel.sorcier.mana.sable = 20; duel.sorcier.main = ['gardienne-des-portes-de-sable'];
  const enemy = rpgMobaJouerCreature(duel, 'sorcier', 'gardienne-des-portes-de-sable', 'right', 0).entite;
  rpgFinDeTour(duel); duel.joueur.mana.neige = 20; duel.joueur.main = ['valkyrie-des-glaces'];
  rpgReglerHasard(duel, () => 0.99);
  assert.equal(rpgMobaJouerCreature(duel, 'joueur', 'valkyrie-des-glaces', 'center', 0).ok, true);
  assert.deepEqual([ally.pv, enemy.pv], [3, 3]);
  assert.deepEqual([ally.gelToursRestants, enemy.gelToursRestants], [0, 0]);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});



test('seeded MOBA mulligans are reproducible and keep invalid choices mutation-free', () => {
  const deck = [...MOBA_DECK_ESSAI];
  const make = () => {
    let seed = 123;
    const rng = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
    return { duel: rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng }), rng };
  };
  const a = make(), b = make();
  for (const side of ['joueur', 'sorcier']) {
    const snapshot = JSON.stringify(a.duel);
    assert.equal(rpgMobaMulligan(a.duel, side, [-1], a.rng).ok, false);
    assert.equal(JSON.stringify(a.duel), snapshot);
    assert.equal(rpgMobaMulligan(a.duel, side, [0, 2], a.rng).ok, true);
    assert.equal(rpgMobaMulligan(b.duel, side, [0, 2], b.rng).ok, true);
  }
  assert.deepEqual(a.duel.joueur.main, b.duel.joueur.main);
  assert.deepEqual(a.duel.sorcier.main, b.duel.sorcier.main);
  assert.deepEqual(a.duel.joueur.deck, b.duel.joueur.deck);
  assert.deepEqual(a.duel.sorcier.deck, b.duel.sorcier.deck);
});

test('Toutes les créatures auditées gardent un placement cohérent après annonce et passage', () => {
  const ids = MOBA_CARTES_AUTORISEES.filter(id => ['creature', 'hero'].includes(cardById(id)?.kind));
  let annonces = 0;
  for (const id of ids) {
    const duel = partie(); rpgFinDeTour(duel); duel.sorcier.mana.sable = 20;
    assert.equal(rpgMobaJouerCreature(duel,'sorcier','gardienne-des-portes-de-sable','right',0).ok,true);
    rpgFinDeTour(duel); duel.joueur.main = [id];
    for (const color of ['sable','braise','neige','eau','tenebres']) duel.joueur.mana[color] = 30;
    rpgReglerHasard(duel,()=>.5);
    const direct = JSON.parse(JSON.stringify(duel)); rpgReglerHasard(direct,()=>.5);
    const imme = rpgMobaJouerCreature(direct,'joueur',id,'left',0);
    const annonce = rpgMobaJouerCreature(duel,'joueur',id,'left',0,{ouvrirReponse:true});
    assert.equal(annonce.ok,imme.ok,`${id} annonce: ${JSON.stringify(annonce)} vs ${JSON.stringify(imme)}`);
    if (!annonce.ok) continue;
    annonces++; assert.equal(annonce.creatureEnAttente,true,id);
    const result = rpgMobaPasserCreature(duel,'sorcier');
    assert.equal(result.ok,true,`${id}: ${JSON.stringify(result)}`); assert.ok(!result.dissipe,id);
    assert.equal(result.entite?.carteId,imme.entite?.carteId,id);
    // Printed boarding is deliberately chosen after the announcement in the UI,
    // whereas the direct call selects a prize immediately.
    if (Number.isFinite(duel.arriveeEnAttente?.abordage) && imme.entite?.enCale) {
      assert.equal(rpgMobaResoudreArrivee(duel,'joueur',imme.entite.enCale.entite.id).ok,true,id);
    }
    assert.equal(Boolean(duel.arriveeEnAttente),Boolean(direct.arriveeEnAttente),id);
    assert.equal(rpgMobaPlacementCoherent(duel),true,id); assert.equal(duel.mobaCreatureEnAttente,null,id);
  }
  assert.ok(annonces > 70);
});


test('Toutes les magies du catalogue de duel sont couvertes par le vivier MOBA audité', () => {
  assert.deepEqual(RPG_MAGIE_CARDS.filter((carte) => !MOBA_CARTES_AUTORISEES.includes(carte.id)).map((carte) => carte.id), []);
});

test('IA MOBA : la Traque est prise en compte dans le choix de cible du Chasseur', async () => {
  const {rpgMobaChoisirCiblesAttaqueIA}=await import('../src/games/rpgMobaAI.js');
  const duel=partie();rpgFinDeTour(duel);duel.sorcier.main=['galion-de-la-flotte','jarl-au-marteau-de-guerre'];duel.sorcier.mana.sable=20;duel.sorcier.mana.eau=20;duel.sorcier.mana.neige=20;
  const galion=rpgMobaJouerCreature(duel,'sorcier','galion-de-la-flotte','left',0).entite;
  const jarl=rpgMobaJouerCreature(duel,'sorcier','jarl-au-marteau-de-guerre','left',1).entite;rpgFinDeTour(duel);
  duel.joueur.main=['le-chasseur-d-ocracoke'];duel.joueur.mana.sable=20;duel.joueur.mana.eau=20;
  const chasseur=rpgMobaJouerCreature(duel,'joueur','le-chasseur-d-ocracoke','left',0).entite;
  const before=JSON.stringify(duel);assert.equal(rpgMobaChoisirCiblesAttaqueIA(duel,'joueur',[chasseur.id])[chasseur.id],galion.id);assert.equal(JSON.stringify(duel),before);
  assert.ok(duel.sorcier.creatures.includes(jarl));
});

function fixtureDuelArrivee(side='joueur', targetId='jarl-au-marteau-de-guerre') {
  const duel=partie(),enemy=side==='joueur'?'sorcier':'joueur';if(enemy==='sorcier')rpgFinDeTour(duel);
  duel[enemy].main=[targetId];duel[enemy].mana.neige=30;duel[enemy].mana.sable=30;duel[enemy].mana.eau=30;duel[enemy].mana.braise=30;
  const adversaire=rpgMobaJouerCreature(duel,enemy,targetId,'right',0).entite;rpgFinDeTour(duel);
  for(const color of ['sable','eau','neige','braise','tenebres'])duel[side].mana[color]=30;
  return {duel,side,enemy,adversaire};
}

test('IA Bakunawa évite une arrivée suicidaire à faible impact', async () => {
  const {rpgMobaChoisirCreatureIA}=await import('../src/games/rpgMobaAI.js');const {duel,side,adversaire}=fixtureDuelArrivee('joueur');
  adversaire.atk=12;adversaire.pv=adversaire.pvMax=12;duel[side].main=['bakunawa','gardienne-des-portes-de-sable'];duel[side].mana.sable=30;
  let rng=0;rpgReglerHasard(duel,()=>{rng++;return .5;});const avant=JSON.stringify(duel);
  const choice=rpgMobaChoisirCreatureIA(duel,side);assert.equal(choice?.id,'gardienne-des-portes-de-sable');assert.equal(JSON.stringify(duel),avant);assert.equal(rng,0);
});

test('Brûlot MOBA : victoire à la fin du tour arrête les éphémères suivants et annonce les dégâts', () => {
  const duel=partie();duel.joueur.main=['le-brulot','gardienne-des-portes-de-sable'];duel.joueur.mana.braise=30;duel.joueur.mana.sable=30;
  const b=rpgMobaJouerCreature(duel,'joueur','le-brulot','right',0).entite;quotaLibre(duel,'joueur');const other=rpgMobaJouerCreature(duel,'joueur','gardienne-des-portes-de-sable','center',0).entite;b.detruireFinDuTour=true;other.detruireFinDuTour=true;
  mobaInfliger(duel.moba,'joueur','left',10);mobaInfliger(duel.moba,'joueur','right',8);
  assert.equal(rpgMobaTerminerTour(duel,'joueur').reponse,'sorcier');const result=rpgMobaPasserFinDeTour(duel,'sorcier');assert.equal(result.ok,true,JSON.stringify(result));
  assert.equal(duel.moba.winner,'joueur');assert.equal(duel.tour,'joueur');assert.ok(duel.joueur.creatures.includes(other));assert.equal(result.damageEvents.length,1);assert.equal(result.damageEvents[0].winner,'joueur');assert.equal(rpgMobaPlacementCoherent(duel),true);
});

test('Brûlot MOBA : l’IA ne lance pas un sort qui offre la victoire à l’adversaire', () => {
  const duel=partie();duel.joueur.main=['le-brulot'];duel.joueur.mana.braise=30;rpgMobaJouerCreature(duel,'joueur','le-brulot','right',0);
  mobaInfliger(duel.moba,'joueur','left',10);mobaInfliger(duel.moba,'joueur','right',8);rpgFinDeTour(duel);
  duel.sorcier.main=['trait-de-braise'];duel.sorcier.mana.braise=30;const avant=JSON.stringify(duel);const choix=rpgMobaChoisirMagieIA(duel,'sorcier');
  assert.ok(!choix || choix.target!==duel.joueur.creatures[0].id,JSON.stringify(choix));assert.equal(JSON.stringify(duel),avant);
});

function fixtureRousse(side='joueur') {
  const duel=partie(),enemy=side==='joueur'?'sorcier':'joueur';if(side==='sorcier')rpgFinDeTour(duel);
  duel[side].main=['la-barbe-rousse'];duel[side].mana.sable=30;duel[side].mana.eau=30;
  const play=rpgMobaJouerCreature(duel,side,'la-barbe-rousse','right',0,{ouvrirReponse:true});assert.equal(play.creatureEnAttente,true,JSON.stringify(play));
  const passed=rpgMobaPasserCreature(duel,enemy);assert.equal(passed.ok,true,JSON.stringify(passed));const rousse=passed.entite;
  rpgFinDeTour(duel);return {duel,side,enemy,rousse};
}

test('Barbe-Rousse MOBA : IA évite un sort qui lui ferait perdre la seconde voie', () => {
  const {duel,side,enemy,rousse}=fixtureRousse();mobaInfliger(duel.moba,side,'left',10);mobaInfliger(duel.moba,side,'right',6);duel[enemy].main=['trait-de-braise'];duel[enemy].mana.braise=30;
  let appels=0;rpgReglerHasard(duel,()=>{appels++;return .5;});const before=JSON.stringify(duel);const choix=rpgMobaChoisirMagieIA(duel,enemy);
  assert.ok(!choix || choix.cible!==rousse.id,JSON.stringify(choix));assert.equal(JSON.stringify(duel),before);assert.equal(appels,0);
});

test('IA MOBA : Pourfendeur est prioritaire pour une Attaque ciblée dans sa voie', async () => {
  const {rpgMobaChoisirCiblesAttaqueIA}=await import('../src/games/rpgMobaAI.js');const duel=partie();duel.joueur.main=['pourfendeur-des-djinns','mousse-des-galiotes'];duel.joueur.mana.sable=30;
  const garde=rpgMobaJouerCreature(duel,'joueur','pourfendeur-des-djinns','left',0).entite;rpgMobaJouerCreature(duel,'joueur','mousse-des-galiotes','left',1);rpgFinDeTour(duel);
  duel.sorcier.main=['le-chasseur-d-ocracoke'];duel.sorcier.mana.sable=30;duel.sorcier.mana.eau=30;const chasseur=rpgMobaJouerCreature(duel,'sorcier','le-chasseur-d-ocracoke','left',0).entite;chasseur.ready=true;
  const before=JSON.stringify(duel);assert.equal(rpgMobaChoisirCiblesAttaqueIA(duel,'sorcier',[chasseur.id])[chasseur.id],garde.id);assert.equal(JSON.stringify(duel),before);
});

test('IA MOBA : évalue la Contre-attaque de Kusayla sans muter la partie ou son hasard', () => {
  const duel=partie();duel.joueur.main=['kusayla-roi-des-imazighen'];duel.joueur.mana.sable=30;duel.joueur.mana.tenebres=30;
  const roi=rpgMobaJouerCreature(duel,'joueur','kusayla-roi-des-imazighen','right',0).entite;mobaInfliger(duel.moba,'joueur','left',10);mobaInfliger(duel.moba,'joueur','right',5);rpgFinDeTour(duel);
  duel.sorcier.main=['trait-de-braise'];duel.sorcier.mana.braise=30;let calls=0;rpgReglerHasard(duel,()=>{calls++;return 0;});const avant=JSON.stringify(duel);const choix=rpgMobaChoisirMagieIA(duel,'sorcier');
  assert.ok(!choix || choix.cible!==roi.id);assert.equal(JSON.stringify(duel),avant);assert.equal(calls,0);
});

function fixtureDame(side='joueur', lane='right') {
  const duel=partie(), enemy=side==='joueur'?'sorcier':'joueur';if(side==='sorcier')rpgFinDeTour(duel);
  duel[side].main=['dame-aux-ailes-d-or'];duel[side].mana.sable=30;
  assert.equal(rpgMobaJouerCreature(duel,side,'dame-aux-ailes-d-or',lane,0,{ouvrirReponse:true}).creatureEnAttente,true);
  const result=rpgMobaPasserCreature(duel,enemy);assert.equal(result.ok,true,JSON.stringify(result));return {duel,side,enemy,dame:result.entite};
}

test('Dame MOBA : IA simule la protection et le soin de mort sans muter le duel ni le hasard', () => {
  const {duel,side,enemy,dame}=fixtureDame();mobaInfliger(duel.moba,enemy,'right',5);rpgFinDeTour(duel);duel[enemy].main=['trait-de-braise'];duel[enemy].mana.braise=30;
  let appels=0;rpgReglerHasard(duel,()=>{appels++;return .5;});const before=JSON.stringify(duel);const choix=rpgMobaChoisirMagieIA(duel,enemy);
  assert.equal(JSON.stringify(duel),before);assert.equal(appels,0);if(choix?.cible===dame.id){const result=rpgMobaLancerMagie(duel,enemy,choix.id,choix.cible,choix.lane,choix.prixLane);assert.equal(result.ok,true);assert.equal(dame.pv,5);assert.equal(mobaVoie(duel.moba,'right').hp[side],5);}
});

test('Javelot MOBA : la Chercheuse choisit au hasard parmi tous les exemplaires d’armes', () => {
  for (const side of ['joueur','sorcier']) {
    const duel=partie();if(side==='sorcier')rpgFinDeTour(duel);duel[side].or=3;duel[side].main=['chercheuse-des-armes-ensevelies'];duel[side].deck=['sabre-maudit','javelot-du-beffroi','trait-de-braise','javelot-du-beffroi'];duel[side].mana.sable=20;duel[side].mana.braise=20;
    let appels=0;rpgReglerHasard(duel,()=>{appels++;return .99;});const result=rpgMobaJouerCreature(duel,side,'chercheuse-des-armes-ensevelies','right',0);
    assert.equal(result.ok,true,JSON.stringify(result));assert.deepEqual(duel[side].main,['javelot-du-beffroi']);assert.deepEqual(duel[side].deck,['sabre-maudit','javelot-du-beffroi','trait-de-braise']);assert.equal(appels,1);assert.ok(!duel.mobaRechercheEnAttente);assert.equal(rpgMobaPlacementCoherent(duel),true);
  }
});

test('Chercheuse MOBA : le tirage inclut le Sabre et les armes auditées', () => {
  for (const [jet,attendu] of [[0,'sabre-maudit'],[.25,'javelot-du-beffroi'],[.5,'cuirasse-de-sel'],[.99,'braise-et-sable']]) {
    const duel=partie();duel.joueur.or=3;duel.joueur.main=['chercheuse-des-armes-ensevelies'];duel.joueur.mana.sable=30;duel.joueur.mana.braise=30;duel.joueur.deck=['sabre-maudit','javelot-du-beffroi','cuirasse-de-sel','braise-et-sable'];let appels=0;rpgReglerHasard(duel,()=>{appels++;return jet;});
    const result=rpgMobaJouerCreature(duel,'joueur','chercheuse-des-armes-ensevelies','center',0);assert.equal(result.ok,true,JSON.stringify(result));assert.deepEqual(duel.joueur.main,[attendu]);assert.equal(appels,1);assert.equal(duel.joueur.deck.includes('sabre-maudit'),attendu!=='sabre-maudit');assert.ok(!duel.mobaRechercheEnAttente);assert.equal(rpgMobaPlacementCoherent(duel),true);
  }
});

test('Grappin MOBA : attachement et prise automatique de l’IA', () => {
  const duel=partie();duel.joueur.main=['viking-des-neiges'];duel.joueur.mana.neige=30;const victime=rpgMobaJouerCreature(duel,'joueur','viking-des-neiges','right',0).entite;
  rpgFinDeTour(duel);duel.sorcier.main=['mousse-des-galiotes','grappin-d-abordage'];duel.sorcier.mana.sable=30;
  const porteur=rpgMobaJouerCreature(duel,'sorcier','mousse-des-galiotes','left',0).entite;const result=rpgMobaJouerArme(duel,'sorcier','grappin-d-abordage',porteur.id,{ouvrirReponse:true});assert.equal(result.sortEnAttente,true);
  const passage=rpgMobaPasserSort(duel,'joueur');assert.equal(passage.ok,true,JSON.stringify(passage));assert.equal(duel.arriveeEnAttente,null);assert.equal(porteur.enCale.entite,victime);assert.equal(rpgMobaPlacementCoherent(duel),true);
});

test('Lame des ergs MOBA : création directe, refus sans emplacement libre et aucune cible imaginaire', () => {
  const duel=partie();duel.joueur.or=3;duel.joueur.main=['lame-des-ergs'];duel.joueur.mana.sable=30;
  assert.equal(rpgMobaJouerArme(duel,'joueur','lame-des-ergs','inconnu',{laneId:'left',slot:0}).raison,'cible');
  const result=rpgMobaJouerArme(duel,'joueur','lame-des-ergs',null,{laneId:'center',slot:0});assert.equal(result.ok,true,JSON.stringify(result));assert.equal(result.entite.arme.carteId,'lame-des-ergs');assert.equal(mobaVoie(duel.moba,'center').slots.joueur[0],result.entite.id);
  duel.joueur.main.push('lame-des-ergs');const avant=JSON.stringify(duel);assert.equal(rpgMobaJouerArme(duel,'joueur','lame-des-ergs',null,{laneId:'center',slot:0}).raison,'cible');assert.equal(JSON.stringify(duel),avant);assert.equal(rpgMobaPlacementCoherent(duel),true);
});

test('Source de Bimini MOBA : la consécration précède les échos du début de tour', () => {
  const duel=partie();duel.joueur.main=['gardienne-des-portes-de-sable','source-de-bimini'];duel.joueur.mana.sable=30;duel.joueur.mana.eau=30;const cible=rpgMobaJouerCreature(duel,'joueur','gardienne-des-portes-de-sable','right',0).entite;const site=rpgMobaJouerCreature(duel,'joueur','source-de-bimini','left',0).entite;site.heures.restants=1;cible.pv=1;cible.def=1;
  duel.joueur.degatsEchos=[{coteSource:'joueur',toursRestants:1,amount:2,carteId:'nuage-de-cendres',sourceType:'sort',sourceElement:'braise'}];terminerEtPasser(duel,'joueur');terminerEtPasser(duel,'sorcier');assert.equal(cible.pv,1);assert.equal(duel.joueur.degatsEchos.length,1);assert.equal(duel.phase,'debut');
  assert.ok(rpgMobaResoudreSite(duel,'joueur',cible.id).ok);assert.equal(cible.pv,4);assert.equal(cible.bouclier,1);assert.equal(duel.joueur.degatsEchos.length,0);assert.equal(duel.phase,'principale');assert.equal(rpgMobaPlacementCoherent(duel),true);
});

// Additional catalogue creatures reuse audited mechanics, exercised through the
// actual lane adapter rather than by inserting entities into the battlefield.
for (const side of ['joueur', 'sorcier']) {
  const enemy = side === 'joueur' ? 'sorcier' : 'joueur';
  function nouvellePartie() {
    const duel = partieCombat();
    duel.tour = side;
    Object.assign(duel[side].mana, { braise: 30, sable: 30, tenebres: 30 });
    Object.assign(duel[enemy].mana, { braise: 30, sable: 30, tenebres: 30 });
    return duel;
  }
  function pose(duel, camp, id, lane, slot = 0) {
    duel.tour = camp; duel[camp].main.push(id);
    const r = rpgMobaJouerCreature(duel, camp, id, lane, slot);
    assert.equal(r.ok, true, `${id}: ${JSON.stringify(r)}`);
    return r.entite;
  }
  function combat(duel, attaquant, blocks = {}) {
    duel.tour = side; attaquant.ready = true;
    assert.equal(rpgMobaDeclarerAttaque(duel, side, [attaquant.id]).ok, true);
    const r = rpgMobaLancerAttaque(duel, side, [attaquant.id], blocks, { declaree: true });
    assert.equal(r.ok, true, JSON.stringify(r)); return r;
  }
}

test('Poison MOBA : une victoire à la mort arrête les doses suivantes du début de tour', () => {
  const duel = partieCombat();
  mobaInfliger(duel.moba, 'joueur', 'left', 10);
  mobaInfliger(duel.moba, 'joueur', 'right', 8);
  duel.joueur.main = ['le-brulot', 'chien-du-guet']; duel.joueur.mana.braise = 30; duel.joueur.mana.sable = 30;
  const brulot = rpgMobaJouerCreature(duel, 'joueur', 'le-brulot', 'right', 0).entite;
  quotaLibre(duel, 'joueur');
  const chien = rpgMobaJouerCreature(duel, 'joueur', 'chien-du-guet', 'center', 0).entite;
  brulot.pv = 1; brulot.poison = { degats: 1, toursRestants: 2, sourceCarteId: 'scorpion-du-seuil' };
  chien.poison = { degats: 1, toursRestants: 2, sourceCarteId: 'scorpion-du-seuil' };
  rpgFinDeTour(duel); duel.sorcier.main = [];
  const pv = chien.pv;
  assert.equal(rpgMobaTerminerTour(duel, 'sorcier').ok, true);
  assert.equal(rpgMobaPasserFinDeTour(duel, 'joueur').ok, true);
  assert.equal(duel.moba.winner, 'joueur');
  assert.equal(chien.pv, pv); assert.equal(chien.poison.toursRestants, 2);
  assert.equal(rpgMobaPlacementCoherent(duel), true);
});



test('the unaudited creatures remain gated and cannot be summoned during their own turn', () => {
  const ids = ['boualem'];
  for (const side of ['joueur', 'sorcier']) {
    const duel = partie();
    if (side === 'sorcier') rpgFinDeTour(duel);
    for (const id of ids) {
      assert.ok(cardById(id), id);
      assert.equal(MOBA_CARTES_AUTORISEES.includes(id), false, id);
      duel[side].main = [id];
      const before = JSON.stringify(duel);
      assert.equal(rpgMobaJouerCreature(duel, side, id, 'left', 0).raison, 'effet-non-pris-en-charge', id);
      assert.equal(JSON.stringify(duel), before, id);
    }
  }
});


test('an Embuscade removed from the combat audit fails closed', () => {
  const id = 'tojiro-le-pourfendeur';
  assert.equal(CARTES_COMBAT_AUDITEES.has(id), true);
  CARTES_COMBAT_AUDITEES.delete(id);
  try {
    for (const side of ['joueur', 'sorcier']) {
      const duel = partie();
      if (side === 'sorcier') rpgFinDeTour(duel);
      duel[side].main = [id]; duel[side].mana.braise = 20;
      const before = JSON.stringify(duel);
      assert.equal(rpgMobaJouerCreature(duel, side, id, 'left', 0).raison, 'effet-non-pris-en-charge');
      assert.equal(JSON.stringify(duel), before);
    }
  } finally {
    CARTES_COMBAT_AUDITEES.add(id);
  }
});
