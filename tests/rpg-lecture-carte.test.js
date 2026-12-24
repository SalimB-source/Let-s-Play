import test from 'node:test';
import assert from 'node:assert/strict';
import { lectureCarte } from '../src/games/rpgLectureCarte.js';
import { cardById, RPG_DUEL_CARDS } from '../src/games/rpgCards.js';
import { RPG_STRUCTURES } from '../src/games/rpgStructures.js';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { texteApercuSansDoublons } from '../src/games/rpgCardResume.js';

for (const c of RPG_STRUCTURES) test(`${c.id} : revenu et bonus continu en deux phrases`, () => {
  const r = lectureCarte(c);
  assert.match(r.texte, /^Au début de votre tour : gagnez 1 or\. Vos créatures \S+ : \+.+\.$/);
  assert.ok(r.texte.length < 90);
  assert.match(r.details, /Une seule par deck.*ni attaquée, ni ciblée, ni détruite/);
});

for (const c of [...RPG_SITES_LEGENDAIRES, cardById('source-de-bimini'), cardById('le-tresor-de-lima')]) test(`${c.id} : récompense complète et délai lisibles, fouille dans l’aide`, () => {
  const r = lectureCarte(c);
  assert.ok(r.texte.length < c.text.length * .7);
  assert.match(r.texte, new RegExp(`Heures ${c.site.compteurs}\\.`));
  assert.ok(r.texte.includes(`${c.site.pv} PV`));
  const effets = c.text.split(/ Site — | Protégé[e]? jusqu’à son éveil/u)[0];
  assert.ok(r.texte.includes(effets), 'aucune récompense, aura ou restriction supprimée');
  assert.ok(!r.details.includes(effets), 'l’aide ne répète pas la récompense');
  assert.doesNotMatch(r.texte, /sur une case libre|En Conquête|peut être sacrifié/);
});

test('les sorts gardent le choix, la pioche, le Lien et le remboursement', () => {
  const c = cardById('courant-de-retour'), r = lectureCarte(c);
  assert.match(r.texte, /une créature adverse ciblée.*piochez une carte.*Léviathan.*2 cartes.*moitié du coût en or \(arrondi inférieur\)/);
  assert.equal(r.details, '');
});

test('les armes gardent les dégâts directs ET adjacents ; seule la précision Conquête passe dans l’aide', () => {
  const r = lectureCarte(cardById('marteau-du-tonnerre'));
  assert.match(r.texte, /3 dégâts.*1 dégât.*alliée ou adverse/);
  assert.doesNotMatch(r.texte, /En Conquête/);
  assert.match(r.details, /En Conquête/);
});

test('ne tronque aucune règle inconnue et ne modifie aucune carte du catalogue', () => {
  const texte = 'Effet inconnu : ' + 'un résultat important. '.repeat(25);
  assert.deepEqual(lectureCarte({ text: texte.trim() }), { texte: texte.trim(), details: '' });
  for (const c of RPG_DUEL_CARDS) {
    const avant = JSON.stringify(c);
    const r = lectureCarte(c, texteApercuSansDoublons(effetsDetailles(c)));
    assert.equal(JSON.stringify(c), avant, c.id);
    assert.ok(!r.texte.endsWith('…'), c.id);
  }
});
