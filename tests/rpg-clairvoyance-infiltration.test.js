import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgNouveauDuelRiche as rpgNouveauDuel, rpgMobaNouveauDuelRiche as rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';
import { RPG_TOUR_CARDS, RPG_ARME_CARDS, cardById } from '../src/games/rpgCards.js';
import { possedeClairvoyance } from '../src/games/rpgClairvoyance.js';
import { rpgJouerCreature, rpgJouerArme, rpgPeutBloquerAttaquant, rpgAttaquerSorcier, rpgReglerHasard, rpgCiblesActivationLegales, rpgActiverCapacite, rpgLancerAttaque } from '../src/games/rpgDuel.js';
import { rpgCiblesIndividuellesClassique, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaCiblesIndividuelles } from '../src/games/rpgMobaAttaqueIndividuelle.js';
import { rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaActiverCapacite, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { pastillesPourCarte, EFFET_DEFINITIONS } from '../src/games/effetIcons.js';

function table(mode, lignes = false) {
  const moba = mode === 'conquete';
  const duel = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', lignes, pvp: mode === 'pvp', joueurCouleurs: ['sable'], sorcierCouleurs: ['sable'], rng: () => .99 });
  duel.numeroTour = 10; duel.premierTour = false; duel.mulliganFait = { joueur: true, sorcier: true }; duel.manaEssaiDemarre = true;
  for (const camp of ['joueur', 'sorcier']) { duel[camp].mana = { sable: 50, braise: 50, eau: 50, neige: 50, tenebres: 50 }; duel[camp].manaChoixEnAttente = null; }
  function poser(cote, id, slot = 0, lane = 'left') {
    duel.tour = cote; duel[cote].invocationNormaleJouee = false; if (moba) duel.moba.creaturesJouees[cote] = false;
    duel[cote].main = [id];
    const resultat = moba ? rpgMobaJouerCreature(duel, cote, id, lane, slot) : rpgJouerCreature(duel, cote, id);
    assert.ok(resultat.ok, JSON.stringify(resultat));
    const e = resultat.entite; Object.assign(e, { ready: true, malInvocation: false, atk: 2, def: 10, pv: 10, pvMax: 10 });
    duel.arriveeEnAttente = null; duel.effetCreatureEnAttente = null; return e;
  }
  const choix = id => moba ? rpgMobaCiblesIndividuelles(duel, 'joueur', id, 'left') : rpgCiblesIndividuellesClassique(duel, 'joueur', id);
  const declare = (id, cibleId) => moba ? rpgMobaDeclarerAttaqueIndividuelle(duel, 'joueur', id, cibleId, 'left') : mode === 'pvp' ? rpgPvpAppliquer(duel, 'joueur', { type: 'attaquer', declarer: true, attaquants: [id], cibleId }) : rpgDeclarerAttaqueIndividuelleClassique(duel, 'joueur', id, cibleId);
  const resout = () => moba ? rpgMobaResoudreAttaqueIndividuelle(duel, 'joueur') : mode === 'pvp' ? rpgPvpAppliquer(duel, 'sorcier', { type: 'bloquer', blocages: {} }) : rpgResoudreAttaqueIndividuelleClassique(duel, 'joueur');
  const equiper = (cote, id, porteur) => { duel.tour = cote; duel[cote].main = [id]; return moba ? rpgMobaJouerArme(duel, cote, id, porteur.id) : rpgJouerArme(duel, cote, id, porteur.id); };
  return { duel, poser, choix, declare, resout, equiper };
}

test('les cinq Tours ont Clairvoyance, y compris dans les anciennes sauvegardes', () => {
  assert.equal(RPG_TOUR_CARDS.length, 5);
  for (const carte of RPG_TOUR_CARDS) {
    assert.equal(carte.clairvoyance, true); assert.match(carte.text, /Clairvoyance/);
    assert.equal(possedeClairvoyance({ carteId: carte.id }), true);
    assert.ok(pastillesPourCarte(cardById(carte.id)).some(e => e.type === 'clairvoyance' || e.cle === 'clairvoyance'));
  }
  assert.ok(EFFET_DEFINITIONS.clairvoyance);
});

for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode} : une infiltrée ne bloque pas le tir direct, même à Attaque ciblée`, () => {
    const t = table(mode, mode === 'pvp'); const a = t.poser('joueur', 'ashigaru-des-braises'); const c = t.poser('sorcier', 'danseuse-des-ombres-de-dune');
    t.duel.tour = 'joueur'; a.coupRapide = true; a.distance = true;
    assert.equal(c.infiltration, true); assert.deepEqual(t.choix(a.id), { cibles: [], directe: true });
    const snapshot = JSON.stringify(t.duel); assert.equal(t.declare(a.id, c.id).ok, false); assert.equal(JSON.stringify(t.duel), snapshot);
    assert.ok(t.declare(a.id, null).ok); assert.ok(t.resout().ok); assert.equal(c.pv, 10);
  });
  test(`${mode} : Infiltration et Clairvoyance dévoilent les infiltrés`, () => {
    const t = table(mode); const a = t.poser('joueur', 'ashigaru-des-braises'); const c = t.poser('sorcier', 'danseuse-des-ombres-de-dune'); t.duel.tour = 'joueur';
    a.coupRapide = true; assert.ok(!t.choix(a.id).cibles.includes(c.id));
    a.infiltration = true; assert.ok(t.choix(a.id).cibles.includes(c.id));
    a.infiltration = false; a.clairvoyance = true; assert.ok(t.choix(a.id).cibles.includes(c.id));
    assert.ok(t.declare(a.id, c.id).ok); c.infiltration = true; a.clairvoyance = false;
    const result = t.resout(); assert.ok(result.ok); assert.equal(c.pv, 10, 'perte de Clairvoyance en réponse annule la frappe');
  });
  test(`${mode} : l’infiltrée frappe sans riposte, sauf face à Clairvoyance`, () => {
    for (const clairvoyance of [false, true]) {
      const t = table(mode); const a = t.poser('joueur', 'danseuse-des-ombres-de-dune'); const c = t.poser('sorcier', 'chien-du-guet');
      t.duel.tour = 'joueur'; c.clairvoyance = clairvoyance; a.distance = false; a.coupRapide = false; c.atk = 3;
      assert.ok(t.choix(a.id).cibles.includes(c.id)); assert.ok(t.declare(a.id, c.id).ok); assert.ok(t.resout().ok);
      assert.equal(a.pv, clairvoyance ? 7 : 10); assert.equal(c.pv, 8);
    }
  });
  test(`${mode} : Clairvoyance interdit la frappe directe volante et la lunette se retire correctement`, () => {
    const t = table(mode); const a = t.poser('joueur', 'chien-du-guet'); const c = t.poser('sorcier', 'chien-du-guet'); a.envol = true;
    assert.ok(t.equiper('sorcier', 'lunette-du-guetteur', c).ok); assert.ok(c.clairvoyance);
    t.duel.tour = 'joueur'; assert.equal(t.choix(a.id).directe, false); assert.equal(t.declare(a.id, null).ok, false);
    const apresRefus = t.duel.sorcier.creatures.find(e => e.id === c.id);
    assert.ok(t.equiper('sorcier', 'sandales-de-tislit', apresRefus).ok); assert.equal(apresRefus.clairvoyance, false);
    t.duel.tour = 'joueur'; assert.ok(t.choix(a.id).directe);
  });
}

test('une Tour voit les infiltrés sans ignorer les règles de portée aérienne', () => {
  const attaquant = { carteId: 'chien-du-guet', infiltration: true, envol: true };
  assert.equal(rpgPeutBloquerAttaquant({ carteId: 'chien-du-guet', envol: true }, attaquant), false);
  assert.equal(rpgPeutBloquerAttaquant({ carteId: 'tour-des-flots' }, attaquant), false);
  attaquant.envol = false;
  assert.equal(rpgPeutBloquerAttaquant({ carteId: 'tour-des-flots' }, attaquant), true);
});

test('la lunette est une véritable arme jouable avec fiche et mot-clé', () => {
  const carte = RPG_ARME_CARDS.find(c => c.id === 'lunette-du-guetteur');
  assert.ok(carte && carte.cost === 3 && carte.donne.clairvoyance); assert.match(carte.text, /Clairvoyance/);
  assert.ok(pastillesPourCarte(cardById(carte.id)).some(e => e.type === 'clairvoyance' || e.cle === 'clairvoyance'));
});

for (const mode of ['classique', 'conquete']) {
  test(`${mode} : un effet ciblé peut toujours viser une créature infiltrée`, () => {
    const t = table(mode); const cible = t.poser('sorcier', 'danseuse-des-ombres-de-dune');
    const source = t.poser('joueur', 'vampire-des-braises'); t.duel.tour = 'joueur';
    assert.ok(rpgCiblesActivationLegales(t.duel, 'joueur', source.id).includes(cible.id));
    const r = mode === 'conquete' ? rpgMobaActiverCapacite(t.duel, 'joueur', source.id, { cibleId: cible.id }) : rpgActiverCapacite(t.duel, 'joueur', source.id, cible.id);
    assert.ok(r.ok, JSON.stringify(r)); assert.ok(cible.pv < 10);
  });
}

test('la Clairvoyance est limitée à la voie en Conquête', () => {
  const t = table('conquete'); const a = t.poser('joueur', 'chien-du-guet', 0, 'left');
  t.poser('sorcier', 'tour-des-flots', 0, 'right');
  a.envol = true; t.duel.tour = 'joueur';
  assert.equal(t.choix(a.id).directe, true);
});

test('combat historique : un infiltré bloque un infiltré sans lui riposter', () => {
  const t = table('classique'); const a = t.poser('joueur', 'danseuse-des-ombres-de-dune');
  const b = t.poser('sorcier', 'danseuse-des-ombres-de-dune');
  a.distance = false; b.distance = false; t.duel.tour = 'joueur';
  assert.equal(rpgPeutBloquerAttaquant(b, a), true);
  const result = rpgLancerAttaque(t.duel, 'joueur', [a.id], { [a.id]: [b.id] });
  assert.ok(result.ok, JSON.stringify(result)); assert.equal(a.pv, 10); assert.equal(b.pv, 8);
});

for (const mode of ['classique', 'pvp', 'conquete']) {
  test(`${mode} : Contre-attaque ne répond pas à une frappe infiltrée sans Clairvoyance`, () => {
    for (const voit of [false, true]) {
      const t = table(mode); const a = t.poser('joueur', 'danseuse-des-ombres-de-dune');
      const c = t.poser('sorcier', 'chien-du-guet');
      a.coupRapide = true; c.contreAttaque = true; c.clairvoyance = voit; c.atk = 3; t.duel.tour = 'joueur';
      assert.ok(t.declare(a.id, c.id).ok); assert.ok(t.resout().ok);
      assert.equal(a.pv, voit ? 7 : 10); assert.equal(c.pv, 8);
    }
  });
}

test('la Clairvoyance de la cible permet une réponse même au ninja des ombres', () => {
  const t = table('classique'); const a = t.poser('joueur', 'ninja-samourai-des-ombres');
  const c = t.poser('sorcier', 'chien-du-guet'); a.distance = false; c.clairvoyance = true;
  t.duel.tour = 'joueur'; assert.ok(t.declare(a.id, c.id).ok); assert.ok(t.resout().ok); assert.equal(a.pv, 8);
});

test('Contre-attaque répond aux capacités ciblées même si leur source est infiltrée', () => {
  const t = table('classique'); const c = t.poser('sorcier', 'chien-du-guet');
  const a = t.poser('joueur', 'vampire-des-braises');
  c.contreAttaque = true; c.atk = 3; a.infiltration = true; t.duel.tour = 'joueur';
  assert.ok(rpgActiverCapacite(t.duel, 'joueur', a.id, c.id).ok);
  assert.equal(a.pv, 7); assert.equal(c.pv, 7);
});

test('raccourci historique : un tireur peut viser le sorcier derrière une infiltrée', () => {
  const t = table('classique'); const a = t.poser('joueur', 'ashigaru-des-braises');
  t.poser('sorcier', 'danseuse-des-ombres-de-dune'); a.distance = true; t.duel.tour = 'joueur';
  rpgReglerHasard(t.duel, () => .99);
  assert.ok(rpgAttaquerSorcier(t.duel, 'joueur', a.id).ok);
});

for (const mode of ['classique', 'pvp']) {
  test(`${mode} avec lignes : une infiltrée invisible devant un tireur ne fige pas le combat`, () => {
    const t = table(mode, true);
    const a = t.poser('joueur', 'viking-des-neiges');
    const furtive = t.poser('sorcier', 'veilleuse-des-cendres');
    const archer = t.poser('sorcier', 'archere-viking-du-givre');
    t.duel.tour = 'joueur';
    assert.deepEqual(t.choix(a.id), { cibles: [archer.id], directe: false });
    a.clairvoyance = true;
    assert.deepEqual(t.choix(a.id), { cibles: [furtive.id], directe: false });
    a.clairvoyance = false;
    assert.ok(t.declare(a.id, archer.id).ok);
    const resultat = t.resout();
    assert.ok(resultat.ok); assert.equal(archer.pv, 8);
  });
  test(`${mode} avec lignes : la défense et la revalidation restent effectives`, () => {
    const t = table(mode, true);
    const a = t.poser('joueur', 'viking-des-neiges');
    const furtive = t.poser('sorcier', 'veilleuse-des-cendres');
    const archer = t.poser('sorcier', 'archere-viking-du-givre');
    const garde = t.poser('sorcier', 'guerrier-au-bouclier-rond');
    t.duel.tour = 'joueur';
    assert.deepEqual(t.choix(a.id), { cibles: [garde.id], directe: false }, 'le Défenseur dans la colonne voisine impose sa priorité');
    t.duel.sorcier.creatures = t.duel.sorcier.creatures.filter(c => c.id !== garde.id);
    assert.ok(t.declare(a.id, archer.id).ok);
    a.clairvoyance = true;
    const resultat = t.resout();
    assert.ok(resultat.ok); assert.equal(archer.pv, 10, 'la cible derrière un front révélé est hors de portée');
    assert.ok(furtive.infiltration);
  });
}
