import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { RPG_SITES_LEGENDAIRES } from '../src/games/rpgSitesLegendaires.js';
import { cardById } from '../src/games/rpgCards.js';
import { effetsDetailles } from '../src/games/effetIcons.js';
import { texteApercuSansDoublons } from '../src/games/rpgCardResume.js';
import { partiesRegleSite } from '../src/games/rpgSitePreview.js';

const ids = [...RPG_SITES_LEGENDAIRES.map(c => c.id), 'source-de-bimini', 'le-tresor-de-lima'];

test('les douze sites légendaires encadrent leur effet final, sans perdre ni répéter leur texte', () => {
  for (const id of ids) {
    const carte = cardById(id);
    const texte = texteApercuSansDoublons(effetsDetailles(carte));
    const parties = partiesRegleSite(carte, texte);
    assert.equal(parties.filter(p => p.effetSite).length, 1, id);
    assert.equal(parties[0].effetSite, true, id);
    assert.match(carte.text, /^(Au dernier\s*:|Quand le dernier est retiré,)/u, id);
    assert.equal(parties.map(p => p.texte).join(' '), texte, id);
    const encadre = parties.find(p => p.effetSite).texte;
    assert.match(encadre, /^(Au dernier\s*:|Quand le dernier est retiré,)/u, id);
    assert.match(encadre, /[.!?]$/u, id);
    assert.doesNotMatch(encadre, /Au début de chacun de vos tours/u, id);
    if (carte.site.recompense === 'effets') {
      const effetImprime = carte.text.match(/Au dernier : (.+?\.) Site/u)?.[1];
      assert.ok(effetImprime && encadre.includes(effetImprime), id);
      assert.ok(parties.some(p => !p.effetSite && p.texte.includes('En Conquête')), id);
    }
  }
});

test('Bimini et Lima conservent leur récompense et les autres cartes ne sont pas affectées', () => {
  const effet = id => partiesRegleSite(cardById(id), texteApercuSansDoublons(effetsDetailles(cardById(id)))).find(p => p.effetSite).texte;
  assert.match(effet('source-de-bimini'), /soignez-la complètement.*\+3\/\+3 et Tenacité.*bouclier/u);
  assert.match(effet('le-tresor-de-lima'), /piochez deux cartes/u);
  const texte = 'Au dernier : Une règle inconnue.';
  assert.deepEqual(partiesRegleSite({ kind: 'site', typeLine: 'Site légendaire' }, 'Avant. Au dernier : Effet. Après.'), [
    { texte: 'Au dernier : Effet.', effetSite: true },
    { texte: 'Avant. Après.', effetSite: false },
  ]);
  assert.deepEqual(partiesRegleSite({ kind: 'creature', typeLine: 'Créature' }, texte), [{ texte, effetSite: false }]);
  assert.deepEqual(partiesRegleSite({ kind: 'site', typeLine: 'Site légendaire' }, 'Une formulation différente.'), [{ texte: 'Une formulation différente.', effetSite: false }]);
});

test('la preview commune utilise un cadre lisible dans la zone des règles', () => {
  const jsx = readFileSync(new URL('../src/games/RpgDuelPage.jsx', import.meta.url), 'utf8');
  const css = readFileSync(new URL('../src/games/rpg-battle.css', import.meta.url), 'utf8');
  assert.match(jsx, /partiesRegleSite\(carte, description\)/u);
  assert.match(jsx, /effetSite \? 'rpg-hover-card-preview__site-effet'/u);
  assert.match(jsx, /<strong>Dernière Heure<\/strong>/u);
  assert.match(jsx, /RPG_RENDU_MOBA = Object\.freeze\(\{ AnnonceTour, HoverCardPreview/u);
  assert.match(css, /\.rpg-hover-card-preview__rules > \.rpg-hover-card-preview__site-effet\s*\{[^}]*border:/u);
  assert.match(css, /\.rpg-hover-card-preview__rules\s*\{[^}]*overflow-y:\s*auto/u);
});
