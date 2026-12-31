import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, statSync } from 'node:fs';
import { cardById, RPG_MAGIE_CARDS } from '../src/games/rpgCards.js';
import { RPG_DRAGONS_CREATURES } from '../src/games/rpgDragons.js';
import { COLLECTION_DEPART } from '../src/games/rpgCollection.js';
import { carteAuVivier } from '../src/games/rpgBoosters.js';
import { cardArt, cardArtFurie } from '../src/games/rpgCardArt.js';
import { retoursAuDeckInvocation } from '../src/games/rpgInvocation.js';
import { texteEffetActivation, texteActivation } from '../src/games/rpgActivationTexte.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { choisirCibleAutoIA } from '../src/games/rpgAI.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgLancerMagie, rpgActiverCapacite, rpgResoudreEffetCreatureEnAttente, rpgBlesserCreature } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaLancerMagie, rpgMobaActiverCapacite, rpgMobaChoixActivation, rpgMobaPlacementCoherent, rpgMobaPasserEffetCreature, MOBA_CARTES_AUTORISEES } from '../src/games/rpgMobaLocal.js';
const autre = c => c === 'joueur' ? 'sorcier' : 'joueur';
function partie(mode = 'Duel', side = 'joueur') {
  const d = (mode === 'Conquête' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], pvp: true, joueurCouleurs: ['sable', 'braise'], sorcierCouleurs: ['sable', 'braise'], modeMana: 'essai', lignes: mode !== 'Conquête', rng: () => .99 });
  Object.assign(d, { tour: side, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true, mulliganFait: { joueur: true, sorcier: true } });
  for (const c of ['joueur', 'sorcier']) Object.assign(d[c], { or: 100, manaChoixEnAttente: false, main: [], deck: Array(20).fill('chien-du-guet') });
  return d;
}
function poser(d, side, id = 'chien-du-guet', slot = 0, lane = 'left') {
  const tour = d.tour; d.tour = side; d[side].invocationNormaleJouee = false;
  if (d.moba) { d.moba.creaturesJouees[side] = false; if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = []; }
  const retourIds = Array(retoursAuDeckInvocation(cardById(id), d, side)).fill('chien-du-guet');
  d[side].main.push(id, ...retourIds);
  const options = { retourIds, emplacement: slot };
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, lane, slot, options) : rpgJouerCreature(d, side, id, null, options);
  assert.ok(r.ok, `${id}: ${JSON.stringify(r)}`); d.tour = tour;
  return r.entite;
}
function lancer(d, mode, side, id, cibleId) {
  d[side].main.push(id);
  return mode === 'Conquête' ? rpgMobaLancerMagie(d, side, id, cibleId)
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: id, cibleId })
      : rpgLancerMagie(d, side, id, cibleId);
}
function activer(d, mode, side, source, cibleId = null, zone = null) {
  return mode === 'Conquête' ? rpgMobaActiverCapacite(d, side, source.id, { cibleId, ...(zone ? { zone } : {}) })
    : mode === 'PvP' ? rpgPvpAppliquer(d, side, { type: 'activer', capacite: true, entiteId: source.id, cibleId, zone })
      : rpgActiverCapacite(d, side, source.id, cibleId, { zone });
}
function pret(e) { e.malInvocation = false; e.ready = true; }

