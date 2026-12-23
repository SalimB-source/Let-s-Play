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
  PROTECTION_COULEURS,
  couleurProtection,
  couleursProtectionCarte,
  effetIcon,
  pastillesCarte,
  pastillesPourCarte,
  effetDeLigne,
  estEffetPonctuel,
  iconePourLigne,
  effetsDetailles,
  texteCombatIndividuel,
  effetsEpuisesPourEntite,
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

test('les pastilles lisent les mots-clés imprimés des fiches', () => {
  assert.deepEqual(pastillesDe('fennec-des-decombres'), ['Rapidité', 'Butin'],
    'le Fennec se joue normalement : plus de pastille Invocation spéciale');
  assert.deepEqual(pastillesDe('scorpion-du-seuil'), ['Poison'],
    'le Scorpion affiche Poison, sans l’ancien effet de mort');
  assert.deepEqual(pastillesDe('jarl-au-marteau-de-guerre'), ['Overkill', 'Fauchage', 'Furie 2']);
  assert.deepEqual(pastillesDe('berserk-des-trois-hivers'), ['Fauchage', 'Furie 2'],
    'le Berserk conserve Fauchage et Furie 2, sans Overkill ni Défenseur');
  assert.deepEqual(pastillesDe('eirik-du-premier-serment'), ['Coup critique', 'Contre-attaque', 'Compagnie viking'],
    'Eirik affiche sa Contre-attaque et la Compagnie qui le fait grandir');
  assert.deepEqual(pastillesDe('maitre-du-marteau'), ['Envol (furie)', 'Overkill (furie)', 'Furie 3', 'Tenacité'],
    'le Maître ne porte que Furie 3 et Tenacité : Overkill et Envol sont prêtés par la Furie');
  assert.deepEqual(pastillesDe('loup-des-neiges'), ['Furie 1']);
  assert.deepEqual(pastillesDe('valkyrie-des-glaces'), ['Envol', 'Bouclier'],
    'Envol et protection contre tous les sorts, sans Résonance');
  assert.deepEqual(pastillesDe('valkyrie-au-corbeau'), ['Envol', 'Furie 2'],
    'la Valkyrie au corbeau porte Envol et Furie 2, sans Résonance');
  assert.deepEqual(pastillesDe('onna-musha-des-cendres'), ['Défenseur', 'Blocage', 'Esquive', 'Harakiri'],
    'le Harakiri du Soleil rouge se lit sans chiffre derrière le nom');
  assert.deepEqual(pastillesDe('samourai-du-torii'), ['Résonance samouraï', 'Harakiri']);
  assert.deepEqual(pastillesDe('tiziri-du-djurdjura'), [],
    'Tiziri ne produit plus de mana ; « À distance » est une place sur le champ, pas un effet — l’arc de son ATQ le dit');
  assert.deepEqual(pastillesDe('tin-hinan'), ['Infiltration'], 'elle donne Infiltration, la pastille le dit');
  assert.deepEqual(pastillesDe('kusayla-roi-des-imazighen'), ['Esquive', 'Contre-attaque'],
    'le roi Kusayla ajoute son Esquive à sa Contre-attaque');
  assert.deepEqual(pastillesDe('salem'), ['Rapidité', 'Attaque ciblée', 'Contre-attaque', 'Bouclier'],
    'Salem affiche Rapidité, Attaque ciblée, Contre-attaque et sa parade anti-sort');
  assert.deepEqual(pastillesDe('guepard'), ['Rapidité'],
    'le guépard-jeton n’affiche que sa Rapidité');
  assert.deepEqual(pastillesDe('desert'), [], 'un terrain ne porte aucune pastille');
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

test('Tenacité et Bouclier ne se grisent qu’une fois dépensés sur la table', () => {
  const maitre = cardById('maitre-du-marteau');
  assert.deepEqual(effetsEpuisesPourEntite(maitre, { tenaciteDisponible: true }), [],
    'une Tenacité encore prête reste en couleur');
  assert.deepEqual(effetsEpuisesPourEntite(maitre, { tenaciteDisponible: false }), ['tenacite'],
    'une Tenacité qui a sauvé son porteur est épuisée');

  const guerrier = cardById('tour-de-sable');
  assert.deepEqual(effetsEpuisesPourEntite(guerrier, {
    bouclier: 1,
    bouclierLumiere: false,
    bouclierEpuise: false,
  }), [], 'un bouclier encore en place reste en couleur');
  assert.deepEqual(effetsEpuisesPourEntite(guerrier, {
    bouclier: 0,
    bouclierLumiere: false,
    bouclierEpuise: false,
  }), [], 'un bouclier d’arrivée pas encore accordé n’est pas grisé par avance');
  assert.deepEqual(effetsEpuisesPourEntite(guerrier, {
    bouclier: 0,
    bouclierLumiere: false,
    bouclierEpuise: true,
  }), ['bouclier'], 'le bouclier tombé est épuisé');
  assert.deepEqual(effetsEpuisesPourEntite(guerrier, {
    bouclier: 2,
    bouclierLumiere: false,
    bouclierEpuise: true,
  }), [], 'un nouveau bouclier réarme l’état tant qu’il tient');

  const Salem = cardById('salem');
  assert.equal(Salem.arrivee.type, 'bouclier', 'Salem porte la parade anti-sort, plus aucun bouclier de lumière');
  assert.deepEqual(effetsEpuisesPourEntite(Salem, {
    bouclier: 1,
    bouclierLumiere: false,
    bouclierEpuise: false,
  }), [], 'la parade de Salem encore en place reste en couleur');
  assert.deepEqual(effetsEpuisesPourEntite(Salem, {
    bouclier: 0,
    bouclierLumiere: false,
    bouclierEpuise: true,
  }), ['bouclier'], 'la parade de Salem tombée est épuisée');
  // Le bouclier de lumière de la Dame aux ailes d'or, lui, est resté intact.
  const dame = cardById('dame-aux-ailes-d-or');
  assert.deepEqual(effetsEpuisesPourEntite(dame, {
    bouclier: 0,
    bouclierLumiere: true,
    bouclierEpuise: false,
  }), [], 'le bouclier de lumière intact reste en couleur');
  assert.deepEqual(effetsEpuisesPourEntite(dame, {
    bouclier: 0,
    bouclierLumiere: false,
    bouclierEpuise: true,
  }), ['bouclier'], 'le bouclier de lumière touché est épuisé');

  // Une parade prêtée (Parade de verre, Hache de la banquise) ne s'imprime pas
  // sur la fiche : c'est `bouclierEpuise` qui garde la trace de sa chute, pour
  // que son icône violette reste affichée en gris au lieu de s'évaporer.
  assert.deepEqual(effetsEpuisesPourEntite(cardById('chien-du-guet'), {
    bouclier: 0,
    bouclierLumiere: false,
    bouclierEpuise: true,
  }), ['bouclier'], 'une parade prêtée laisse son Bouclier grisé une fois tombée');
  assert.deepEqual(effetsEpuisesPourEntite(cardById('chien-du-guet'), {
    bouclier: 0,
    bouclierLumiere: false,
    bouclierEpuise: false,
  }), [], 'une créature qui n’a jamais rien bloqué ne porte aucune grisaille');
  assert.deepEqual(effetsEpuisesPourEntite(maitre, null), [],
    'sans entité — main, catalogue — rien n’est jamais épuisé');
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

test('l’icône d’une ligne de règle est celle que la phrase annonce', () => {
  const fennec = cardById('fennec-des-decombres');
  assert.equal(iconePourLigne(fennec, 'Butin — Quand cette créature touche le sorcier adverse, piochez une carte puis défaussez-en une.'), 'butin',
    'Butin se lit avant Pioche : c’est le premier motif de la phrase');
  assert.equal(iconePourLigne(fennec, 'Rapidité — Cette créature peut attaquer le tour où elle arrive.'), 'rapidite');

  const ecueil = cardById('ecueil');
  assert.equal(effetDeLigne(ecueil, ecueil.text), 'contresort',
    '« Magie Rapide » nomme la famille du sort, pas le mot-clé Rapidité');

  const corbeau = cardById('valkyrie-au-corbeau');
  assert.equal(effetDeLigne(corbeau, 'Quand elle arrive : piochez une carte de type Viking au hasard dans votre deck.'), 'pioche',
    'l’arrivée de la Valkyrie se lit comme une pioche');

  const braisier = cardById('braisier-du-souk');
  assert.equal(effetDeLigne(braisier, braisier.text), 'degats',
    'l’arrivée du Braisier se lit comme des dégâts');

  // Certaines magies n'ont pas d'icône honnête : mieux vaut n'en montrer
  // aucune qu'une icône trompeuse recyclée d'un autre effet.
  for (const id of ['grand-voile-blanc', 'defi-du-jarl']) {
    const carte = cardById(id);
    assert.equal(iconePourLigne(carte, carte.text), null, `${id} ne force aucune icône`);
  }

  for (const [id, icone] of [
    ['parade-du-verre', 'bouclier'],
    ['la-grande-pesee', 'transfert'],
    ['maree-contraire', 'contresort'],
    ['festin-des-vaillants', 'soin'],
    ['mur-de-boucliers', 'overkill'],
    ['lance-de-givre', 'coupRapide'],
    ['embuscade', 'debuff'],
  ]) {
    const carte = cardById(id);
    assert.equal(effetDeLigne(carte, carte.text), icone, `${id} annonce ${icone}`);
    assert.equal(iconePourLigne(carte, carte.text), estEffetPonctuel(icone) ? null : icone,
      `${id} : un effet ponctuel se lit sans icône`);
  }

  const drakkar = cardById('drakkar-a-tete-de-dragon');
  const [defenseur, interdiction, naufrage] = drakkar.text.split(/(?<=[.!?])\s+/);
  assert.equal(iconePourLigne(drakkar, defenseur), 'defenseur');
  assert.ok(pastillesDe('drakkar-a-tete-de-dragon').includes('Défenseur'));
  assert.equal(iconePourLigne(drakkar, interdiction), null,
    '« ne peut pas attaquer » ne reçoit pas une icône d’attaque');
  assert.equal(effetDeLigne(drakkar, naufrage), 'pioche',
    'la pioche du naufrage, elle, est nommée par la phrase');

  const reanimation = cardById('reanimation');
  assert.equal(effetDeLigne(reanimation, reanimation.text), 'reanimation');

  const kenshi = cardById('kenshi-de-la-forge');
  assert.equal(iconePourLigne(kenshi, kenshi.text.split(/(?<=[.!?])\s+/)[0]), 'aura',
    'à défaut de motif, l’aura de la fiche tranche');

  assert.equal(iconePourLigne(cardById('desert'), 'Produit du mana de Sable.'), null,
    'aucun motif, aucun effet : pas d’icône forcée');
});

test('chaque pastille dit ce qu’elle fait, et son explication quitte le texte de l’aperçu', () => {
  const feriel = effetsDetailles(cardById('feriel'));
  assert.deepEqual(feriel.pastilles.map((pastille) => pastille.label), ['Rapidité', 'Attaque ciblée'],
    'Fériel se joue normalement : sa pastille Invocation spéciale a disparu');
  assert.match(feriel.pastilles[0].description, /se déplacer dès le tour où elle arrive/,
    'Rapidité reste décrite par sa pastille : le pas, puisque l’attaque est ouverte à toutes');
  assert.match(feriel.pastilles[1].description, /créature adverse ou directement.*15 %/u,
    'la bulle décrit la nouvelle attaque ciblée');
  assert.equal(feriel.texte, '', 'tout le texte de Fériel est passé dans ses pastilles');

  const faussoyeur = effetsDetailles(cardById('faussoyeur-des-dunes'));
  assert.equal(faussoyeur.pastilles.find((pastille) => pastille.cle === 'butin').description,
    'Quand cette créature touche le sorcier adverse, piochez une carte puis défaussez-en une.');
  assert.equal(faussoyeur.texte, 'Quand le Faussoyeur arrive : renvoyez une créature de votre cimetière dans votre main. Le propriétaire récupère en or la moitié du coût imprimé de chaque carte renvoyée en main, arrondie à l’inférieur.',
    'un autre déclencheur n’appartient pas au mot-clé qui le précède : il reste écrit');

  const susanoo = effetsDetailles(cardById('susanoo'));
  assert.ok(!susanoo.pastilles.some((pastille) => pastille.cle === 'exil'), 'un effet ponctuel ne fait pas de pastille');
  assert.equal(susanoo.texte, 'Quand Susanoo arrive en jeu, retirez de la partie une créature de coût 5 ou plus de votre choix.',
    'une pastille qui ne nomme pas la phrase ne la cache pas');

  const jarl = effetsDetailles(cardById('jarl-au-marteau-de-guerre'));
  assert.deepEqual(jarl.pastilles.map((pastille) => pastille.cle), ['overkill', 'furie']);
  assert.equal(jarl.pastilles.find((pastille) => pastille.cle === 'furie').description,
    'Tant que sa défense actuelle est inférieure à sa DEF de base, elle gagne +2/+0.',
    'la fiche dit seulement « Furie 2. » : la pastille explique l’état, en une phrase');
  assert.equal(jarl.pastilles.find((pastille) => pastille.cle === 'overkill').description,
    'Quand elle touche une créature, les dégâts qui dépassent la défense de celle-ci atteignent aussi l’adversaire.');
  assert.equal(jarl.texte, '', 'les mots-clés sobres ne laissent aucun pavé de règle sur la face');

  const berserk = effetsDetailles(cardById('berserk-des-trois-hivers'));
  assert.deepEqual(berserk.pastilles.map((pastille) => pastille.cle), ['fauchage', 'furie']);
  assert.equal(berserk.texte, '', 'Furie et Fauchage vivent entièrement dans leurs pastilles');

  const corbeau = effetsDetailles(cardById('valkyrie-au-corbeau'));
  assert.deepEqual(corbeau.pastilles.map((pastille) => pastille.label), ['Envol', 'Furie']);
  assert.equal(corbeau.texte,
    'Quand elle arrive : piochez une carte de type Viking au hasard dans votre deck.',
    'la pioche tribale d’arrivée reste écrite dans l’aperçu');

  const mur = effetsDetailles(cardById('mur-de-boucliers'));
  assert.equal(mur.pastilles.find((pastille) => pastille.cle === 'overkill').description,
    'Quand elle touche une créature, les dégâts qui dépassent la défense de celle-ci atteignent aussi l’adversaire.');
  assert.equal(mur.texte, cardById('mur-de-boucliers').text,
    'la portée collective et la durée restent écrites sur le sort');

  const faucon = effetsDetailles(cardById('faucon-du-zenith'));
  assert.equal(faucon.texte, '', 'Bouclier — passe dans sa pastille au lieu d’être réimprimé');
  assert.match(faucon.pastilles.find((pastille) => pastille.cle === 'bouclier').description, /premier effet de créature adverse/u);
  const ifrit = effetsDetailles(cardById('ifrit-al-ahmar'));
  assert.equal(ifrit.texte, '', 'le Bouclier d’Eau rejoint sa pastille de Protection');
  assert.match(ifrit.pastilles.find((pastille) => pastille.cle === 'protection').description, /effet adverse d’arrivée, de mort ou activé de cette couleur/u);
  const rais = effetsDetailles(cardById('rais-de-la-galiote'));
  assert.doesNotMatch(rais.texte, /Abordage 1/u, 'l’Abordage chiffré rejoint sa pastille');
  assert.match(rais.texte, /La cale s’ouvre/u, 'la règle supplémentaire reste imprimée');
});

test('la Protection élémentaire colore un bouclier par élément, le Sable gardant son encre', () => {
  assert.deepEqual(PROTECTION_COULEURS, {
    braise: '#ff3b30',
    eau: '#2f7bff',
    sable: null,
    tenebres: '#a855f7',
    neige: '#8fd8ff',
  });
  assert.equal(couleurProtection('sable'), null,
    'la Protection contre le Sable ne prend aucune teinte spéciale');

  const lionne = cardById('lionne-du-midi-ardent');
  assert.deepEqual(couleursProtectionCarte(lionne), ['eau', 'neige']);
  assert.deepEqual(
    pastillesPourCarte(lionne).find((pastille) => pastille.cle === 'protection')?.contres,
    ['eau', 'neige'],
    'la pastille unique porte les deux éléments à colorer séparément',
  );
  const htmlLionne = pastillesCarte(lionne);
  assert.equal([...htmlLionne.matchAll(/#i-protection/g)].length, 2,
    'le HTML historique dessine un bouclier par élément protégé');
  assert.match(htmlLionne, /data-protection-contre="eau" style="color:#2f7bff;border-color:#2f7bff"/);
  assert.match(htmlLionne, /data-protection-contre="neige" style="color:#8fd8ff;border-color:#8fd8ff"/);

  const pastillesJsx = readFileSync(new URL('../src/games/effetIcons.jsx', import.meta.url), 'utf8');
  const pastillesCss = readFileSync(new URL('../src/games/effet-icons.css', import.meta.url), 'utf8');
  assert.match(pastillesJsx, /'--rpg-protection-couleur': couleur/,
    'la pastille React porte la teinte élémentaire à son échelle');
  assert.match(pastillesJsx, /style=\{styleProtectionPastille\(pastille\)\}/,
    'le libellé « Protection <élément> » reçoit cette teinte');
  assert.match(pastillesJsx, /style=\{styleProtectionPastille\(pastilleBadge\)\}/,
    'le badge circulaire de face reçoit aussi cette teinte');
  assert.match(pastillesJsx, /Deux éléments, deux cercles/,
    'une Protection double garde un cercle par élément');
  assert.match(pastillesCss, /\.rpg-pastille\[data-pastille='protection'\] \{[^}]*border-color: var\(--rpg-protection-couleur/s,
    'la bordure de la pastille suit l’élément');
  assert.match(pastillesCss, /\.rpg-pastille\[data-pastille='protection'\] \{[^}]*color: var\(--rpg-protection-couleur/s,
    'les mots « Protection Braise » prennent la couleur de l’élément');
  assert.match(pastillesCss, /\.rpg-card-icone\[data-effet='protection'\] \{[^}]*border-color: var\(--rpg-protection-couleur/s,
    'le tour du cercle de l’icône prend la même couleur');

  assert.deepEqual(couleursProtectionCarte(cardById('valkyrie-des-glaces')), [],
    'Valkyrie protège désormais contre tous les sorts, pas seulement la Braise');
  assert.equal(cardById('valkyrie-des-glaces').bouclierInitial, true, 'protection générique contre les sorts');
  assert.deepEqual(couleursProtectionCarte(cardById('jitte-d-amayas')), ['tenebres'],
    'une protection donnée par une arme suit la même palette');
  assert.deepEqual(couleursProtectionCarte(cardById('serpent-du-monde')), [],
    'la protection contre les sorts n’est pas une protection élémentaire');

  const htmlSable = pastillesCarte({ protection: { contre: 'sable' } });
  assert.match(htmlSable, /data-protection-contre="sable"/);
  assert.doesNotMatch(htmlSable, /style="(?:color|border-color):/,
    'aucun style de couleur ni de bordure : le Sable garde l’encre ordinaire');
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
    for (const mot of mots(texteCombatIndividuel(carte))) {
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

test('Invocation spéciale nomme la phase principale et fournit une pastille explicative', () => {
  // La Sentinelle des sables est la seule carte à réaction pure : elle ne figure
  // dans aucune table, son texte imprimé décrit une réponse à une attaque directe.
  const cartes = RPG_DUEL_CARDS.filter((carte) => carte.reactionTourAdverse && carte.id !== 'sentinelle-des-sables');
  assert.ok(cartes.length > 0);
  assert.equal(EFFET_ICONE.reactionTourAdverse, 'i-invocation-speciale');
  for (const carte of cartes) {
    const { pastilles, texte } = effetsDetailles(carte);
    const pastille = pastilles.find((p) => p.cle === 'reactionTourAdverse');
    assert.equal(pastille?.label, 'Invocation spéciale', carte.id);
    assert.match(pastille.description, /jouer .* pendant votre phase principale/i, carte.id);
    assert.match(carte.text, /Invocation spéciale —/, carte.id);
    assert.doesNotMatch(texte, /(?:Embuscade|Invocation spéciale) —/, carte.id);
    assert.match(pastillesCarte(carte), /#i-invocation-speciale/, carte.id);
  }
  assert.ok(!pastillesPourCarte(cardById('chien-du-guet')).some((p) => p.cle === 'reactionTourAdverse'));
  const sentinelle = effetsDetailles(cardById('sentinelle-des-sables')).pastilles
    .find((p) => p.cle === 'reactionTourAdverse');
  assert.equal(sentinelle?.label, 'Invocation spéciale');
  assert.match(sentinelle.description, /attaque directement/u, 'la Sentinelle répond à une attaque directe');
  assert.ok(!pastillesPourCarte(cardById('embuscade')).some((p) => p.cle === 'reactionTourAdverse'), 'le sort homonyme ne gagne pas cette capacité');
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

test('Invocation spéciale accepte aussi les anciens textes sans modifier le sort homonyme', () => {
  const original = cardById('sentinelle-des-sables');
  const ancienne = { ...original, text: original.text.replace('Invocation spéciale —', 'Embuscade —') };
  for (const carte of [original, ancienne]) {
    const lecture = effetsDetailles(carte);
    assert.equal(lecture.pastilles.find((p) => p.cle === 'reactionTourAdverse')?.label, 'Invocation spéciale');
    assert.doesNotMatch(lecture.texte, /^(?:Embuscade|Invocation spéciale) —/);
  }
  assert.equal(cardById('embuscade').name, 'Embuscade');
  assert.equal(iconePourLigne(original, 'Invocation spéciale — Pendant le tour adverse.'), 'reactionTourAdverse');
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
