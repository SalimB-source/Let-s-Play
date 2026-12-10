import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { OFFRE_LANCEMENT, offreLancementActive, reclamerOffreLancement } from '../src/games/rpgOffreLancement.js';
import { fusionnerPortefeuilles, normaliserPortefeuille, portefeuilleVide } from '../src/games/rpgCredits.js';

for (const existant of [false, true]) test(`3 boosters gratuits pour un joueur ${existant ? 'existant' : 'nouveau'}, sans crédit requis`, () => {
  const avant = { ...portefeuilleVide(), credits: existant ? 57 : 0, ouvertures: existant ? 9 : 0 };
  const r = reclamerOffreLancement({ portefeuille: avant, rng: () => .5 });
  assert.ok(r.ok, r.raison);
  assert.deepEqual(OFFRE_LANCEMENT, { boosters: 3, rayonId: 'souk', prix: 0 });
  assert.equal(r.paquets.length, 3);
  assert.ok(r.paquets.every(p => p.details.length === 5 && p.details.some(d => ['rare', 'mythique'].includes(d.carte.rarity))));
  assert.equal(r.portefeuille.ouvertures, avant.ouvertures + 3);
  assert.equal(r.portefeuille.credits, avant.credits + r.paquets.reduce((s,p) => s + p.remboursement, 0));
  assert.equal(r.portefeuille.lancementReclame, true);
  assert.equal(offreLancementActive(r.portefeuille), false);
  assert.equal(avant.lancementReclame, false, 'aucune mutation du portefeuille fourni');
  assert.ok(r.portefeuille.journal.slice(0,3).every(p => p.offert));
});

test('ancienne sauvegarde : cadeau disponible, reçu conservé après rechargement et fusion des appareils', () => {
  const ancienne = { version: 1, credits: 1500, ouvertures: 20 };
  assert.equal(offreLancementActive(normaliserPortefeuille(ancienne)), true);
  const recu = reclamerOffreLancement({ portefeuille: ancienne, rng: () => .5 }).portefeuille;
  for (const bourse of [normaliserPortefeuille(JSON.parse(JSON.stringify(recu))), fusionnerPortefeuilles(ancienne, recu).portefeuille, fusionnerPortefeuilles(recu, ancienne).portefeuille]) {
    assert.equal(bourse.lancementReclame, true);
    const refus = reclamerOffreLancement({ portefeuille: bourse, rng: () => { throw new Error('pas de nouveau tirage'); } });
    assert.equal(refus.ok, false); assert.equal(refus.raison, 'deja-reclame');
    assert.equal(refus.paquets.length, 0);
    assert.equal(refus.portefeuille.ouvertures, recu.ouvertures);
  }
});

test('le reçu est strict et la disponibilité ne dépend plus de la date', () => {
  assert.equal(normaliserPortefeuille({ lancementReclame: 'false' }).lancementReclame, false);
  assert.equal(offreLancementActive(), true);
  const module = readFileSync(new URL('../src/games/rpgOffreLancement.js', import.meta.url), 'utf8');
  assert.doesNotMatch(module, /Date\.parse|Date\.now|FIN_OFFRE/);
});

test('le slide conduit au Souk et la bannière permet de récupérer le cadeau, sans ancienne offre payante', () => {
  const lire = p => readFileSync(new URL(p, import.meta.url), 'utf8');
  const page = lire('../src/games/RpgDuelPage.jsx'), souk = lire('../src/games/RpgSouk.jsx'), composant = lire('../src/games/RpgOffreLancement.jsx');
  assert.match(page, /offreActive && <div className=\{`rpg-mode-menu__diapo rpg-mode-menu__diapo--offre/);
  assert.match(page, /const offreActive = offreLancementActive\(portefeuille\)/);
  assert.match(page, /onReclamerLancement=\{reclamerLancement\}/);
  assert.match(souk, /onReclamer=\{onReclamerLancement\}/);
  assert.match(composant, /Recevoir mes 3 boosters/);
  assert.match(composant, /onClick=\{onOuvrirSouk\} tabIndex=\{actif \? 0 : -1\}/);
  assert.doesNotMatch(page + composant, /Paiement bientôt|5 euros au lieu|−50 %|OFFRE_LANCEMENT\.prixInitial|30 décembre 2026/);
  assert.match(page, /aria-hidden=\{diapoAffichee !== RPG_OFFRE_DIAPO\}/);
  const affiche = readFileSync(new URL('../public/sablier-promo/offre-lancement-salem.webp', import.meta.url));
  assert.equal(affiche.toString('ascii', 0, 4), 'RIFF');
  assert.equal(affiche.toString('ascii', 8, 12), 'WEBP');
});
