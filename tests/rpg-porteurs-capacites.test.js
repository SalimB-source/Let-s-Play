import test from 'node:test';
import assert from 'node:assert/strict';
import { estDefenseur, choixAttaque } from '../src/games/rpgDefenseur.js';
import { pastillesPourCarte } from '../src/games/effetIcons.js';
import { cardById, cardColors, RPG_JETON_CARDS } from '../src/games/rpgCards.js';
import { texteActivation, texteEffetActivation } from '../src/games/rpgActivationTexte.js';
import { rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { choisirActivationIA, choisirCarteIA, rpgProfilIA } from '../src/games/rpgAI.js';
import { rpgMobaChoisirActivationIA } from '../src/games/rpgMobaAI.js';
import { CARTES_COMBAT_AUDITEES } from '../src/games/rpgMobaAudit.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgMobaCartePourApercu, rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgActiverCapacite, rpgCiblesActivationLegales,
  rpgPeutActiverCapacite, rpgActiverEffetReponse, rpgAttaquerCreature, rpgLancerAttaque,
  rpgResoudreEffetCreatureEnAttente, rpgReglerHasard, rpgFinDeTour,
  rpgReprendreActivationApresFlash } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaActiverCapacite,
  rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaChoixActivation,
  rpgMobaPlacementCoherent, rpgMobaDeclarerAttaque, rpgMobaLancerAttaque,
  MOBA_CARTES_AUTORISEES, rpgMobaReprendreActivationApresFlash } from '../src/games/rpgMobaLocal.js';
import { rendreEffetsRetires } from './fixtures/effetsRetires.js';

// Mécaniques du moteur vérifiées avec les effets que ces créatures portaient.
rendreEffetsRetires('chevalier-chien-des-salines');

const CHACAL = 'chacal-de-la-garde-d-amayas', LOUP = 'loup-briseur-de-banquise', REPTILE = 'chevalier-reptile-du-sel', GIRAFE = 'girafe-cuirasse-de-sel', OURS = 'ours-du-tonnerre';
const LION = 'lion-des-salines', SCARABEE = 'scarabee-cuirasse-de-sel', FAUCON = 'faucon-cuirasse-de-sel', CHAT = 'chevalier-chat-cuirasse-de-sel';
const SERPENT = 'chevalier-serpent-des-salines', HIBOU = 'hibou-archer-des-ramures', DRAGON = 'chevalier-dragon-des-salines';
const CHEVALIER_CHIEN = 'chevalier-chien-des-salines', CHIEN_ZOMBIE = 'chien-zombie-des-salines';
const TORTUE = 'vieille-tortue-des-salines';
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
function poserVoie(d, side, id, voie, slot = 0) {
  const tour = d.tour; d.tour = side;
  d.moba.creaturesJouees[side] = false;
  if (d.moba.creaturesJoueesLignes) d.moba.creaturesJoueesLignes[side] = [];
  d[side].main.push(id);
  const r = rpgMobaJouerCreature(d, side, id, voie, slot, {});
  assert.ok(r.ok, `${id} (${voie}:${slot}): ${JSON.stringify(r)}`); d.tour = tour;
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
  const orc = cardById('orc-des-cendres'), chacal = cardById(CHACAL), loup = cardById(LOUP), lionne = cardById('lionne-des-pistes-royales'), corbeau = cardById('guetteur-corbeau'), reptile = cardById(REPTILE), girafe = cardById(GIRAFE), chat = cardById(CHAT);
  assert.deepEqual([orc.cost, orc.defenseur, orc.contreAttaque], [4, true, true]);
  assert.deepEqual([chacal.atk, chacal.def, Boolean(chacal.contreAttaque), chacal.infiltration, chacal.bouclierInitial], [3, 2, false, true, true]);
  assert.deepEqual([loup.cost, loup.atk, loup.def], [4, 3, 3]);
  assert.deepEqual([lionne.cost, lionne.rapidite, corbeau.cost, corbeau.envol], [5, true, 4, true]);
  assert.deepEqual([reptile.cost, reptile.atk, reptile.def, reptile.defenseur], [4, 4, 4, true]);
  assert.deepEqual([girafe.cost, girafe.atk, girafe.def, girafe.defenseur, Boolean(girafe.volDeVie), Boolean(girafe.coupCritique)], [5, 2, 6, true, false, false]);
  assert.deepEqual(girafe.bonusBlessureReelle, { atk: 1 }, 'le bonus de blessure reste présent');
  assert.match(girafe.flavor, /lance/); assert.doesNotMatch(girafe.flavor, /sabre/);
  assert.deepEqual([girafe.activation.cible, girafe.activation.effet.type, girafe.activation.effet.amount,
    girafe.activation.effet.perdDefenseurProchainTour, girafe.activation.effet.volDeVieProchainTour],
  ['aucune', 'soin-creatures', 2, true, true]);
  assert.match(girafe.text, /Défenseur/); assert.doesNotMatch(girafe.text, /Vol de vie/);
  assert.match(texteEffetActivation(girafe.activation.effet), /2 PV.*gagne Vol de vie et perd Défenseur pendant son prochain tour.*fin de ce tour/i);
  assert.match(texteActivation(girafe), /Recharge pendant trois tours de son camp/);
  assert.match(texteEffetActivation(chacal.activation.effet), /égaux à son attaque.*À distance/);
  assert.match(texteEffetActivation(loup.activation.effet), /arme.*4 dégâts/);
  assert.match(texteEffetActivation(reptile.activation.effet), /2 PV.*perd Défenseur pendant son prochain tour.*fin de ce tour/i);
});

