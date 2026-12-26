import test from 'node:test';
import assert from 'node:assert/strict';
import { rpgBlesserCreature, rpgFermerFenetreReponse, rpgFinDeTour, rpgLancerMagie, rpgNoterCompteurEntites, rpgOuvrirFenetreReponse, rpgReglerHasard, rpgResoudreDestructionCiblee, rpgSorcierAnnonceSuivante, rpgSorcierResoudreAnnonce } from '../src/games/rpgDuel.js';
import { rpgChoisirAttaqueIndividuelleClassiqueIA, rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { choisirCarteIA } from '../src/games/rpgAI.js';
import { rpgNouveauDuel } from './helpers/rpg-duel-or.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgJouerArmeEnScene as rpgJouerArme } from './helpers/rpg-scene.js';

function partie(cible = 'gardienne-des-portes-de-sable', attaquant = 'djinn-de-la-premiere-etincelle', poseForcee = false) {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = [cible];
  const ennemie = rpgJouerCreature(duel, 'joueur', cible).entite;
  assert.ok(ennemie); rpgFinDeTour(duel);
  duel.sorcier.main = [attaquant];
  let resultat;
  if (poseForcee) {
    // Tester les décisions de combat même si la pose n'est plus conseillée.
    resultat = rpgJouerCreature(duel, 'sorcier', attaquant);
  } else {
    const annonce = rpgSorcierAnnonceSuivante(duel, () => .5);
    assert.equal(annonce?.carteId, attaquant);
    resultat = rpgSorcierResoudreAnnonce(duel);
  }
  assert.ok(resultat.ok, JSON.stringify(resultat));
  const allie = resultat.entite;
  assert.ok(allie && allie.detruireFinDuTour);
  return { duel, ennemie, allie };
}

for (const cible of ['pourfendeur-des-djinns']) {
  test(`classique : le Djinn déjà condamné attaque ${cible} pour la blesser`, () => {
    const { duel, ennemie, allie } = partie(cible);
    let jets = 0; rpgReglerHasard(duel, () => { jets++; return .5; });
    const uid = rpgNoterCompteurEntites(duel); const avant = JSON.stringify(duel);
    const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
    assert.deepEqual(choix, { attaquantId: allie.id, cibleId: ennemie.id });
    assert.equal(JSON.stringify(duel), avant); assert.equal(jets, 0);
    assert.equal(rpgNoterCompteurEntites(duel), uid);
    assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
    assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
    assert.equal(ennemie.pv, 2); assert.ok(!duel.sorcier.creatures.includes(allie));
    rpgFinDeTour(duel);
    assert.ok(duel.sorcier.cimetiere.includes(allie.carteId));
  });
}

test('classique : un Djinn normal n’est pas joué après la phase d’attaque', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgFinDeTour(duel); duel.phase = 'principale2';
  duel.sorcier.main = ['djinn-de-la-premiere-etincelle'];
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5), null);
  assert.ok(duel.sorcier.main.includes('djinn-de-la-premiere-etincelle'));
});

test('classique : même main pleine, le Djinn peut blesser la Tour avant le renvoi', () => {
  const { duel, allie, ennemie } = partie('tour-des-flots');
  duel.sorcier.main = Array(6).fill('ashigaru-des-braises');
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel), { attaquantId: allie.id, cibleId: ennemie.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', allie.id, ennemie.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(ennemie.pv, 2);
});

test('classique : une créature durable n’est pas traitée comme un Djinn éphémère', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = ['gardienne-des-portes-de-sable'];
  assert.ok(rpgJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable').ok);
  rpgFinDeTour(duel);
  duel.sorcier.main = ['chacal-du-seuil'];
  const allie = rpgJouerCreature(duel, 'sorcier', 'chacal-du-seuil').entite;
  assert.ok(allie && !allie.detruireFinDuTour);
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(duel), null);
});

