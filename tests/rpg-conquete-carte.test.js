import test from 'node:test';
import assert from 'node:assert/strict';
import { RPG_CONQUETE_TOURS, RPG_STORY_TOURS } from '../src/games/rpgStoryTours.js';
import { resumeConquete } from '../src/games/rpgConqueteAccueil.js';
import { RPG_CONQUETE_LIEUX, RPG_CARTE_PEINTURE, RPG_CARTE_ZOOM_MAX, prochaineTourCarte, prerequisTourCarte, prerequisToursCarte, etatLieuConquete, zoomCarteBorne, cheminCarte, vueEnsembleCarte, largeurTourCarte, RPG_CARTE_LARGEUR, RPG_CARTE_HAUTEUR } from '../src/games/rpgConqueteCarte.js';

test('atlas : chaque tour sauvegardée possède un lieu distinct sur le fond de carte', () => {
  assert.deepEqual(Object.keys(RPG_CONQUETE_LIEUX).sort(), RPG_STORY_TOURS.map(t => t.id).sort());
  const positions = new Set();
  for (const tour of RPG_STORY_TOURS) {
    const lieu = RPG_CONQUETE_LIEUX[tour.id];
    assert.ok(lieu.x > 0 && lieu.x < 100 && lieu.y > 0 && lieu.y < 100);
    assert.ok(lieu.nom && lieu.region && lieu.couleur && lieu.type);
    positions.add(`${lieu.x},${lieu.y}`);
  }
  assert.equal(positions.size, RPG_STORY_TOURS.length);
});

test('atlas : états et prochaine ascension suivent la progression réelle sans la modifier', () => {
  const vide = resumeConquete({ etagesVaincus: [] }, {});
  assert.equal(etatLieuConquete(vide.tours[0]), 'disponible');
  assert.equal(etatLieuConquete(vide.tours[1]), 'verrouillee');
  assert.equal(prochaineTourCarte(vide.tours).tour.id, RPG_STORY_TOURS[0].id);
  const progression = { etagesVaincus: [...RPG_STORY_TOURS[0].etages.map(e => e.id), RPG_STORY_TOURS[1].etages[0].id] };
  const bilan = resumeConquete(progression, { toursPayees: [RPG_STORY_TOURS[0].id] });
  const avant = structuredClone(bilan);
  assert.equal(etatLieuConquete(bilan.tours[0]), 'conquise');
  assert.equal(etatLieuConquete(bilan.tours[1]), 'en-cours');
  assert.equal(prochaineTourCarte(bilan.tours).tour.id, RPG_STORY_TOURS[1].id);
  assert.deepEqual(bilan, avant);
  assert.equal(prochaineTourCarte([]), null);
});

test('l’expédition suit son prérequis explicite sans changer les chemins par objets de Bab El', () => {
  const tours = resumeConquete({ etagesVaincus: [] }, {}, RPG_CONQUETE_TOURS).tours;
  assert.equal(prerequisTourCarte(tours, 'tour-de-la-sylve')?.id, 'tour-des-souverains');
  assert.equal(prerequisTourCarte(tours, 'tour-des-predateurs')?.id, 'tour-de-la-sylve');
  assert.equal(prerequisTourCarte(tours, 'tour-des-colosses')?.id, 'tour-des-predateurs');
  assert.equal(prerequisTourCarte(tours, 'tour-absente'), null);
});

test('atlas : un chemin par objet demandé, carrefours compris', () => {
  const tours = resumeConquete({ etagesVaincus: [] }, {}).tours;
  assert.deepEqual(prerequisToursCarte(tours, tours[0].tour.id), []);
  for (const { tour, requis } of tours.slice(1)) {
    const prerequis = prerequisToursCarte(tours, tour.id);
    assert.ok(prerequis.length > 0);
    assert.deepEqual(prerequis.map((entree) => entree.tour.id), requis.map((objet) => objet.tourId));
    for (const entree of prerequis) {
      const chemin = cheminCarte(RPG_CONQUETE_LIEUX[entree.tour.id], RPG_CONQUETE_LIEUX[tour.id]);
      assert.match(chemin, /^M [\d.]+ [\d.]+ C /);
      assert.doesNotMatch(chemin, /NaN|undefined/);
    }
  }
  assert.deepEqual(prerequisToursCarte(tours, 'tour-absente'), []);
});

