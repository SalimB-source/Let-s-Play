import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';
import { RPG_ELEMENTS, cardById } from '../src/games/rpgCards.js';
import { cardArt } from '../src/games/rpgCardArt.js';
import { visuelFlashCarte } from '../src/games/rpgFlashCarteVisuel.js';
import { existsSync } from 'node:fs';
import { rpgNouveauDuel, rpgJouerCreature, rpgFinDeTour, rpgMulligan, rpgDemarrerManaEssai } from '../src/games/rpgDuel.js';
import { rpgPvpVue } from '../src/games/rpgPvp.js';
import { rpgMobaNouveauDuel, rpgMobaJouerCreature } from '../src/games/rpgMobaLocal.js';
import { nouveauxFlashsCartes, rpgFlashCarteAffichable, rpgFlashSonarSite } from '../src/games/rpgFlashCartes.js';

const deck = Array(30).fill('chien-du-guet');
function partie(pvp = false) {
  const duel = rpgNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, pvp, rng: () => .99 });
  duel.numeroTour = 20; duel.joueur.or = duel.sorcier.or = 100;
  for (const cote of ['joueur', 'sorcier']) for (const el of RPG_ELEMENTS) duel[cote].mana[el] = 30;
  return duel;
}
function poser(duel, cote, id) {
  duel[cote].main.push(id); duel[cote].invocationNormaleJouee = false;
  const resultat = rpgJouerCreature(duel, cote, id);
  assert.ok(resultat.ok, JSON.stringify(resultat)); return resultat.entite;
}
function avancer(duel) { rpgFinDeTour(duel); rpgFinDeTour(duel); }

test('tous les sites légendaires émettent la pose, chaque étape et la fin, des deux camps', () => {
  for (const cote of ['joueur', 'sorcier']) for (const carte of [...RPG_SITES_LEGENDAIRES, { id: 'le-tresor-de-lima', site: { compteurs: 2 } }, { id: 'source-de-bimini', site: { compteurs: 3 } }]) {
    const d = partie(); d.tour = cote; const site = poser(d, cote, carte.id);
    assert.deepEqual(d.flashCartes.map(e => e.restants), [carte.site.compteurs], carte.id);
    for (let n = carte.site.compteurs - 1; n >= 0; n--) {
      avancer(d);
      assert.equal(d.flashCartes.at(-1).restants, n, `${cote} ${carte.id}`);
      assert.equal(d.flashCartes.at(-1).entiteId, site.id);
    }
    assert.deepEqual(d.flashCartes.map(e => e.id), Array.from({ length: carte.site.compteurs + 1 }, (_, i) => i + 1));
    assert.equal(d.flashCartes.at(-1).cote, cote);
    assert.deepEqual(d.flashCartes.map(rpgFlashCarteAffichable), d.flashCartes.map((_, i) => i > 0), 'la pose ne remontre pas la carte en grand');
  }
});

test('plusieurs sites la même action sont conservés et la vue PvP inverse leur camp', () => {
  const d = partie(true); const a = poser(d, 'joueur', 'forge-des-rois-cendres');
  const b = poser(d, 'joueur', 'puits-de-la-lune-noire');
  const seq = d.flashCarteSeq; avancer(d);
  const nouvelles = nouveauxFlashsCartes(d, seq);
  assert.deepEqual(nouvelles.filter(rpgFlashCarteAffichable).map(e => e.entiteId), [a.id, b.id]);
  assert.deepEqual(nouvelles.map(e => e.restants), [1, 1]);
  assert.deepEqual(nouveauxFlashsCartes(d, d.flashCarteSeq), []);
  const vue = rpgPvpVue(d, 'sorcier');
  assert.ok(vue.flashCartes.every(e => e.cote === 'sorcier'));
  assert.deepEqual(nouveauxFlashsCartes(vue, seq).map(e => e.entiteId), [a.id, b.id]);
});

test('Conquête émet les mêmes étapes jusqu’à la résolution', () => {
  const d = rpgMobaNouveauDuel({ joueurDeck: deck, sorcierDeck: deck, rng: () => .99 });
  assert.ok(rpgMulligan(d, 'joueur', []).ok); assert.ok(rpgMulligan(d, 'sorcier', []).ok);
  assert.ok(rpgDemarrerManaEssai(d).ok); d.numeroTour = 20; d.joueur.or = 100;
  d.joueur.main.push('forge-des-rois-cendres');
  const resultat = rpgMobaJouerCreature(d, 'joueur', 'forge-des-rois-cendres', 'left', 0);
  assert.ok(resultat.ok, JSON.stringify(resultat));
  avancer(d); avancer(d);
  assert.deepEqual(d.flashCartes.filter(rpgFlashCarteAffichable).map(e => e.restants), [1, 0]);
  assert.equal(d.flashCartes.at(-1).entiteId, resultat.entite.id);
});

test('le flash est partagé entre les modes et respecte les animations réduites', () => {
  const composant = readFileSync(new URL('../src/games/RpgFlashCarte.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-flash-carte.css', import.meta.url), 'utf8');
  for (const fichier of ['RpgDuelPage.jsx', 'RpgMobaBoard.jsx']) {
    const jsx = readFileSync(new URL(`../src/games/${fichier}`, import.meta.url), 'utf8');
    assert.match(jsx, /useFlashCartes\(/); assert.match(jsx, /<RpgFlashCarte evenement=\{flashCarte\}/);
  }
  assert.match(readFileSync(new URL('../src/games/rpgFlashCartes.js', import.meta.url), 'utf8'), /RPG_FLASH_CARTE_DUREE = 1000/);
  assert.match(composant, /courante\.slice\(1\)/);
  assert.match(composant, /filter\(rpgFlashCarteAffichable\)/);
  assert.match(css, /pointer-events: none/); assert.match(css, /prefers-reduced-motion: reduce/);
});


test('chaque phase de chaque site légendaire affiche sa propre illustration existante', () => {
  for (const id of [...RPG_SITES_LEGENDAIRES.map(c => c.id), 'source-de-bimini', 'le-tresor-de-lima']) {
    const carte = cardById(id);
    for (let restants = carte.site.compteurs; restants >= 0; restants--) {
      const evenement = { type: 'site', carteId: id, restants };
      const visuel = visuelFlashCarte(carte, evenement);
      const artId = carte.site.arts[restants] ?? carte.site.arts[1];
      assert.equal(visuel.art, cardArt(artId), `${id} à ${restants} heures`);
      assert.ok(existsSync(new URL(`../public/cards/${artId}.jpg`, import.meta.url)), artId);
      assert.equal(visuel.titre, restants === 0 ? 'Étape finale' : restants === carte.site.compteurs ? 'Site révélé' : 'Nouvelle étape');
      assert.match(visuel.description, new RegExp(`${restants} heure`));
    }
  }
});


test('le sonar ne se déclenche que pour la dernière Heure et respecte le mouvement réduit', () => {
  assert.equal(rpgFlashSonarSite({ type: 'site', restants: 0 }), true);
  assert.equal(rpgFlashSonarSite({ type: 'site', restants: 1 }), false);
  assert.equal(rpgFlashSonarSite({ type: 'activation', restants: 0 }), false);
  const jsx = readFileSync(new URL('../src/games/RpgFlashCarte.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-flash-carte.css', import.meta.url), 'utf8');
  assert.match(jsx, /rpgFlashSonarSite\(evenement\).*rpg-flash-site__sonar/);
  assert.match(css, /is-reduced \.rpg-flash-site__sonar/);
  assert.match(css, /prefers-reduced-motion: reduce[^]*\.rpg-flash-site__sonar/);
});
