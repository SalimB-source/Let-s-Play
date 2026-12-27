import { RPG_CONQUETE_LIEUX, RPG_LIEU_SEMAINE, vueEnsembleCarte, largeurTourCarte } from '../src/games/rpgConqueteCarte.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import { appliquerEvenementDuel } from '../src/games/rpgEvenementsDuel.js';
import { GAINS, encaisserEtageSemaine, fusionnerPortefeuilles, normaliserPortefeuille, portefeuilleVide } from '../src/games/rpgCredits.js';
import { bossParId } from '../src/games/rpgBossTours.js';
import { RPG_REGLES_SEMAINE } from '../src/games/rpgReglesSemaine.js';
import { rpgAmeliorerStructure, rpgFinDeTour, rpgNouveauDuel, rpgTourSorcierIA, rpgVainqueur } from '../src/games/rpgDuel.js';
import { rpgProchainRevenuOr } from '../src/games/rpgRevenuOr.js';
import { rngSeme } from '../src/games/rpgHasard.js';
import { XP } from '../src/games/rpgProfil.js';
import { marquerEtageVaincu, progressionHistoireVide } from '../src/games/rpgStory.js';
import { RPG_STORY_TOURS, deckHistoire, etageHistoireParId } from '../src/games/rpgStoryTours.js';
import {
  GAINS_SEMAINE, TOTAL_SEMAINE, etageJouableParId, etageSemaineOuvert, etageSemaineParId,
  creditsRestantsSemaine, entreeCarteSemaine, prochainEtageJouable, resumeTourSemaine, semaineCourante, tourDeLaSemaine,
} from '../src/games/rpgTourSemaine.js';

const JOUR = 86_400_000;
const lundi = (n) => new Date(Date.UTC(2026, 11, 21) + n * 7 * JOUR).toISOString().slice(0, 10);
const DECK = RPG_STORY_TOURS[1].etages[0].deck;
const duel = (regle, options = {}) => rpgNouveauDuel({
  joueurDeck: [...deckHistoire(DECK)], sorcierDeck: [...deckHistoire(DECK)],
  modeMana: 'essai', lignes: true, etal: true, structuresEvolutives: true, rng: rngSeme(7), regle, ...options,
});

test('la semaine commence le lundi, à l’heure du joueur', () => {
  assert.equal(semaineCourante(new Date(2026, 11, 21, 0, 0)), '2026-12-21');
  assert.equal(semaineCourante(new Date(2026, 11, 27, 23, 59)), '2026-12-21', 'dimanche soir');
  assert.equal(semaineCourante(new Date(2026, 11, 28, 0, 0)), '2026-12-28');
  assert.equal(semaineCourante(new Date(2027, 0, 2)), '2026-12-28', 'à cheval sur deux années');
});

test('chaque semaine a trois gardiens jouables, et la suivante change de règle et de sommet', () => {
  const affiches = new Set();
  for (let n = 0; n < 84; n += 1) {
    const tour = tourDeLaSemaine(lundi(n));
    const suivante = tourDeLaSemaine(lundi(n + 1));
    assert.notEqual(tour.regle.id, suivante.regle.id);
    assert.notEqual(tour.monument, suivante.monument);
    assert.equal(new Set(tour.etages.map(({ source }) => etageHistoireParId(source).tour.id)).size, 3);
    assert.ok(bossParId(tour.etages[2].boss), 'un boss garde le sommet');
    for (const etage of tour.etages) {
      assert.equal(deckHistoire(etage.deck).length, 20);
      assert.equal(etageJouableParId(etage.id).etage, etage);
    }
    affiches.add(`${tour.regle.id}/${tour.monument}`);
  }
  assert.equal(affiches.size, 84);
});

test('un identifiant étranger ne donne aucune tour', () => {
  for (const id of [null, 'semaine:2026-12-22:1', 'semaine:2026-12-21:4', 'semaine:2026-02-30:1', 'listes-1']) {
    assert.equal(etageSemaineParId(id), null, String(id));
  }
  assert.equal(etageJouableParId('listes-1').etage.id, 'listes-1');
  assert.equal(prochainEtageJouable('listes-1').id, 'listes-2');
});

