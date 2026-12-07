import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { cardById, RPG_ARME_CARDS } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgBlesserCreature, rpgFinDeTour, rpgPeutAttaquer, rpgArmeCompatible, rpgReglerHasard, rpgEnvoyerCreatureCimetiere, rpgResoudreDestructionCiblee, rpgResoudreEffetCreatureEnAttente, rpgCartesRenfortChoisi, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { MOBA_ARMES } from '../src/games/rpgMobaLocal.js';
import { vivierRayon } from '../src/games/rpgBoosters.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, lignes: true, modeMana: 'essai', joueurCouleurs: ['braise'], sorcierCouleurs: ['sable'] });
  Object.assign(d, { numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  d.joueur.or = d.sorcier.or = 100;
  d.joueur.deck = Array(30).fill('chien-du-guet'); d.sorcier.deck = Array(30).fill('chien-du-guet');
  rpgReglerHasard(d, () => .99); return d;
}
function poser(d, cote, emplacement = 1) {
  d.tour = cote; d.phase = 'principale'; d[cote].main.push('chien-du-guet'); d[cote].invocationNormaleJouee = false; d[cote].invocationsNormalesLignes = [];
  const libre = [0, 1, 2, 3].find(p => !['joueur', 'sorcier'].some(c => d[c].creatures.some(e => (e.campPose ?? c) === cote && e.emplacement === p)));
  // Les positions avancées / de fond sont des états après déplacement.
  const r = libre === undefined
    ? { ok: true, entite: { ...structuredClone(d[cote].creatures[0]), id: `fixture-${cote}-${d[cote].creatures.length}`, arme: null, armes: [] } }
    : rpgJouerCreature(d, cote, 'chien-du-guet', null, { emplacement: libre });
  if (libre === undefined) d[cote].creatures.push(r.entite);
  assert.ok(r.ok, JSON.stringify(r));
  Object.assign(r.entite, { malInvocation: false, ready: true, tourPose: 0, emplacement, caseChoisie: true, atk: 2, def: 20, pv: 20, pvMax: 20, esquive: 0 }); return r.entite;
}
function equiper(d, cote, c, id) {
  d.tour = cote; d.phase = 'principale'; d[cote].main.push(id);
  const r = rpgJouerArme(d, cote, id, c.id); assert.ok(r.ok, JSON.stringify(r));
}
function debut(d, cote) {
  d.tour = autre(cote); d.phase = 'principale'; rpgFinDeTour(d);
  assert.equal(d.tour, cote); assert.equal(d.phase, 'principale'); assert.equal(d.transitionRetours, null);
}
for (const id of ['cape-de-feu', 'armure-de-defi']) {
  test(`${id} : catalogue, art, coût et restriction mêlée et bonus imprimé`, () => {
    const carte = cardById(id); assert.ok(RPG_ARME_CARDS.includes(carte) || RPG_ARME_CARDS.some(c => c.id === id));
    assert.equal(carte.cost, id === 'cape-de-feu' ? 3 : 4);
    assert.deepEqual(carte.bonus, { atk: 0, def: id === 'armure-de-defi' ? 2 : 0 });
    assert.equal(carte.porteeArme, 'melee');
    assert.ok(vivierRayon('souk').includes(id));
    assert.match(cardArt(id), new RegExp(`cards/${id}\\.jpg$`));
    assert.ok(existsSync(new URL(`../public/cards/${id}.jpg`, import.meta.url)));
    assert.equal(MOBA_ARMES.includes(id), false, 'pas d’activation silencieuse sans adaptation aux voies');
    for (const modification of [{}, { distance: true }, { coupRapide: true }]) {
      const d = partie(), c = poser(d, 'joueur'); Object.assign(c, modification);
      assert.equal(rpgArmeCompatible(carte, c), !modification.distance && !modification.coupRapide);
      d.joueur.main.push(id);
      const avant = { or: d.joueur.or, pv: c.pv, def: c.def, atk: c.atk };
      const r = rpgJouerArme(d, 'joueur', id, c.id);
      assert.equal(r.ok, !modification.distance && !modification.coupRapide);
      assert.equal(d.joueur.or, avant.or - (r.ok ? carte.cost : 0));
      for (const stat of ['pv', 'def', 'atk']) assert.equal(c[stat], avant[stat] + (r.ok && stat !== 'atk' ? carte.bonus.def : 0));
      if (!r.ok) assert.ok(d.joueur.main.includes(id));
    }
  });
}
for (const cote of ['joueur', 'sorcier']) {
  test(`cape ${cote} : uniquement trois cases à une case devant, à chaque tour allié`, () => {
    const d = partie(), source = poser(d, cote, 1), adv = autre(cote);
    equiper(d, cote, source, 'cape-de-feu');
    const devant = [0, 1, 2].map(p => poser(d, adv, p));
    const loin = poser(d, adv, 5), horsArc = poser(d, adv, 3);
    const lateral = poser(d, adv, 6); Object.assign(lateral, { emplacement: 2, campPose: cote });
    const derriere = poser(d, adv, 7); Object.assign(derriere, { emplacement: 5, campPose: cote });
    const allie = poser(d, cote, 0);
    debut(d, cote);
    for (const c of devant) assert.equal(c.pv, 19);
    for (const c of [loin, horsArc, lateral, derriere, allie, source]) assert.equal(c.pv, 20);
    // Sans armure, le tour adverse ne déclenche pas la cape.
    debut(d, adv); for (const c of devant) assert.equal(c.pv, 19);
    debut(d, cote); for (const c of devant) assert.equal(c.pv, 18);
    assert.equal(source.attaquee, false);
  });
  test(`cape ${cote} : orientation conservée après franchissement et bord sans débordement`, () => {
    const d = partie(), source = poser(d, cote, 0), adv = autre(cote);
    equiper(d, cote, source, 'cape-de-feu'); source.campPose = adv;
    const cibles = [4, 5].map(p => poser(d, adv, p));
    const exclues = [6, 3].map(p => poser(d, adv, p));
    debut(d, cote);
    for (const c of cibles) assert.equal(c.pv, 19);
    for (const c of exclues) assert.equal(c.pv, 20);
  });
  test(`armure ${cote} : attaque automatique, riposte et consommation, puis recharge au prochain tour`, () => {
    const d = partie(), source = poser(d, cote), adv = autre(cote), ennemi = poser(d, adv);
    equiper(d, cote, source, 'armure-de-defi');
    debut(d, adv);
    assert.equal(source.pv, 20); assert.equal(ennemi.pv, 17);
    assert.equal(ennemi.attaquee, true); assert.equal(rpgPeutAttaquer(ennemi), false);
    assert.ok(!d.combatDeclare); assert.equal(d.fenetreReponse, false);
    assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, adv, ennemi.id, source.id).raison, 'pas-pret');
    debut(d, cote); assert.equal(source.pv, 20);
    debut(d, adv); assert.equal(source.pv, 18); assert.equal(ennemi.pv, 14);
  });
}
test('cape : dégâts ordinaires, esquive, mort et absence de porteur', () => {
  const d = partie(), source = poser(d, 'joueur'); equiper(d, 'joueur', source, 'cape-de-feu');
  const mort = poser(d, 'sorcier', 0), protege = poser(d, 'sorcier', 1);
  mort.pv = mort.def = 1; protege.esquiveChance = 1; protege.esquiveBaseIncluse = true;
  debut(d, 'joueur');
  assert.ok(!d.sorcier.creatures.includes(mort)); assert.ok(d.sorcier.cimetiere.includes(mort.carteId));
  assert.equal(protege.pv, 20);
  rpgEnvoyerCreatureCimetiere(d, 'joueur', source.id);
  debut(d, 'sorcier'); debut(d, 'joueur'); assert.equal(protege.pv, 20);
});
test('armure : gel, interdiction et cibles hors portée ne consomment aucune attaque', () => {
  for (const restriction of [{ gelToursRestants: 2 }, { nePeutPasAttaquer: true }, { emplacement: 7 }]) {
    const d = partie(), source = poser(d, 'joueur'), e = poser(d, 'sorcier'); equiper(d, 'joueur', source, 'armure-de-defi'); Object.assign(e, restriction);
    debut(d, 'sorcier'); assert.equal(e.attaquee, false, JSON.stringify(restriction)); assert.equal(source.pv, 22);
  }
});
test('armure : respecte Envol, Infiltration et priorité des Défenseurs', () => {
  for (const restriction of [{ envol: true }, { infiltration: true }]) {
    const d = partie(), source = poser(d, 'joueur'), e = poser(d, 'sorcier');
    equiper(d, 'joueur', source, 'armure-de-defi'); Object.assign(source, restriction);
    if (restriction.infiltration) source.carteId = 'traqueur-des-dunes-muettes';
    debut(d, 'sorcier'); assert.equal(e.attaquee, false, JSON.stringify(restriction));
  }
  const d = partie(), source = poser(d, 'joueur', 1), garde = poser(d, 'joueur', 0), e = poser(d, 'sorcier', 1);
  garde.defenseur = true; equiper(d, 'joueur', source, 'armure-de-defi');
  debut(d, 'sorcier'); assert.equal(e.attaquee, false); assert.equal(source.pv, 22);
});
test('armures multiples : un seul combat par attaquant ; mort du porteur relue avant le suivant', () => {
  const d = partie(), a = poser(d, 'joueur', 0), b = poser(d, 'joueur', 1);
  equiper(d, 'joueur', a, 'armure-de-defi'); equiper(d, 'joueur', b, 'armure-de-defi');
  const e = poser(d, 'sorcier', 0), f = poser(d, 'sorcier', 1); a.pv = a.def = 1;
  debut(d, 'sorcier');
  assert.ok(!d.joueur.creatures.includes(a)); assert.equal(b.pv, 20);
  assert.equal(e.pv, 17); assert.equal(f.pv, 17); assert.equal(e.attaquee, true); assert.equal(f.attaquee, true);
});
test('cape avant défi : une créature tuée par la cape ne lance aucune attaque forcée', () => {
  const d = partie(), source = poser(d, 'joueur'), e = poser(d, 'sorcier');
  equiper(d, 'joueur', source, 'armure-de-defi'); equiper(d, 'sorcier', e, 'cape-de-feu'); source.pv = source.def = 1;
  debut(d, 'sorcier'); assert.ok(!d.joueur.creatures.includes(source)); assert.equal(e.attaquee, false); assert.equal(e.pv, 20);
});
test('PvP : vue inversée et sauvegarde conservent les équipements et le même résultat', () => {
  const d = partie(), source = poser(d, 'joueur'), e = poser(d, 'sorcier'); equiper(d, 'joueur', source, 'armure-de-defi');
  const copie = JSON.parse(JSON.stringify(d)); rpgReglerHasard(copie, () => .99);
  debut(copie, 'sorcier'); debut(d, 'sorcier');
  assert.deepEqual(copie.sorcier.creatures, d.sorcier.creatures);
  const vue = rpgPvpVue(d, 'sorcier'); assert.equal(vue.joueur.creatures.find(c => c.id === e.id).attaquee, true);
});

