import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById, armeById } from '../src/games/rpgCards.js';
import { zoneFormeCarte } from '../src/games/rpgZoneCartes.js';
import { casesDeZone, zoneDepuisAncre } from '../src/games/rpgZones.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgJouerArme, rpgAttaquerSorcier } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(moba = false) {
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), pvp: true, lignes: !moba, modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { main: [], deck: [], or: 100, manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, emplacement, carteId = 'chien-du-guet') {
  d.tour = cote; d[cote].main.push(carteId); d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', emplacement) : rpgJouerCreature(d, cote, carteId, null, { emplacement });
  assert.ok(r.ok, JSON.stringify(r));
  return r.entite;
}
/** Les tempêtes ne se lancent plus de la main : la créature qui les porte les active. */
const PORTEURS = { 'tempete-de-sable': 'faucon-du-zenith', 'tempete-de-foudre-et-de-givre': 'gardien-du-croissant-givre' };
function lancer(d, cote, carteId, zone, pvp = false) {
  const source = d[cote].creatures.find(e => e.carteId === PORTEURS[carteId]) ?? poser(d, cote, 7, PORTEURS[carteId]);
  Object.assign(source, { ready: true, malInvocation: false, interditePremierTour: false });
  d.tour = cote;
  return pvp ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, zone })
    : rpgActiverCapacite(d, cote, source.id, null, { zone });
}

test('les fiches et la géométrie décrivent une rangée au choix', () => {
  for (const id of ['tempete-de-sable', 'tempete-de-foudre-et-de-givre']) {
    assert.equal(zoneFormeCarte(id), 'rangee');
    assert.match(effetsDetailles(cardById(id)).texte, /rangée (adverse )?au choix/);
  }
  assert.equal(casesDeZone(zoneDepuisAncre('rangee', 'sorcier', 3)).length, 4);
});

for (const cote of ['joueur', 'sorcier']) for (const pvp of [false, true]) {
  const mode = `${pvp ? 'protocole PvP' : 'moteur'}, ${cote}`;
  for (const ligne of ['front', 'fond']) for (const carteId of ['tempete-de-sable', 'tempete-de-foudre-et-de-givre'])
    test(`${carteId} : toute la rangée choisie, rien d’autre (${mode}, ${ligne})`, () => {
      const d = partie(), adv = autre(cote);
      const front = [0, 1, 2, 3].map(i => poser(d, adv, i));
      const fond = [4, 5].map(i => poser(d, adv, i, 'ashigaru-des-braises'));
      const allie = poser(d, cote, 1);
      for (const e of [...front, ...fond, allie]) e.pv = e.pvMax = e.def = 10;
      assert.ok(lancer(d, cote, carteId, { forme: 'rangee', camp: adv, ligne }, pvp).ok);
      // La Tempête de sable profite du Lien de son Faucon : 4 au lieu de 3.
      const reste = carteId === 'tempete-de-sable' ? 6 : 7;
      for (const e of front) assert.equal(e.pv, ligne === 'front' ? reste : 10);
      for (const e of fond) assert.equal(e.pv, ligne === 'fond' ? reste : 10);
      assert.equal(allie.pv, 10);
      if (carteId === 'tempete-de-foudre-et-de-givre') {
        const animation = d.combatAnimations.findLast(a => a.type === 'foudre-activation');
        assert.deepEqual([...animation.cibles].sort(), (ligne === 'front' ? front : fond).map(e => e.id).sort());
        if (pvp) assert.ok(rpgPvpVue(d, cote).combatAnimations.some(a => a.type === 'foudre-activation'));
      }
    });
}

for (const forme of [{ forme: 'carre', camp: 'sorcier', colonne: 0 }, { forme: 'colonne', colonne: 0 }])
  for (const carteId of ['tempete-de-sable', 'tempete-de-foudre-et-de-givre']) test(`${carteId} : la forme ${forme.forme} est refusée sans dépenser la capacité`, () => {
    const d = partie();
    const r = lancer(d, 'joueur', carteId, forme);
    assert.equal(r.ok, false); assert.equal(r.raison, 'zone');
    assert.ok(!d.joueur.creatures[0].activationUtiliseeMatch);
  });

test('Takouba : seulement +2/+2, aucun déclencheur ni capacité activée', () => {
  const c = armeById('takouba-de-tin-hinan');
  assert.deepEqual(c.bonus, { atk: 2, def: 2 });
  for (const cle of ['activation', 'porteurAttaque', 'porteurBlesse', 'porteurBlesseCreature', 'porteurBlesseSorcier']) assert.equal(c[cle], undefined, cle);
  assert.doesNotMatch(effetsDetailles(c).texte, /pioch|chien|jeton/i);
  assert.equal(c.cost, 4); assert.equal(c.porteeArme, 'melee');
});