test('la Vieille tortue pioche et fait gagner de l’or, en Duel et en Conquête pour les deux camps', () => {
  const c = cardById(TORTUE);
  assert.equal(c.defenseur, true);
  assert.deepEqual([c.cost, c.atk, c.def], [3, 0, 3]);
  assert.deepEqual(c.activation.effet, { type: 'gain-or', amount: 1, pioche: 1 });
  assert.match(texteActivation(c), /gagnez une pièce d’or et piochez une carte/i);
  assert.ok(CARTES_COMBAT_AUDITEES.has(TORTUE));

  for (const mode of ['Duel', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
    const d = partie(mode, side);
    const tortue = poser(d, side, TORTUE);
    pret(tortue);
    assert.ok(rpgPeutActiverCapacite(d, side, tortue.id));
    if (d.moba) assert.deepEqual(rpgMobaChoixActivation(d, side, tortue.id), [{ cibleId: null }]);
    const orAvant = d[side].or, orAdverse = d[autre(side)].or;
    const mainAvant = d[side].main.length, deckAvant = d[side].deck.length;
    const resultat = activer(d, mode, side, tortue);
    assert.ok(resultat.ok, JSON.stringify(resultat));
    if (resultat.effetEnAttente) {
      const resolution = rpgResoudreEffetCreatureEnAttente(d, autre(side));
      assert.ok(resolution.ok, JSON.stringify(resolution));
    }
    assert.equal(d[side].or, orAvant + 1);
    assert.equal(d[autre(side)].or, orAdverse);
    assert.equal(d[side].main.length, mainAvant + 1);
    assert.equal(d[side].deck.length, deckAvant - 1);
    assert.equal(rpgPeutActiverCapacite(d, side, tortue.id), false, 'l’activation entre en recharge');
  }
});

test('le Chevalier-chien et son jeton ont leur profil, texte, audit et score IA', () => {
  const porteur = cardById(CHEVALIER_CHIEN);
  const chien = cardById(CHIEN_ZOMBIE);
  assert.deepEqual([porteur.cost, porteur.atk, porteur.def, porteur.rarity], [5, 2, 5, 'rare']);
  assert.deepEqual(cardColors(porteur), ['sable', 'neige']);
  assert.deepEqual(porteur.colorCost, { sable: 1, neige: 1 });
  assert.deepEqual([porteur.arrivee.jeton, porteur.arrivee.nombre,
    porteur.activation.effet.jeton, porteur.activation.effet.nombre],
  [CHIEN_ZOMBIE, 2, CHIEN_ZOMBIE, 1]);
  assert.deepEqual([chien.atk, chien.def, chien.jeton, chien.poison],
    [1, 1, true, { degats: 1, tours: 2 }]);
  assert.ok(RPG_JETON_CARDS.some((carte) => carte.id === CHIEN_ZOMBIE));
  assert.ok(MOBA_CARTES_AUTORISEES.includes(CHEVALIER_CHIEN));
  assert.ok(CARTES_COMBAT_AUDITEES.has(CHEVALIER_CHIEN));
  assert.match(texteEffetActivation(porteur.arrivee), /2 chiens zombies des salines 1\/1 avec Poison/i);
  assert.match(texteActivation(porteur), /Chien zombie des salines 1\/1 avec Poison.*Recharge pendant trois tours/i);
  assert.equal(pastillesPourCarte(chien).find((pastille) => pastille.cle === 'poison')?.label, 'Poison');

  const d = partie('Duel');
  d.tour = 'sorcier';
  d.sorcier.main = [CHEVALIER_CHIEN];
  const choixIA = choisirCarteIA(d, 'sorcier', {
    profil: { niveau: 'recit', style: 'equilibre', profondeur: 0, tauxErreur: 0 },
    rng: () => 0.99,
  });
  assert.equal(choixIA?.carteId, CHEVALIER_CHIEN, 'l’IA considère l’arrivée des deux jetons empoisonnés');
});

for (const mode of ['Duel', 'Conquête']) {
  test(`${mode} : le Chevalier-chien crée deux Chiens zombies dans l’ordre gauche-droite`, () => {
    const d = partie(mode);
    const porteur = poser(d, 'joueur', CHEVALIER_CHIEN, 0);
    assert.equal(rpgPeutActiverCapacite(d, 'joueur', porteur.id), false,
      'le mal d’invocation empêche l’activation au tour d’arrivée');
    assert.ok(!(d.renfortChoixEnAttente ?? d.mobaRechercheEnAttente), 'aucun choix de case');
    const chiens = d.joueur.creatures.filter((entite) => entite.carteId === CHIEN_ZOMBIE);
    assert.equal(chiens.length, 2);
    assert.deepEqual(chiens.map((chien) => chien.emplacement), [1, 2]);
    assert.ok(chiens.every((chien) => chien.jeton && chien.malInvocation));
    if (d.moba) assert.equal(rpgMobaPlacementCoherent(d), true);
  });

  test(`${mode} : Appel de la meute crée un seul jeton sans coût et entre en recharge`, () => {
    const d = partie(mode);
    const porteur = poser(d, 'joueur', CHEVALIER_CHIEN, 0);
    pret(porteur);
    const ia = d.moba
      ? rpgMobaChoisirActivationIA(d, 'joueur')
      : choisirActivationIA(d, 'joueur');
    assert.equal(d.moba ? ia?.sourceId : ia?.entiteId, porteur.id,
      'l’IA reconnaît l’activation utile quand une case reste libre');
    if (d.moba) assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', porteur.id), [{ cibleId: null }]);
    const orAvant = d.joueur.or;
    const resultat = d.moba
      ? rpgMobaActiverCapacite(d, 'joueur', porteur.id, { cibleId: null })
      : rpgActiverCapacite(d, 'joueur', porteur.id, null);
    assert.ok(resultat.ok, JSON.stringify(resultat));
    assert.equal(d.joueur.or, orAvant, 'l’effet activé ne coûte ni or ni mana');
    assert.equal(d.joueur.creatures.filter((entite) => entite.carteId === CHIEN_ZOMBIE).length, 3);
    assert.equal(rpgPeutActiverCapacite(d, 'joueur', porteur.id), false,
      'la recharge générale de trois tours s’applique après l’usage');
    if (d.moba) assert.equal(rpgMobaPlacementCoherent(d), true);
  });
}

test('Duel classique sans grille : arrivée et activation créent leurs jetons au-delà de quatre présences', () => {
  const d = rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [], pvp: true, rng: () => 0.99 });
  Object.assign(d, { tour: 'joueur', phase: 'principale', numeroTour: 10, premierTour: false,
    mulliganFait: { joueur: true, sorcier: true } });
  Object.assign(d.joueur, { or: 100, manaChoixEnAttente: false, main: [] });
  for (let i = 0; i < 4; i += 1) {
    d.joueur.main.push('chien-du-guet');
    d.joueur.invocationNormaleJouee = false;
    assert.ok(rpgJouerCreature(d, 'joueur', 'chien-du-guet').ok);
  }
  d.joueur.main.push(CHEVALIER_CHIEN);
  d.joueur.invocationNormaleJouee = false;
  const pose = rpgJouerCreature(d, 'joueur', CHEVALIER_CHIEN);
  assert.ok(pose.ok, JSON.stringify(pose));
  const porteur = pose.entite;
  assert.equal(d.joueur.creatures.filter((entite) => entite.carteId === CHIEN_ZOMBIE).length, 2);
  pret(porteur);
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', porteur.id), true,
    'le Duel classique n’impose pas les cinq cases du mode Essai mana');
  assert.ok(rpgActiverCapacite(d, 'joueur', porteur.id, null).ok);
  assert.equal(d.joueur.creatures.filter((entite) => entite.carteId === CHIEN_ZOMBIE).length, 3);
});

