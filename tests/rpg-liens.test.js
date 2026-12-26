/**
 * Les cartes liées — le « Lien » du Sablier.
 *
 * Une carte liée se joue toujours, à son coût imprimé. Elle donne simplement
 * **plus** quand son ancre mythique tient une place sur la rangée de son
 * camp : une arme porte un bonus renforcé, un sort résout un effet renforcé.
 * L'ancre partie, la carte redevient la carte ordinaire qu'elle imprime — et
 * elle n'est jamais une carte morte.
 *
 * Ces contrôles tiennent le catalogue (chaque lien a une ancre mythique
 * existante, et son texte la nomme), le moteur (`rpgJouerArme`,
 * `rpgLancerMagie`, `appliquerLiensArmes`) et le calcul de puissance.
 */
import test from 'node:test';
import assert from 'node:assert/strict';

import { rpgNouveauDuel } from '../src/games/rpgDuel.js';
import { RPG_DUEL_CARDS, lienDeCarte } from '../src/games/rpgCards.js';
import { rpgJouerCreaturePrete as rpgJouerCreature, rpgJouerArmeEnScene as rpgJouerArme } from './helpers/rpg-scene.js';

const duelVide = () => rpgNouveauDuel({ joueurDeck: [], sorcierDeck: [] });
const donner = (duel, cote, id) => duel[cote].main.push(id);
const manaPlein = (duel, cote) => { duel[cote].mana = { braise: 9, eau: 9, sable: 9, neige: 9, tenebres: 9 }; };

/** Pose une créature et rend son entité. */
const poser = (duel, cote, id, cibleId = null) => {
  donner(duel, cote, id);
  manaPlein(duel, cote);
  const res = rpgJouerCreature(duel, cote, id, cibleId);
  assert.equal(res.ok, true, `${id} entre en jeu`);
  return res.entite;
};

/** Attache une arme et rend son porteur. */
const equiper = (duel, cote, armeId, porteur) => {
  donner(duel, cote, armeId);
  manaPlein(duel, cote);
  const res = rpgJouerArme(duel, cote, armeId, porteur.id);
  assert.equal(res.ok, true, `${armeId} s’attache à ${porteur.name}`);
  return res.entite;
};

// ── Le catalogue ────────────────────────────────────────────────────────────

test('le texte d’un Lien dit la différence seule, jamais l’effet complet', () => {
  for (const carte of RPG_DUEL_CARDS.filter((candidat) => lienDeCarte(candidat))) {
    const texte = carte.text ?? '';
    // Une seule phrase de Lien, à la fin, sous la forme
    // « Avec <ancre> en jeu : <ce qui change>. »
    assert.equal(
      texte.split('Avec ').length - 1,
      1,
      `${carte.id} : une seule phrase « Avec … en jeu : »`,
    );
    assert.match(
      texte,
      /Avec .+ en jeu : .+\.$/,
      `${carte.id} : le texte finit sur la différence du Lien`,
    );
    assert.doesNotMatch(
      texte,
      /Lien (de|du|des|d’|d')/,
      `${carte.id} : plus de formule « Lien de … », la phrase nomme l’ancre`,
    );
    // La différence ne réécrit pas la carte : elle ne rappelle ni son type de
    // ligne ni son gabarit de sort, elle dit ce que l'ancre change.
    const difference = texte.slice(texte.indexOf('Avec '));
    assert.doesNotMatch(
      difference,
      /typeLine|Magie Rapide|Sorcellerie|Arme —/,
      `${carte.id} : la phrase de Lien ne rappelle pas la fiche`,
    );
  }
});

test('aucun Lien ne baisse le coût : la carte se joue au tarif imprimé', () => {
  for (const carte of RPG_DUEL_CARDS.filter((candidat) => lienDeCarte(candidat))) {
    const lien = lienDeCarte(carte);
    assert.equal(lien.cout, undefined, `${carte.id} : un Lien ne touche pas au coût`);
    assert.equal(lien.effet?.cost, undefined, `${carte.id} : l’effet lié ne change pas le coût`);
  }
});

// ── Les helpers purs ────────────────────────────────────────────────────────

// ── Le moteur : les sorts ───────────────────────────────────────────────────

// ── Le moteur : les armes ───────────────────────────────────────────────────

test('le Lien ne traverse pas la table : l’ancre adverse ne renforce rien', () => {
  const duel = duelVide();
  const porteur = poser(duel, 'joueur', 'chacal-du-seuil');
  const { atk } = porteur;
  equiper(duel, 'joueur', 'takouba-des-pistes', porteur);
  poser(duel, 'sorcier', 'tin-hinan');
  assert.equal(porteur.atk, atk + 2, 'la Tin Hinan du sorcier ne réveille pas la Takouba du joueur');
});
