import { test } from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

import { existsSync, readFileSync } from 'node:fs';
import { GENRES_COFFRES } from '../src/games/rpgCoffresQuetes.js';
import { GAINS } from '../src/games/rpgCredits.js';
import { QUETES } from '../src/games/rpgQuetes.js';
import {
  COFFRES_PEINTS, METAL_SEMAINE, ORDRE_METAUX, SEUIL_ARGENT, SEUIL_OR,
  coffrePeint, libelleCoffre, metalPourGain,
} from '../src/games/rpgCoffreMetal.js';

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function installerDom() {
  const dom = new JSDOM('<!doctype html><html lang="fr"><body></body></html>', {
    url: 'http://localhost:5173/jeu/sablier-de-bab-el',
    pretendToBeVisual: true,
  });
  globalThis.IS_REACT_ACT_ENVIRONMENT = true;
  globalThis.window = dom.window;
  globalThis.document = dom.window.document;
  Object.defineProperty(globalThis, 'navigator', { value: dom.window.navigator, configurable: true });
  globalThis.HTMLElement = dom.window.HTMLElement;
  globalThis.SVGElement = dom.window.SVGElement;
  globalThis.Element = dom.window.Element;
  globalThis.Node = dom.window.Node;
  globalThis.Event = dom.window.Event;
  globalThis.MouseEvent = dom.window.MouseEvent;
  globalThis.PointerEvent = dom.window.MouseEvent;
  globalThis.requestAnimationFrame = (cb) => setTimeout(() => cb(Date.now()), 16);
  globalThis.cancelAnimationFrame = (id) => clearTimeout(id);
  return dom;
}

/* ── Le palier : le métal suit le gain, jamais le hasard ─────────────────── */

test('le métal monte avec le gain : bronze, puis argent, puis or', () => {
  assert.equal(metalPourGain(55), 'bronze');
  assert.equal(metalPourGain(60), 'bronze');
  assert.equal(metalPourGain(SEUIL_ARGENT - 1), 'bronze', 'la veille du seuil, on est encore bronze');
  assert.equal(metalPourGain(SEUIL_ARGENT), 'argent', 'le seuil est inclus');
  assert.equal(metalPourGain(70), 'argent');
  assert.equal(metalPourGain(SEUIL_OR - 1), 'argent');
  assert.equal(metalPourGain(SEUIL_OR), 'or');
  assert.equal(metalPourGain(100), 'or');
});

test('un gain inconnu retombe sur le bronze, jamais sur l’or', () => {
  for (const flou of [null, undefined, NaN, 'abc', {}, Infinity]) {
    assert.equal(metalPourGain(flou), 'bronze', `gain ${String(flou)} : pas de promesse d’or`);
  }
  assert.equal(coffrePeint('platine').id, 'bronze', 'un métal inconnu retombe sur un coffre existant');
});

test('les seuils tombent entre les récompenses réelles, pas au milieu d’une valeur', () => {
  const gains = [...new Set(QUETES.map((q) => q.recompense))].sort((a, b) => a - b);
  for (const seuil of [SEUIL_ARGENT, SEUIL_OR]) {
    assert.ok(!gains.includes(seuil - 0.5), 'les gains sont entiers');
    assert.ok(gains.some((g) => g < seuil), `des quêtes paient moins que ${seuil}`);
    assert.ok(gains.some((g) => g >= seuil), `des quêtes paient au moins ${seuil}`);
  }
  // Les trois métaux sont réellement représentés dans le pool du jour.
  const employes = new Set(QUETES.map((q) => metalPourGain(q.recompense)));
  assert.deepEqual([...employes].sort(), ['argent', 'bronze', 'or']);
});

test('plus une quête paie, plus son métal est noble — jamais l’inverse', () => {
  const rang = (m) => ORDRE_METAUX.indexOf(m);
  const tries = [...QUETES].sort((a, b) => a.recompense - b.recompense);
  for (let i = 1; i < tries.length; i += 1) {
    assert.ok(
      rang(metalPourGain(tries[i].recompense)) >= rang(metalPourGain(tries[i - 1].recompense)),
      `${tries[i].id} paie plus que ${tries[i - 1].id} mais son métal est moindre`,
    );
  }
});