for (const moba of [false, true]) for (const cote of ['joueur', 'sorcier']) test(`Takouba : blesser une créature ne pioche plus (${moba ? 'Conquête' : 'Duel'}, ${cote})`, () => {
  const d = partie(moba), porteur = poser(d, cote, 0), cible = poser(d, autre(cote), 0);
  d.tour = cote; d[cote].main = ['takouba-de-tin-hinan']; d[cote].deck = ['rapport-du-greffier'];
  const avant = { atk: porteur.atk, def: porteur.def };
  const r = moba ? rpgMobaJouerArme(d, cote, 'takouba-de-tin-hinan', porteur.id) : rpgJouerArme(d, cote, 'takouba-de-tin-hinan', porteur.id);
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(porteur.atk, avant.atk + 2); assert.equal(porteur.def, avant.def + 2);
  porteur.ready = true; porteur.malInvocation = false; porteur.interditePremierTour = false;
  cible.pv = cible.pvMax = cible.def = 20;
  const attaque = moba ? rpgMobaDeclarerAttaqueIndividuelle(d, cote, porteur.id, cible.id, 'left') : rpgDeclarerAttaqueIndividuelleClassique(d, cote, porteur.id, cible.id);
  assert.ok(attaque.ok, JSON.stringify(attaque));
  assert.ok((moba ? rpgMobaResoudreAttaqueIndividuelle(d, cote) : rpgResoudreAttaqueIndividuelleClassique(d, cote)).ok);
  assert.ok(cible.pv < 20);
  assert.deepEqual(d[cote].deck, ['rapport-du-greffier']); assert.deepEqual(d[cote].main, []);
});

for (const cote of ['joueur', 'sorcier']) test(`Takouba : toucher le sorcier ne crée plus de Chien de sable (${cote})`, () => {
  const d = partie(), e = poser(d, cote, 0);
  d.tour = cote; d[cote].main = ['takouba-de-tin-hinan'];
  assert.ok(rpgJouerArme(d, cote, 'takouba-de-tin-hinan', e.id).ok);
  e.ready = true; e.malInvocation = false; e.interditePremierTour = false;
  const pv = d[autre(cote)].pv;
  const r = rpgAttaquerSorcier(d, cote, e.id); assert.ok(r.ok, JSON.stringify(r));
  assert.ok(d[autre(cote)].pv < pv);
  assert.equal(d[cote].creatures.length, 1);
  assert.equal(d[cote].creatures.some(c => c.carteId === 'chien-de-sable'), false);
});

for (const cote of ['joueur', 'sorcier']) test(`Sable : la ligne du fond est ciblable sans atteindre le front (${cote})`, () => {
  const d = partie(), adv = autre(cote);
  const front = poser(d, adv, 0);
  const fond = [4, 5, 6, 7].map(i => poser(d, adv, i, 'ashigaru-des-braises'));
  for (const e of [front, ...fond]) e.pv = e.pvMax = e.def = 10;
  assert.ok(lancer(d, cote, 'tempete-de-sable', { forme: 'rangee', camp: adv, ligne: 'fond' }).ok);
  assert.equal(front.pv, 10); assert.deepEqual(fond.map(e => e.pv), [6, 6, 6, 6]);
});

test('Foudre : une mort conserve son éclair, l’autre rangée reste intacte', () => {
  const d = partie(), e = poser(d, 'sorcier', 0), horsZone = poser(d, 'sorcier', 5, 'ashigaru-des-braises');
  const pv = horsZone.pv;
  assert.ok(lancer(d, 'joueur', 'tempete-de-foudre-et-de-givre', { forme: 'rangee', camp: 'sorcier', ligne: 'front' }).ok);
  assert.ok(!d.sorcier.creatures.includes(e)); assert.equal(horsZone.pv, pv);
  assert.deepEqual(d.combatAnimations.findLast(a => a.type === 'foudre-activation').cibles, [e.id]);
});

test('Foudre : une rangée vide ne dévie pas les dégâts vers l’autre', () => {
  const d = partie(), e = poser(d, 'sorcier', 0), pv = e.pv;
  assert.ok(lancer(d, 'joueur', 'tempete-de-foudre-et-de-givre', { forme: 'rangee', camp: 'sorcier', ligne: 'fond' }).ok);
  assert.equal(e.pv, pv);
  assert.ok(!d.combatAnimations.some(a => a.type === 'foudre-activation'));
});

for (const cote of ['joueur', 'sorcier']) test(`Conquête : la Takouba ne crée pas de Chien en touchant une voie (${cote})`, () => {
  const d = partie(true), e = poser(d, cote, 0);
  d.tour = cote; d[cote].main = ['takouba-de-tin-hinan'];
  assert.ok(rpgMobaJouerArme(d, cote, 'takouba-de-tin-hinan', e.id).ok);
  e.ready = true; e.malInvocation = false; e.interditePremierTour = false;
  const voie = d.moba.lanes.find(l => l.id === 'left'), pv = voie.hp[autre(cote)];
  const r = rpgMobaDeclarerAttaqueIndividuelle(d, cote, e.id, null, 'left');
  assert.ok(r.ok, JSON.stringify(r));
  assert.ok(rpgMobaResoudreAttaqueIndividuelle(d, cote).ok);
  assert.ok(voie.hp[autre(cote)] < pv);
  assert.equal(d[cote].creatures.length, 1);
});
