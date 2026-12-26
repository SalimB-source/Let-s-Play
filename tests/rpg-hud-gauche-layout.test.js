import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';

const lire = (chemin) => readFileSync(new URL(`../${chemin}`, import.meta.url), 'utf8');

const page = lire('src/games/RpgDuelPage.jsx');
const battleCss = lire('src/games/rpg-battle.css');
const mobileCss = lire('src/games/rpg-mobile.css');
const essaiCss = lire('src/games/rpg-mana-essai.css');
const vieCss = lire('src/games/rpg-vie-compteurs.css');

test('jauges de mana PC en mode essai : ancrées sur la hauteur réelle de leur plaque, jamais à +64px fixe', () => {
  assert.doesNotMatch(
    essaiCss,
    /\.rpg-flux-track--(?:ennemi|joueur)\s*\{[^}]*\+\s*64px/s,
    'plus de décalage fixe +64px qui faisait passer la jauge sur les PV et le portrait',
  );
  assert.match(
    essaiCss,
    /\.rpg-battle\[data-mode-mana="essai"\]:not\(\.rpg-battle--touch\) \.card-table > \.rpg-flux-track--ennemi\s*\{[^}]*top:\s*calc\(var\(--rpg-essai-ennemi-top\)\s*\+\s*var\(--rpg-plaque-ennemi-h,\s*\d+px\)\s*\+\s*var\(--rpg-essai-hud-gap\)\);/s,
    'la jauge adverse descend sous la hauteur réelle mesurée de la plaque adverse',
  );
  assert.match(
    essaiCss,
    /\.rpg-battle\[data-mode-mana="essai"\]:not\(\.rpg-battle--touch\) \.card-table > \.rpg-flux-track--joueur\s*\{[^}]*top:\s*calc\(var\(--rpg-essai-joueur-top\)\s*\+\s*var\(--rpg-plaque-joueur-h,\s*\d+px\)\s*\+\s*var\(--rpg-essai-hud-gap\)\);/s,
    'la jauge du joueur descend sous la hauteur réelle mesurée de la plaque du joueur',
  );
  assert.match(
    page,
    /const modeManaEssai = Boolean\(duel && duel\.modeMana === RPG_MODE_MANA_ESSAI\);[\s\S]*?if \(!modeManaEssai \|\| !table\) return undefined;[\s\S]*?table\.style\.setProperty\(`--rpg-plaque-\$\{suffixe\}-h`, `\$\{hauteurPlaque\}px`\);/,
    'la page publie --rpg-plaque-ennemi-h et --rpg-plaque-joueur-h sur PC comme sur mobile en mode essai',
  );
});

test('plaques des sorciers PC : marge intérieure, césure propre et rond de PV proportionné au portrait', () => {
  assert.match(
    battleCss,
    /\.rpg-battle:not\(\.rpg-battle--touch\) \.rpg-wizard-plate\s*\{[^}]*padding:\s*6px 18px 6px 6px;/s,
    'la pastille PC garde une marge intérieure pour que le nom ne déborde pas de l’arrondi ni ne touche la bordure',
  );
  assert.match(
    battleCss,
    /\.rpg-battle:not\(\.rpg-battle--touch\) \.rpg-wizard-plate__profile-name,\s*\.rpg-battle:not\(\.rpg-battle--touch\) \.rpg-wizard-plate__enemy-name\s*\{[^}]*overflow-wrap:\s*break-word;/s,
    'les noms longs comme « Le Passeur au masque de chacal » reviennent à la ligne entre les mots',
  );
  assert.match(
    vieCss,
    /\.rpg-battle:not\(\.rpg-battle--touch\) \.rpg-jauge-vie__rond\s*\{\s*width:\s*clamp\(34px,\s*2\.5vw,\s*40px\);\s*height:\s*clamp\(34px,\s*2\.5vw,\s*40px\);\s*\}/,
    'le rond de PV PC reste plus compact que le portrait pour ne pas gonfler la plaque',
  );
  assert.match(
    mobileCss,
    /@media \(hover: hover\) and \(pointer: fine\) \{[\s\S]*?\.rpg-battle--touch \.card-table > \.rpg-wizard-plate\s*\{[^}]*padding:\s*6px 18px 6px 6px;/,
    'une fenêtre PC étroite à la souris garde la même marge intérieure de pastille',
  );
  assert.match(
    essaiCss,
    /\.rpg-battle\[data-mode-mana="essai"\]\.rpg-battle--touch :is\(\.rpg-wizard-plate--joueur, \.rpg-wizard-plate--ennemi\) \.rpg-wizard-plate__avatar\s*\{[^}]*width:\s*var\(--rpg-plate-avatar\);[^}]*height:\s*var\(--rpg-plate-avatar\);/s,
    'en fenêtre étroite avec souris, le portrait ne déborde jamais de sa colonne dans la grille d’essai',
  );
});