test('le Cachet est en or ; la Semaine prend le violet, qui n’est pas un cran de l’échelle', () => {
  assert.equal(metalPourGain(GAINS.cachetDuCycle), 'or');
  // Le violet ne se déduit pas du montant : sinon toute quête à 80 ◈ le
  // déclencherait et la semaine cesserait d'être reconnaissable.
  assert.equal(metalPourGain(GAINS.cachetDeLaSemaine), 'or');
  assert.equal(METAL_SEMAINE, 'violet');
  assert.ok(!ORDRE_METAUX.includes(METAL_SEMAINE), 'le violet reste hors de l’échelle des gains');
  assert.ok(QUETES.every((q) => metalPourGain(q.recompense) !== 'violet'), 'aucune quête ne tire le violet');
  assert.equal(libelleCoffre(GAINS.cachetDeLaSemaine, METAL_SEMAINE), 'coffre violet');
  assert.equal(coffrePeint(METAL_SEMAINE).id, 'legende', 'le violet montre le coffre d’améthyste de la semaine');
  assert.equal(libelleCoffre(60), 'coffre en bois à serrure dorée');
  assert.equal(libelleCoffre(70), "coffre d'argent");
  assert.equal(libelleCoffre(100), "coffre d'or");
});

test('chaque genre a son coffre peint, fermé et éveillé, et sa propre lumière', () => {
  assert.deepEqual(Object.keys(COFFRES_PEINTS), Object.keys(GENRES_COFFRES), 'un coffre peint par genre');
  const lumieres = new Set();
  for (const id of Object.keys(COFFRES_PEINTS)) {
    const { ferme, eveille, eclats } = coffrePeint(id);
    for (const image of [ferme, eveille]) assert.ok(existsSync(`public/${image}`), `${image} est livrée`);
    assert.notEqual(ferme, eveille);
    for (const teinte of eclats) assert.match(teinte, /^#[0-9a-f]{6}$/i);
    lumieres.add(eclats[0]);
  }
  assert.equal(lumieres.size, 5, 'chaque coffre luit de sa couleur');
});

/* ── Le coffre de l'accueil ──────────────────────────────────────────────── */

/** Monter les trois métaux côte à côte, dans les trois états. */
async function avecCoffres(fn) {
  const dom = installerDom();
  const vite = await createServer({
    server: { middlewareMode: true },
    ssr: { external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] },
    appType: 'custom', logLevel: 'silent',
  });
  const container = document.createElement('div');
  try {
    const { default: RpgCoffreDore } = await vite.ssrLoadModule('/src/games/RpgCoffreDore.jsx');
    document.body.appendChild(container);
    const root = createRoot(container);
    const rendu = async (props) => {
      await act(async () => { root.render(React.createElement(RpgCoffreDore, props)); });
      await act(async () => { await wait(10); });
      return container.querySelector('[data-coffre-dore]');
    };
    await fn({ rendu, container });
    await act(async () => { root.unmount(); });
  } finally {
    container.remove();
    await vite.close();
    dom.window.close();
  }
}

/** jsdom ne met rien en page : sans boîte, l'inclinaison n'a rien à calculer. */
function donnerBoite(el, w = 86, h = 92) {
  el.getBoundingClientRect = () => ({
    x: 0, y: 0, left: 0, top: 0, width: w, height: h, right: w, bottom: h, toJSON() { return this; },
  });
}

const bouger = async (el, x, y) => {
  await act(async () => {
    el.dispatchEvent(new window.MouseEvent('pointermove', { bubbles: true, clientX: x, clientY: y }));
  });
};

const eveil = (coffre) => Number(coffre.style.getPropertyValue('--coffre-eveil'));