// Les deux anciens sorts de dragons ne sont plus des cartes à jouer.
for (const brut of RPG_DRAGONS_CREATURES) test(`${brut.id} : catalogue, collection, Conquête et illustration optimisée`, () => {
  const c = cardById(brut.id);
  assert.ok(c); if (c.kind === 'magie') assert.ok(COLLECTION_DEPART.includes(c.id)); assert.ok(carteAuVivier(c.id));
  assert.ok(MOBA_CARTES_AUTORISEES.includes(c.id));
  assert.match(cardArt(c.id), new RegExp(`/cards/${c.id}\\.jpg`));
  const file = new URL(`../public/cards/${c.id}.jpg`, import.meta.url);
  assert.ok(existsSync(file)); assert.ok(statSync(file).size < 260 * 1024);
  if (c.kind === 'magie') { assert.ok(RPG_MAGIE_CARDS.includes(c)); assert.equal(c.effet.tours, 1); assert.equal(texteEffetActivation(c.effet), c.text); }
});
test('les quatre profils et la seconde illustration Furie correspondent à la demande', () => {
  const feu = cardById('dragon-du-brasier'), eau = cardById('drake-des-marees'), noir = cardById('dragon-de-la-malediction'), glace = cardById('dragon-du-givre');
  assert.deepEqual([feu.cost, feu.atk, feu.def, feu.fauchage, feu.envol], [8, 8, 5, true, true]);
  assert.deepEqual([eau.cost, eau.atk, eau.def, eau.rapidite, eau.clairvoyance, eau.envol], [5, 4, 4, true, true, true]);
  assert.deepEqual([noir.cost, noir.atk, noir.def, noir.malediction.atk, noir.envol], [7, 6, 6, 1, true]);
  assert.deepEqual([glace.cost, glace.atk, glace.def, glace.furie, glace.envol, glace.overkill], [5, 4, 6, 2, true, true]);
  assert.match(cardArtFurie(glace.id), /dragon-du-givre-furie\.jpg/);
  assert.ok(existsSync(new URL('../public/cards/dragon-du-givre-furie.jpg', import.meta.url)));
  assert.match(texteActivation(glace), /S’inflige 1 dégât/);
  assert.match(texteActivation(noir), /Inflige 3 dégâts/);
  assert.ok(effetsDetailles(cardById('essor-des-dragons')).pastilles.some(p => p.cle === 'envol'));
});

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  for (const [id, atk, def, mot] of [['essor-des-dragons', 2, 2, 'envol'], ['soif-du-dragon', 3, 0, 'volDeVie']]) {
    test(`${mode} ${side} ${id} : pas de cible, pas de paiement`, () => {
      const d = partie(mode, side), or = d[side].or;
      assert.equal(lancer(d, mode, side, id, null).ok, false); assert.equal(d[side].or, or); assert.ok(d[side].main.includes(id));
    });
  }
  test(`${mode} ${side} : la rangée de feu touche les alliées en rang, mais ni sa source ni l’autre camp`, () => {
    const d = partie(mode, side), adv = autre(side), dragon = poser(d, side, 'dragon-du-brasier');
    const allie = poser(d, side, 'drake-des-marees', mode === 'Conquête' ? 0 : 4, mode === 'Conquête' ? 'right' : 'left');
    if (!d.moba) allie.emplacement = 3;
    const ennemi = poser(d, adv, 'drake-des-marees', 0, d.moba ? 'right' : 'left');
    const voisin = poser(d, adv, 'drake-des-marees', 1);
    pret(dragon); const zone = d.moba ? { forme: 'rangee-moba', camp: side } : { forme: 'rangee', camp: side, ligne: 'front' };
    const pv = [dragon, allie, ennemi, voisin].map(e => e.pv);
    assert.ok(activer(d, mode, side, dragon, null, zone).ok);
    assert.deepEqual([dragon, allie, ennemi, voisin].map(e => e.pv), [pv[0], pv[1] - 3, pv[2], pv[3]]);
    assert.equal(activer(d, mode, side, dragon, null, zone).ok, false);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
  test(`${mode} ${side} : souffle noir = dégâts réels et soin fixe de 3`, () => {
    const d = partie(mode, side), adv = autre(side), dragon = poser(d, side, 'dragon-de-la-malediction'); pret(dragon);
    const camp = d.moba ? d.moba.lanes.find(l => l.id === 'left').hp : null;
    if (camp) camp[side] = 8; else { d[side].pv = 10; d[adv].bouclier = 2; }
    const pv = camp ? camp[adv] : d[adv].pv;
    assert.ok(activer(d, mode, side, dragon).ok);
    if (camp) { assert.equal(camp[side], 11); assert.equal(camp[adv], pv - 3); assert.ok(rpgMobaPlacementCoherent(d)); }
    else { assert.equal(d[side].pv, 13); assert.equal(d[adv].pv, pv - 1); assert.equal(d[adv].bouclier, 0); assert.equal(d[adv].degatsRecus, 1); }
  });
  test(`${mode} ${side} : le givre se blesse sans débiter le sorcier, inflige 2 et gèle`, () => {
    const d = partie(mode, side), dragon = poser(d, side, 'dragon-du-givre'), cible = poser(d, autre(side), 'drake-des-marees'); pret(dragon);
    const pv = d[side].pv, ciblePv = cible.pv;
    assert.ok(activer(d, mode, side, dragon, cible.id).ok);
    assert.equal(dragon.pv, 5); assert.equal(d[side].pv, pv); assert.equal(cible.pv, ciblePv - 2); assert.ok(cible.gelToursRestants > 0);
    if (d.moba) assert.ok(rpgMobaPlacementCoherent(d));
  });
}

test('IA : les deux sorts choisissent un allié unique, sans modifier le plateau', () => {
  const d = partie(), cible = poser(d, 'joueur');
  const avant = JSON.stringify(d);
  for (const id of ['essor-des-dragons', 'soif-du-dragon']) assert.equal(choisirCibleAutoIA(d, 'joueur', cardById(id)), cible.id);
  assert.equal(JSON.stringify(d), avant);
});
test('givre : la blessure déclenche Furie 2 et la mort de la source ne contre pas le tir', () => {
  for (const vie of [4, 1]) {
    const d = partie(), dragon = poser(d, 'joueur', 'dragon-du-givre'), cible = poser(d, 'sorcier', 'drake-des-marees'); pret(dragon);
    dragon.pv = dragon.def = vie;
    assert.ok(activer(d, 'Duel', 'joueur', dragon, cible.id).ok);
    assert.equal(cible.pv, 2); assert.ok(cible.gelToursRestants > 0);
    if (vie === 4) assert.equal(dragon.atk, 6); else assert.ok(!d.joueur.creatures.includes(dragon));
  }
});
test('Conquête : zone invalide refusée avant toute consommation', () => {
  const d = partie('Conquête'), dragon = poser(d, 'joueur', 'dragon-du-brasier'); pret(dragon);
  assert.equal(rpgMobaChoixActivation(d, 'joueur', dragon.id).length, 2, 'la rangée de chaque camp');
  const avant = JSON.stringify(d);
  assert.equal(activer(d, 'Conquête', 'joueur', dragon, null, { forme: 'rangee-moba', camp: 'nul' }).ok, false);
  assert.equal(JSON.stringify(d), avant);
});

for (const mode of ['Duel', 'Conquête']) {
  for (const id of ['essor-des-dragons', 'soif-du-dragon']) {
    for (const genre of ['absente', 'sorcier', 'site-eveille', 'site']) test(`${mode} ${id} : refuse une cible ${genre} sans dépenser l’or`, () => {
      const d = partie(mode), cible = poser(d, 'joueur');
      if (genre.startsWith('site')) Object.assign(cible, { carteId: 'forge-des-monnaies-ardentes', site: true, siteEveille: genre === 'site-eveille' });
      d.joueur.main.push(id); const or = d.joueur.or;
      const r = mode === 'Conquête' ? rpgMobaLancerMagie(d, 'joueur', id, genre === 'absente' ? 'inconnue' : genre === 'sorcier' ? 'sorcier' : cible.id)
        : rpgLancerMagie(d, 'joueur', id, genre === 'absente' ? 'inconnue' : genre === 'sorcier' ? 'sorcier' : cible.id);
      assert.equal(r.ok, false); assert.equal(d.joueur.or, or); assert.ok(d.joueur.main.includes(id)); assert.ok(!cible.envol && !cible.volDeVie);
    });
  }
  test(`${mode} : le givre annoncé ne se blesse qu’une fois à la résolution sérialisée`, () => {
    let d = partie(mode); const dragon = poser(d, 'joueur', 'dragon-du-givre'), cible = poser(d, 'sorcier', 'drake-des-marees'); pret(dragon);
    const r = d.moba ? rpgMobaActiverCapacite(d, 'joueur', dragon.id, { cibleId: cible.id }, { differerResolution: true })
      : rpgActiverCapacite(d, 'joueur', dragon.id, cible.id, { attendreReponse: true, differerResolution: true });
    assert.ok(r.ok); assert.equal(dragon.pv, 6);
    // Le flash ne réserve pas de PV : c'est l'effet résolu qui blesse.
    if (d.activationFlashEnAttente) {
      // La même entrée canonique que celle de l'interface après son flash.
      // Import différé pour conserver le test en dehors du cycle de modules.
      return import('../src/games/rpgDuel.js').then(({ rpgReprendreActivationApresFlash }) => {
        d = JSON.parse(JSON.stringify(d));
        assert.ok(rpgReprendreActivationApresFlash(d).ok);
        if (d.effetCreatureEnAttente) assert.ok((d.moba ? rpgMobaPasserEffetCreature : rpgResoudreEffetCreatureEnAttente)(d, 'sorcier').ok);
        assert.equal(d.joueur.creatures.find(e => e.id === dragon.id).pv, 5);
        assert.equal(d.sorcier.creatures.find(e => e.id === cible.id).pv, 2);
      });
    }
    assert.fail('Le flash de capacité doit précéder la résolution.');
  });
}

test('Conquête : le dragon du brasier s’épargne dans sa propre rangée', () => {
  const d = partie('Conquête'), dragon = poser(d, 'joueur', 'dragon-du-brasier'); pret(dragon);
  assert.ok(activer(d, 'Conquête', 'joueur', dragon, null, { forme: 'rangee-moba', camp: 'joueur' }).ok);
  assert.equal(dragon.pv, 5); assert.ok(rpgMobaPlacementCoherent(d));
});
test('Conquête : souffle noir létal ferme la voie et restitue les événements de dégâts et de soin', () => {
  const d = partie('Conquête'), dragon = poser(d, 'joueur', 'dragon-de-la-malediction'); pret(dragon);
  const voie = d.moba.lanes.find(l => l.id === 'left'); voie.hp.joueur = 7; voie.hp.sorcier = 3;
  const r = activer(d, 'Conquête', 'joueur', dragon);
  assert.ok(r.ok); assert.equal(voie.conqueredBy, 'joueur'); assert.ok(rpgMobaPlacementCoherent(d));
  assert.ok(r.damageEvents.some(e => e.damage === 3 && e.targetSide === 'sorcier' && e.laneId === 'left'));
  assert.ok(r.healingEvents.some(e => e.healing === 3 && e.side === 'joueur' && e.laneId === 'left'));
});
test('Malédiction -1/-0 s’applique tant que le dragon noir reste en jeu', () => {
  const d = partie(), cible = poser(d, 'sorcier', 'drake-des-marees'), dragon = poser(d, 'joueur', 'dragon-de-la-malediction');
  assert.equal(cible.atk, 3);
  assert.ok(rpgBlesserCreature(d, 'joueur', dragon.id, 20, 'braise').ok);
  assert.equal(cible.atk, 4);
});
test('Conquête IA : choisit une rangée profitable, évite les alliés et sait utiliser le souffle noir', () => {
  for (const id of ['dragon-du-brasier', 'dragon-de-la-malediction']) {
    const d = partie('Conquête', 'sorcier'), dragon = poser(d, 'sorcier', id); pret(dragon);
    poser(d, 'joueur', 'drake-des-marees', 0, 'right');
    const avant = JSON.stringify(d), choix = rpgMobaChoisirActivationIA(d);
    assert.equal(JSON.stringify(d), avant); assert.equal(choix?.sourceId, dragon.id);
    if (id === 'dragon-du-brasier') assert.equal(choix.choix.zone.camp, 'joueur');
  }
});


// Les règles activées sont déjà décrites par RpgActivationDescription.
for (const dragon of RPG_DRAGONS_CREATURES) test(`${dragon.id} : pas de doublon imprimé de l’effet activé`, () => {
  assert.doesNotMatch(dragon.text, /activation|effet de réponse/i);
  assert.doesNotMatch(effetsDetailles(cardById(dragon.id)).texte, /activation|effet de réponse/i);
  assert.ok(dragon.activation);
  assert.ok(texteActivation(cardById(dragon.id)).length > 20);
});
