import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';

/**
 * Refonte de la page d'accueil « Jouer » — `tests/rpg-mode-cards.test.js`
 *
 * Inspirée de l'accueil MTG Arena :
 * - À gauche en haut : les deux portes de jeu (« Duel en ligne » et
 *   « Conquête ») empilées verticalement l'une au-dessus de l'autre en
 *   largeur, chacune illustrée d'une miniature tirée des cartes du jeu.
 * - À droite en haut : grande vitrine illustrée du Sablier de Bab El.
 * - En dessous sur toute la largeur : la rampe horizontale des quêtes du jour
 *   en coffres à ouvrir, gain à droite et objectif dessous.
 * - La page d'accueil reste non scrollable (`100dvh`, `overflow: hidden`), la
 *   progression d'XP vit dans son onglet dédié, et la barre verticale à gauche
 *   conserve ses boutons 3D et son bouton « Jouer » à dégradé animé.
 */
const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');

const page = lire('../src/games/RpgDuelPage.jsx');
const icones = lire('../src/games/RpgModeIcon.jsx');
const battleCss = lire('../src/games/rpg-battle.css');
const navBasCss = lire('../src/games/rpg-navigation-bas.css');
const tutorialCss = lire('../src/games/rpg-tutorial.css');
const quetesCss = lire('../src/games/rpg-quetes-jour.css');
const quetesJsx = lire('../src/games/RpgQuetesDuJour.jsx');
const coffreCss = lire('../src/games/rpg-coffre-dore.css');

const actions = page.slice(
  page.indexOf('className="rpg-mode-menu__hero-actions"'),
  page.indexOf(") : screen === 'tours' ? ("),
);
const grilleModesSeulement = actions.slice(0, actions.indexOf('</section>'));
const navMarkupGlobal = page.slice(
  page.indexOf('<nav className="rpg-mode-menu__switch"'),
  page.indexOf('</nav>') + 6,
);

test('la barre garde Jouer, mais plus la Conquête ; le sablier reste un raccourci', () => {
  assert.match(page, /<button[^>]*aria-label="Jouer"[\s\S]{0,400}?onChangeScreen\('jouer'\)/,
    'l’onglet Jouer ramène à la page d’accueil');
  assert.doesNotMatch(page, /<button[^>]*aria-label="Histoire"/, 'l’onglet Histoire reste retiré');
  assert.doesNotMatch(page, /<button[^>]*aria-label="Conquête"/,
    'la Conquête n’est plus un onglet de la barre de navigation');
  assert.match(page, /import RpgModeIcon from '\.\/RpgModeIcon\.jsx';/,
    'le composant des grandes icônes est importé');
  assert.match(page, /className="rpg-mode-menu__accueil"/,
    'le bouton d’accueil existe toujours');
  assert.match(page, /aria-label="Accueil — Jouer"/,
    'le bouton d’accueil est nommé pour les lecteurs d’écran');
  assert.match(page, /<RpgModeIcon nom="accueil"/,
    'le bouton d’accueil porte le sablier dessiné');
});

test('deux portes illustrées avec appel à jouer', () => {
  assert.ok(actions.length > 0, 'le bloc d’actions de la page Jouer existe');
  assert.equal((grilleModesSeulement.match(/rpg-mode-carte(?![-\w])/g) ?? []).length, 2,
    'deux bannières exactement (Duel en ligne et Conquête)');
  assert.equal((grilleModesSeulement.match(/className="rpg-mode-carte__art"/g) ?? []).length, 2,
    'chaque porte de jeu porte sa miniature illustrée');
  for (const carteId of ['bouchra-guerriere-des-cretes', 'tour-des-tenebres']) {
    assert.match(grilleModesSeulement, new RegExp(`src=\\{cardArt\\('${carteId}'\\)\\}`),
      `le mode utilise la carte « ${carteId} » du jeu comme miniature`);
  }
  assert.doesNotMatch(grilleModesSeulement, /rpg-menu-button--partie-rapide/,
    'le mode « Jouer » a été retiré des modes de jeu');
  assert.doesNotMatch(grilleModesSeulement, /<small>/,
    'les descriptions restent intégrées aux bannières');
  assert.doesNotMatch(grilleModesSeulement, /rpg-mode-carte__icone/,
    'les anciennes grandes icônes de mode cèdent la place aux miniatures de cartes');
  assert.match(battleCss, /\.rpg-mode-menu__hero-actions > \.rpg-mode-carte\s*\{[^}]*width:\s*100%;/s,
    'chaque mode s’étire sur toute la largeur de sa colonne');
  assert.match(battleCss, /\.rpg-mode-carte__art\s*\{[^}]*object-fit:\s*cover;/s,
    'la miniature de carte couvre proprement la bannière horizontale');
  assert.doesNotMatch(actions, /rpg-mode-menu__secondary-actions/,
    'les deux portes restent des enfants directs de la pile');
});

