import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgMulligan, rpgDemarrerManaEssai, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgMobaJouerCreature, rpgMobaPeutEmbuscade, rpgMobaDeclarerAttaque, rpgMobaLancerAttaque, rpgMobaPasserCreature, rpgMobaLancerMagie, rpgMobaPasserSort, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import {rpgMobaChoisirEmbuscadeIA} from '../src/games/rpgMobaAI.js';
import { rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
const id='tojiro-le-pourfendeur';
function partie(actif, plein=false){
 const deck=Array(30).fill('ashigaru-des-braises'); const d=rpgMobaNouveauDuel({joueurDeck:deck,sorcierDeck:deck,rng:()=>.5});
 assert.ok(rpgMulligan(d,'joueur',[]).ok&&rpgMulligan(d,'sorcier',[]).ok&&rpgDemarrerManaEssai(d).ok);
 const defenseur=actif==='joueur'?'sorcier':'joueur';if(d.tour!==defenseur)rpgFinDeTour(d);
 d[defenseur].main=['gardienne-des-portes-de-sable'];d[defenseur].mana.sable=20;
 const victime=rpgMobaJouerCreature(d,defenseur,'gardienne-des-portes-de-sable','left',0).entite;assert.ok(victime);
 if(plein) for(const [lane,slot] of [['left',1],['center',0],['right',0],['right',1]]) {rpgFinDeTour(d);rpgFinDeTour(d);d[defenseur].main.push('gardienne-des-portes-de-sable');assert.ok(rpgMobaJouerCreature(d,defenseur,'gardienne-des-portes-de-sable',lane,slot).entite);}
 rpgFinDeTour(d);assert.equal(d.tour,actif);
 d[actif].main=['djinn-du-dernier-brasier'];d[actif].mana.braise=20;
 // Le Djinn éphémère est conservé pour préparer une menace à un tour ultérieur.
 const djinn=rpgMobaJouerCreature(d,actif,'djinn-du-dernier-brasier','left',0).entite;assert.ok(djinn);djinn.detruireFinDuTour=false;rpgFinDeTour(d);rpgFinDeTour(d);djinn.ready=true;
 d[defenseur].main=[id,'sabre-maudit'];d[defenseur].mana.tenebres=20;d[defenseur].mana.braise=20;d[actif].mana.braise=20;
 return {d,defenseur,victime,djinn};
}
for (const actif of ['joueur']) for (const fenetre of ['combat', 'creature', 'fin']) {
 test(`Tojiro refusé pendant ${fenetre} adverse, sans paiement ni sacrifice (${actif})`, () => {
  const {d, defenseur, victime, djinn} = partie(actif);
  if (fenetre === 'combat') assert.ok(rpgMobaDeclarerAttaque(d, actif, [djinn.id], {[djinn.id]: victime.id}).ok);
  if (fenetre === 'sort') { d[actif].main = ['tempete-de-sable']; assert.ok(rpgMobaLancerMagie(d, actif, 'tempete-de-sable', null, 'right', null, {ouvrirReponse:true}).sortEnAttente); }
  if (fenetre === 'creature') { d[actif].main = ['ashigaru-des-braises']; assert.ok(rpgMobaJouerCreature(d, actif, 'ashigaru-des-braises', 'right', 0, {ouvrirReponse:true}).creatureEnAttente); }
  if (fenetre === 'fin') { d[actif].main = []; assert.ok(rpgMobaTerminerTour(d, actif).ok); }
  const before = JSON.stringify(d);
  assert.equal(rpgMobaPeutEmbuscade(d, defenseur, id), false);
  assert.equal(rpgMobaJouerCreature(d, defenseur, id, 'left', 1, {ouvrirReponse:true, sacrificeIds:[]}).raison, 'pas-votre-tour');
  assert.equal(JSON.stringify(d), before);
  assert.ok(d[defenseur].creatures.includes(victime));
  if (fenetre === 'combat') assert.ok(rpgMobaLancerAttaque(d, actif, [djinn.id], {}, {declaree:true}).ok);
  if (fenetre === 'sort') assert.ok(rpgMobaPasserSort(d, defenseur).ok);
  if (fenetre === 'creature') assert.ok(rpgMobaPasserCreature(d, defenseur).ok);
  if (fenetre === 'fin') assert.ok(rpgMobaPasserFinDeTour(d, defenseur).ok);
  assert.ok(rpgMobaPlacementCoherent(d));
 });
}


for (const actif of ['joueur']) test(`une annonce reste intacte après le refus de Tojiro (${actif})`, () => {
 const {d, defenseur, victime} = partie(actif); d[actif].main = ['ashigaru-des-braises'];
 assert.ok(rpgMobaJouerCreature(d, actif, 'ashigaru-des-braises', 'right', 0, {ouvrirReponse:true}).creatureEnAttente);
 const initial = d.mobaCreatureEnAttente, before = JSON.stringify(d);
 assert.equal(rpgMobaJouerCreature(d, defenseur, id, 'left', 1, { choixCoutInvocation: 'sabre-maudit' }).raison, 'pas-votre-tour');
 assert.equal(JSON.stringify(d), before); assert.equal(d.mobaCreatureEnAttente, initial);
 assert.ok(d[defenseur].creatures.includes(victime));
 assert.ok(rpgMobaPasserCreature(d, defenseur).entite);
});



test('l’IA ne propose pas Tojiro pendant le tour adverse', () => {
 const {d, defenseur, victime} = partie('joueur');
 Object.assign(victime, {atk:18, pv:17, def:18, pvMax:18});
 assert.ok(rpgMobaTerminerTour(d, 'joueur').ok);
 const before = JSON.stringify(d);
 assert.equal(rpgMobaChoisirEmbuscadeIA(d, defenseur), null);
 assert.equal(JSON.stringify(d), before);
});
