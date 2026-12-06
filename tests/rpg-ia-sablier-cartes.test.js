import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgSorcierAnnonceSuivante, rpgSorcierResoudreAnnonce } from '../src/games/rpgDuel.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { deckHistoire, tousLesEtages } from '../src/games/rpgStoryTours.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';

const etage = tousLesEtages().find(({ etage }) => etage.id === 'sablier-2').etage;
function partie(main, rng = () => .5, lignes = true) {
  const duel = rpgNouveauDuel({
    joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: deckHistoire(etage.deck),
    sorcierPuissance: etage.puissance, sorcierIA: etage.ia, sorcierAtouts: etage.atouts,
    joueurCouleurs: ['sable'], sorcierCouleurs: ['braise', 'neige'],
    modeMana: RPG_MODE_MANA_ESSAI, lignes, rng,
  });
  duel.tour = 'sorcier'; duel.phase = 'principale'; duel.numeroTour = 6;
  duel.manaEssaiDemarre = true; duel.mulliganFait = { joueur: true, sorcier: true };
  duel.sorcier.or = 12;
  if (main) duel.sorcier.main = [...main];
  return duel;
}

for (const lignes of [true, false]) {
  test(`Sablier étage 2 : joue une créature de fond avec 12 or (lignes ${lignes})`, () => {
    const duel = partie(['ninja-samourai-des-toits'], () => .5, lignes);
    const avant = JSON.stringify(duel);
    assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }).carteId, 'ninja-samourai-des-toits');
    assert.equal(JSON.stringify(duel), avant, 'la recherche ne mute pas le vrai duel');
    assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5).carteId, 'ninja-samourai-des-toits');
    assert.equal(rpgSorcierResoudreAnnonce(duel).ok, true);
    assert.equal(duel.sorcier.creatures[0].carteId, 'ninja-samourai-des-toits');
    assert.equal(duel.sorcier.or, 10);
    assert.equal(duel.sorcier.main.length, 0);
  });
}

test('Sablier étage 2 : la main initiale réelle du tirage bloquant est jouée sans erreur', () => {
  let seed = 8;
  const rng = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 2 ** 32);
  const duel = partie(null, rng);
  assert.ok(duel.sorcier.main.length > 0);
  const annonce = rpgSorcierAnnonceSuivante(duel, rng);
  assert.ok(annonce, 'l’IA annonce une carte plutôt que d’abandonner son tour');
  assert.equal(rpgSorcierResoudreAnnonce(duel).ok, true);
});