test('les étages s’ouvrent dans l’ordre et chaque lundi repart de zéro', () => {
  const [un, deux, trois] = tourDeLaSemaine(lundi(0)).etages.map(({ id }) => id);
  assert.ok(etageSemaineOuvert(un, []));
  assert.ok(!etageSemaineOuvert(deux, []));
  assert.ok(etageSemaineOuvert(deux, [un]));
  assert.equal(prochainEtageJouable(deux).id, trois);
  assert.equal(prochainEtageJouable(trois), null);
  assert.deepEqual(resumeTourSemaine(tourDeLaSemaine(lundi(0)), [un, deux]), { total: 3, vaincus: 2, prochainId: trois, complete: false });
  assert.equal(resumeTourSemaine(tourDeLaSemaine(lundi(1)), [un, deux, trois]).vaincus, 0);
});

test('la tour paie trois boosters par semaine, une seule fois, puis le tarif d’un rejeu', () => {
  assert.equal(TOTAL_SEMAINE, 3 * 140);
  let bourse = portefeuilleVide();
  const etages = tourDeLaSemaine(lundi(0)).etages;
  etages.forEach(({ id }, i) => {
    const paiement = encaisserEtageSemaine(bourse, id);
    assert.ok(paiement.premiere);
    assert.equal(paiement.gain, GAINS_SEMAINE.etages[i] + (i === 2 ? GAINS_SEMAINE.butin : 0));
    bourse = paiement.portefeuille;
  });
  assert.equal(bourse.credits, TOTAL_SEMAINE);
  const rejeu = encaisserEtageSemaine(bourse, etages[2].id);
  assert.deepEqual([rejeu.gain, rejeu.butin, rejeu.premiere], [GAINS.etageRejoue, 0, false]);
  assert.ok(encaisserEtageSemaine(bourse, tourDeLaSemaine(lundi(1)).etages[0].id).premiere, 'la semaine suivante repaie');
  assert.equal(encaisserEtageSemaine(bourse, 'listes-1').ok, false);
});

test('les victoires survivent à la sauvegarde et à la fusion de deux appareils', () => {
  const [un, deux] = tourDeLaSemaine(lundi(0)).etages.map(({ id }) => id);
  const ici = encaisserEtageSemaine(portefeuilleVide(), un).portefeuille;
  const la = encaisserEtageSemaine(ici, deux).portefeuille;
  assert.deepEqual(normaliserPortefeuille(JSON.parse(JSON.stringify(la))).etagesSemaine, [un, deux]);
  assert.deepEqual(fusionnerPortefeuilles(ici, la).portefeuille.etagesSemaine, [un, deux]);
  assert.deepEqual(normaliserPortefeuille({ etagesSemaine: ['x', un, un] }).etagesSemaine, [un]);
  const longue = Array.from({ length: 20 }, (_, n) => tourDeLaSemaine(lundi(n)).etages[0].id);
  assert.ok(normaliserPortefeuille({ etagesSemaine: longue.concat(longue.map((id) => id.replace(/1$/, '2'))) }).etagesSemaine.length <= 30);
});

test('la victoire passe par le contrat d’événements sans toucher à la Conquête', () => {
  const { id } = tourDeLaSemaine(lundi(0)).etages[2];
  const evenement = { type: 'duel-gagne', mode: 'semaine', etageId: id };
  const premiere = appliquerEvenementDuel({ bourse: portefeuilleVide() }, evenement);
  assert.deepEqual([premiere.gain, premiere.butin, premiere.premiere], [80 + 240, 240, true]);
  assert.equal(premiere.xp, XP.etagePremiere + XP.tourTerminee);
  assert.equal(premiere.profil.stats.duelsGagnes, 1);
  assert.equal(premiere.profil.stats.toursTerminees, 0);
  const rejeu = appliquerEvenementDuel(premiere, evenement);
  assert.deepEqual([rejeu.gain, rejeu.butin, rejeu.premiere, rejeu.xp], [2, 0, false, XP.etageRejoue]);
  assert.deepEqual(marquerEtageVaincu(progressionHistoireVide(), id).etagesVaincus, []);
});

test('chaque règle change le départ des deux camps de la même façon', () => {
  const temoin = duel(null);
  assert.equal(temoin.regle, undefined);
  for (const regle of RPG_REGLES_SEMAINE) {
    const d = duel(regle.id);
    assert.ok(d.log.some((ligne) => ligne.includes(regle.texte)), regle.id);
    for (const cote of ['joueur', 'sorcier']) {
      assert.equal(d[cote].pv - temoin[cote].pv, regle.pv ?? 0, `${regle.id} ${cote} PV`);
      assert.equal(d[cote].pvMax, d[cote].pv);
      assert.equal(d[cote].etalNiveau ?? 1, regle.etal ?? 1);
      assert.equal(d[cote].structure.niveauStructure, regle.structure ?? 1);
    }
    assert.equal(d.sorcier.or - temoin.sorcier.or, regle.or ?? 0);
    assert.equal(duel(regle.id, { pvp: true }).regle, undefined, 'jamais en ligne');
  }
  assert.equal(duel('inconnue').regle, undefined);
});

