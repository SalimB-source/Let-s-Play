import test from 'node:test';
import assert from 'node:assert/strict';
import { estDefenseur, attaqueDirectePermise } from '../src/games/rpgDefenseur.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { cardById } from '../src/games/rpgCards.js';
import { texteActivation, texteEffetActivation } from '../src/games/rpgActivationTexte.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { choisirActivationIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaCartePourApercu } from '../src/games/rpgMobaPresentation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgActiverCapacite, rpgCiblesActivationLegales,
  rpgPeutActiverCapacite, rpgActiverEffetReponse, rpgAttaquerCreature, rpgReglerHasard, rpgFinDeTour, rpgReprendreActivationApresFlash } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaActiverCapacite,
  rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaChoixActivation, rpgMobaReprendreActivationApresFlash } from '../src/games/rpgMobaLocal.js';

const CHACAL = 'chacal-de-la-garde-d-amayas', LOUP = 'loup-briseur-de-banquise', REPTILE = 'chevalier-reptile-du-sel', GIRAFE = 'girafe-cuirasse-de-sel', OURS = 'ours-du-tonnerre';
const LION = 'lion-des-salines', SCARABEE = 'scarabee-cuirasse-de-sel', FAUCON = 'faucon-cuirasse-de-sel';
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode, side = 'joueur') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true,
    joueurCouleurs: ['sable', 'neige'], sorcierCouleurs: ['sable', 'neige'], modeMana: 'essai', lignes: mode !== 'Conquête', rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
  return d;
}
function poser(d, side, id, slot = 0) {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false;
  if (d.moba) { d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = []; }
  d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', slot, {}) : rpgJouerCreature(d, side, id, null, { emplacement: slot });
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`); d.tour = tour;
  return r.entite;
}
function pret(e) { e.malInvocation = false; e.ready = true; }
function activer(d, mode, side, e, cibleId = null, options = {}) {
  return mode === 'Conquête' ? rpgMobaActiverCapacite(d, side, e.id, { cibleId }, options)
    : mode === 'PvP' && !options.differerResolution ? rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: e.id, cibleId })
      : rpgActiverCapacite(d, side, e.id, cibleId, options);
}
function equiper(d, side, e, id = 'hache-du-faucheur') {
  const tour = d.tour; d.tour = side; d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerArme(d, side, id, e.id) : rpgJouerArme(d, side, id, e.id);
  assert.ok(r.ok, JSON.stringify(r)); d.tour = tour;
}

test('profils demandés et textes activés complets', () => {
  const orc = cardById('orc-des-cendres'), chacal = cardById(CHACAL), loup = cardById(LOUP), lionne = cardById('lionne-des-pistes-royales'), corbeau = cardById('guetteur-corbeau'), reptile = cardById(REPTILE), girafe = cardById(GIRAFE);
  assert.deepEqual([orc.cost, orc.defenseur, orc.contreAttaque], [4, true, true]);
  assert.deepEqual([chacal.atk, chacal.def, Boolean(chacal.contreAttaque), chacal.infiltration, chacal.bouclierInitial], [3, 2, false, true, true]);
  assert.deepEqual([loup.cost, loup.atk, loup.def], [4, 3, 3]);
  assert.deepEqual([lionne.cost, lionne.rapidite, corbeau.cost, corbeau.envol], [5, true, 4, true]);
  assert.deepEqual([reptile.cost, reptile.atk, reptile.def, reptile.defenseur], [4, 4, 4, true]);
  assert.deepEqual([girafe.cost, girafe.atk, girafe.def, girafe.defenseur, girafe.volDeVie, Boolean(girafe.coupCritique)], [5, 2, 6, true, true, false]);
  assert.deepEqual(girafe.bonusBlessureReelle, { atk: 1 }, 'le bonus de blessure reste présent');
  assert.deepEqual([girafe.activation.cible, girafe.activation.effet.type, girafe.activation.effet.amount,
    girafe.activation.effet.perdDefenseurProchainTour], ['aucune', 'soin-creatures', 2, true]);
  assert.match(girafe.text, /Défenseur.*Vol de vie/);
  assert.match(texteEffetActivation(girafe.activation.effet), /2 PV.*perd Défenseur pendant son prochain tour.*fin de ce tour/i);
  assert.match(texteActivation(girafe), /Recharge pendant deux tours de son camp/);
  assert.match(texteEffetActivation(chacal.activation.effet), /égaux à son attaque.*À distance/);
  assert.match(texteEffetActivation(loup.activation.effet), /arme.*4 dégâts/);
  assert.match(texteEffetActivation(reptile.activation.effet), /2 PV.*perd Défenseur pendant son prochain tour.*fin de ce tour/i);
});

test('les trois porteurs de la Cuirasse de sel ont leurs effets activés propres', () => {
  const lion = cardById(LION), scarabee = cardById(SCARABEE), faucon = cardById(FAUCON);
  assert.deepEqual([lion.cost, lion.atk, lion.def, lion.defenseur], [5, 5, 4, true]);
  assert.deepEqual([lion.activation.cible, lion.activation.effet.amount,
    lion.activation.effet.perdDefenseurProchainTour, lion.activation.effet.fauchageProchainTour],
  ['aucune', 2, true, true]);
  assert.match(texteActivation(lion), /Récupère 2 PV.*gagne Fauchage et perd Défenseur pendant son prochain tour.*récupère à la fin/i);

  assert.deepEqual([scarabee.activation.cible, scarabee.activation.effet.type,
    scarabee.activation.effet.selonAttaque, scarabee.activation.effet.bonusAvantCombat],
  ['creature-adverse', 'degats', true, { atk: 1, def: 0, poison: { degats: 1, tours: 2 } }]);
  assert.match(texteEffetActivation(scarabee.activation.effet), /gagne \+1 ATQ et Poison.*nouvelle ATQ.*créature adverse ciblée/i);

  assert.deepEqual([faucon.envol, faucon.activation.cible, faucon.activation.effet.cible,
    faucon.activation.effet.atk, faucon.activation.effet.def, faucon.activation.effet.envol,
    faucon.activation.effet.exclutSoi],
  [true, 'creature-amie', 'creature-amie', 2, 0, true, true]);
  assert.match(texteEffetActivation(faucon.activation.effet), /Une autre créature alliée ciblée gagne \+2\/\+0 et Envol/i);
  assert.match(texteActivation(faucon), /Une autre créature alliée ciblée gagne \+2\/\+0 et Envol.*Recharge pendant deux tours/i);
  const seigneur = cardById('seigneur-des-machoires');
  assert.deepEqual([seigneur.activation.nom, seigneur.activation.sortAssocie, seigneur.activation.effet],
    ['Lame de mer', 'lame-de-mer', { type: 'debuff', atk: -3, def: -3, cible: 'creature', exilEnMourant: true }]);
});

test('la réduction de tirs du Crocodile ne remplace pas sa Lame de mer', () => {
  const d = partie('Duel'); const seigneur = poser(d, 'joueur', 'seigneur-des-machoires');
  const cible = poser(d, 'sorcier', 'chien-du-guet');
  pret(seigneur); Object.assign(cible, { pv: 2, pvMax: 2, def: 2 });
  const resultat = activer(d, 'Duel', 'joueur', seigneur, cible.id);
  assert.ok(resultat.ok, JSON.stringify(resultat));
  assert.equal(d.sorcier.creatures.includes(cible), false);
  assert.ok(d.sorcier.exil.includes('chien-du-guet'));
});

test('l’Ours du tonnerre garde son profil et Fauchage, avec Frappe sismique en recharge', () => {
  const c = cardById(OURS);
  assert.deepEqual([c.element, c.cost, c.atk, c.def, c.fauchage], ['neige', 6, 5, 5, true]);
  assert.deepEqual([c.activation.nom, c.activation.cible,
    c.activation.effet.type, c.activation.effet.amount, c.activation.effet.zoneAttaqueSource],
  ['Frappe sismique', 'aucune', 'degats', 2, true]);
  assert.match(c.text, /Fauchage.*Effet activé.*Frappe sismique.*Recharge pendant deux tours.*2 dégâts.*zone d’attaque.*même colonne physique/);
  assert.match(texteActivation(c), /Frappe sismique.*2 dégâts.*chaque créature adverse.*zone d’attaque.*Recharge pendant deux tours/);
  assert.match(texteActivation(rpgMobaCartePourApercu(c)), /même colonne physique/);
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : Frappe sismique touche sa zone seulement, sans blesser les alliés`, () => {
    const d = partie(mode, side), adv = autre(side), conquete = mode === 'Conquête';
    const source = poser(d, side, OURS, conquete ? 0 : 1);
    const allie = poser(d, side, 'chien-du-guet', conquete ? 1 : 0);
    pret(source);
    const victimes = conquete
      ? [poser(d, adv, 'chien-du-guet', 0)]
      : [0, 1, 2].map(slot => poser(d, adv, 'chien-du-guet', slot));
    const horsZone = poser(d, adv, 'chien-du-guet', conquete ? 1 : 3);
    for (const cible of [...victimes, horsZone]) Object.assign(cible, { pv: 10, pvMax: 10, def: 10 });

    assert.equal(rpgCiblesActivationLegales(d, side, source.id), null, 'l’activation ne désigne pas de cible');
    assert.ok(rpgPeutActiverCapacite(d, side, source.id));
    if (conquete) assert.deepEqual(rpgMobaChoixActivation(d, side, source.id), [{ cibleId: null }]);
    const r = activer(d, mode, side, source);
    assert.ok(r.ok, JSON.stringify(r));
    assert.deepEqual(victimes.map(cible => cible.pv), victimes.map(() => 8));
    assert.equal(horsZone.pv, 10);
    assert.equal(allie.pv, 2, 'les alliés ne font pas partie de la zone adverse');
    assert.equal(source.pv, 5);
    assert.equal(rpgPeutActiverCapacite(d, side, source.id), false, 'l’activation est en recharge pendant deux tours de son camp');
    assert.equal(activer(d, mode, side, source).ok, false);
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : le chacal utilise son attaque actuelle et sort d’Infiltration`, () => {
    const d = partie(mode, side), adv = autre(side), s = poser(d, side, CHACAL), c = poser(d, adv, 'guetteur-corbeau');
    c.infiltration = false; c.pv = c.pvMax = c.def = 15;
    pret(s); s.atk = 5;
    assert.ok(rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    const r = activer(d, mode, side, s, c.id); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(c.pv, 10); assert.equal(s.infiltration, false);
    assert.equal(s.bouclier, 1); assert.equal(s.contreAttaque, false);
    assert.equal(activer(d, mode, side, s, c.id).ok, false, 'toujours en recharge ce tour-ci');
  });
  test(`${mode} ${side} : ni mêlée, ni Infiltration, ni Site visables par le chacal`, () => {
    const d = partie(mode, side), adv = autre(side), s = poser(d, side, CHACAL), c = poser(d, adv, 'guetteur-corbeau'); pret(s);
    assert.ok(!rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    assert.equal(activer(d, mode, side, s, c.id).ok, false);
    c.infiltration = false; c.distance = false;
    assert.ok(!rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    assert.equal(activer(d, mode, side, s, c.id).ok, false);
    assert.ok(!s.activationUtiliseeMatch && s.infiltration, 'le refus ne consomme rien');
  });
  test(`${mode} ${side} : le loup brise l’arme puis inflige 4 dégâts`, () => {
    const d = partie(mode, side), adv = autre(side), s = poser(d, side, LOUP), c = poser(d, adv, 'ours-du-tonnerre');
    equiper(d, adv, c); pret(s);
    const pv = c.pv, atk = c.atk;
    assert.ok(rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    const r = activer(d, mode, side, s, c.id); assert.ok(r.ok, JSON.stringify(r));
    assert.ok(!c.arme); assert.ok(d[adv].cimetiere.includes('hache-du-faucheur'));
    assert.equal(c.pv, pv - 4); assert.ok(c.atk < atk, 'bonus d’arme retiré');
  });
  test(`${mode} ${side} : pas d’impact sur une créature sans arme ou infiltrée`, () => {
    const d = partie(mode, side), adv = autre(side), s = poser(d, side, LOUP);
    let c = poser(d, adv, 'ours-du-tonnerre'); pret(s);
    assert.ok(!rpgCiblesActivationLegales(d, side, s.id).includes(c.id));
    assert.equal(activer(d, mode, side, s, c.id).ok, false);
    // Une intention PvP refusée restaure les entités depuis sa copie.
    c = d[adv].creatures.find(e => e.id === c.id);
    equiper(d, adv, c); c.infiltration = true;
    assert.equal(activer(d, mode, side, s, c.id).ok, false); assert.ok(c.arme);
  });
  test(`${mode} ${side} : le reptile ne soigne que lui-même, maximum 4 PV`, () => {
    const d = partie(mode, side), s = poser(d, side, REPTILE), allie = poser(d, side, 'ours-du-tonnerre', 1);
    pret(s); s.pv = s.def = 3; allie.pv = allie.def = 2;
    const pvJoueur = d[side].pv;
    const r = activer(d, mode, side, s); assert.ok(r.ok, JSON.stringify(r));
    assert.equal(s.pv, 4); assert.equal(s.pvMax, 4); assert.equal(allie.pv, 2); assert.equal(d[side].pv, pvJoueur);
    assert.equal(activer(d, mode, side, s).ok, false);
  });
  test(`${mode} ${side} : le soin rend bien 2 PV et la brûlure le bloque`, () => {
    for (const brulure of [false, true]) {
      const d = partie(mode, side), s = poser(d, side, REPTILE); pret(s); s.pv = s.def = 1; s.brulure = brulure;
      assert.ok(activer(d, mode, side, s).ok); assert.equal(s.pv, brulure ? 1 : 3);
    }
  });
  test(`${mode} ${side} : arrivée et étourdissement interdisent les trois activations`, () => {
    for (const id of [CHACAL, LOUP, REPTILE]) {
      const d = partie(mode, side), s = poser(d, side, id);
      assert.equal(rpgPeutActiverCapacite(d, side, s.id), false);
      pret(s); s.etourdissementToursRestants = 1;
      assert.equal(rpgPeutActiverCapacite(d, side, s.id), false);
      assert.equal(activer(d, mode, side, s).ok, false);
    }
  });
}

for (const mode of ['Duel', 'Conquête']) {
  test(`${mode} : le chacal relit l’attaque après le flash et une sérialisation`, () => {
    let d = partie(mode), s = poser(d, 'joueur', CHACAL), c = poser(d, 'sorcier', 'guetteur-corbeau');
    c.infiltration = false; c.pv = c.pvMax = c.def = 20; pret(s);
    assert.ok(activer(d, mode, 'joueur', s, c.id, { differerResolution: true }).ok);
    d = JSON.parse(JSON.stringify(d)); rpgReglerHasard(d, () => .99); s = d.joueur.creatures[0]; c = d.sorcier.creatures[0]; s.atk = 7;
    assert.ok((d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d)).ok);
    assert.equal(c.pv, 13);
  });
  test(`${mode} : le loup ne frappe pas si l’arme disparaît pendant le flash`, () => {
    const d = partie(mode), s = poser(d, 'joueur', LOUP), c = poser(d, 'sorcier', 'ours-du-tonnerre'); equiper(d, 'sorcier', c); pret(s);
    assert.ok(activer(d, mode, 'joueur', s, c.id, { differerResolution: true }).ok);
    c.arme = null; const pv = c.pv;
    assert.ok((d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d)).ok);
    assert.equal(c.pv, pv);
  });
  test(`${mode} : l’IA réserve le soin du reptile à ses propres blessures`, () => {
    const d = partie(mode), s = poser(d, 'joueur', REPTILE), a = poser(d, 'joueur', 'ours-du-tonnerre', 1); pret(s); a.pv = 1;
    const choisir = () => mode === 'Conquête' ? rpgMobaChoisirActivationIA(d, 'joueur') : choisirActivationIA(d, 'joueur');
    assert.equal(choisir(), null); s.pv = s.def = 2; assert.ok(choisir());
  });
}

for (const mode of ['Duel', 'Conquête']) {
  for (const id of [CHACAL, LOUP]) test(`${mode} ${id} : protection et Bouclier bloquent l’effet entier`, () => {
    for (const protection of [false, true]) {
      const d = partie(mode), s = poser(d, 'joueur', id), c = poser(d, 'sorcier', 'ours-du-tonnerre');
      equiper(d, 'sorcier', c); pret(s); c.distance = true;
      if (protection) c.protectionSorts = true;
      else c.bouclier = 1;
      const pv = c.pv;
      const r = activer(d, mode, 'joueur', s, c.id);
      if (protection) assert.equal(r.ok, false);
      else assert.ok(r.ok);
      assert.equal(c.pv, pv); assert.ok(c.arme);
    }
  });
  test(`${mode} : l’IA propose les nouvelles capacités offensives`, () => {
    for (const id of [CHACAL, LOUP]) {
      const d = partie(mode), s = poser(d, 'joueur', id), c = poser(d, 'sorcier', 'ours-du-tonnerre'); pret(s);
      if (id === CHACAL) { c.distance = true; c.pv = c.def = 2; s.atk = 5; }
      else equiper(d, 'sorcier', c);
      if (mode === 'Duel') s.defenseur = true; // Tester la capacité sans concurrence d'une attaque gratuite.
      const choix = mode === 'Conquête' ? rpgMobaChoisirActivationIA(d, 'joueur') : choisirActivationIA(d, 'joueur');
      assert.ok(choix, id);
      assert.equal(choix.choix?.cibleId ?? choix.cibleId, c.id);
    }
  });
  test(`${mode} : le chacal perd sa cible si elle perd À distance pendant le flash`, () => {
    const d = partie(mode), s = poser(d, 'joueur', CHACAL), c = poser(d, 'sorcier', 'guetteur-corbeau'); c.infiltration = false; pret(s);
    assert.ok(activer(d, mode, 'joueur', s, c.id, { differerResolution: true }).ok);
    c.distance = false; const pv = c.pv;
    const r = d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d);
    assert.ok(r.ok && r.dissipe); assert.equal(c.pv, pv);
  });
  test(`${mode} : retirer la source du chacal conserve l’attaque annoncée`, () => {
    const d = partie(mode), s = poser(d, 'joueur', CHACAL), c = poser(d, 'sorcier', 'guetteur-corbeau');
    c.infiltration = false; c.pv = c.pvMax = c.def = 20; pret(s); s.atk = 6;
    assert.ok(activer(d, mode, 'joueur', s, c.id, { differerResolution: true }).ok);
    if (d.moba) for (const lane of d.moba.lanes) lane.slots.joueur = lane.slots.joueur.map(e => e === s.id ? null : e);
    d.joueur.creatures = [];
    const r = d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d);
    assert.ok(r.ok, JSON.stringify(r)); assert.equal(c.pv, 14);
  });
  test(`${mode} : les quatre dégâts du loup peuvent tuer le porteur`, () => {
    const d = partie(mode), s = poser(d, 'joueur', LOUP), c = poser(d, 'sorcier', 'ours-du-tonnerre'); equiper(d, 'sorcier', c); pret(s); c.pv = c.def = 4;
    assert.ok(activer(d, mode, 'joueur', s, c.id).ok);
    assert.ok(!d.sorcier.creatures.some(e => e.id === c.id));
    assert.ok(d.sorcier.cimetiere.includes('ours-du-tonnerre'));
    assert.equal(d.sorcier.cimetiere.filter(id => id === 'hache-du-faucheur').length, 1);
  });
}


function finirTour(d, mode) {
  const avant = d.tour;
  if (mode === 'Conquête') {
    const r = rpgMobaTerminerTour(d, avant);
    assert.ok(r.ok, JSON.stringify(r));
    if (r.reponse) assert.ok(rpgMobaPasserFinDeTour(d, r.reponse).ok);
  } else if (mode === 'PvP') {
    assert.ok(rpgPvpAppliquer(d, avant, { type: 'fin-de-tour' }).ok);
    if (d.tour === avant) assert.ok(rpgPvpAppliquer(d, autre(avant), { type: 'passer-fin-de-tour' }).ok);
  } else rpgFinDeTour(d);
  assert.equal(d.tour, autre(avant));
}

for (const id of [REPTILE, GIRAFE]) for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : Défenseur est perdu uniquement pendant le prochain tour de ${id}`, () => {
    let d = partie(mode, side), s = poser(d, side, id); pret(s); s.pv = s.def = 1;
    assert.ok(estDefenseur(s)); assert.equal(attaqueDirectePermise(s), false);
    assert.ok(activer(d, mode, side, s).ok);
    assert.equal(s.pv, 3); assert.ok(estDefenseur(s), 'pas de perte immédiate');
    assert.ok(s.defenseurSuspenduProchainTour);
    d = JSON.parse(JSON.stringify(d)); rpgReglerHasard(d, () => .99);
    finirTour(d, mode); s = d[side].creatures.find(e => e.carteId === id);
    assert.ok(estDefenseur(s), 'Défenseur conservé pendant le tour adverse');
    finirTour(d, mode); s = d[side].creatures.find(e => e.carteId === id);
    assert.equal(estDefenseur(s), false); assert.equal(attaqueDirectePermise(s), true);
    assert.ok(!pastillesPourCarte({ ...cardById(id), ...s }).some(p => p.cle === 'defenseur'));
    assert.ok(s.defenseurSuspendu); assert.ok(!s.defenseurSuspenduProchainTour);
    d = JSON.parse(JSON.stringify(d)); rpgReglerHasard(d, () => .99);
    finirTour(d, mode); s = d[side].creatures.find(e => e.carteId === id);
    assert.ok(estDefenseur(s), 'Défenseur rétabli à la fin du tour');
    assert.equal(attaqueDirectePermise(s), false);
    finirTour(d, mode); s = d[side].creatures.find(e => e.carteId === id);
    assert.ok(estDefenseur(s), 'pas de répétition au tour suivant');
  });
  test(`${mode} ${side} : le retrait futur de Défenseur de ${id} ne dépend pas du soin effectif`, () => {
    for (const brulure of [false, true]) {
      const d = partie(mode, side), s = poser(d, side, id); pret(s);
      s.pv = s.def = 2; s.brulure = brulure;
      assert.ok(activer(d, mode, side, s).ok);
      assert.equal(s.pv, brulure ? 2 : 4);
      assert.ok(s.defenseurSuspenduProchainTour);
    }
  });
}

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : la Gardienne coûte 6 or et entre comme une 2/2`, () => {
    const d = partie(mode, side); d[side].or = 6;
    const s = poser(d, side, 'gardienne-des-sables-ensevelis');
    assert.equal(d[side].or, 0);
    assert.deepEqual([s.atk, s.pv, s.pvMax], [2, 2, 2]);
    assert.equal(estDefenseur(s), false);
    const c = cardById(s.carteId);
    assert.equal(c.cost, 6); assert.equal(c.arrivee.coutMax, 6);
    assert.ok(c.arrivee.bouclierRenfort, 'effet d’arrivée inchangé');
  });
}

for (const mode of ['Duel', 'Conquête']) test(`${mode} : la suspension du reptile attend la résolution après le flash`, () => {
  let d = partie(mode), s = poser(d, 'joueur', REPTILE); pret(s); s.pv = s.def = 1;
  assert.ok(activer(d, mode, 'joueur', s, null, { differerResolution: true }).ok);
  assert.equal(s.pv, 1); assert.ok(!s.defenseurSuspenduProchainTour);
  d = JSON.parse(JSON.stringify(d)); rpgReglerHasard(d, () => .99);
  assert.ok((d.moba ? rpgMobaReprendreActivationApresFlash(d) : rpgReprendreActivationApresFlash(d)).ok);
  s = d.joueur.creatures.find(e => e.carteId === REPTILE);
  assert.equal(s.pv, 3); assert.ok(s.defenseurSuspenduProchainTour); assert.ok(estDefenseur(s));
});

test('un contre de la capacité du reptile empêche aussi le retrait futur de Défenseur', () => {
  const d = partie('PvP', 'joueur'), s = poser(d, 'joueur', REPTILE), contre = poser(d, 'sorcier', 'sentinelle-du-brasier');
  pret(s); s.pv = s.def = 1;
  assert.ok(rpgActiverCapacite(d, 'joueur', s.id, null, { attendreReponse: true }).effetEnAttente);
  assert.ok(rpgActiverEffetReponse(d, 'sorcier', contre.id).ok);
  assert.equal(s.pv, 1); assert.ok(!s.defenseurSuspenduProchainTour); assert.ok(estDefenseur(s));
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : le Lion des salines se soigne et perd Défenseur pendant son prochain tour`, () => {
    let d = partie(mode, side), lion = poser(d, side, LION); pret(lion);
    lion.pv = lion.def = 2;
    assert.ok(estDefenseur(lion)); assert.equal(lion.fauchage, false);
    assert.ok(activer(d, mode, side, lion).ok);
    assert.equal(lion.pv, 4); assert.equal(lion.pvMax, 4);
    assert.ok(lion.defenseurSuspenduProchainTour); assert.ok(estDefenseur(lion));
    assert.equal(lion.fauchage, false, 'Fauchage attend son prochain tour');
    d = JSON.parse(JSON.stringify(d)); rpgReglerHasard(d, () => .99);
    finirTour(d, mode); lion = d[side].creatures.find(e => e.carteId === LION);
    assert.ok(estDefenseur(lion), 'il garde Défenseur pendant le tour adverse');
    assert.equal(lion.fauchage, false, 'Fauchage ne s’active pas pendant le tour adverse');
    finirTour(d, mode); lion = d[side].creatures.find(e => e.carteId === LION);
    assert.equal(estDefenseur(lion), false, 'Défenseur disparaît à son prochain tour');
    assert.equal(lion.fauchage, true, 'il gagne Fauchage pendant son prochain tour');
    finirTour(d, mode); lion = d[side].creatures.find(e => e.carteId === LION);
    assert.ok(estDefenseur(lion), 'Défenseur revient à la fin de ce tour');
    assert.equal(lion.fauchage, false, 'Fauchage expire à la fin de ce tour');
  });

  test(`${mode} ${side} : le Scarabée gagne +1 ATQ et Poison, puis pique sa cible`, () => {
    const d = partie(mode, side), source = poser(d, side, SCARABEE), allie = poser(d, side, 'chien-du-guet', 1);
    const cible = poser(d, autre(side), 'chien-du-guet');
    pret(source); Object.assign(cible, { pv: 10, pvMax: 10, def: 10 });
    const cibles = rpgCiblesActivationLegales(d, side, source.id);
    assert.ok(cibles.includes(cible.id)); assert.ok(!cibles.includes(allie.id));
    const r = activer(d, mode, side, source, cible.id);
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(source.atk, 3);
    assert.deepEqual(source.poisonAccorde, { degats: 1, tours: 2 });
    assert.deepEqual(rpgCarteEvolution(cardById(SCARABEE), source).poison, { degats: 1, tours: 2 });
    assert.ok(pastillesPourCarte(rpgCarteEvolution(cardById(SCARABEE), source)).some(p => p.cle === 'poison'));
    assert.equal(cible.pv, 7);
    assert.deepEqual(cible.poison, { degats: 1, toursRestants: 2, sourceCarteId: SCARABEE, sourceCote: side });
  });

  test(`${mode} ${side} : le Faucon donne Envol et +2/+0 à un allié ciblé`, () => {
    const d = partie(mode, side), source = poser(d, side, FAUCON), cible = poser(d, side, 'chien-du-guet', 1);
    pret(source);
    const atkAvant = cible.atk, defAvant = cible.def;
    const cibles = rpgCiblesActivationLegales(d, side, source.id);
    assert.ok(!cibles.includes(source.id), 'le Faucon ne peut pas se choisir lui-même');
    assert.ok(cibles.includes(cible.id));
    const refusAutoCiblage = activer(d, mode, side, source, source.id);
    assert.equal(refusAutoCiblage.ok, false, 'le moteur refuse aussi la cible source');
    const r = activer(d, mode, side, source, cible.id);
    assert.ok(r.ok, JSON.stringify(r));
    const cibleApres = d[side].creatures.find(e => e.id === cible.id);
    const sourceApres = d[side].creatures.find(e => e.id === source.id);
    assert.equal(cibleApres.atk, atkAvant + 2); assert.equal(cibleApres.def, defAvant); assert.ok(cibleApres.envol);
    assert.equal(sourceApres.atk, 3, 'la cible alliée seule reçoit le bonus');
  });
}

