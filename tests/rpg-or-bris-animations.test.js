import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';

const autre = cote => cote === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, cote) {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, modeMana: 'essai', lignes: mode !== 'Conquête', joueurCouleurs: ['braise', 'neige'], sorcierCouleurs: ['braise', 'neige'], rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, carte, emplacement = 0) {
  d.tour = cote; d[cote].main = [carte]; d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, cote, carte, 'left', emplacement) : rpgJouerCreature(d, cote, carte, null, { emplacement });
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { ready: true, malInvocation: false, tourPose: 0 });
  return r.entite;
}
function activer(mode, d, cote, source, cibleId = null) {
  d.tour = cote; d.joueur.main = []; d.sorcier.main = [];
  const r = mode === 'Conquête' ? rpgMobaActiverCapacite(d, cote, source.id, rpgMobaChoixActivation(d, cote, source.id).find(c => c.cibleId === cibleId) ?? {})
    : mode === 'PvP' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id, cibleId })
      : rpgActiverCapacite(d, cote, source.id, cibleId);
  assert.ok(r.ok, JSON.stringify(r));
  if (d.effetCreatureEnAttente) {
    const suite = d.moba ? rpgMobaPasserEffetCreature(d, autre(cote)) : rpgResoudreEffetCreatureEnAttente(d, autre(cote));
    assert.ok(suite.ok, JSON.stringify(suite));
  }
}
const tirs = (d, variante) => (d.combatAnimations ?? []).filter(a => a.type === 'projectile-combat' && a.variante === variante);

function equiper(d, cote, porteur, arme = 'hache-du-faucheur') {
  d.tour = cote; d[cote].main.push(arme);
  if (d.moba) d.moba.armesJouees[cote] = false;
  const r = d.moba ? rpgMobaJouerArme(d, cote, arme, porteur.id) : rpgJouerArme(d, cote, arme, porteur.id);
  assert.ok(r.ok, JSON.stringify(r));
}
const bris = d => (d.combatAnimations ?? []).filter(e => e.type === 'arme-brisee');
for (const mode of ['Duel', 'PvP', 'Conquête']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : seul le bris réel produit le signal, avec les bonnes armes et le bon porteur`, () => {
    const d = partie(mode, cote), adv = autre(cote);
    const source = poser(d, cote, 'gardien-de-la-porte-ardente');
    const porteur = poser(d, adv, 'chien-du-guet');
    equiper(d, adv, porteur);
    assert.equal(bris(d).length, 0, 'équiper n’est pas briser');
    activer(mode, d, cote, source, porteur.id);
    assert.equal(porteur.arme, null);
    assert.ok(d[adv].cimetiere.includes('hache-du-faucheur'));
    assert.ok(d[adv].creatures.some(e => e.id === porteur.id));
    assert.equal(bris(d).length, 1);
    assert.deepEqual(bris(d)[0].armes, ['hache-du-faucheur']);
    assert.equal(bris(d)[0].entiteId, porteur.id); assert.equal(bris(d)[0].cote, adv);
    assert.deepEqual(bris(JSON.parse(JSON.stringify(d))), bris(d));
    assert.equal(tirs(d, 'ruine').length, 0, 'pas de projectile redondant avec le bris de vignette');
    const vue = rpgPvpVue(d, 'sorcier');
    assert.equal(bris(vue)[0].cote, autre(adv));
  });
  test(`${mode} ${cote} : protection et remplacement ne sont pas annoncés comme un bris`, () => {
    const d = partie(mode, cote), adv = autre(cote);
    const source = poser(d, cote, 'gardien-de-la-porte-ardente');
    const porteur = poser(d, adv, 'chien-du-guet');
    equiper(d, adv, porteur);
    equiper(d, adv, porteur, 'takouba-des-pistes');
    assert.equal(bris(d).length, 0);
    porteur.protectionSortsContre = ['braise'];
    // La cible peut être refusée dès la déclaration, ou son bouclier peut
    // dissiper l’effet : aucun de ces cas ne doit produire de fissuration.
    d.tour = cote; d[adv].main = []; d[cote].main = [];
    mode === 'Conquête' ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: porteur.id })
      : rpgActiverCapacite(d, cote, source.id, porteur.id);
    assert.equal(bris(d).length, 0);
    assert.equal(porteur.arme.carteId, 'takouba-des-pistes');
  });
  test(`${mode} ${cote} : capacité d’or, événement unique sur le porteur et montants inchangés`, () => {
    const d = partie(mode, cote), source = poser(d, cote, 'loup-des-neiges');
    const or = d[cote].or, compteur = d.gainsOr ?? 0;
    activer(mode, d, cote, source);
    assert.equal(d[cote].or, or + 1);
    assert.equal((d.combatAnimations ?? []).filter(e => e.type === 'projectile-combat').length, 0, 'la pièce remplace le projectile générique');
    const gains = d.animationsOr.filter(e => e.id > compteur);
    assert.equal(gains.length, 1);
    assert.equal(gains[0].origine.entiteId, source.id);
    assert.equal(gains[0].cote, cote);
    assert.deepEqual(JSON.parse(JSON.stringify(gains)), gains);
  });
}
