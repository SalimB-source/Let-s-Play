import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  cardById,
  libelleModificationStats,
  modificationStats,
  RPG_DUEL_CARDS,
} from '../src/games/rpgCards.js';
import {
  EFFETS_SPRITE,
  EFFET_ICONE,
  effetIcon,
  pastillesPourCarte,
  iconePourLigne,
  effetsDetailles,
  texteCombatIndividuel,
  effetsFurieInactifs,
  definitionPastille,
} from '../src/games/effetIcons.js';

const pastillesDe = (id) => pastillesPourCarte(cardById(id))
  .map((pastille) => (pastille.valeur != null && !pastille.valeurMasquee
    ? `${pastille.label} ${pastille.valeur}`
    : pastille.label));

test('les pastilles d’effets sont un peu plus grandes et alignées en colonne', () => {
  const css = readFileSync(new URL('../src/games/effet-icons.css', import.meta.url), 'utf8');
  assert.match(css, /\.rpg-pastilles\s*\{[^}]*flex-direction: column;[^}]*align-items: flex-start;/s);
  assert.match(css, /\.rpg-pastille\s*\{[^}]*min-height: 28px;[^}]*font: 650 12px\//s);
  // La pastille porte désormais une pierre d'emblème : 20 px, la taille où le
  // pictogramme blanc reste lisible à côté de son libellé.
  assert.match(css, /\.rpg-pastille \.rpg-effet-icone\s*\{[^}]*width: 20px;[^}]*height: 20px;/s);
  assert.match(css, /\.rpg-card-icones\s*\{[^}]*flex-wrap: wrap;/s,
    'les icônes des faces de cartes conservent leur disposition');
});