for (const mode of ['Duel', 'Conquête']) {
  test(`${mode} local : le Chien zombie applique le Poison aux deux tours de la victime`, () => {
    const d = partie(mode);
    poser(d, 'joueur', CHEVALIER_CHIEN, 0);
    const chien = d.joueur.creatures.find((entite) => entite.carteId === CHIEN_ZOMBIE);
    const victime = poser(d, 'sorcier', 'chien-du-guet', 0);
    Object.assign(chien, { ready: true, malInvocation: false });
    Object.assign(victime, { atk: 0, pv: 10, pvMax: 10, def: 10, ready: true, malInvocation: false });

    if (d.moba) {
      const annonce = rpgMobaDeclarerAttaque(d, 'joueur', [chien.id], { [chien.id]: victime.id });
      assert.ok(annonce.ok, JSON.stringify(annonce));
      const combat = rpgMobaLancerAttaque(d, 'joueur', [chien.id], {}, { declaree: true });
      assert.ok(combat.ok, JSON.stringify(combat));
    } else {
      const combat = rpgLancerAttaque(d, 'joueur', [chien.id], { [chien.id]: [victime.id] });
      assert.ok(combat.ok, JSON.stringify(combat));
    }
    assert.equal(victime.pv, 9);
    assert.deepEqual(victime.poison, {
      degats: 1, toursRestants: 2, sourceCarteId: CHIEN_ZOMBIE, sourceCote: 'joueur',
    });
    rpgFinDeTour(d);
    assert.equal(victime.pv, 8, 'première dose au début du tour adverse');
    assert.equal(victime.poison?.toursRestants, 1);
    rpgFinDeTour(d);
    assert.equal(victime.pv, 8, 'le Poison ne frappe pas pendant le tour du contrôleur du chien');
    rpgFinDeTour(d);
    assert.equal(victime.pv, 7, 'deuxième dose au tour adverse suivant');
    assert.equal(victime.poison, null);
    if (d.moba) assert.equal(rpgMobaPlacementCoherent(d), true);
  });
}

