import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM, VirtualConsole } from 'jsdom';
const lire = f => readFileSync(new URL(`../src/games/${f}`, import.meta.url), 'utf8');

test('le catalogue montre seulement les faces avec coût et effets, en gardant le bouton accessible', () => {
  const page = lire('RpgDuelPage.jsx');
  const debut = page.indexOf('{cartesCatalogue.map((carte) => {');
  const catalogue = page.slice(debut, page.indexOf("{screen === 'parametres'", debut));
  // La face est partagée avec l'atelier : ses repères vivent dans le composant,
  // tandis que le bouton d'ouverture appartient à la grille du catalogue.
  const debutFace = page.indexOf('function CatalogueCardFace(');
  const face = page.slice(debutFace, page.indexOf('\nfunction ', debutFace + 1));
  assert.match(face, /<ManaCost carte=\{carte\} showElement=\{false\}/);
  assert.match(face, /<IconesCarte carte=\{carte\} className="rpg-card-icones--colonne rpg-card-icones--catalogue"/);
  assert.doesNotMatch(catalogue, /rpg-card-catalogue__details|rpg-card-catalogue__meta|<CarteIllustrationAlternative/);
  assert.match(catalogue, /aria-label=\{`Agrandir/);
  assert.match(catalogue, /onClick=\{\(\) => onOpenCardPreview\?\.\(carte\)\}/);
});

test('cinq colonnes et débords visibles sur la face et son conteneur, même verrouillé', () => {
  const css = lire('rpg-battle.css') + lire('effet-icons.css');
  const dom = new JSDOM(`<style>${css}</style><div class="rpg-battle"><div class="rpg-card-catalogue__grid"><article class="rpg-card-catalogue__card is-locked"><div class="rpg-card-catalogue__art"><img><span class="rpg-card-icones rpg-card-icones--colonne rpg-card-icones--catalogue"></span></div></article></div></div>`, { virtualConsole: new VirtualConsole() });
  const style = sel => dom.window.getComputedStyle(dom.window.document.querySelector(sel));
  assert.equal(style('.rpg-card-catalogue__grid').gridTemplateColumns, 'repeat(5, minmax(0, 1fr))');
  assert.equal(style('.rpg-card-catalogue__grid').gap, '40px 44px');
  for (const sel of ['.rpg-card-catalogue__card', '.rpg-card-catalogue__art']) {
    assert.equal(style(sel).overflow, 'visible');
  }
  assert.equal(style('.rpg-card-catalogue__card').backgroundColor, 'rgba(0, 0, 0, 0)');
  assert.equal(style('.rpg-card-icones').right, '0px');
  assert.equal(style('.rpg-card-icones').top, 'var(--rpg-card-element-marker-top, 5%)');
  assert.equal(style('.rpg-card-icones').bottom, 'auto');
  dom.window.close();
});

test('le vrai coût en or reste ancré sur l’illustration après chargement de rpg-or.css', () => {
  const css = lire('rpg-battle.css') + lire('rpg-or.css');
  const dom = new JSDOM(`<style>${css}</style><div class="rpg-battle"><div class="rpg-card-catalogue__art"><img><span class="rpg-mana-cost rpg-mana-cost--or"><b>5</b></span></div><span id="autre-cout" class="rpg-mana-cost rpg-mana-cost--or"><b>2</b></span></div>`, { virtualConsole: new VirtualConsole() });
  try {
    const cout = dom.window.getComputedStyle(dom.window.document.querySelector('.rpg-card-catalogue__art > .rpg-mana-cost'));
    assert.equal(cout.position, 'absolute'); assert.equal(cout.top, '5%'); assert.equal(cout.left, '6%');
    assert.equal(cout.bottom, 'auto'); assert.equal(cout.transform, 'none');
    assert.equal(dom.window.getComputedStyle(dom.window.document.querySelector('#autre-cout')).position, 'relative', 'ne change pas les coûts hors catalogue');
    const page = lire('RpgDuelPage.jsx');
    assert.match(page, /<CatalogueCardFace carte=\{carte\} exemplaires=\{exemplaires\} verrouillee=\{verrouillee\} \/>\s*\{prix !== null && <span className="rpg-card-catalogue__prix"[^\n]+\n\s*<\/div>/, 'le prix d’achat est lui aussi dans la face');
  } finally { dom.window.close(); }
});


test('le format 4:5 du catalogue ne dépend pas de la hauteur native des illustrations', () => {
  const css = lire('rpg-battle.css');
  const fixture = ['creature', 'magie', 'terrain', 'arme', 'site'].map((type, i) => `
    <article class="rpg-card-catalogue__card rpg-card-catalogue__card--${type}${i % 2 ? ' is-locked' : ''}">
      <div class="rpg-card-catalogue__art"><img width="848" height="1264"></div>
    </article>`).join('');
  const dom = new JSDOM(`<style>${css}</style><div class="rpg-battle"><div class="rpg-card-catalogue__grid">${fixture}</div></div>`, { virtualConsole: new VirtualConsole() });
  try {
    for (const face of dom.window.document.querySelectorAll('.rpg-card-catalogue__art')) {
      const style = dom.window.getComputedStyle(face);
      assert.equal(style.aspectRatio, '4 / 5');
      assert.equal(style.boxSizing, 'border-box');
      assert.equal(style.width, '100%');
      assert.equal(parseFloat(style.minHeight), 0);
      assert.equal(style.flexGrow, '0'); assert.equal(style.flexShrink, '0');
      const img = dom.window.getComputedStyle(face.querySelector('img'));
      assert.equal(img.position, 'absolute', 'la peinture ne participe pas à la hauteur du conteneur');
      assert.equal(parseFloat(img.inset), 0);
      assert.equal(img.width, '100%'); assert.equal(img.height, '100%');
      assert.equal(img.objectFit, 'cover');
      assert.equal(style.overflow, 'visible', 'les pierres d’effets ne sont pas coupées');
    }
  } finally { dom.window.close(); }
});
