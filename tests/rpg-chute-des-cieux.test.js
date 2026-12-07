import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { cardById, magieFamille, RPG_MAGIE_CARDS, carteAdmissibleRechercheDeck } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { effetsDetailles, iconePourLigne } from '../src/games/effetIcons.js';
import { texteEffetActivation } from '../src/games/rpgActivationTexte.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie, cibleRespecteCoutMax, rpgSortACibleValide } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { choisirCibleAutoIA } from '../src/games/rpgAI.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie, rpgMobaPasserSort, rpgMobaPlacementCoherent, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';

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

test('Chute des cieux : sorcellerie Sable à 2 or, catalogue, collection, illustration et règle cohérents', () => {
  const c = cardById(ID);
  assert.ok(RPG_MAGIE_CARDS.includes(c));
  assert.equal(c.cost, 2); assert.equal(c.element, 'sable'); assert.equal(c.rarity, 'inhabituelle');
  assert.equal(magieFamille(c), 'sorcellerie'); assert.ok(!c.instant);
  assert.deepEqual(c.effet, { type: 'destruction-cible', cible: 'creature', envolSeulement: true });
  assert.equal(c.text, 'Détruisez une créature ciblée avec Envol. Son propriétaire récupère la moitié de son coût imprimé en or, arrondie à l’inférieur.');
  assert.equal(texteEffetActivation(c.effet), 'Détruisez une créature ciblée avec Envol.');
  assert.equal(effetsDetailles(c).texte, c.text);
  assert.equal(iconePourLigne(c, c.text), 'destruction-cible');
  assert.deepEqual(effetsDetailles(c).pastilles.map(p => p.cle), ['destruction-cible']);
  assert.ok(carteAuVivier(ID)); assert.ok(COLLECTION_DEPART.includes(ID));
  assert.ok(carteAdmissibleRechercheDeck(ID, { categories: ['Sorcellerie'] }));
  assert.ok(MOBA_CARTES_AUTORISEES.includes(ID));
  assert.match(cardArt(ID), /\/cards\/chute-des-cieux\.jpg/);
  const image = new URL('../public/cards/chute-des-cieux.jpg', import.meta.url);
  assert.ok(existsSync(image)); assert.ok(statSync(image).size < 260 * 1024);
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : détruit une volante imprimée sans plafond de coût ni de PV`, () => {
    const d = partie(mode, cote), ennemi = autre(cote);
    const cible = poser(d, ennemi, VOLANTE); cible.pv = cible.pvMax = cible.def = 100;
    const sol = poser(d, ennemi, 'chien-du-guet', 1);
    preparer(d, cote);
    const pv = d[ennemi].pv;
    assert.ok(rpgSortACibleValide(d, cote, cardById(ID)));
    assert.ok(lancer(d, mode, cote, cible.id).ok);
    assert.equal(d[ennemi].creatures.some(c => c.id === cible.id), false);
    assert.ok(d[ennemi].cimetiere.includes(VOLANTE));
    assert.ok(d[ennemi].creatures.some(c => c.id === sol.id));
    assert.equal(d[ennemi].pv, pv);
    // 2 or payés, puis prime habituelle de 2 or pour la destruction d’un coût 4.
    assert.equal(d[cote].or, 2); assert.deepEqual(d[cote].main, []);
    assert.equal(d[cote].cimetiere.filter(id => id === ID).length, 1);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${cote} : l’Envol accordé suffit, même sur une créature alliée`, () => {
    const d = partie(mode, cote), cible = poser(d, cote);
    cible.envol = true; cible.bouclier = 1;
    preparer(d, cote);
    assert.ok(lancer(d, mode, cote, cible.id).ok);
    assert.equal(d[cote].creatures.some(c => c.id === cible.id), false, 'le bouclier ne bloque pas un sort allié');
  });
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
  test(`${mode} ${cote} : le bouclier adverse bloque la destruction et le sort reste payé`, () => {
    const d = partie(mode, cote), cible = poser(d, autre(cote), VOLANTE);
    cible.bouclier = 1; preparer(d, cote);
    const r = lancer(d, mode, cote, cible.id);
    assert.ok(r.ok);
    if (mode !== 'PvP') assert.ok(r.bouclierBloque);
    const survivante = d[autre(cote)].creatures.find(c => c.id === cible.id);
    assert.ok(survivante); assert.equal(survivante.bouclier, 0);
    assert.equal(d[cote].or, 0); assert.ok(d[cote].cimetiere.includes(ID));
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

for (const cote of ['joueur', 'sorcier']) for (const perdEnvol of [false, true]) test(`Conquête ${cote} : résolution différée, Envol ${perdEnvol ? 'perdu' : 'conservé'}, paiement unique après sérialisation`, () => {
  let d = partie('Conquête', cote);
  const cible = poser(d, autre(cote), VOLANTE);
  preparer(d, cote);
  const r = lancer(d, 'Conquête', cote, cible.id, true);
  assert.ok(r.ok && r.sortEnAttente, JSON.stringify(r));
  assert.equal(d[cote].or, 0); assert.ok(d[autre(cote)].creatures.some(c => c.id === cible.id));
  d = JSON.parse(JSON.stringify(d));
  if (perdEnvol) d[autre(cote)].creatures.find(c => c.id === cible.id).envol = false;
  const resolution = rpgMobaPasserSort(d, autre(cote));
  assert.ok(resolution.ok, JSON.stringify(resolution));
  assert.equal(Boolean(resolution.dissipe), perdEnvol);
  assert.equal(d[autre(cote)].creatures.some(c => c.id === cible.id), perdEnvol);
  assert.equal(d[cote].or, perdEnvol ? 0 : 2, 'seule la destruction réussie donne la prime habituelle de 2 or');
  assert.equal(d[cote].cimetiere.filter(id => id === ID).length, 1);
  assert.equal(d.mobaSortEnAttente, null); assert.ok(rpgMobaPlacementCoherent(d));
});

test('la contrainte partagée ne transforme jamais un site en créature volante', () => {
  assert.equal(cibleRespecteCoutMax(cardById(ID), { carteId: 'forge-des-monnaies-ardentes', envol: true, siteEveille: true }), false);
  assert.equal(cibleRespecteCoutMax(cardById(ID), { carteId: VOLANTE, envol: false }), false);
  assert.equal(cibleRespecteCoutMax(cardById(ID), { carteId: 'chien-du-guet', envol: true }), true);
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) test(`${mode} ${cote} : la destruction laisse Tenacité programmer le retour`, () => {
  const d = partie(mode, cote), ennemi = autre(cote), cible = poser(d, ennemi);
  cible.envol = true; cible.tenaciteDisponible = true;
  preparer(d, cote);
  assert.ok(lancer(d, mode, cote, cible.id).ok);
  assert.equal(d[ennemi].creatures.some(c => c.id === cible.id), false);
  assert.ok(d[ennemi].cimetiere.includes(cible.carteId));
  assert.ok(d[ennemi].retoursProgrammes.some(r => r.carteId === cible.carteId && r.tenacite));
  if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) test(`${mode} ${cote} : la capacité de mort du Ghul volant se déclenche`, () => {
  const d = partie(mode, cote), ennemi = autre(cote);
  poser(d, cote);
  const ghul = poser(d, ennemi, 'ghul-des-cendres'); ghul.envol = true;
  preparer(d, cote);
  assert.ok(lancer(d, mode, cote, ghul.id).ok);
  assert.ok(d[ennemi].cimetiere.includes(ghul.carteId));
  assert.ok(d.destructionsEnAttente?.some(r => r.carteId === ghul.carteId && r.cote === ennemi));
});
