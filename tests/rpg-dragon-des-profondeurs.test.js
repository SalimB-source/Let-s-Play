import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { cardById } from '../src/games/rpgCards.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { texteActivation, texteActivationCourte } from '../src/games/rpgActivationTexte.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { choisirSourceContreIA } from '../src/games/rpgAI.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgEffetsReponseDisponibles, rpgActiverEffetReponse, rpgActiverCapacite, rpgLancerMagie, rpgPeutActiverCapacite } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverEffetReponse, rpgMobaLancerMagie, rpgMobaActiverCapacite, rpgMobaPlacementCoherent, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';
const ID = 'dragon-des-profondeurs';
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['eau', 'braise'], sorcierCouleurs: ['eau', 'braise'], rng: () => .99 });
  Object.assign(d, { tour: side, numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  return d;
}
function poser(d, side, id) {
  d.tour = side;
  const retourIds = Array(retoursAuDeckInvocation(cardById(id), d, side)).fill('chien-du-guet');
  d[side].main.push(id, ...retourIds);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', 0, { retourIds }) : rpgJouerCreature(d, side, id, null, { retourIds });
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function repondre(d, mode, side, e) {
  return mode === 'Conquête' ? rpgMobaActiverEffetReponse(d, side, e.id)
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'activer-reponse', entiteId: e.id })
      : rpgActiverEffetReponse(d, side, e.id);
}
test('catalogue, texte complet, illustration et Conquête', () => {
  const c = cardById(ID);
  assert.deepEqual([c.element, c.atk, c.def, c.cost, c.envol], ['eau', 5, 5, 6, true]);
  assert.match(c.typeLine, /Dragon/);
  assert.match(texteActivation(c), /Recharge pendant trois tours de son camp\./);
  assert.ok(carteAuVivier(ID)); assert.ok(MOBA_CARTES_AUTORISEES.includes(ID));
  assert.match(cardArt(ID), /dragon-des-profondeurs\.jpg/);
  const file = new URL(`../public/cards/${ID}.jpg`, import.meta.url);
  assert.ok(existsSync(file)); assert.ok(statSync(file).size < 260 * 1024);
  for (const texte of [texteActivation(c), texteActivationCourte(c)]) assert.match(texte, /sort ou un effet de créature adverse qui cible spécifiquement cette créature/);
});
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : contre un vrai sort ciblé dès son arrivée, puis recharge`, () => {
    const d = partie(mode, side), e = poser(d, side, ID), adv = autre(side);
    assert.equal(rpgPeutActiverCapacite(d, side, e.id), false);
    d.tour = adv; d[adv].main = ['courant-de-retour'];
    if (d.moba) assert.ok(rpgMobaLancerMagie(d, adv, 'courant-de-retour', e.id, null, null, { ouvrirReponse: true }).ok);
    else { d.annonce = { cote: adv, carteId: 'courant-de-retour', cibleId: e.id }; d.fenetreReponse = true; }
    assert.equal(choisirSourceContreIA(d, side)?.id, e.id);
    assert.ok(repondre(d, mode, side, e).ok);
    assert.equal(e.pv, 5); assert.ok(e.activationUtiliseeMatch);
    assert.ok(d[adv].cimetiere.includes('courant-de-retour'));
    assert.equal(repondre(d, mode, side, e).ok, false);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${side} : annule une vraie activation sans détruire sa source`, () => {
    const d = partie(mode, side), e = poser(d, side, ID), adv = autre(side);
    const source = poser(d, adv, 'vampire-des-braises'); source.malInvocation = false;
    const r = d.moba ? rpgMobaActiverCapacite(d, adv, source.id, { cibleId: e.id }) : rpgActiverCapacite(d, adv, source.id, e.id, { attendreReponse: true });
    assert.ok(r.effetEnAttente, JSON.stringify(r));
    assert.ok(repondre(d, mode, side, e).ok); assert.equal(d.effetCreatureEnAttente, null);
    assert.equal(e.pv, 5); assert.ok(d[adv].creatures.includes(source));
  });
  for (const [type, carteId] of [['activation', 'vampire-des-braises'], ['arrivee', 'vipere-de-verre'], ['destruction', 'ghul-des-cendres']]) test(`${mode} ${side} : effet ${type} directement ciblé`, () => {
    const d = partie(mode, side), e = poser(d, side, ID);
    d.tour = autre(side); d.fenetreReponse = true;
    d.effetCreatureEnAttente = { cote: autre(side), carteId, entiteId: 'source-sortie', type, cibleId: e.id };
    assert.ok(repondre(d, mode, side, e).ok); assert.equal(e.pv, 5);
  });
  for (const restriction of ['autre-cible', 'zone', 'sans-cible', 'allie', 'etourdi', 'utilise', 'mort', 'creature-annoncee']) test(`${mode} ${side} : refuse ${restriction} sans mutation`, () => {
    const d = partie(mode, side), e = poser(d, side, ID);
    d.fenetreReponse = true; d.tour = autre(side);
    const annonce = { cote: autre(side), carteId: 'courant-de-retour', cibleId: e.id };
    if (restriction === 'autre-cible') annonce.cibleId = 'autre';
    if (restriction === 'zone') annonce.carteId = 'tempete-de-sable';
    if (restriction === 'sans-cible') annonce.cibleId = null;
    if (restriction === 'allie') annonce.cote = side;
    if (restriction === 'etourdi') e.etourdissementToursRestants = 1;
    if (restriction === 'utilise') e.activationUtiliseeMatch = true;
    if (restriction === 'mort') e.pv = 0;
    if (restriction === 'creature-annoncee') annonce.carteId = 'chien-du-guet';
    d.annonce = annonce; if (d.moba) d.mobaSortEnAttente = annonce;
    const avant = JSON.stringify(d);
    assert.deepEqual(rpgEffetsReponseDisponibles(d, side), []);
    assert.equal(repondre(d, mode, side, e).ok, false); assert.equal(JSON.stringify(d), avant);
  });
}
for (const side of ['joueur', 'sorcier']) test(`solo ${side} : la réponse automatique conserve la cible annoncée`, () => {
  const d = partie('Duel', side), e = poser(d, side, ID), adv = autre(side);
  d.pvp = false; d.tour = adv; d[adv].main = ['courant-de-retour'];
  const r = rpgLancerMagie(d, adv, 'courant-de-retour', e.id);
  assert.ok(r.contre, JSON.stringify(r)); assert.equal(e.pv, 5); assert.ok(e.activationUtiliseeMatch);
});
for (const champ of ['cibleSecondaireId', 'cibleAllieeId']) test(`un sort à deux cibles vise aussi personnellement sa ${champ}`, () => {
  const d = partie('Duel', 'joueur'), e = poser(d, 'joueur', ID);
  d.tour = 'sorcier'; d.fenetreReponse = true; d.sorcier.main = ['feux-de-kitsune'];
  d.annonce = { cote: 'sorcier', carteId: 'feux-de-kitsune', cibleId: 'autre', [champ]: e.id };
  const copie = JSON.parse(JSON.stringify(d));
  assert.equal(rpgEffetsReponseDisponibles(copie, 'joueur')[0]?.id, e.id);
  assert.ok(rpgActiverEffetReponse(copie, 'joueur', e.id).ok);
});
for (const carteId of ['momie-de-lin', 'dragon-du-brasier']) test(`une activation de zone (${carteId}) ne déclenche pas le déni`, () => {
  const d = partie('Duel', 'joueur'), e = poser(d, 'joueur', ID);
  d.fenetreReponse = true;
  d.effetCreatureEnAttente = { cote: 'sorcier', carteId, type: 'activation', cibleId: e.id, sourceActivation: { carteId, niveauEvolution: 1 } };
  assert.equal(rpgActiverEffetReponse(d, 'joueur', e.id).ok, false);
});
