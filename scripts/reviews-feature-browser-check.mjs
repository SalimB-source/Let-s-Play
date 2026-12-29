/**
 * Vérifie les reviews GTA, Zelda, Rayman et Black Flag dans un vrai navigateur,
 * sur la page Tests et dans les articles. YouTube est simulé : aucun flux distant n'est lu.
 *
 * npm run check:reviews-feature
 * REVIEWS_TEST_CHROMIUM=/chemin/vers/chromium npm run check:reviews-feature
 * REVIEWS_TEST_CASE=320-en npm run check:reviews-feature  # une configuration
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
const blackFlagThumbChain = thumbFallbackChain('0e5yXxfchLA');
const fakeThumbnail = await readFile(new URL('../public/reviews/rayman-legends-retold.webp', import.meta.url));
const fakeBlackThumbnail = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="1280" height="720"><rect width="1280" height="720" fill="#1e3951"/><text x="80" y="150" fill="white" font-size="55">Aperçu YouTube simulé</text></svg>');
// Les faux lecteurs mémorisent les commandes de pause envoyées par le site.
const fakePlayer = `<!doctype html><title>Lecteur simulé</title><script>
  window.__ytCommands = [];
  window.addEventListener('message', (event) => {
    try { window.__ytCommands.push(typeof event.data === 'string' ? JSON.parse(event.data) : event.data); } catch {}
  });
</script>`;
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
    { width: 601, height: 960, lang: 'fr', theme: 'light', mobile: false, thumbnail: 'next-quality', blackThumbnail: 'next-quality' },
    { width: 600, height: 960, lang: 'en', theme: 'dark', mobile: true, thumbnail: 'offline', reducedMotion: 'no-preference' },
    { width: 390, height: 844, lang: 'fr', theme: 'dark', mobile: true },
    { width: 320, height: 720, lang: 'fr', theme: 'light', mobile: true },
    { width: 320, height: 720, lang: 'en', theme: 'light', mobile: true },
    { width: 390, height: 844, lang: 'ar', theme: 'dark', mobile: true, blackThumbnail: 'offline' },
    { width: 320, height: 720, lang: 'ar', theme: 'light', mobile: true },
  ];
  const expected = {
    fr: { play: /REGARDER LE TEST VIDÉO/, start: /Lecture à partir de/, full: /Voir depuis le début/, card: /Graphismes, combats navals et exploration/, video: /TEST VIDÉO/, score: '8,5', youtube: /VOIR SUR YOUTUBE/, close: /Fermer la vidéo/ },
    en: { play: /WATCH THE VIDEO REVIEW/, start: /Starts at/, full: /Watch from the beginning/, card: /Graphics, naval combat and exploration/, video: /VIDEO REVIEW/, score: '8.5', youtube: /WATCH ON YOUTUBE/, close: /Close the video/ },
    ar: { play: /شاهد المراجعة بالفيديو/, start: /يبدأ الفيديو عند/, full: /شاهد من البداية/, card: /الرسوم والمعارك البحرية والاستكشاف/, video: /مراجعة فيديو/, score: '8,5', youtube: /شاهد على يوتيوب/, close: /إغلاق الفيديو/ },
  };

  const raymanExpected = {
    fr: { heading: 'LE TEST À LA UNE.', others: 'AUTRES TESTS', title: 'RAYMAN LEGENDS RETOLD', byline: 'PAR CHAFT · RÉDACTEUR EN CHEF', excerpt: 'Plateforme précise, niveaux musicaux et dragons', lead: 'Il y a des jeux qui nous marquent', scoreLabel: 'Note du jeu : 9 sur 10', read: 'LIRE LE TEST' },
    en: { heading: 'FEATURED REVIEW.', others: 'MORE REVIEWS', title: 'RAYMAN LEGENDS RETOLD', byline: 'BY CHAFT · EDITOR-IN-CHIEF', excerpt: 'Precise platforming, musical stages and dragons', lead: 'Some games stay with us', scoreLabel: 'Game score : 9 out of 10', read: 'READ THE REVIEW' },
    ar: { heading: 'المراجعة المختارة.', others: 'مراجعات أخرى', title: 'رايمان ليجندز ريتولد', byline: 'بقلم شافت · رئيس التحرير', excerpt: 'مراحل دقيقة وموسيقية وتنانين', lead: 'هناك ألعاب تبقى في ذاكرتنا', scoreLabel: 'تقييم اللعبة : 9 من 10', read: 'اقرأ المراجعة' },
  };

  const zeldaExpected = {
    fr: { title: 'ZELDA: OCARINA OF TIME', byline: 'PAR BAKURYUU · GRAPHIC DESIGNER ET GAMER', lead: 'S’attaquer à un monument', verdict: 'Ce remake d’Ocarina of Time réussit l’essentiel', note: 'réaffronter des boss', scoreLabel: 'Note du jeu : 9 sur 10' },
    en: { title: 'ZELDA: OCARINA OF TIME', byline: 'BY BAKURYUU · GRAPHIC DESIGNER AND GAMER', lead: 'Taking on a monument', verdict: 'This Ocarina of Time remake gets the essential thing right', note: 'bosses can be challenged again', scoreLabel: 'Game score : 9 out of 10' },
    ar: { title: 'زيلدا: أوكارينا أوف تايم', byline: 'بقلم BAKURYUU · مصمم جرافيك ولاعب', lead: 'إعادة صنع عمل راسخ', verdict: 'تنجح هذه النسخة من Ocarina of Time', note: 'إعادة مواجهة الزعماء', scoreLabel: 'تقييم اللعبة : 9 من 10' },
  };

  const gtaExpected = {
    fr: { title: 'GTA 6', accent: 'LE PLUS BEAU MONDE OUVERT', action: 'LIRE LE TEST', byline: 'PAR CHAFT · RÉDACTEUR EN CHEF', lead: 'Il y a des jeux qui impressionnent', signature: 'C’était Chaft pour LetsPlay.', verdict: 'Pour moi, Leonida est le plus beau monde ouvert', credit: 'ne proviennent pas de ma partie', seo: 'Mon analyse technique de GTA 6', scoreLabel: 'Note du jeu : 9 sur 10' },
    en: { title: 'GTA 6', accent: 'THE MOST BEAUTIFUL OPEN WORLD', action: 'READ THE REVIEW', byline: 'BY CHAFT · EDITOR-IN-CHIEF', lead: 'Some games impress us', signature: 'This was Chaft for LetsPlay.', verdict: 'For me, Leonida is the most beautiful open world', credit: 'are not from my playthrough', seo: 'My GTA 6 technical analysis', scoreLabel: 'Game score : 9 out of 10' },
    ar: { title: 'GTA 6', accent: 'أجمل عالم مفتوح', action: 'اقرأ المراجعة', byline: 'بقلم شافت · رئيس التحرير', lead: 'هناك ألعاب تثير الإعجاب', signature: 'كان معكم شافت من LetsPlay.', verdict: 'بالنسبة لي، ليونيدا أجمل عالم مفتوح', credit: 'وليست من جلسة لعبي', seo: 'تحليلي التقني لـGTA 6', scoreLabel: 'تقييم اللعبة : 9 من 10' },
  };
  const gtaCorrections = {
    fr: {
      heading: '1. QUE VAUT LA VERSION PS5 STANDARD ?', con: 'Pas de version 60 FPS', pro: 'Ça tourne sur une PS5 de 2020',
      removedContext: /date et les modalités d’accès/i, removedScore: /GOTY/i,
      captions: ['01 / Panorama de Vice City', '02 / Le Starlet Motel à Port Gellhorn', '03 / Une rue des Leonida Keys', '04 / Les Grassrivers au bord de l’eau', '05 / Visages de Vice City', '06 / Motards à Ambrosia', '07 / Tout-terrain à Mount Kalaga', '08 / Voitures et motos à Vice City'],
    },
    en: {
      heading: '1. HOW DOES THE STANDARD PS5 VERSION FARE?', con: 'No 60 FPS version', pro: 'It runs on a 2020 PS5',
      removedContext: /test date and how the game was accessed/i, removedScore: /GOTY/i,
      captions: ['01 / A view of Vice City', '02 / Starlet Motel in Port Gellhorn', '03 / A street in the Leonida Keys', '04 / The Grassrivers waterfront', '05 / Faces of Vice City', '06 / Bikers in Ambrosia', '07 / Off-roading at Mount Kalaga', '08 / Cars and motorcycles in Vice City'],
    },
    ar: {
      heading: '1. ما مستوى نسخة PS5 القياسية؟', con: 'لا توجد نسخة بسرعة 60 إطارًا في الثانية', pro: 'تعمل على جهاز PS5 من عام 2020',
      removedContext: /تاريخ الاختبار أو طريقة الحصول/, removedScore: /لعبة العام/,
      captions: ['01 / إطلالة على Vice City', '02 / فندق Starlet في Port Gellhorn', '03 / شارع في Leonida Keys', '04 / الواجهة المائية في Grassrivers', '05 / وجوه من Vice City', '06 / دراجون في Ambrosia', '07 / دراجات وعرة في Mount Kalaga', '08 / سيارات ودراجات نارية في فايس سيتي'],
    },
  };
  const gtaImage = '/reviews/gta-6-jason-lucia.webp';
  const gtaVisual = {
    fr: { alt: 'Illustration officielle de GTA VI : Jason et Lucia sur une voiture, des palmiers au coucher du soleil et le logo du jeu. © Rockstar Games.', credit: 'ILLUSTRATION OFFICIELLE · © ROCKSTAR GAMES' },
    en: { alt: 'Official GTA VI artwork: Jason and Lucia sit on a car among palm trees at sunset, alongside the game’s logo. © Rockstar Games.', credit: 'OFFICIAL ARTWORK · © ROCKSTAR GAMES' },
    ar: { alt: 'رسم رسمي للعبة GTA VI: جيسون ولوسيا على سيارة بين النخيل عند الغروب، إلى جانب شعار اللعبة. © Rockstar Games.', credit: 'رسم رسمي · © ROCKSTAR GAMES' },
  };

  // Les iframes hors écran peuvent suspendre requestAnimationFrame : les
  // attentes de messages emploient donc un intervalle plutôt que le polling rAF.
  const selectedCases = process.env.REVIEWS_TEST_CASE
    ? cases.filter(({ width, lang }) => `${width}-${lang}` === process.env.REVIEWS_TEST_CASE)
    : cases;
  assert.ok(selectedCases.length, 'aucune configuration ne correspond à REVIEWS_TEST_CASE');
  for (const test of selectedCases) {
    const { width, height, lang, theme, mobile } = test;
    const context = await browser.newContext({
      viewport: { width, height }, isMobile: mobile, hasTouch: mobile, reducedMotion: test.reducedMotion || 'reduce',
    });
    const page = await context.newPage();
    const errors = [];
    const thumbRequests = [];
    const blackThumbRequests = [];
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
      if (blackFlagThumbChain.includes(url.href)) {
        blackThumbRequests.push(url.href);
        if (test.blackThumbnail === 'offline' || (test.blackThumbnail === 'next-quality' && url.href === blackFlagThumbChain[0])) {
          return route.fulfill({ status: 404, body: '' });
        }
        return route.fulfill({ status: 200, contentType: 'image/svg+xml', body: fakeBlackThumbnail });
      }
      if (url.hostname === 'www.youtube.com' && url.pathname.startsWith('/embed/')) {
        return route.fulfill({ status: 200, contentType: 'text/html', body: fakePlayer });
      }
      return route.abort();
    });
    try {
      await page.goto(`${address}${base}reviews`, { waitUntil: 'domcontentloaded' });
      await page.waitForFunction((language) => document.documentElement.lang === language
        && document.documentElement.dir === (language === 'ar' ? 'rtl' : 'ltr'), lang);
      const raymanHref = `${base}reviews/rayman-legends-retold`;
      const raymanCard = page.locator(`.written-review-link[href="${raymanHref}"]`);
      await page.waitForFunction(({ href, title, byline, excerpt }) => {
        const card = document.querySelector(`.written-review-link[href="${href}"]`);
        return card?.querySelector('h2')?.textContent === title
          && card.querySelector('.written-review-copy > p')?.textContent.startsWith(excerpt)
          && card.textContent.includes(byline);
      }, { href: raymanHref, ...raymanExpected[lang] });
      assert.equal(await raymanCard.count(), 1, 'une seule carte Rayman');
      assert.equal(await raymanCard.evaluate((link) => link.closest('article').className), 'written-review-card',
        'Rayman utilise le même gabarit que les autres tests');
      assert.equal((await raymanCard.locator('.written-review-score strong').innerText()).replace(/\s/g, ''), '9/10');
      assert.equal(await raymanCard.locator('.written-review-score').getAttribute('aria-label'), raymanExpected[lang].scoreLabel);
      assert.ok((await raymanCard.locator('.written-review-read').textContent()).includes(raymanExpected[lang].read));
      const raymanImage = raymanCard.locator('.written-review-image img');
      assert.ok((await raymanImage.getAttribute('src')).endsWith('/reviews/rayman-legends-retold.webp'));
      assert.ok((await raymanImage.getAttribute('alt')).includes('Ubisoft'));
      await raymanImage.evaluate((image) => image.decode());
      assert.doesNotMatch(await raymanCard.innerText(), /undefined/i);
      assert.equal(await page.locator('.video-review-feature').count(), 0, 'aucun bandeau Rayman à la une');
      assert.equal(await page.locator('iframe[src*="TeSl9ltABP8"]').count(), 0, 'la vidéo Rayman est dans son article');
      assert.equal(thumbRequests.length, 0, 'pas de miniature vidéo Rayman sur la page Tests');
      assert.equal(await page.locator('.written-review-heading h1').textContent(), raymanExpected[lang].heading);
      assert.ok((await page.locator('.written-review-list-label').textContent()).includes(raymanExpected[lang].others));
      const writtenCards = await page.locator('.written-review-link').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      assert.deepEqual(writtenCards, [
        'zelda-ocarina-of-time-remake', 'rayman-legends-retold', 'phantom-blade-zero', 'ace-combat-8-wings-of-theve', 'call-of-duty-modern-warfare-4',
      ].map((slug) => `${base}reviews/${slug}`), 'les autres tests restent accessibles, sans doublons de GTA ou Rayman');
      const cardOrder = await page.locator('.written-review-list > article').evaluateAll((cards) => cards.map((card) => (
        card.querySelector('.written-review-link')?.getAttribute('href') || card.id
      )));
      assert.deepEqual(cardOrder, [
        ...writtenCards, 'black-flag-resynced-video',
      ], 'la review vidéo Black Flag suit immédiatement MW4');
      const gtaHref = `${base}reviews/gta-6-technique`;
      const gtaCard = page.locator(`.featured-written-review-link[href="${gtaHref}"]`);
      await page.waitForFunction(({ href, title, accent, byline }) => {
        const card = document.querySelector(`.featured-written-review-link[href="${href}"]`);
        return card?.querySelector('h2')?.textContent === title
          && card.querySelector('.featured-written-review-accent')?.textContent.includes(accent)
          && card.textContent.includes(byline);
      }, { href: gtaHref, ...gtaExpected[lang] });
      assert.equal(await page.locator('.featured-written-review').count(), 1, 'une seule mise en avant écrite');
      assert.equal((await gtaCard.locator('.featured-written-review-score strong').innerText()).replace(/\s/g, ''), '9/10');
      assert.equal(await gtaCard.locator('.featured-written-review-score').getAttribute('aria-label'), gtaExpected[lang].scoreLabel);
      assert.match(await gtaCard.locator('.featured-written-review-action').innerText(), new RegExp(gtaExpected[lang].action));
      assert.match(await gtaCard.locator('.featured-written-review-credit').innerText(), /ROCKSTAR GAMES/);
      const gtaCardImage = gtaCard.locator('.featured-written-review-image img');
      assert.ok((await gtaCardImage.getAttribute('src')).endsWith(gtaImage));
      assert.equal(await gtaCardImage.getAttribute('alt'), gtaVisual[lang].alt);
      await gtaCardImage.evaluate((image) => image.decode());
      assert.ok(await gtaCardImage.evaluate((image) => image.naturalWidth >= 1200), 'le visuel est chargé en bonne résolution');
      const gtaCardFrame = await gtaCard.locator('.featured-written-review-image').boundingBox();
      assert.ok(gtaCardFrame.x >= -1 && gtaCardFrame.x + gtaCardFrame.width <= width + 1, 'le visuel reste dans la fenêtre');
      const gtaFeatureLayout = await gtaCard.evaluate((element) => ({
        outside: [...element.querySelectorAll('h2, p, .featured-written-review-kicker, .featured-written-review-meta, .featured-written-review-action, .featured-written-review-credit')]
          .filter((node) => node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 2)
          .map((node) => node.className || node.tagName),
        overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      }));
      assert.deepEqual(gtaFeatureLayout.outside, [], 'aucun texte de la une GTA n’est coupé');
      assert.equal(gtaFeatureLayout.overflow, false, 'la une GTA ne déborde pas');
      assert.ok((await gtaCard.locator('.featured-written-review-action').boundingBox()).height >= 44, 'action tactile');
      assert.doesNotMatch(await gtaCard.innerText(), /undefined/i);
      const zeldaHref = `${base}reviews/zelda-ocarina-of-time-remake`;
      const zeldaCard = page.locator(`.written-review-link[href="${zeldaHref}"]`);
      await page.waitForFunction(({ href, title, byline }) => {
        const card = document.querySelector(`.written-review-link[href="${href}"]`);
        return card?.querySelector('h2')?.textContent === title && card.textContent.includes(byline);
      }, { href: zeldaHref, ...zeldaExpected[lang] });
      const zeldaScore = zeldaCard.locator('.written-review-score');
      assert.equal(await zeldaScore.count(), 1, 'la carte Zelda affiche une note');
      assert.equal((await zeldaScore.locator('strong').innerText()).replace(/\s/g, ''), '9/10');
      assert.equal(await zeldaScore.getAttribute('aria-label'), zeldaExpected[lang].scoreLabel);
      assert.ok((await zeldaCard.locator('img').getAttribute('src')).endsWith('/reviews/zelda-ocarina-of-time.webp'));
      assert.doesNotMatch(await zeldaCard.innerText(), /undefined/i);
      assert.ok(await gtaCard.evaluate((element) => element.compareDocumentPosition(document.querySelector('.written-review-list')) & Node.DOCUMENT_POSITION_FOLLOWING),
        'la une GTA précède la grille des autres tests');
      assert.ok((await gtaCard.boundingBox()).y < height, 'la une GTA est visible dès le haut de la page Tests');
      const raymanLayout = await raymanCard.evaluate((element) => {
        const card = element.getBoundingClientRect();
        const image = element.querySelector('.written-review-image').getBoundingClientRect();
        const score = element.querySelector('.written-review-score').getBoundingClientRect();
        const outside = [...element.querySelectorAll('h2, .written-review-kicker, .written-review-meta, .written-review-read')]
          .filter((node) => node.scrollWidth > node.clientWidth + 2)
          .map((node) => node.className || node.tagName);
        return { card: card.toJSON(), image: image.toJSON(), score: score.toJSON(), outside,
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
      });
      assert.equal(raymanLayout.overflow, false, 'la grille ne déborde pas');
      assert.deepEqual(raymanLayout.outside, [], 'les informations de Rayman ne sont pas coupées');
      assert.ok(raymanLayout.card.left >= -1 && raymanLayout.card.right <= width + 1, 'la carte reste dans la fenêtre');
      assert.ok(raymanLayout.card.width >= 44 && raymanLayout.card.height >= 44, 'la carte entière est une cible tactile');
      assert.ok(raymanLayout.score.left >= raymanLayout.image.left - 1 && raymanLayout.score.right <= raymanLayout.image.right + 1
        && raymanLayout.score.top >= raymanLayout.image.top - 1 && raymanLayout.score.bottom <= raymanLayout.image.bottom + 1,
      'la note reste dans le visuel');
      const zeldaImageBox = await zeldaCard.locator('.written-review-image').boundingBox();
      assert.ok(Math.abs(zeldaImageBox.width - raymanLayout.image.width) < 2, 'même largeur pour Rayman et Zelda');
      for (const selector of ['#short-review', '#dossiers-tests', '#reels-tests']) {
        assert.equal(await page.locator(selector).count(), 1, `${selector} reste disponible`);
      }
      assert.equal(await page.locator('#short-review iframe[src*="WpurJcfnHHs"]').count(), 1, 'le Short reste distinct');
      assert.equal(await page.locator('#black-flag iframe[src*="0e5yXxfchLA"]').count(), 1, 'le dossier Black Flag reste présent');
      assert.equal(await page.locator('#tcl-c6k iframe[src*="-kgkZrP5LrI"]').count(), 1, 'le dossier TCL reste présent');

      // La modale doit mettre en pause un lecteur déjà présent sur la page.
      const shortPlayer = await (await page.locator('#short-review iframe').elementHandle()).contentFrame();
      await shortPlayer.waitForFunction(() => Array.isArray(window.__ytCommands), null, { polling: 100 });
      await shortPlayer.evaluate(() => { window.__ytCommands.length = 0; });
      const blackCard = page.locator('#black-flag-resynced-video');
      const blackPoster = blackCard.locator('.video-review-card-poster');
      const blackAction = blackCard.locator('.video-review-card-action');
      const directLink = blackCard.locator('.video-review-card-youtube');
      await blackCard.scrollIntoViewIfNeeded();
      await blackPoster.waitFor({ state: 'visible' });
      if (test.blackThumbnail === 'offline') {
        await blackPoster.locator('.video-thumb-fallback').waitFor({ state: 'visible' });
        assert.deepEqual([...new Set(blackThumbRequests)], blackFlagThumbChain, 'repli graphique si toutes les miniatures Black Flag échouent');
      } else {
        const expectedThumb = blackFlagThumbChain[test.blackThumbnail === 'next-quality' ? 1 : 0];
        await page.waitForFunction((src) => {
          const image = document.querySelector('#black-flag-resynced-video .video-review-card-poster img');
          return image?.src === src && image.complete && image.naturalWidth > 0;
        }, expectedThumb);
        assert.deepEqual([...new Set(blackThumbRequests)], blackFlagThumbChain.slice(0, test.blackThumbnail === 'next-quality' ? 2 : 1));
      }
      assert.match(await blackCard.locator('h2').innerText(), /Assassin’s Creed Black Flag Resynced/);
      assert.match(await blackCard.locator('p').innerText(), expected[lang].card);
      assert.match(await blackCard.locator('.written-review-kicker').innerText(), expected[lang].video);
      assert.equal((await blackCard.locator('.written-review-score strong').innerText()).replace(/\s/g, ''), `${expected[lang].score}/10`);
      assert.match(await blackPoster.getAttribute('aria-label'), expected[lang].play);
      assert.equal(await blackPoster.getAttribute('aria-haspopup'), 'dialog');
      assert.match(await directLink.innerText(), expected[lang].youtube);
      assert.equal(await directLink.getAttribute('href'), 'https://www.youtube.com/watch?v=0e5yXxfchLA');
      assert.equal(await blackCard.locator('iframe').count(), 0, 'la carte ne charge le lecteur qu’au clic');
      const cardLayout = await blackCard.evaluate((element) => {
        const outside = [...element.querySelectorAll('h2, p, .written-review-meta, button, a')]
          .filter((node) => node.scrollWidth > node.clientWidth + 2 || node.scrollHeight > node.clientHeight + 2)
          .map((node) => node.className || node.tagName);
        return { outside, overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
      });
      assert.deepEqual(cardLayout.outside, [], 'aucun texte de la carte vidéo n’est coupé');
      assert.equal(cardLayout.overflow, false, 'la carte vidéo ne déborde pas');
      if (width <= 380) {
        const titleLines = await blackCard.locator('h2').evaluate((element) => element.clientHeight / parseFloat(getComputedStyle(element).lineHeight));
        assert.ok(titleLines < 3.2, 'le titre complet tient sur trois lignes au petit format');
      }
      if (width <= 450) {
        const badges = await blackCard.evaluate((element) => {
          const score = element.querySelector('.written-review-score').getBoundingClientRect().toJSON();
          const play = element.querySelector('.video-review-card-play').getBoundingClientRect().toJSON();
          const credit = element.querySelector('.written-review-image-credit').getBoundingClientRect().toJSON();
          const frame = element.querySelector('.written-review-image').getBoundingClientRect().toJSON();
          const overlaps = (a, b) => a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
          return { score, play, credit, frame, overlap: overlaps(score, play), creditOverlap: overlaps(credit, play) || overlaps(credit, score) };
        });
        assert.equal(badges.overlap, false, `la note ne masque pas le bouton de lecture sur téléphone : ${JSON.stringify(badges)}`);
        assert.equal(badges.creditOverlap, false, `le crédit reste lisible sur téléphone : ${JSON.stringify(badges)}`);
        assert.ok(badges.credit.left >= badges.frame.left && badges.credit.right <= badges.frame.right, `le crédit tient dans la vignette : ${JSON.stringify(badges)}`);
      }
      // Sur téléphone, la carte est réduite : le lien YouTube se trouve dans la fenêtre vidéo.
      const compactCard = await directLink.isHidden();
      assert.equal(compactCard, width <= 600, 'la carte réduite est réservée au téléphone');
      for (const control of compactCard ? [blackPoster, blackAction] : [blackPoster, blackAction, directLink]) {
        const box = await control.boundingBox();
        assert.ok(box.width >= 44 && box.height >= 44, 'les commandes de la carte restent tactiles');
      }

      // Les deux boutons ouvrent le même lecteur ; leur focus doit être rendu.
      const trigger = width === 768 || (width === 320 && lang === 'ar') ? blackAction : blackPoster;
      const previousOverflow = await page.evaluate(() => document.body.style.overflow);
      if (mobile) {
        await trigger.tap();
      } else {
        await trigger.focus();
        await page.keyboard.press('Enter');
      }
      const modal = page.locator('.video-modal');
      await modal.locator('iframe').waitFor();
      await page.waitForFunction(() => document.activeElement?.matches('.video-modal-close'));
      assert.equal(await modal.getAttribute('role'), 'dialog');
      assert.equal(await modal.getAttribute('aria-modal'), 'true');
      assert.match(await modal.getAttribute('aria-label'), expected[lang].video);
      assert.match(await modal.getAttribute('aria-label'), /Black Flag Resynced/);
      assert.match(await modal.locator('.video-modal-close').getAttribute('aria-label'), expected[lang].close);
      assert.equal(await page.evaluate(() => document.body.style.overflow), 'hidden');
      const blackEmbed = new URL(await modal.locator('iframe').getAttribute('src'));
      assert.equal(blackEmbed.pathname, '/embed/0e5yXxfchLA');
      assert.equal(blackEmbed.searchParams.has('start'), false);
      assert.equal(blackEmbed.searchParams.get('autoplay'), '1');
      assert.equal(blackEmbed.searchParams.get('enablejsapi'), '1');
      assert.equal(await modal.locator('a').getAttribute('href'), 'https://www.youtube.com/watch?v=0e5yXxfchLA');
      const modalPlayer = await (await modal.locator('iframe').elementHandle()).contentFrame();
      await modalPlayer.waitForFunction(() => Array.isArray(window.__ytCommands), null, { polling: 100 });
      await shortPlayer.waitForFunction(() => window.__ytCommands.some((command) => command?.func === 'pauseVideo'), null, { polling: 100 });
      assert.equal(await modalPlayer.evaluate(() => window.__ytCommands.some((command) => command?.func === 'pauseVideo')), false,
        'la pause des lecteurs précédents ne coupe pas le nouveau lecteur');
      // Mesurer les dimensions finales aussi quand l'animation est activée.
      await modal.locator('.video-modal-box').evaluate((box) => Promise.all(box.getAnimations().map((animation) => animation.finished.catch(() => {}))));
      const modalBox = await modal.locator('.video-modal-box').boundingBox();
      const modalPlayerBox = await modal.locator('.video-modal-player').boundingBox();
      const modalCloseBox = await modal.locator('.video-modal-close').boundingBox();
      assert.ok(modalBox.x >= 0 && modalBox.y >= 0 && modalBox.x + modalBox.width <= width + 1 && modalBox.y + modalBox.height <= height + 1,
        'la modale tient dans le viewport');
      assert.ok(modalPlayerBox.width >= 200 && modalPlayerBox.height >= 200, `lecteur Black Flag utilisable (${modalPlayerBox.width}×${modalPlayerBox.height})`);
      assert.ok(modalPlayerBox.x >= modalBox.x - 1 && modalPlayerBox.x + modalPlayerBox.width <= modalBox.x + modalBox.width + 1,
        `le lecteur tient dans la modale (${JSON.stringify({ modalBox, modalPlayerBox })})`);
      assert.ok(modalCloseBox.y >= 0 && modalCloseBox.y + modalCloseBox.height <= height, 'bouton de fermeture visible');
      assert.ok(modalCloseBox.width >= 44 && modalCloseBox.height >= 44, 'bouton de fermeture tactile');
      const contrast = await modal.evaluate((element) => {
        const rgb = (color) => color.match(/[\d.]+/g).slice(0, 3).map((value) => {
          const v = Number(value) / 255;
          return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
        });
        const luminance = (color) => {
          const [r, g, b] = rgb(color);
          return 0.2126 * r + 0.7152 * g + 0.0722 * b;
        };
        const foreground = luminance(getComputedStyle(element.querySelector('.video-modal-head strong')).color);
        const background = luminance(getComputedStyle(element.querySelector('.video-modal-box')).backgroundColor);
        return (Math.max(foreground, background) + 0.05) / (Math.min(foreground, background) + 0.05);
      });
      assert.ok(contrast >= 4.5, `titre lisible dans la modale (${contrast.toFixed(2)}:1)`);
      await page.keyboard.press('Shift+Tab');
      assert.equal(await modal.locator('a').evaluate((element) => element === document.activeElement), true, 'Shift+Tab boucle dans la modale');
      await page.keyboard.press('Tab');
      assert.equal(await modal.locator('.video-modal-close').evaluate((element) => element === document.activeElement), true, 'Tab boucle dans la modale');
      if (width === 768) await modal.locator('.video-modal-close').click();
      else if (width === 844) await modal.click({ position: { x: 3, y: 3 } });
      else await page.keyboard.press('Escape');
      await modal.waitFor({ state: 'detached' });
      assert.equal(await page.evaluate(() => document.body.style.overflow), previousOverflow);
      assert.equal(await trigger.evaluate((element) => element === document.activeElement), true, 'la fermeture rend le focus au déclencheur');

      // Rayman se rejoint depuis la grille ; sa review vidéo reste dans l'article.
      await raymanCard.scrollIntoViewIfNeeded();
      if (mobile) await raymanCard.tap();
      else {
        await raymanCard.focus();
        await page.keyboard.press('Enter');
      }
      await page.waitForURL(`${address}${raymanHref}`);
      await page.waitForFunction(({ language, title, byline, lead }) => {
        const text = (selector) => document.querySelector(selector)?.textContent || '';
        return text('h1').startsWith(title) && text('.article-byline').includes(byline)
          && text('.article-lead').startsWith(lead)
          && (language === 'fr' || document.querySelector('.article-lang--translated'));
      }, { language: lang, ...raymanExpected[lang] });
      assert.equal((await page.locator('.review-score-card strong').innerText()).replace(/\s/g, ''), '9/10');
      assert.equal(await page.locator('.article-gallery-open').count(), 3, 'la galerie Rayman reste présente');
      assert.doesNotMatch(await page.locator('.article-layout-test').innerText(), /undefined/i);
      await page.locator('.article-cover img').evaluate((image) => image.decode());
      const raymanArticleLayout = await page.evaluate(() => {
        const cover = document.querySelector('.article-cover').getBoundingClientRect();
        const title = document.querySelector('.article-cover strong').getBoundingClientRect();
        const body = document.querySelector('.article-layout-test .article-body').getBoundingClientRect();
        const outside = [...document.querySelectorAll('.article-heading h1, .article-byline, .review-test-context, .article-body h2, .article-body > p')]
          .filter((node) => node.scrollWidth > node.clientWidth + 2).map((node) => node.textContent.trim().slice(0, 50));
        return { cover: cover.toJSON(), title: title.toJSON(), body: body.toJSON(), outside };
      });
      assert.ok(raymanArticleLayout.cover.left >= -1 && raymanArticleLayout.cover.right <= width + 1, 'la couverture Rayman reste dans la fenêtre');
      assert.ok(raymanArticleLayout.title.left >= raymanArticleLayout.cover.left - 1
        && raymanArticleLayout.title.right <= raymanArticleLayout.cover.right + 1, 'le titre de la couverture reste visible');
      assert.ok(raymanArticleLayout.body.left >= -1 && raymanArticleLayout.body.right <= width + 1, 'le corps Rayman reste dans la fenêtre');
      assert.deepEqual(raymanArticleLayout.outside, [], 'le texte Rayman ne déborde pas');

      const articleVideo = page.locator('#review-video');
      const articlePoster = articleVideo.locator('.review-video-poster');
      await articlePoster.scrollIntoViewIfNeeded();
      await articlePoster.waitFor({ state: 'visible' });
      if (test.thumbnail === 'offline') {
        await articlePoster.locator('.video-thumb-fallback').waitFor({ state: 'attached' });
        assert.equal(await articlePoster.locator('img').count(), 0);
        assert.equal(await articlePoster.locator('.video-thumb-fallback').isVisible(), false, 'le repli YouTube ne masque pas le visuel Ubisoft');
        assert.deepEqual([...new Set(thumbRequests)], thumbChain, 'toutes les qualités YouTube sont essayées avant le repli');
      } else {
        const expectedThumb = thumbChain[test.thumbnail === 'next-quality' ? 1 : 0];
        await page.waitForFunction((src) => {
          const image = document.querySelector('#review-video .review-video-poster img');
          return image?.src === src && image.complete && image.naturalWidth > 0;
        }, expectedThumb);
        await articlePoster.locator('img').evaluate((image) => image.decode());
        assert.deepEqual([...new Set(thumbRequests)], thumbChain.slice(0, test.thumbnail === 'next-quality' ? 2 : 1));
      }
      const fallbackImage = await articlePoster.evaluate(async (button) => {
        const match = getComputedStyle(button).backgroundImage.match(/^url\(["']?(.*?)["']?\)$/);
        if (!match) return '';
        const image = new Image();
        image.src = match[1];
        await image.decode();
        return image.src;
      });
      assert.ok(fallbackImage.endsWith('/reviews/rayman-legends-retold.webp'), 'le visuel Ubisoft reste disponible en repli');
      if (width === 1440) {
        // Deux erreurs tardives pour la même source ne doivent pas sauter une qualité.
        await articlePoster.locator('img').evaluate((image) => {
          image.dispatchEvent(new Event('error'));
          image.dispatchEvent(new Event('error'));
        });
        await page.waitForFunction((src) => {
          const image = document.querySelector('#review-video .review-video-poster img');
          return image?.src === src && image.complete && image.naturalWidth > 0;
        }, thumbChain[1]);
        assert.deepEqual([...new Set(thumbRequests)], thumbChain.slice(0, 2), 'une seule descente pour deux erreurs de la même source');
      }
      assert.equal(await articleVideo.locator('iframe').count(), 0, 'pas de chargement YouTube avant le clic');
      assert.match(await articlePoster.getAttribute('aria-label'), expected[lang].play);
      assert.doesNotMatch(await articleVideo.innerText(), /1:53/);
      assert.doesNotMatch(await articleVideo.innerText(), expected[lang].start);
      assert.doesNotMatch(await articlePoster.getAttribute('aria-label'), /1:53/);
      const posterBox = await articlePoster.boundingBox();
      assert.ok(posterBox.width >= 44 && posterBox.height >= 44, 'bouton de lecture tactile');
      assert.ok(Math.abs(posterBox.width / posterBox.height - 16 / 9) < .03, 'aperçu au format paysage');
      const youtubeLinks = await articleVideo.locator('.review-video-links a').evaluateAll((links) => links.map((link) => ({
        url: link.href, target: link.target, rel: link.rel,
      })));
      assert.equal(youtubeLinks.length, 1, 'un seul lien Rayman, vers le début');
      const full = new URL(youtubeLinks[0].url);
      assert.equal(full.searchParams.get('v'), 'TeSl9ltABP8');
      assert.equal(full.searchParams.has('t'), false);
      assert.equal(full.searchParams.has('start'), false);
      assert.match(await articleVideo.locator('.review-video-links').innerText(), expected[lang].full);
      assert.ok(youtubeLinks.every((link) => link.target === '_blank' && link.rel.includes('noopener')));

      // La bande-annonce Ubisoft est distincte ; l'activation de la review
      // doit la mettre en pause sans interrompre le nouveau lecteur.
      const trailer = page.locator('.article-video--trailer iframe[src*="w3JsAX5cuho"]');
      assert.equal(await trailer.count(), 1);
      await trailer.scrollIntoViewIfNeeded();
      const trailerPlayer = await (await trailer.elementHandle()).contentFrame();
      await trailerPlayer.waitForFunction(() => Array.isArray(window.__ytCommands), null, { polling: 100 });
      await trailerPlayer.evaluate(() => { window.__ytCommands.length = 0; });
      await articlePoster.scrollIntoViewIfNeeded();
      if (mobile) await articlePoster.tap();
      else {
        await articlePoster.focus();
        await page.keyboard.press('Enter');
      }
      await articleVideo.locator('iframe').waitFor();
      await page.waitForFunction(() => document.activeElement?.matches('#review-video iframe'));
      const articleEmbed = new URL(await articleVideo.locator('iframe').getAttribute('src'));
      assert.equal(articleEmbed.pathname, '/embed/TeSl9ltABP8');
      assert.equal(articleEmbed.searchParams.has('start'), false, 'le lecteur de l’article démarre au début');
      assert.equal(articleEmbed.searchParams.get('autoplay'), '1');
      assert.equal(articleEmbed.searchParams.get('enablejsapi'), '1');
      await trailerPlayer.waitForFunction(() => window.__ytCommands.some((command) => command?.func === 'pauseVideo'), null, { polling: 100 });
      const raymanPlayer = await (await articleVideo.locator('iframe').elementHandle()).contentFrame();
      await raymanPlayer.waitForFunction(() => Array.isArray(window.__ytCommands), null, { polling: 100 });
      assert.equal(await raymanPlayer.evaluate(() => window.__ytCommands.some((command) => command?.func === 'pauseVideo')), false,
        'le nouveau lecteur Rayman ne se met pas lui-même en pause');
      // Le focus peut déclencher un défilement doux : attendre que les
      // commandes soient visibles et effectivement accessibles au toucher.
      await page.waitForFunction(() => {
        const node = document.querySelector('#review-video .review-video-frame');
        if (!node) return false;
        const r = node.getBoundingClientRect();
        const x = r.left + r.width / 2;
        const y = r.top + r.height / 2;
        return x >= 0 && x < innerWidth && y >= 0 && y < innerHeight
          && document.elementFromPoint(x, y) === node.querySelector('iframe');
      }, null, { timeout: 5000 });
      const playerBox = await articleVideo.locator('iframe').boundingBox();
      assert.ok(playerBox.width >= 200 && playerBox.height >= 200, `lecteur Rayman utilisable (${playerBox.width}×${playerBox.height})`);
      assert.ok(playerBox.x >= 0 && playerBox.x + playerBox.width <= width + 1, 'tout le lecteur reste dans la fenêtre');
      assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1), true);

      // La galerie de cet article met aussi en pause la review qui vient de jouer.
      const raymanGalleryTrigger = page.locator('.article-gallery-open').first();
      await raymanGalleryTrigger.scrollIntoViewIfNeeded();
      await raymanPlayer.evaluate(() => { window.__ytCommands.length = 0; });
      if (mobile) await raymanGalleryTrigger.tap(); else await raymanGalleryTrigger.click();
      await page.locator('.article-lightbox[role="dialog"]').waitFor();
      await raymanPlayer.waitForFunction(() => window.__ytCommands.some((command) => command?.func === 'pauseVideo'), null, { polling: 100 });
      await page.keyboard.press('Escape');
      await page.locator('.article-lightbox').waitFor({ state: 'detached' });
      assert.equal(await raymanGalleryTrigger.evaluate((element) => element === document.activeElement), true);

      // Le test se rejoint depuis sa carte, avec sa note et son texte complet
      // dans les trois langues, sans débordement mobile.
      await page.goto(`${address}${base}reviews`, { waitUntil: 'domcontentloaded' });
      const openZelda = page.locator(`.written-review-link[href="${zeldaHref}"]`);
      await openZelda.scrollIntoViewIfNeeded();
      if (mobile) await openZelda.tap();
      else {
        await openZelda.focus();
        await page.keyboard.press('Enter');
      }
      await page.waitForURL(`${address}${zeldaHref}`);
      await page.waitForFunction(({ language, title, byline, lead, verdict }) => {
        const text = (selector) => document.querySelector(selector)?.textContent || '';
        return text('h1').startsWith(title) && text('.article-byline').includes(byline)
          && text('.article-lead').startsWith(lead) && text('.review-verdict-body p').startsWith(verdict)
          && (language === 'fr' || document.querySelector('.article-lang--translated'));
      }, { language: lang, ...zeldaExpected[lang] });
      const articleScore = page.locator('.review-score-card-is-hit');
      assert.equal(await articleScore.count(), 1);
      assert.equal((await articleScore.locator('strong').innerText()).replace(/\s/g, ''), '9/10');
      assert.match(await page.locator('.aside-card .aside-kicker').innerText(), /9\s*\/\s*10/);
      const socialLauncher = page.locator('.social-launcher');
      if (await articleScore.evaluate((element) => getComputedStyle(element).position === 'fixed')) {
        assert.equal(await socialLauncher.isVisible(), true, 'le lanceur social reste visible sur mobile');
        const scoreBox = await articleScore.boundingBox();
        const launcherBox = await socialLauncher.boundingBox();
        const overlap = scoreBox.x < launcherBox.x + launcherBox.width && scoreBox.x + scoreBox.width > launcherBox.x
          && scoreBox.y < launcherBox.y + launcherBox.height && scoreBox.y + scoreBox.height > launcherBox.y;
        assert.equal(overlap, false, 'la note mobile ne doit pas être masquée par le lanceur Let’s Talk');
      }
      assert.doesNotMatch(await page.locator('.article-layout-test').innerText(), /undefined/i);
      assert.ok((await page.locator('.review-test-context').innerText()).includes(zeldaExpected[lang].note));
      assert.ok((await page.locator('.review-test-context a').getAttribute('href')).startsWith('https://www.nintendo.com/au/'));
      assert.equal(await page.locator('.pc-pros li').count(), 5);
      assert.equal(await page.locator('.pc-cons li').count(), 3);
      assert.equal(await page.locator('.article-gallery-open').count(), 3);
      assert.equal(await page.locator('.article-video iframe[src*="8v8eDMh1o3g"]').count(), 1, 'présentation officielle Nintendo');
      await page.waitForFunction(() => document.querySelector('.article-cover img')?.naturalWidth > 0);
      await page.waitForFunction(() => document.querySelector('meta[name="author"]')?.content === 'Bakuryuu');
      const zeldaLayout = await page.evaluate(() => {
        const cover = document.querySelector('.article-cover').getBoundingClientRect();
        const coverTitle = document.querySelector('.article-cover strong').getBoundingClientRect();
        const textOverflow = [...document.querySelectorAll('.article-heading h1, .article-byline, .review-test-context, .article-body h2, .article-aside-test strong')]
          .filter((node) => node.scrollWidth > node.clientWidth + 2).map((node) => node.textContent.trim().slice(0, 60));
        return {
          overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          titleFits: coverTitle.left >= cover.left - 1 && coverTitle.right <= cover.right + 1,
          textOverflow,
        };
      });
      assert.equal(zeldaLayout.overflow, false, 'le test Zelda ne déborde pas horizontalement');
      assert.equal(zeldaLayout.titleFits, true, 'le titre du visuel reste lisible en RTL');
      assert.deepEqual(zeldaLayout.textOverflow, [], 'aucun texte du test ne déborde');
      const galleryTrigger = page.locator('.article-gallery-open').first();
      await galleryTrigger.scrollIntoViewIfNeeded();
      await page.waitForFunction(() => document.querySelector('.article-gallery-open img')?.naturalWidth > 0);
      if (mobile) await galleryTrigger.tap();
      else {
        await galleryTrigger.focus();
        await page.keyboard.press('Enter');
      }
      await page.locator('.article-lightbox[role="dialog"]').waitFor();
      assert.match(await page.locator('.article-lightbox-count').innerText(), /01\s*\/\s*03/);
      await page.keyboard.press('ArrowRight');
      assert.match(await page.locator('.article-lightbox-count').innerText(), /02\s*\/\s*03/);
      await page.keyboard.press('Escape');
      await page.locator('.article-lightbox').waitFor({ state: 'detached' });
      assert.equal(await galleryTrigger.evaluate((element) => element === document.activeElement), true, 'la galerie rend le focus');

      // Ouvrir GTA depuis la une et attendre le chargement réel du corps et du
      // SEO localisés : aucun repli français ni date de test inventée ; note confirmée à 9/10.
      await page.goto(`${address}${base}reviews`, { waitUntil: 'domcontentloaded' });
      const openGta = page.locator(`.featured-written-review-link[href="${gtaHref}"]`);
      await openGta.scrollIntoViewIfNeeded();
      if (mobile) await openGta.tap();
      else {
        await openGta.focus();
        await page.keyboard.press('Enter');
      }
      await page.waitForURL(`${address}${gtaHref}`);
      await page.waitForFunction(({ language, title, byline, lead, signature, seo }) => {
        const text = (selector) => document.querySelector(selector)?.textContent || '';
        return text('h1').startsWith(title) && text('.article-byline').includes(byline)
          && text('.article-lead').startsWith(lead) && text('.article-body').includes(signature)
          && document.querySelector('meta[name="description"]')?.content.includes(seo)
          && (language === 'fr' || document.querySelector('.article-lang--translated'));
      }, { language: lang, ...gtaExpected[lang] });
      assert.equal(await page.locator('.review-score-card strong').innerText(), '9/10');
      assert.equal(await page.locator('.review-score-card em, .aside-card > strong').count(), 0, 'aucun titre à côté de la note');
      const gtaScore = page.locator('.review-score-card--number-only');
      assert.equal(await gtaScore.count(), 1);
      const gtaScoreLayout = await gtaScore.evaluate((element) => {
        const label = element.querySelector('span');
        const rect = element.getBoundingClientRect();
        return { position: getComputedStyle(element).position, pointerEvents: getComputedStyle(element).pointerEvents,
          width: rect.width, label: label.textContent, labelWidth: label.getBoundingClientRect().width };
      });
      assert.ok(gtaScoreLayout.label.trim(), 'le libellé de la note reste accessible');
      if (gtaScoreLayout.position === 'fixed') {
        assert.ok(gtaScoreLayout.width <= 100, 'la note flottante ne masque pas une grande partie du texte');
        assert.equal(gtaScoreLayout.labelWidth, 1, 'le libellé reste présent mais masqué visuellement');
        assert.equal(gtaScoreLayout.pointerEvents, 'none', 'la pastille ne bloque pas les images derrière elle');
      }
      assert.equal(await page.locator('.article-aside-test--unscored').count(), 0);
      assert.match(await page.locator('.aside-card .aside-kicker').innerText(), /9\/10/);
      assert.ok((await page.locator('.aside-card p').innerText()).includes(gtaExpected[lang].verdict));
      const gtaContext = await page.locator('.review-test-context').innerText();
      assert.match(gtaContext, /Digital Foundry/);
      assert.doesNotMatch(gtaContext, gtaCorrections[lang].removedContext);
      assert.doesNotMatch(await page.locator('.article-layout-test').innerText(), gtaCorrections[lang].removedScore);
      assert.equal(await page.locator('.article-body > h2').count(), 10, 'les dix parties du texte sont visibles');
      assert.equal((await page.locator('.article-body > h2').nth(1).textContent()).replace(/\s+/g, ' ').trim(), gtaCorrections[lang].heading);
      assert.ok((await page.locator('.article-body > p').allTextContents()).some((text) => text.trim() === '9/10'), 'la conclusion ne conserve que la note');
      assert.equal(await page.locator('.pc-pros li').count(), 5);
      assert.equal(await page.locator('.pc-pros li').last().innerText(), gtaCorrections[lang].pro);
      assert.equal(await page.locator('.pc-cons li').count(), 3);
      assert.equal(await page.locator('.pc-cons li').first().innerText(), gtaCorrections[lang].con);
      assert.equal(await page.locator('.article-gallery-open').count(), 8);
      assert.deepEqual(await page.locator('.article-gallery-item figcaption').allTextContents(), gtaCorrections[lang].captions);
      const gtaImagePositions = await page.locator('.article-body').evaluate((body) => {
        let paragraph = -1;
        const positions = [];
        for (const child of body.children) {
          if (child.matches('p:not(.article-lead):not(.review-source-attribution)')) paragraph++;
          if (child.matches('figure.article-gallery-inline')) positions.push(paragraph);
        }
        return positions;
      });
      assert.deepEqual(gtaImagePositions, [3, 7, 11, 15, 18, 22, 26, 29], 'les images restent dans l’ordre au fil de la lecture');
      const vehiclePlacement = await page.locator('.article-body').evaluate((body) => {
        const figure = body.querySelector('img[src$="/screenshots/gta-6-technique/vehicules-vice-city.webp"]')
          ?.closest('figure.article-gallery-inline');
        const headings = [...body.querySelectorAll(':scope > h2')];
        let previousHeading = figure?.previousElementSibling;
        while (previousHeading && !previousHeading.matches('h2')) previousHeading = previousHeading.previousElementSibling;
        return {
          section: headings.indexOf(previousHeading),
          afterParagraph: figure?.previousElementSibling?.tagName === 'P',
          beforeConclusion: figure?.nextElementSibling === headings[9],
        };
      });
      assert.deepEqual(vehiclePlacement, { section: 8, afterParagraph: true, beforeConclusion: true },
        'le visuel des véhicules suit la partie 8 et précède immédiatement la conclusion');
      assert.ok((await page.locator('.article-gallery-credit').innerText()).includes(gtaExpected[lang].credit));
      assert.equal(await page.locator('.article-gallery-credit a').getAttribute('href'), 'https://www.rockstargames.com/VI/media/screenshots');
      assert.doesNotMatch(await page.locator('.article-layout-test').innerText(), /undefined/i);
      const gtaCoverImage = page.locator('.article-cover img');
      await gtaCoverImage.evaluate((image) => image.decode());
      assert.ok((await gtaCoverImage.getAttribute('src')).endsWith(gtaImage));
      assert.equal(await gtaCoverImage.getAttribute('alt'), gtaVisual[lang].alt);
      assert.equal(await page.locator('.review-hero-image-credit').innerText(), gtaVisual[lang].credit);
      await page.waitForFunction(() => document.querySelector('meta[name="author"]')?.content === 'Chaft');
      const seo = await page.evaluate(() => {
        const graph = JSON.parse(document.querySelector('#seo-jsonld').textContent)['@graph'];
        const article = graph.find((node) => node['@type'] === 'NewsArticle');
        const review = graph.find((node) => node['@type'] === 'Review');
        return { rating: review?.reviewRating?.ratingValue, item: review?.itemReviewed?.name, title: document.title, description: document.querySelector('meta[name="description"]').content,
          image: document.querySelector('meta[property="og:image"]').content,
          imageAlt: document.querySelector('meta[property="og:image:alt"]').content,
          published: article.datePublished, language: article.inLanguage, author: article.author.name };
      });
      assert.match(seo.title, /GTA 6/i);
      assert.ok(seo.image.endsWith(gtaImage));
      assert.equal(seo.imageAlt, gtaVisual[lang].alt);
      assert.match(seo.description, /9\s*\/\s*10/);
      assert.equal(seo.rating, 9);
      assert.equal(seo.item, 'Grand Theft Auto VI');
      assert.equal(seo.published, undefined, 'pas de date GTA inventée dans les métadonnées');
      assert.equal(seo.language, lang);
      assert.equal(seo.author, 'Chaft');
      const gtaLayout = await page.evaluate(() => {
        const hero = document.querySelector('.article-hero').getBoundingClientRect();
        const cover = document.querySelector('.article-cover').getBoundingClientRect();
        const coverTitle = document.querySelector('.article-cover strong').getBoundingClientRect();
        const textOverflow = [...document.querySelectorAll('.article-heading h1, .article-byline, .review-test-context, .article-body h2, .article-aside-test strong')]
          .filter((node) => node.scrollWidth > node.clientWidth + 2).map((node) => node.textContent.trim().slice(0, 60));
        // Une ponctuation française ne doit pas se retrouver seule en début de
        // ligne, même après un changement de taille ou d'orientation d'écran.
        const orphanedPunctuation = [];
        if (document.documentElement.lang === 'fr') {
          for (const element of document.querySelectorAll('.article-heading h1 em, .article-body > h2')) {
            const node = element.firstChild;
            if (!node || node.nodeType !== Node.TEXT_NODE) continue;
            const value = node.textContent;
            for (let i = 1; i < value.length; i++) {
              if (!'?:;!'.includes(value[i])) continue;
              let previous = i - 1;
              while (previous >= 0 && /\s/.test(value[previous])) previous--;
              if (previous < 0) continue;
              const rect = (index) => {
                const range = document.createRange();
                range.setStart(node, index);
                range.setEnd(node, index + 1);
                return range.getBoundingClientRect();
              };
              if (Math.abs(rect(i).top - rect(previous).top) > 2) orphanedPunctuation.push(value);
            }
          }
        }
        return { overflow: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
          coverFits: cover.left >= hero.left - 1 && cover.right <= hero.right + 1,
          titleFits: coverTitle.left >= cover.left - 1 && coverTitle.right <= cover.right + 1, textOverflow, orphanedPunctuation };
      });
      assert.equal(gtaLayout.overflow, false, 'le test GTA ne déborde pas horizontalement');
      assert.equal(gtaLayout.coverFits, true, 'la couverture GTA reste entièrement dans sa colonne');
      assert.equal(gtaLayout.titleFits, true, 'le titre du visuel GTA reste lisible');
      assert.deepEqual(gtaLayout.textOverflow, [], 'aucun texte du test GTA ne déborde');
      assert.deepEqual(gtaLayout.orphanedPunctuation, [], 'la ponctuation reste avec le mot précédent');
      const gtaImageNames = ['vice-city', 'port-gellhorn', 'leonida-keys', 'grassrivers', 'vice-city-habitants', 'ambrosia', 'mount-kalaga', 'vehicules-vice-city'];
      const gtaAlts = [];
      for (const [i, name] of gtaImageNames.entries()) {
        const image = page.locator('.article-gallery-open img').nth(i);
        await image.scrollIntoViewIfNeeded();
        assert.ok((await image.getAttribute('src')).endsWith(`/screenshots/gta-6-technique/${name}.webp`));
        await image.evaluate((node) => node.decode());
        assert.ok(await image.evaluate((node) => node.naturalWidth >= 1440), `image ${name} chargée`);
        gtaAlts.push(await image.getAttribute('alt'));
      }
      const gtaGalleryTrigger = page.locator('.article-gallery-open').first();
      await gtaGalleryTrigger.scrollIntoViewIfNeeded();
      if (mobile) await gtaGalleryTrigger.tap();
      else {
        await gtaGalleryTrigger.focus();
        await page.keyboard.press('Enter');
      }
      await page.locator('.article-lightbox[role="dialog"]').waitFor();
      assert.match(await page.locator('.article-lightbox-count').innerText(), /01\s*\/\s*08/);
      for (let i = 1; i < gtaImageNames.length; i++) {
        await page.keyboard.press('ArrowRight');
        assert.equal(await page.locator('.article-lightbox-count').innerText(), `${String(i + 1).padStart(2, '0')} / 08`);
        assert.equal(await page.locator('.article-lightbox-caption').textContent(), gtaCorrections[lang].captions[i]);
        assert.equal(await page.locator('.article-lightbox-stage img').getAttribute('alt'), gtaAlts[i]);
      }
      await page.keyboard.press('Home');
      assert.match(await page.locator('.article-lightbox-count').innerText(), /01\s*\/\s*08/);
      await page.keyboard.press('End');
      assert.match(await page.locator('.article-lightbox-count').innerText(), /08\s*\/\s*08/);
      await page.keyboard.press('Escape');
      await page.locator('.article-lightbox').waitFor({ state: 'detached' });
      assert.equal(await gtaGalleryTrigger.evaluate((element) => element === document.activeElement), true, 'la galerie GTA rend le focus');

      // Contrôles complémentaires sur un écran par langue : archives attribuées,
      // route Onimusha dédiée et chargement réel des trois nouvelles traductions.
      const checkMore = (lang === 'fr' && width === 1440) || (lang === 'en' && width === 320) || (lang === 'ar' && width === 390);
      if (checkMore) {
        await page.goto(`${address}${base}reviews/onimusha`, { waitUntil: 'domcontentloaded' });
        await page.locator('.review-source-attribution a').waitFor();
        assert.match(await page.locator('.review-source-attribution a').getAttribute('href'), /^https:\/\/news\.instant-gaming\.com\//);
        assert.match(await page.locator('.review-score-card span').innerText(), /OPENCRITIC/i);
        assert.equal(await page.locator('.article-gallery-inline').count(), 3);
        assert.equal(await page.locator('.article-pullquote').count(), 1);
        assert.match(await page.locator('.article-gallery-credit a').getAttribute('href'), /^https:\/\/news\.xbox\.com\/pt-br\/2026\/06\/12\//);
        assert.match(await page.locator('.article-gallery-credit').innerText(), /Capcom/);
        const onimushaGallery = page.locator('.article-gallery-open').nth(1);
        await onimushaGallery.scrollIntoViewIfNeeded();
        await onimushaGallery.locator('img').evaluate((image) => image.decode());
        if (mobile) await onimushaGallery.tap(); else await onimushaGallery.click();
        assert.match(await page.locator('.article-lightbox-count').innerText(), /02\s*\/\s*03/);
        await page.keyboard.press('ArrowRight');
        assert.match(await page.locator('.article-lightbox-count').innerText(), /03\s*\/\s*03/);
        await page.keyboard.press('Escape');
        assert.equal(await onimushaGallery.evaluate((element) => element === document.activeElement), true);

        await page.goto(`${address}${base}reviews/boomerang-x`, { waitUntil: 'domcontentloaded' });
        await page.locator('.review-source-attribution a').waitFor();
        assert.match(await page.locator('.review-source-attribution a').getAttribute('href'), /^https:\/\/www\.actugaming\.net\//);
        assert.match(await page.locator('.review-score-card span').innerText(), /NOTE DU TEST CITÉ/);
        assert.equal(await page.locator('.article-gallery-inline').count(), 3);
        assert.doesNotMatch(await page.locator('.article-video-badge').innerText(), /officiel|official|رسمي/i, 'une vidéo de presse ne se dit pas officielle');
        const archiveGallery = page.locator('.article-gallery-open').nth(2);
        await archiveGallery.scrollIntoViewIfNeeded();
        await archiveGallery.locator('img').evaluate((image) => image.decode());
        if (mobile) await archiveGallery.tap(); else await archiveGallery.click();
        assert.match(await page.locator('.article-lightbox-count').innerText(), /03\s*\/\s*03/);
        await page.keyboard.press('Home');
        assert.match(await page.locator('.article-lightbox-count').innerText(), /01\s*\/\s*03/);
        await page.keyboard.press('Escape');
        assert.equal(await archiveGallery.evaluate((element) => element === document.activeElement), true);

        if (lang !== 'fr') {
          const leads = lang === 'en'
            ? ['Imagine a blend of', 'Do you like fighter jets', 'I will be honest']
            : ['تخيلوا مزيجًا', 'هل تحبون المقاتلات', 'سأكون صريحًا'];
          for (const [index, slug] of ['phantom-blade-zero', 'ace-combat-8-wings-of-theve', 'call-of-duty-modern-warfare-4'].entries()) {
            await page.goto(`${address}${base}reviews/${slug}`, { waitUntil: 'domcontentloaded' });
            await page.waitForFunction((lead) => document.querySelector('.article-lead')?.textContent.startsWith(lead), leads[index]);
            assert.equal(await page.locator('.article-lang--translated').count(), 1, `${lang} / ${slug} : traduction chargée`);
            assert.equal(await page.locator('.article-gallery-inline').count(), 3);
            assert.equal(await page.locator('.article-gallery-credit').count(), 1);
            const noOverflow = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
            assert.equal(noOverflow, true, `${lang} / ${slug} : pas de débordement`);
          }
        }
      }

      await page.goto(`${address}${base}actus`, { waitUntil: 'domcontentloaded' });
      await page.locator('.actus-card').first().waitFor();
      const rubriques = await page.locator('.actus-card').evaluateAll((links) => links.map((link) => link.getAttribute('href')));
      assert.deepEqual(rubriques, ['news', 'reviews', 'dossiers', 'dz-dev'].map((route) => `${base}${route}`));
      assert.equal(await page.locator('.video-review-feature').count(), 0, 'le bandeau ne reste pas sur Actus');
      assert.deepEqual(errors, [], 'aucune erreur JavaScript');
      console.log(`  OK ${width}×${height} ${lang.toUpperCase()} ${theme} : GTA et Zelda notés 9/10, Rayman, galerie et modale Black Flag`);
    } finally {
      await context.close();
    }
  }
} finally {
  await browser?.close();
  await server.close();
}
