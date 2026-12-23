/**
 * **Le tour de l'arrivée.** Une créature posée frappe tout de suite, de la
 * case où elle arrive : le mal d'invocation ne lui ferme plus que le pas.
 * Elle se déplace au tour suivant de son camp — sauf Rapidité, imprimée ou
 * accordée, qui lui rend la case immédiatement.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { RPG_MODE_MANA_ESSAI } from '../src/games/rpgManaEssai.js';
import { rpgDemarrerManaEssai, rpgFinDeTour, rpgMulligan, rpgJouerCreature, rpgJouerArme, rpgPeutAttaquer, rpgChoisirBloqueurs, rpgOuvrirFinDeTour, rpgLancerMagie, rpgResoudreRenfortChoisi } from '../src/games/rpgDuel.js';
import { rpgPeutBouger, deplacementsLegaux } from '../src/games/rpgMouvement.js';
import { rpgSouffreMalInvocation } from '../src/games/rpgStatutsCreature.js';
import { rpgPvpAppliquer } from '../src/games/rpgPvp.js';
import { rpgChoisirAttaqueIndividuelleClassiqueIA } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaJouerCreature, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaLancerMagie, rpgMobaJouerArme, rpgMobaTerminerTour, rpgMobaPasserFinDeTour, rpgMobaPeutEmbuscade, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';
import { rpgMobaCartePourApercu, rpgMobaNotesCarte } from '../src/games/rpgMobaPresentation.js';
import { rpgMobaChoisirAttaqueIndividuelleIA } from '../src/games/rpgMobaAI.js';
import { rpgNouveauDuel, rpgMobaNouveauDuel } from './helpers/rpg-duel-or.js';

function commencer(moba = false, pvp = false, lignes = false) {
  const deck = Array(30).fill('chien-du-guet');
  const options = { joueurDeck: deck, sorcierDeck: deck, modeMana: RPG_MODE_MANA_ESSAI, pvp, rng: () => .5 };
  if (lignes) options.lignes = true;
  const d = moba ? rpgMobaNouveauDuel(options) : rpgNouveauDuel(options);
  assert.ok(rpgMulligan(d, 'joueur', []).ok && rpgMulligan(d, 'sorcier', []).ok && rpgDemarrerManaEssai(d).ok);
  return d;
}
function poser(d, side, id, slot = 0) {
  d[side].main = [id];
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', slot) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r)); return r.entite;
}
function passer(d) { const avant = d.tour; rpgFinDeTour(d); assert.notEqual(d.tour, avant); }

for (const side of ['joueur', 'sorcier']) {
  test(`classique ${side} : elle frappe le tour de son arrivée, sans déplacement aux tours suivants`, () => {
    const d = commencer(false, false, true); if (side === 'sorcier') passer(d);
    const e = poser(d, side, 'chien-du-guet');
    assert.equal(e.malInvocation, true, 'elle arrive avec son mal d’invocation');
    assert.equal(rpgPeutAttaquer(e), true, 'elle attaque de sa case d’arrivée');
    assert.equal(rpgPeutBouger(d, side, e), false, 'le pas, lui, attend le prochain tour');
    assert.deepEqual(deplacementsLegaux(d, side, e.id), []);
    passer(d); passer(d);
    assert.equal(e.malInvocation, false); assert.equal(rpgPeutBouger(d, side, e), false);
  });
  test(`classique ${side} : attaque acceptée dès l’arrivée`, () => {
    const d = commencer(false, false, false); if (side === 'sorcier') passer(d);
    const e = poser(d, side, 'chien-du-guet');
    assert.equal(rpgChoisirAttaqueIndividuelleClassiqueIA(d, side)?.attaquantId, e.id,
      'l’IA propose l’attaque de la créature qui vient d’arriver');
  });
}

for (const side of ['joueur', 'sorcier']) {
  test(`MOBA ${side} : elle frappe le tour de son arrivée`, () => {
    const d = commencer(true); if (side === 'sorcier') passer(d);
    const e = poser(d, side, 'chien-du-guet');
    assert.equal(e.malInvocation, true);
    assert.equal(rpgPeutAttaquer(e), true);
    const r = rpgMobaDeclarerAttaqueIndividuelle(d, side, e.id, null, 'left');
    assert.ok(r.ok, JSON.stringify(r));
  });
}

test('une créature fraîche défend, et frappe déjà', () => {
  const d = commencer(); const defenseur = poser(d, 'joueur', 'chien-du-guet');
  passer(d); const attaquant = poser(d, 'sorcier', 'fennec-des-decombres');
  assert.equal(rpgPeutAttaquer(defenseur), true);
  assert.deepEqual(rpgChoisirBloqueurs(d, 'sorcier', [attaquant.id]), { [attaquant.id]: [defenseur.id] });
});

for (const moba of [false, true]) test(`${moba ? 'MOBA' : 'classique'} : la réanimation est une nouvelle arrivée`, () => {
  const d = commencer(moba); d.joueur.main = ['reanimation']; d.joueur.cimetiere = ['chien-du-guet'];
  const r = moba ? rpgMobaLancerMagie(d, 'joueur', 'reanimation', null, 'left', null, { emplacementReanimation: 0 }) : rpgLancerMagie(d, 'joueur', 'reanimation');
  assert.ok(r.ok, JSON.stringify(r));
  // Reanimation laisse choisir la carte du cimetière : un indice suffit.
  if (d.renfortChoixEnAttente || d.mobaRechercheEnAttente) assert.ok(rpgResoudreRenfortChoisi(d, 'joueur', 0).ok);
  const e = d.joueur.creatures[0];
  assert.equal(e?.carteId, 'chien-du-guet');
  assert.equal(rpgPeutAttaquer(e), true, 'elle frappe dès son retour');
  assert.equal(e.malInvocation, true, 'mais ne bouge pas ce tour');
  passer(d); passer(d); assert.equal(e.malInvocation, false); assert.equal(rpgPeutAttaquer(e), true);
});

test('Sandales classiques : la Rapidité ne rétablit aucun pas', () => {
  const d = commencer(false, false, true); const e = poser(d, 'joueur', 'chien-du-guet');
  assert.equal(rpgPeutBouger(d, 'joueur', e), false);
  d.joueur.main = ['sandales-de-tislit', 'cuirasse-de-sel'];
  assert.ok(rpgJouerArme(d, 'joueur', 'sandales-de-tislit', e.id).ok);
  assert.equal(rpgPeutBouger(d, 'joueur', e), false, 'les déplacements sont retirés');
  assert.ok(rpgJouerArme(d, 'joueur', 'cuirasse-de-sel', e.id).ok);
  assert.equal(rpgPeutBouger(d, 'joueur', e), false, 'sans Rapidité, le pas attend');
  passer(d); passer(d); assert.equal(rpgPeutBouger(d, 'joueur', e), false, 'les déplacements sont retirés');
});

test('Sandales MOBA : elles ne donnent pas Rapidité', () => {
  const d = commencer(true); const e = poser(d, 'joueur', 'chien-du-guet');
  d.joueur.main = ['sandales-de-tislit']; assert.ok(rpgMobaJouerArme(d, 'joueur', 'sandales-de-tislit', e.id).ok);
  assert.equal(e.rapidite, false); assert.equal(e.malInvocation, true);
});

test('Invocation spéciale sans Rapidité : elle frappe son tour, sans déplacement', () => {
  const d = commencer(); const ennemi = poser(d, 'joueur', 'chien-du-guet');
  d.sorcier.main = ['pilote-de-la-carreira']; assert.ok(rpgOuvrirFinDeTour(d));
  assert.equal(rpgJouerCreature(d, 'sorcier', 'pilote-de-la-carreira').raison, 'pas-votre-tour');
  passer(d);
  const r = rpgJouerCreature(d, 'sorcier', 'pilote-de-la-carreira'); assert.ok(r.ok, JSON.stringify(r));
  const e = r.entite;
  assert.equal(rpgPeutAttaquer(e), true, 'elle frappe le tour de son invocation');
  assert.equal(e.malInvocation, true);
  assert.deepEqual(rpgChoisirBloqueurs(d, 'joueur', [ennemi.id]), { [ennemi.id]: [e.id] });
  passer(d); passer(d); assert.equal(e.malInvocation, false); assert.equal(rpgPeutAttaquer(e), true);
});

test('les fiches conservent Rapidité et Embuscade, ainsi que Rapidité des jetons', () => {
  const c = rpgMobaCartePourApercu(cardById('chacal-du-seuil'));
  assert.equal(c.rapidite, true); assert.match(c.text, /Invocation spéciale/); assert.match(c.text, /Rapidité/);
  const labels = effetsDetailles(c).pastilles.map(p => p.cle);
  assert.ok(labels.includes('rapidite') && labels.includes('reactionTourAdverse'));
  assert.match(rpgMobaNotesCarte(cardById('chacal-du-seuil')).join(' '), /Rapidité/);
  for (const id of ['chien-de-sable', 'guepard']) {
    const token = rpgMobaCartePourApercu(cardById(id)); assert.equal(token.rapidite, true); assert.match(token.text, /Rapidité/);
  }
});

for (const moba of [false, true]) for (const side of ['joueur', 'sorcier']) {
  test(`${moba ? 'MOBA' : 'classique'} ${side} : retour programmé, elle frappe en arrivant`, () => {
    const d = commencer(moba); if (side === 'joueur') passer(d);
    d[side].cimetiere = ['chien-du-guet'];
    d[side].retoursProgrammes.push({ carteId: 'chien-du-guet', toursRestants: 1, ...(moba ? { mobaLane: 'left' } : {}) });
    passer(d); assert.equal(d.tour, side);
    const e = d[side].creatures.find(x => x.carteId === 'chien-du-guet'); assert.ok(e);
    assert.equal(e.malInvocation, true); assert.equal(rpgPeutAttaquer(e), true);
    passer(d); passer(d); assert.equal(e.malInvocation, false); assert.equal(rpgPeutAttaquer(e), true);
  });
  test(`${moba ? 'MOBA' : 'classique'} ${side} : retour d’exil en fin de tour est une arrivée`, () => {
    const d = commencer(moba); if (side === 'sorcier') passer(d);
    (d[side].exil ??= []).push('chien-du-guet');
    d.retoursExilFinTour = [{ cote: side, carteId: 'chien-du-guet', ...(moba ? { mobaLane: 'left', mobaSlot: 0 } : {}) }];
    passer(d); const e = d[side].creatures.find(x => x.carteId === 'chien-du-guet');
    assert.ok(e); assert.equal(e.malInvocation, true); assert.equal(rpgPeutAttaquer(e), true);
    passer(d); assert.equal(rpgPeutAttaquer(e), true);
  });
}

for (const moba of [false, true]) for (const [id, token] of [['tarek', 'chien-de-sable'], ['kusayla-roi-des-imazighen', 'guepard']]) {
  test(`${moba ? 'MOBA' : 'classique'} : ${id} crée un jeton avec Rapidité`, () => {
    const d = commencer(moba); const sacrifice = poser(d, 'joueur', 'chien-du-guet');
    passer(d); passer(d); d.joueur.main = [id];
    const r = moba ? rpgMobaJouerCreature(d, 'joueur', id, 'left', 0, { sacrificeIds: [sacrifice.id] })
      : rpgJouerCreature(d, 'joueur', id, null, { sacrificeIds: [sacrifice.id] });
    assert.ok(r.ok, JSON.stringify(r));
    const e = d.joueur.creatures.find(x => x.carteId === token); assert.ok(e);
    assert.equal(e.rapidite, true); assert.equal(rpgSouffreMalInvocation(e), false, 'le jeton est dégagé');
    assert.equal(rpgPeutAttaquer(e), true);
    assert.equal(rpgSouffreMalInvocation(r.entite), true, 'le créateur, lui, ne bouge pas ce tour');
    assert.equal(rpgPeutAttaquer(r.entite), true, 'mais il frappe déjà');
  });
}

test('Retirer Rapidité en réponse ne rend pas illégale une attaque PvP déjà déclarée', () => {
  const d = commencer(false, true); const e = poser(d, 'joueur', 'chien-du-guet');
  d.joueur.main = ['sandales-de-tislit']; assert.ok(rpgJouerArme(d, 'joueur', 'sandales-de-tislit', e.id).ok);
  assert.ok(rpgPvpAppliquer(d, 'joueur', { type: 'attaquer', declarer: true, attaquants: [e.id] }).ok);
  d.sorcier.main = ['brise-lame']; assert.ok(rpgPvpAppliquer(d, 'sorcier', { type: 'jouer-carte', carteId: 'brise-lame', cibleId: e.id }).ok);
  assert.equal(e.rapidite, false); assert.equal(e.malInvocation, true);
  const r = rpgPvpAppliquer(d, 'sorcier', { type: 'bloquer', blocages: {} });
  assert.ok(r.ok, JSON.stringify(r));
});

for (const side of ['joueur', 'sorcier']) test(`MOBA : Invocation spéciale de ${side} avec Rapidité à son tour`, () => {
  const d = commencer(true); const actif = side === 'joueur' ? 'sorcier' : 'joueur';
  if (actif === 'sorcier') passer(d);
  const adversaire = poser(d, actif, 'chien-du-guet'); adversaire.pv--;
  d[side].main = ['fennec-des-decombres'];
  assert.ok(rpgMobaTerminerTour(d, actif).ok);
  assert.equal(rpgMobaPeutEmbuscade(d, side, 'fennec-des-decombres'), false);
  assert.equal(rpgMobaJouerCreature(d, side, 'fennec-des-decombres', 'left', 0).raison, 'pas-votre-tour');
  assert.ok(rpgMobaPasserFinDeTour(d, side).ok); assert.equal(d.tour, side);
  const r = rpgMobaJouerCreature(d, side, 'fennec-des-decombres', 'left', 0); assert.ok(r.ok, JSON.stringify(r));
  assert.equal(r.entite.rapidite, true); assert.equal(rpgSouffreMalInvocation(r.entite), false);
  assert.equal(rpgPeutAttaquer(r.entite), true);
});

test('MOBA : une créature fraîche défend contre une attaque individuelle', () => {
  const d = commencer(true); const defenseur = poser(d, 'joueur', 'chien-du-guet');
  passer(d); const a = poser(d, 'sorcier', 'fennec-des-decombres');
  assert.equal(rpgPeutAttaquer(defenseur), true);
  assert.ok(rpgMobaDeclarerAttaqueIndividuelle(d, 'sorcier', a.id, defenseur.id, 'left').ok);
  const r = rpgMobaResoudreAttaqueIndividuelle(d, 'sorcier'); assert.ok(r.ok, JSON.stringify(r));
  assert.ok(r.resume.paires.length > 0);
});

test('MOBA : la prisonnière libérée de la cale revient avec le mal d’invocation', () => {
  const d = commencer(true); const victime = poser(d, 'joueur', 'chien-du-guet');
  passer(d); d.sorcier.prochaineArriveeAbordage = true;
  const capteur = poser(d, 'sorcier', 'gardien-de-la-porte-ardente');
  assert.equal(capteur.enCale?.entite.id, victime.id);
  passer(d); d.joueur.main = ['effacement-des-faibles'];
  const r = rpgMobaLancerMagie(d, 'joueur', 'effacement-des-faibles', capteur.id);
  assert.ok(r.ok, JSON.stringify(r)); assert.ok(d.joueur.creatures.includes(victime));
  assert.equal(victime.malInvocation, true);
  assert.equal(rpgPeutAttaquer(victime), true, 'elle frappe dès sa libération');
  passer(d); passer(d); assert.equal(victime.malInvocation, false); assert.equal(rpgPeutAttaquer(victime), true);
});

for (const side of ['joueur', 'sorcier']) test(`PvP ${side} : attaque acceptée dès l’arrivée`, () => {
  const d = commencer(false, true); if (side === 'sorcier') passer(d);
  d[side].main = ['chien-du-guet'];
  assert.ok(rpgPvpAppliquer(d, side, { type: 'jouer-carte', carteId: 'chien-du-guet' }).ok);
  const e = d[side].creatures[0];
  assert.ok(rpgPvpAppliquer(d, side, { type: 'attaquer', declarer: true, attaquants: [e.id] }).ok);
  assert.equal(e.attaquee, true);
});

test('IA MOBA sélectionne une créature qui vient d’arriver', () => {
  const d = commencer(true); passer(d); const e = poser(d, 'sorcier', 'chien-du-guet');
  assert.equal(rpgMobaChoisirAttaqueIndividuelleIA(d, 'sorcier')?.attaquantId, e.id);
});