test('le Poison gagné par le Scarabée s’applique aussi à ses attaques suivantes', () => {
  const d = partie('Duel', 'joueur'), source = poser(d, 'joueur', SCARABEE), cible = poser(d, 'sorcier', 'chien-du-guet');
  pret(source); Object.assign(cible, { pv: 10, pvMax: 10, def: 10 });
  assert.ok(activer(d, 'Duel', 'joueur', source, cible.id).ok);
  cible.poison = null;
  pret(source);
  const attaque = rpgAttaquerCreature(d, 'joueur', source.id, cible.id);
  assert.ok(attaque.ok, JSON.stringify(attaque));
  assert.equal(cible.pv, 4, 'la frappe activée (3) puis l’attaque normale (3) ont touché');
  assert.deepEqual(cible.poison, { degats: 1, toursRestants: 2, sourceCarteId: SCARABEE, sourceCote: 'joueur' });
});

test('Duel et PvP : l’IA sait choisir la Piqûre du Scarabée et le renfort du Faucon', () => {
  for (const mode of ['Duel', 'PvP']) {
    {
      const d = partie(mode), source = poser(d, 'joueur', SCARABEE), cible = poser(d, 'sorcier', 'ours-du-tonnerre');
      pret(source); source.defenseur = true; Object.assign(cible, { pv: 3, pvMax: 3, def: 3 });
      const choix = choisirActivationIA(d, 'joueur');
      assert.equal(choix?.entiteId, source.id, `${mode}: Scarabée`);
      assert.equal(choix?.cibleId, cible.id, `${mode}: cible de la Piqûre`);
    }
    {
      const d = partie(mode), source = poser(d, 'joueur', FAUCON), cible = poser(d, 'joueur', 'chien-du-guet', 1);
      pret(source); source.defenseur = true;
      const choix = choisirActivationIA(d, 'joueur');
      assert.equal(choix?.entiteId, source.id, `${mode}: Faucon`);
      assert.ok(rpgCiblesActivationLegales(d, 'joueur', source.id).includes(choix?.cibleId), `${mode}: cible légale du renfort`);
    }
  }
});

