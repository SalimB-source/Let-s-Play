import test from 'node:test';
import assert from 'node:assert/strict';
import {
  RPG_ASCENSION_CARDS, RPG_CREATURE_CARDS, RPG_HERO_CARDS, RPG_JETON_CARDS, RPG_TOUR_CARDS, cardById,
} from '../src/games/rpgCards.js';
import { RPG_ASSOCIATIONS_SORTS, RPG_SORTS_SANS_PORTEUR } from '../src/games/rpgAssociationsSorts.js';
import { CARTES_COMBAT_AUDITEES } from '../src/games/rpgMobaAudit.js';
import { sortTransfere } from '../src/games/rpgSortsTransferes.js';
import {
  rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaJouerCreature, rpgMobaNouveauDuel,
} from '../src/games/rpgMobaLocal.js';

const creatures = [...new Map([
  ...RPG_CREATURE_CARDS, ...RPG_HERO_CARDS, ...RPG_ASCENSION_CARDS, ...RPG_JETON_CARDS, ...RPG_TOUR_CARDS,
].filter((carte) => carte.kind !== 'site').map((carte) => [carte.id, carte])).values()];

/** Les effets de la règle. L'Abordage est une arrivée ; Harakiri et Cargaison
 * sont des effets de mort. Une réponse est une activation : les deux ne
 * peuvent pas coexister sur une même fiche. */
const effets = (carte) => [
  carte.arrivee && 'arrivée',
  carte.abordage && 'abordage',
  carte.activation && 'activé ou réponse',
  carte.destruction && 'mort',
  carte.honneur > 0 && 'Harakiri',
  carte.cargaison && 'Cargaison',
].filter(Boolean);

test('une créature a au plus un effet parmi arrivée, activé, réponse et mort', () => {
  const fautives = creatures.filter((carte) => effets(carte).length > 1)
    .map((carte) => `${carte.id} : ${effets(carte).join(', ')}`);
  assert.deepEqual(fautives, []);
});

test('le texte imprimé n’annonce plus une arrivée ou une mort retirée', () => {
  for (const carte of creatures) {
    if (!carte.arrivee && !carte.abordage && !carte.destruction) {
      assert.doesNotMatch(carte.text ?? '', /(?:À son arrivée|À l’arrivée|À sa mort) :|Quand [^.:]{2,45} (?:arrive|meurt) :/u, carte.id);
    }
  }
});

test('un ancien sort sans porteuse reste archivé, et son ancienne porteuse jouable en Conquête', () => {
  for (const [sort, porteuse] of Object.entries(RPG_SORTS_SANS_PORTEUR)) {
    assert.equal(RPG_ASSOCIATIONS_SORTS[sort], undefined, sort);
    assert.ok(cardById(sort), sort);
    assert.ok(sortTransfere(sort), sort);
    assert.equal(cardById(porteuse).activation, undefined, porteuse);
    assert.ok(CARTES_COMBAT_AUDITEES.has(porteuse), porteuse);
  }
});

test('Conquête : le Sorcier du ressac noir garde un effet utilisable, le renvoi en main', () => {
  const d = rpgMobaNouveauDuel({ joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'), modeMana: 'essai', pvp: true, rng: () => 0.99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, mulliganFait: { joueur: true, sorcier: true }, manaEssaiDemarre: true });
  const poser = (camp, id) => {
    Object.assign(d[camp], { or: 100, main: [id], manaChoixEnAttente: null });
    d.tour = camp;
    const pose = rpgMobaJouerCreature(d, camp, id, 'left', 0);
    assert.equal(pose.ok, true, pose.raison);
    return pose.entite;
  };
  const cible = poser('sorcier', 'scalde-des-runes');
  const sorcier = poser('joueur', 'sorcier-du-ressac-noir');
  assert.ok(d.sorcier.creatures.includes(cible), 'son arrivée ne renvoie plus rien');
  Object.assign(sorcier, { ready: true, malInvocation: false, interditePremierTour: false });
  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', sorcier.id), [{ cibleId: cible.id }]);
  assert.equal(rpgMobaActiverCapacite(d, 'joueur', sorcier.id, { cibleId: cible.id }).ok, true);
  assert.ok(d.sorcier.main.includes('scalde-des-runes'));
});