test('le Chevalier serpent est un soigneur À distance au bâton de pierre bleue', () => {
  const serpent = cardById(SERPENT);
  assert.deepEqual([serpent.element, serpent.rarity, serpent.cost, serpent.atk, serpent.def, serpent.distance,
    serpent.activation.nom, serpent.activation.cible, serpent.activation.effet.type,
    serpent.activation.effet.amount, serpent.activation.zoneCarteId,
    serpent.activation.effet.exclutSites, serpent.activation.effet.toutesVoies,
    serpent.equipementInspiration],
  ['sable', 'rare', 4, 2, 3, true, 'Onde de la pierre bleue', 'aucune', 'soin-creatures', 1, SERPENT, true, true, 'baton-des-citernes']);
  assert.match(serpent.text, /À distance.*pierre bleue.*une de vos rangées au choix/i);
  assert.match(texteActivation(serpent), /1 PV chaque créature d’une de vos rangées au choix.*Recharge pendant trois tours/i);
  assert.match(texteActivation(rpgMobaCartePourApercu(serpent)), /1 PV chaque créature de votre rangée/i);
});

test('le Hibou archer est une créature nocturne volante à salve étourdissante', () => {
  const hibou = cardById(HIBOU);
  assert.deepEqual([hibou.element, hibou.rarity, hibou.cost, hibou.atk, hibou.def,
    hibou.distance, hibou.envol, hibou.typeLine, hibou.equipementInspiration,
    hibou.activation.nom, hibou.activation.cible, hibou.activation.effet.type,
    hibou.activation.effet.amount, hibou.activation.effet.cible,
    hibou.activation.zoneCarteId, hibou.activation.effet.exclutSites,
    hibou.activation.effet.toutesVoies, hibou.activation.effet.etourdissementChance],
  ['tenebres', 'rare', 4, 3, 2, true, true, 'Créature — Hibou · Archer', 'arc-long-des-dunes',
    'Salve de lune noire', 'aucune', 'degats', 1, 'toutes-creatures', HIBOU, true, true, 0.16]);
  assert.match(hibou.text, /À distance.*Envol.*1 dégât.*créature d’une rangée adverse au choix.*16 %/i);
  assert.match(texteActivation(hibou), /1 dégât.*créature d’une rangée adverse au choix.*16 % de chances.*étourdie.*Recharge pendant trois tours/i);
  assert.match(texteActivation(rpgMobaCartePourApercu(hibou)), /chaque créature de la rangée adverse/i);
  assert.match(rpgMobaNotesCarte(hibou).join(' '), /une rangée.*toutes les voies actives/i);
  assert.doesNotMatch(rpgMobaNotesCarte(hibou).join(' '), /soigne/);
});

test('le Chevalier-dragon mythique a son profil et son éveil différé', () => {
  const c = cardById(DRAGON);
  assert.deepEqual(cardColors(c), ['sable', 'neige']);
  assert.deepEqual(c.colorCost, { sable: 1, neige: 1 });
  assert.deepEqual([c.element, c.cost, c.atk, c.def, c.rarity, c.defenseur, c.rapidite,
    c.reductionDegatsDistance, c.typeLine, c.activation.nom, c.activation.cible,
    c.activation.effet.type, c.activation.effet.cibleSoi, c.activation.effet.amount,
    c.activation.effet.perdDefenseurProchainTour, c.activation.effet.envolProchainTour,
    c.activation.effet.volDeVieProchainTour, c.activation.effet.bonusDefProchainTour],
  ['sable', 6, 5, 5, 'mythique', true, true, 1, 'Créature — Humain · Dragon · Chevalier',
    'Éveil du dragon de sel', 'aucune', 'soin-creatures', true, 0, true, true, true, undefined]);
  assert.match(c.text, /Défenseur.*Rapidité.*À distance.*Envol et Vol de vie/i);
  assert.doesNotMatch(c.text, /DEF\b/);
  assert.match(texteActivation(c), /Perd Défenseur et gagne Envol et Vol de vie pendant son prochain tour.*fin de ce tour.*Recharge pendant trois tours/i);
});

