import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_DUEL_CARDS, cardById } from '../src/games/rpgCards.js';
import { rpgJouerCreature } from '../src/games/rpgDuel.js';
import { invocationPossible, limiteTourSite, rpgNumeroTour } from '../src/games/rpgInvocation.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaJouerCreature, rpgMobaLimiteCarte, rpgMobaPeutPayer, rpgMobaPasserCreature } from '../src/games/rpgMobaLocal.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirCreatureIA } from '../src/games/rpgMobaAI.js';

const sites = RPG_DUEL_CARDS.filter(c => c.kind === 'site');
const deck = Array(30).fill('chien-du-guet');
function partie(mode, cote = 'joueur') {
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, modeMana: 'essai', pvp: mode === 'pvp', lignes: mode !== 'moba', rng: () => .99 });
  Object.assign(d, { numeroTour: 1, premierTour: false, manaEssaiDemarre: true, tour: cote, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { manaChoixEnAttente: false, main: [], mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 } });
  return d;
}
function jouer(d, mode, cote, id, slot = 0, options = {}) {
  if (mode === 'moba') return rpgMobaJouerCreature(d, cote, id, slot >= 2 ? 'right' : 'left', slot % 2, options);
  if (mode === 'pvp') return rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: id });
  return rpgJouerCreature(d, cote, id);
}

test('les douze sites du catalogue ont chacun un coût imprimé', () => {
  assert.equal(sites.length, 12);
  for (const site of sites) assert.ok(Number.isInteger(site.cost) && site.cost > 1, site.id);
});
for (const mode of ['classique', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode}, ${cote} : tous les sites sont refusés avant leur coût, puis autorisés au tour égal`, () => {
    for (const site of sites) {
      const d = partie(mode, cote); d[cote].main = [site.id]; d.numeroTour = site.cost - 1;
      const avant = JSON.stringify(d);
      assert.equal(invocationPossible(d, cote, site), false, site.id);
      assert.equal(invocationPossible(d, cote, { id: site.id }), false, `${site.id} avec référence par identifiant`);
      if (mode === 'moba') {
        assert.equal(rpgMobaLimiteCarte(d, cote, site), 'tour-insuffisant', site.id);
        assert.equal(rpgMobaPeutPayer(d, cote, site), false, site.id);
      }
      assert.equal(jouer(d, mode, cote, site.id).raison, 'tour-insuffisant', site.id);
      assert.equal(JSON.stringify(d), avant, `${site.id} : aucun coût ni mutation en cas de refus`);
      d.numeroTour = site.cost;
      assert.equal(invocationPossible(d, cote, site), true, site.id);
      if (mode === 'moba') assert.equal(rpgMobaPeutPayer(d, cote, site), true, site.id);
      const resultat = jouer(d, mode, cote, site.id);
      assert.ok(resultat.ok, `${site.id} tour ${site.cost} : ${JSON.stringify(resultat)}`);
      assert.ok(d[cote].creatures.some(e => e.carteId === site.id), site.id);
    }
  });
}
for (const mode of ['classique', 'pvp', 'moba']) {
  test(`${mode} : les sites ne consomment pas le quota de créature et restent jouables après`, () => {
    const d = partie(mode); d.numeroTour = 8; d.joueur.main = ['chien-du-guet', 'atelier-des-deniers-ardents', 'forge-des-rois-cendres'];
    assert.ok(jouer(d, mode, 'joueur', 'atelier-des-deniers-ardents', 0).ok);
    assert.ok(jouer(d, mode, 'joueur', 'chien-du-guet', 1).ok);
    assert.ok(jouer(d, mode, 'joueur', 'forge-des-rois-cendres', 2).ok);
    d.joueur.main = ['chien-du-guet'];
    assert.equal(jouer(d, mode, 'joueur', 'chien-du-guet', 3).raison, 'creature-limite');
    assert.equal(d.joueur.creatures.filter(e => cardById(e.carteId).kind === 'site').length, 2);
  });
}

test('Conquête : une annonce prématurée ne paie ni ne crée de fenêtre de réponse', () => {
  const d = partie('moba'); d.numeroTour = 2; d.joueur.main = ['source-de-bimini'];
  const avant = JSON.stringify(d);
  assert.equal(jouer(d, 'moba', 'joueur', 'source-de-bimini', 0, { ouvrirReponse: true }).raison, 'tour-insuffisant');
  assert.equal(JSON.stringify(d), avant);
});

test('Conquête : un site déjà annoncé au bon tour peut résoudre sa fenêtre de réponse', () => {
  const d = partie('moba'); d.numeroTour = 3; d.joueur.main = ['forge-des-rois-cendres'];
  const annonce = jouer(d, 'moba', 'joueur', 'forge-des-rois-cendres', 0, { ouvrirReponse: true });
  assert.equal(annonce.creatureEnAttente, true, JSON.stringify(annonce));
  // Simule une ancienne sauvegarde ou un changement du compteur après annonce :
  // la validation doit rester celle du moment où la carte a été jouée.
  d.numeroTour = 1;
  assert.ok(rpgMobaPasserCreature(d, 'sorcier').ok);
  assert.ok(d.joueur.creatures.some(e => e.carteId === 'forge-des-rois-cendres'));
});

test('les IA ne proposent pas un site trop cher', () => {
  for (const mode of ['classique', 'moba']) {
    const d = partie(mode, 'sorcier'); d.numeroTour = 2; d.sorcier.main = ['forge-des-rois-cendres'];
    const choix = mode === 'moba' ? rpgMobaChoisirCreatureIA(d, 'sorcier') : choisirCarteIA(d, 'sorcier');
    assert.equal(choix, null, mode);
    d.numeroTour = 3;
    const apres = mode === 'moba' ? rpgMobaChoisirCreatureIA(d, 'sorcier') : choisirCarteIA(d, 'sorcier');
    assert.equal(apres?.id ?? apres?.carteId, 'forge-des-rois-cendres', mode);
  }
});

test('anciennes sauvegardes : seuil reconstruit à partir des changements de camp', () => {
  const d = { log: ['— Au tour du sorcier.'] };
  const site = cardById('forge-des-rois-cendres');
  assert.equal(rpgNumeroTour(d), 2);
  assert.equal(limiteTourSite(d, site), 'tour-insuffisant');
  d.log.push('— Au tour du joueur.');
  assert.equal(limiteTourSite(d, site), null);
});
