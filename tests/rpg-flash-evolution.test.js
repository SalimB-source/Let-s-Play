import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { cardArt, cardArtEntite } from '../src/games/rpgCardArt.js';
import { rpgAvancerEvolution, rpgCarteEvolution } from '../src/games/rpgEvolution.js';
import { carteFlash, visuelFlashCarte } from '../src/games/rpgFlashCarteVisuel.js';
import { rpgNouveauDuel, rpgJouerCreature, rpgActiverCapacite, rpgJouerArme, rpgActiverArme } from '../src/games/rpgDuel.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature, rpgMobaActiverCapacite } from '../src/games/rpgMobaLocal.js';
import { rpgPvpAppliquer, rpgPvpVue } from '../src/games/rpgPvp.js';

function partie(mode, cote) {
  const d = (mode === 'moba' ? rpgMobaNouveauDuel : rpgNouveauDuel)({ joueurDeck: [], sorcierDeck: [], modeMana: 'essai', pvp: true,
    lignes: mode !== 'moba', joueurCouleurs: ['sable', 'neige'], sorcierCouleurs: ['sable', 'neige'], rng: () => .99 });
  Object.assign(d, { tour: cote, phase: 'principale', numeroTour: 10, premierTour: false, manaEssaiDemarre: true,
    mulliganFait: { joueur: true, sorcier: true } });
  for (const side of ['joueur', 'sorcier']) Object.assign(d[side], { or: 100, main: [], deck: Array(20).fill('chien-du-guet'), manaChoixEnAttente: false });
  return d;
}
function poser(d, cote, id, niveau = 3) {
  d[cote].main.push(id); d[cote].invocationNormaleJouee = false;
  if (d.moba) d.moba.creaturesJouees[cote] = false;
  const res = d.moba ? rpgMobaJouerCreature(d, cote, id, 'left', 0) : rpgJouerCreature(d, cote, id, null, { emplacement: 0 });
  assert.ok(res.ok, JSON.stringify(res));
  while ((res.entite.niveauEvolution ?? 1) < niveau) assert.ok(rpgAvancerEvolution(cardById(id), res.entite));
  Object.assign(res.entite, { ready: true, malInvocation: false, tourPose: 0 });
  return res.entite;
}
function activer(d, mode, cote, source) {
  return mode === 'moba' ? rpgMobaActiverCapacite(d, cote, source.id, { cibleId: null })
    : mode === 'pvp' ? rpgPvpAppliquer(d, cote, { type: 'activer', capacite: true, entiteId: source.id })
      : rpgActiverCapacite(d, cote, source.id, null);
}

for (const mode of ['classique', 'moba', 'pvp']) for (const cote of ['joueur', 'sorcier']) for (const niveau of [1, 2, 3]) {
  test(`${mode}, ${cote} : Le Sondeur affiche la forme niveau ${niveau}`, () => {
    const d = partie(mode, cote); const source = poser(d, cote, 'salem', niveau);
    const res = activer(d, mode, cote, source); assert.ok(res.ok, JSON.stringify(res));
    const evenement = d.flashCartes.at(-1);
    assert.equal(evenement.type, 'activation'); assert.equal(evenement.niveauEvolution, niveau);
    assert.equal(evenement.entiteId, source.id);
    assert.equal(visuelFlashCarte(cardById('salem'), evenement).art, cardArtEntite(source));
    if (niveau > 1) assert.notEqual(visuelFlashCarte(cardById('salem'), evenement).art, cardArt('salem'));
    if (mode === 'pvp') {
      const vue = rpgPvpVue(d, cote === 'joueur' ? 'sorcier' : 'joueur');
      assert.equal(vue.flashCartes.at(-1).niveauEvolution, niveau);
      assert.equal(visuelFlashCarte(cardById('salem'), vue.flashCartes.at(-1)).art, cardArtEntite(source));
    }
  });
}

test('le niveau est figé même si la source disparaît ou revient au niveau 1 avant le flash', () => {
  const d = partie('classique', 'joueur'); const source = poser(d, 'joueur', 'salem');
  assert.ok(activer(d, 'classique', 'joueur', source).ok);
  const evenement = JSON.parse(JSON.stringify(d.flashCartes.at(-1)));
  const attendu = cardArtEntite(source);
  d.joueur.creatures.splice(0); source.niveauEvolution = 1;
  const nouvelle = poser(d, 'joueur', 'salem', 1);
  assert.notEqual(nouvelle.id, evenement.entiteId);
  assert.equal(visuelFlashCarte(cardById('salem'), evenement).art, attendu);
  assert.notEqual(attendu, cardArtEntite(nouvelle));
});

