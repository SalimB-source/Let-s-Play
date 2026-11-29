import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite } from '../src/games/rpgDuel.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite, rpgMobaPasserEffetCreature } from '../src/games/rpgMobaLocal.js';
import { RPG_FLASH_CARTE_DUREE, rpgFlashCarteAffichable, nouveauxFlashsCartes } from '../src/games/rpgFlashCartes.js';

const deck = Array(30).fill('chien-du-guet');
function scene(mode, cote = 'joueur') {
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: deck, sorcierDeck: deck, pvp: mode === 'pvp', lignes: mode !== 'moba', modeMana: 'essai', rng: () => .99 });
  Object.assign(d, { numeroTour: 12, premierTour: false, manaEssaiDemarre: true, phase: 'principale', mulliganFait: { joueur: true, sorcier: true } });
  for (const camp of ['joueur', 'sorcier']) Object.assign(d[camp], { manaChoixEnAttente: false, main: [], mana: { eau: 50, sable: 50, braise: 50, neige: 50, tenebres: 50 } });
  const poser = (camp, id, slot) => {
    d.tour = camp; d[camp].main = [id]; d[camp].invocationNormaleJouee = false;
    if (d.moba) d.moba.creaturesJouees[camp] = false;
    const r = mode === 'moba' ? rpgMobaJouerCreature(d, camp, id, 'left', slot) : rpgJouerCreature(d, camp, id, null, { emplacement: slot });
    assert.ok(r.ok, JSON.stringify(r)); r.entite.malInvocation = false; return r.entite;
  };
  const autre = cote === 'joueur' ? 'sorcier' : 'joueur';
  const jarl = poser(cote, 'jarl-au-marteau-de-guerre', 0);
  const champion = poser(cote, 'chien-du-guet', 1);
  const cible = poser(autre, 'ashigaru-des-braises', 0);
  Object.assign(champion, { atk: 10, pv: 1, pvMax: 1 });
  Object.assign(cible, { atk: 10, pv: 1, pvMax: 1 });
  d.tour = cote; d[cote].main = []; d[autre].main = [];
  return { d, jarl, champion, cible, autre };
}
function activer(mode, d, cote, jarl, champion, cible) {
  if (mode === 'moba') return rpgMobaActiverCapacite(d, cote, jarl.id, { championId: champion.id, cibleId: cible.id });
  if (mode === 'pvp') return rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: jarl.id, championId: champion.id, cibleId: cible.id });
  return rpgActiverCapacite(d, cote, jarl.id, cible.id, { championId: champion.id });
}
for (const mode of ['classique', 'pvp', 'moba']) for (const cote of ['joueur', 'sorcier']) {
  test(`${mode} ${cote} : les deux vrais combattants restent visibles après leur mort`, () => {
    const { d, jarl, champion, cible } = scene(mode, cote);
    const seq = d.flashCarteSeq || 0;
    const resultat = activer(mode, d, cote, jarl, champion, cible);
    assert.ok(resultat.ok, JSON.stringify(resultat));
    const evenements = nouveauxFlashsCartes(d, seq).filter(rpgFlashCarteAffichable);
    assert.deepEqual(evenements.map(e => e.type), ['activation', 'defi-jarl']);
    const evenement = evenements[1];
    assert.deepEqual(evenement.combattants.map(c => c.carteId), [champion.carteId, cible.carteId]);
    assert.deepEqual(evenement.combattants.map(c => c.nom), [champion.name, cible.name]);
    assert.ok(!d[cote].creatures.some(e => e.id === champion.id));
    assert.ok(!d[cote === 'joueur' ? 'sorcier' : 'joueur'].creatures.some(e => e.id === cible.id));
    assert.equal(JSON.parse(JSON.stringify(evenement)).combattants.length, 2);
    if (mode === 'pvp') assert.deepEqual(rpgPvpVue(d, cote === 'joueur' ? 'sorcier' : 'joueur').flashCartes.find(e => e.id === evenement.id).combattants, evenement.combattants);
  });
}
for (const mode of ['pvp', 'moba']) {
  test(`${mode} : le ring attend la résolution, pas l'annonce ni une cible disparue`, () => {
    const { d, jarl, champion, cible, autre } = scene(mode);
    Object.assign(cible, { carteId: 'vipere-de-verre', name: 'Vipère de verre', malInvocation: false, ready: true });
    const annonce = activer(mode, d, 'joueur', jarl, champion, cible);
    assert.ok(annonce.ok, JSON.stringify(annonce));
    assert.ok(d.effetCreatureEnAttente, 'fenêtre de réponse ouverte');
    assert.equal(d.flashCartes.filter(e => e.type === 'defi-jarl').length, 0);
    const copie = JSON.parse(JSON.stringify(d));
    const suite = mode === 'pvp' ? rpgPvpAppliquer(d, autre, { type: 'passer-effet' }) : rpgMobaPasserEffetCreature(d, autre);
    assert.ok(suite.ok, JSON.stringify(suite));
    assert.equal(d.flashCartes.filter(e => e.type === 'defi-jarl').length, 1);
    copie.joueur.creatures = copie.joueur.creatures.filter(e => e.id !== champion.id);
    if (mode === 'moba') copie.moba.lanes.find(l => l.id === 'left').slots.joueur[1] = null;
    const dissipe = mode === 'pvp' ? rpgPvpAppliquer(copie, autre, { type: 'passer-effet' }) : rpgMobaPasserEffetCreature(copie, autre);
    assert.ok(dissipe.ok, JSON.stringify(dissipe));
    assert.equal(copie.flashCartes.filter(e => e.type === 'defi-jarl').length, 0);
  });
}

test('le rendu du ring affiche les deux illustrations et respecte le mouvement réduit', async () => {
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { RpgFlashCarte } = await vite.ssrLoadModule('/src/games/RpgFlashCarte.jsx');
    const html = renderToStaticMarkup(React.createElement(RpgFlashCarte, { evenement: { id: 1, type: 'defi-jarl', combattants: [
      { carteId: 'jarl-au-marteau-de-guerre', nom: 'Le Jarl', furie: true },
      { carteId: 'chien-du-guet', nom: 'Son adversaire' },
    ] } }));
    assert.match(html, /Défi du Jarl : Le Jarl affronte Son adversaire/);
    assert.match(html, /neige-jarl-charge-furie/); assert.match(html, /chien-du-guet/);
    assert.match(html, /rpg-defi-jarl__sol/); assert.match(html, /rpg-defi-jarl__corde/);
    const css = readFileSync(new URL('../src/games/rpg-defi-jarl.css', import.meta.url), 'utf8');
    assert.match(css, /prefers-reduced-motion: reduce/); assert.match(css, /\.is-reduced/);
    assert.equal(RPG_FLASH_CARTE_DUREE, 1000);
  } finally { await vite.close(); }
});

test('un défi contré ne montre pas de combat fictif', async () => {
  const { rpgActiverEffetReponse } = await import('../src/games/rpgDuel.js');
  const { d, jarl, champion, cible, autre } = scene('pvp');
  Object.assign(cible, { carteId: 'vipere-de-verre', name: 'Vipère de verre', malInvocation: false, ready: true });
  assert.ok(activer('pvp', d, 'joueur', jarl, champion, cible).ok);
  assert.ok(d.effetCreatureEnAttente);
  assert.ok(rpgActiverEffetReponse(d, autre, cible.id).ok);
  assert.equal(d.flashCartes.filter(e => e.type === 'defi-jarl').length, 0);
  assert.ok(d.joueur.creatures.some(e => e.id === champion.id));
  assert.ok(d.sorcier.creatures.some(e => e.id === cible.id));
});
