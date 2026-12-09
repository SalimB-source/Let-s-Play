import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { RAYONS } from '../src/games/rpgBoosters.js';
import { GAINS, butinDeTour, creditsDeVictoire, gainsDeTour, normaliserPortefeuille, portefeuilleVide, recompenseEtage, reclamerButinTour } from '../src/games/rpgCredits.js';
import { creditsDeLEvenement } from '../src/games/rpgEvenementsDuel.js';

const prixBooster = Math.min(...RAYONS.map(r => r.prix));

test('un booster reste à 140 et exige 14 nouveaux étages standards hors butins et autres sources', () => {
  assert.equal(prixBooster, 140);
  assert.ok(RAYONS.every(r => r.prix === 140));
  assert.equal(GAINS.etagePremiere, 10);
  assert.equal(GAINS.etageRejoue, 2);
  assert.equal(GAINS.tourTerminee, 20);
  assert.equal(Math.ceil(prixBooster / GAINS.etagePremiere), 14);
  assert.equal(Math.ceil(prixBooster / GAINS.etageRejoue), 70);
});

test('une tour standard complète ne suffit plus à acheter un booster', () => {
  for (const tour of RPG_STORY_TOURS.filter(t => !['tour-oubliee', 'tour-des-souverains'].includes(t.id))) {
    const gains = gainsDeTour(tour.id);
    assert.equal(gains.total, tour.etages.length * 10 + 20, tour.id);
    assert.ok(gains.total < prixBooster, tour.id);
  }
});

test('les tours avancées récompensent la difficulté sans distribuer plusieurs boosters', () => {
  assert.equal(gainsDeTour('tour-oubliee').total, 140);
  const souverains = RPG_STORY_TOURS.find(t => t.id.includes('souverains'));
  assert.ok(souverains);
  assert.equal(gainsDeTour(souverains.id).total, 175);
  for (const tour of RPG_STORY_TOURS) {
    assert.ok(gainsDeTour(tour.id).total < prixBooster * 2, tour.id);
    assert.ok(butinDeTour(tour.id) < prixBooster, tour.id);
    for (const etage of tour.etages) {
      assert.ok(recompenseEtage(etage.id) <= 35, etage.id);
      assert.ok(recompenseEtage(etage.id, { premiere: false }) <= 6, etage.id);
      assert.ok(recompenseEtage(etage.id) > recompenseEtage(etage.id, { premiere: false }), etage.id);
    }
  }
});

test('menus, événements de victoire et paiements emploient le même nouveau barème', () => {
  for (const tour of RPG_STORY_TOURS) {
    for (const etage of gainsDeTour(tour.id).etages) for (const premiere of [true, false]) {
      const attendu = premiere ? etage.premiere : etage.rejoue;
      for (const mode of ['histoire', 'tours']) {
        const victoire = { type: 'duel-gagne', mode, etageId: etage.id, tourId: tour.id, premiere };
        assert.equal(creditsDeVictoire(victoire), attendu);
        assert.equal(creditsDeLEvenement(victoire), attendu);
      }
    }
  }
});

test('les anciens soldes et butins encaissés restent conservés, sans nouveau versement', () => {
  const ancienne = { ...portefeuilleVide(), credits: 4500, toursPayees: ['tour-oubliee'], tutoriels: ['premiers-pas'] };
  const bourse = normaliserPortefeuille(ancienne);
  assert.equal(bourse.credits, 4500);
  assert.deepEqual(bourse.toursPayees, ancienne.toursPayees);
  const refus = reclamerButinTour(bourse, 'tour-oubliee');
  assert.equal(refus.ok, false);
  assert.equal(refus.gain, 0);
  assert.equal(refus.portefeuille.credits, 4500);
  const paiement = reclamerButinTour(bourse, 'tour-des-listes');
  assert.equal(paiement.gain, 20);
  assert.equal(paiement.portefeuille.credits, 4520);
  assert.equal(ancienne.credits, 4500);
});

test('les gains hors tours et les remboursements ne sont pas rééquilibrés ici', () => {
  assert.equal(GAINS.duelLibre, 8);
  assert.equal(GAINS.cachetDuCycle, 80);
  assert.equal(GAINS.cachetDeLaSemaine, 80);
});
