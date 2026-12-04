import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuel, rpgPeutAttaquer, rpgAttaquerCreature, rpgAttaquerSorcier, rpgLancerAttaque, rpgPeutBloquerAttaquant, rpgPeutActiverCapacite, rpgDemarrerManaEssai, rpgMulligan, rpgFinDeTour } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique, rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaChoisirAttaqueIndividuelleIA } from '../src/games/rpgMobaAI.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { cibleAttaquePermiseDefenseur } from '../src/games/rpgDefenseur.js';
import { cardById } from '../src/games/rpgCards.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

const entite = (id, carteId = 'ashigaru-des-braises') => ({ id, carteId, name: id, atk: 2, def: 10, pv: 10, pvMax: 10, emplacement: 1, ready: true, malInvocation: false, armes: [] });
function classique() {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], rng: () => .9, lignes: true });
  d.lignes = true; d.tour = 'joueur'; d.phase = 'principale'; d.fenetreReponse = false; d.premierTour = false;
  const a = entite('a'), c = entite('c'); d.joueur.creatures = [a]; d.sorcier.creatures = [c];
  return { d, a, c };
}
function moba() {
  const deck = Array(30).fill('ashigaru-des-braises');
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgMulligan(d, 'joueur', []); rpgMulligan(d, 'sorcier', []); rpgDemarrerManaEssai(d);
  d.joueur.main = ['ashigaru-des-braises']; const a = rpgMobaJouerCreature(d, 'joueur', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d); d.sorcier.main = ['ashigaru-des-braises']; const c = rpgMobaJouerCreature(d, 'sorcier', 'ashigaru-des-braises', 'left', 0).entite;
  rpgFinDeTour(d); Object.assign(a, { ready: true, malInvocation: false });
  // Ces scénarios vérifient les attaques autorisées contre une mêlée.
  // L'Ashigaru du catalogue est à distance : retirer ce statut de la cible.
  c.distance = false;
  return { d, a, c };
}
test('Défenseur imprimé, acquis et anciennes sauvegardes peuvent attaquer', () => {
  for (const garde of [entite('imprime', 'gardien-viking-du-fjord'), { ...entite('acquis'), defenseurAccorde: true }, { ...entite('ancien'), provocation: true }, { ...entite('marque'), defenseur: true }, { ...entite('rapide'), prioriteAttaqueRapide: true }]) assert.equal(rpgPeutAttaquer(garde), true, garde.id);
  assert.equal(rpgPeutAttaquer({ ...entite('nouveau-jarl', 'jarl-au-marteau-de-guerre'), defenseurAccorde: true }), true);
});
test('Duel : les diverses entrées acceptent un Défenseur et consomment son attaque', () => {
  const actions = [
    ({ d, a, c }) => rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, c.id),
    ({ d, a, c }) => rpgAttaquerCreature(d, 'joueur', a.id, c.id),
  ];
  for (const action of actions) {
    const partie = classique(); partie.a.defenseurAccorde = true;
    assert.equal(action(partie).ok, true);
    assert.equal(Boolean(partie.a.attaquee), true);
  }
});
test('PvP accepte et résout une déclaration de Défenseur', () => {
  const { d, a, c } = classique(); a.defenseur = true; d.mulliganFait = { joueur: true, sorcier: true };
  const result = rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: c.id });
  assert.equal(result.ok, true);
  assert.equal(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').ok, true);
  assert.equal(c.pv, 8);
});
test('Conquête accepte et résout une déclaration de Défenseur', () => {
  const { d, a, c } = moba(); a.defenseurAccorde = true;
  const pv = c.pv;
  assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok, true);
  assert.equal(rpgMobaResoudreAttaqueIndividuelle(d, 'joueur').ok, true);
  assert.ok(c.pv < pv);
  assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok, false, 'une seule attaque par tour');
});
test('devenir Défenseur pendant la réponse n’annule pas l’attaque en Duel', () => {
  const { d, a, c } = classique();
  assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, c.id).ok, true);
  a.defenseurAccorde = true;
  const result = rpgResoudreAttaqueIndividuelleClassique(d, 'joueur');
  assert.equal(result.annule, false); assert.equal(c.pv, 8);
});
test('devenir Défenseur pendant la réponse n’annule pas l’attaque en Conquête', () => {
  const { d, a, c } = moba();
  assert.equal(rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, c.id).ok, true);
  const pv = c.pv; a.defenseurAccorde = true;
  const result = rpgMobaResoudreAttaqueIndividuelle(d, 'joueur');
  assert.equal(result.annule, false); assert.ok(c.pv < pv);
});
test('Défenseur ne contourne pas le gel, les Murs ou les restrictions ordinaires', () => {
  for (const restriction of [
    { gelToursRestants: 1 }, { mur: true }, { nePeutPasAttaquer: true },
    { attaquee: true }, { ready: false }, { malInvocation: true },
    { interditePremierTour: true }, { empecheAttaqueToursRestants: 1 },
    { contrePrepare: true }, { defensePreparee: true },
  ]) assert.equal(rpgPeutAttaquer({ ...entite('garde'), defenseur: true, ...restriction }), false, JSON.stringify(restriction));
});
test('un Défenseur peut bloquer et riposter', () => {
  const { d, a, c } = classique(); c.defenseur = true;
  assert.equal(rpgPeutBloquerAttaquant(c, a), true);
  assert.equal(rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, c.id).ok, true);
  assert.equal(rpgResoudreAttaqueIndividuelleClassique(d, 'joueur').ok, true);
  assert.equal(a.pv, 8); assert.equal(c.pv, 8);
});
test('une capacité activée reste utilisable par un Défenseur', () => {
  const { d } = classique(); const scalde = entite('scalde', 'scalde-des-runes');
  scalde.defenseurAccorde = true; d.joueur.creatures = [scalde];
  d.joueur.mana = { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 };
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', scalde.id), true);
});