test('classique : une synergie de mort peut rendre une pose tardive utile', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgFinDeTour(duel);
  duel.sorcier.main = ['djinn-des-cendres-vengeresses'];
  assert.ok(rpgJouerCreature(duel, 'sorcier', 'djinn-des-cendres-vengeresses').ok);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  duel.phase = 'principale2'; duel.sorcier.main = ['djinn-de-la-premiere-etincelle'];
  const pv = duel.joueur.pv;
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5)?.carteId, 'djinn-de-la-premiere-etincelle');
  assert.ok(rpgSorcierResoudreAnnonce(duel).ok);
  rpgFinDeTour(duel);
  assert.equal(duel.joueur.pv, pv - 1);
});

for (const carte of ['djinn-des-braises-voilees', 'djinn-de-la-fleche-ardente', 'djinn-du-dernier-brasier', 'djinn-des-ailes-de-cendre']) {
  test(`classique : ne pas gaspiller ${carte} après la phase d’attaque`, () => {
    const deck = Array(30).fill('ashigaru-des-braises');
    const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
    rpgFinDeTour(duel); duel.phase = 'principale2'; duel.sorcier.main = [carte];
    assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5), null);
  });
}

for (const carte of ['djinn-des-braises-voilees', 'djinn-de-la-premiere-etincelle', 'djinn-de-foudre']) {
  test(`classique : ${carte} peut être annoncé et frappe pendant son tour`, () => {
    const deck = Array(30).fill('ashigaru-des-braises');
    const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
    rpgFinDeTour(duel); duel.sorcier.main = [carte];
    assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5)?.carteId, carte);
    const pose = rpgSorcierResoudreAnnonce(duel);
    assert.ok(pose.ok, JSON.stringify(pose));
    const djinn = pose.entite; const vie = duel.joueur.pv;
    const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
    assert.deepEqual(choix, { attaquantId: djinn.id, cibleId: null });
    assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', djinn.id, null).ok);
    assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
    assert.equal(duel.joueur.pv, vie - djinn.atk);
    rpgFinDeTour(duel);
    assert.ok(duel.sorcier.cimetiere.includes(carte));
  });
}

for (const inverse of [false, true]) test(`classique : invoquer le Djinn qui gagne immédiatement plutôt qu’une Gardienne (ordre ${inverse})`, () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgFinDeTour(duel); duel.joueur.pv = 2;
  duel.sorcier.main = inverse
    ? ['gardienne-des-portes-de-sable', 'djinn-de-la-premiere-etincelle']
    : ['djinn-de-la-premiere-etincelle', 'gardienne-des-portes-de-sable'];
  const annonce = rpgSorcierAnnonceSuivante(duel, () => .5);
  assert.equal(annonce?.carteId, 'djinn-de-la-premiere-etincelle');
  const pose = rpgSorcierResoudreAnnonce(duel); assert.ok(pose.ok);
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: pose.entite.id, cibleId: null });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, null).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.ok(duel.joueur.pv <= 0);
});

test('classique : un bouclier fait préférer la Gardienne durable, puis le tour est clos', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgFinDeTour(duel); duel.joueur.pv = 2; duel.joueur.bouclier = 1;
  duel.sorcier.main = ['djinn-de-la-premiere-etincelle', 'gardienne-des-portes-de-sable'];
  // Une seule invocation normale par tour : l'IA préfère la Gardienne durable,
  // et le Djinn ne peut plus suivre sur le même tour malgré sa ligne libre.
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5)?.carteId, 'gardienne-des-portes-de-sable');
  assert.ok(rpgSorcierResoudreAnnonce(duel).ok);
  assert.deepEqual(duel.sorcier.invocationsNormalesLignes, ['melee']);
  assert.equal(duel.sorcier.invocationNormaleJouee, true);
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5), null, 'le quota du tour est dépensé');
  assert.equal(duel.sorcier.main.length, 1, 'le Djinn reste en main');
});