test('armure : une attaque à distance / ciblée garde sa portée, son échange et sa consommation', () => {
  for (const propriete of ['distance', 'coupRapide']) {
    const d = partie(), source = poser(d, 'joueur'), e = poser(d, 'sorcier');
    e[propriete] = true;
    equiper(d, 'joueur', source, 'armure-de-defi'); debut(d, 'sorcier');
    assert.equal(source.pv, 20); assert.equal(e.pv, 19); assert.equal(e.attaquee, true);
  }
});
test('armure : Infiltration consommée mais son instantané conserve la frappe sans riposte', () => {
  const d = partie(), source = poser(d, 'joueur'), e = poser(d, 'sorcier');
  e.carteId = 'traqueur-des-dunes-muettes'; e.infiltration = true;
  equiper(d, 'joueur', source, 'armure-de-defi'); debut(d, 'sorcier');
  assert.equal(source.pv, 20); assert.equal(e.pv, 20);
  assert.equal(e.infiltration, false); assert.equal(e.infiltrationImprimeeConsommee, true);
});
test('début de tour interrompu par une mort ciblée : reprise sérialisée sans doubler la cape', () => {
  const d = partie(), source = poser(d, 'joueur'), mort = poser(d, 'sorcier', 0), voisin = poser(d, 'sorcier', 1);
  equiper(d, 'joueur', source, 'cape-de-feu'); mort.carteId = 'ghul-des-cendres'; mort.pv = mort.def = 1;
  d.tour = 'sorcier'; rpgFinDeTour(d);
  assert.equal(d.phase, 'debut'); assert.equal(d.transitionRetours.etape, 'equipements');
  assert.equal(voisin.pv, 20); assert.ok(d.destructionsEnAttente.length);
  const copie = JSON.parse(JSON.stringify(d)); rpgReglerHasard(copie, () => .99);
  const vue = rpgPvpVue(copie, 'sorcier');
  assert.deepEqual(vue.transitionRetours.file, copie.transitionRetours.file, 'les entrées ne contiennent que des IDs indépendants du siège');
  assert.equal(rpgResoudreDestructionCiblee(copie, 'sorcier', source.id).ok, true);
  if (copie.effetCreatureEnAttente) assert.equal(rpgResoudreEffetCreatureEnAttente(copie, 'joueur').ok, true);
  assert.equal(copie.phase, 'principale'); assert.equal(copie.transitionRetours, null);
  assert.equal(copie.sorcier.creatures.find(c => c.id === voisin.id).pv, 19);
  assert.equal(copie.joueur.creatures.find(c => c.id === source.id).pv, 19);
});
test('défi interrompu par Renfort : le premier attaquant reste consommé et le suivant reprend', () => {
  const d = partie(), source = poser(d, 'joueur'), e = poser(d, 'sorcier', 0), f = poser(d, 'sorcier', 1);
  source.carteId = 'veilleur-des-cendres'; source.pv = source.def = 1;
  equiper(d, 'joueur', source, 'armure-de-defi'); source.pv = source.def = 1;
  d.joueur.cimetiere.push('viking-des-neiges'); d.tour = 'joueur'; rpgFinDeTour(d);
  assert.equal(d.phase, 'debut'); assert.ok(d.renfortChoixEnAttente);
  assert.equal(e.attaquee, true); assert.equal(f.attaquee, false);
  const choix = rpgCartesRenfortChoisi(d, 'joueur').find(c => c.id === 'viking-des-neiges' && c.admissible); assert.ok(choix);
  assert.equal(rpgResoudreRenfortChoisi(d, 'joueur', choix.index).ok, true);
  assert.equal(d.phase, 'principale'); assert.equal(d.transitionRetours, null);
  assert.equal(e.attaquee, true); assert.equal(e.pv, 17); assert.equal(f.attaquee, false);
});