test('Conquête : l’IA choisit la Piqûre du Scarabée et le renfort ciblé du Faucon', () => {
  {
    const d = partie('Conquête'), source = poser(d, 'joueur', SCARABEE), cible = poser(d, 'sorcier', 'ours-du-tonnerre');
    pret(source); Object.assign(cible, { pv: 10, pvMax: 10, def: 10 });
    const choix = rpgMobaChoisirActivationIA(d, 'joueur');
    assert.equal(choix?.sourceId, source.id); assert.equal(choix?.choix?.cibleId, cible.id);
  }
  {
    const d = partie('Conquête'), source = poser(d, 'joueur', FAUCON), cible = poser(d, 'joueur', 'chien-du-guet', 1);
    pret(source);
    const choix = rpgMobaChoisirActivationIA(d, 'joueur');
    assert.equal(choix?.sourceId, source.id); assert.equal(choix?.choix?.cibleId, cible.id);
  }
});

for (const mode of ['Duel', 'PvP', 'Conquête']) test(`${mode} : cinq pièces ne suffisent plus pour la Gardienne`, () => {
  const d = partie(mode), id = 'gardienne-des-sables-ensevelis';
  d.joueur.or = 5; d.joueur.main = [id];
  const avant = JSON.stringify(d);
  const r = mode === 'Conquête' ? rpgMobaJouerCreature(d, 'joueur', id, 'left', 0)
    : mode === 'PvP' ? rpgPvpAppliquer(d, 'joueur', { type: 'jouer-carte', carteId: id }) : rpgJouerCreature(d, 'joueur', id);
  assert.equal(r.ok, false); assert.equal(JSON.stringify(d), avant);
});