test('classique : un Défenseur détourne la pose, le quota ne permet pas une seconde mêlée', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = ['gardienne-des-portes-de-sable'];
  const defenseur = rpgJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable').entite;
  assert.ok(defenseur);
  rpgFinDeTour(duel); duel.joueur.pv = 2;
  duel.sorcier.main = ['djinn-de-la-premiere-etincelle', 'gardienne-des-portes-de-sable'];
  // Le Défenseur interdit toujours la victoire directe ; la Gardienne durable
  // prend la seule pose du tour, et le Djinn attend le tour suivant.
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5)?.carteId, 'gardienne-des-portes-de-sable');
  const pose = rpgSorcierResoudreAnnonce(duel); assert.ok(pose.ok);
  assert.equal(pose.entite.carteId, 'gardienne-des-portes-de-sable');
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel), null, 'aucun attaquant individuel ne passe le Défenseur');
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5), null);
  assert.equal(duel.sorcier.main.length, 1, 'le Djinn reste en main');
});

test('classique : la recherche d’invocation gagnante ne modifie ni duel ni hasard ni identifiants', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  rpgFinDeTour(duel); duel.joueur.pv = 2;
  duel.sorcier.main = ['gardienne-des-portes-de-sable', 'djinn-de-la-premiere-etincelle'];
  let jets = 0; rpgReglerHasard(duel, () => { jets++; return .5; });
  const uid = rpgNoterCompteurEntites(duel); const avant = JSON.stringify(duel);
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 })?.carteId, 'djinn-de-la-premiere-etincelle');
  assert.equal(JSON.stringify(duel), avant); assert.equal(jets, 0);
  assert.equal(rpgNoterCompteurEntites(duel), uid);
});

test('classique : le Djinn vengeur peut rendre utile la mort du furtif contre la Tour', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = ['tour-de-braise'];
  assert.ok(rpgJouerCreature(duel, 'joueur', 'tour-de-braise').ok); rpgFinDeTour(duel);
  duel.sorcier.main = ['djinn-des-cendres-vengeresses'];
  assert.ok(rpgJouerCreature(duel, 'sorcier', 'djinn-des-cendres-vengeresses').ok);
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  duel.sorcier.main = ['djinn-de-la-premiere-etincelle'];
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5)?.carteId, 'djinn-de-la-premiere-etincelle');
  assert.ok(rpgSorcierResoudreAnnonce(duel).ok);
  const vie = duel.joueur.pv;
  rpgFinDeTour(duel);
  assert.equal(duel.joueur.pv, vie - 1);
});

test('classique : une Esquive incertaine ne prouve pas que la pose du Djinn est inutile', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = ['gardienne-des-portes-de-sable', 'cuirasse-de-sel'];
  const gardienne = rpgJouerCreature(duel, 'joueur', 'gardienne-des-portes-de-sable').entite;
  assert.ok(gardienne && rpgJouerArme(duel, 'joueur', 'cuirasse-de-sel', gardienne.id).ok);
  assert.ok(gardienne.esquive);
  rpgFinDeTour(duel); duel.sorcier.main = ['djinn-de-la-premiere-etincelle'];
  let jets = 0; rpgReglerHasard(duel, () => { jets++; return .5; });
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 })?.carteId, 'djinn-de-la-premiere-etincelle');
  assert.equal(jets, 0);
});

