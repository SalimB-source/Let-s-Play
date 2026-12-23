/** L'engagement grise la carte au repos et révèle ses couleurs au survol.
 *
 *  Une créature qui a attaqué a consommé son tour : elle ne peut plus frapper,
 *  ni bloquer, ni être sacrifiée, ni avancer avant le prochain tour de son
 *  camp. La table le montre — la face se grise, comme une carte tombée — sans
 *  lui retirer un seul clic : une créature engagée reste une cible de sort.
 *  Le survol révèle temporairement ses couleurs pour reconnaître l'illustration,
 *  mais ne modifie ni ses actions ni le relief de la carte.
 *
 *  Ce que l'engagement ne fait **pas** : pencher la carte (seul l'assaut
 *  déclaré penche), changer le relief au survol, ni griser l'illustration
 *  seule (là, le gris du mal d'invocation garde son sens propre).
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const etats = lire('../src/games/rpg-etats-cartes.css');
const battle = lire('../src/games/rpg-battle.css');
const relief = lire('../src/games/rpg-relief-visuel.css');
const reliefPc = lire('../src/games/rpg-duel-plateau-pc.css');
const moba = lire('../src/games/rpg-moba.css');
const page = lire('../src/games/RpgDuelPage.jsx');
const sansCommentaires = (texte) => texte.replace(/\/\*[\s\S]*?\*\//g, '');

test('la créature engagée est grisée au repos et colorée au survol', () => {
  const css = sansCommentaires(etats);
  assert.match(css,
    /\.rpg-card\.is-attacked:not\(\.is-down\),\s*\.rpg-card\.is-action-effectuee:not\(\.is-down\) \{\s*filter: grayscale\(1\) brightness\(\.72\);/,
    'la face entière est grisée au repos, comme une carte tombée');
  assert.match(css,
    /\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\):not\(\.is-down\):focus-visible\s*\{\s*filter: none;/,
    'le focus clavier rend temporairement les couleurs sans agir sur une carte tombée');
  assert.match(css,
    /@media \(hover: hover\) and \(pointer: fine\)\s*\{\s*\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\):not\(\.is-down\):hover\s*\{\s*filter: none;/,
    'le pointeur précis révèle les couleurs sans agir sur une carte tombée');
  // Le gris ne remplace pas celui de la carte tombée, qui garde son opacité.
  assert.match(battle, /\.rpg-card\.is-down \{\s*filter: grayscale\(1\) brightness\(\.6\);\s*opacity: \.55;/,
    'une carte tombée garde son propre traitement');
});

test('le ciblage garde ses repères, et sa pulsation retrouve la couleur au survol', () => {
  const css = sansCommentaires(battle);
  assert.match(css,
    /\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\)\.is-ciblable\s*\{\s*animation-name: rpg-target-pulse-engage;/,
    'une créature engagée ciblable garde sa pulsation grise au repos');
  assert.match(css,
    /\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\)\.is-ciblable:focus-visible\s*\{\s*animation-name: rpg-target-pulse;/,
    'le focus clavier cible conserve la pulsation colorée');
  assert.match(css,
    /@media \(hover: hover\) and \(pointer: fine\)\s*\{\s*\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\)\.is-ciblable:hover\s*\{\s*animation-name: rpg-target-pulse;/,
    'au survol, la pulsation ciblable ne masque plus les couleurs');
  const reglesCiblage = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  for (const etat of ['.is-ciblable', '.is-spell-target', '.is-coup-rapide-cible']) {
    const selecteurCarte = `.rpg-card${etat}`;
    const regleAvecRepere = reglesCiblage.find(([, selecteurs, declarations]) =>
      selecteurs.split(',').some((selecteur) => selecteur.trim().endsWith(selecteurCarte))
      && /(?:outline|box-shadow)\s*:/.test(declarations));
    assert.ok(regleAvecRepere, `${etat} garde son contour ou son halo de ciblage`);
  }
});

test('le relief PC reste distinct du retour des couleurs et le gris cible reste animé au repos', () => {
  const pc = sansCommentaires(reliefPc);
  assert.match(pc,
    /\.card-row > \.rpg-card:not\([^)]*\.is-attacked[^)]*\.is-action-effectuee\)/,
    'l’ombre PC au repos cède la priorité aux cartes engagées');
  assert.match(pc,
    /\.card-row > \.rpg-card:is\(:hover, :focus-visible\):not\([^)]*\.is-attacked[^)]*\.is-action-effectuee\)/,
    'le relief au survol reste réservé aux cartes non engagées');
  const etatsCss = sansCommentaires(etats);
  assert.match(etatsCss,
    /\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\):not\(\.is-down\):focus-visible\s*\{\s*filter: none;/,
    'le focus révèle les couleurs sans ajouter de relief');
  assert.match(etatsCss,
    /@media \(hover: hover\) and \(pointer: fine\)\s*\{\s*\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\):not\(\.is-down\):hover\s*\{\s*filter: none;/,
    'le pointeur précis révèle les couleurs sans ajouter de relief');
  const css = sansCommentaires(battle);
  assert.match(css,
    /@keyframes rpg-target-pulse-engage[\s\S]*?from \{[^}]*filter: grayscale\(1\) brightness\(\.72\)[^}]*\}[\s\S]*?to \{[^}]*filter: grayscale\(1\) brightness\(\.84\)/,
    'la pulsation garde sa désaturation au repos');
});

test('le gris de l’illustration reste réservé au mal d’invocation', () => {
  const regles = [...sansCommentaires(etats).matchAll(/([^{}]+)\{([^}]*)\}/g)]
    .map(([, selecteur, corps]) => ({ selecteur: selecteur.trim(), corps }));
  const portraits = regles.filter(({ corps, selecteur }) => corps.includes('grayscale(1)')
    && /(rpg-card__img|> img)/.test(selecteur));
  assert.equal(portraits.length, 1, 'une seule règle grise les portraits : la table et la Conquête');
  const selecteurs = portraits[0].selecteur.split(',').map((s) => s.trim());
  assert.ok(selecteurs.every((s) => s.includes('is-summoning-sick')),
    'le mal d’invocation garde son gris, il ne parle pas de l’engagement');
  // L'engagement, lui, n'ajoute aucune règle sur l'illustration.
  assert.doesNotMatch(sansCommentaires(etats), /is-attacked[^,{}]*\.rpg-card__img/,
    'l’illustration n’est pas grisée deux fois');
  assert.match(sansCommentaires(etats), /\.rpg-terrain\.is-tapped \{[^}]*filter: grayscale\(1\)/,
    'le terrain engagé garde son traitement : c’est le mana dépensé');
});

test('le MOBA grise les créatures engagées et celles qui ont activé un effet', () => {
  const mobaPage = lire('../src/games/RpgMobaBoard.jsx');
  const regleGriseMoba = sansCommentaires(moba).match(
    /\.moba :is\(([^)]*)\) \.moba__slot:is\(([^)]*)\):disabled,[\s\S]*?\{([^{}]*)\}/,
  );
  assert.ok(regleGriseMoba, 'la Conquête conserve une règle de gris aussi pour les cases désactivées');
  for (const rendu of ['.moba__real-slot', '.moba__ghost-slot', '.moba__plain-slot']) {
    assert.ok(regleGriseMoba[1].includes(rendu), `${rendu} reste couvert par le gris d’engagement`);
  }
  for (const etat of ['.is-attacked', '.is-action-effectuee']) {
    assert.ok(regleGriseMoba[2].includes(etat), `${etat} déclenche le gris`);
  }
  assert.match(regleGriseMoba[3], /filter: grayscale\(1\)/);
  const cssMoba = sansCommentaires(moba);
  assert.match(cssMoba,
    /\.moba :is\([^)]*\):is\(:focus-visible, :focus-within\)\s+\.moba__slot:is\(\.is-attacked, \.is-action-effectuee\)\s*\{\s*filter: none;/,
    'le focus du wrapper révèle les couleurs de la créature dans la Conquête');
  assert.match(cssMoba,
    /@media \(hover: hover\) and \(pointer: fine\)\s*\{\s*\.moba :is\([^)]*\):hover\s+\.moba__slot:is\(\.is-attacked, \.is-action-effectuee\)\s*\{\s*filter: none;/,
    'survoler le wrapper révèle les couleurs de la créature dans la Conquête');
  assert.match(mobaPage, /entity\?\.attaquee \|\| entity\?\.aActiveEffetCeTour \|\| entity\?\.defensePreparee \? ' is-attacked is-action-effectuee' : ''/,
    'la Conquête ajoute l’état dépensé pour une attaque, un effet ou une défense');
  assert.match(page, /\(entite\.attaquee \|\| entite\.aActiveEffetCeTour \|\| entite\.defensePreparee\) \? 'is-attacked is-action-effectuee' : ''/,
    'la table du duel marque aussi les capacités consommées');
});

test('l’engagement ne penche pas la carte et ne touche pas au relief', () => {
  assert.match(page, /data-combat-tilted=\{declaredAttacker \? 'true' : 'false'\}/,
    'seul l’assaut déclaré penche');
  assert.doesNotMatch(page, /data-combat-tilted=\{declaredAttacker \|\| entite\.attaquee/);
  const rotations = battle.match(/[^}]*is-attacked[^{]*\{[^}]*transform:[^}]*\}/g) ?? [];
  assert.equal(rotations.length, 0, 'aucune règle ne penche une créature engagée');
  assert.match(battle, /\.rpg-card\.is-attacked\.fx-lunge \{[\s\S]{0,200}rgba\(255, 83, 76/,
    'le bond d’attaque garde sa lueur rouge');
  assert.doesNotMatch(relief, /\.is-attacked/, 'le relief au survol ignore l’engagement');
});

test('la règle est intacte : la créature reste marquée et annoncée', () => {
  assert.match(page, /entite\.attaquee \? `, engagée, elle se dégagera au début du prochain tour/,
    'le libellé accessible dit l’engagement');
  const moteur = lire('../src/games/rpgDuel.js');
  assert.match(moteur, /attaquant\.attaquee = true/, 'attaquer engage toujours');
  assert.match(moteur, /if \(entite\.attaquee\) return \{ ok: false, raison: 'sacrifice-engage' \}/,
    'une créature engagée ne peut toujours pas être sacrifiée');
});