test('la lumière du coffre monte avec la quête, et rayonne une fois prêt', async () => {
  await avecCoffres(async ({ rendu }) => {
    const neuf = await rendu({ etat: 'encours', montant: 100, progres: 0 });
    assert.equal(neuf.dataset.coffreMetal, 'or');
    assert.match(neuf.querySelector('.rpg-coffre-dore__image').getAttribute('src'), /coffres\/coffre-or\.webp$/);
    assert.match(neuf.querySelector('.rpg-coffre-dore__eveil').getAttribute('src'), /coffres\/coffre-or-eveille\.webp$/);
    assert.equal(eveil(neuf), 0, 'éteint tant que rien n’est fait');
    const moitie = eveil(await rendu({ etat: 'encours', montant: 100, progres: 50 }));
    const presque = eveil(await rendu({ etat: 'encours', montant: 100, progres: 99 }));
    const pret = await rendu({ etat: 'pret', montant: 100 });
    assert.ok(0 < moitie && moitie < presque && presque < eveil(pret), 'chaque pas de la quête se voit');
    assert.ok(pret.querySelector('.rpg-coffre-dore__etincelle'), 'prêt, il crache des étincelles');
    assert.ok(coffreSansEtincelle(await rendu({ etat: 'ouvert', montant: 100 })), 'vidé, il ne promet plus rien');
  });
});
const coffreSansEtincelle = (coffre) => eveil(coffre) === 0
  && !coffre.querySelector('.rpg-coffre-dore__etincelle') && !coffre.querySelector('.rpg-coffre-dore__eveil');

test('les trois métaux montrent trois coffres différents', async () => {
  await avecCoffres(async ({ rendu }) => {
    for (const [gain, metal] of [[60, 'bronze'], [70, 'argent'], [100, 'or']]) {
      const coffre = await rendu({ etat: 'encours', montant: gain });
      assert.equal(coffre.dataset.coffreMetal, metal);
      assert.match(coffre.querySelector('.rpg-coffre-dore__image').getAttribute('src'), new RegExp(`coffre-${metal}\\.webp$`));
    }
  });
});

test('le curseur incline le coffre, et le départ le remet au repos', async () => {
  await avecCoffres(async ({ rendu }) => {
    const coffre = await rendu({ etat: 'pret', montant: 100, onClick: () => {} });
    donnerBoite(coffre);
    assert.equal(coffre.style.getPropertyValue('--penche-x'), '0.00deg');

    // Curseur en haut à droite : l'objet se tourne vers lui.
    await bouger(coffre, 86, 0);
    assert.equal(coffre.style.getPropertyValue('--penche-y'), '13.00deg');
    assert.equal(coffre.style.getPropertyValue('--penche-x'), '-7.00deg');

    // En bas à gauche, l'inclinaison s'inverse.
    await bouger(coffre, 0, 92);
    assert.equal(coffre.style.getPropertyValue('--penche-y'), '-13.00deg');
    assert.equal(coffre.style.getPropertyValue('--penche-x'), '7.00deg');

    // React synthétise le « leave » depuis pointerout + relatedTarget.
    await act(async () => {
      coffre.dispatchEvent(new window.MouseEvent('pointerout', { bubbles: true, relatedTarget: document.body }));
    });
    assert.equal(coffre.style.getPropertyValue('--penche-x'), '0.00deg');
    assert.equal(coffre.style.getPropertyValue('--penche-y'), '0.00deg');
  });
});