for (const mode of ['classique', 'conquete']) {
  test(`${mode} : un Défenseur imprimé ne frappe pas directement et l’IA ne le propose pas`, () => {
    const { d, a } = mode === 'classique' ? classique() : moba();
    a.carteId = 'garde-du-voile'; a.defenseur = true;
    d.sorcier.creatures = [];
    // En Conquête, libérer aussi les emplacements des créatures retirées.
    if (d.moba) for (const voie of d.moba.lanes) voie.slots.sorcier.fill(null);
    const choisir = mode === 'classique' ? rpgChoisirAttaqueIndividuelleClassiqueIA : rpgMobaChoisirAttaqueIndividuelleIA;
    const declarer = mode === 'classique' ? rpgDeclarerAttaqueIndividuelleClassique : rpgMobaDeclarerAttaqueIndividuelle;
    assert.equal(choisir(d, 'joueur'), null);
    const avant = JSON.stringify(d);
    assert.equal(declarer(d, 'joueur', a.id, null).ok, false);
    assert.equal(JSON.stringify(d), avant, 'aucune attaque consommée, aucun dégât');
  });
  test(`${mode} : un Défenseur qui attaque doit respecter la priorité adverse`, () => {
    const { d, a, c } = mode === 'classique' ? classique() : moba();
    a.defenseurAccorde = true; c.defenseurAccorde = true;
    const declarer = mode === 'classique' ? rpgDeclarerAttaqueIndividuelleClassique : rpgMobaDeclarerAttaqueIndividuelle;
    assert.equal(declarer(d, 'joueur', a.id, null).ok, false, 'pas de frappe directe à travers le Défenseur');
    assert.equal(declarer(d, 'joueur', a.id, c.id).ok, true);
  });
  test(`${mode} : Défenseur avec Attaque ciblée résout sa frappe`, () => {
    const { d, a, c } = mode === 'classique' ? classique() : moba();
    a.defenseurAccorde = true; a.coupRapide = true;
    const declarer = mode === 'classique' ? rpgDeclarerAttaqueIndividuelleClassique : rpgMobaDeclarerAttaqueIndividuelle;
    const resoudre = mode === 'classique' ? rpgResoudreAttaqueIndividuelleClassique : rpgMobaResoudreAttaqueIndividuelle;
    const pv = c.pv;
    assert.equal(declarer(d, 'joueur', a.id, c.id).ok, true);
    assert.equal(resoudre(d, 'joueur').annule, false);
    assert.ok(c.pv < pv);
  });
}