test('l’ancienne campagne n’a plus d’écran autonome et ses anciens écrans redirigent vers Conquête', () => {
  assert.doesNotMatch(page, /screen === 'histoire'|screen === 'recit'|screen === 'journal'|screen === 'bab-el'/,
    'aucun ancien écran narratif n’est encore rendu');
  assert.doesNotMatch(page, /RpgStoryCampaign|RpgStoryScene|RpgStoryJournal|RpgStoryBabEl/,
    'les composants de la campagne archivée ne sont plus importés dans le parcours jouable');
  assert.match(page, /normaliserEcranJeu\(typeof destination === 'function' \? destination\(courant\) : destination\)/,
    'la navigation normalise aussi les destinations historiques');
  assert.match(page, /enregistrerVictoire\(histoireEtageId\)/,
    'une victoire de Conquête ne fait plus avancer l’ancien curseur narratif');
});

test('le PvP remplace le MOBA à l’accueil sans supprimer son moteur', () => {
  assert.match(grilleModesSeulement, /src=\{cardArt\('bouchra-guerriere-des-cretes'\)\}/);
  assert.doesNotMatch(grilleModesSeulement, /MOBA|#moba|onChangeScreen\('moba'\)/);
  assert.match(grilleModesSeulement, /PvP ·/);
  assert.match(grilleModesSeulement, /Bientôt disponible · règles de Conquête/);
  assert.match(page, /<RpgMobaBoard/);
});

test('la carte centrale mène toujours au salon PvP', () => {
  assert.equal((grilleModesSeulement.match(/className="rpg-mode-carte__jouer"/g) ?? []).length, 2, 'chaque porte de jeu possède un appel Jouer');
  assert.ok(grilleModesSeulement.includes('Jouer en Conquête'), 'la Conquête a une commande accessible');
  assert.doesNotMatch(grilleModesSeulement, /Jouer au mode histoire|rpg-menu-button--histoire/,
    'la campagne autonome n’est plus un mode d’entrée');
  assert.match(grilleModesSeulement, /PvP · \{onlineText\.onlineDuel\}/);
  assert.match(grilleModesSeulement, /href=\{`\$\{import\.meta\.env\.BASE_URL\}jeu\/sablier-de-bab-el\/defi`\}/);
  assert.match(grilleModesSeulement, /onlineText\.playDuel/);
  for (const id of ['mode-ligne-description', 'mode-conquete-description']) {
    assert.ok(grilleModesSeulement.includes(`aria-describedby="${id}"`));
    assert.ok(grilleModesSeulement.includes(`id="${id}"`));
  }
  assert.match(battleCss, /\.rpg-mode-carte__jouer\s*\{/);
  assert.match(battleCss, /\.rpg-mode-carte:focus-visible\s*\{/);
  assert.doesNotMatch(actions, />Partie rapide</, 'l’ancien libellé a disparu des modes');
  assert.doesNotMatch(actions, /rpg-menu-button--histoire/, 'le Mode histoire autonome a été retiré');
  assert.doesNotMatch(grilleModesSeulement, /rpg-menu-button--glow/,
    'aucun reflet animé ::after (rpg-menu-button--glow) ne fait glisser le voile sombre sur Mode histoire');
  assert.match(battleCss, /\.rpg-mode-carte::after[\s\S]{0,240}?animation:\s*none;/,
    'le dégradé de lisibilité ::after des cartes de mode reste fixe et pleine largeur');
  assert.match(actions, /rpg-menu-button--en-ligne/, 'le Duel en ligne reste présent');
  const indexEnLigne = actions.indexOf('rpg-menu-button--en-ligne');
  const indexConquete = actions.indexOf('rpg-menu-button--conquete');
  assert.ok(indexEnLigne > 0 && indexConquete > indexEnLigne,
    'ordre des deux portes empilées : Duel en ligne, Conquête');
  assert.match(actions, /rpg-menu-button--conquete[\s\S]{0,500}?onChangeScreen\('tours'\)/,
    'la bannière Conquête ouvre les Tours de Bab El');
  assert.match(actions, />Conquête</, 'la bannière porte son titre');
});

test('« Apprendre à jouer » vit dans la barre de navigation, juste au-dessus du trait qui précède Profil', () => {
  assert.doesNotMatch(actions, /rpg-mode-menu__apprendre/,
    'le lien du tutoriel ne vit plus dans le corps de la page Jouer');
  const posProgression = navMarkupGlobal.indexOf('rpg-mode-menu__progression');
  const posApprendre = navMarkupGlobal.indexOf('rpg-mode-menu__apprendre');
  const posProfil = navMarkupGlobal.indexOf('rpg-mode-menu__onglet--groupe-secondaire');
  assert.ok(posProgression > 0 && posApprendre > posProgression && posProfil > posApprendre,
    'le lien du tutoriel se place dans la barre de navigation juste au-dessus de Profil (et donc au-dessus de son trait)');
  assert.match(navMarkupGlobal, /rpg-mode-menu__apprendre rpg-menu-button--tutorial/,
    'le tutoriel garde ses classes de lien dédié');
  assert.match(navMarkupGlobal, />Apprendre à jouer</, 'le lien garde son libellé');
  assert.match(navMarkupGlobal, /<RpgModeIcon nom="tutoriel" className="rpg-mode-menu__apprendre-icone" \/>/,
    'le lien porte la petite icône du tutoriel');
  assert.match(navMarkupGlobal, /rpg-mode-menu__apprendre-arrow[\s\S]{0,80}?↗/,
    'une flèche termine le lien');
  assert.match(navMarkupGlobal, /rpg-mode-menu__apprendre[\s\S]{0,400}?onChangeScreen\('tutoriels'\)/,
    'le lien ouvre toujours les leçons guidées');
  assert.match(tutorialCss, /\.rpg-mode-menu__apprendre-icone\s*\{[^}]*width: 18px;\s*height: 18px;/s,
    'l’icône du lien est petite');
});

test('modes empilés et navigation fixée sous les quêtes', () => {
  assert.match(tutorialCss, /\.rpg-mode-menu__hero-actions\s*\{[^}]*grid-template-columns:\s*minmax\(0,\s*1fr\);[^}]*grid-template-rows:\s*repeat\(2,\s*minmax\(0,\s*1fr\)\);/s,
    'les deux portes sont empilées verticalement sur une seule colonne pleine largeur');
  assert.match(navBasCss, /\.rpg-mode-menu__header \.rpg-mode-menu__switch\s*\{[^}]*position:\s*fixed;[^}]*bottom:\s*env\(safe-area-inset-bottom/s,
    'la navigation demeure au bas de la fenêtre');
  assert.match(battleCss, /\.rpg-mode-menu--jouer \.rpg-quests-jour\s*\{[^}]*grid-column:\s*1\s*\/\s*-1;\s*grid-row:\s*2;/s,
    'les quêtes du jour sont placées en dessous sur toute la largeur plutôt qu’à droite');
  assert.match(quetesCss, /\.rpg-quests-jour__liste\s*\{[^}]*grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/s,
    'les trois quêtes du jour s’alignent horizontalement côte à côte');
  // La récompense n'est plus un médaillon de compte mais un coffre doré à
  // ouvrir : le volume est peint dans le SVG, la profondeur vient d'une
  // transformation 3D posée sur le dessin.
  assert.match(coffreCss, /\.rpg-coffre-dore\s*\{[^}]*perspective:\s*\d+px;/s,
    'le coffre doré vit dans un espace en perspective');
  assert.match(coffreCss, /\.rpg-coffre-dore__dessin\s*\{[^}]*transform:\s*rotateX\([^)]*\)\s*rotateY\([^)]*\);/s,
    'le dessin du coffre est penché en 3D');
  assert.match(quetesJsx, /<RpgCoffreDore/, 'l’accueil monte le coffre doré pour les quêtes du jour');
  assert.doesNotMatch(quetesJsx, /rpg-quests-jour__medaillon/, 'le médaillon circulaire a laissé la place au coffre');
});