test('Duel : la Salve de lune noire ne frappe que la rangée choisie et tire un jet par cible', () => {
  const d = partie('Duel');
  const hibou = poser(d, 'joueur', HIBOU, 4);
  const allie = poser(d, 'joueur', LOUP, 0);
  const premiere = poser(d, 'sorcier', LOUP, 0);
  const seconde = poser(d, 'sorcier', REPTILE, 1);
  const arriere = poser(d, 'sorcier', 'guetteur-corbeau', 4);
  const site = { id: 'site-hibou-test', carteId: 'source-de-bimini', site: true, kind: 'site',
    pv: 4, pvMax: 4, def: 4, emplacement: 2 };
  d.sorcier.creatures.push(site);
  premiere.pv = seconde.pv = 3;
  arriere.pv = 2;
  pret(hibou);
  const jetsParCible = new Map([[premiere.id, 0.159], [seconde.id, 0.16]]);
  const jetsTires = new Set();
  rpgReglerHasard(d, () => {
    const cible = [premiere, seconde].find(e => e.pv === 2 && !jetsTires.has(e.id));
    if (!cible) return 0.99;
    jetsTires.add(cible.id);
    return jetsParCible.get(cible.id);
  });

  assert.equal(choisirActivationIA(d, 'joueur', { profil: rpgProfilIA({ niveau: 'recit' }) })?.entiteId, hibou.id);
  const r = rpgActiverCapacite(d, 'joueur', hibou.id, null, { zone: { forme: 'rangee', camp: 'sorcier', ligne: 'front' } });
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(premiere.pv, 2);
  assert.ok(premiere.etourdissementToursRestants > 0, '0,159 réussit le jet de 16 %');
  assert.equal(seconde.pv, 2);
  assert.equal(seconde.etourdissementToursRestants, 0, '0,16 échoue au seuil strict');
  assert.equal(arriere.pv, 2, 'le fond adverse est épargné');
  assert.equal(site.pv, 4, 'les Sites ne sont pas des cibles');
  assert.equal(allie.pv, allie.pvMax, 'le camp allié est épargné');
  assert.equal(rpgPeutActiverCapacite(d, 'joueur', hibou.id), false, 'la capacité entre en recharge');
});

test('l’IA Duel vise la rangée du fond quand elle seule est occupée', () => {
  const d = partie('Duel');
  const hibou = poser(d, 'joueur', HIBOU, 4);
  const arriere = poser(d, 'sorcier', 'guetteur-corbeau', 4);
  pret(hibou); arriere.pv = 1;
  const choix = choisirActivationIA(d, 'joueur', { profil: rpgProfilIA({ niveau: 'recit' }) });
  assert.deepEqual(choix?.zone, { forme: 'rangee', camp: 'sorcier', ligne: 'fond' });
});

test('Conquête : la Salve atteint les créatures adverses de toutes les voies actives', () => {
  const d = partie('Conquête');
  const hibou = poserVoie(d, 'joueur', HIBOU, 'left', 0);
  const allie = poserVoie(d, 'joueur', LOUP, 'left', 1);
  const gauche = poserVoie(d, 'sorcier', LOUP, 'left', 0);
  const centre = poserVoie(d, 'sorcier', REPTILE, 'center', 0);
  const droite = poserVoie(d, 'sorcier', 'guetteur-corbeau', 'right', 0);
  for (const cible of [gauche, centre, droite]) cible.pv = 3;
  pret(hibou);
  const jetsParCible = new Map([[gauche.id, 0.159], [centre.id, 0.16], [droite.id, 0.15]]);
  const jetsTires = new Set();
  rpgReglerHasard(d, () => {
    const cible = [gauche, centre, droite].find(e => e.pv === 2 && !jetsTires.has(e.id));
    if (!cible) return 0.99;
    jetsTires.add(cible.id);
    return jetsParCible.get(cible.id);
  });

  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', hibou.id), [{ cibleId: null, zone: { forme: 'rangee-moba', camp: 'sorcier' } }]);
  assert.equal(rpgMobaChoisirActivationIA(d, 'joueur')?.sourceId, hibou.id);
  const r = rpgMobaActiverCapacite(d, 'joueur', hibou.id, rpgMobaChoixActivation(d, 'joueur', hibou.id)[0]);
  assert.ok(r.ok, JSON.stringify(r));
  for (const cible of [gauche, centre, droite]) assert.equal(cible.pv, 2, cible.name);
  assert.ok(gauche.etourdissementToursRestants > 0);
  assert.equal(centre.etourdissementToursRestants, 0);
  assert.ok(droite.etourdissementToursRestants > 0);
  assert.equal(allie.pv, allie.pvMax, 'les alliées ne sont pas touchées');
});

