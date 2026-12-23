/** Une créature qui a agi garde ses couleurs.
 *
 *  Le gris est réservé aux cartes de la main qu'on ne peut pas jouer. Sur la
 *  table, l'engagement reste une règle de jeu : la créature ne peut plus
 *  frapper, ni bloquer, ni être sacrifiée avant le prochain tour de son camp,
 *  et le libellé accessible l'annonce. Il ne penche pas la carte non plus.
 */
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const lire = (chemin) => readFileSync(new URL(chemin, import.meta.url), 'utf8');
const etats = lire('../src/games/rpg-etats-cartes.css');
const battle = lire('../src/games/rpg-battle.css');
const relief = lire('../src/games/rpg-relief-visuel.css');
const moba = lire('../src/games/rpg-moba.css');
const page = lire('../src/games/RpgDuelPage.jsx');
const sansCommentaires = (texte) => texte.replace(/\/\*[\s\S]*?\*\//g, '');

test('aucune feuille ne grise une créature qui a attaqué, activé un effet ou préparé sa défense', () => {
  for (const [nom, css] of Object.entries({ etats, battle, moba })) {
    for (const [, selecteur, corps] of sansCommentaires(css).matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      if (!/is-attacked|is-action-effectuee|is-activation-epuisee/.test(selecteur)) continue;
      assert.doesNotMatch(corps, /grayscale|brightness\(\.|saturate\(\./, `${nom} : ${selecteur.trim()}`);
    }
  }
  assert.doesNotMatch(battle, /rpg-target-pulse-engage/, 'la pulsation de ciblage reste en couleur');
  assert.match(battle, /\.rpg-card\.is-down \{\s*filter: grayscale\(1\) brightness\(\.6\);\s*opacity: \.55;/,
    'une carte tombée garde son propre traitement');
});

test('le ciblage garde ses repères', () => {
  const css = sansCommentaires(battle);
  const reglesCiblage = [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)];
  for (const etat of ['.is-ciblable', '.is-spell-target', '.is-coup-rapide-cible']) {
    const selecteurCarte = `.rpg-card${etat}`;
    const regleAvecRepere = reglesCiblage.find(([, selecteurs, declarations]) =>
      selecteurs.split(',').some((selecteur) => selecteur.trim().endsWith(selecteurCarte))
      && /(?:outline|box-shadow)\s*:/.test(declarations));
    assert.ok(regleAvecRepere, `${etat} garde son contour ou son halo de ciblage`);
  }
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

test('la table et la Conquête marquent toujours les créatures qui ont agi', () => {
  const mobaPage = lire('../src/games/RpgMobaBoard.jsx');
  assert.match(mobaPage, /entity\?\.attaquee \|\| entity\?\.aActiveEffetCeTour \|\| entity\?\.defensePreparee \? ' is-attacked is-action-effectuee' : ''/,
    'la Conquête garde l’état dépensé pour une attaque, un effet ou une défense');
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