test('le sprite porte les 45 symboles validés, un par effet', () => {
  const symboles = [...EFFETS_SPRITE.matchAll(/<symbol id="(i-[a-z-]+)"/g)].map((m) => m[1]);
  // Exil a désormais son propre vortex, distinct de la flèche du Rebond :
  // chaque symbole est référencé par `EFFET_ICONE`, aucun n'est orphelin.
  // La ligne « À distance » n'est plus un effet, elle n'a donc plus d'icône —
  // c'est l'arc de l'ATQ qui dit la portée. La frappe sans riposte appartient
  // à Infiltration, sans shuriken ni mot-clé distinct.
  assert.equal(symboles.length, 45);
  assert.deepEqual(symboles.filter((icone) => !new Set(Object.values(EFFET_ICONE)).has(icone)), [],
    'aucun symbole orphelin dans le sprite');
  for (const icone of new Set(Object.values(EFFET_ICONE))) {
    assert.ok(symboles.includes(icone), `${icone} est dans le sprite`);
  }
  assert.equal(effetIcon('butin').includes('<use href="#i-butin"/>'), true);
  assert.equal(EFFET_ICONE.transfert, 'i-transfert');
  assert.notEqual(EFFET_ICONE.transfert, EFFET_ICONE.tribut,
    'le Transfert a sa propre icône, distincte de la balance du Tribut');
  assert.equal(effetIcon('transfert').includes('<use href="#i-transfert"/>'), true);
  for (const id of symboles) {
    const corps = EFFETS_SPRITE.match(new RegExp(`<symbol id="${id}"[^>]*>(.*?)</symbol>`))?.[1];
    if (id !== 'i-abordage') {
      assert.doesNotMatch(corps, /fill="currentColor" stroke="none"/, `${id} garde le dessin au trait`);
    }
  }
  assert.match(EFFETS_SPRITE, /M7.1 11.3C5.3/, 'Furie retrouve son casque à cornes');
  assert.match(EFFETS_SPRITE, /M20.84 4.61/, 'Soin retrouve son cœur au trait');
  assert.equal(EFFET_ICONE.fauchage, 'i-fauchage', 'le Fauchage ne partage plus la flamme des dégâts');
  assert.notEqual(EFFET_ICONE.fauchage, EFFET_ICONE.degats);
  const hache = EFFETS_SPRITE.match(/<symbol id="i-fauchage"[^>]*>(.*?)<\/symbol>/)?.[1];
  assert.ok(hache, 'la hache est dans le sprite');
  assert.match(hache, /m14 8-11 11 2 2 11-11/, 'le manche de la hache est diagonal');
  assert.match(hache, /m10 4 4-2 4 4 3-2c2 4 2 8-1 11/, 'la tête de hache porte un large tranchant courbe');
  assert.equal((hache.match(/<path /g) ?? []).length, 3, 'manche, tête et poignée');
  assert.equal(effetIcon('fauchage').includes('<use href="#i-fauchage"/>'), true);
  assert.equal(EFFET_ICONE.prise, 'i-abordage',
    'la Prise garde le crâne du pirate : la cale et l’Abordage sont la même prise');
  const abordage = EFFETS_SPRITE.match(/<symbol id="i-abordage"[^>]*>(.*?)<\/symbol>/)?.[1];
  assert.ok(abordage, 'le crâne d’Abordage est dans le sprite');
  assert.equal((abordage.match(/<path fill="currentColor" stroke="none"/g) ?? []).length, 2,
    'le crâne et les sabres d’Abordage sont désormais deux silhouettes pleines');
  assert.match(abordage, /fill-rule="evenodd"/, 'les fentes des yeux sont évidées dans la silhouette pleine');
  assert.match(abordage, /M7\.5 9\.6[^"<>]*M16\.5 9\.6/, 'deux fentes inclinées et symétriques sont creusées dans le crâne');
  assert.doesNotMatch(abordage, /<circle|<ellipse/, 'les yeux sont des fentes, pas des cercles');
});

test('Rebond, Recherche, Exil et Harakiri portent leurs nouveaux pictogrammes', () => {
  const corps = (id) => EFFETS_SPRITE.match(new RegExp(`<symbol id="${id}"[^>]*>(.*?)</symbol>`))?.[1];
  assert.match(corps('i-rebond'), /M12 21V4M4\.5 11\.5 12 4l7\.5 7\.5/, 'flèche verticale vers le haut');
  assert.match(corps('i-recherche'), /<circle cx="10\.5" cy="10\.5" r="6\.5"\/>/, 'loupe seule');
  assert.doesNotMatch(corps('i-recherche'), /<rect/, 'plus de document derrière la loupe');
  assert.equal(EFFET_ICONE.exil, 'i-exil');
  assert.match(corps('i-exil'), /M19 7a9 9 0 1 0 2 5/, 'un vortex en spirale simple');
  assert.equal((corps('i-exil').match(/<path /g) ?? []).length, 1, 'plus de petite flèche ni de trait supplémentaire');
  assert.notEqual(EFFET_ICONE.exil, EFFET_ICONE['retour-main'], 'Exil ne reprend plus la flèche de Rebond');
  assert.match(corps('i-honneur'), /M22 2 10\.5 11\.5l2 2L22 2z/, 'le couteau diagonal se termine sur une pointe aiguë');
  assert.doesNotMatch(corps('i-honneur'), /<circle/, 'plus de médaille');
});

test('la ligne « À distance » n’est jamais une pastille : c’est l’arc de l’ATQ qui parle', () => {
  // Une place sur le champ n'est pas un effet : les quarante créatures qui
  // portent le trait n'en affichent aucune pastille, et la règle reste écrite
  // sur la face. Le repère visuel, c'est l'icône d'attaque.
  const portent = RPG_DUEL_CARDS.filter((carte) => carte.distance);
  assert.ok(portent.length >= 40, `le trait est répandu (${portent.length} cartes)`);
  assert.deepEqual(
    portent.filter((carte) => pastillesPourCarte(carte).some((pastille) => pastille.label === 'À distance')).map((carte) => carte.id),
    [],
    'aucune pastille « À distance »',
  );
  assert.equal('distance' in EFFET_ICONE, false, 'plus de symbole dédié dans le sprite');
});

test('les pastilles nomment l’effet signé des sorts', () => {
  assert.deepEqual(pastillesDe('ecueil'), ['Contresort']);
  assert.deepEqual(pastillesDe('reanimation'), ['Réanimation']);
  assert.deepEqual(pastillesDe('bakunawa'), [], 'Bakunawa arrive en combat, sans pastille de blocage');
  assert.deepEqual(pastillesDe('mur-de-boucliers'), ['Overkill', 'Renfort +2/0'],
    'un sort qui prête Overkill porte le mot-clé accordé et son effet chiffré');
});

test('Envol et Overkill du Maître attendent leur activation réelle par Furie', () => {
  const maitre = cardById('maitre-du-marteau');
  assert.deepEqual(effetsFurieInactifs(maitre), ['envol', 'overkill'],
    'dans la main ou le catalogue, les deux gains sont encore conditionnels');
  assert.deepEqual(effetsFurieInactifs(maitre, {
    furieDeclenchee: false,
    envol: false,
    overkill: false,
  }), ['envol', 'overkill'], 'le Maître intact ne les porte pas encore');
  assert.deepEqual(effetsFurieInactifs(maitre, {
    furieDeclenchee: true,
    envol: true,
    overkill: true,
  }), [], 'sa Furie active réveille les deux icônes');
  assert.deepEqual(effetsFurieInactifs(maitre, {
    furieDeclenchee: true,
    envol: true,
    overkill: false,
  }), ['overkill'], 'chaque gain suit son propre état, pas seulement le drapeau Furie');
  assert.deepEqual(effetsFurieInactifs(cardById('jarl-au-marteau-de-guerre')), [],
    'un Overkill imprimé sans condition ne doit jamais être grisé');
  assert.deepEqual(effetsFurieInactifs(null), [], 'une carte absente ne produit aucun état');
});

test('une pastille dit tout ce que la fiche imprime de son mot-clé', () => {
  // Les mots-clés deviennent des pastilles : le nom s’affiche dessus, et la
  // définition — celle du texte de règle, sinon celle du glossaire — reste
  // dite au survol et dans l’`aria-label`. Ce qui quitte le texte de règle
  // doit donc se retrouver dans la pastille : pas un mot de la fiche ne
  // disparaît, sinon la carte ne se lit plus.
  const mots = (texte) => new Set(String(texte).toLowerCase().match(/[a-z0-9à-ÿ]+/gu) ?? []);
  const libelle = (pastille) => (pastille.valeur != null ? `${pastille.label} ${pastille.valeur}` : pastille.label);
  for (const carte of RPG_DUEL_CARDS) {
    if (carte.kind === 'terrain' || !carte.text || carte.text === '—') continue;
    const { pastilles, texte } = effetsDetailles(carte);
    const affiches = mots([
      texte,
      ...pastilles.map(libelle),
      ...pastilles.map((pastille) => pastille.description),
    ].filter(Boolean).join(' '));
    // L’Esquive prend la définition du glossaire, plus complète : la fin de
    // phrase de la fiche (« son effet sur elle ne porte pas ») y est redite.
    const regle = texteCombatIndividuel(carte).replace(/ : son effet sur (?:elle|lui) ne porte pas du tout/gu, '');
    for (const mot of mots(regle)) {
      assert.ok(affiches.has(mot), `${carte.id} : « ${mot} » s’affiche nulle part dans son aperçu`);
    }
  }
});

// ── L'effet chiffré d'un sort : « -2/-2 » écrit sur la carte ────────────────

test('les cartes qui modifient les statistiques affichent leur chiffre', () => {
  // Sans cette pastille, le -3/-3 de la Lame de mer ne vivait que dans sa
  // phrase de règle — et une face de carte n'imprime pas la règle.
  assert.deepEqual(pastillesDe('lame-de-mer'), ['Affaiblissement -3/-3']);
  assert.deepEqual(pastillesDe('embuscade'), ['Affaiblissement -2/-2'],
    'l’Embuscade rabote toute la table adverse de -2/-2');
  assert.deepEqual(pastillesDe('vipere-de-verre'), ['Affaiblissement -2/0'],
    'la vipère ne retire que de l’attaque : la défense reste à 0');
  assert.deepEqual(pastillesDe('serment-de-la-forge'), ['Coup critique', 'Renfort +2/+1'],
    'une arrivée qui renforce s’écrit en positif');
  assert.deepEqual(pastillesDe('lame-de-mer').length, pastillesPourCarte(cardById('lame-de-mer')).length,
    'une seule pastille par carte');
});

test('la bulle Abordage distingue un seuil chiffré d’un seuil défini par la carte', () => {
  for (const id of ['lettre-de-marque', 'grappin-d-abordage']) {
    const pastille = effetsDetailles(cardById(id)).pastilles.find((p) => p.cle === 'abordage');
    assert.match(pastille.description, /selon le seuil et le moment indiqués sur la carte/, id);
    assert.doesNotMatch(pastille.description, /coût N|À son arrivée, cette créature/, id);
    assert.match(pastille.description, /ne déclenche pas de mort/);
    assert.match(pastille.description, /s’il est renvoyé ou exilé, elle revient en main/);
  }
  const fixe = pastillesPourCarte(cardById('cotre-de-course')).find((p) => p.cle === 'abordage');
  assert.match(definitionPastille(fixe), /À son arrivée.*coût 2 ou moins/, 'le seuil imprimé reste explicite');
});

test('la pastille chiffrée explique le malus, statistique par statistique', () => {
  const lire = (id) => definitionPastille(pastillesPourCarte(cardById(id))[0]);
  assert.equal(definitionPastille({ cle: 'tribut', valeur: 2 }),
    'Quand cette créature frappe directement le sorcier adverse, elle gagne +2/+0 pour cette frappe. Si elle le touche, il perd 2 PV et vous en gagnez 2.');
  assert.equal(lire('lame-de-mer'),
    'La cible perd 3 en attaque et 3 en défense. Si sa défense tombe à 0, elle est détruite.');
  assert.equal(lire('vipere-de-verre'),
    'La cible perd 2 en attaque. Si sa défense tombe à 0, elle est détruite.',
    'la vipère ne dit pas qu’elle retire de la défense');
  assert.equal(definitionPastille(pastillesPourCarte(cardById('serment-de-la-forge')).find(p => p.cle === 'buff')), 'La cible gagne 2 en attaque et 1 en défense.');
});

test('le chiffre de la carte se lit aussi hors des pastilles', () => {
  const modif = (id) => modificationStats(cardById(id));
  assert.deepEqual(modif('lame-de-mer'), { atk: -3, def: -3 });
  assert.deepEqual(modif('vipere-de-verre'), { atk: -2, def: 0 });
  assert.equal(libelleModificationStats(cardById('lame-de-mer')), '-3/-3');
  assert.equal(libelleModificationStats(cardById('serment-de-la-forge')), '+2/+1');
  // Une arme garde son bonus de porteur : pas de doublon chiffré.
  assert.equal(modif('khopesh-d-or'), null);
  assert.equal(libelleModificationStats(cardById('khopesh-d-or')), null);
  // Un sort qui ne touche pas aux statistiques n’écrit rien.
  assert.equal(libelleModificationStats(cardById('trait-de-braise')), null);
});

test('Vol de vie a son icône et sa pastille explicative sur les cartes et le Sabre', () => {
  assert.equal(EFFET_ICONE.volDeVie, 'i-vol-de-vie');
  for (const id of ['general-du-croissant-noir', 'fleau-de-la-lune-noire', 'danseuse-des-ombres-de-dune', 'souverain-de-la-lune-noire', 'sabre-du-croissant-noir']) {
    const p = effetsDetailles(cardById(id)).pastilles.find((p) => p.cle === 'volDeVie');
    assert.equal(p?.label, 'Vol de vie', id);
    assert.match(p.description, /(?:points de vie|dégâts)/i, id);
  }
  assert.equal(iconePourLigne({}, 'Vol de vie — Vous gagnez autant de points de vie que les dégâts infligés.'), 'volDeVie');
  const code = readFileSync(new URL('../src/games/effetIcons.jsx', import.meta.url), 'utf8');
  assert.match(code, /if \(entite\.volDeVie\) ajouter\('volDeVie'/);
});

test('Invocation spéciale utilise une étoile pleine à cinq branches sur toutes les surfaces', () => {
  const symbole = EFFETS_SPRITE.match(/<symbol id="i-invocation-speciale"[^>]*>.*?<\/symbol>/)?.[0];
  assert.ok(symbole);
  assert.doesNotMatch(symbole, /<circle/);
  assert.match(symbole, /fill="currentColor"/);
  const points = symbole.match(/points="([^"]+)"/)?.[1].split(' ');
  assert.equal(points?.length, 10, 'cinq pointes et cinq creux');
  for (const path of ['../public/preview-effets-pierres.html', '../docs/rpg/assets/pierres-effets.svg']) {
    assert.ok(readFileSync(new URL(path, import.meta.url), 'utf8').includes(symbole), path);
  }
});