test('groupes échangés, onglet dédié Progression d’XP, accueil non scrollable et bouton « Jouer » texte seul à dégradé animé', () => {
  assert.equal((page.match(/rpg-mode-menu__onglet--secondaire\b/g) ?? []).length, 3,
    'trois onglets portent la classe du groupe secondaire (Profil, Paramètres, Messagerie)');
  assert.equal((page.match(/rpg-mode-menu__onglet--groupe-secondaire\b/g) ?? []).length, 1,
    'Profil ouvre le groupe secondaire en bas de la colonne');

  const navMarkup = page.slice(
    page.indexOf('<nav className="rpg-mode-menu__switch"'),
    page.indexOf('</nav>') + 6,
  );
  const posDeck = navMarkup.indexOf('aria-label="Deck"');
  const posSouk = navMarkup.indexOf('rpg-mode-menu__souk');
  const posCatalogue = navMarkup.indexOf('aria-label="Catalogue"');
  const posProgression = navMarkup.indexOf('rpg-mode-menu__progression');
  const posApprendre = navMarkup.indexOf('rpg-mode-menu__apprendre');
  const posProfil = navMarkup.indexOf('rpg-mode-menu__profil');
  const posParametres = navMarkup.indexOf('aria-label="Paramètres"');
  const posMessagerie = navMarkup.indexOf('rpg-mode-menu__messagerie');
  const posJouer = navMarkup.indexOf('rpg-mode-menu__jouer');
  assert.ok(
    posDeck > 0
      && posSouk > posDeck
      && posCatalogue > posSouk
      && posProgression > posCatalogue
      && posApprendre > posProgression
      && posProfil > posApprendre
      && posParametres > posProfil
      && posMessagerie > posParametres
      && posJouer > posMessagerie,
    'Deck/Souk/Catalogue/Progression en haut, puis Apprendre à jouer au-dessus du trait de Profil, puis Profil/Paramètres/Messagerie et Jouer',
  );

  const boutonJouerMarkup = navMarkup.slice(posJouer);
  assert.doesNotMatch(boutonJouerMarkup, /RpgModeIcon|rpg-mode-menu__onglet-icone|rpg-mode-menu__icone-3d/,
    'le bouton « Jouer » de la barre ne porte plus d’icône de deck');
  assert.match(boutonJouerMarkup, /<span className="rpg-mode-menu__onglet-libelle">Jouer<\/span>/,
    'le bouton « Jouer » garde uniquement son texte');

  assert.equal((navMarkup.match(/rpg-mode-menu__icone-3d(?![-\w])/g) ?? []).length, 7,
    'les sept onglets au-dessus de Jouer portent chacun un bouton 3D pour leur icône');
  for (const variante of ['deck', 'souk', 'catalogue', 'progression', 'profil', 'parametres', 'messagerie']) {
    assert.match(navMarkup, new RegExp(`rpg-mode-menu__icone-3d--${variante}\\b`),
      `l’onglet ${variante} a sa variante de bouton 3D`);
  }
  for (const nom of ['deck', 'catalogue', 'parametres', 'progression']) {
    assert.match(icones, new RegExp(`\\b${nom}:\\s*\\(`),
      `RpgModeIcon fournit le dessin vectoriel « ${nom} »`);
    assert.match(navMarkup, new RegExp(`<RpgModeIcon nom="${nom}" \\/>`),
      `l’onglet ${nom} utilise son icône dessinée`);
  }

  assert.match(actions, /<RpgQuetesDuJour\b/, 'l’accueil conserve les quêtes du jour');
  assert.doesNotMatch(actions, /<RpgPisteGains\b/, 'la progression d’XP n’encombre plus la page d’accueil');
  const ecranProgression = page.slice(
    page.indexOf(") : screen === 'progression' ? ("),
    page.indexOf(") : screen === 'souk' ? ("),
  );
  assert.ok(ecranProgression.length > 0, 'l’écran dédié à la progression d’XP existe');
  assert.match(ecranProgression, /<RpgPisteGains\b/, 'RpgPisteGains est monté dans l’onglet dédié Progression');
  assert.match(ecranProgression, /rpg-xp-screen__barre/, 'l’onglet Progression affiche la jauge d’XP');

  assert.match(navBasCss, /\.rpg-mode-menu__header \.rpg-mode-menu__switch\s*\{[^}]*position:\s*fixed;[^}]*flex-direction:\s*row/s,
    'la barre se lit horizontalement au bas de la fenêtre');
  assert.match(battleCss, /@keyframes rpg-jouer-degrade-mouvement\s*\{/,
    'le dégradé animé du bouton Jouer reste déclaré');
  assert.match(navBasCss, /\.rpg-mode-menu--jouer\s*\{[^}]*overflow-y:\s*auto/s,
    'le contenu peut défiler si la fenêtre est trop basse');
});