test('atlas : zoom borné à la vue d’ensemble et à la limite haute, même après pincements répétés', () => {
  for (const minimum of [.25, .5, .8, 1]) {
    assert.equal(zoomCarteBorne(-5, minimum), minimum);
    assert.equal(zoomCarteBorne(NaN, minimum), minimum);
    assert.equal(zoomCarteBorne(100, minimum), RPG_CARTE_ZOOM_MAX);
    assert.equal(zoomCarteBorne(1.5, minimum), 1.5);
  }
});

test('atlas : la vue d’ensemble montre les douze tours, du téléphone au grand écran', () => {
  for (const [largeur, hauteur] of [[1080, 810], [1540, 1080], [608, 390], [431, 375], [390, 312], [3000, 2160]]) {
    const vue = vueEnsembleCarte(largeur, hauteur), tour = largeurTourCarte(vue.zoom);
    for (const [id, lieu] of Object.entries(RPG_CONQUETE_LIEUX)) {
      const x = (lieu.x * RPG_CARTE_LARGEUR / 100 - vue.x) * vue.zoom + largeur / 2;
      const y = (lieu.y * RPG_CARTE_HAUTEUR / 100 - vue.y) * vue.zoom + hauteur / 2;
      assert.ok(x - tour / 2 >= 0 && x + tour / 2 <= largeur && y - tour * 1.06 >= 0 && y + tour * .15 <= hauteur, `${largeur}×${hauteur} : ${id} visible en entier`);
    }
  }
});

test('atlas : rendus fixes des douze maquettes intactes livrés en WebP', async () => {
  const { readFile, readdir } = await import('node:fs/promises');
  const dossier = new URL('../public/sablier-conquete/tours/', import.meta.url);
  assert.ok((await readdir(dossier)).length >= RPG_STORY_TOURS.length);
  for (const tour of RPG_STORY_TOURS) {
    const bytes = await readFile(new URL(`${tour.id}.webp`, dossier));
    assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
    assert.equal(bytes.toString('ascii', 8, 12), 'WEBP');
    assert.ok(bytes.length > 1000 && bytes.length < 60000, `${tour.id} : rendu non vide et léger`);
  }
  const source = await readFile(new URL('../src/games/RpgConqueteCarte.jsx', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /RpgStoryTowerPreview|mountStoryTowerScene|<canvas/);
  assert.match(source, /draggable="false"/);
});

test('atlas : une tour conquise garde sa maquette intacte sur la carte et dans la fiche', async () => {
  const { createServer } = await import('vite');
  const { default: React } = await import('react');
  const { renderToStaticMarkup } = await import('react-dom/server');
  const vite = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'silent' });
  try {
    const { default: Carte } = await vite.ssrLoadModule('/src/games/RpgConqueteCarte.jsx');
    const progression = { etagesVaincus: RPG_STORY_TOURS[0].etages.map(e => e.id) };
    const avant = structuredClone(progression);
    const html = renderToStaticMarkup(React.createElement(Carte, { bilan: resumeConquete(progression, {}), selection: RPG_STORY_TOURS[0].id }));
    const { JSDOM } = await import('jsdom');
    const dom = new JSDOM(html);
    try {
      const doc = dom.window.document;
      const repere = doc.querySelector('[data-conquete-selection="tour-des-listes"]');
      assert.ok(repere.classList.contains('is-conquise'));
      assert.equal(doc.querySelector('[data-tower-detruite="oui"]'), null);
      assert.equal(doc.querySelector('img[src*="-ruine"]'), null);
      assert.match(doc.querySelector('.rpg-atlas-fiche__etat').textContent, /Conquise/);
      assert.match(doc.querySelector('.rpg-atlas-fiche').textContent, /Revisiter la tour/);
      assert.match(repere.querySelector('img').getAttribute('src'), /tour-des-listes\.webp$/);
      assert.equal(repere.querySelector('img').getAttribute('src'), doc.querySelector('.rpg-atlas-fiche__visuel img').getAttribute('src'));
      assert.match(doc.querySelector('[data-conquete-selection="tour-du-souk"] img').getAttribute('src'), /tour-du-souk\.webp$/);
      assert.equal(doc.querySelectorAll('canvas').length, 0);
      assert.equal(doc.querySelectorAll('.rpg-atlas-monument').length, RPG_STORY_TOURS.length + 1);
      assert.deepEqual(progression, avant);
    } finally { dom.window.close(); }
  } finally { await vite.close(); }
});


