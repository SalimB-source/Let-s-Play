import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgResoudreArriveeCiblee, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaResoudreArrivee } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';

const DRAGON = 'dragon-de-la-malediction';
const GARDIEN = 'gardienne-du-croissant';
const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: [], sorcierDeck: [], pvp: true, rng: () => .99,
    joueurCouleurs: ['sable', 'tenebres'], sorcierCouleurs: ['sable', 'tenebres'],
  });
  Object.assign(d, { numeroTour: 10, premierTour: false, phase: 'principale', manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const cote of ['joueur', 'sorcier']) Object.assign(d[cote], {
    main: [], deck: Array(20).fill('chien-du-guet'), or: 100, manaChoixEnAttente: false,
  });
  return d;
}
function poser(d, mode, cote, id, slot = 0) {
  d.tour = cote;
  d[cote].or = 100;
  const retourIds = Array(retoursAuDeckInvocation(cardById(id), d, cote)).fill('chien-du-guet');
  d[cote].main.push(id, ...retourIds);
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', slot, { retourIds })
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: id, retourIds, emplacement: slot, cibleDifferee: true })
      : rpgJouerCreature(d, cote, id, null, { retourIds, emplacement: slot, cibleDifferee: true });
  assert.ok(r.ok, JSON.stringify(r));
  return d[cote].creatures.find(e => e.id === r.entite?.id) ?? d[cote].creatures.at(-1);
}
function proteger(d, mode, cote, cible) {
  const r = d.moba ? rpgMobaResoudreArrivee(d, cote, cible.id)
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'resoudre-arrivee', cibleId: cible.id })
      : rpgResoudreArriveeCiblee(d, cote, cible.id);
  assert.ok(r.ok, JSON.stringify(r));
}
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : un Gardien qui protège un allié subit les -2 ATQ`, () => {
    const d = partie(mode), ennemi = autre(cote);
    const allie = poser(d, mode, ennemi, 'chasseur-des-epreuves');
    const gardien = poser(d, mode, ennemi, GARDIEN, 1);
    proteger(d, mode, ennemi, allie);
    const dragon = poser(d, mode, cote, DRAGON);
    assert.deepEqual([gardien.atk, gardien.pv], [1, 2]);
    assert.deepEqual([allie.atk, allie.pv, allie.bouclier], [1, 6, 1]);
    assert.ok(rpgBlesserCreature(d, cote, dragon.id, 100).ok);
    assert.equal(gardien.atk, 3, 'le malus se lève quand le dragon quitte le jeu');
    assert.equal(allie.atk, 3, 'le porteur du bouclier retrouve son attaque imprimée');
    assert.equal(allie.bouclier, 1);
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : un bouclier reçu après le dragon ne retire pas son malus`, () => {
    const d = partie(mode), ennemi = autre(cote);
    poser(d, mode, cote, DRAGON);
    const gardien = poser(d, mode, ennemi, GARDIEN);
    proteger(d, mode, ennemi, gardien);
    assert.deepEqual([gardien.atk, gardien.pv, gardien.bouclier], [1, 4, 1]);
    poser(d, mode, cote, 'chien-du-guet', 1);
    assert.deepEqual([gardien.atk, gardien.pv, gardien.bouclier], [1, 4, 1]);
  });
  test(`${mode} ${cote} : une ancienne immunité sauvegardée est supprimée sans toucher au bouclier`, () => {
    let d = partie(mode); const ennemi = autre(cote);
    const gardien = poser(d, mode, ennemi, GARDIEN);
    proteger(d, mode, ennemi, gardien);
    const dragon = poser(d, mode, cote, DRAGON);
    // Simuler la sauvegarde de l'ancienne règle qui annulait toute la source.
    Object.assign(gardien, { atk: 3, maledictionBonus: 0, maledictionsVues: [dragon.id], maledictionsBloquees: [dragon.id] });
    d = JSON.parse(JSON.stringify(d));
    poser(d, mode, cote, 'chien-du-guet', 1);
    const repris = d[ennemi].creatures.find(e => e.id === gardien.id);
    assert.deepEqual([repris.atk, repris.pv, repris.bouclier], [1, 4, 1]);
    assert.equal(repris.maledictionsVues, undefined);
    assert.equal(repris.maledictionsBloquees, undefined);
  });
}