test('l’IA soigne la rangée du fond quand elle seule est blessée', () => {
  const d = partie('Duel');
  const serpent = poser(d, 'joueur', SERPENT, 4);
  const guetteur = poser(d, 'joueur', 'guetteur-corbeau', 5);
  pret(serpent);
  for (const blesse of [serpent, guetteur]) { blesse.pvMax = blesse.def = 6; blesse.pv = 1; }
  assert.deepEqual(choisirActivationIA(d, 'joueur')?.zone, { forme: 'rangee', camp: 'joueur', ligne: 'fond' });
});

test('Duel à lignes : le soin du Chevalier serpent s’arrête à la rangée choisie, jamais chez l’adversaire', () => {
  const d = partie('Duel');
  const serpent = poser(d, 'joueur', SERPENT, 4);
  const loup = poser(d, 'joueur', LOUP, 0);
  const reptile = poser(d, 'joueur', REPTILE, 1);
  const guetteur = poser(d, 'joueur', 'guetteur-corbeau', 5);
  const site = { id: 'site-soin-test', carteId: 'source-de-bimini', site: true, kind: 'site',
    pv: 1, pvMax: 5, def: 5, emplacement: 2 };
  d.joueur.creatures.push(site);
  Object.assign(serpent, { pv: 1 });
  Object.assign(loup, { pv: 1, def: 1 });
  Object.assign(reptile, { pv: 2, def: 2 });
  Object.assign(guetteur, { pv: 1, def: 1 });
  pret(serpent);

  assert.equal(rpgActiverCapacite(d, 'joueur', serpent.id, null, { zone: { forme: 'rangee', camp: 'sorcier', ligne: 'front' } }).raison, 'zone');
  const r = rpgActiverCapacite(d, 'joueur', serpent.id, null, { zone: { forme: 'rangee', camp: 'joueur', ligne: 'front' } });
  assert.ok(r.ok, JSON.stringify(r));
  assert.equal(loup.pv, 2);
  assert.equal(reptile.pv, 3);
  assert.equal(site.pv, 1, 'un Site du front est exclu du soin');
  assert.equal(serpent.pv, 1, 'la source À distance reste au fond et ne se soigne pas');
  assert.equal(guetteur.pv, 1, 'une autre créature du fond ne se soigne pas');
});

test('Conquête : le Chevalier serpent soigne les alliés des voies actives', () => {
  const d = partie('Conquête');
  const serpent = poserVoie(d, 'joueur', SERPENT, 'left', 0);
  const loup = poserVoie(d, 'joueur', LOUP, 'left', 1);
  const reptile = poserVoie(d, 'joueur', REPTILE, 'center', 0);
  const guetteur = poserVoie(d, 'joueur', 'guetteur-corbeau', 'right', 0);
  const ennemi = poserVoie(d, 'sorcier', LOUP, 'left', 0);
  for (const allie of [serpent, loup, reptile, guetteur]) allie.pv = 1;
  ennemi.pv = 1;
  pret(serpent);

  assert.deepEqual(rpgMobaChoixActivation(d, 'joueur', serpent.id), [{ cibleId: null, zone: { forme: 'rangee-moba', camp: 'joueur' } }]);
  assert.equal(rpgMobaChoisirActivationIA(d, 'joueur')?.sourceId, serpent.id);
  const r = rpgMobaActiverCapacite(d, 'joueur', serpent.id, rpgMobaChoixActivation(d, 'joueur', serpent.id)[0]);
  assert.ok(r.ok, JSON.stringify(r));
  for (const allie of [serpent, loup, reptile, guetteur]) assert.equal(allie.pv, Math.min(2, allie.pvMax), allie.name);
  assert.equal(ennemi.pv, 1, 'le soin ne touche jamais le camp adverse');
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
  ['creature-adverse', 'degats', true, { atk: 1, def: 0, poison: { degats: 1, tours: 2 }, jusquaFinDuTour: true }]);
  assert.match(texteEffetActivation(scarabee.activation.effet), /gagne \+1 ATQ et Poison jusqu’à la fin du tour, puis.*nouvelle ATQ.*créature adverse ciblée/i);

  assert.deepEqual([faucon.envol, faucon.activation.cible, faucon.activation.effet.cible,
    faucon.activation.effet.atk, faucon.activation.effet.def, faucon.activation.effet.envol,
    faucon.activation.effet.exclutSoi],
  [true, 'creature-amie', 'creature-amie', 1, 0, true, true]);
  assert.match(texteEffetActivation(faucon.activation.effet), /Une autre créature alliée ciblée gagne \+1\/\+0 et Envol jusqu’à la fin du tour/i);
  assert.match(texteActivation(faucon), /Une autre créature alliée ciblée gagne \+1\/\+0 et Envol.*Recharge pendant trois tours/i);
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
    c.activation.effet.type, c.activation.effet.amount, c.activation.effet.zoneAttaqueSource,
    c.activation.effet.colonneMobaSource],
  ['Frappe sismique', 'aucune', 'degats', 2, true, true]);
  assert.match(c.text, /Fauchage.*Effet activé.*Frappe sismique.*Recharge pendant trois tours.*2 dégâts.*zone d’attaque.*même colonne physique/);
  assert.match(texteActivation(c), /Frappe sismique.*2 dégâts.*chaque créature adverse.*zone d’attaque.*Recharge pendant trois tours/);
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
    assert.equal(rpgPeutActiverCapacite(d, side, source.id), false, 'l’activation est en recharge pendant trois tours de son camp');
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

