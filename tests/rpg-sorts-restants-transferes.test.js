import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { RPG_ASSOCIATIONS_SORTS, RPG_SORTS_SANS_PORTEUR } from '../src/games/rpgAssociationsSorts.js';
import { RPG_DUEL_CARDS, RPG_MAGIE_CARDS, cardById, magieById, rpgValiderDeck } from '../src/games/rpgCards.js';
import { sortTransfere } from '../src/games/rpgSortsTransferes.js';
import { RPG_DECKS_DEBUTANTS } from '../src/games/rpgDecksDebutants.js';
import { RPG_DECKS_THEMATIQUES } from '../src/games/rpgDecksThematiques.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { normaliserDeckMaison, reparerDeckHorsStock } from '../src/games/rpgDeckBuilder.js';
import { normaliserCollection, collectionJoueur, acquisVide, figerAcquisitions } from '../src/games/rpgCollection.js';
import { rpgBlesserCreature, rpgActiverCapacite, rpgCiblesActivationLegales, rpgPeutActiverCapacite } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaChoixActivation, rpgMobaActiverCapacite, rpgMobaValiderDeck } from '../src/games/rpgMobaLocal.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { prixCarteDirecte } from '../src/games/rpgSoukDirect.js';
import { RPG_TUTORIELS, cartesDeLaLecon, preparerDuelTutoriel } from '../src/games/rpgTutorial.js';
import { RPG_STORY_DECKS } from '../src/games/rpgStoryTours.js';
import { rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';
import { mobaRetirer } from '../src/games/rpgMoba.js';
import { texteActivation } from '../src/games/rpgActivationTexte.js';

import { partieTransfert } from './helpers/rpgTransferts.js';

test('aucun sort jouable ; les 42 fiches, associations et illustrations restent lisibles', () => {
  assert.equal(Object.keys(RPG_ASSOCIATIONS_SORTS).length,31);
  assert.equal(Object.keys(RPG_SORTS_SANS_PORTEUR).length,11);
  assert.deepEqual(RPG_MAGIE_CARDS,[]);
  assert.equal(RPG_DUEL_CARDS.some(c=>c.kind==='magie'),false);
  for(const [id,porteur]of Object.entries(RPG_ASSOCIATIONS_SORTS)){
    assert.ok(sortTransfere(id)); assert.ok(magieById(id)); assert.ok(cardById(id));
    assert.equal(carteAuVivier(id),false); assert.equal(prixCarteDirecte(id),null);
    assert.equal(MOBA_CARTES_AUTORISEES.includes(id),false);
    const c=cardById(porteur); assert.equal(c.activation.sortAssocie,id); assert.ok(texteActivation(c));
    if(id === 'grand-hiver') assert.equal(c.activation.effet.amount,3, 'Kagutsuchi conserve son effet renforcé');
    else if(id === 'rapport-du-greffier') assert.deepEqual(c.activation.effet,{type:'pioche',amount:1}, 'Guetteur rééquilibré : une carte');
    else if (id === 'effacement-des-faibles') assert.equal(c.activation.effet.type,'poison');
    else if (id === 'les-feuillets') assert.deepEqual(c.activation.effet,{type:'reanimation',coutMax:2,mortesCeTour:true,toutes:true,automatique:true});
    else if (id === 'la-grande-pesee') assert.deepEqual(c.activation.effet,{type:'reanimation'});
    else if (id === 'brume-du-fjord') { const { gelChance, ...effet } = magieById(id).effet; assert.ok(gelChance); assert.deepEqual(c.activation.effet,effet, 'Vigie à distance : sans chance de geler'); }
    else assert.deepEqual(c.activation.effet,magieById(id).effet, `${id} : effet, durées et valeurs d’origine`);
    assert.equal(c.activation.prixPv ?? 0,id === 'la-grande-pesee' ? 0 : magieById(id).prixPv ?? 0);
    const path=cardArt(id).split('?')[0].replace(/^\//,'');
    assert.ok(existsSync(new URL(`../public/${path}`,import.meta.url)), `${id} : illustration conservée`);
  }
});
test('les listes de départ et thématiques restent légales, vingt cartes et sans sorts', () => {
  for(const deck of [...RPG_DECKS_DEBUTANTS,...RPG_DECKS_THEMATIQUES]){
    assert.equal(deck.cardIds.length,20,deck.id); assert.ok(deck.cardIds.every(id=>!sortTransfere(id)),deck.id);
    assert.ok(rpgValiderDeck(deck.cardIds).ok,deck.id);
    assert.ok(rpgMobaValiderDeck(deck).ok,deck.id);
    assert.equal(deck.cardIds.filter(id=>cardById(id).kind==='arme').length,2,deck.id);
  }
});
test('anciens decks et acquisitions conservés, aucune migration silencieuse', () => {
  const ids=['rapport-du-greffier',...RPG_DECKS_DEBUTANTS[0].cardIds.slice(1)];
  const saved=normaliserDeckMaison({id:'maison-test',nom:'Personnel',cardIds:ids});
  assert.deepEqual(saved.cardIds,ids);
  const stock=RPG_DUEL_CARDS.map(c=>c.id);
  assert.deepEqual(reparerDeckHorsStock(ids,stock).cardIds,ids);
  assert.equal(reparerDeckHorsStock(ids,stock).modifie,false);
  assert.ok(normaliserCollection(['rapport-du-greffier']).includes('rapport-du-greffier'));
  assert.equal(rpgValiderDeck(ids).ok,false);
});
for(const mode of ['classique','pvp','moba'])for(const side of ['joueur','sorcier'])for(const [sort,id]of Object.entries(RPG_ASSOCIATIONS_SORTS)){
  test(`${mode} ${side} : ${sort} porté par ${id}`,()=>{
    const {d,source,allie}=partieTransfert(mode,side,id);
    if (id === 'maitre-des-hieroglyphes') {
      rpgBlesserCreature(d,side,allie.id,100);
      if (d.moba) mobaRetirer(d.moba,side,allie.id);
    }
    const a=cardById(id).activation;
    assert.ok(rpgPeutActiverCapacite(d,side,source.id),JSON.stringify({sort,act:a,deck:d[side].deck}));
    const cibles=rpgCiblesActivationLegales(d,side,source.id)??[];
    let choix={cibleId:a.cible==='aucune'?null:cibles[0]};
    if(a.effet.type==='combat')choix.championId=source.id;
    if(a.effet.type==='equiper-cimetiere')choix.armeCarteId='javelot-du-beffroi';
    let r;
    if(mode==='moba'){
      const propositions=rpgMobaChoixActivation(d,side,source.id);
      assert.ok(propositions.length,JSON.stringify({sort,act:a,cibles}));
      r=rpgMobaActiverCapacite(d,side,source.id,propositions[0]);
    } else if(mode==='pvp') r=rpgPvpAppliquer(d,side,{type:'activer',capacite:true,entiteId:source.id,cibleId:choix.cibleId,options:choix,championId:choix.championId,armeCarteId:choix.armeCarteId});
    else r=rpgActiverCapacite(d,side,source.id,choix.cibleId,choix);
    assert.ok(r.ok,JSON.stringify(r));
    assert.equal(source.activationRechargeToursRestants,3);
    assert.equal(source.ready,false);
  });
}

test('campagne et leçons ne réintroduisent aucun sort retiré', () => {
  for(const [id,cartes] of Object.entries(RPG_STORY_DECKS)) {
    assert.equal(cartes.length,20,id); assert.ok(cartes.every(id=>!sortTransfere(id)),id);
    assert.ok(rpgValiderDeck(cartes).ok,id);
  }
  for(const lecon of RPG_TUTORIELS) assert.ok(cartesDeLaLecon(lecon).every(id=>!sortTransfere(id)),lecon.id);
  const d=preparerDuelTutoriel(rpgNouveauDuel({joueurDeck:[],sorcierDeck:[],rng:()=>.99}),'maree-des-abysses');
  assert.deepEqual(d.joueur.creatures.map(e=>e.carteId),['sorcier-du-ressac-noir','scalde-des-runes','veilleur-des-citernes']);
  assert.ok(d.joueur.creatures.every(e=>rpgPeutActiverCapacite(d,'joueur',e.id)));
  assert.ok(d.sorcier.creatures.some(e=>e.carteId==='vipere-de-verre'));
});

test('une ancienne dotation conserve ses sorts communs ; un nouveau coffret reste limité à ses cartes', () => {
  const historique=collectionJoueur({coffret:null,acquis:acquisVide(),distante:[],souk:[]});
  for(const id of Object.keys({...RPG_ASSOCIATIONS_SORTS,...RPG_SORTS_SANS_PORTEUR}).filter(id=>['commune','inhabituelle'].includes(cardById(id).rarity))) assert.ok(historique.includes(id),id);
  const neuf=collectionJoueur({coffret:{cardIds:['chien-du-guet']},acquis:acquisVide(),distante:[],souk:[]});
  assert.deepEqual(neuf,['chien-du-guet']);
  const gele=figerAcquisitions({acquis:acquisVide(),progression:{etagesVaincus:['corbeau-3']}});
  assert.ok(gele.cartes.includes('neige-noire'));
});

for(const id of Object.values(RPG_ASSOCIATIONS_SORTS)) test(`Conquête : ${id} peut réellement entrer depuis la main`,()=>{
  const {d,source}=partieTransfert('moba','joueur',id);
  d.joueur.creatures=d.joueur.creatures.filter(e=>e.id!==source.id);mobaRetirer(d.moba,'joueur',source.id);
  d.joueur.main=[id];
  const r=rpgMobaJouerCreature(d,'joueur',id,'left',0);
  assert.ok(r.ok,JSON.stringify(r));
});
