// Contrat de traduction des DOSSIERS.
//
// Les dossiers sont écrits en données (`src/dossiersData.js`) et rendus par un
// gabarit unique. Une traduction ne fournit donc que des textes : ce test
// vérifie qu’aucune n’oublie une partie du dossier, et que le repli français
// reste intact quand la traduction manque.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { dossierSlugs, getDossier } from '../src/dossiersData.js';
import { localizeDossier, registerDossier } from '../src/news/localized/dossiers.js';

const LANGS = ['en', 'ar'];
const ARABIC = /[\u0600-\u06FF]/;

for (const lang of LANGS) {
  test(`${lang} : chaque dossier a une traduction complète`, async () => {
    for (const slug of dossierSlugs) {
      const file = new URL(`../src/news/localized/${lang}/dossiers/${slug}.js`, import.meta.url);
      assert.ok(fs.existsSync(file), `fichier manquant pour ${slug}`);
      const { default: fields } = await import(file.href);
      const source = getDossier(slug);
      assert.ok(fields.dek && fields.dek !== source.dek, `${slug} : le chapô est traduit`);
      assert.ok(Array.isArray(fields.h1) && fields.h1.length === source.h1.length, `${slug} : deux lignes de titre`);
      assert.ok(fields.intro?.lead && fields.intro.lead !== source.intro.lead, `${slug} : l’attaque est traduite`);
      assert.equal(fields.intro.ps.length, source.intro.ps.length, `${slug} : tous les paragraphes d’introduction`);
      assert.equal(fields.blocks.length, source.blocks.length, `${slug} : tous les blocs`);
      source.blocks.forEach((block, i) => {
        const translated = fields.blocks[i];
        assert.equal(translated.ps?.length, block.ps.length, `${slug} : bloc ${i} — tous les paragraphes`);
        if (block.quote) assert.ok(translated.quote, `${slug} : bloc ${i} — citation`);
        if (block.kicker) assert.ok(translated.kicker, `${slug} : bloc ${i} — surtitre`);
        if (block.stat) {
          assert.ok(translated.stat?.value, `${slug} : bloc ${i} — valeur de statistique`);
          assert.equal(translated.stat.label?.length, block.stat.label.length, `${slug} : bloc ${i} — libellé de statistique`);
        }
      });
      assert.ok(fields.take?.p && fields.take.p !== source.take.p, `${slug} : le point de vue est traduit`);
      assert.ok(fields.next?.label, `${slug} : libellé du dossier suivant`);
      // Le chapitrage est traduit en entier, ou pas du tout (jamais partiel).
      if (source.chapters.length) {
        assert.equal(fields.chapters?.length, source.chapters.length, `${slug} : chapitrage complet`);
        assert.ok(fields.chapters.every((label) => typeof label === 'string' && label.trim()), `${slug} : libellés non vides`);
      }
      if (lang === 'ar') {
        assert.match(`${fields.h1.join(' ')} ${fields.dek}`, ARABIC, `${slug} : contenu en caractères arabes`);
        assert.doesNotMatch(fields.take.p, /[a-zà-ÿ]{12,}/i, `${slug} : pas de phrase latine laissée en français`);
      } else {
        assert.doesNotMatch(`${fields.h1.join(' ')} ${fields.dek}`, ARABIC, `${slug} : pas d’arabe dans la version anglaise`);
      }
    }
  });
}

test('repli : un dossier non traduit reste lisible en français', () => {
  const source = getDossier('pourquoi-les-souls');
  // Aucune traduction enregistrée pour cette langue inventée.
  const fallback = localizeDossier(source, 'xx');
  assert.equal(fallback.translated, false);
  assert.equal(fallback.contentLang, 'fr');
  assert.equal(fallback.dek, source.dek);
  assert.equal(fallback.blocks.length, source.blocks.length);
  assert.equal(localizeDossier(source, 'fr').translated, true, 'le français est toujours « traduit »');
});

test('résolution : les textes traduits remplacent le français, champ par champ', () => {
  const source = getDossier('samsung-s85f-gta-6');
  registerDossier('xx', source.slug, { dek: 'Un chapeau traduit.', blocks: [{ ps: ['Premier paragraphe traduit.'] }] });
  const merged = localizeDossier(source, 'xx');
  assert.equal(merged.translated, true);
  assert.equal(merged.dek, 'Un chapeau traduit.');
  assert.equal(merged.blocks[0].ps[0], 'Premier paragraphe traduit.');
  // Un paragraphe manquant garde sa version française : jamais de trou.
  assert.equal(merged.blocks[0].ps[1], source.blocks[0].ps[1]);
  assert.equal(merged.h1.join(' '), source.h1.join(' '), 'titre non fourni : français conservé');
  assert.equal(merged.chapters.length, source.chapters.length, 'chapitrage intact');
});

test('chapitrage partiel refusé, chapitrage complet accepté', () => {
  const source = getDossier('heritage-playstation-1');
  registerDossier('xx', source.slug, { chapters: ['Un seul'] });
  const partial = localizeDossier(source, 'xx');
  assert.equal(partial.chapters[0][2], source.chapters[0][2], 'liste incomplète : français conservé');
  const full = source.chapters.map((c, i) => `Chapitre ${i}`);
  registerDossier('xx', source.slug, { chapters: full });
  const complete = localizeDossier(source, 'xx');
  assert.deepEqual(complete.chapters.map((c) => c[2]), full);
  assert.deepEqual(complete.chapters.map((c) => c[0]), source.chapters.map((c) => c[0]), 'les temps ne bougent pas');
});
