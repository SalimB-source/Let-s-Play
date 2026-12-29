import test from 'node:test';
import assert from 'node:assert/strict';
import { cardById } from '../src/games/rpgCards.js';
import { conseilsBooster, sonRevelationBooster } from '../src/games/rpgBoosterConseils.js';

const detail = id => ({ id, carte: cardById(id), exemplaires: 1, remboursement: 0, doublon: false });

test('conseils : couleurs existantes, copie disponible, aucun doublon remboursé ni ajout au deck', () => {
  const details = [detail('chien-du-guet'), detail('tarek'), detail('djinn-de-la-fleche-ardente'), { ...detail('porteuse-de-cruches'), remboursement: 10 }];
  const decks = [{ id: 'sable', nom: 'Mes pistes', cardIds: ['scribe-de-la-liste'] }, { id: 'feu', nom: 'Mon brasier', cardIds: ['djinn-de-la-fleche-ardente'] }, { id: 'vide', cardIds: [] }];
  const avant = JSON.stringify(decks);
  const conseils = conseilsBooster(details, decks);
  assert.deepEqual(conseils.map(c => c.id), ['sable']);
  assert.deepEqual(conseils[0].cartes.map(c => c.id), ['chien-du-guet', 'tarek']);
  assert.equal(JSON.stringify(decks), avant);
  assert.deepEqual(conseilsBooster([], decks), []);
  assert.deepEqual(conseilsBooster(details, []), []);
});

test('sons : une seule signature selon la carte effectivement révélée, ou le meilleur gain du lot', () => {
  assert.equal(sonRevelationBooster([detail('chien-du-guet')]), 'card_draw');
  assert.equal(sonRevelationBooster([detail('tarek')]), 'victoire');
  assert.equal(sonRevelationBooster([detail('djinn-de-la-fleche-ardente')]), 'piece_or');
  assert.equal(sonRevelationBooster([detail('chien-du-guet'), detail('tarek')]), 'victoire');
});

test('révélation manuelle au choix, pas de fuite des cartes cachées, ni son en double', async () => {
  const { JSDOM } = await import('jsdom');
  const { createServer } = await import('vite');
  const React = await import('react');
  const { act } = React;
  const { createRoot } = await import('react-dom/client');
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  const avant = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  try {
    const { default: Booster } = await server.ssrLoadModule('/src/games/RpgBoosterOuverture.jsx');
    const cartes = ['chien-du-guet', 'chien-du-guet', 'chien-du-guet', 'djinn-de-la-fleche-ardente', 'tarek'].map(detail);
    const sons = [], visites = [];
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Booster, { ouverture: { cartes, nouvelles: 5 }, cardArt: () => '/carte.jpg', onPlaySfx: son => sons.push(son), decks: [{ id: 'sable', nom: 'Mes pistes', cardIds: ['scribe-de-la-liste'] }], onVoirDecks: id => visites.push(id) })));
    await act(async () => new Promise(resolve => setTimeout(resolve, 600)));
    assert.equal(document.querySelector('[data-souk-phase]').dataset.soukPhase, 'scelle', 'le sachet attend le geste du joueur');
    await act(async () => document.querySelector('[data-booster-dechirer]').click());
    for (const ms of [560, 460, 1340]) await act(async () => new Promise(resolve => setTimeout(resolve, ms)));
    assert.equal(document.querySelector('[data-souk-phase]').dataset.soukPhase, 'revelation');
    await act(async () => new Promise(resolve => setTimeout(resolve, 300)));
    assert.equal(document.querySelectorAll('[data-souk-carte]').length, 0, 'aucune carte ne se retourne automatiquement');
    assert.equal(document.querySelectorAll('[data-booster-eclat]').length, 0, 'pas de couleur de rareté avant la découverte');
    const mythique = document.querySelector('[data-booster-retourner="4"]');
    assert.equal(mythique.getAttribute('aria-label'), 'Retourner la carte 5');
    await act(async () => { mythique.click(); mythique.click(); });
    assert.equal(document.querySelectorAll('[data-souk-carte]').length, 1);
    assert.equal(document.querySelector('[data-souk-carte]').dataset.soukCarte, 'tarek');
    assert.equal(sons.filter(s => s === 'victoire').length, 1);
    assert.equal(document.querySelectorAll('[data-booster-eclat="mythique"]').length, 1);
    assert.equal(document.activeElement.dataset.boosterRetourner, '0', 'le clavier rejoint une carte encore cachée');
    await act(async () => document.querySelector('[data-booster-retourner="3"]').click());
    assert.equal(sons.filter(s => s === 'piece_or').length, 1);
    for (const i of [2, 0, 1]) await act(async () => document.querySelector(`[data-booster-retourner="${i}"]`).click());
    assert.equal(document.querySelector('[data-souk-ceremonie-ranger]').disabled, true, 'laisser finir le dernier retournement');
    await act(async () => new Promise(resolve => setTimeout(resolve, 1700)));
    assert.equal(document.querySelectorAll('[data-booster-retourner]').length, 0);
    assert.equal(document.querySelectorAll('[data-souk-carte]').length, 5);
    assert.equal(document.querySelector('[data-souk-ceremonie-ranger]').disabled, false);
    assert.equal(document.activeElement.hasAttribute('data-souk-ceremonie-ranger'), true);
    assert.match(document.querySelector('.rpg-souk__conseils').textContent, /Mes pistes/);
    await act(async () => document.querySelector('.rpg-souk__conseils button').click());
    assert.deepEqual(visites, ['sable']);
    await act(async () => root.render(React.createElement(Booster, { key: 'nouveau', ouverture: { cartes, nouvelles: 5 }, cardArt: () => '/carte.jpg', onPlaySfx: s => sons.push(s) })));
    const avantSons = sons.length;
    await act(async () => document.querySelector('[data-souk-ceremonie-passer]').click());
    assert.equal(sons.length, avantSons + 1, 'un seul son pour tout révéler, pas cinq sons superposés');
    assert.equal(document.querySelectorAll('[data-souk-carte]').length, 5);
    assert.equal(document.querySelector('[data-souk-ceremonie-ranger]').disabled, false);

  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); Object.assign(globalThis, avant);
  }
});