for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : l’Éveil du dragon de sel prépare un seul tour sans Défenseur`, () => {
    let d = partie(mode, side), dragon = poser(d, side, DRAGON); pret(dragon);
    assert.ok(estDefenseur(dragon));
    const choix = mode === 'Conquête' ? rpgMobaChoisirActivationIA(d, side) : choisirActivationIA(d, side);
    assert.equal(mode === 'Conquête' ? choix?.sourceId : choix?.entiteId, dragon.id,
      'l’IA reconnaît la valeur du prochain tour même à pleine vie');
    assert.ok(activer(d, mode, side, dragon).ok);
    assert.ok(estDefenseur(dragon), 'la perte de Défenseur attend son prochain tour');
    assert.equal(dragon.envol, false); assert.equal(dragon.volDeVie, false);
    assert.equal(dragon.pvMax, 5); assert.equal(dragon.def, 5);
    assert.ok(dragon.defenseurSuspenduProchainTour && dragon.envolAccordeProchainTour
      && dragon.volDeVieAccordeProchainTour);
    assert.equal(dragon.bonusDefAccordeProchainTour, undefined, 'aucun bonus de DEF');
    d = JSON.parse(JSON.stringify(d)); rpgReglerHasard(d, () => .99);
    finirTour(d, mode); dragon = d[side].creatures.find(e => e.carteId === DRAGON);
    assert.ok(estDefenseur(dragon)); assert.equal(dragon.envol, false);
    finirTour(d, mode); dragon = d[side].creatures.find(e => e.carteId === DRAGON);
    assert.equal(estDefenseur(dragon), false);
    assert.equal(dragon.envol, true); assert.equal(dragon.volDeVie, true);
    assert.equal(dragon.pvMax, 5); assert.equal(dragon.def, 5); assert.equal(dragon.pv, 5);
    finirTour(d, mode); dragon = d[side].creatures.find(e => e.carteId === DRAGON);
    assert.ok(estDefenseur(dragon)); assert.equal(dragon.envol, false);
    assert.equal(dragon.volDeVie, false); assert.equal(dragon.pvMax, 5); assert.equal(dragon.def, 5);
  });
}

for (const id of [REPTILE, GIRAFE]) for (const mode of ['Duel', 'PvP', 'Conquête']) for (const side of ['joueur', 'sorcier']) {
  test(`${mode} ${side} : Défenseur est perdu uniquement pendant le prochain tour de ${id}`, () => {
    let d = partie(mode, side), s = poser(d, side, id); pret(s); s.pv = s.def = 1;
    assert.ok(estDefenseur(s)); assert.equal(choixAttaque(s).directe, false);
    assert.ok(activer(d, mode, side, s).ok);
    assert.equal(s.pv, 3); assert.ok(estDefenseur(s), 'pas de perte immédiate');
    assert.ok(s.defenseurSuspenduProchainTour);
    assert.equal(s.volDeVie, false, 'le Vol de vie n’est pas permanent ni immédiat');
    assert.equal(Boolean(s.volDeVieAccordeProchainTour), id === GIRAFE);
    d = JSON.parse(JSON.stringify(d)); rpgReglerHasard(d, () => .99);
    finirTour(d, mode); s = d[side].creatures.find(e => e.carteId === id);
    assert.ok(estDefenseur(s), 'Défenseur conservé pendant le tour adverse');
    assert.equal(s.volDeVie, false, 'le Vol de vie attend le prochain tour de son camp');
    finirTour(d, mode); s = d[side].creatures.find(e => e.carteId === id);
    assert.equal(estDefenseur(s), false); assert.equal(choixAttaque(s).directe, true);
    assert.ok(!pastillesPourCarte({ ...cardById(id), ...s }).some(p => p.cle === 'defenseur'));
    assert.ok(s.defenseurSuspendu); assert.ok(!s.defenseurSuspenduProchainTour);
    assert.equal(s.volDeVie, id === GIRAFE, 'la Girafe gagne Vol de vie pour son prochain tour uniquement');
    d = JSON.parse(JSON.stringify(d)); rpgReglerHasard(d, () => .99);
    finirTour(d, mode); s = d[side].creatures.find(e => e.carteId === id);
    assert.ok(estDefenseur(s), 'Défenseur rétabli à la fin du tour');
    assert.equal(choixAttaque(s).directe, false);
    assert.equal(s.volDeVie, false, 'le Vol de vie temporaire expire à la fin de ce tour');
    finirTour(d, mode); s = d[side].creatures.find(e => e.carteId === id);
    assert.ok(estDefenseur(s), 'pas de répétition au tour suivant');
    assert.equal(s.volDeVie, false, 'le gain de Vol de vie ne se répète pas');
  });
  test(`${mode} ${side} : le retrait futur de Défenseur de ${id} ne dépend pas du soin effectif`, () => {
    for (const brulure of [false, true]) {
      const d = partie(mode, side), s = poser(d, side, id); pret(s);
      s.pv = s.def = 2; s.brulure = brulure;
      assert.ok(activer(d, mode, side, s).ok);
      assert.equal(s.pv, brulure ? 2 : 4);
      assert.ok(s.defenseurSuspenduProchainTour);
      assert.equal(Boolean(s.volDeVieAccordeProchainTour), id === GIRAFE,
        'le gain prévu reste lié à l’activation même si le soin est empêché');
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

  test(`${mode} ${side} : le Scarabée gagne +1 ATQ et Poison jusqu’à la fin du tour, puis pique sa cible`, () => {
    const d = partie(mode, side), source = poser(d, side, SCARABEE), allie = poser(d, side, 'chien-du-guet', 1);
    const cible = poser(d, autre(side), 'chien-du-guet');
    pret(source); Object.assign(cible, { pv: 10, pvMax: 10, def: 10 });
    const cibles = rpgCiblesActivationLegales(d, side, source.id);
    assert.ok(cibles.includes(cible.id)); assert.ok(!cibles.includes(allie.id));
    const r = activer(d, mode, side, source, cible.id);
    assert.ok(r.ok, JSON.stringify(r));
    assert.equal(source.atk, 2);
    assert.deepEqual(source.poisonAccorde, { degats: 1, tours: 2 });
    assert.deepEqual(rpgCarteEvolution(cardById(SCARABEE), source).poison, { degats: 1, tours: 2 });
    assert.ok(pastillesPourCarte(rpgCarteEvolution(cardById(SCARABEE), source)).some(p => p.cle === 'poison'));
    assert.equal(cible.pv, 8);
    assert.deepEqual(cible.poison, { degats: 1, toursRestants: 2, sourceCarteId: SCARABEE, sourceCote: side });
    finirTour(d, mode);
    const apres = d[side].creatures.find(e => e.id === source.id);
    assert.equal(apres.atk, 1, 'le bonus d’ATQ expire à la fin du tour');
    assert.equal(apres.poisonAccorde, undefined, 'Poison expire à la fin du tour');
    assert.equal(rpgCarteEvolution(cardById(SCARABEE), apres).poison, undefined);
    assert.ok(d[autre(side)].creatures.find(e => e.id === cible.id).poison, 'la cible reste empoisonnée');
  });

  test(`${mode} ${side} : le Faucon donne Envol et +1/+0 à un allié ciblé jusqu’à la fin du tour`, () => {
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
    assert.equal(cibleApres.atk, atkAvant + 1); assert.equal(cibleApres.def, defAvant); assert.ok(cibleApres.envol);
    assert.equal(sourceApres.atk, 3, 'la cible alliée seule reçoit le bonus');
    finirTour(d, mode);
    const cibleFinTour = d[side].creatures.find(e => e.id === cible.id);
    assert.equal(cibleFinTour.atk, atkAvant, 'le bonus d’ATQ expire à la fin du tour');
    assert.equal(Boolean(cibleFinTour.envol), false, 'Envol expire à la fin du tour');
  });
}

test('le Poison gagné par le Scarabée s’applique aussi à ses attaques du même tour', () => {
  const d = partie('Duel', 'joueur'), source = poser(d, 'joueur', SCARABEE), cible = poser(d, 'sorcier', 'chien-du-guet');
  pret(source); Object.assign(cible, { pv: 10, pvMax: 10, def: 10 });
  assert.ok(activer(d, 'Duel', 'joueur', source, cible.id).ok);
  cible.poison = null;
  pret(source);
  const attaque = rpgAttaquerCreature(d, 'joueur', source.id, cible.id);
  assert.ok(attaque.ok, JSON.stringify(attaque));
  assert.equal(cible.pv, 6, 'la frappe activée (2) puis l’attaque normale (2) ont touché');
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
