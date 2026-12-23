import test from 'node:test';
import assert from 'node:assert/strict';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { RPG_ARME_CARDS } from '../src/games/rpgCards.js';
import { RPG_TOUR_OUBLIEE_ARMES } from '../src/games/rpgTourOubliee.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgJouerArme, rpgLancerAttaque, rpgAttaquerCreature, rpgAttaquerSorcier, rpgSacrifierCreature, rpgActiverCapacite } from '../src/games/rpgDuel.js';
import { rpgDeclarerAttaqueIndividuelleClassique, rpgResoudreAttaqueIndividuelleClassique } from '../src/games/rpgCombatIndividuelClassique.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaJouerArme, rpgMobaDeclarerAttaqueIndividuelle, rpgMobaResoudreAttaqueIndividuelle } from '../src/games/rpgMobaLocal.js';

function partie(moba = false) {
  const deck = Array(30).fill('chien-du-guet');
  const d = (moba ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: true, rng: () => .99 });
  d.numeroTour = 8; d.premierTour = false; d.mulliganFait = { joueur: true, sorcier: true }; d.manaEssaiDemarre = true;
  for (const side of ['joueur', 'sorcier']) { d[side].or = 100; d[side].main = []; d[side].manaChoixEnAttente = false; }
  return d;
}
function poser(d, side, id, slot = 0) {
  d.tour = side; d[side].main.push(id); d[side].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[side] = false;
  const r = d.moba ? rpgMobaJouerCreature(d, side, id, 'left', slot) : rpgJouerCreature(d, side, id);
  assert.ok(r.ok, JSON.stringify(r)); r.entite.malInvocation = false; r.entite.ready = true; return r.entite;
}
function equiper(d, side, e, id) {
  d.tour = side; d[side].main.push(id);
  const r = d.moba ? rpgMobaJouerArme(d, side, id, e.id) : rpgJouerArme(d, side, id, e.id);
  assert.ok(r.ok, JSON.stringify(r));
}
function combat(d, a, b) {
  d.tour = 'joueur'; a.attaquee = false; a.ready = true; a.malInvocation = false;
  const declare = d.moba ? rpgMobaDeclarerAttaqueIndividuelle(d, 'joueur', a.id, b.id, 'left') : rpgDeclarerAttaqueIndividuelleClassique(d, 'joueur', a.id, b.id);
  assert.ok(declare.ok, JSON.stringify(declare));
  const r = d.moba ? rpgMobaResoudreAttaqueIndividuelle(d, 'joueur') : rpgResoudreAttaqueIndividuelleClassique(d, 'joueur');
  assert.ok(r.ok, JSON.stringify(r));
}
for (const moba of [false, true]) for (const legacy of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : attaques et défenses répétées, ${legacy ? 'ancienne sauvegarde' : 'arme neuve'}`, () => {
  const d = partie(moba), a = poser(d, 'joueur', 'chien-du-guet'), b = poser(d, 'sorcier', 'chien-du-guet');
  equiper(d, 'joueur', a, 'sandales-de-tislit'); equiper(d, 'sorcier', b, 'sandales-de-tislit');
  if (legacy) {
    a.arme.durabilite = 1; b.arme.durabilite = 0;
    a.armes = ['sabre-maudit']; a.durabilitesArmes = [1];
    b.armes = ['sabre-maudit']; b.durabilitesArmes = [0];
  } else { assert.equal(a.arme.durabilite, undefined); assert.equal(b.arme.durabilite, undefined); }
  a.pv = a.pvMax = a.def = 100; b.pv = b.pvMax = b.def = 100;
  const atk = a.atk;
  for (let i = 0; i < 4; i++) combat(d, a, b);
  for (const e of [a, b]) {
    assert.equal(e.arme.carteId, 'sandales-de-tislit');
    if (legacy) assert.deepEqual(e.armes, ['sabre-maudit']);
  }
  assert.equal(a.atk, atk); assert.equal(d.joueur.cimetiere.includes('sandales-de-tislit'), false);
  assert.doesNotMatch(d.log.join('\n'), /durabilité/i);
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : remplacement, destruction explicite et départ du porteur`, () => {
  const d = partie(moba), e = poser(d, 'joueur', 'chien-du-guet');
  equiper(d, 'joueur', e, 'sandales-de-tislit'); equiper(d, 'joueur', e, 'grappin-d-abordage');
  assert.equal(e.arme.carteId, 'grappin-d-abordage'); assert.ok(d.joueur.cimetiere.includes('sandales-de-tislit'));
  const source = poser(d, 'sorcier', 'gardien-de-la-porte-ardente');
  // Le moteur commun résout cet effet ; l’adaptateur Conquête ne propose pas encore cette activation.
  const r = rpgActiverCapacite(d, 'sorcier', source.id, e.id);
  assert.ok(r.ok, JSON.stringify(r)); assert.equal(e.arme, null); assert.ok(d.joueur.cimetiere.includes('grappin-d-abordage'));
  equiper(d, 'joueur', e, 'sandales-de-tislit');
  d.modeMana = 'essai';
  assert.ok(rpgSacrifierCreature(d, 'joueur', e.id).ok); assert.equal(d.joueur.cimetiere.filter(id => id === 'sandales-de-tislit').length, 2);
});