test('une activation différée enregistre déjà le niveau 3 pour sa cinématique', () => {
  const d = partie('classique', 'joueur'); const source = poser(d, 'joueur', 'salem');
  const res = rpgActiverCapacite(d, 'joueur', source.id, null, { differerResolution: true });
  assert.equal(res.activationDifferee, true);
  assert.equal(d.flashCartes.at(-1).niveauEvolution, 3);
  assert.equal(visuelFlashCarte(cardById('salem'), d.flashCartes.at(-1)).art, cardArtEntite(source));
});

test('Haldor conserve aussi sa face Furie de niveau 3 au moment de l’activation', () => {
  const d = partie('classique', 'joueur'); const source = poser(d, 'joueur', 'haldor-elu-des-tempetes');
  source.furieDeclenchee = true;
  assert.ok(rpgActiverCapacite(d, 'joueur', source.id, null, { differerResolution: true }).ok);
  const e = JSON.parse(JSON.stringify(d.flashCartes.at(-1)));
  source.furieDeclenchee = false;
  assert.equal(e.furieDeclenchee, true);
  assert.match(visuelFlashCarte(cardById(source.carteId), e).art, /niveau-3-furie\.jpg/);
});

test('toutes les capacités des cartes évolutives utilisent l’art de leur niveau, sans mutation', () => {
  for (const carte of RPG_DUEL_CARDS.filter(c => c.evolution)) for (const niveauEvolution of [1, 2, 3]) {
    const source = { carteId: carte.id, niveauEvolution };
    if (!rpgCarteEvolution(carte, source).activation) continue;
    const evenement = { type: 'activation', carteId: carte.id, niveauEvolution };
    const avant = JSON.stringify([carte, evenement]);
    assert.equal(visuelFlashCarte(carte, evenement).art, cardArtEntite(source), `${carte.id} N${niveauEvolution}`);
    assert.equal(JSON.stringify([carte, evenement]), avant);
  }
});

test('anciens événements sans niveau et créatures non évolutives gardent leur illustration', () => {
  for (const id of ['salem', 'feriel', 'scalde-des-runes']) {
    const carte = cardById(id);
    assert.equal(visuelFlashCarte(carte, { type: 'activation', carteId: id }).art, cardArt(carte));
  }
});

test('une arme activée par un porteur niveau 3 garde l’illustration de l’arme', () => {
  const d = partie('classique', 'joueur'); const source = poser(d, 'joueur', 'salem');
  d.joueur.main.push('marteau-du-tonnerre');
  assert.ok(rpgJouerArme(d, 'joueur', 'marteau-du-tonnerre', source.id).ok);
  assert.ok(rpgActiverArme(d, 'joueur', source.id, { cibleId: source.id }).ok);
  const evenement = d.flashCartes.at(-1);
  assert.equal(evenement.carteId, 'marteau-du-tonnerre');
  assert.equal(evenement.niveauEvolution, undefined);
  assert.equal(visuelFlashCarte(cardById(evenement.carteId), evenement).art, cardArt('marteau-du-tonnerre'));
});

test('le composant de flash rend réellement l’image niveau 3 enregistrée', async () => {
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  try {
    const { RpgFlashCarte } = await server.ssrLoadModule('/src/games/RpgFlashCarte.jsx');
    const { cardArtEntite: artRendu } = await server.ssrLoadModule('/src/games/rpgCardArt.js');
    const evenement = { id: 1, type: 'activation', carteId: 'salem', niveauEvolution: 3, furieDeclenchee: false };
    const html = renderToStaticMarkup(createElement(RpgFlashCarte, { evenement }));
    const src = html.match(/<img[^>]*src="([^"]+)"/)[1].replaceAll('&amp;', '&');
    assert.equal(src, artRendu({ carteId: 'salem', niveauEvolution: 3 }));
    assert.match(src, /\/cards\/salem\.jpg\?/);
    assert.match(html, /Effet activé/);
  } finally { await server.close(); }
});

test('la carte agrandie garde le niveau et les statistiques du déclenchement', () => {
  const carte = cardById('salem');
  const n3 = carteFlash(carte, { type: 'activation', carteId: 'salem', niveauEvolution: 3, atk: 7, pv: 2 });
  assert.deepEqual([n3.niveauEvolution, n3.atk, n3.def], [3, 7, 2]);
  const ancien = carteFlash(carte, { type: 'activation', carteId: 'salem' });
  assert.deepEqual([ancien.atk, ancien.def], [carte.atk, carte.def]);
});