test('Pluie d’or paie à chaque tour et l’annonce ; Sable brûlant use dès le deuxième tour', () => {
  const temoin = duel(null);
  const pluie = duel('pluie-d-or');
  assert.equal(pluie.joueur.or, temoin.joueur.or + 1);
  assert.equal(rpgProchainRevenuOr(pluie), rpgProchainRevenuOr(temoin) + 1);
  rpgFinDeTour(pluie); rpgFinDeTour(temoin);
  assert.equal(pluie.sorcier.or, temoin.sorcier.or + 1);

  const sable = duel('sable-brulant');
  assert.equal(sable.joueur.pv, 25);
  rpgFinDeTour(sable);
  assert.deepEqual([sable.joueur.pv, sable.sorcier.pv], [25, 24]);
  rpgFinDeTour(sable);
  assert.deepEqual([sable.joueur.pv, sable.sorcier.pv], [24, 24]);
  sable.sorcier.pv = 1;
  rpgFinDeTour(sable);
  assert.equal(rpgVainqueur(sable), 'joueur', 'le sable peut achever un sorcier');
});

test('Fondations anciennes : la Structure produit dès le premier tour et peut encore monter', () => {
  const d = duel('fondations');
  assert.equal(d.joueur.or, duel(null).joueur.or + 2);
  d.joueur.or = 5;
  assert.equal(rpgAmeliorerStructure(d, 'joueur').niveau, 4);
});

test('le gardien joue ses tours sous chaque règle, boss compris', () => {
  RPG_REGLES_SEMAINE.forEach((_, n) => {
    const { regle, etages } = tourDeLaSemaine(lundi(n));
    const sommet = etages[2];
    const d = rpgNouveauDuel({
      joueurDeck: [...deckHistoire(DECK)], sorcierDeck: [...deckHistoire(sommet.deck)],
      sorcierPuissance: sommet.puissance, sorcierIA: { niveau: 'normale', style: 'equilibre' },
      sorcierAtouts: sommet.atouts, sorcierBoss: sommet.boss,
      modeMana: 'essai', lignes: true, etal: true, structuresEvolutives: true, rng: rngSeme(n), regle: regle.id,
    });
    for (let tour = 0; tour < 6 && !rpgVainqueur(d); tour += 1) {
      rpgFinDeTour(d);
      if (rpgVainqueur(d)) break;
      rpgTourSorcierIA(d, rngSeme(tour));
      if (!rpgVainqueur(d)) rpgFinDeTour(d);
    }
    assert.ok(d.sorcier.toursRevenuOr >= 3, regle.id);
  });
});

test('l’accueil annonce ce qui reste à gagner, butin compris', () => {
  const tour = tourDeLaSemaine(lundi(0));
  const ids = tour.etages.map(({ id }) => id);
  assert.deepEqual([0, 1, 2, 3].map((n) => creditsRestantsSemaine(tour, ids.slice(0, n))), [420, 380, 320, 0]);
});

test('sur la carte, la tour a son propre lieu, visible et loin des douze autres', () => {
  const entree = entreeCarteSemaine(tourDeLaSemaine(lundi(0)));
  assert.equal(entree.ouverte, true);
  assert.equal(entree.gains.reste, 420);
  assert.ok(!(entree.tour.id in RPG_CONQUETE_LIEUX));
  for (const [largeur, hauteur] of [[1080, 900], [600, 390], [390, 300], [320, 256]]) {
    const { zoom } = vueEnsembleCarte(largeur, hauteur);
    const tour = largeurTourCarte(zoom);
    for (const lieu of Object.values(RPG_CONQUETE_LIEUX)) {
      const dx = Math.abs(lieu.x - RPG_LIEU_SEMAINE.x) * 17 * zoom, dy = Math.abs(lieu.y - RPG_LIEU_SEMAINE.y) * 11.5 * zoom;
      assert.ok(dx >= tour || dy >= tour * 1.2, `${largeur} : ${lieu.nom} chevauche la Tour de la semaine`);
    }
  }
});