test('atlas : la tour du Souk reste posée dans l’enceinte du marché peint', () => {
  const souk = RPG_CONQUETE_LIEUX['tour-du-souk'];
  // Enceinte du marché, relevée sur la peinture elle-même (en % de l'image).
  const x = (souk.x * RPG_CARTE_LARGEUR / 100 - RPG_CARTE_PEINTURE.x) / RPG_CARTE_PEINTURE.largeur * 100;
  const y = (souk.y * RPG_CARTE_HAUTEUR / 100 - RPG_CARTE_PEINTURE.y) / RPG_CARTE_PEINTURE.hauteur * 100;
  assert.ok(x > 19 && x < 40 && y > 59 && y < 79, `souk à ${x} ; ${y}`);
  assert.equal(souk.type, 'souk');
  // La peinture n'occupe qu'une zone du canevas élargi : comparer au repère
  // peint (36 %, 71 %) sans confondre ses coordonnées et celles du canevas.
  const xPeinture = (souk.x * RPG_CARTE_LARGEUR / 100 - RPG_CARTE_PEINTURE.x)
    / RPG_CARTE_PEINTURE.largeur * 100;
  const yPeinture = (souk.y * RPG_CARTE_HAUTEUR / 100 - RPG_CARTE_PEINTURE.y)
    / RPG_CARTE_PEINTURE.hauteur * 100;
  assert.ok(Math.abs(xPeinture - 36) < 0.1, `abscisse peinte : ${xPeinture}`);
  assert.ok(Math.abs(yPeinture - 71) < 0.2, `ordonnée peinte : ${yPeinture}`);
  // Les chemins aboutissent exactement au repère canevas, sans déplacer les lieux.
  const trajet = cheminCarte(RPG_CONQUETE_LIEUX['tour-des-listes'], souk);
  assert.ok(trajet.endsWith(`${souk.x * RPG_CARTE_LARGEUR / 100} ${souk.y * RPG_CARTE_HAUTEUR / 100}`));
});

test('atlas : la peinture de Bab El est livrée en 4K et garde les proportions du canevas', async () => {
  const { readFile, stat } = await import('node:fs/promises');
  const chemin = new URL('../public/sablier-conquete/carte-bab-el.webp', import.meta.url);
  const octets = await readFile(chemin);
  assert.equal(octets.toString('ascii', 0, 4), 'RIFF');
  assert.equal(octets.toString('ascii', 8, 16), 'WEBPVP8 ');
  // En-tête VP8 (peinture sans alpha) : largeur et hauteur tiennent sur 14 bits.
  assert.deepEqual([...octets.subarray(23, 26)], [0x9d, 0x01, 0x2a]);
  const [largeur, hauteur] = [octets.readUInt16LE(26) & 0x3fff, octets.readUInt16LE(28) & 0x3fff];
  assert.deepEqual([largeur, hauteur], [3840, 2576], 'peinture 4K exacte');
  assert.ok(Math.abs(largeur / hauteur - RPG_CARTE_PEINTURE.largeur / RPG_CARTE_PEINTURE.hauteur) < 0.002,
    'les proportions restent celles de la zone RPG_CARTE_PEINTURE : les 12 repères ne bougent pas');
  assert.ok((await stat(chemin)).size <= 1.6 * 1024 * 1024, 'peinture 4K sous le plafond de poids');
});
