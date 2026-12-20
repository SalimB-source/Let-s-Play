import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { porteeEffetCarte } from '../src/games/rpgPorteesCartes.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgResoudreArriveeCiblee, rpgResoudreEffetCreatureEnAttente, rpgCibleArriveeAPortee, rpgLancerMagie, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaResoudreArrivee, rpgMobaPasserEffetCreature, rpgMobaPlacementCoherent, rpgMobaLancerMagie, rpgMobaResoudreRecherche } from '../src/games/rpgMobaLocal.js';
import { rpgMobaChoisirArriveeIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

import { placerRetoursEnAttente } from './helpers/rpgPlacementRetour.js';

const ID = 'eclipse-silencieuse';
const autre = s => s === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: Array(30).fill('chien-du-guet'), sorcierDeck: Array(30).fill('chien-du-guet'),
    joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'], pvp: true, modeMana: 'essai', lignes: mode !== 'Conquête', rng: () => .99,
  });
  Object.assign(d, { numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const s of ['joueur', 'sorcier']) Object.assign(d[s], { main: [], or: 100, manaChoixEnAttente: false });
  return d;
}
function poser(d, mode, s, id, emplacement) {
  d.tour = s; d[s].or = 100; d[s].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, s, id, emplacement < 2 ? 'left' : 'right', 0)
    : mode === 'PvP' ? rpgPvpAppliquer(d, s, { type: 'jouer-carte', carteId: id, emplacement, cibleDifferee: true })
      : rpgJouerCreature(d, s, id, null, { emplacement, cibleDifferee: true });
  assert.ok(r.ok, JSON.stringify(r));
  return d[s].creatures.at(-1);
}
function cibler(d, mode, s, id) {
  return d.moba ? rpgMobaResoudreArrivee(d, s, id)
    : mode === 'PvP' ? rpgPvpAppliquer(d, s, { type: 'resoudre-arrivee', cibleId: id })
      : rpgResoudreArriveeCiblee(d, s, id);
}
function resoudre(d, mode, s) {
  if (!d.effetCreatureEnAttente) return;
  const r = d.moba ? rpgMobaPasserEffetCreature(d, autre(s))
    : mode === 'PvP' ? rpgPvpAppliquer(d, autre(s), { type: 'passer-effet' })
      : rpgResoudreEffetCreatureEnAttente(d, autre(s));
  assert.ok(r.ok, JSON.stringify(r));
}
test('Éclipse : arrivée globale, texte sans colonne, statistiques et durée conservées', () => {
  const c = cardById(ID);
  assert.deepEqual([c.cost, c.atk, c.def, c.infiltration], [3, 2, 2, true]);
  assert.equal(c.arrivee.porteeGlobale, true);
  assert.equal(c.arrivee.colonneSource, undefined);
  assert.equal(porteeEffetCarte(ID), null);
  assert.deepEqual([c.arrivee.atk, c.arrivee.def, c.arrivee.tours, c.arrivee.jusquaFinTourAdverse], [-2, 0, 1, true]);
  assert.match(c.text, /une créature adverse ciblée gagne −2\/\+0/);
  assert.doesNotMatch(c.text, /colonne|voie/);
});
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const s of ['joueur', 'sorcier']) {
  test(`${mode} ${s} : cible à l'autre extrémité du plateau, réponse et sauvegarde`, () => {
    let d = partie(mode); const adv = autre(s);
    const cible = poser(d, mode, adv, 'chasseur-des-epreuves', 3);
    const allie = poser(d, mode, s, 'chien-du-guet', d.moba ? 3 : 1);
    poser(d, mode, s, ID, 0);
    assert.equal(d.arriveeEnAttente?.carteId, ID, 'le choix reste ouvert malgré la distance');
    assert.ok(rpgCibleArriveeAPortee(d, s, cible));
    assert.equal(cibler(d, mode, s, allie.id).ok, false, 'aucun allié');
    assert.equal(cibler(d, mode, s, 'sorcier').ok, false, 'aucun sorcier');
    if (d.moba) assert.equal(rpgMobaChoisirArriveeIA(d, s), cible.id, 'l’IA voit aussi la voie éloignée');
    assert.ok(cibler(d, mode, s, cible.id).ok);
    d = JSON.parse(JSON.stringify(d));
    resoudre(d, mode, s);
    const touchee = d[adv].creatures.find(e => e.id === cible.id);
    assert.deepEqual([touchee.atk, touchee.pv], [1, 4]);
    assert.equal(d[s].creatures.find(e => e.id === allie.id).atk, 2);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${s} : le bouclier de la cible éloignée bloque toujours l'arrivée`, () => {
    const d = partie(mode), adv = autre(s);
    const cible = poser(d, mode, adv, 'chasseur-des-epreuves', 3); cible.bouclier = 1;
    poser(d, mode, s, ID, 0);
    assert.ok(cibler(d, mode, s, cible.id).ok);
    resoudre(d, mode, s);
    assert.deepEqual([cible.atk, cible.pv, cible.bouclier], [3, 4, 0]);
  });
  test(`${mode} ${s} : l'arrivée d'une autre carte reste limitée`, () => {
    const d = partie(mode), adv = autre(s);
    const cible = poser(d, mode, adv, 'chasseur-des-epreuves', 3);
    poser(d, mode, s, 'veilleuse-de-la-lune-givree', 0);
    if (d.arriveeEnAttente) {
      assert.equal(rpgCibleArriveeAPortee(d, s, cible), false);
      assert.equal(cibler(d, mode, s, cible.id).ok, false);
    }
    assert.equal(cible.gelToursRestants ?? 0, 0);
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const s of ['joueur', 'sorcier']) {
  test(`${mode} ${s} : réanimation et arrivée automatique atteignent aussi l'autre côté`, () => {
    const d = partie(mode), adv = autre(s);
    const cible = poser(d, mode, adv, 'chasseur-des-epreuves', 3);
    d.tour = s; d[s].cimetiere = [ID]; d[s].main = ['reanimation'];
    const r = d.moba ? rpgMobaLancerMagie(d, s, 'reanimation', null, 'left', null, { emplacementReanimation: 0 })
      : rpgLancerMagie(d, s, 'reanimation');
    assert.ok(r.ok, JSON.stringify(r));
    const choix = rpgCartesRenfortChoisi(d, s).find(c => c.id === ID);
    assert.ok(choix, 'le cimetière propose Éclipse');
    const choisi = d.moba ? rpgMobaResoudreRecherche(d, s, ID, choix.index)
      : rpgResoudreRenfortChoisi(d, s, choix.index);
    assert.ok(choisi.ok, JSON.stringify(choisi));
    placerRetoursEnAttente(d);
    assert.ok(d[s].creatures.some(e => e.carteId === ID));
    if (d.arriveeEnAttente) assert.ok(cibler(d, mode, s, cible.id).ok);
    resoudre(d, mode, s);
    assert.equal(cible.atk, 1);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}
