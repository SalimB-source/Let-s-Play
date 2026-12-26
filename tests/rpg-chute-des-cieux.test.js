import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie, cibleRespecteCoutMax, rpgSortACibleValide } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { choisirCibleAutoIA } from '../src/games/rpgAI.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie } from '../src/games/rpgMobaLocal.js';

const ID = 'chute-des-cieux', VOLANTE = 'djinn-des-ailes-de-cendre';
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote = 'joueur') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({
    joueurDeck: [], sorcierDeck: [], joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable', 'braise'],
    modeMana: 'essai', lignes: mode !== 'Conquête', pvp: true, rng: () => .99,
  });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, main: [], deck: [], manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id = 'chien-du-guet', slot = 0) {
  const tour = d.tour; d.tour = cote; d[cote].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', slot) : rpgJouerCreature(d, cote, id, null, { emplacement: slot });
  assert.ok(r.ok, JSON.stringify(r)); d.tour = tour;
  return r.entite;
}
function preparer(d, cote, or = 2) { d[cote].main = [ID]; d[cote].or = or; }
function lancer(d, mode, cote, cibleId, ouvrirReponse = false) {
  return mode === 'Conquête' ? rpgMobaLancerMagie(d, cote, ID, cibleId, null, null, { ouvrirReponse })
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'jouer-carte', carteId: ID, cibleId })
      : rpgLancerMagie(d, cote, ID, cibleId);
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  for (const nature of ['sol', 'envol-retire', 'sorcier', 'absente', 'site-eveille']) test(`${mode} ${cote} : refuse une cible ${nature} sans paiement`, () => {
    const d = partie(mode, cote), cible = poser(d, autre(cote), nature === 'envol-retire' ? VOLANTE : 'chien-du-guet');
    if (nature === 'envol-retire') cible.envol = false;
    if (nature === 'site-eveille') Object.assign(cible, { carteId: 'forge-des-monnaies-ardentes', site: true, siteEveille: true, envol: true });
    preparer(d, cote);
    const cibleId = nature === 'sorcier' ? 'sorcier' : nature === 'absente' ? 'inexistante' : cible.id;
    const avant = JSON.stringify(d);
    assert.equal(lancer(d, mode, cote, cibleId).ok, false);
    assert.equal(JSON.stringify(d), avant);
  });
  test(`${mode} ${cote} : aucun Envol, aucune cible légale ; l’IA ne vise pas le sol`, () => {
    const d = partie(mode, cote);
    const sol = poser(d, autre(cote)); sol.atk = 100;
    preparer(d, cote);
    assert.equal(rpgSortACibleValide(d, cote, cardById(ID)), false);
    assert.equal(choisirCibleAutoIA(d, cote, cardById(ID)), null);
    const volante = poser(d, autre(cote), VOLANTE, 1);
    assert.equal(choisirCibleAutoIA(d, cote, cardById(ID)), volante.id);
  });
  test(`${mode} ${cote} : or insuffisant ou tour adverse, le sort reste en main`, () => {
    for (const raison of ['or', 'tour']) {
      const d = partie(mode, cote), cible = poser(d, autre(cote), VOLANTE);
      preparer(d, cote, raison === 'or' ? 1 : 2);
      if (raison === 'tour') { d.tour = autre(cote); d.phase = 'blocage'; d.fenetreReponse = true; }
      const avant = JSON.stringify(d);
      assert.equal(lancer(d, mode, cote, cible.id).ok, false, raison);
      assert.equal(JSON.stringify(d), avant);
    }
  });
}

test('la contrainte partagée ne transforme jamais un site en créature volante', () => {
  assert.equal(cibleRespecteCoutMax(cardById(ID), { carteId: 'forge-des-monnaies-ardentes', envol: true, siteEveille: true }), false);
  assert.equal(cibleRespecteCoutMax(cardById(ID), { carteId: VOLANTE, envol: false }), false);
  assert.equal(cibleRespecteCoutMax(cardById(ID), { carteId: 'chien-du-guet', envol: true }), true);
});