test('cliquer un coffre prêt réclame aussitôt', async () => {
  await avecCoffres(async ({ rendu }) => {
    const clics = [];
    const coffre = await rendu({ etat: 'pret', montant: 100, onClick: () => clics.push('or') });
    assert.equal(coffre.tagName, 'BUTTON', 'un coffre prêt est un vrai bouton');
    await act(async () => { coffre.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
    assert.deepEqual(clics, ['or'], 'la récompense part tout de suite, rien ne la retarde');
  });
});

test('un coffre verrouillé tressaut mais ne verse rien', async () => {
  await avecCoffres(async ({ rendu }) => {
    const coffre = await rendu({ etat: 'encours', montant: 60 });
    assert.equal(coffre.tagName, 'DIV', 'pas de bouton mort : le coffre verrouillé n’en est pas un');
    await act(async () => { coffre.dispatchEvent(new window.MouseEvent('pointerdown', { bubbles: true })); });
    assert.ok(coffre.classList.contains('is-secousse'), 'il répond « pas encore »');
  });
});

test('le mouvement réduit coupe l’inclinaison, pas le coffre', async () => {
  await avecCoffres(async ({ rendu, container }) => {
    const vraiMatchMedia = window.matchMedia;
    window.matchMedia = (q) => ({ matches: q.includes('reduce'), media: q, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} });
    try {
      const clics = [];
      const coffre = await rendu({ etat: 'pret', montant: 100, onClick: () => clics.push('or') });
      donnerBoite(coffre);
      await bouger(coffre, 86, 0);
      assert.equal(coffre.style.getPropertyValue('--penche-y'), '0.00deg', 'le coffre ne suit pas le curseur');
      await act(async () => { coffre.dispatchEvent(new window.MouseEvent('click', { bubbles: true })); });
      assert.deepEqual(clics, ['or'], 'réclamer marche toujours');
      assert.ok(container.querySelector('.rpg-coffre-dore__image'), 'le coffre reste là');
    } finally {
      window.matchMedia = vraiMatchMedia;
    }
  });
});

test('le métal forcé l’emporte sur le gain, et chaque métal habille son gain', async () => {
  await avecCoffres(async ({ rendu }) => {
    const coffre = await rendu({ etat: 'pret', montant: 60, metal: 'or' });
    assert.equal(coffre.dataset.coffreMetal, 'or', 'le métal imposé gagne');
    const semaine = await rendu({ etat: 'pret', montant: 80, metal: METAL_SEMAINE, sousTitre: 'Semaine' });
    assert.match(semaine.querySelector('.rpg-coffre-dore__image').getAttribute('src'), /coffre-legende\.webp$/);
    assert.equal(semaine.querySelector('.rpg-coffre-dore__sous')?.textContent, 'Semaine');
  });
  const css = readFileSync('src/games/rpg-coffre-dore.css', 'utf8');
  for (const metal of [...ORDRE_METAUX, METAL_SEMAINE]) {
    assert.match(css, new RegExp(`\\[data-coffre-metal='${metal}'\\]\\s*\\{[^}]*--coffre-lueur:`, 's'), `le métal ${metal} définit sa lueur`);
  }
  assert.match(css, /\.rpg-coffre-dore__montant\s*\{[^}]*color:\s*var\(--coffre-plaque-texte\)/s, 'la plaquette aussi');
});

test('la Semaine reste accessible sans ajouter de coffre, et le bouton Souk n’y est plus', async () => {
  const fs = await import('node:fs');
  const rampe = fs.readFileSync('src/games/RpgQuetesDuJour.jsx', 'utf8');
  const css = fs.readFileSync('src/games/rpg-quetes-jour.css', 'utf8');

  // La récompense de la semaine est un jalon, pas un quatrième coffre.
  assert.match(rampe, /className="rpg-quests-jour__semaine"/);
  assert.match(rampe, /data-jouer-semaine-reclamer/);
  assert.match(css, /\.rpg-quests-jour__jalon-bouton/);

  // Le raccourci Souk a quitté la rampe : l'onglet latéral porte déjà le solde.
  assert.ok(!rampe.includes('data-jouer-souk'), 'plus de bouton Souk dans la rampe');
  assert.ok(!rampe.includes('rpg-quests-jour__souk'), 'ni son habillage');
  assert.ok(!rampe.includes('data-jouer-solde'), 'ni le solde miniature');
  assert.ok(!css.includes('rpg-quests-jour__souk'), 'le CSS mort est parti aussi');
  assert.ok(!css.includes('rpg-quests-jour__etape-souk'), 'la colonne ne s’appelle plus « étape souk »');
  assert.match(css, /\.rpg-quests-jour__semaine\b/, 'elle s’appelle la semaine');

  // Le Souk reste accessible : on n'a pas supprimé l'entrée, seulement le doublon.
  const page = fs.readFileSync('src/games/RpgDuelPage.jsx', 'utf8');
  assert.match(page, /data-souk-onglet=\{credits\}/, 'l’onglet Souk de la barre latérale porte toujours le solde');
});

test('le gain passe à droite du coffre, en gros, et la quête descend dessous', async () => {
  await avecCoffres(async ({ rendu }) => {
    // Par défaut le gain reste sous le dessin : les jalons compacts (Cachet,
    // Semaine) n'ont pas la place de le porter à côté.
    const dessous = await rendu({ etat: 'pret', montant: 80, sousTitre: 'Cachet' });
    assert.equal(dessous.dataset.coffreGain, 'dessous');
    assert.ok(!dessous.classList.contains('is-gain-droite'));
    assert.equal(dessous.querySelector('.rpg-coffre-dore__montant strong')?.textContent, '80');

    const droite = await rendu({ etat: 'pret', montant: 55, gain: 'droite' });
    assert.equal(droite.dataset.coffreGain, 'droite');
    assert.ok(droite.classList.contains('is-gain-droite'));
    // À droite, le gain se lit comme une promesse : « +55 ».
    assert.equal(droite.querySelector('.rpg-coffre-dore__montant strong')?.textContent, '+55');
    assert.equal(droite.dataset.coffreDoreMontant, '55', 'la donnée reste numérique');

    // Une fois en bourse, le « + » tombe : ce n'est plus à gagner.
    const pris = await rendu({ etat: 'ouvert', montant: 55, gain: 'droite' });
    assert.equal(pris.querySelector('.rpg-coffre-dore__montant strong')?.textContent, '55');
    assert.ok(pris.querySelector('.rpg-coffre-dore__coche'), 'la coche remplace la pièce');
  });

  const fs = await import('node:fs');
  const coffreCss = fs.readFileSync('src/games/rpg-coffre-dore.css', 'utf8');
  const rampeCss = fs.readFileSync('src/games/rpg-quetes-jour.css', 'utf8');
  const rampe = fs.readFileSync('src/games/RpgQuetesDuJour.jsx', 'utf8');
  const bloc = (css, sel) => [...css.matchAll(/([^{}]*)\{([^}]*)\}/g)]
    .filter((m) => m[1].includes(sel)).map((m) => m[2]).join('\n');

  // Le gain à droite est plus gros que l'étiquette d'origine (13 px).
  const taille = Number((bloc(coffreCss, '.rpg-coffre-dore.is-gain-droite .rpg-coffre-dore__montant')
    .match(/font-size:\s*(\d+)px/) || [])[1]);
  assert.ok(taille >= 18, `le gain est mis en valeur (${taille}px)`);
  assert.match(bloc(coffreCss, '.rpg-coffre-dore.is-gain-droite'), /flex-direction:\s*row/, 'le coffre et le gain sont côte à côte');
  // La capsule n'est plus glissée derrière le coffre : elle est descendue.
  assert.ok(!/margin-left:\s*-/.test(bloc(rampeCss, '.rpg-quests-jour__capsule')), 'la capsule ne chevauche plus le coffre');
  assert.match(rampe, /gain="droite"/, 'la quête demande le gain à droite');
  const corps = rampe.slice(rampe.indexOf('className="rpg-quests-jour__corps"'));
  const capsule = corps.indexOf('className="rpg-quests-jour__capsule"');
  const fermetureCorps = corps.indexOf('</div>');
  assert.ok(capsule > fermetureCorps, 'la capsule est sortie du corps : elle est sous le coffre');
});