for (const cote of ['joueur', 'sorcier']) for (const type of ['melee', 'distance', 'ciblee']) {
  test(`armure ${cote} : renvoie exactement 1 dégât lors d’une attaque volontaire ${type}`, () => {
    const d = partie(), source = poser(d, cote), adv = autre(cote), ennemi = poser(d, adv);
    equiper(d, cote, source, 'armure-de-defi'); source.atk = 0;
    if (type === 'distance') ennemi.distance = true;
    if (type === 'ciblee') ennemi.coupRapide = true;
    d.tour = adv;
    assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, adv, ennemi.id, source.id).ok);
    const copie = JSON.parse(JSON.stringify(d)); rpgReglerHasard(copie, () => .99);
    assert.ok(rpgResoudreAttaqueIndividuelleClassique(copie, adv).ok);
    assert.equal(copie[adv].creatures.find(e => e.id === ennemi.id).pv, 19);
    assert.equal(copie[cote].creatures.find(e => e.id === source.id).pv, 20);
    assert.equal(copie[cote].creatures.find(e => e.id === source.id).pvMax, 22);
  });
}
test('armure : les épines du porteur tué peuvent achever l’attaquant', () => {
  const d = partie(), source = poser(d, 'joueur'), e = poser(d, 'sorcier');
  equiper(d, 'joueur', source, 'armure-de-defi');
  source.pv = source.def = e.pv = e.def = 1; source.atk = 0;
  d.tour = 'sorcier';
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'sorcier', e.id, source.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'sorcier').ok);
  assert.ok(!d.joueur.creatures.includes(source)); assert.ok(!d.sorcier.creatures.includes(e));
  assert.ok(d.joueur.cimetiere.includes('armure-de-defi'));
});

test('armure : un effet de dégâts n’est pas une attaque et ne déclenche pas les épines', () => {
  const d = partie(), source = poser(d, 'joueur'), ennemi = poser(d, 'sorcier');
  equiper(d, 'joueur', source, 'armure-de-defi');
  rpgBlesserCreature(d, 'joueur', source.id, 2, 'sable', null, 'effet-creature', ennemi.carteId, { ...ennemi, cote: 'sorcier' }, 'sorcier');
  assert.equal(source.pv, 20); assert.equal(ennemi.pv, 20);
});
test('armure : remplacer l’équipement retire le bonus et le renvoi', () => {
  const d = partie(), source = poser(d, 'joueur'), ennemi = poser(d, 'sorcier');
  equiper(d, 'joueur', source, 'armure-de-defi');
  equiper(d, 'joueur', source, 'cape-de-feu'); source.atk = 0;
  assert.equal(source.pvMax, 20); assert.equal(source.pv, 20);
  d.tour = 'sorcier';
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(d, 'sorcier', ennemi.id, source.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(d, 'sorcier').ok);
  assert.equal(ennemi.pv, 20); assert.equal(source.pv, 18);
});
