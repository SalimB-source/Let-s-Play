import test from 'node:test';
import assert from 'node:assert/strict';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { JSDOM } from 'jsdom';
import { createServer } from 'vite';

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
  globalThis.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
  let prefersReducedMotion = false;
  dom.window.matchMedia = (media = '') => ({
    matches: media === '(prefers-reduced-motion: reduce)' && prefersReducedMotion, media,
    addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {},
  });
  dom.window.setPrefersReducedMotion = (value) => { prefersReducedMotion = Boolean(value); };
  globalThis.matchMedia = dom.window.matchMedia;
  dom.window.scrollTo = () => {};
  return dom;
}

test('la chronique ouvre des scènes plein écran illustrées, avec machine à écrire, sans mêler lectures et victoires', async () => {
  const dom = installerDom();
  const vite = await createServer({
    server: { middlewareMode: true },
    ssr: { external: ['react', 'react-dom', 'react-dom/client', 'react/jsx-runtime', 'react/jsx-dev-runtime'] },
    appType: 'custom', logLevel: 'silent',
  });
  let racine = null;
  let conteneur = null;
  try {
    const [{ useRpgStory }, { default: RpgConqueteRecit }, { RPG_STORY_STORAGE_KEY }, { RPG_STORY_TOURS }] = await Promise.all([
      vite.ssrLoadModule('/src/games/useRpgStory.js'),
      vite.ssrLoadModule('/src/games/RpgConqueteRecit.jsx'),
      vite.ssrLoadModule('/src/games/rpgStory.js'),
      vite.ssrLoadModule('/src/games/rpgStoryTours.js'),
    ]);
    window.localStorage.clear();
    window.localStorage.setItem('letsplay_sablier_sound_v1', 'off');

    const sonsJoues = [];
    const jouerSfx = (nom) => sonsJoues.push(nom);
    let progressionCourante = null;
    function Harness() {
      progressionCourante = useRpgStory();
      return React.createElement(RpgConqueteRecit, {
        progression: progressionCourante.progression,
        onLireScene: progressionCourante.enregistrerFragmentConquete,
        onChoisirTour: progressionCourante.enregistrerChoixTour,
        onPlaySfx: jouerSfx,
        sauvegardeOk: progressionCourante.sauvegardeOk,
      });
    }

    conteneur = document.createElement('div');
    document.body.appendChild(conteneur);
    racine = createRoot(conteneur);
    await act(async () => { racine.render(React.createElement(Harness)); await wait(20); });

    const cliquer = async (element, label) => {
      assert.ok(element, `${label} présent dans le DOM`);
      await act(async () => { element.click(); });
    };
    const lecteur = () => document.body.querySelector('[data-conquete-lecture]');
    const commandeProchaineScene = () => conteneur.querySelector('.rpg-conquete-chronique__prochain button');
    const passerEcriture = async () => cliquer(lecteur()?.querySelector('[data-conquete-passer-ecriture]'), 'commande pour afficher le texte complet');
    const ouvrirProchaineScene = async () => cliquer(commandeProchaineScene(), 'commande d’ouverture de la prochaine scène');

    assert.ok(conteneur.querySelector('[data-conquete-chronique]'), 'le récit est monté dans l’Atlas');
    assert.equal(lecteur(), null, 'la chronique ne lance aucune cinématique sans entrée dans une tour');
    assert.equal(document.activeElement, document.body, 'le montage de la chronique ne vole pas le focus');
    assert.equal(conteneur.querySelector('[aria-label="Scènes de l’histoire lues"]')?.getAttribute('aria-valuenow'), '0');

    await ouvrirProchaineScene();
    let scene = lecteur();
    assert.ok(scene, 'la lecture ouvre un vrai dialogue plein écran');
    assert.equal(scene.getAttribute('aria-modal'), 'true', 'le lecteur plein écran est annoncé comme modal accessible');
    assert.equal(document.activeElement, scene.querySelector('h1'), 'le dialogue place le focus sur son titre');
    assert.equal(scene.querySelector('h1')?.textContent, 'La carte vide');
    assert.ok(scene.querySelector('[data-conquete-illustration]')?.getAttribute('src')?.includes('atlas-01-entree-01.webp'),
      'la scène d’ouverture commence par son illustration narrative haute résolution');
    const couchesImages = [...scene.querySelectorAll('[data-conquete-image-layer]')];
    assert.equal(couchesImages.length, 2, 'deux illustrations sont superposées pour permettre un fondu');
    assert.deepEqual(couchesImages.map((image) => image.getAttribute('data-conquete-image-layer-index')), ['1', '2'],
      'chaque couche garde son repère pour varier le léger zoom');
    assert.ok(couchesImages[0].classList.contains('rpg-conquete-lecture__image--active'));
    assert.ok(couchesImages[0].getAttribute('src')?.includes('atlas-01-entree-01.webp'));
    assert.ok(couchesImages[1].getAttribute('src')?.includes('atlas-01-entree-02.webp'));
    assert.equal(conteneur.querySelector('[data-conquete-chronique]')?.getAttribute('aria-hidden'), 'true',
      'l’Atlas reste derrière le lecteur sans interférer avec lui');
    assert.equal(document.body.style.overflow, 'hidden', 'le fond ne défile pas pendant la lecture immersive');
    const texteAnime = scene.querySelector('[data-conquete-texte]');
    assert.ok(Number(texteAnime.dataset.caracteresVisibles) < Number(texteAnime.dataset.caracteresTotal),
      'le texte commence bien caractère par caractère');
    await act(async () => { await wait(160); });
    assert.ok(sonsJoues.includes('typewriter_key'), 'une frappe discrète accompagne le texte animé');
    const frappesAvantAfficherTout = sonsJoues.filter((nom) => nom === 'typewriter_key').length;
    const premiereReplique = texteAnime.textContent;
    await cliquer(scene.querySelector('[data-conquete-suite]'), 'commande « Suite »');
    assert.equal(lecteur().querySelector('[data-conquete-texte]').textContent, premiereReplique,
      '« Suite » finit d’abord la réplique en cours');
    const etatsRendus = [];
    const observateur = new dom.window.MutationObserver((mutations) => {
      for (const { oldValue } of mutations) etatsRendus.push(Number(oldValue));
    });
    observateur.observe(scene, { subtree: true, attributeFilter: ['data-caracteres-visibles'], attributeOldValue: true });
    // Hors de act() : on voit chaque rendu, comme le ferait le navigateur.
    globalThis.IS_REACT_ACT_ENVIRONMENT = false;
    scene.querySelector('[data-conquete-suite]').click();
    await wait(120);
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    observateur.disconnect();
    assert.ok(etatsRendus.length > 0, 'la réplique suivante est rendue');
    assert.notEqual(lecteur().querySelector('[data-conquete-texte]').textContent, premiereReplique,
      'puis « Suite » passe à la réplique suivante');
    assert.equal(lecteur().querySelectorAll('[data-conquete-texte]').length, 1, 'une seule réplique est à l’écran');
    assert.equal(etatsRendus[0], 0, 'la nouvelle réplique s’écrit depuis zéro, sans éclair de texte entier');
    await passerEcriture();
    await act(async () => { await wait(80); });
    assert.equal(sonsJoues.filter((nom) => nom === 'typewriter_key').length, frappesAvantAfficherTout,
      'la frappe s’arrête dès que la scène est passée');
    scene = lecteur();
    assert.equal(scene.querySelector('[data-conquete-texte]').dataset.caracteresVisibles,
      scene.querySelector('[data-conquete-texte]').dataset.caracteresTotal,
      '« Passer » mène à la dernière réplique, affichée en entier');
    await cliquer(scene.querySelector('[data-conquete-sauvegarder]'), 'inscription de la scène dans l’Atlas');
    assert.equal(lecteur(), null, 'l’inscription ramène à la Conquête');
    assert.equal(document.body.style.overflow, '', 'le défilement est rétabli au retour');
    assert.equal(document.activeElement, conteneur.querySelector('#rpg-conquete-chronique-titre'),
      'si la commande disparait après lecture, le focus revient au titre de la chronique');

    let sauvegarde = JSON.parse(window.localStorage.getItem(RPG_STORY_STORAGE_KEY));
    assert.equal(sauvegarde.version, 3);
    assert.deepEqual(sauvegarde.recitConquete.scenesVues, ['atlas-01-entree']);
    assert.deepEqual(sauvegarde.etagesVaincus, [], 'lire une scène ne déblaye aucun étage');
    assert.equal(sauvegarde.recit, null, 'la nouvelle chronique n’écrit pas dans l’archive de l’ancienne campagne');

    // Le sommet ouvre son illustration narrative en premier ; sa lecture ne
    // crée toujours aucune victoire. La scène suivante a sa propre séquence.
    await act(async () => {
      for (const etage of RPG_STORY_TOURS[0].etages) progressionCourante.enregistrerVictoire(etage.id);
      await wait(20);
    });
    dom.window.setPrefersReducedMotion(true);
    const frappesAvantMouvementReduit = sonsJoues.filter((nom) => nom === 'typewriter_key').length;
    await ouvrirProchaineScene();
    scene = lecteur();
    assert.equal(scene.querySelector('h1')?.textContent, 'La première route');
    assert.match(scene.querySelector('[data-conquete-illustration]')?.getAttribute('src') ?? '',
      /atlas-01-sommet-0[12]\.webp/, 'la scène conserve une de ses illustrations narratives');
    await act(async () => { await wait(80); });
    assert.equal(scene.querySelector('[data-conquete-texte]').dataset.caracteresVisibles,
      scene.querySelector('[data-conquete-texte]').dataset.caracteresTotal,
      'la préférence de mouvement réduit garde le texte affiché en entier');
    assert.equal(sonsJoues.filter((nom) => nom === 'typewriter_key').length, frappesAvantMouvementReduit,
      'le bruit de frappe respecte la préférence de mouvement réduit');
    for (let clics = 0; clics < 20 && scene.querySelector('[data-conquete-suite]'); clics += 1) {
      await cliquer(scene.querySelector('[data-conquete-suite]'), 'commande « Suite »');
    }
    const reponses = scene.querySelectorAll('.rpg-conquete-lecture__choix button');
    assert.equal(reponses.length, 2, 'le sommet de la première tour pose sa question');
    await cliquer(reponses[0], 'première réponse');
    assert.equal(scene.querySelector('[data-fin-conquete]')?.dataset.finConquete, 'rendre', 'la réponse ouvre sa conséquence');
    await cliquer(scene.querySelector('[data-conquete-passer-ecriture], .rpg-conquete-lecture__principal'), 'fin de la conséquence');
    if (lecteur()) await cliquer(scene.querySelector('.rpg-conquete-lecture__principal'), 'retour à la Conquête');
    dom.window.setPrefersReducedMotion(false);
    sauvegarde = JSON.parse(window.localStorage.getItem(RPG_STORY_STORAGE_KEY));
    assert.deepEqual(sauvegarde.recitConquete.scenesVues, ['atlas-01-entree', 'atlas-01-sommet']);
    assert.equal(sauvegarde.etagesVaincus.length, RPG_STORY_TOURS[0].etages.length,
      'la victoire d’étage et la lecture du fragment gardent leurs responsabilités séparées');

    const boutonOuvertureRelecture = commandeProchaineScene();
    await cliquer(boutonOuvertureRelecture, 'ouverture de la scène suivante');
    scene = lecteur();
    assert.equal(scene.dataset.fragment, 'atlas-02-entree');
    assert.ok(scene.querySelector('[data-conquete-illustration]')?.getAttribute('src')?.includes('atlas-02-entree-01.webp'),
      'le visuel suivant ouvre sa propre illustration narrative');
    await act(async () => {
      scene.dispatchEvent(new dom.window.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    });
    assert.equal(lecteur(), null, 'Échap ferme le lecteur sans marquer la scène comme lue');
    assert.equal(document.activeElement, boutonOuvertureRelecture, 'Échap rend le focus à la commande qui a ouvert le dialogue');
    sauvegarde = JSON.parse(window.localStorage.getItem(RPG_STORY_STORAGE_KEY));
    assert.deepEqual(sauvegarde.recitConquete.scenesVues, ['atlas-01-entree', 'atlas-01-sommet']);
  } finally {
    if (racine) await act(async () => racine.unmount());
    conteneur?.remove();
    await vite.close();
    dom.window.close();
    delete globalThis.window;
    delete globalThis.document;
    delete globalThis.HTMLElement;
    delete globalThis.SVGElement;
    delete globalThis.Element;
    delete globalThis.Node;
    delete globalThis.Event;
    delete globalThis.MouseEvent;
    delete globalThis.PointerEvent;
    delete globalThis.requestAnimationFrame;
    delete globalThis.cancelAnimationFrame;
    delete globalThis.ResizeObserver;
    delete globalThis.navigator;
    delete globalThis.matchMedia;
    delete globalThis.IS_REACT_ACT_ENVIRONMENT;
  }
});
