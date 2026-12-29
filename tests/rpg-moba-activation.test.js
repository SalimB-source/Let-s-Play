import test from 'node:test';
import assert from 'node:assert/strict';
import { duelCardById } from '../src/games/rpgCards.js';
import { rpgMulligan, rpgDemarrerManaEssai, rpgChoisirCouleurMana, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { mobaInfliger, mobaRetirer } from '../src/games/rpgMoba.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaLancerMagie, rpgMobaPasserEffetCreature, rpgMobaPlacementCoherent, rpgMobaResoudreRecherche, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle, rpgMobaReprendreActivationApresFlash } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('chercheuse-des-armes-ensevelies', 'scribe-des-feuillets', 'porteuse-de-cruches', 'dune-marchante', 'scalde-des-runes', 'bakunawa');

function partie() {
  const deck = Array(30).fill('chien-du-guet');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.premierTour = false; // Tests généraux hors tour d'ouverture.
  rpgChoisirCouleurMana(d, 'joueur', 'neige');
  return d;
}
function poser(d, side, id, lane, slot = 0) {
  d.tour = side; d[side].main = [id, 'chien-du-guet', 'chien-du-guet']; d[side].or = 100;
  d[side].manaChoixEnAttente = false; d.moba.creaturesJouees[side] = false;
  for (const color of Object.keys(d[side].mana)) d[side].mana[color] = 20;
  const n = retoursAuDeckInvocation(duelCardById(id), d, side);
  const r = rpgMobaJouerCreature(d, side, id, lane, slot, n ? { retourIds: Array(n).fill('chien-du-guet') } : {});
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`); r.entite.malInvocation = false; return r.entite;
}

test('Jarl : le champion reste obligatoire même si la cible est dans une autre voie', () => {
  const d = partie(); const jarl = poser(d, 'joueur', 'jarl-au-marteau-de-guerre', 'left');
  const allie = poser(d, 'joueur', 'chien-du-guet', 'right');
  const cible = poser(d, 'sorcier', 'chien-du-guet', 'left');
  d.tour = 'joueur'; d.sorcier.main = []; allie.atk = 1; jarl.atk = 10; cible.pv = 1; cible.def = 1;
  const choix = rpgMobaChoixActivation(d, 'joueur', jarl.id);
  assert.ok(choix.some(x => x.championId === jarl.id && x.cibleId === cible.id));
  assert.ok(choix.some(x => x.championId === allie.id && x.cibleId === cible.id), 'le champion et la cible peuvent être dans deux voies distinctes');
  const avant = JSON.stringify(d);
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', jarl.id, { cibleId: cible.id }).ok, false, 'le champion reste obligatoire');
  assert.equal(JSON.stringify(d), avant, 'un choix incomplet ne dépense rien');
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', jarl.id, { championId: allie.id, cibleId: cible.id }).ok);
  assert.ok(!d.sorcier.creatures.some(e => e.id === cible.id));
  assert.ok(rpgMobaPlacementCoherent(d)); assert.equal(jarl.activationUtiliseeMatch, true);
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', jarl.id), []);
});

test('Jarl : le centre partagé ouvre une réponse de capacité, puis le défi se résout au passage', () => {
  const d = partie(); assert.ok(mobaInfliger(d.moba, 'joueur', 'center', 15).conquered);
  const jarl = poser(d, 'joueur', 'jarl-au-marteau-de-guerre', 'center');
  const cible = poser(d, 'sorcier', 'chien-du-guet', 'right');
  poser(d, 'sorcier', 'sentinelle-du-brasier', 'left');
  d.tour = 'joueur'; d.sorcier.main = [];
  assert.ok(rpgMobaChoixActivation(d, 'joueur', jarl.id).some(x => x.championId === jarl.id && x.cibleId === cible.id));
  const r = rpgMobaActiverCapacite(d, 'joueur', jarl.id, { championId: jarl.id, cibleId: cible.id });
  assert.ok(r.ok); assert.equal(r.effetEnAttente, true); assert.equal(jarl.activationUtiliseeMatch, true);
  assert.ok(rpgMobaPasserEffetCreature(d, 'sorcier').ok);
  assert.ok(!d.sorcier.creatures.some(e => e.id === cible.id)); assert.ok(rpgMobaPlacementCoherent(d));
});

test('Chercheuse : arme du cimetière et porteur réels, protections et garde du Bâton', () => {
  const d = partie(); const source = poser(d, 'joueur', 'chercheuse-des-armes-ensevelies', 'left');
  const porteur = poser(d, 'joueur', 'chien-du-guet', 'right'); d.tour = 'joueur';
  d.joueur.cimetiere.push('javelot-du-beffroi', 'baton-des-citernes');
  const choix = rpgMobaChoixActivation(d, 'joueur', source.id);
  assert.ok(choix.some(x => x.cibleId === porteur.id && x.armeCarteId === 'javelot-du-beffroi'));
  assert.ok(choix.every(x => x.armeCarteId !== 'baton-des-citernes'));
  const avant = JSON.stringify(d);
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: porteur.id, armeCarteId: 'baton-des-citernes' }).ok, false);
  assert.equal(JSON.stringify(d), avant);
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: porteur.id, armeCarteId: 'javelot-du-beffroi' }).ok);
  assert.equal(porteur.arme?.carteId, 'javelot-du-beffroi');
  assert.ok(!d.joueur.cimetiere.includes('javelot-du-beffroi')); assert.ok(rpgMobaPlacementCoherent(d));
});

test('IA Conquête choisit une activation favorable sans muter le plateau', () => {
  const d = partie(); const cible = poser(d, 'joueur', 'chien-du-guet', 'left');
  const jarl = poser(d, 'sorcier', 'jarl-au-marteau-de-guerre', 'left'); d.tour = 'sorcier'; d.joueur.main = [];
  jarl.atk = 10; cible.pv = 1; cible.def = 1;
  const avant = JSON.stringify(d); const choix = rpgMobaChoisirActivationIA(d);
  assert.equal(JSON.stringify(d), avant); assert.equal(choix?.sourceId, jarl.id);
  assert.ok(rpgMobaActiverCapacite(d, 'sorcier', choix.sourceId, choix.choix).ok);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('Jarl : le défi annoncé survit au retrait de sa source avant résolution', () => {
  const d = partie(); const jarl = poser(d, 'joueur', 'jarl-au-marteau-de-guerre', 'left');
  const champion = poser(d, 'joueur', 'chien-du-guet', 'left', 1);
  const cible = poser(d, 'sorcier', 'chien-du-guet', 'left');
  d.tour = 'joueur'; d.sorcier.main = [];
  jarl.pv = 1; jarl.def = 1; champion.atk = 10; cible.pv = 1; cible.def = 1;
  const r = rpgMobaActiverCapacite(d, 'joueur', jarl.id, { championId: champion.id, cibleId: cible.id }, { differerResolution: true });
  assert.ok(r.ok); assert.equal(r.activationDifferee, true);
  d.joueur.creatures = d.joueur.creatures.filter(e => e.id !== jarl.id); mobaRetirer(d.moba, 'joueur', jarl.id);
  const reprise = rpgMobaReprendreActivationApresFlash(d);
  assert.ok(reprise.ok, JSON.stringify(reprise));
  assert.ok(!d.sorcier.creatures.some(e => e.id === cible.id));
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('pioche et défausse activées : la main garde son choix obligatoire', () => {
  const d = partie(); const source = poser(d, 'joueur', 'bakunawa', 'left');
  d.tour = 'joueur'; d.joueur.main = []; d.sorcier.main = [];
  const avant = d.joueur.deck.length;
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', source.id), [{ cibleId: null }]);
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null }).ok);
  assert.equal(d.joueur.deck.length, avant - 2); assert.equal(d.joueur.main.length, 2, 'Bakunawa pioche sans Lien');
  assert.equal(d.defausseEnAttente?.cote, 'joueur'); assert.equal(d.defausseEnAttente?.restant, 1);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('le Guetteur du beffroi pioche une seule carte', () => {
  const d = partie(); d.joueur.or = 10;
  const source = poser(d, 'joueur', 'guetteur-du-beffroi', 'left');
  d.tour = 'joueur'; d.joueur.main = [];
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', source.id), [{ cibleId: null }]);
  const avant = d.joueur.deck.length;
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null }).ok);
  assert.equal(d.joueur.deck.length, avant - 1); assert.equal(d.joueur.main.length, 1);
  assert.equal(source.activationRechargeToursRestants, 3);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('Le Scribe des feuillets peut encore gagner de l’or en Conquête', () => {
  const d = partie(); const source = poser(d, 'joueur', 'scribe-des-feuillets', 'left');
  d.tour = 'joueur'; const avant = d.joueur.or;
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', source.id), [{ cibleId: null }]);
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null }).ok);
  assert.equal(d.joueur.or, avant + 1);
});

test('Lettre de marque : prépare la prochaine arrivée et pioche une carte', () => {
  const d = partie(); const source = poser(d, 'joueur', 'le-chasseur-d-ocracoke', 'left');
  d.tour = 'joueur'; d.joueur.main = []; const avant = d.joueur.deck.length;
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null }).ok);
  assert.equal(d.joueur.deck.length, avant - 1); assert.equal(d.joueur.prochaineArriveeAbordage, true);
  assert.ok(rpgMobaPlacementCoherent(d));
});



test('Dune se sacrifie et blesse les adversaires de toutes les voies', () => {
  const d = partie(); const dune = poser(d, 'joueur', 'dune-marchante', 'left');
  const cible = poser(d, 'sorcier', 'chien-du-guet', 'left');
  const loin = poser(d, 'sorcier', 'chien-du-guet', 'right');
  const avant = [cible.pv, loin.pv];
  d.tour = 'joueur'; d.sorcier.main = [];
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', dune.id), [{ cibleId: null }]);
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', dune.id, { cibleId: null }).ok);
  if (d.effetCreatureEnAttente) assert.ok(rpgMobaPasserEffetCreature(d, 'sorcier').ok);
  assert.ok(!d.joueur.creatures.includes(dune));
  assert.deepEqual([cible.pv, loin.pv], avant.map(pv => pv - 1));
  assert.ok(rpgMobaPlacementCoherent(d));
});


test('Braisier : toute la rangée adverse, et dégâts à la voie de la source', () => {
  const d = partie(); const source = poser(d, 'joueur', 'braisier-du-souk', 'left');
  const cible = poser(d, 'sorcier', 'chien-du-guet', 'left'); cible.pv = 8; cible.pvMax = 8; cible.def = 8;
  const loin = poser(d, 'sorcier', 'chien-du-guet', 'right');
  d.tour = 'joueur'; d.sorcier.main = [];
  const droite = d.moba.lanes.find(v => v.id === 'right').hp.sorcier;
  const hp = d.moba.lanes.find(v => v.id === 'left').hp.sorcier;
  const [avant, autreVoie] = [cible.pv, loin.pv];
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null, zone: { forme: 'rangee-moba', camp: 'sorcier' } }).ok);
  assert.equal(cible.pv, avant - 1); assert.equal(loin.pv, autreVoie - 1);
  assert.equal(d.moba.lanes.find(v => v.id === 'right').hp.sorcier, droite);
  assert.equal(d.moba.lanes.find(v => v.id === 'left').hp.sorcier, hp - 1);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('Djinn des cendres : réanimation choisie dans une place valide', () => {
  const d = partie(); const source = poser(d, 'joueur', 'djinn-des-cendres-vengeresses', 'left');
  d.tour = 'joueur'; d.joueur.cimetiere = ['djinn-des-braises-voilees', 'chien-du-guet'];
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null }).ok);
  assert.equal(d.mobaRechercheEnAttente?.origine, 'activation');
  assert.equal(rpgMobaResoudreRecherche(d, 'joueur', 'chien-du-guet').ok, false);
  assert.ok(rpgMobaResoudreRecherche(d, 'joueur', 'djinn-des-braises-voilees').ok);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'djinn-des-braises-voilees'));
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('Scalde soigne tous les alliés et une voie active au choix', () => {
  const d = partie(); const source = poser(d, 'joueur', 'scalde-des-runes', 'left');
  const ami = poser(d, 'joueur', 'chien-du-guet', 'left', 1);
  const loin = poser(d, 'joueur', 'chien-du-guet', 'right');
  d.tour = 'joueur'; ami.pv = 1; loin.pv = 1;
  const voie = d.moba.lanes.find(v => v.id === 'left'); voie.hp.joueur -= 3;
  const pv = voie.hp.joueur;
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null, voieSoin: 'left' }).ok);
  assert.equal(ami.pv, 2); assert.equal(loin.pv, 2); assert.equal(voie.hp.joueur, pv + 2);
});

test('Lionne : activation vise une créature adverse de n’importe quelle voie, jamais un allié', () => {
  const d = partie(); const lionne = poser(d, 'joueur', 'lionne-du-midi-ardent', 'left');
  const ami = poser(d, 'joueur', 'chien-du-guet', 'left', 1);
  const proche = poser(d, 'sorcier', 'chien-du-guet', 'left'); proche.pv = 8; proche.pvMax = 8; proche.def = 8;
  const loin = poser(d, 'sorcier', 'chien-du-guet', 'right'); loin.pv = 8; loin.pvMax = 8; loin.def = 8;
  d.tour = 'joueur'; d.sorcier.main = [];
  const choix = rpgMobaChoixActivation(d, 'joueur', lionne.id);
  assert.ok(choix.some(c => c.cibleId === proche.id));
  assert.ok(choix.some(c => c.cibleId === loin.id), 'la cible ennemie peut être dans une autre voie');
  assert.ok(!choix.some(c => c.cibleId === ami.id), 'adversaireSeulement reste respecté');
  const pv = loin.pv;
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', lionne.id, { cibleId: loin.id }).ok);
  assert.equal(loin.pv, pv - 4);
  assert.equal(proche.pv, 8);
});

test('IA Conquête : les nouveaux effets ciblés et le Braisier sont évalués', () => {
  const d = partie(); const lionne = poser(d, 'sorcier', 'lionne-du-midi-ardent', 'left');
  const cible = poser(d, 'joueur', 'chien-du-guet', 'left');
  d.tour = 'sorcier'; d.joueur.main = []; cible.pv = 1;
  const choix = rpgMobaChoisirActivationIA(d);
  assert.equal(choix?.sourceId, lionne.id); assert.equal(choix?.choix.cibleId, cible.id);
  assert.ok(rpgMobaActiverCapacite(d, 'sorcier', lionne.id, choix.choix).ok);
  const d2 = partie(); const braisier = poser(d2, 'sorcier', 'braisier-du-souk', 'left'); d2.tour = 'sorcier';
  const choix2 = rpgMobaChoisirActivationIA(d2);
  assert.equal(choix2?.sourceId, braisier.id);
});

test('Veilleuse des citernes : choix des trois cartes en Conquête', () => {
  const d = partie(); const source = poser(d, 'joueur', 'veilleuse-des-citernes', 'left');
  d.tour = 'joueur'; d.joueur.deck = ['chien-du-guet', 'gerboise-des-ruines', 'porteuse-de-cruches', 'pilote-de-la-carreira'];
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null }).ok);
  assert.equal(d.mobaRechercheEnAttente?.origine, 'activation');
  assert.ok(rpgMobaResoudreRecherche(d, 'joueur', 'porteuse-de-cruches').ok);
  assert.deepEqual(d.joueur.deck, ['gerboise-des-ruines', 'pilote-de-la-carreira', 'chien-du-guet']);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'porteuse-de-cruches'));
  assert.ok(rpgMobaPlacementCoherent(d));
});


for (const [jet, gele] of [[.159, true], [.16, false]]) test(`Archère Conquête : seuil de gel ${jet}`, () => {
  const d = partie(); const a = poser(d, 'joueur', 'archere-viking-du-givre', 'left');
  const cible = poser(d, 'sorcier', 'chien-du-guet', 'left');
  d.tour = 'joueur'; d.sorcier.main = []; a.ready = true; cible.pv = 8; cible.pvMax = 8; cible.def = 8;
  const jets = [jet]; rpgReglerHasard(d, () => jets.shift() ?? .9);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, cible.id).ok);
  assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, 'joueur').ok);
  assert.equal(cible.gelToursRestants > 0, gele);
});

test('Vampire : trois dégâts ciblés traversent les voies et un identifiant invalide ne paie pas', () => {
  const d = partie(); const vampire = poser(d, 'joueur', 'vampire-des-braises', 'left');
  const proche = poser(d, 'sorcier', 'chien-du-guet', 'left'); proche.pv = 8; proche.pvMax = 8; proche.def = 8;
  const loin = poser(d, 'sorcier', 'chien-du-guet', 'right'); loin.pv = 8; loin.pvMax = 8; loin.def = 8;
  d.tour = 'joueur'; d.sorcier.main = [];
  const choix = rpgMobaChoixActivation(d, 'joueur', vampire.id);
  assert.ok(choix.some(c => c.cibleId === proche.id));
  assert.ok(choix.some(c => c.cibleId === loin.id));
  const avant = JSON.stringify(d);
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', vampire.id, { cibleId: 'creature-absente' }).ok, false);
  assert.equal(JSON.stringify(d), avant);
  const res = rpgMobaActiverCapacite(d, 'joueur', vampire.id, { cibleId: loin.id });
  assert.ok(res.ok); assert.equal(vampire.activationUtiliseeMatch, true);
  assert.equal(proche.pv, 8); assert.equal(loin.pv, 5);
  assert.ok(rpgMobaPlacementCoherent(d));
});

test('Scalde : choix obligatoire, une autre voie peut être soignée et l’IA la privilégie', () => {
  const d = partie(); const source = poser(d, 'sorcier', 'scalde-des-runes', 'left'); d.tour = 'sorcier';
  const droite = d.moba.lanes.find(l => l.id === 'right'); droite.hp.sorcier -= 3;
  const avant = JSON.stringify(d);
  assert.equal(rpgMobaActiverCapacite(d, 'sorcier', source.id, { cibleId: null, voieSoin: 'invalide' }).ok, false);
  assert.equal(JSON.stringify(d), avant);
  const choix = rpgMobaChoisirActivationIA(d);
  assert.equal(choix?.sourceId, source.id); assert.equal(choix?.choix.voieSoin, 'right');
  assert.ok(rpgMobaActiverCapacite(d, 'sorcier', source.id, choix.choix).ok);
  assert.equal(droite.hp.sorcier, 19);
});

test('cinématique : le Scalde vise la voie choisie et non sa propre voie', async () => {
  const { rpgMobaProjectiles } = await import('../src/games/rpgMobaCinematiques.js');
  const d = partie(); const source = poser(d, 'joueur', 'scalde-des-runes', 'left');
  d.tour = 'joueur'; d.sorcier.main = [];
  d.moba.lanes.find(v => v.id === 'right').hp.joueur -= 3;
  const seq = d.combatAnimationSeq ?? 0;
  const rect = (left, top) => ({ left, top, width: 20, height: 20 });
  const avant = { animationSeq: seq, cartes: [{ entityId: source.id, laneId: 'left', side: 'joueur', slot: 0 }],
    positions: { cases: { 'left:joueur:0': rect(0, 0) }, voies: { '@moba:left:joueur': rect(100, 0), '@moba:right:joueur': rect(200, 0) } } };
  assert.ok(rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: null, voieSoin: 'right' }).ok);
  const soin = rpgMobaProjectiles(avant, d).find(e => e.variante === 'soin' && e.cibleSorcier);
  assert.ok(soin); assert.equal(soin.dx, 200);
});

test('cinématique : un projectile de dégâts suit la cible en Conquête', () => {
  const d = partie(); const source = poser(d, 'joueur', 'vampire-des-braises', 'left');
  const cible = poser(d, 'sorcier', 'chien-du-guet', 'left'); d.tour = 'joueur'; d.sorcier.main = [];
  const seq = d.combatAnimationSeq ?? 0;
  const res = rpgMobaActiverCapacite(d, 'joueur', source.id, { cibleId: cible.id });
  assert.ok(res.ok, JSON.stringify(res));
  assert.ok(d.combatAnimations.some(e => e.id > seq && e.type === 'projectile-combat' && e.cible?.entiteId === cible.id));
});