test('styles calculés : bannières, barre basse et bouton Jouer animé', () => {
  const profilCss = lire('../src/games/rpg-profil.css');
  const dom = new JSDOM(`<!doctype html><html><head><style>${battleCss}\n${profilCss}\n${tutorialCss}\n${quetesCss}\n${coffreCss}\n${navBasCss}</style></head><body>
    <div class="rpg-battle"><section class="rpg-mode-menu rpg-mode-menu--jouer">
      <div class="rpg-mode-menu__content">
        <header class="rpg-mode-menu__header">
          <div class="rpg-mode-menu__brand">
            <button type="button" class="rpg-mode-menu__accueil">⌛</button>
            <div class="rpg-mode-menu__brand-copy"><h1>Le <span>Sablier</span></h1></div>
          </div>
          <button type="button" class="rpg-mode-menu__fullscreen">⛶</button>
          <a class="rpg-mode-menu__quitter" href="/jeu">✕</a>
          <nav class="rpg-mode-menu__switch" aria-label="Modes de jeu">
            <button type="button" aria-label="Deck"><span class="rpg-mode-menu__onglet-icone rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--deck"><svg class="rpg-mode-icone"></svg></span><span class="rpg-mode-menu__onglet-libelle">Deck</span></button>
            <button type="button" class="rpg-mode-menu__souk" aria-label="Le Souk"><span class="rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--souk"><span class="rpg-mode-menu__souk-piece">◈</span></span><span class="rpg-mode-menu__onglet-libelle">Souk</span><span class="rpg-mode-menu__bourse-solde">250</span></button>
            <button type="button" aria-label="Catalogue"><span class="rpg-mode-menu__onglet-icone rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--catalogue"><svg class="rpg-mode-icone"></svg></span><span class="rpg-mode-menu__onglet-libelle">Catalogue</span></button>
            <button type="button" class="rpg-mode-menu__progression" aria-label="Progression"><span class="rpg-mode-menu__onglet-icone rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--progression"><svg class="rpg-mode-icone"></svg></span><span class="rpg-mode-menu__onglet-libelle">Progression</span><span class="rpg-mode-menu__progression-xp">42%</span></button>
            <button type="button" class="rpg-mode-menu__apprendre rpg-menu-button--tutorial" aria-label="Apprendre à jouer"><svg class="rpg-mode-icone rpg-mode-menu__apprendre-icone"></svg><span class="rpg-mode-menu__apprendre-texte">Apprendre à jouer</span><span class="rpg-mode-menu__apprendre-arrow">↗</span></button>
            <button type="button" class="rpg-mode-menu__profil rpg-mode-menu__onglet--secondaire rpg-mode-menu__onglet--groupe-secondaire" aria-label="Profil"><span class="rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--profil"><span class="rpg-mode-menu__profil-embleme">✦</span></span><span class="rpg-mode-menu__onglet-libelle">Profil</span><span class="rpg-mode-menu__profil-niveau">NIV. 3</span><span class="rpg-mode-menu__profil-xp"><i></i></span></button>
            <button type="button" class="rpg-mode-menu__onglet--secondaire" aria-label="Paramètres"><span class="rpg-mode-menu__onglet-icone rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--parametres"><svg class="rpg-mode-icone"></svg></span><span class="rpg-mode-menu__onglet-libelle">Paramètres</span></button>
            <button type="button" class="rpg-mode-menu__messagerie rpg-mode-menu__onglet--secondaire" aria-label="Messagerie"><span class="rpg-mode-menu__icone-3d rpg-mode-menu__icone-3d--messagerie"><span class="rpg-mode-menu__messagerie-mark">💬</span></span><span class="rpg-mode-menu__onglet-libelle">Messagerie</span></button>
            <button type="button" class="rpg-mode-menu__jouer is-active" aria-label="Jouer"><span class="rpg-mode-menu__onglet-libelle">Jouer</span></button>
          </nav>
        </header>
        <main class="rpg-mode-menu__play">
          <section class="rpg-mode-menu__hero"><img class="rpg-mode-menu__hero-keyart" src="/sablier-de-bab-el-keyart.jpg" alt="" /></section>
          <section class="rpg-mode-menu__modes-col">
            <div class="rpg-mode-menu__hero-actions">
              <button type="button" class="rpg-mode-carte rpg-menu-button rpg-menu-button--histoire"><img class="rpg-mode-carte__art" src="/cards/salem.jpg" alt="" /><span class="rpg-mode-carte__texte rpg-menu-button__text"><strong>Mode histoire</strong></span></button>
              <a class="rpg-mode-carte rpg-menu-button rpg-menu-button--en-ligne" href="/jeu/sablier-de-bab-el/defi"><img class="rpg-mode-carte__art" src="/cards/bouchra-guerriere-des-cretes.jpg" alt="" /><span class="rpg-mode-carte__texte rpg-menu-button__text"><strong>Duel en ligne</strong></span></a>
              <button type="button" class="rpg-mode-carte rpg-menu-button rpg-menu-button--conquete"><img class="rpg-mode-carte__art" src="/cards/tour-des-tenebres.jpg" alt="" /><span class="rpg-mode-carte__texte rpg-menu-button__text"><strong>Conquête</strong></span></button>
            </div>
          </section>
          <aside class="rpg-quests-jour">
            <div class="rpg-quests-jour__rail">
              <ul class="rpg-quests-jour__liste">
                <li class="rpg-quests-jour__quete is-encours"><div class="rpg-quests-jour__corps"><div class="rpg-coffre-dore is-encours is-gain-droite"></div></div><div class="rpg-quests-jour__capsule"></div></li>
              </ul>
            </div>
          </aside>
        </main>
        <footer class="rpg-mode-menu__footer"><span>LE SABLIER</span></footer>
      </div>
    </section></div>
  </body></html>`, { pretendToBeVisual: true });

  try {
    const doc = dom.window.document;
    const style = (sel) => dom.window.getComputedStyle(doc.querySelector(sel));

    assert.equal(style('.rpg-mode-menu--jouer').overflowY, 'auto');
    assert.equal(style('.rpg-mode-menu--jouer .rpg-mode-menu__content').overflow, 'visible');
    assert.equal(style('.rpg-mode-menu__header').position, 'sticky');
    assert.equal(style('.rpg-mode-menu__switch').position, 'fixed');
    assert.equal(style('.rpg-mode-menu__switch').flexDirection, 'row');

    // Modes à gauche, diaporama à droite et quêtes en dessous sur toute la largeur
    assert.equal(style('.rpg-mode-menu__modes-col').gridColumn, '1');
    assert.equal(style('.rpg-mode-menu__hero').gridColumn, '2');
    assert.equal(style('.rpg-mode-menu__modes-col').gridRow, '1');
    assert.equal(style('.rpg-mode-menu__hero-actions').gridTemplateColumns, 'minmax(0, 1fr)');
    assert.equal(style('.rpg-mode-carte').width, '100%');
    assert.equal(style('.rpg-mode-carte__art').objectFit, 'cover');
    assert.equal(style('.rpg-quests-jour').gridColumn, '1 / -1');
    assert.equal(style('.rpg-quests-jour').gridRow, '2');
    assert.ok(
      style('.rpg-quests-jour').backgroundColor === 'transparent'
      || style('.rpg-quests-jour').backgroundColor === 'rgba(0, 0, 0, 0)',
      'les quêtes flottent sans fond derrière le conteneur',
    );
    assert.equal(style('.rpg-quests-jour').backgroundImage, 'none');
    assert.equal(style('.rpg-coffre-dore').perspective, '340px');

    const boutons = [...doc.querySelectorAll('.rpg-mode-menu__switch > button')];
    assert.deepEqual(
      boutons.map((b) => (b.querySelector('.rpg-mode-menu__onglet-libelle') ?? b.querySelector('.rpg-mode-menu__apprendre-texte'))?.textContent),
      ['Deck', 'Souk', 'Catalogue', 'Progression', 'Apprendre à jouer', 'Profil', 'Paramètres', 'Messagerie', 'Jouer'],
    );

    const apprendreStyle = style('.rpg-mode-menu__apprendre');
    assert.equal(apprendreStyle.margin, '0px');
    const profilGroupeStyle = style('.rpg-mode-menu__onglet--groupe-secondaire');
    assert.equal(profilGroupeStyle.margin, '0px');

    const icone3dStyle = style('.rpg-mode-menu__icone-3d--progression');
    assert.equal(icone3dStyle.width, '40px');
    assert.equal(icone3dStyle.height, '40px');
    assert.equal(icone3dStyle.borderRadius, '10px');
    assert.match(icone3dStyle.boxShadow, /0(?:px)? 4px 0(?:px)?/);

    const jouerBtn = doc.querySelector('.rpg-mode-menu__jouer');
    assert.equal(jouerBtn.children.length, 1, 'le bouton Jouer ne contient que son libellé');
    const jouerStyle = style('.rpg-mode-menu__jouer');
    assert.equal(jouerStyle.margin, '0px');
    assert.equal(jouerStyle.position, 'relative');
    assert.equal(jouerStyle.textTransform, 'uppercase');
    assert.match(jouerStyle.backgroundImage, /linear-gradient/);
    assert.equal(jouerStyle.backgroundSize, '260% 260%');
    assert.match(jouerStyle.animation, /rpg-jouer-degrade-mouvement/);
    assert.equal(style('.rpg-mode-menu__switch').paddingBottom, '8px');

    const profilLibelleStyle = style('.rpg-mode-menu__profil .rpg-mode-menu__onglet-libelle');
    assert.equal(profilLibelleStyle.display, 'inline');
  } finally {
    dom.window.close();
  }
});