test('Duel : attaque de groupe, échange direct et frappe du sorcier gardent l’arme', () => {
  for (const type of ['groupe', 'creature', 'sorcier']) {
    const d = partie(), a = poser(d, 'joueur', 'chien-du-guet'), b = poser(d, 'sorcier', 'chien-du-guet');
    equiper(d, 'joueur', a, 'sandales-de-tislit'); equiper(d, 'sorcier', b, 'sandales-de-tislit');
    a.arme.durabilite = 1; b.arme.durabilite = 1; a.pv = a.pvMax = a.def = b.pv = b.pvMax = b.def = 100;
    d.tour = 'joueur';
    const r = type === 'groupe' ? rpgLancerAttaque(d, 'joueur', [a.id], { [a.id]: [b.id] }) : type === 'creature' ? rpgAttaquerCreature(d, 'joueur', a.id, b.id) : rpgAttaquerSorcier(d, 'joueur', a.id);
    assert.ok(r.ok, `${type}: ${JSON.stringify(r)}`); assert.equal(a.arme?.carteId, 'sandales-de-tislit'); assert.equal(b.arme?.carteId, 'sandales-de-tislit');
  }
});

test('les fiches des armes ne mentionnent plus l’endurance', () => {
  for (const c of [...RPG_ARME_CARDS, ...RPG_TOUR_OUBLIEE_ARMES]) {
    assert.equal(c.durabilite, undefined, c.id); assert.doesNotMatch(c.text ?? '', /endurance|durabilité/i, c.id);
  }
});

test('vignettes Duel et Conquête : anciennes durabilités masquées, sable et armure conservés', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom' });
  try {
    const { TableCard } = await vite.ssrLoadModule('/src/games/RpgDuelPage.jsx');
    const entite = { id: 'a', carteId: 'chien-du-guet', name: 'Chien du guet', atk: 2, def: 5, pv: 5, pvMax: 5, ready: true, arme: { carteId: 'jitte-d-amayas', durabilite: 1, compteurs: 3, armure: { max: 2, restant: 1 } }, armes: ['sabre-maudit'], durabilitesArmes: [1] };
    for (const moba of [null, { ariaLabel: 'Créature Conquête' }]) {
      const html = renderToStaticMarkup(React.createElement(TableCard, { entite, cote: 'joueur', moba }));
      assert.doesNotMatch(html, /durabilit[eé]|endurance/i); assert.match(html, /compteurs? de sable/i); assert.match(html, /data-compteur="sable"/);
      assert.match(html, /armure/i);
    }
  } finally { await vite.close(); }
});

for (const moba of [false, true]) test(`${moba ? 'Conquête' : 'Duel'} : Brise-lame retire aussi les bonus des armes-sorts sauvegardées`, () => {
  const d = partie(moba), porteur = poser(d, 'joueur', 'chien-du-guet');
  // Présence chargée avec l’ancienne représentation du Sabre maudit.
  porteur.armes = ['sabre-maudit']; porteur.durabilitesArmes = [0];
  porteur.atk += 2; porteur.pvMax -= 1; porteur.pv -= 1; porteur.def -= 1;
  porteur.volDeVie = true; porteur.coupCritique = { chance: .25, fois: 2 };
  const source = poser(d, 'sorcier', 'gardien-de-la-porte-ardente');
  const r = rpgActiverCapacite(d, 'sorcier', source.id, porteur.id);
  assert.ok(r.ok, JSON.stringify(r)); assert.deepEqual(porteur.armes, []);
  assert.equal(porteur.atk, 2); assert.equal(porteur.volDeVie, false); assert.equal(porteur.coupCritique, null);
  assert.ok(d.joueur.cimetiere.includes('sabre-maudit'));
});
