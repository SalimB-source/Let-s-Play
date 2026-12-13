/**
 * `npm run check:rpg-profil` — le profil joueur du Sablier : la barre d'XP, le
 * paquet offert à chaque palier, et le branchement dans le menu.
 *
 * Deux moitiés, comme pour le Souk :
 *
 *   - le **smoke** (`scripts/rpg-profil-smoke.jsx`), compilé par Vite en mode
 *     SSR et exécuté ici : l'écran monté pour de vrai, branché sur le vrai hook,
 *     l'XP versée par les gestes du contrat, les boutons cliqués dans le DOM, et
 *     la vraie page pour l'onglet du menu ;
 *   - les **gardes de source** : ce que le DOM ne peut pas dire — où vit la
 *     persistance, qui tire le paquet au hasard, ce qu'un niveau annoncé ne
 *     répète pas, et à quelle hauteur la cérémonie passe au-dessus de la table.
 */

import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { build } from 'vite';
import { JSDOM } from 'jsdom';

// ── Le smoke : l'écran monté pour de vrai ───────────────────────────────────
const environnementPrecedent = process.env.NODE_ENV;
await build({
  logLevel: 'error',
  build: { ssr: 'scripts/rpg-profil-smoke.jsx', outDir: 'node_modules/.cache/rpg-profil', emptyOutDir: true },
});
// `build()` force NODE_ENV=production dans CE processus : React chargerait sa
// version de production, sans `act`. On restaure la valeur d'origine.
if (environnementPrecedent === undefined) delete process.env.NODE_ENV;
else process.env.NODE_ENV = environnementPrecedent;

const dom = new JSDOM('<!doctype html><html><body></body></html>', {
  url: 'http://localhost/jeu/sablier-de-bab-el',
  pretendToBeVisual: true,
});
globalThis.window = dom.window;
globalThis.document = dom.window.document;
globalThis.requestAnimationFrame = dom.window.requestAnimationFrame.bind(dom.window);
globalThis.cancelAnimationFrame = dom.window.cancelAnimationFrame.bind(dom.window);
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const { checkRpgProfilEcran } = await import('../node_modules/.cache/rpg-profil/rpg-profil-smoke.js');
try {
  await checkRpgProfilEcran(assert);
} finally {
  dom.window.close();
}