test('la croix « retour aux jeux » disparaît dans la coque PC et aucun bouton ne remet le jeu en fenêtre', () => {
  assert.match(page, /\{!desktopMode && \(\s*<a\s+className="rpg-mode-menu__quitter"/);
  // The Conquête map has its own fullscreen control; only the game/menu exit
  // controls are relevant to this guard.
  assert.doesNotMatch(page, /className=\{`rpg-mode-menu__fullscreen|className=\{`rpg-duel-nav__fullscreen/);
});


test('la vitrine remplit son cadre avec le Masque, Ressac et Brise-lame sans étirer leurs illustrations', () => {
  const hero = page.slice(page.indexOf('<section className="rpg-mode-menu__hero"'), page.indexOf('<div className="rpg-sand-fx"'));
  assert.match(hero, /\['marteau-du-tonnerre', 'ressac', 'brise-lame'\]/);
  assert.match(hero, /className="rpg-mode-menu__hero-keyart" src=\{cardArt\(id\)\}/);
  assert.match(hero, /data-motion-reduced=\{animReduite/);
  assert.match(battleCss, /\.rpg-mode-menu__hero-keyart\s*\{[^}]*object-fit:\s*cover/s);
  assert.match(page, /aria-label="Illustration précédente"/);
  assert.match(page, /aria-label="Illustration suivante"/);
  assert.match(page, /animReduite \|\| mouvementReduitSysteme/);
  assert.match(battleCss, /\.rpg-mode-menu__diapo\.is-active \{ opacity: 1/);
  assert.match(battleCss, /@media \(prefers-reduced-motion: reduce\)[\s\S]*?\.rpg-mode-menu__diapo, \.rpg-mode-menu__hero-copy \{ transition: none/);
});


test('les modes précèdent le diaporama dans le DOM et sur les petits écrans', () => {
  const accueil = page.slice(page.indexOf('<main className="rpg-mode-menu__play">'), page.indexOf(") : screen === 'tours' ? ("));
  assert.ok(accueil.indexOf('className="rpg-mode-menu__modes-col"') < accueil.indexOf('className="rpg-mode-menu__hero"'));
  const debutPortrait = battleCss.indexOf('@media (max-width: 700px),');
  const portrait = battleCss.slice(debutPortrait, battleCss.indexOf('@media (max-width: 900px)', debutPortrait));
  assert.match(portrait, /rpg-mode-menu__modes-col\s*\{[^}]*grid-column:\s*1;[^}]*grid-row:\s*1;/s);
  assert.match(portrait, /rpg-mode-menu__hero\s*\{[^}]*grid-column:\s*1;[^}]*grid-row:\s*2;/s);
  const paysage = battleCss.slice(battleCss.indexOf('@media (hover: none) and (pointer: coarse) and (orientation: landscape) and (max-height: 540px)'));
  assert.match(paysage, /rpg-mode-menu__modes-col\s*\{[^}]*grid-column:\s*1;[^}]*grid-row:\s*1;/s);
  assert.match(paysage, /rpg-mode-menu__hero\s*\{[^}]*grid-column:\s*2;[^}]*grid-row:\s*1;/s);
});

test('rampe bureau : changer une quête est proposé une fois par jour, hors de la jauge', () => {
  const jsx = lire('../src/games/RpgQuetesDuJour.jsx');
  const css = lire('../src/games/rpg-quetes-jour.css');

  // Le droit vient du module, pas d'un compteur refait à la main dans l'écran.
  assert.match(jsx, /remplacementDisponible\(quetes\)/);
  assert.match(jsx, /onRemplacerQuete/);
  // On ne le propose que sur une quête encore en cours : ni un coffre déjà
  // payé, ni un coffre prêt qu'on serait tenté de jeter.
  assert.match(jsx, /const changeable = etat === 'encours'/);
  assert.match(jsx, /disabled=\{!peutRemplacer\}/);
  assert.match(jsx, /data-jouer-remplacer=\{id\}/);

  // Un `progressbar` ne doit pas contenir de commande. La barre est un
  // composant à part qui ne rend que des `span` : le bouton ne peut pas s'y
  // retrouver, et la place lui est réservée dans la rangée.
  const jauge = jsx.slice(jsx.indexOf('function Jauge('), jsx.indexOf('/** Une quête du jour'));
  assert.match(jauge, /role="progressbar"/);
  assert.doesNotMatch(jauge, /<button|onClick/, 'aucune commande dans la barre');
  assert.match(jsx, /<Jauge[\s\S]{0,400}\/>\s*\n\s*\{changeable && \(/, 'la barre est rendue avant le bouton, en frère');
  assert.match(css, /\.has-remplacement \.rpg-quests-jour__jauge \{ padding-right: \d+px; \}/);
  assert.match(css, /\.rpg-quests-jour__quete \{[^}]*position: relative;/);

  // Épuisé, le bouton reste visible mais inerte — le joueur voit que le droit
  // existe et qu'il l'a consommé.
  const inerte = css.slice(css.indexOf('.rpg-quests-jour__remplacer:disabled'));
  assert.match(inerte, /cursor: not-allowed/);
  // Le glyphe est un SVG inline : les caractères non ASCII rendent à vide.
  assert.match(jsx, /data-jouer-remplacer[\s\S]{0,900}<svg viewBox="0 0 24 24"/);
});

test('la progression se lit en barre au-dessus du coffre, plus en fraction chiffrée', () => {
  const jsx = lire('../src/games/RpgQuetesDuJour.jsx');
  const css = lire('../src/games/rpg-quetes-jour.css');

  // Les trois fractions ont disparu de l'écran : quête, cachet et semaine.
  assert.doesNotMatch(jsx, /rpg-quests-jour__jauge-texte/, 'plus de « 0/8 » à côté de la barre');
  assert.doesNotMatch(jsx, /rpg-quests-jour__compte/, 'plus de « 0/3 » sur le cachet');
  assert.doesNotMatch(jsx, /rpg-quests-jour__serie/, 'plus de « 3/7 j » sur la semaine');
  assert.doesNotMatch(css, /jauge-texte|__compte|__serie/, 'leurs règles sont parties aussi');
  // Les trois endroits posent la même barre, au-dessus du coffre.
  assert.equal((jsx.match(/<Jauge/g) || []).length, 3, 'quête, cachet et semaine partagent la barre');

  // La fraction n'est pas perdue : elle reste annoncée et inspectable.
  assert.match(jsx, /aria-valuenow=\{progres\}/);
  assert.match(jsx, /aria-valuemax=\{objectif\}/);
  assert.match(jsx, /data-jouer-progres=\{`\$\{progres\}\/\$\{quete\.objectif\}`\}/);
  assert.match(jsx, /data-jouer-compte=/);
  assert.match(jsx, /data-jouer-serie=\{serie\}/);

  // Sans le texte à sa gauche, la piste n'est plus plafonnée : elle cadre le
  // coffre sur la largeur de la colonne.
  const piste = css.slice(css.indexOf('.rpg-quests-jour__jauge-piste {'));
  assert.doesNotMatch(piste.slice(0, piste.indexOf('}')), /max-width/, 'la piste prend la largeur disponible');
  // Et elle se voit même à 0 % : un sillon sombre cerclé, pas un aplat translucide.
  assert.match(piste.slice(0, piste.indexOf('}')), /background: rgba\(10, 9, 13/);
  assert.match(piste.slice(0, piste.indexOf('}')), /0 0 0 1px rgba\(255, 240, 205/);
});
