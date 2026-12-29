import test from 'node:test';
import assert from 'node:assert/strict';
import { choisirCouleurManaIA } from '../src/games/rpgAI.js';
import { armeById } from '../src/games/rpgCards.js';
import { rpgChoisirCouleurMana, rpgReglerHasard } from '../src/games/rpgDuel.js';
import { MOBA_DECKS, rpgMobaCreerPartie, rpgMobaMulligan, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirMagieIA } from '../src/games/rpgMobaAI.js';
import { rpgMobaJouerCreaturePrete as rpgMobaJouerCreature, rpgMobaJouerArmeEnScene as rpgMobaJouerArme } from './helpers/rpg-scene.js';

const ok = (result) => assert.equal(result.ok, true, JSON.stringify(result));


for (const id of ['lance-de-givre','sandales-de-tislit']) test(`AI evaluates ${id} with isolated attachment probes`, () => {
  const duel=rpgMobaCreerPartie(MOBA_DECKS[0],MOBA_DECKS[0],{rng:()=>.5}).duel;ok(rpgMobaMulligan(duel,'joueur',[]));ok(rpgMobaMulligan(duel,'sorcier',[]));
  if(duel.joueur.manaChoixEnAttente)ok(rpgChoisirCouleurMana(duel,'joueur',choisirCouleurManaIA(duel,'joueur')));
  // Une arme à distance ne va que sur un porteur à distance : la sonde utilise le bon vecteur.
  const porteurCarte=armeById(id)?.porteeArme==='distance'?'ashigaru-des-braises':'gardienne-des-portes-de-sable';
  duel.joueur.main=[porteurCarte,id];duel.joueur.mana.sable=30;duel.joueur.mana.braise=30;duel.joueur.mana.tenebres=30;duel.joueur.mana.neige=30;duel.joueur.mana.eau=30;const porteur=rpgMobaJouerCreature(duel,'joueur',porteurCarte,'right',0).entite;
  let appels=0;rpgReglerHasard(duel,()=>{appels++;return .5;});const avant=JSON.stringify(duel);const choix=rpgMobaChoisirMagieIA(duel,'joueur');assert.equal(choix?.id,id);assert.equal(choix?.cible,porteur.id);assert.equal(JSON.stringify(duel),avant);assert.equal(appels,0);
  ok(rpgMobaJouerArme(duel,'joueur',choix.id,choix.cible));assert.equal(porteur.arme.carteId,id);assert.equal(rpgMobaPlacementCoherent(duel),true);
});