test('les restrictions imprimées des Murs et du Drakkar restent distinctes de Défenseur', () => {
  for (const id of ['tour-de-neige', 'drakkar-a-tete-de-dragon']) {
    const carte = cardById(id);
    assert.equal(rpgPeutAttaquer({ ...entite(id, id), mur: carte.mur, nePeutPasAttaquer: carte.nePeutPasAttaquer, defenseur: true }), false);
  }
});

for (const mode of ['classique', 'conquete']) {
  for (const marqueur of [{ defenseurAccorde: true }, { provocation: true }, { prioriteAttaqueRapide: true }, { defenseur: true, envol: true }, { defenseur: true, infiltration: true }, { defenseur: true, coupRapide: true }, { defenseur: true, distance: true }]) {
    test(`${mode} : aucune attaque directe pour ${JSON.stringify(marqueur)}`, () => {
      const { d, a } = mode === 'classique' ? classique() : moba();
      Object.assign(a, marqueur);
      d.sorcier.creatures = [];
      if (d.moba) for (const voie of d.moba.lanes) voie.slots.sorcier.fill(null);
      const declarer = mode === 'classique' ? rpgDeclarerAttaqueIndividuelleClassique : rpgMobaDeclarerAttaqueIndividuelle;
      const avant = JSON.stringify(d);
      assert.equal(declarer(d, 'joueur', a.id, null).ok, false);
      assert.equal(JSON.stringify(d), avant);
    });
  }
  test(`${mode} : devenir Défenseur annule une frappe directe en attente`, () => {
    const { d, a } = mode === 'classique' ? classique() : moba();
    d.sorcier.creatures = [];
    if (d.moba) for (const voie of d.moba.lanes) voie.slots.sorcier.fill(null);
    const declarer = mode === 'classique' ? rpgDeclarerAttaqueIndividuelleClassique : rpgMobaDeclarerAttaqueIndividuelle;
    const resoudre = mode === 'classique' ? rpgResoudreAttaqueIndividuelleClassique : rpgMobaResoudreAttaqueIndividuelle;
    assert.equal(declarer(d, 'joueur', a.id, null).ok, true, 'la créature ordinaire peut attaquer directement');
    a.defenseurAccorde = true;
    const pv = d.sorcier.pv;
    assert.equal(resoudre(d, 'joueur').annule, true);
    assert.equal(d.sorcier.pv, pv);
  });
}

test('les entrées historiques et PvP refusent une frappe directe de Défenseur sans mutation', () => {
  for (const action of [
    ({ d, a }) => rpgAttaquerSorcier(d, 'joueur', a.id),
    ({ d, a }) => rpgLancerAttaque(d, 'joueur', [a.id]),
    ({ d, a }) => rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: null }),
  ]) {
    const p = classique(); p.d.sorcier.creatures = []; p.a.defenseurAccorde = true;
    p.d.mulliganFait = { joueur: true, sorcier: true };
    const avant = JSON.stringify(p.d);
    assert.equal(action(p).ok, false);
    assert.equal(JSON.stringify(p.d), avant);
  }
});

test('en combat collectif, un Défenseur non bloqué ne blesse pas le sorcier', () => {
  const { d, a } = classique(); a.defenseurAccorde = true;
  const pv = d.sorcier.pv;
  assert.equal(rpgLancerAttaque(d, 'joueur', [a.id], { [a.id]: [] }).ok, true);
  assert.equal(d.sorcier.pv, pv);
  assert.equal(a.attaquee, true);
});


