import assert from 'node:assert/strict';
import { RPG_DUEL_CARDS, cardById } from '../../src/games/rpgCards.js';
import { rpgNouveauDuel } from '../../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel } from '../../src/games/rpgMobaLocal.js';
import { mobaPlacer } from '../../src/games/rpgMoba.js';

const autre = side => side === 'joueur' ? 'sorcier' : 'joueur';
export function partieTransfert(mode, side, sourceId) {
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], pvp: true, rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur','sorcier']) Object.assign(d[camp], { main: ['djinn-de-la-premiere-etincelle', 'djinn-de-la-fleche-ardente', 'veilleuse-des-cendres', 'maitre-des-hieroglyphes'], deck: ['elemental-du-sable', 'veilleur-des-citernes', 'djinn-de-la-fleche-ardente'], cimetiere: ['chien-du-guet', 'scarabee-du-natron', 'javelot-du-beffroi'], creatures: [], or: 100, manaChoixEnAttente: false });
  let seq = 0;
  function poser(camp, id, slot) {
    const c = cardById(id);
    const e = { ...structuredClone(c), id: `transfert-${++seq}`, carteId: id, name: c.name, pv: c.def, pvMax: c.def, ready: true, malInvocation: false, tourPose: 0, campPose: camp, emplacement: slot, caseChoisie: true };
    d[camp].creatures.push(e);
    if (mode === 'moba') { assert.ok(mobaPlacer(d.moba,camp,'left',slot,e.id).ok); e.mobaLane='left'; }
    return e;
  }
  const source=poser(side,sourceId,0), allie=poser(side,'viking-des-neiges',1);
  const faible=poser(autre(side),'chien-du-guet',0), fort=poser(autre(side),'griffon-des-dunes-gelees',1);
  // Un vrai Élémental Sable du catalogue, pour le renfort depuis la pioche.
  const elemental=RPG_DUEL_CARDS.find(c=>c.kind==='creature'&&c.element==='sable'&&c.cost===4&&/Élémental|Elemental/u.test(c.typeLine));
  if(elemental)d[side].deck.push(elemental.id);
  return {d,source,allie,faible,fort};
}