function deuxCiblesFleche(ghulPremier = true, { allie = 'chasseuse-de-braise', blesserAllie = true, allieSupplementaire = null } = {}) {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  const poserEnnemi = (id) => {
    duel.joueur.main = [id];
    const entite = rpgJouerCreature(duel, 'joueur', id).entite;
    assert.ok(entite);
    if (id === 'ghul-des-cendres') {
      duel.joueur.main = ['sandales-de-tislit'];
      assert.ok(rpgJouerArme(duel, 'joueur', 'sandales-de-tislit', entite.id).ok);
    } else {
      assert.ok(rpgBlesserCreature(duel, 'joueur', entite.id, 1).ok);
    }
    return entite;
  };
  const premier = poserEnnemi(ghulPremier ? 'ghul-des-cendres' : 'chien-du-guet');
  rpgFinDeTour(duel);
  if (allieSupplementaire) {
    duel.sorcier.main = [allieSupplementaire];
    assert.ok(rpgJouerCreature(duel, 'sorcier', allieSupplementaire).ok);
    rpgFinDeTour(duel); rpgFinDeTour(duel);
  }
  duel.sorcier.main = [allie];
  const durable = rpgJouerCreature(duel, 'sorcier', allie).entite;
  assert.ok(durable);
  if (blesserAllie) assert.ok(rpgBlesserCreature(duel, 'sorcier', durable.id, 1).ok);
  rpgFinDeTour(duel);
  const second = poserEnnemi(ghulPremier ? 'chien-du-guet' : 'ghul-des-cendres');
  rpgFinDeTour(duel);
  duel.sorcier.main = ['djinn-de-la-fleche-ardente'];
  const djinn = rpgJouerCreature(duel, 'sorcier', 'djinn-de-la-fleche-ardente').entite;
  assert.ok(djinn);
  const ghul = ghulPremier ? premier : second;
  const chien = ghulPremier ? second : premier;
  assert.deepEqual([ghul.atk, ghul.pv, chien.atk, chien.pv], [1, 2, 2, 1]);
  return { duel, ghul, chien, durable, djinn };
}

for (const ghulPremier of [true, false]) test(`classique : la Flèche choisit le Chien plutôt que le Ghul dangereux (${ghulPremier ? 'Ghul' : 'Chien'} en premier)`, () => {
  const { duel, ghul, chien, durable, djinn } = deuxCiblesFleche(ghulPremier);
  let jets = 0; rpgReglerHasard(duel, () => { jets++; return .5; });
  const uid = rpgNoterCompteurEntites(duel); const avant = JSON.stringify(duel);
  const choix = rpgChoisirAttaqueIndividuelleClassiqueIA(duel);
  assert.deepEqual(choix, { attaquantId: djinn.id, cibleId: chien.id });
  assert.equal(JSON.stringify(duel), avant); assert.equal(jets, 0); assert.equal(rpgNoterCompteurEntites(duel), uid);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', choix.attaquantId, choix.cibleId).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.ok(!duel.joueur.creatures.includes(chien)); assert.ok(duel.joueur.creatures.includes(ghul));
  assert.ok(duel.sorcier.creatures.includes(durable));
});

test('classique : le Ghul peut effectivement tuer l’alliée durable en réponse à sa destruction', () => {
  const { duel, ghul, durable, djinn } = deuxCiblesFleche();
  rpgReglerHasard(duel, () => .5);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', djinn.id, ghul.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(duel.destructionsEnAttente?.[0]?.cote, 'joueur');
  assert.ok(rpgResoudreDestructionCiblee(duel, 'joueur', durable.id).ok);
  assert.ok(!duel.sorcier.creatures.includes(durable));
});

test('classique : départager les cibles même avec la Flèche imposée', () => {
  const { duel, chien, djinn } = deuxCiblesFleche();
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel, 'sorcier', djinn.id),
    { attaquantId: djinn.id, cibleId: chien.id });
});