test('le coffre encaissé est éteint et grisé, gain compris', () => {
  const css = readFileSync('src/games/rpg-coffre-dore.css', 'utf8');
  const regle = (needle) => [...css.matchAll(/([^{}]*)\{([^}]*)\}/g)]
    .filter((m) => m[1].includes(needle)).map((m) => m[2]).join(' ');
  assert.match(regle('.is-ouvert .rpg-coffre-dore__image'), /grayscale\(1\)/);
  assert.match(regle('.is-ouvert .rpg-coffre-dore__montant'), /grayscale\(1\)/, 'la plaquette de gain doit être grise');
  assert.match(regle('.is-ouvert .rpg-coffre-dore__coche'), /color:\s*#8e8a82/, 'la coche suit le gris');
  assert.doesNotMatch(regle('.is-encours .rpg-coffre-dore__image'), /grayscale/, 'un coffre encore fermé garde sa couleur');
});

test('la plaquette grisée l’emporte sur la variante « gain à droite »', async () => {
  // Même spécificité des deux côtés : c'est l'ordre qui tranche. Si la règle
  // du gain à droite repassait devant, le badge encaissé regagnerait son
  // ombre portée et son fond métal.
  const fs = await import('node:fs');
  const css = fs.readFileSync('src/games/rpg-coffre-dore.css', 'utf8');
  const droite = css.indexOf('.rpg-coffre-dore.is-gain-droite .rpg-coffre-dore__montant {');
  const ouvert = css.indexOf('.rpg-coffre-dore.is-ouvert .rpg-coffre-dore__montant {');
  assert.ok(droite > 0 && ouvert > droite, 'l’état ouvert doit être écrit après la variante à droite');
});

