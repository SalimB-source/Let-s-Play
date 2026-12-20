/** Vérifie que le duel tactile en paysage reprend les repères visuels PC. */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const css = readFileSync(new URL('../src/games/rpg-duel-mobile-polish.css', import.meta.url), 'utf8');

test('le HUD mobile paysage reprend les matériaux visuels du duel PC', () => {
  assert.match(css, /@media \(orientation: landscape\)[\s\S]*?\.rpg-wizard-plate__avatar[\s\S]*?border: 1px solid/);
  assert.match(css, /\.rpg-wizard-plate \.rpg-gold-counter[\s\S]*?linear-gradient/);
  assert.match(css, /\.rpg-card-piles \.rpg-card-pile[\s\S]*?box-shadow/);
  assert.match(css, /\.rpg-turn-rail[\s\S]*?linear-gradient/);
  assert.match(css, /\.rpg-btn--endturn[\s\S]*?#ffe5a6/);
  assert.match(css, /\.rpg-hand-dock[\s\S]*?drop-shadow/);
});

test('les repères de séparation des deux champs restent visibles en paysage', () => {
  assert.match(css, /\.card-table > \.card-row--ennemi::after[\s\S]*?border-top/);
  assert.match(css, /\.card-table > \.card-row--equipe::after[\s\S]*?border-top/);
});

test('les réserves latérales en paysage sont compactes et séparées', () => {
  const zones = readFileSync(new URL('../src/games/rpg-zones-mobile.css', import.meta.url), 'utf8');
  assert.match(zones, /width: 48px;[\s\S]*?height: 36px;/);
  assert.match(zones, /\.rpg-ascension-placement--sorcier[\s\S]*?top: calc\(50% - 48px\)/);
  assert.match(zones, /\.rpg-ascension-placement--joueur[\s\S]*?top: calc\(50% \+ 12px\)/);
});

test('le HUD tactile paysage montre la main, les commandes et masque le journal et Ascension', () => {
  const bloc = css.slice(css.indexOf('/* HUD du duel paysage tactile'));
  assert.match(bloc, /\.card-table > \.rpg-combat-feed,\s*\.rpg-battle[^\n]+\.rpg-ascension-zone,[\s\S]*?display: none !important/);
  assert.match(bloc, /\.card-table > \.rpg-wizard-plate--ennemi[\s\S]*?top: max\(56px/);
  assert.match(bloc, /\.card-table > \.rpg-hidden-hand[\s\S]*?left: 50%/);
  assert.match(bloc, /\.card-table > \.rpg-hand-dock[\s\S]*?height: var\(--rpg-touch-hand\)/);
  assert.match(bloc, /\.card-table > \.rpg-turn-rail[\s\S]*?right: max\(8px/);
  assert.match(bloc, /\.card-table > \.rpg-bottombar[\s\S]*?display: flex !important/);
});

test('la main tactile paysage est à gauche, plus grande, et les commandes sont centrées', () => {
  assert.match(css, /right: calc\(var\(--rpg-touch-controls\) \+ 18px\) !important/);
  assert.match(css, /padding-left: clamp\(190px, 22vw, 300px\)/);
  assert.match(css, /width: clamp\(92px, 12vw, 138px\) !important/);
  assert.match(css, /\.card-table > \.rpg-wizard-plate--joueur[\s\S]*?bottom: calc\(var\(--rpg-touch-hand\) \+ 2px/);
  assert.match(css, /\.card-table > \.rpg-turn-rail[\s\S]*?top: calc\(50% - 76px\)/);
  assert.match(css, /\.card-table > \.rpg-bottombar[\s\S]*?top: calc\(50% \+ 8px\)/);
});

test('le paysage tactile sépare les réserves des deux camps et rapproche la main du bord gauche', () => {
  const finalLayout = css.slice(css.lastIndexOf('/* Calage final du paysage tactile'));
  assert.match(finalLayout, /rpg-sites-lateraux \{[\s\S]*?width: 40px !important/);
  assert.match(finalLayout, /rpg-sites-lateraux--ennemi[\s\S]*?top: 3\.5% !important/);
  assert.match(finalLayout, /rpg-sites-lateraux--joueur[\s\S]*?bottom: 3\.5% !important/);
  assert.match(finalLayout, /rpg-hand-dock[\s\S]*?padding-left: clamp\(125px, 15vw, 220px\)/);
  assert.match(finalLayout, /width: clamp\(104px, 13vw, 150px\) !important/);
  assert.match(finalLayout, /rpg-wizard-plate--joueur[\s\S]*?bottom: calc\(var\(--rpg-touch-hand\) - 8px/);
  assert.match(finalLayout, /rpg-turn-rail,[\s\S]*?transform: translateY\(32px\) !important/);
});

test('la main paysage reste compacte au coin inférieur gauche et les créatures grandissent', () => {
  const finalLayout = css.slice(css.lastIndexOf('/* Dernier réglage demandé'));
  assert.match(finalLayout, /--rpg-field-card: min\(calc\(var\(--duel-card\) \* 1\.28\)/);
  assert.match(finalLayout, /\.card-table > \.rpg-hand-dock[\s\S]*?left: max\(8px/);
  assert.match(finalLayout, /padding-left: 8px !important/);
  assert.match(finalLayout, /width: clamp\(68px, 8\.2vw, 92px\) !important/);
  assert.match(finalLayout, /justify-content: flex-start !important/);
});

test('le paysage tactile compacte la main en bas à gauche et agrandit les créatures posées', () => {
  const bloc = css.slice(css.lastIndexOf('/* Calage mobile paysage : petite main'));
  assert.match(bloc, /--rpg-main-largeur: clamp\(58px, min\(5\.2vw, 11dvh\), 74px\)/);
  assert.match(bloc, /\.card-table > \.rpg-hand-dock[\s\S]*?left: max\(8px/);
  assert.match(bloc, /right: auto !important/);
  assert.match(bloc, /width: min\(340px, 34vw\) !important/);
  assert.match(bloc, /\.rpg-hand-dock \.rpg-hand[\s\S]*?display: flex !important/);
  assert.match(bloc, /grid-template-columns: none !important/);
  assert.match(bloc, /--rpg-field-card: clamp\(76px, min\(11\.5vw, 20svh\), 150px\)/);
  assert.match(bloc, /--row-count: 1 !important/);
  assert.match(bloc, /nth-child\(2 of \.rpg-card, \.rpg-card-stack, \.rpg-card-prison\)/);
});

test('les réserves Structure et Site sont côte à côte, sans chevaucher les camps', () => {
  const bloc = css.slice(css.lastIndexOf('/* Calage mobile paysage : petite main'));
  assert.match(bloc, /\.card-table > \.rpg-sites-lateraux[\s\S]*?grid-template-columns: repeat\(2, minmax\(0, 1fr\)\)/);
  assert.match(bloc, /rpg-sites-lateraux--ennemi[\s\S]*?top: 3\.5% !important/);
  assert.match(bloc, /rpg-sites-lateraux--joueur[\s\S]*?bottom: 3\.5% !important/);
});

test('les emplacements Structure et Site sont compacts sur mobile paysage', () => {
  const bloc = css.slice(css.lastIndexOf('/* Réserves latérales plus discrètes'));
  assert.match(bloc, /width: 84px !important/);
  assert.match(bloc, /min-height: 32px !important/);
  assert.match(bloc, /font-size: 5px !important/);
  assert.match(bloc, /aspect-ratio: \.82 !important/);
});

test('les réserves continuent le rail du cimetière et du deck avant la zone centrale', () => {
  const bloc = css.slice(css.lastIndexOf('/* Position finale du rail gauche'));
  assert.match(bloc, /left: calc\(var\(--rpg-touch-left, 220px\) \+ 92px\) !important/);
  assert.match(bloc, /width: 82px !important/);
  assert.match(bloc, /transform: none !important/);
  assert.match(bloc, /grid-template-columns: repeat\(2, minmax\(0, 1fr\)\) !important/);
});

test('la main paysage est réduite et le centre garde des cartes de créatures lisibles', () => {
  const bloc = css.slice(css.lastIndexOf('/* Position finale du rail gauche'));
  assert.match(bloc, /--rpg-main-largeur: clamp\(48px, min\(4\.2vw, 9svh\), 58px\)/);
  assert.match(bloc, /--rpg-field-card: clamp\(92px, min\(15vw, 26svh\), 170px\)/);
  assert.match(bloc, /width: min\(310px, 31vw\) !important/);
});

test('le rail Structure/Site est compact et la frontière est remontée sur mobile paysage', () => {
  const bloc = css.slice(css.lastIndexOf('/* Parité de proportions avec le plateau PC en paysage tactile.'));
  assert.match(bloc, /--rpg-frontiere: 58% !important/);
  assert.match(bloc, /left: clamp\\(210px, 14vw, 230px\\) !important/);
  assert.match(bloc, /width: 60px !important/);
  assert.match(bloc, /max-width: 60px !important/);
  assert.match(bloc, /min-height: 58px !important/);
  assert.match(bloc, /aspect-ratio: \.82 !important/);
  assert.match(bloc, /transform: none !important/);
});


test('les repères des créatures posées sont réduits sur mobile paysage, sans toucher à la main', () => {
  const bloc = css.slice(css.lastIndexOf('/* Proportions des repères sur les grandes créatures posées'));
  assert.match(bloc, /\.card-row \.rpg-card--img > \* \{[\s\S]*?--rpg-plaque-taille: clamp\(18px, 17cqw, 34px\)/);
  assert.match(bloc, /\.card-row \.rpg-card__foot > :is\(\.rpg-card__stat--atk, \.rpg-card__pt\)[\s\S]*?min-width: 0 !important/);
  assert.match(bloc, /\.card-row \.rpg-card__foot \.rpg-stat-icon[\s\S]*?\.62em !important/);
  assert.match(bloc, /\.card-row \.rpg-sort-sceau > \.rpg-sort-sigil[\s\S]*?40% !important/);
});



test('les cartes posées gardent une taille intermédiaire et tiennent dans les deux rangées mobiles', () => {
  const bloc = css.slice(css.lastIndexOf('/* Réglage proportionnel du champ mobile paysage'));
  assert.match(bloc, /--rpg-field-card: clamp\(118px, min\(11vw, 17svh\), 132px\) !important/);
  assert.match(bloc, /--essai-colonne: clamp\(24px,[\s\S]*?var\(--rpg-board-band, 120px\)[\s\S]*?\/ 2\.6\)\),/);
  assert.match(bloc, /grid-template-rows: repeat\(2, min-content\) !important/);
  assert.match(bloc, /width: min\(100%, var\(--essai-colonne\)\) !important/);
});

test('le duel mobile paysage couvre le viewport sans marge réservée en bas', () => {
  const bloc = css.slice(css.lastIndexOf('/* Plein écran mobile paysage'));
  assert.match(bloc, /inset: 0 !important/);
  assert.match(bloc, /height: 100dvh !important/);
  assert.match(bloc, /\.card-table[\s\S]*?height: 100% !important/);
});


test('la bande mobile paysage ne retombe pas sur le fallback de 120 px quand la hauteur permet plus', () => {
  const bloc = css.slice(css.lastIndexOf('/* Bande de combat mobile'));
  assert.match(bloc, /--rpg-board-band: max\([\s\S]*?calc\(\(100svh - var\(--rpg-touch-hand\) - var\(--rpg-avatar-nav\) - 24px\) \/ 2\)/);
  assert.match(bloc, /32svh/);
});


test('le layout paysage reprend les proportions PC pour les cartes du champ et la main', () => {
  const bloc = css.slice(css.lastIndexOf('/* Parité de proportions avec le plateau PC'));
  assert.match(bloc, /--rpg-main-largeur: clamp\(62px, min\(6\.3vw, 11svh\), 78px\)/);
  assert.match(bloc, /--rpg-field-card: clamp\(112px, min\(10\.8vw, 17\.5svh\), 132px\)/);
  assert.match(bloc, /--essai-colonne: clamp\(72px,[\s\S]*?\/ 1\.9\)/);
  assert.match(bloc, /width: min\(100%, var\(--essai-colonne\)\) !important/);
});

test('les réserves mobile reprennent la disposition verticale Structure puis Site du PC', () => {
  const bloc = css.slice(css.lastIndexOf('/* Parité de proportions avec le plateau PC'));
  assert.match(bloc, /grid-template-columns: minmax\(0, 1fr\) !important/);
  assert.match(bloc, /rpg-sites-lateraux--ennemi[\s\S]*?top: 8% !important/);
  assert.match(bloc, /rpg-sites-lateraux--joueur[\s\S]*?bottom: 8% !important/);
  assert.match(bloc, /min-height: 78px !important/);
});

test('la ligne médiane est recentrée et les cases des réserves sont compactes en paysage tactile', () => {
  const bloc = css.slice(css.lastIndexOf('/* Ligne de séparation centrée sur le viewport'));
  assert.match(bloc, /translate: 0 -20svh !important/);
  assert.match(bloc, /width: 44px !important/);
  assert.match(bloc, /min-height: 38px !important/);
  assert.match(bloc, /aspect-ratio: \.9 !important/);
});

test('les créatures adverses restent au-dessus de la ligne médiane', () => {
  const bloc = css.slice(css.lastIndexOf('/* Positionnement des deux camps par rapport'));
  assert.match(bloc, /card-row--ennemi \\{[\\s\\S]*?translate: 0 -14svh !important/);
  assert.match(bloc, /card-row--ennemi::after \\{[\\s\\S]*?translate: 0 14svh !important/);
});

test('le rail gauche mobile utilise trois colonnes distinctes sans chevauchement', () => {
  const bloc = css.slice(css.lastIndexOf('/* Implantation cohérente du rail gauche mobile'));
  assert.match(bloc, /--rpg-left-col-piles: calc\\(8px \\+ var\\(--rpg-left-avatar\\)/);
  assert.match(bloc, /--rpg-left-col-sites: calc\\(var\\(--rpg-left-col-piles\\) \\+ var\\(--rpg-left-piles\\)/);
  assert.match(bloc, /rpg-wizard-plate--joueur[\\s\\S]*?bottom: calc\\(var\\(--rpg-touch-hand\\) \\+ 12px\\)/);
  assert.match(bloc, /rpg-card-piles--player[\\s\\S]*?left: var\\(--rpg-left-col-piles\\)/);
  assert.match(bloc, /rpg-sites-lateraux--joueur[\\s\\S]*?left: var\\(--rpg-left-col-sites\\)/);
  assert.match(bloc, /rpg-hidden-hand[\\s\\S]*?left: calc\\(var\\(--rpg-left-col-sites\\)/);
});

test('la main du joueur reste sous les trois colonnes du rail gauche', () => {
  const bloc = css.slice(css.lastIndexOf('/* Séparation verticale ferme du rail gauche'));
  assert.match(bloc, /rpg-wizard-plate--joueur[\\s\\S]*?bottom: clamp\\(142px, 21svh, 176px\\) !important/);
  assert.match(bloc, /rpg-card-piles--player[\\s\\S]*?bottom: clamp\\(142px, 21svh, 176px\\) !important/);
  assert.match(bloc, /rpg-sites-lateraux--joueur[\\s\\S]*?bottom: clamp\\(142px, 21svh, 176px\\) !important/);
  assert.match(bloc, /rpg-hand-dock[\\s\\S]*?bottom: 0 !important/);
});