function overkillFurtif(cote = 'sorcier', bouclier = 0, { carte = 'djinn-du-dernier-brasier', armeDefenseur = null } = {}) {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  const adv = cote === 'sorcier' ? 'joueur' : 'sorcier';
  if (adv === 'sorcier') rpgFinDeTour(duel);
  duel[adv].main = ['pourfendeur-des-djinns'];
  const defenseur = rpgJouerCreature(duel, adv, 'pourfendeur-des-djinns').entite;
  assert.ok(defenseur);
  if (armeDefenseur) {
    duel[adv].main = [armeDefenseur];
    assert.ok(rpgJouerArme(duel, adv, armeDefenseur, defenseur.id).ok);
  }
  const blessures = armeDefenseur === 'cuirasse-de-sel' ? 5 : armeDefenseur === 'sandales-de-tislit' ? 3 : 2;
  assert.ok(rpgBlesserCreature(duel, adv, defenseur.id, blessures).ok);
  duel[adv].bouclier = bouclier;
  rpgFinDeTour(duel);
  if (carte === 'ifrit-des-ergs') {
    duel[cote].main = ['ashigaru-des-braises'];
    assert.ok(rpgJouerCreature(duel, cote, 'ashigaru-des-braises').ok);
    rpgFinDeTour(duel); rpgFinDeTour(duel);
  }
  duel[cote].main = [carte];
  const pose = rpgJouerCreature(duel, cote, carte);
  assert.ok(pose.ok, JSON.stringify(pose));
  const djinn = pose.entite;
  assert.ok(djinn && djinn.detruireFinDuTour && djinn.overkill);
  if (!armeDefenseur) assert.deepEqual([djinn.atk, djinn.pv, defenseur.atk, defenseur.pv], [carte === 'ifrit-des-ergs' ? 5 : 4, 3, 3, 2]);
  return { duel, djinn, defenseur, adv };
}

test('classique : l’Ifrit utilise son Overkill aussi contre les Sandales', () => {
  const { duel, djinn, defenseur } = overkillFurtif('sorcier', 0, { carte: 'ifrit-des-ergs', armeDefenseur: 'sandales-de-tislit' });
  assert.deepEqual(rpgChoisirAttaqueIndividuelleClassiqueIA(duel), { attaquantId: djinn.id, cibleId: defenseur.id });
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', djinn.id, defenseur.id).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(duel.joueur.pv, 22);
  assert.ok(duel.joueur.cimetiere.includes('sandales-de-tislit'));
});

test('classique : sous le Grand Voile, les Sandales ne rendent pas l’attaque du Djinn utile', () => {
  const { duel } = overkillFurtif('sorcier', 0, { armeDefenseur: 'sandales-de-tislit' });
  duel.brouillardCombat = true;
  const avant = JSON.stringify(duel);
  assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(duel), null);
  assert.equal(JSON.stringify(duel), avant);
});

function furtifAvecAllie(cote = 'sorcier', { voile = true, allieId = 'gardienne-des-portes-de-sable', arme = null, ennemiId = null } = {}) {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  const adv = cote === 'joueur' ? 'sorcier' : 'joueur';
  if (ennemiId) {
    if (adv === 'sorcier') rpgFinDeTour(duel);
    duel[adv].main = [ennemiId];
    assert.ok(rpgJouerCreature(duel, adv, ennemiId).ok);
  }
  if (duel.tour !== cote) rpgFinDeTour(duel);
  duel[cote].main = [allieId];
  const allie = rpgJouerCreature(duel, cote, allieId).entite;
  assert.ok(allie);
  if (arme) {
    duel[cote].main = [arme];
    assert.ok(rpgJouerArme(duel, cote, arme, allie.id).ok);
  }
  rpgFinDeTour(duel); rpgFinDeTour(duel);
  if (voile) {
    duel[adv].main = ['grand-voile-blanc'];
    assert.ok(rpgOuvrirFenetreReponse(duel, cote));
    assert.ok(rpgLancerMagie(duel, adv, 'grand-voile-blanc').ok);
    rpgFermerFenetreReponse(duel);
    assert.equal(duel.brouillardCombat, true);
  }
  duel[cote].main = ['djinn-de-la-premiere-etincelle'];
  return { duel, allie, adv };
}

test('classique : sans le Voile, une Gardienne alliée n’empêche pas la frappe du Djinn', () => {
  const { duel, adv } = furtifAvecAllie('sorcier', { voile: false });
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5)?.carteId, 'djinn-de-la-premiere-etincelle');
  const pose = rpgSorcierResoudreAnnonce(duel); assert.ok(pose.ok);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', pose.entite.id, null).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(duel[adv].pv, 23);
});

