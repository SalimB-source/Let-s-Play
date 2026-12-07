/**
 * Vérifie le bandeau de la page Tests dans un vrai navigateur, avant et après activation.
 * Les réponses YouTube sont simulées : le contrôle ne lit pas le flux distant.
 *
 * npm run check:reviews-feature
 * REVIEWS_TEST_CHROMIUM=/chemin/vers/chromium npm run check:reviews-feature
 */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { createServer } from 'vite';
import { chromium } from 'playwright';
import serverlessChromium, { inflate } from '@sparticuz/chromium';
import { thumbFallbackChain } from '../src/lib/videoThumbnails.js';

const thumbChain = thumbFallbackChain('TeSl9ltABP8');
const fakeThumbnail = await readFile(new URL('../public/reviews/rayman-legends-retold.webp', import.meta.url));
const require = createRequire(import.meta.url);
const server = await createServer({
  logLevel: 'error',
  server: { host: '0.0.0.0', port: 0, allowedHosts: true },
});
let browser;
try {
  await server.listen();
  const address = `http://127.0.0.1:${server.httpServer.address().port}`;
  const base = server.config.base;
  const env = { ...process.env };
  // L'ancien nom reste accepté pour les lancements déjà configurés.
  let executablePath = process.env.REVIEWS_TEST_CHROMIUM || process.env.ACTUS_TEST_CHROMIUM;
  if (!executablePath && process.platform === 'linux') {
    executablePath = await serverlessChromium.executablePath();
    // Les bibliothèques NSS sont fournies avec Chromium pour les environnements
    // Linux minimaux qui ne les ont pas installées (sans toucher au système).
    const archive = path.resolve(path.dirname(require.resolve('@sparticuz/chromium')), '../bin/al2023.tar.br');
    const libraryDir = path.join(await inflate(archive), 'lib');
    env.LD_LIBRARY_PATH = [libraryDir, env.LD_LIBRARY_PATH].filter(Boolean).join(':');
  }
  browser = await chromium.launch({
    ...(executablePath ? { executablePath } : {}),
    headless: true,
    args: ['--no-sandbox', '--disable-dev-shm-usage'],
    env,
  });

  const cases = [
    { width: 1440, height: 900, lang: 'fr', theme: 'dark', mobile: false },
    { width: 768, height: 1024, lang: 'en', theme: 'light', mobile: false },
    { width: 844, height: 390, lang: 'fr', theme: 'light', mobile: true },
    { width: 601, height: 960, lang: 'fr', theme: 'light', mobile: false, thumbnail: 'next-quality' },
    { width: 600, height: 960, lang: 'en', theme: 'dark', mobile: true, thumbnail: 'offline' },
    { width: 390, height: 844, lang: 'fr', theme: 'dark', mobile: true },
    { width: 320, height: 720, lang: 'en', theme: 'light', mobile: true },
    { width: 390, height: 844, lang: 'ar', theme: 'dark', mobile: true },
    { width: 320, height: 720, lang: 'ar', theme: 'light', mobile: true },
  ];
  const expected = {
    fr: { kicker: /DERNIER TEST VIDÉO/, play: /REGARDER LE TEST VIDÉO/, byline: /PAR CHAFT/, read: /LIRE LE TEST ÉCRIT/ },
    en: { kicker: /LATEST VIDEO REVIEW/, play: /WATCH THE VIDEO REVIEW/, byline: /BY CHAFT/, read: /READ THE WRITTEN REVIEW/ },
    ar: { kicker: /أحدث مراجعة بالفيديو/, play: /شاهد المراجعة بالفيديو/, byline: /بقلم شافت/, read: /اقرأ المراجعة المكتوبة/ },
  };

  for (const test of cases) {
    const { width, height, lang, theme, mobile } = test;
    const context = await browser.newContext({
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    const thumbRequests = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await context.addInitScript(({ lang: language, theme: color }) => {
      localStorage.setItem('letsplay-lang', language);
      localStorage.setItem('lp-theme', color);
    }, { lang, theme });
    await context.route('**/*', (route) => {
      const url = new URL(route.request().url());
      if (url.origin === address) return route.continue();
      if (thumbChain.includes(url.href)) {
        thumbRequests.push(url.href);
        if (test.thumbnail === 'offline' || (test.thumbnail === 'next-quality' && url.href === thumbChain[0])) {
          return route.fulfill({ status: 404, body: '' });
        }
        return route.fulfill({ status: 200, contentType: 'image/webp', body: fakeThumbnail });
      }
      if (url.hostname === 'www.youtube.com' && url.pathname.startsWith('/embed/')) {
        return route.fulfill({ status: 200, contentType: 'text/html', body: '<!doctype html><title>Lecteur simulé</title>' });
      }
      return route.abort();
    });
    try {
      await page.goto(`${address}${base}reviews`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction((language) => document.documentElement.lang === language
        && document.documentElement.dir === (language === 'ar' ? 'rtl' : 'ltr'), lang);
      const feature = page.locator('.video-review-feature');
      const poster = feature.locator('.review-video-poster');
      const copy = feature.locator('.video-review-feature-copy');
      const frame = feature.locator('.review-video-frame');
      await poster.waitFor({ state: 'visible' });
      if (test.thumbnail === 'offline') {
        await poster.locator('.video-thumb-fallback').waitFor({ state: 'attached' });
        assert.equal(await poster.locator('img').count(), 0);
        assert.equal(await poster.locator('.video-thumb-fallback').isVisible(), false, 'le cadre générique ne masque pas le visuel de repli');
        assert.deepEqual([...new Set(thumbRequests)], thumbChain, 'toutes les qualités YouTube sont essayées avant le repli');
      } else {
        const expectedThumb = thumbChain[test.thumbnail === 'next-quality' ? 1 : 0];
        await page.waitForFunction((src) => {
          const image = document.querySelector('.video-review-feature .review-video-poster img');
          return image?.src === src && image.complete && image.naturalWidth > 0;
        }, expectedThumb);
        await poster.locator('img').evaluate((image) => image.decode());
        assert.deepEqual([...new Set(thumbRequests)], thumbChain.slice(0, test.thumbnail === 'next-quality' ? 2 : 1));
      }
      const fallbackImage = await poster.evaluate(async (button) => {
        const match = getComputedStyle(button).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/);
        if (!match) return '';
        const image = new Image();
        image.src = match[1];
        await image.decode();
        return image.src;
      });
      assert.ok(fallbackImage.endsWith('/reviews/rayman-legends-retold.webp'), 'le visuel Ubisoft reste disponible en repli');
      if (width === 1440) {
        // Deux notifications tardives pour la même image ne doivent pas faire
        // sauter la qualité suivante (notamment avec une erreur en cache).
        await poster.locator('img').evaluate((image) => {
          image.dispatchEvent(new Event('error'));
          image.dispatchEvent(new Event('error'));
        });
        await page.waitForFunction((src) => {
          const image = document.querySelector('.video-review-feature .review-video-poster img');
          return image?.src === src && image.complete && image.naturalWidth > 0;
        }, thumbChain[1]);
        assert.deepEqual([...new Set(thumbRequests)], thumbChain.slice(0, 2), 'une seule descente pour deux erreurs de la même source');
      }
      assert.equal(await feature.locator('iframe').count(), 0, 'pas de chargement YouTube avant le clic');
      assert.match(await feature.locator('.video-review-feature-kicker').innerText(), expected[lang].kicker);
      assert.match(await poster.getAttribute('aria-label'), expected[lang].play);
      assert.match(await copy.innerText(), expected[lang].byline);
      assert.match(await copy.innerText(), /9\s*\/10/);
      assert.match(await feature.locator('.video-review-feature-link').innerText(), expected[lang].read);
      assert.equal(await feature.locator('.video-review-feature-link').getAttribute('href'), `${base}reviews/rayman-legends-retold`);
      const writtenCards = await page.locator('.written-review-link').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      assert.deepEqual(writtenCards, [
        'phantom-blade-zero', 'ace-combat-8-wings-of-theve', 'call-of-duty-modern-warfare-4',
      ].map((slug) => `${base}reviews/${slug}`), 'les autres tests écrits restent accessibles, sans carte Rayman en double');
      assert.equal(await page.locator('.video-review-feature').count(), 1, 'un seul bandeau Rayman');
      assert.ok(await feature.evaluate((element) => element.compareDocumentPosition(document.querySelector('.written-review-list')) & Node.DOCUMENT_POSITION_FOLLOWING),
        'le bandeau est placé avant les tests écrits');
      assert.ok((await feature.boundingBox()).y < height, 'le bandeau est visible dès le haut de la page Tests');
      for (const selector of ['#short-review', '#dossiers-tests', '#reels-tests']) {
        assert.equal(await page.locator(selector).count(), 1, `${selector} reste disponible`);
      }

      const before = await feature.evaluate((element) => {
        const rect = (selector) => {
          const r = element.querySelector(selector).getBoundingClientRect();
          return { left: r.left, right: r.right, top: r.top, bottom: r.bottom, width: r.width, height: r.height };
        };
        const outside = [...element.querySelectorAll('h2, p, .video-review-feature-meta, .video-review-feature-link, .review-video-meta, .review-video-links')]
          .filter((node) => node.scrollWidth > node.clientWidth + 1).map((node) => node.className || node.tagName);
        return { video: rect('.review-video-frame'), copy: rect('.video-review-feature-copy'), button: rect('.review-video-poster'),
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, outside };
      });
      assert.equal(before.overflow, false, 'aucun défilement horizontal');
      assert.deepEqual(before.outside, [], 'aucun texte tronqué');
      assert.ok(before.button.width >= 44 && before.button.height >= 44, 'bouton de lecture tactile');
      assert.ok(Math.abs(before.video.width / before.video.height - 16 / 9) < .02, 'aperçu au format paysage 16:9');
      assert.ok(before.video.top < before.copy.bottom && before.copy.top < before.video.bottom, 'vidéo et texte côte à côte');
      assert.ok(lang === 'ar' ? before.video.left >= before.copy.right - 1 : before.video.right <= before.copy.left + 1,
        'ordre horizontal adapté au sens de lecture');

      const youtubeLinks = await feature.locator('.review-video-links a').evaluateAll((links) => links.map((link) => ({
        url: link.href, target: link.target, rel: link.rel,
      })));
      assert.equal(youtubeLinks.length, 2);
      const at = new URL(youtubeLinks[0].url);
      const full = new URL(youtubeLinks[1].url);
      assert.equal(at.searchParams.get('v'), 'TeSl9ltABP8');
      assert.equal(at.searchParams.get('t'), '113s');
      assert.equal(full.searchParams.get('v'), 'TeSl9ltABP8');
      assert.equal(full.searchParams.has('t'), false);
      assert.ok(youtubeLinks.every((link) => link.target === '_blank' && link.rel.includes('noopener')));

      // Tactile sur téléphone, clavier sur ordinateur : dans les deux cas le
      // focus doit suivre le bouton remplacé par l'iframe.
      if (mobile) {
        await poster.tap();
      } else {
        await poster.focus();
        await page.keyboard.press('Enter');
      }
      await feature.locator('iframe').waitFor();
      await page.waitForFunction(() => document.activeElement?.matches('.video-review-feature iframe'));
      assert.ok((await feature.getAttribute('class')).includes('is-activated'));
      const embed = new URL(await feature.locator('iframe').getAttribute('src'));
      assert.equal(embed.pathname, '/embed/TeSl9ltABP8');
      assert.equal(embed.searchParams.get('start'), '113');
      assert.equal(embed.searchParams.get('autoplay'), '1');
      assert.equal(embed.searchParams.get('enablejsapi'), '1');
      const after = await frame.boundingBox();
      assert.ok(after.width >= 200 && after.height >= 200, 'lecteur intégré assez grand pour ses commandes');
      const playerReachable = await frame.evaluate((node) => {
        const r = node.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        return x >= 0 && x < innerWidth && y >= 0 && y < innerHeight
          && document.elementFromPoint(x, y) === node.querySelector('iframe');
      });
      assert.ok(playerReachable, 'le lecteur ouvert reste visible et atteignable');
      if (width <= 600) {
        assert.ok(after.width > before.video.width * 1.5, 'le lecteur s’agrandit sur téléphone');
        assert.ok((await copy.boundingBox()).y >= after.y + after.height - 1, 'le texte passe sous le lecteur ouvert');
      } else {
        assert.ok(Math.abs(after.width - before.video.width) < 2, 'le format horizontal reste stable sur grand écran');
      }
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), true);

      await feature.locator('.video-review-feature-link').click();
      await page.waitForURL(`**${base}reviews/rayman-legends-retold`);
      await page.locator('#review-video .review-video-poster').waitFor();
      assert.ok(await page.locator('.article-video--trailer iframe[src*="w3JsAX5cuho"]').count(), 'la bande-annonce Ubisoft reste distincte');
      await page.goto(`${address}${base}actus`, { waitUntil: 'domcontentloaded' });
      await page.locator('.actus-card').first().waitFor();
      const rubriques = await page.locator('.actus-card').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      assert.deepEqual(rubriques, ['news', 'reviews', 'dossiers', 'dz-dev'].map((route) => `${base}${route}`));
      assert.equal(await page.locator('.video-review-feature').count(), 0, 'le bandeau ne reste pas sur Actus');
      assert.deepEqual(errors, [], 'aucune erreur JavaScript');
      console.log(`  OK ${width}×${height} ${lang.toUpperCase()} ${theme} : bandeau Tests, lecteur, cartes et rubriques Actus`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser?.close();
  await server.close();
}