test('le jalon de la semaine indique son encaissement', async () => {
  // Il restait bloqué sur « en cours » : le drapeau `semaine` n'était pas lu.
  const fs = await import('node:fs');
  const src = fs.readFileSync('src/games/RpgQuetesDuJour.jsx', 'utf8');
  assert.match(src, /const semainePrise = Boolean\(quetes\?\.semaine\)/);
  assert.match(src, /semainePrise \? 'encaissée' : semainePrete \? 'Réclamer'/);
  // Et le drapeau lu est bien celui que pose l'encaissement.
  const quetes = fs.readFileSync('src/games/rpgQuetes.js', 'utf8');
  assert.match(quetes, /semaine:\s*true/);
});


test('le palier bronze garde ses règles et montre un coffre en bois', () => {
  assert.equal(metalPourGain(60), 'bronze');
  assert.equal(libelleCoffre(60), 'coffre en bois à serrure dorée');
  assert.equal(GENRES_COFFRES.bronze.nom, 'Coffre en bois');
});

/* ── L'ouverture : trois coups, et le coffre éclate ──────────────────────── */

async function avecOuverture(fn, { reduit = false, ...props } = {}) {
  const dom = installerDom();
  if (reduit) window.matchMedia = (q) => ({ matches: q.includes('reduce') });
  const vite = await createServer({
    server: { middlewareMode: true },
    ssr: { external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] },
    appType: 'custom', logLevel: 'silent',
  });
  const container = document.createElement('div');
  try {
    const { default: Ouverture } = await vite.ssrLoadModule('/src/games/RpgCoffreOuverture.jsx');
    document.body.appendChild(container);
    const root = createRoot(container), sons = [], fermetures = [];
    await act(async () => root.render(React.createElement(Ouverture, {
      coffre: { genre: 'argent', nom: "Coffre d'argent", credits: 70, paquets: 0 },
      onPlaySfx: (nom) => sons.push(nom), onFermer: () => fermetures.push(1), ...props,
    })));
    const $ = (sel) => container.querySelector(sel);
    const cliquer = (sel) => act(async () => { $(sel).click(); });
    await fn({ $, cliquer, sons, fermetures, phase: () => $('[data-coffre-ouverture]').dataset.coffreOuverturePhase });
    await act(async () => { root.unmount(); });
  } finally {
    container.remove();
    await vite.close();
    dom.window.close();
  }
}

test('trois coups font éclater le coffre, puis le gain s’encaisse', async () => {
  await avecOuverture(async ({ $, cliquer, sons, fermetures, phase }) => {
    assert.equal(phase(), 'scelle');
    assert.equal($('[data-coffre-gain]'), null, 'le gain attend l’éclat');
    await cliquer('[data-coffre-frapper]');
    await cliquer('[data-coffre-frapper]');
    assert.equal(phase(), 'scelle', 'deux coups ne suffisent pas');
    assert.equal($('[data-coffre-frapper]').dataset.coffreFrapper, '2');
    await cliquer('[data-coffre-frapper]');
    assert.equal(phase(), 'cede');
    await cliquer('[data-coffre-frapper]');
    assert.deepEqual(sons, ['coffre_coup', 'coffre_coup', 'coffret_ouvre'], 'un coup de trop ne relance rien');
    await act(async () => { await wait(1100); });
    assert.equal(phase(), 'ouvert');
    assert.equal($('[data-coffre-frapper]'), null, 'le coffre a volé en éclats, son intérieur ne se voit jamais');
    assert.equal($('[data-coffre-gain]').dataset.coffreGain, '70');
    assert.match($('[data-coffre-gain] .sr-only').textContent, /70 crédits/, 'le montant exact est lu, pas le défilement');
    await cliquer('[data-coffre-suite]');
    assert.equal(fermetures.length, 1);
  });
});

test('« Ouvrir d’un coup » passe les frappes', async () => {
  await avecOuverture(async ({ cliquer, sons, phase }) => {
    await cliquer('[data-coffre-passer]');
    assert.equal(phase(), 'cede');
    assert.deepEqual(sons, ['coffret_ouvre']);
  });
});

test('en mouvement réduit, le gain est montré tout de suite', async () => {
  await avecOuverture(async ({ $, phase, sons }) => {
    assert.equal(phase(), 'ouvert');
    assert.match($('[data-coffre-gain] b').textContent, /70/);
    assert.ok($('[data-coffre-suite]'));
    assert.deepEqual(sons, []);
  }, { reduit: true });
});