test('classique : sans le Voile, le Djinn frappe même avec un Ashigaru allié', () => {
  const { duel, adv } = furtifAvecAllie('sorcier', { voile: false, allieId: 'ashigaru-des-braises' });
  assert.equal(rpgSorcierAnnonceSuivante(duel, () => .5)?.carteId, 'djinn-de-la-premiere-etincelle');
  const pose = rpgSorcierResoudreAnnonce(duel); assert.ok(pose.ok);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', pose.entite.id, null).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  assert.equal(duel[adv].pv, 23);
});

test('classique : le Djinn des braises voilées n’est plus une carte à Invocation spéciale', async () => {
  const { rpgCarteEmbuscade } = await import('../src/games/rpgEmbuscade.js');
  assert.equal(rpgCarteEmbuscade('djinn-de-la-premiere-etincelle'), false);
  assert.equal(rpgCarteEmbuscade('djinn-des-cendres-vengeresses'), false);
});


function sacrificesApresAttaque(cote = 'sorcier', { poserDjinn = true, allieId = 'ashigaru-des-braises', carteSacrifice = 'orochi', ennemiId = 'ashigaru-des-braises' } = {}) {
  const { duel, allie } = furtifAvecAllie(cote, { voile: false, allieId, ennemiId });
  // Une attaque réellement résolue, puis la seconde principale : le Djinn
  // arrive prêt, mais la fenêtre où il aurait pu attaquer est passée.
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, cote, allie.id, null).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, cote).ok);
  duel.phase = 'principale2';
  if (!poserDjinn) {
    duel[cote].main.push(carteSacrifice);
    return { duel, allie };
  }
  const pose = rpgJouerCreature(duel, cote, 'djinn-de-la-premiere-etincelle');
  assert.ok(pose.ok); assert.equal(duel[cote].invocationNormaleJouee, false);
  duel[cote].main = ['orochi'];
  return { duel, allie, djinn: pose.entite };
}

test('classique : ne pas préparer Orochi si le quota normal est déjà utilisé', () => {
  const { duel } = sacrificesApresAttaque('sorcier', { poserDjinn: false });
  duel.sorcier.invocationNormaleJouee = true;
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
});

test('classique : ne pas préparer Orochi si sacrifier l’Ashigaru serait trop coûteux', () => {
  const { duel, allie } = sacrificesApresAttaque('sorcier', { poserDjinn: false });
  Object.assign(allie, { atk: 15, pv: 15, def: 15, pvMax: 15 });
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
});

test('classique : ne pas poser le Djinn en seconde principale sans Orochi à préparer', () => {
  const { duel } = sacrificesApresAttaque('sorcier', { poserDjinn: false });
  duel.sorcier.main = ['djinn-de-la-premiere-etincelle'];
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
});

test('classique : ne pas préparer une invocation explicitement exclue', () => {
  const { duel } = sacrificesApresAttaque('sorcier', { poserDjinn: false });
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5, exclus: new Set(['orochi']) }), null);
});

test('classique : une carte supplémentaire laisse la recherche tardive prudente', () => {
  const { duel } = sacrificesApresAttaque('sorcier', { poserDjinn: false });
  duel.sorcier.main.push('ashigaru-des-braises');
  const choix = choisirCarteIA(duel, 'sorcier', { rng: () => .5 });
  assert.notEqual(choix?.carteId, 'djinn-de-la-premiere-etincelle');
});

for (const allieId of ['novice-des-cendres', 'messagere-des-cendres']) {
  test(`classique : une ${allieId} équipée ne relève pas du plan simple`, () => {
    const { duel, allie } = sacrificesApresAttaque('sorcier', { poserDjinn: false, allieId });
    duel.sorcier.main = ['takouba-de-tin-hinan'];
    assert.ok(rpgJouerArme(duel, 'sorcier', 'takouba-de-tin-hinan', allie.id).ok);
    duel.sorcier.main = ['djinn-de-la-premiere-etincelle', 'orochi'];
    assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
  });
  test(`classique : ne pas sacrifier une ${allieId} trop renforcée pour préparer Orochi`, () => {
    const { duel, allie } = sacrificesApresAttaque('sorcier', { poserDjinn: false, allieId });
    Object.assign(allie, { atk: 15, pv: 15, def: 15, pvMax: 15 });
    assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
  });
}