for (const mode of ['classique', 'conquete']) for (const cote of ['joueur', 'sorcier']) {
  const cibles = mode === 'classique' ? rpgCiblesIndividuellesClassique : rpgMobaCiblesIndividuelles;
  const declarer = mode === 'classique' ? rpgDeclarerAttaqueIndividuelleClassique : rpgMobaDeclarerAttaqueIndividuelle;
  const resoudre = mode === 'classique' ? rpgResoudreAttaqueIndividuelleClassique : rpgMobaResoudreAttaqueIndividuelle;
  const choisir = mode === 'classique' ? rpgChoisirAttaqueIndividuelleClassiqueIA : rpgMobaChoisirAttaqueIndividuelleIA;
  function scene() {
    const p = mode === 'classique' ? classique() : moba();
    if (cote === 'sorcier') [p.a, p.c] = [p.c, p.a];
    Object.assign(p.a, { ready: true, malInvocation: false, interditePremierTour: false, distance: false });
    Object.assign(p.c, { distance: false, atk: 1, pv: 10, def: 10 });
    Object.assign(p.d, { tour: cote, phase: 'principale' });
    return p;
  }
  for (const marqueur of [
    { defenseur: true }, { defenseurAccorde: true }, { provocation: true },
    { prioriteAttaqueRapide: true }, { carteId: 'gardien-viking-du-fjord' },
    { defenseur: true, coupRapide: true }, { defenseur: true, distance: true },
    { defenseur: true, envol: true }, { defenseur: true, infiltration: true },
  ]) test(`${mode} ${cote} : Défenseur vise seulement les mêlées ${JSON.stringify(marqueur)}`, () => {
    const { d, a, c } = scene();
    Object.assign(a, marqueur);
    c.distance = true;
    // La priorité d'un Défenseur adverse à distance ne crée pas de cible légale.
    c.defenseurAccorde = true;
    const avant = JSON.stringify(d);
    assert.deepEqual(cibles(d, cote, a.id), { cibles: [], directe: false });
    assert.equal(choisir(d, cote), null);
    assert.equal(declarer(d, cote, a.id, c.id).ok, false);
    assert.equal(declarer(d, cote, a.id, null).ok, false);
    assert.equal(JSON.stringify(d), avant, 'refus sans consommation ni dégâts');
    // Le statut actuel décide, pas le nom de la carte ni sa rangée.
    c.distance = false;
    assert.ok(cibles(d, cote, a.id).cibles.includes(c.id));
    assert.equal(declarer(d, cote, a.id, c.id).ok, true);
    assert.equal(resoudre(d, cote).annule, false);
  });
  for (const changement of ['cible-distance', 'attaquant-defenseur']) {
    test(`${mode} ${cote} : revalidation après ${changement}`, () => {
      const { d, a, c } = scene();
      if (changement === 'cible-distance') a.defenseurAccorde = true;
      else c.distance = true;
      assert.equal(declarer(d, cote, a.id, c.id).ok, true);
      if (changement === 'cible-distance') c.distance = true;
      else a.defenseurAccorde = true;
      const pv = c.pv;
      assert.equal(resoudre(d, cote).annule, true);
      assert.equal(c.pv, pv);
    });
  }
  test(`${mode} ${cote} : un Défenseur peut toujours défendre contre une attaque à distance`, () => {
    const { d, a, c } = scene();
    a.distance = true; c.defenseurAccorde = true;
    assert.equal(rpgPeutBloquerAttaquant(c, a), true);
    assert.equal(declarer(d, cote, a.id, c.id).ok, true);
    assert.equal(resoudre(d, cote).annule, false);
  });
}

test('les entrées historiques et PvP refusent aussi les cibles à distance', () => {
  for (const action of [
    ({ d, a, c }) => rpgAttaquerCreature(d, 'joueur', a.id, c.id),
    ({ d, a, c }) => rpgLancerAttaque(d, 'joueur', [a.id], {}, null, [], { [a.id]: c.id }),
    ({ d, a, c }) => rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [a.id], cibleId: c.id }),
  ]) {
    const p = classique(); p.a.defenseurAccorde = true; p.a.coupRapide = true; p.c.distance = true;
    p.d.mulliganFait = { joueur: true, sorcier: true };
    const avant = JSON.stringify(p.d);
    assert.equal(action(p).ok, false);
    assert.equal(JSON.stringify(p.d), avant);
  }
});
test('un site éveillé n’est pas une créature de mêlée pour un Défenseur', () => {
  const attaquant = { defenseur: true };
  assert.equal(cibleAttaquePermiseDefenseur(attaquant, { carteId: 'source-de-bimini', siteEveille: true }), false);
});
