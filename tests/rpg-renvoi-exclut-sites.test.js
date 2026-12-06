import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie, rpgActiverCapacite, rpgCiblesActivationLegales, rpgSortACibleValide, rpgCibleAuto, rpgRenvoisEnMain, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPlacementCoherent } from '../src/games/rpgMobaLocal.js';
import { cibleActivationRespecteRestrictions } from '../src/games/rpgCiblageActivation.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
const sites = [
  ...RPG_STRUCTURES.map(c => [c.id, true]),
  ['forge-des-rois-cendres', false],
  ['forge-des-rois-cendres', true],
];
function partie(mode) {
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], lignes: false, rng: () => .99 });
  Object.assign(d, { numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], { or: 100, main: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, carteId, slot = 0) {
  d.tour = cote; d[cote].main = [carteId]; d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carteId, 'left', slot) : rpgJouerCreature(d, cote, carteId);
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { malInvocation: false, tourPose: 0, ready: true });
  return r.entite;
}
function reglerEveil(cible, eveille) {
  cible.siteEveille = eveille;
  if (eveille) {
    const pv = cardById(cible.carteId).site.pv;
    Object.assign(cible, { pv, pvMax: pv, def: pv, indestructible: false, heures: null });
  }
}
function lancer(d, mode, cote, carteId, cibleId) {
  return mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId, cibleId })
    : mode === 'moba' ? rpgMobaLancerMagie(d, cote, carteId, cibleId) : rpgLancerMagie(d, cote, carteId, cibleId);
}
function activer(d, mode, cote, source, cibleId) {
  return mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId })
    : mode === 'moba' && source.carteId === 'sonneur-fele' ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId })
      : rpgActiverCapacite(d, cote, source.id, cibleId);
}
function sansMutation(d, action) {
  const avant = JSON.stringify(d), renvois = rpgRenvoisEnMain(d);
  const r = action();
  assert.equal(r.ok, false, JSON.stringify(r));
  assert.equal(JSON.stringify(d), avant, 'aucune dépense, consommation, pioche, animation ou sortie');
  assert.deepEqual(rpgRenvoisEnMain(d), renvois);
}

for (const mode of ['classique', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  for (const [id, eveille] of sites) {
    const nom = `${mode} ${cote} : ${id}, éveil ${eveille}`;
    test(`${nom} — un sort de renvoi refuse le site sans payer ni piocher`, () => {
      const d = partie(mode), cible = poser(d, autre(cote), id);
      reglerEveil(cible, eveille);
      d.tour = cote; d[cote].main = ['courant-de-retour'];
      assert.equal(rpgSortACibleValide(d, cote, cardById('courant-de-retour')), false);
      assert.equal(rpgCibleAuto(d, cote, cardById('courant-de-retour')), null);
      sansMutation(d, () => lancer(d, mode, cote, 'courant-de-retour', cible.id));
      if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
    });
    for (const sourceId of ['sorcier-du-ressac-noir', 'sonneur-fele']) {
      test(`${nom} — ${sourceId} ne peut pas renvoyer le site`, () => {
        const d = partie(mode), source = poser(d, cote, sourceId), cible = poser(d, autre(cote), id);
        reglerEveil(cible, eveille); d.tour = cote;
        assert.ok(!rpgCiblesActivationLegales(d, cote, source.id).includes(cible.id));
        if (d.moba) assert.ok(!rpgMobaChoixActivation(d, cote, source.id).some(c => c.cibleId === cible.id));
        sansMutation(d, () => activer(d, mode, cote, source, cible.id));
        if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
      });
    }
  }
  for (const famille of ['sort', 'activation']) test(`${mode} ${cote} : le renvoi reste possible sur une créature (${famille})`, () => {
    const d = partie(mode);
    const source = famille === 'activation' ? poser(d, cote, 'sonneur-fele') : null;
    const cible = poser(d, autre(cote), 'chien-du-guet');
    d.tour = cote;
    let r;
    if (source) {
      assert.ok(rpgCiblesActivationLegales(d, cote, source.id).includes(cible.id));
      r = activer(d, mode, cote, source, cible.id);
    } else {
      d[cote].main = ['courant-de-retour'];
      assert.ok(rpgSortACibleValide(d, cote, cardById('courant-de-retour')));
      r = lancer(d, mode, cote, 'courant-de-retour', cible.id);
    }
    assert.ok(r.ok, JSON.stringify(r));
    assert.ok(!d[autre(cote)].creatures.some(e => e.id === cible.id));
    assert.ok(d[autre(cote)].main.includes(cible.carteId));
    assert.equal(rpgRenvoisEnMain(d).length, 1);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}

test('un renvoi activé ne peut pas non plus cibler une Structure alliée', () => {
  const d = partie('classique'), source = poser(d, 'joueur', 'sorcier-du-ressac-noir');
  const cible = poser(d, 'joueur', 'echoppe-des-dinars', 1);
  assert.ok(!rpgCiblesActivationLegales(d, 'joueur', source.id).includes(cible.id));
  sansMutation(d, () => activer(d, 'classique', 'joueur', source, cible.id));
});

test('les deux types de renvoi excluent les sites lors des redirections', () => {
  for (const type of ['retour-main', 'renvoi-main']) for (const [carteId, siteEveille] of sites) {
    assert.equal(cibleActivationRespecteRestrictions({ carteId, siteEveille, pv: 3 }, { type }), false);
  }
});

test('une ancienne activation en attente sur une Structure se dissipe sans renvoi ni remboursement', () => {
  const d = partie('classique'), source = poser(d, 'joueur', 'sorcier-du-ressac-noir');
  const cible = poser(d, 'sorcier', 'echoppe-des-dinars');
  d.effetCreatureEnAttente = { type: 'activation', cote: 'joueur', carteId: source.carteId, entiteId: source.id, cibleId: cible.id };
  const or = d.sorcier.or, main = [...d.sorcier.main];
  assert.equal(rpgResoudreEffetCreatureEnAttente(d, 'sorcier').dissipe, true);
  assert.ok(d.sorcier.creatures.includes(cible));
  assert.equal(d.sorcier.or, or); assert.deepEqual(d.sorcier.main, main);
  assert.deepEqual(rpgRenvoisEnMain(d), []);
});

test('exclure le renvoi ne protège pas les Structures des sorts de dégâts', () => {
  const d = partie('classique'), cible = poser(d, 'sorcier', 'echoppe-des-dinars');
  d.tour = 'joueur'; d.joueur.main = ['feux-de-kitsune'];
  assert.ok(rpgLancerMagie(d, 'joueur', 'feux-de-kitsune', cible.id).ok);
  assert.ok(!d.sorcier.creatures.some(e => e.id === cible.id));
  assert.ok(d.sorcier.cimetiere.includes(cible.carteId));
});