test('coffret : la boîte, le choix d’un booster, ses cinq cartes puis le booster suivant', async () => {
  const { JSDOM } = await import('jsdom');
  const { createServer } = await import('vite');
  const React = await import('react');
  const { act } = React;
  const { createRoot } = await import('react-dom/client');
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  const avant = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  let root;
  const attendre = (ms) => act(async () => new Promise(resolve => setTimeout(resolve, ms)));
  const cliquer = (selecteur) => act(async () => document.querySelector(selecteur).click());
  const phase = () => document.querySelector('[data-souk-phase]').dataset.soukPhase;
  try {
    const { default: Booster } = await server.ssrLoadModule('/src/games/RpgBoosterOuverture.jsx');
    const sons = [];
    const cartes = Array.from({ length: 10 }, (_, i) => detail(i === 7 ? 'djinn-de-la-fleche-ardente' : 'chien-du-guet'));
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Booster, { ouverture: { cartes, coffret: true, paquets: 2, nouvelles: 10 }, cardArt: () => '/carte.jpg', onPlaySfx: s => sons.push(s) })));
    assert.equal(phase(), 'coffret');
    assert.equal(document.querySelectorAll('[data-card-id]').length, 0, 'aucune carte dans la page avant de prendre un booster');
    await cliquer('[data-booster-coffret]');
    await attendre(1760);
    assert.equal(phase(), 'choix');
    assert.equal(document.querySelectorAll('[data-booster-choisir]').length, 2);
    await cliquer('[data-booster-choisir="1"]');
    assert.equal(phase(), 'scelle');
    assert.ok(document.querySelector('.rpg-ouverture__sachet[data-pris-sur-table]').style.getPropertyValue('--prise-x'), 'le booster part de sa place sur la table');
    assert.equal(document.querySelector('.rpg-ouverture__choix').hasAttribute('data-se-vide'), true, 'les autres boosters quittent la table');
    assert.equal(document.querySelector('.rpg-ouverture__choix').getAttribute('aria-hidden'), 'true');
    assert.equal(document.querySelector('.rpg-ouverture__choix [data-pris] [data-booster-choisir]').dataset.boosterChoisir, '1');
    await cliquer('[data-booster-dechirer]');
    for (const ms of [560, 460, 1340]) await attendre(ms);
    assert.equal(document.querySelectorAll('[data-booster-choisir]').length, 0, 'la table est vide');
    assert.equal(phase(), 'revelation');
    await cliquer('[data-booster-retourner-tout]');
    await attendre(1000);
    assert.equal(sons.at(-1), 'piece_or', 'la rare se retourne en dernier');
    await attendre(700);
    assert.equal(phase(), 'pause');
    assert.equal(document.querySelectorAll('[data-souk-carte]').length, 5);
    assert.equal(document.querySelector('[data-souk-ceremonie-ranger]').disabled, true, 'un booster reste fermé');
    await cliquer('[data-booster-suivant]');
    assert.equal(phase(), 'scelle');
    assert.equal(document.querySelectorAll('[data-souk-carte]').length, 0, 'le booster suivant est encore caché');
    await cliquer('[data-souk-ceremonie-passer]');
    assert.equal(phase(), 'termine');
    assert.equal(document.querySelector('[data-souk-ceremonie-ranger]').disabled, false);
    assert.match(document.querySelector('.rpg-souk__ceremonie-pages').textContent, /1 \/ 2/);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); Object.assign(globalThis, avant);
  }
});

