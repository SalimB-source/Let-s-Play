/** L'engagement grise la carte.
 *
 *  Une créature qui a attaqué a consommé son tour : elle ne peut plus frapper,
 *  ni bloquer, ni être sacrifiée, ni avancer avant le prochain tour de son
 *  camp. La table le montre — la face se grise, comme une carte tombée — sans
 *  lui retirer un seul clic : une créature engagée reste une cible de sort.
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

test('la créature engagée se grise sur la table', () => {
  assert.match(sansCommentaires(etats),
    /\.rpg-card\.is-attacked:not\(\.is-down\),\s*\.rpg-card\.is-action-effectuee:not\(\.is-down\) \{\s*filter: grayscale\(1\) brightness\(\.72\);/,
    'la face entière est grisée, comme une carte tombée');
  // Le gris ne remplace pas celui de la carte tombée, qui garde son opacité.
  assert.match(battle, /\.rpg-card\.is-down \{\s*filter: grayscale\(1\) brightness\(\.6\);\s*opacity: \.55;/,
    'une carte tombée garde son propre traitement');
});

test('le ciblage garde ses repères sans effacer le gris de l’engagement', () => {
  const css = sansCommentaires(etats);
  assert.doesNotMatch(css,
    /\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\):is\([\s\S]*?\)\s*\{\s*filter:\s*none/,
    'aucun état de sélection ou de ciblage ne rend ses couleurs à une carte engagée');
  const reglesCiblage = [...sansCommentaires(battle).matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  for (const etat of ['.is-ciblable', '.is-spell-target', '.is-coup-rapide-cible']) {
    const selecteurCarte = `.rpg-card${etat}`;
    const regleAvecRepere = reglesCiblage.find(([, selecteurs, declarations]) =>
      selecteurs.split(',').some((selecteur) => selecteur.trim().endsWith(selecteurCarte))
      && /(?:outline|box-shadow)\s*:/.test(declarations));
    assert.ok(regleAvecRepere, `${etat} garde son contour ou son halo de ciblage`);
  }
});

test('les ombres PC et la pulsation cyan ne remplacent pas le gris engagé', () => {
  const pc = sansCommentaires(reliefPc);
  assert.match(pc,
    /\.card-row > \.rpg-card:not\([^)]*\.is-attacked[^)]*\.is-action-effectuee\)/,
    'l’ombre PC au repos cède la priorité aux cartes engagées');
  assert.match(pc,
    /\.card-row > \.rpg-card:is\(:hover, :focus-visible\):not\([^)]*\.is-attacked[^)]*\.is-action-effectuee\)/,
    'le survol PC ne rend pas ses couleurs à une carte engagée');
  const css = sansCommentaires(battle);
  assert.match(css,
    /\.rpg-card:is\(\.is-attacked, \.is-action-effectuee\)\.is-ciblable\s*\{\s*animation-name: rpg-target-pulse-engage;/,
    'la pulsation cyan conserve elle aussi le filtre gris');
  assert.match(css,
    /@keyframes rpg-target-pulse-engage[\s\S]*?from \{[^}]*filter: grayscale\(1\) brightness\(\.72\)[^}]*\}[\s\S]*?to \{[^}]*filter: grayscale\(1\) brightness\(\.84\)/,
    'chaque image de la pulsation garde sa désaturation');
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