// ── Les gardes de source ────────────────────────────────────────────────────
const lire = (chemin) => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');
/** Le code sans sa prose : une garde de source ne doit pas lire les commentaires. */
const sansCommentaires = (source) => source
  .replace(/\/\*[\s\S]*?\*\//g, '')
  .replace(/^\s*\/\/.*$/gm, '');

const page = lire('src/games/RpgDuelPage.jsx');
const pageCode = sansCommentaires(page);
const ecran = lire('src/games/RpgProfilJoueur.jsx');
const ecranCode = sansCommentaires(ecran);
const regles = lire('src/games/rpgProfil.js');
const reglesCode = sansCommentaires(regles);
const hook = lire('src/games/useSablierBourse.js');
const hookCode = sansCommentaires(hook);
const evenements = lire('src/games/rpgEvenementsDuel.js');
const boosters = lire('src/games/rpgBoosters.js');
const piste = lire('src/games/RpgPisteGains.jsx');
const pisteCode = sansCommentaires(piste);
const paquet = lire('src/games/RpgPaquetChemin.jsx');
const paquetCode = sansCommentaires(paquet);
const gains = lire('src/games/rpgProfilGains.js');
const gainsCode = sansCommentaires(gains);
const chronique = lire('src/games/RpgConqueteRecit.jsx');
const chroniqueCode = sansCommentaires(chronique);
const modeleChronique = lire('src/games/rpgConqueteRecit.js');
const vignettes = lire('tools/make-profil-vignettes.mjs');
const css = lire('src/games/rpg-profil.css');
const cssPiste = lire('src/games/rpg-piste-gains.css');
const cssChronique = lire('src/games/rpg-conquete-recit.css');
const cssMenu = lire('src/games/rpg-battle.css');
const decks = lire('src/games/useDecksSablier.js');
const fusion = lire('src/games/rpgDeckBuilder.js');

// 1. Les règles vivent dans le module : la courbe, la dette, le journal.
assert.match(reglesCode, /export const COURBE = Object\.freeze\(\{[\s\S]*?exposant: 1\.62/,
  'la courbe est une puissance écrite une fois');
assert.match(reglesCode, /Math\.max\(1, Math\.round\(COURBE\.base \* Math\.pow\(index \+ 1, COURBE\.exposant\)\)\)/,
  'et le seuil d’un palier se calcule, il ne s’écrit pas en table');
assert.match(reglesCode, /const SEUILS = Object\.freeze\(Array\.from\(\{ length: COURBE\.niveauMax \}/,
  'soixante seuils calculés une fois, au chargement');
assert.match(reglesCode, /export function boostersDus\(profil\) \{[\s\S]{0,220}franchis - base\.boostersOfferts/,
  'la dette de paquets est déduite du niveau et des paquets déjà offerts');
assert.ok(!/boostersDus: /.test(reglesCode) && !/niveau: niveauDeXp/.test(reglesCode),
  'ni la dette ni le niveau ne sont des champs stockés : aucune sauvegarde ne peut mentir');
assert.match(reglesCode, /export const RPG_PROFIL_STORAGE_KEY = 'letsplay_sablier_profil_v1';/,
  'la clé de l’appareil suit la convention des autres moitiés');
assert.match(reglesCode, /export function fusionnerProfils\(local, distant\)/, 'et la fusion est monotone');
assert.match(reglesCode, /export function chargerProfil\(/, 'le profil se relit');
assert.match(reglesCode, /export function sauverProfil\(/, 'et s’écrit');

// 2. L'écran reste présentationnel : aucune règle, aucun stockage.
for (const interdit of ['localStorage', 'chargerProfil', 'sauverProfil', 'useSablierBourse', 'gagnerXp']) {
  assert.ok(!ecranCode.includes(interdit), `l’écran ne touche pas à ${interdit} : la persistance vit dans le hook`);
}
assert.match(ecran, /import '\.\/rpg-profil\.css';/, 'et il porte sa propre feuille de style');
assert.match(ecranCode, /progressionDeXp\(profil\?\.xp \?\? 0\)/, 'la barre est une lecture pure des règles');
assert.ok(!/\b(26|80|154|246|353)\b/.test(ecranCode.replace(/data-profil[^ ]*/g, '')),
  'aucun seuil écrit à la main dans l’écran');

// La carte est **dépouillée** : ce que le joueur voulait, c'est un écran lisible,
// pas un tableau de bord. Les chiffres existent toujours — dans `rpgProfil.js` et
// au Souk — mais aucun ne s'affiche ici.
for (const interdit of ['paliersAVenir', 'BAREME_XP', 'RANGS', 'rangDeNiveau', 'RpgCreditIcon',
  'rpg-profil__stats', 'rpg-profil__bareme', 'rpg-profil__journal', 'rpg-profil__courbe',
  'rpg-profil__sync', 'rpg-profil__rang']) {
  assert.ok(!ecranCode.includes(interdit), `l’écran n’affiche plus ${interdit}`);
}
assert.doesNotMatch(ecranCode, /className="rpg-profil__section"/,
  'le panneau reste sans sections de tableau de bord');
// Ce qui reste : l'identité, le niveau, la barre, le chemin vers les paquets, et
// trois gestes — un visage, un emblème, une table.
for (const attendu of ['rpg-profil__medaillon', 'data-profil-niveau', 'data-profil-xp', 'data-profil-emblemes',
  'data-profil-avatars', 'data-profil-plateaux', 'data-profil-medaille',
  'data-profil-pseudo-saisie', 'data-profil-retour', 'data-profil-cadre', 'data-profil-titre']) {
  assert.ok(ecranCode.includes(attendu), `l’écran garde ${attendu}`);
}
// La piste des gains a quitté la carte pour l'écran Jouer : la carte **porte** ce
// qui est gagné (un cadre peint, un titre écrit), elle n'annonce plus ce qui
// reste à gagner. Une carte qui remonterait la piste remettrait un tableau de
// bord là où le joueur voulait un écran lisible.
for (const interdit of ['RpgPisteGains', 'RpgProfilPiste', 'data-piste', 'pisteDesGains', 'onChoisirCadre', 'onChoisirTitre']) {
  assert.ok(!ecranCode.includes(interdit), `la carte ne monte plus la piste des gains (${interdit})`);
}
// Ce qui reste des gains sur la carte se **peint** : le cadre est un attribut que
// la feuille de style transforme en anneau, le titre une ligne sous le pseudo.
assert.match(css, /\.rpg-profil__tete\[data-profil-cadre='astrolabe'\]::before \{/,
  'les cadres sont peints en CSS, sans un asset de plus');
assert.match(css, /animation: rpg-profil-astrolabe 64s linear infinite;/, 'l’astrolabe tourne lentement');
assert.match(css, /@keyframes rpg-profil-astrolabe \{ to \{ transform: rotate\(360deg\); \} \}/,
  'sa rotation est une image clé');
assert.match(css, /\.rpg-profil__titre \{/, 'et le titre gagné a sa ligne');
assert.ok(ecranCode.includes('data-profil-attente-aller'), 'et le bandeau des paquets dus mène au Souk');
// Les vignettes sont des **fonds peints** des boutons, pas des `<img>` dans le
// flux : ce sont des décors de choix, le nom accessible porte déjà le personnage
// et le lieu — et jsdom ne charge de toute façon aucun fond.
assert.ok(!/<img/.test(ecranCode) && !/<img/.test(pisteCode),
  'ni la carte ni la piste des gains ne chargent d’image dans le flux du document');
assert.ok(ecranCode.includes('backgroundImage'), 'les vignettes arrivent par `background-image`');
// Chaque geste **nomme** ce qu'il choisit : le nom de la table est peint sur sa
// tuile, l'étiquette du geste écrit le nom du choix courant, et l'emblème se
// pose en sceau sur le visage. Cliquer doit se lire, pas seulement déplacer un
// anneau de 44 px autour d'un glyphe.
for (const attendu of ['rpg-profil__plateau-nom', 'rpg-profil__cachet', 'emblemeChoisi', 'tableChoisie',
  'data-profil-cachet={emblemeChoisi.id}', 'Visage{avatar ? <b>']) {
  assert.ok(ecranCode.includes(attendu), `l’écran nomme ce qu’il choisit (${attendu})`);
}
assert.ok(ecran.split('\n').length < 510,
  `la carte tient en un seul écran et trois gestes (${ecran.split('\n').length} lignes)`);
assert.ok(piste.split('\n').length < 460,
  `la piste a son propre fichier, et reste lisible (${piste.split('\n').length} lignes)`);

// 3. La page branche l'onglet, l'écran et la cérémonie.
assert.match(page, /import RpgProfilJoueur from '\.\/RpgProfilJoueur\.jsx';/, 'la page importe l’écran');
assert.match(page, /import RpgPisteGains from '\.\/RpgPisteGains\.jsx';/, 'et la piste des gains');
assert.match(page, /import RpgConqueteRecit from '\.\/RpgConqueteRecit\.jsx';/, 'et la chronique intégrée à la Conquête');
assert.doesNotMatch(page, /import RpgStory(?:Campaign|Scene|Journal|BabEl)/,
  'aucun composant de l’ancienne campagne autonome n’est monté dans le parcours actif');
assert.match(page, /import RpgBoosterOuverture from '\.\/RpgBoosterOuverture\.jsx';/,
  'et la cérémonie — montée par la page, pas par l’écran, parce qu’un palier tombe aussi en plein duel');
assert.match(page, /from '\.\/rpgProfil\.js';/, 'les règles viennent du module');
assert.match(pageCode, /className=\{`rpg-mode-menu__profil rpg-mode-menu__onglet--secondaire rpg-mode-menu__onglet--groupe-secondaire\$\{screen === 'profil' \? ' is-active' : ''\}`\}/,
  'l’onglet Profil ouvre le groupe secondaire du menu');
assert.match(pageCode, /rpg-mode-menu__onglet--groupe-secondaire/, 'le groupe Profil / Paramètres / Messagerie est marqué');
assert.match(pageCode, /onChangeScreen\('profil'\)/, 'et il mène à l’écran');
assert.match(pageCode, /screen === 'profil' \? \(\s*<RpgProfilJoueur/, 'l’écran est une branche du menu');
assert.match(pageCode, /data-profil-onglet=\{niveauOnglet\}/, 'l’onglet affiche le niveau');
assert.match(pageCode, /data-profil-pastille/, 'et la pastille des paquets dus');
assert.match(pageCode, /paquetsDePalierEnAttente > 0 &&/, 'qui ne s’affiche que s’il y a quelque chose à offrir');
assert.match(pageCode, /aria-label=\{ariaOngletProfil\}/, 'l’onglet se décrit pour qui ne le voit pas');
// L'`aria-label` est construit dans une variable : un gabarit multiligne
// injecterait l'indentation dans le nom accessible.
assert.match(pageCode, /const ariaOngletProfil = \[[\s\S]{0,400}?\.filter\(Boolean\)\.join\(', '\);/,
  'le nom accessible est une liste filtrée, pas un gabarit indenté');

// La page donne le profil au menu…
for (const prop of [
  'profil={profilJoueur}', 'barreXp={barreXp}', 'paquetsDePalierEnAttente={paquetsDePalierEnAttente}',
  'nomCompte={nomProfilJoueur}', 'onRenommerProfil={renommerLeProfil}', 'onChoisirEmbleme={choisirUnEmblemeProfil}',
]) {
  assert.ok(pageCode.includes(prop), `le menu reçoit ${prop}`);
}
// …et le menu le rend à l'écran, avec les gestes qui remontent au hook.
// Dépouillé jusque dans ses props : l'écran ne reçoit que le profil et le nom du
// compte. Ni collection, ni portefeuille, ni quêtes, ni état de synchronisation.
for (const prop of [
  'profil={profil}', 'nomCompte={nomCompte}', 'onRenommer={onRenommerProfil}',
  'onChoisirEmbleme={onChoisirEmbleme}', 'onChoisirAvatar={onChoisirAvatar}',
  'onChoisirPlateau={onChoisirPlateau}', 'onPlaySfx={play}', "onExit={() => onChangeScreen('jouer')}",
]) {
  assert.ok(pageCode.includes(prop), `l’écran reçoit ${prop}`);
}
for (const prop of [
  'onChoisirAvatar={choisirUnAvatarProfil}', 'onChoisirPlateau={choisirUnPlateauProfil}',
  'onChoisirCadre={choisirUnCadreProfil}', 'onChoisirTitre={choisirUnTitreProfil}',
]) {
  assert.ok(pageCode.includes(prop), `le menu reçoit ${prop}`);
}
// Les gestes du hook sont **renommés** en entrant dans la page : écrire
// `choisirUnEmblemeProfil` tout seul déstructure un champ qui n'existe pas, le
// prop part `undefined`, et cliquer un emblème ne fait plus rien — sans erreur,
// sans trace. Le renommage est donc gardé ici, nom par nom.
for (const [duHook, deLaPage] of [
  ['choisirUnEmbleme', 'choisirUnEmblemeProfil'],
  ['choisirUnAvatar', 'choisirUnAvatarProfil'],
  ['choisirUnPlateau', 'choisirUnPlateauProfil'],
  ['choisirUnCadre', 'choisirUnCadreProfil'],
  ['choisirUnTitre', 'choisirUnTitreProfil'],
]) {
  assert.match(pageCode, new RegExp(`${duHook}:\\s*${deLaPage}`), `la page renomme ${duHook} en ${deLaPage}`);
}
assert.match(pageCode, /data-profil-onglet-avatar=\{avatarOnglet\.id\}/,
  'l’onglet Profil porte le visage choisi, à la place du glyphe');
const brancheProfil = pageCode.split('<RpgProfilJoueur')[1]?.split('/>')[0] ?? '';
for (const retiree of ['portefeuille=', 'quetes=', 'collection=', 'statutSync=', 'onChoisirCadre=', 'onChoisirTitre=']) {
  assert.ok(!brancheProfil.includes(retiree), `l’écran ne reçoit plus ${retiree}`);
}
assert.match(pageCode, /<RpgProfilJoueur[\s\S]{0,600}onOuvrirSouk=\{\(\) => \{ play\('menu'\); onChangeScreen\('souk'\); \}\}/,
  'et l’écran mène au Souk, là où les paquets dus s’ouvrent');

// 4. Le profil vient du hook, et le hook seul écrit.
assert.match(pageCode, /const \{[\s\S]{0,900}?profil: profilJoueur,[\s\S]{0,900}?barreXp,[\s\S]{0,900}?boostersEnAttente: paquetsDePalierEnAttente,[\s\S]{0,900}?monteeNiveau,[\s\S]{0,900}?fermerMonteeNiveau,[\s\S]{0,900}?renommerLeProfil,[\s\S]{0,900}?choisirUnEmbleme: choisirUnEmblemeProfil/,
  'le profil, sa barre et ses gestes viennent du hook de bourse');
assert.ok(!pageCode.includes('chargerProfil(') && !pageCode.includes('sauverProfil('),
  'la page n’écrit jamais le profil elle-même');
assert.match(hookCode, /profil: normaliserProfil\(chargerProfil\(\)\)|profil: chargerProfil\(\)/,
  'le hook relit le profil de l’appareil au montage');
assert.match(hookCode, /sauverProfil\(suivant\.profil\)/, 'et l’écrit à chaque geste');
assert.match(hookCode, /barreXp: progressionDuProfil\(profil\)/, 'la barre affichée est celle des règles');
assert.match(hookCode, /boostersEnAttente: boostersDus\(profil\)/, 'la dette est déduite, jamais recopiée');
assert.match(hookCode, /renommerLeProfil|choisirUnEmbleme/, 'les deux gestes d’identité sont du hook');

// 5. Le paquet offert : tiré au hasard, jamais payé, marqué au journal.
assert.match(hookCode, /ouvrirBoosterOffert\(\{/, 'la montée de niveau ouvre un paquet offert');
assert.match(boosters, /export function ouvrirBoosterOffert/, 'dont la règle vit avec les autres paquets');
assert.match(sansCommentaires(boosters), /prix: 0/, 'et il ne coûte rien');
assert.match(hookCode, /const rayon = tirerParmi\(rayons, rngRef\.current\);/,
  'le rayon est tiré **à chaque paquet** : « au hasard » veut dire à chaque fois');
assert.match(hookCode, /profil = marquerBoosterOffert\(profil\);/,
  'chaque paquet ouvert solde un palier dû');
assert.match(hookCode, /paquets: paquets\.length,\n\s*prix: 0,/, 'la cérémonie annonce un paquet offert, à zéro');
assert.match(hookCode, /offert: true,/, 'et le dit à l’écran');
// La dette attend au lieu de se perdre, et ne se répète pas en boucle.
assert.match(hookCode, /if \(ouvertureRef\.current \|\| monteeRef\.current\) return null;/,
  'une cérémonie à l’écran reporte le paquet : la dette attend');
assert.match(hookCode, /essaiPaliersRef\.current === dus/,
  'et une dette qu’on n’a pas pu régler n’est pas réannoncée à chaque geste');
assert.match(hookCode, /essaiPaliersRef\.current = null;/, 'un paquet tiré remet le compteur à zéro');
assert.match(hookCode, /fermerMonteeNiveau = useCallback\(\(\) => \{\n\s*monteeRef\.current = null;\n\s*setMonteeNiveau\(null\);\n\s*reglerPaliers\(\);/,
  'fermer l’annonce règle ce qui reste dû');
assert.match(hookCode, /if \(suite\.niveaux > 0 \|\| boostersDus\(suite\.profil\) > 0\) reglerPaliers\(\);/,
  'un palier sonné règle sa dette tout de suite');

// 6. L'XP suit les gestes du duel, et le butin de la tour seulement s'il est versé.
assert.match(sansCommentaires(evenements), /export function xpDeLEvenement/, 'l’XP d’un geste est une règle du contrat');
assert.match(sansCommentaires(evenements), /if \(butin\) \{[\s\S]{0,200}xp \+= XP\.tourTerminee;/,
  'la tour ne monte la barre que si le butin a été payé');
assert.match(sansCommentaires(evenements), /toursTerminees: \(stats\?\.toursTerminees \?\? 0\) \+ 1/,
  'et le compteur suit le butin');
assert.ok(!/'creature-invoquee'|'magie-lancee'|'arme-jouee'/.test(
  sansCommentaires(evenements).split('export function xpDeLEvenement')[1]?.split('}')[0] ?? '',
), 'une carte posée ne paie qu’une fois : les gestes précis ne doublent pas `carte-jouee`');
assert.match(hookCode, /verserXp\(/, 'les gains hors duel — quête, Cachet, leçon — montent la même barre');
assert.match(pageCode, /setAnnonceGain\(\{[\s\S]{0,400}?xp: paiement\.xp/, 'la victoire annonce l’XP gagnée');
assert.match(pageCode, /data-victoire-xp=\{annonceGain\.xp \?\? 0\} data-victoire-niveaux=\{annonceGain\.niveaux \?\? 0\}/,
  'et l’écran de fin la montre, avec les paliers qui ont sonné');
// L'écran de fin porte une vraie barre : elle monte du total d'avant la partie
// à celui du moment, et se voit donc franchir un palier.
assert.match(pageCode, /function BarreXpFinDeDuel\(\{ depart = 0, arrivee = 0, legende = null \}\)/,
  'la barre de fin de duel est son propre composant');
assert.match(pageCode, /const xpAvantDuelRef = useRef\(\{ session: sessionDuelRef\.current, xp: profilJoueur\?\.xp \?\? 0 \}\)/,
  'elle part de l’XP d’avant la partie');
assert.match(pageCode, /xpAvantDuelRef\.current = \{ session: sessionDuelRef\.current, xp: xpProfilRef\.current \};/,
  'que chaque nouvelle partie remet à l’heure');
assert.match(pageCode, /const xpFinDeDuel = !modePvp && vainqueur && xpAvantDuel\?\.session === sessionDuelRef\.current/,
  'elle vaut pour la victoire comme pour la défaite — jamais en ligne');
assert.match(pageCode, /<BarreXpFinDeDuel\s+depart=\{xpFinDeDuel\.depart\}\s+arrivee=\{xpFinDeDuel\.arrivee\}/,
  'et c’est l’écran de fin qui la monte');
assert.match(pageCode, /if \(depuis === cible\) return undefined;/,
  'sans rien animer quand rien n’a bougé');
assert.match(pageCode, /trameRef\.current = requestAnimationFrame\(pas\);/,
  'la montée se joue trame par trame, pas d’un coup');
assert.match(pageCode, /\(prefers-reduced-motion: reduce\)/,
  'et respecte le réglage « réduire les animations »');
assert.match(pageCode, /niveau \$\{barre\.niveau\} atteint, un paquet s’ouvre/,
  'elle promet le paquet quand un palier vient de sonner');
assert.match(pageCode, /data-xp-gain=\{gain\}/, 'et annonce le gain de la partie');
assert.match(cssMenu, /\.rpg-overlay__xp-piste \{/, 'la piste de la barre a son style');
assert.match(cssMenu, /@media \(prefers-reduced-motion: reduce\) \{\n  \.rpg-overlay__xp,/,
  'dont une version sans animation');

// 7. La cérémonie passe au-dessus de la table, et l'annonce seule existe aussi.
assert.match(pageCode, /function MonteeDeNiveau\(\{ montee, profil, cardArt, onFermer, onPlaySfx \}\)/,
  'la montée de niveau est son propre composant de page');
assert.match(pageCode, /if \(montee\.ouverture\) \{[\s\S]{0,200}<RpgBoosterOuverture/,
  'un paquet tiré monte la cérémonie du Souk');
assert.match(pageCode, /<RpgBoosterOuverture\s+key=\{montee\.token\}/,
  'et la cérémonie porte `key` : deux paquets dus de suite repartent du sachet');
assert.match(hookCode, /token: \(tokenPalierRef\.current \+= 1\)/,
  'le jeton est un compteur, pas une horloge : deux règlements tombent dans le même tick');
assert.match(pageCode, /className="rpg-niveau-toast" role="status" aria-live="polite"/,
  'sinon une annonce seule, polie pour les lecteurs d’écran');
assert.match(pageCode, /data-niveau-toast=\{montee\.vers\}/, 'qui dit le niveau atteint');
assert.match(pageCode, /data-niveau-dus=\{dus\}/, 'et les paquets qui attendent');
assert.equal(pageCode.match(/<MonteeDeNiveau/g)?.length, 2,
  'montée dans le menu et en fin de duel, jamais derrière un écran narratif');
assert.match(pageCode, /\{!partieEnCours && \(\s*<MonteeDeNiveau/,
  'jamais pendant une partie en cours : sur la table, la cérémonie attend la fin du duel');
assert.match(pageCode, /useSablierBourse\(\{[\s\S]{0,300}?partieEnCours,\s*\}\)/,
  'la page dit au hook quand une partie est en cours');
assert.match(hookCode, /if \(partieEnCoursRef\.current\) return null;/,
  'le hook n’ouvre aucun paquet de palier tant qu’une partie est en cours');
assert.match(hookCode, /if \(!partieEnCours\) reglerPaliers\(\);/,
  'et il règle les paliers en attente dès que la partie est terminée');
assert.match(pageCode, /montee=\{monteeNiveau\}[\s\S]{0,200}onFermer=\{fermerMonteeNiveau\}/,
  'et elle se ferme par le geste du hook');
assert.match(css, /\.rpg-battle \.rpg-souk__ceremonie\[data-souk-ceremonie-offert\] \{ z-index: 10045; \}/,
  'la cérémonie offerte passe au-dessus de la table (nav 900, journal 80)');
assert.match(css, /\.rpg-niveau-toast \{[\s\S]{0,200}z-index: 10040;/,
  'l’annonce seule passe au-dessus aussi, sous la cérémonie');
assert.ok(css.indexOf('.rpg-niveau-toast') > css.indexOf('z-index: 10045'),
  'et l’ordre des feuilles tient : le profil vient après le combat');

// 8. L'onglet tient sur téléphone, où le menu empile ses libellés.
assert.match(css, /\.rpg-mode-menu__switch button\.rpg-mode-menu__profil \.rpg-mode-menu__profil-embleme,[\s\S]{0,400}?\.rpg-mode-menu__profil-pastille \{\s*display: inline;/,
  'les `span` de l’onglet sont qualifiés et gardent leur ligne : sous 560 px le menu les empile tous');
assert.match(css, /\.rpg-mode-menu__switch button\.rpg-mode-menu__profil \.rpg-mode-menu__profil-xp \{[\s\S]{0,120}display: block/,
  'et la piste d’XP reste un bloc, elle');
assert.match(cssMenu, /\.rpg-mode-menu__switch button span \{[^}]*display: block/,
  'c’est bien la règle du menu qui empile — d’où la spécificité');
assert.match(css, /@media \(max-width: 1100px\) \{[\s\S]{0,320}rpg-mode-menu__onglet-libelle \{ display: none; \}/,
  'sous 1100 px, le libellé s’efface et l’emblème reste');
assert.match(css, /@media \(max-width: 1100px\) \{[\s\S]{0,400}button\.rpg-mode-menu__profil \.rpg-mode-menu__profil-xp \{ width: 26px; \}/,
  'et la piste réduite garde la même spécificité que celle qu’elle réduit');

// 9. Le profil voyage avec le reste de l'état, jamais seul.
assert.match(decks, /profil: chargerProfil\(\),/, 'l’atelier de decks transporte le profil');
assert.match(decks, /sauverProfil\(fusion\.etat\.profil\);/, 'et ne l’écrase pas au passage');
assert.match(sansCommentaires(fusion), /const profil = fusionnerProfils\(local\?\.profil, distant\?\.profil\)\.profil;/,
  'la fusion de l’état entier fusionne le profil');
assert.match(sansCommentaires(fusion), /const modifie = [\s\S]{0,500}JSON\.stringify\(\{ decks, supprimes, collection, acquis, bourse, quetes, histoire, profil \}\) !== JSON\.stringify\(\{/,
  'et sait dire si le profil a bougé');
assert.match(sansCommentaires(fusion), /profil: normaliserProfil\(local\?\.profil\)/,
  'la comparaison s’appuie sur le profil local normalisé');
assert.match(hookCode, /const profil = fusionnerProfils\(chargerProfil\(\), fusion\.etat\.profil\)\.profil;/,
  'le hook fusionne ce que le compte renvoie — l’XP au maximum, jamais le dernier arrivé');

// 11. La piste des gains : un chemin qui défile, et deux cosmétiques portés.
// La carte était dépouillée de ses paliers à venir ; la piste les rend, mais
// comme un **chemin de gains** — pas un tableau de chiffres. Ce qui est gardé :
// aucun compteur, aucun barème, aucune formule de courbe à l'écran.
assert.match(gainsCode, /export const CADRES = Object\.freeze\(\[/, 'les cadres sont un catalogue gelé');
assert.match(gainsCode, /export const TITRES = Object\.freeze\(\[/, 'les titres aussi');
assert.match(gainsCode, /export function pisteDesGains\(profil, \{ apres = 8/,
  'la piste part du niveau en cours et pousse de huit niveaux au-delà du rang');
assert.match(gainsCode, /prochain\.niveau : niveau \+ suite\) \+ suite/,
  'sa fin est le prochain rang, plus ces huit niveaux');
assert.match(gainsCode, /Math\.min\(COURBE\.niveauMax,/, 'et jamais au-delà de la courbe');
assert.match(gainsCode, /gains\.push\(\{ \.\.\.GAIN_PAQUET, sorte: 'paquet', niveau: n \}\)/,
  'chaque niveau ferme sa liste par un paquet offert');
// Ce qui est gagné se **calcule** depuis le niveau — donc depuis l'XP. Aucune
// liste de possessions à écrire, donc rien à tricher dans une sauvegarde.
assert.match(gainsCode, /return niveauDe\(profil\) >= cadre\.niveau \? cadre : CADRES\[0\];/,
  'un cadre volé retombe sur celui du départ');
assert.match(gainsCode, /return niveauDe\(profil\) >= titre\.niveau \? titre : null;/,
  'un titre volé retombe sur aucun titre');
assert.match(gainsCode, /export function cadrePortable\(profil, cadreId\)/, 'porter se mérite');
assert.match(hookCode, /if \(!cadrePortable\(avant\.profil, cadreId\)\) return false;/,
  'et le hook refuse un cadre hors de portée');
assert.match(hookCode, /if \(!titrePortable\(avant\.profil, titreId\)\) return false;/,
  'comme un titre hors de portée');
// Le module des règles ne connaît pas le catalogue des gains : il garde deux
// chaînes propres, la validation se fait à la lecture — comme les visages.
assert.ok(!reglesCode.includes('rpgProfilGains'), 'le profil ignore les gains : il garde des chaînes');
assert.match(reglesCode, /cadre: normaliserChoix\(brut\.cadre\)/, 'et borne ce qu’il garde');
assert.match(reglesCode, /cadre: recent\.cadre \?\? ici\.cadre \?\? la\.cadre/,
  'la fusion ne perd pas un cadre porté d’un seul côté');
assert.ok(!gainsCode.includes('rpgAvatars') && !gainsCode.includes('rpgPlateaux') && !gainsCode.includes('rpgCards'),
  'les gains ne connaissent ni les visages, ni les tables, ni les cartes');
// La piste est présentationnelle : aucune écriture, aucun stockage.
for (const interdit of ['localStorage', 'sauverProfil', 'useSablierBourse', 'fetch(']) {
  assert.ok(!pisteCode.includes(interdit), `la piste ne persiste ni ne synchronise l’état (${interdit})`);
}
assert.match(pisteCode, /useState/, 'les sélections de page et de palier restent un état d’interface local');
assert.match(piste, /import '\.\/rpg-piste-gains\.css';/, 'et elle porte sa propre feuille de style');
assert.match(piste, /import '\.\/rpg-souk\.css';/, 'le vrai paquet du Souk vient avec sa feuille');
assert.match(piste, /import RpgPaquetChemin from '\.\/RpgPaquetChemin\.jsx';/,
  'la piste délègue le paquet au composant du jeu');
assert.match(pisteCode, /data-palier=\{palier\.niveau\}/, 'chaque palier est marqué pour les vérifications');
assert.match(pisteCode, /data-palier-etat=\{palier\.etat\}/, 'son état aussi');
assert.match(pisteCode, /data-palier-gain=\{palier\.vedette\.sorte\}/, 'et ce qu’il rapporte');
assert.match(pisteCode, /aria-current=\{estCourant \? 'step' : undefined\}/,
  'le palier en cours se dit à qui ne le voit pas');
assert.match(pisteCode, /aria-pressed=\{estSelectionne\}/,
  'la colonne annonce aussi si elle est sélectionnée');
assert.match(pisteCode, /palier\.gagne \? 'is-gagne' : 'is-verrouille'/,
  'les paliers verrouillés restent visibles sans présenter leur gain comme acquis');
assert.match(pisteCode, /if \(palier\.gagne && palier\.cosmetique\)/,
  'seul un cosmétique débloqué peut être porté depuis la piste');
assert.match(pisteCode, /setNiveauSelectionne\(palier\.niveau\)/,
  'le clic sélectionne localement le palier et son panneau de détail');
assert.match(pisteCode, /onPlaySfx\?\.\('menu'\)/, 'la navigation de la piste sonne le menu');

// ── Le vrai paquet sur la timeline ─────────────────────────────────────────
// Chaque niveau offre un paquet : la piste ne peint plus un sachet générique,
// elle reprend les classes du sachet que la cérémonie du Souk ouvre, avec la
// peinture de la vitrine. Le dos de carte en miniature dépasse toujours
// derrière : cinq cartes face cachée, jamais un tirage montré à l'avance.
assert.match(pisteCode, /vignetteDosDeCarte\(BASE_URL\)/, 'la miniature vient de la vignette du dos de carte');
assert.match(paquetCode, /className="rpg-piste__carte" style=\{\{ backgroundImage: `url\("\$\{dos\}"\)` \}\}/,
  'peinte en fond, pas en `<img>` dans le flux');
assert.match(paquetCode, /className="rpg-piste__sachet-ancre rpg-souk__sachet-ancre"/,
  'l’ancre du sachet vient du Souk');
assert.match(paquetCode, /className="rpg-piste__sachet rpg-souk__sachet"/,
  'le sachet porte les vraies classes du Souk');
assert.match(paquetCode, /rpg-souk__sachet-corps/, 'avec le corps du sachet du jeu');
assert.match(paquetCode, /cardArt\(rayon\.vitrine\)/, 'et l’illustration de la vitrine du rayon');
assert.match(paquetCode, /rpg-souk__sachet-languette/, 'et sa languette crantée');
assert.match(paquetCode, /TAUX\.cartes/, 'qui annonce les cinq cartes');
assert.match(gainsCode, /export const DOS_DE_CARTE_SOURCE = 'dos-de-carte\.jpg';/,
  'la source de la vignette est écrite une fois');
assert.match(gainsCode, /export const DOS_DE_CARTE_REVISION = '[^']+';/,
  'et sa révision casse le cache des navigateurs');
assert.match(gainsCode, /export function vignetteDosDeCarte\(baseUrl = '\/'\) \{/,
  'l’URL se construit comme celles des visages et des tables');
assert.ok(existsSync(new URL('../public/profil/dos-de-carte.webp', import.meta.url)),
  'la vignette est dans `public/` — `tools/make-profil-vignettes.mjs` la régénère');
assert.match(vignettes, /DOS_DE_CARTE_LARGEUR,/, 'l’outil la taille depuis la même constante');
assert.match(vignettes, /DOS_DE_CARTE_SOURCE,/, 'la source aussi vient du module');
assert.match(vignettes, /const sortie = path\.join\(PUBLIC, vignetteDosRelative\(\)\);/,
  'et son nom aussi — un seul endroit où l’URL est écrite');
assert.match(vignettes, /hauteur: Math\.round\(\(DOS_DE_CARTE_LARGEUR \* 5\) \/ 4\),/,
  'au format des cartes du Sablier, quatre pour cinq');
assert.match(cssPiste, /\.rpg-piste__carte \{[\s\S]{0,300}background-size: cover;/, 'la miniature couvre le paquet');
assert.match(cssPiste, /\.rpg-piste__paquet-reel \.rpg-souk__sachet-languette \{[\s\S]{0,200}border-width: 1px;/,
  'le sceau du sachet reste visible en miniature');
assert.match(cssPiste, /\.rpg-piste__sachet \{\s*transform-style: preserve-3d;/,
  'le sachet garde son volume');
for (const face of ['face', 'cote', 'top']) {
  assert.ok(cssPiste.includes(`.rpg-piste__sachet-${face} {`), `le sachet a sa pièce « ${face} »`);
}
assert.match(cssPiste, /@keyframes rpg-piste-sachet \{/, 'et il tourne lentement sur lui-même');
assert.match(cssPiste, /\.rpg-piste__paquet-reel \.rpg-souk__sachet-ancre \{/,
  'la miniature réduit le vrai sachet sans le redessiner');
// Chaque récompense est annoncée en toutes lettres dans le nom accessible,
// puis détaillée dans le panneau du palier sélectionné.
assert.match(pisteCode, /const LIBELLES_SORTE = Object\.freeze\(/,
  'les familles de récompenses ont des libellés français');
assert.match(pisteCode, /const resumeAccessible = \[/,
  'le nom accessible regroupe niveau, récompense et état');
assert.match(pisteCode, /aria-label=\{resumeAccessible\}/,
  'chaque colonne annonce son contenu aux lecteurs d’écran');
assert.match(pisteCode, /data-palier-gain=\{palier\.vedette\.sorte\}/,
  'la sorte de récompense reste observable dans le DOM');
assert.match(pisteCode, /rpg-piste__detail-chip--paquet/,
  'le panneau détaille le paquet offert à chaque niveau');
assert.match(pisteCode, /rpg-piste__detail-chip--rang/,
  'le panneau détaille aussi le prochain rang');
// La grille de maîtrise : une colonne par niveau — repère du niveau courant,
// coche vectorielle pour les gains atteints et cadenas dessinés pour les suivants.
assert.match(pisteCode, /\{estCourant \? 'Niveau actuel' : ''\}/,
  'le repère « Niveau actuel » n’apparaît que sur la colonne courante');
assert.match(pisteCode, /className="rpg-piste__coche-svg"/,
  'les coches sont dessinées en SVG');
assert.match(pisteCode, /!palier\.gagne && <span className="rpg-piste__verrou"/,
  'une récompense à venir porte son cadenas');
assert.match(cssPiste, /\.rpg-piste__palier\.is-courant \.rpg-piste__coche-svg/,
  'la coche courante a un style propre');
assert.match(cssPiste, /\.rpg-piste__verrou \{[\s\S]{0,400}border-radius: 2px;/, 'le cadenas a son corps');
assert.match(cssPiste, /\.rpg-piste__verrou::before \{[\s\S]{0,300}border-bottom: 0;/, 'et son anse');

// Des paquets dus ? La piste le dit, et mène au Souk — le seul endroit du menu où
// la dette de paliers se règle d'un clic.
assert.match(pisteCode, /data-piste-du=\{dus\}/, 'les paquets qui attendent ont leur bouton');
assert.match(pisteCode, /data-piste-du=\{dus\}[\s\S]{0,240}onOuvrirSouk\(\)/,
  'le bouton des paquets dus sonne le menu et mène au Souk');

// Les styles ont leur feuille dédiée et rendent la progression lisible en
// grille paginée, avec une densité adaptée aux écrans tactiles.
assert.ok(!css.includes('rpg-piste'), 'la piste a sa propre feuille de style');
assert.match(cssPiste, /\.rpg-piste__grille \{[\s\S]{0,180}display: grid;[\s\S]{0,180}grid-template-columns: repeat\(10, minmax\(0, 1fr\)\)/,
  'chaque page affiche dix niveaux en grille');
assert.match(cssPiste, /\.rpg-piste__colonne:focus-visible \{/, 'les niveaux ont un focus clavier visible');
assert.match(cssPiste, /\.rpg-piste__case-haut \{[\s\S]{0,500}border-radius: 4px;/,
  'le numéro et l’état du palier ont leur tuile');
assert.match(cssPiste, /\.rpg-piste__case-bas \{[\s\S]{0,500}overflow: hidden;/,
  'la tuile du gain contient ses éléments décoratifs');
assert.match(cssPiste, /\.rpg-piste__palier\.is-courant \.rpg-piste__coche-svg/,
  'la coche du niveau courant a son traitement visuel');
assert.match(cssPiste, /\.rpg-piste__verrou \{[\s\S]{0,300}position: absolute;/,
  'le verrou se place au-dessus de la tuile');
assert.match(cssPiste, /\.rpg-piste__points \{[\s\S]{0,250}justify-content: center;/,
  'les pages ont leurs repères de navigation');
assert.match(cssPiste, /@media \(max-width: 980px\) \{[\s\S]{0,160}grid-template-columns: repeat\(5, minmax\(0, 1fr\)\)/,
  'la grille passe à cinq colonnes sur tablette');
assert.match(cssPiste, /@media \(max-width: 560px\)[\s\S]{0,200}grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/,
  'elle passe à deux colonnes sur téléphone');
assert.match(cssPiste, /@media \(prefers-reduced-motion: reduce\) \{[\s\S]{0,240}\.rpg-souk__sachet \{\s*animation: none;/,
  'la rotation du sachet s’arrête si la réduction des animations est demandée');
assert.ok(!pisteCode.includes('scrollIntoView') && !pisteCode.includes('scrollLeft'),
  'la pagination remplace l’ancien défilement horizontal');

// La piste est montée sur l’écran **Progression**, pas dans Jouer ni dans le
// profil : cet onglet rassemble les récompenses de niveau.
const brancheProgression = pageCode.split("screen === 'progression' ? (")[1]?.split(") : screen === 'souk' ? (")[0] ?? '';
assert.ok(brancheProgression.includes('<RpgPisteGains'), 'la piste est montée sur l’écran Progression');
assert.match(pageCode, /data-progression-onglet/, 'l’écran Progression a un onglet accessible au smoke');
const branchePiste = pageCode.split('<RpgPisteGains')[1]?.split('/>')[0] ?? '';
for (const prop of ['profil={profil}', 'paquetsEnAttente={paquetsDePalierEnAttente}',
  'onChoisirCadre={onChoisirCadre}', 'onChoisirTitre={onChoisirTitre}', 'onPlaySfx={play}']) {
  assert.ok(branchePiste.includes(prop), `la piste reçoit ${prop}`);
}
assert.match(branchePiste, /onOuvrirSouk=\{\(\) => \{ play\('menu'\); onChangeScreen\('souk'\); \}\}/,
  'et son bouton des paquets dus mène au Souk');

// 10. Tactile et mouvement : les règles reprises des autres écrans.
assert.match(css, /min-height: 44px/, 'les boutons font leur taille au doigt');
assert.ok(css.includes('@media (max-width: 640px)'), 'le téléphone a son palier');
assert.ok(css.includes('@media (max-width: 420px)'), 'et le portrait étroit aussi');
assert.match(css, /@media \(prefers-reduced-motion: reduce\)/, 'le mouvement se coupe');
// Le sceau et les noms peints ont leurs règles : sans elles, le cachet tombe
// dans le flux sous le médaillon, et le nom de la table déborde de la tuile.
assert.match(css, /\.rpg-profil__tete \{[\s\S]{0,90}position: relative;/, 'le médaillon porte son sceau');
assert.match(css, /\.rpg-profil__cachet \{[\s\S]{0,260}position: absolute;/, 'et le sceau se pose à son coin');
assert.match(css, /\.rpg-profil__plateau-nom \{[\s\S]{0,500}-webkit-line-clamp: 2;/,
  'le nom de la table tient en deux lignes sur sa tuile');
assert.match(css, /\.rpg-profil__etiquette b \{/, 'l’étiquette écrit le nom du choix courant');
assert.ok((css.match(/prefers-reduced-motion: reduce/g) ?? []).length >= 2,
  'la barre et l’annonce se tiennent tranquilles pour qui le demande');

// 12. La chronique de Veyra vit dans la Conquête ; l’ancien écran autonome
// reste archivé, mais aucun parcours actif ne le rend.
assert.match(pageCode, /screen === 'tours' \? \([\s\S]{0,1200}<RpgConqueteRecit progression=\{progressionHistoire\} onLireScene=\{onLireSceneConquete\}/,
  'la chronique est intégrée à l’écran des tours');
assert.doesNotMatch(pageCode, /screen === '(?:histoire|recit|journal|bab-el)'/,
  'aucun écran de l’ancienne campagne autonome ne subsiste dans le routeur');
assert.doesNotMatch(pageCode, /RpgStory(?:Campaign|Scene|Journal|BabEl)/,
  'aucun ancien lecteur narratif n’est importé par la page active');
assert.match(pageCode, /normaliserEcranJeu\(typeof destination === 'function' \? destination\(courant\) : destination\)/,
  'les destinations historiques sont normalisées par la navigation active');
assert.match(chronique, /data-conquete-chronique/,
  'la chronique a un repère DOM dans l’écran Conquête');
assert.match(chroniqueCode, /prochaineSceneConquete\(progression\)/,
  'le lecteur expose seulement le fragment suivant déverrouillé');
assert.match(chroniqueCode, /onLireScene\?\.\(sceneId, choixFin\)/,
  'la lecture est une action séparée des mutations de victoire');
assert.match(chronique, /import '\.\/rpg-conquete-recit\.css';/,
  'la chronique intégrée porte ses propres styles');
assert.match(modeleChronique, /RPG_CONQUETE_RECIT_SCENES = Object\.freeze\(/,
  'les 24 fragments sont des données immuables');
assert.match(modeleChronique, /RPG_CONQUETE_RECIT_FINS = fins/,
  'les choix de dénouement appartiennent au modèle de chronique');
assert.ok(cssChronique.includes('prefers-reduced-motion'),
  'la chronique respecte la réduction des animations');

console.log('Le profil du Sablier est branché : un onglet Profil dans le menu, et une carte');
console.log('dépouillée — pseudo, niveau, barre d’XP et trois gestes (visage, emblème, table),');
console.log('une ligne quand un paquet attend, puis les récompenses déjà gagnées : cadre et titre.');
console.log('La piste des gains vit sur l’écran Progression, distinct du profil : six pages');
console.log('de dix niveaux en grille, avec une adaptation tablette et téléphone, le repère');
console.log('du niveau actuel, les récompenses accessibles et les gains encore verrouillés.');
console.log('Le panneau détaille chaque palier sélectionné ; le paquet reprend le vrai sachet');
console.log('du Souk et sa vitrine, et les cosmétiques gagnés peuvent être portés depuis là.');
console.log('La chronique de Conquête est intégrée à la carte des tours, sans écran autonome');
console.log('pour l’ancienne campagne : 24 fragments, deux fins, lecture sauvegardée');
console.log('séparément des victoires. Les anciennes sauvegardes restent archivées lors de');
console.log('la migration et les anciennes destinations ouvrent désormais la Conquête.');
console.log('Ni compteurs, ni barème, ni journal : ces chiffres vivent dans `rpgProfil.js`');
console.log('et au Souk, pas sur la carte de profil. Les vignettes des visages et des tables');
console.log('sont générées par `tools/make-profil-vignettes.mjs` ; la piste réutilise le dos');
console.log('de carte et la vitrine du Souk. Les choix persistent avec le profil du joueur.');