test('éclats : chaque effet s’éteint, le nombre de particules reste borné', async () => {
  const { creerEclats, PARTICULES_MAX } = await import('../src/games/rpgBoosterEclats.js');
  const eclats = creerEclats(() => .5);
  for (let i = 0; i < 12; i += 1) for (const nom of ['dechire', 'ouverture', 'charge', 'coffret', 'pose', 'prise', 'tension']) eclats.emettre(nom, { x: 10, y: 10 });
  eclats.emettre('coffret', { x: 10, y: 10, image: { naturalWidth: 1300, naturalHeight: 988 } });
  for (const rarete of ['commune', 'inhabituelle', 'rare', 'mythique']) eclats.emettre('revelation', { x: 10, y: 10, rarete });
  assert.ok(eclats.nombre > 0 && eclats.nombre <= PARTICULES_MAX);
  for (let i = 0; i < 120; i += 1) eclats.avancer(.03);
  assert.equal(eclats.nombre, 0, 'plus rien à peindre : la boucle s’arrête');
});

test('mouvement réduit : cartes immédiates, pas de son automatique ni de commandes cachées', async () => {
  const { JSDOM } = await import('jsdom');
  const { createServer } = await import('vite');
  const React = await import('react');
  const { act } = React;
  const { createRoot } = await import('react-dom/client');
  const server = await createServer({ server: { middlewareMode: true, hmr: false }, appType: 'custom', logLevel: 'error' });
  const dom = new JSDOM('<div id="root"></div>', { url: 'http://localhost/' });
  const avant = { window: globalThis.window, document: globalThis.document, IS_REACT_ACT_ENVIRONMENT: globalThis.IS_REACT_ACT_ENVIRONMENT };
  globalThis.window = dom.window; globalThis.document = dom.window.document; globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  window.matchMedia = () => ({ matches: true, addEventListener() {}, removeEventListener() {} });
  let root;
  try {
    const { default: Booster } = await server.ssrLoadModule('/src/games/RpgBoosterOuverture.jsx');
    const sons = [];
    root = createRoot(document.getElementById('root'));
    await act(async () => root.render(React.createElement(Booster, { ouverture: { cartes: [detail('tarek')] }, cardArt: () => '/carte.jpg', onPlaySfx: s => sons.push(s) })));
    assert.equal(document.querySelector('[data-souk-phase]').dataset.soukPhase, 'termine');
    assert.equal(document.querySelectorAll('[data-souk-carte]').length, 1);
    assert.equal(document.querySelectorAll('[data-booster-retourner]').length, 0);
    assert.deepEqual(sons, []);
  } finally {
    if (root) await act(async () => root.unmount());
    await server.close(); dom.window.close(); Object.assign(globalThis, avant);
  }
});