for (const allieId of ['ashigaru-des-braises', 'novice-des-cendres', 'messagere-des-cendres']) {
  test(`classique : conserver une ${allieId} trop précieuse plutôt que préparer le Fléau`, () => {
    const { duel, allie } = sacrificesApresAttaque('sorcier', { poserDjinn: false, allieId, carteSacrifice: 'fleau-de-la-lune-noire' });
    Object.assign(allie, { atk: 15, pv: 15, def: 15, pvMax: 15 });
    assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
  });
}

test('classique : ne pas préparer le Fléau sans quota normal', () => {
  const { duel } = sacrificesApresAttaque('sorcier', { poserDjinn: false, carteSacrifice: 'fleau-de-la-lune-noire' });
  duel.sorcier.invocationNormaleJouee = true;
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
});

test('classique : ne pas préparer le Fléau explicitement exclu', () => {
  const { duel } = sacrificesApresAttaque('sorcier', { poserDjinn: false, carteSacrifice: 'fleau-de-la-lune-noire' });
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5, exclus: new Set(['fleau-de-la-lune-noire']) }), null);
});

test('classique : une arrivée ciblée comme le Kraken reste hors du plan simple', () => {
  const { duel } = sacrificesApresAttaque('sorcier', { poserDjinn: false, carteSacrifice: 'kraken' });
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
});

test('classique : le plan Fléau est refusé si sa Résonance renforce trop de Vampires adverses', () => {
  const deck = Array(30).fill('ashigaru-des-braises');
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .5 });
  duel.joueur.main = ['novice-des-cendres'];
  assert.ok(rpgJouerCreature(duel, 'joueur', 'novice-des-cendres').ok);
  rpgFinDeTour(duel);
  duel.sorcier.main = ['ashigaru-des-braises'];
  const allie = rpgJouerCreature(duel, 'sorcier', 'ashigaru-des-braises').entite; assert.ok(allie);
  rpgFinDeTour(duel);
  duel.joueur.main = ['messagere-des-cendres', 'chasseuse-de-braise'];
  assert.ok(rpgJouerCreature(duel, 'joueur', 'messagere-des-cendres').ok);
  assert.ok(rpgJouerCreature(duel, 'joueur', 'chasseuse-de-braise').ok);
  rpgFinDeTour(duel);
  assert.ok(rpgDeclarerAttaqueIndividuelleClassique(duel, 'sorcier', allie.id, null).ok);
  assert.ok(rpgResoudreAttaqueIndividuelleClassique(duel, 'sorcier').ok);
  duel.phase = 'principale2'; duel.sorcier.main = ['djinn-de-la-premiere-etincelle', 'fleau-de-la-lune-noire'];
  const adversaires = [...duel.joueur.creatures];
  assert.deepEqual(adversaires.map(e => [e.atk, e.pv]), [[1, 1], [1, 1], [2, 2]]);
  const uid = rpgNoterCompteurEntites(duel); const avant = JSON.stringify(duel);
  assert.equal(choisirCarteIA(duel, 'sorcier', { rng: () => .5 }), null);
  assert.equal(JSON.stringify(duel), avant); assert.equal(rpgNoterCompteurEntites(duel), uid);
  // Vérifier la conséquence réelle de la ligne refusée.
  const djinn = rpgJouerCreature(duel, 'sorcier', 'djinn-de-la-premiere-etincelle').entite; assert.ok(djinn);
  assert.ok(rpgJouerCreature(duel, 'sorcier', 'fleau-de-la-lune-noire', null, { sacrificeIds: [allie.id, djinn.id] }).ok);
  assert.deepEqual(adversaires.map(e => [e.atk, e.pv]), [[2, 2], [2, 2], [3, 3]]);
});
