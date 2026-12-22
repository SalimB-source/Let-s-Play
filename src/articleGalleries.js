// Sélections de captures d'écran / photogrammes intégrées au corps des
// articles (à la place de l’ancien encadré « En bref »).
//
// Clé = identifiant de l’article (celui des routes CurrentNews/BlizzardNews
// ou du gabarit de page dédiée). Les fichiers vivent dans
// public/screenshots/<dossier>/. Les légendes sont en français, comme le
// reste des pages actus ; le crédit précise toujours la source du visuel —
// quand un jeu n’a encore rien montré, on affiche la saga à titre
// d’illustration et on le dit.
//
// Cas particulier des dossiers (`dossier-*`) : les captures sont les trois
// photogrammes que YouTube extrait automatiquement de l’épisode (quart,
// moitié, trois quarts de la vidéo), via youTubeFrameUrl() — aucun fichier
// local à déposer, et les URL passent par la fabrique unique de
// src/lib/videoThumbnails.js (règle `npm run check:thumbs`).
//
// Disposition : les dossiers et les tests portent `layout: 'columns'`. La
// galerie passe alors en deux colonnes pleines (y compris sur téléphone) au
// lieu d’étaler la première capture sur toute la largeur : les deux premiers
// visuels gardent exactement la même taille, et la troisième capture, seule
// sur la dernière ligne, occupe la moitié de la largeur sans case vide en
// face. Les actus gardent la disposition d’origine (grande première image).

import { youTubeFrameUrl, youTubeFrameSources } from './lib/videoThumbnails';
import { getBodyTranslation } from './news/localized/index.js';
import { archiveReviewGalleries } from './reviews/archiveGalleries';

export const articleGalleries = {
  ...archiveReviewGalleries,
  // Images promotionnelles de Rockstar, distinctes des observations de Chaft.
  'reviews/gta-6-technique': {
    layout: 'columns',
    label: 'GRAND THEFT AUTO VI',
    meta: 'ROCKSTAR GAMES · CAPTURES OFFICIELLES',
    items: [
      { src: 'screenshots/gta-6-technique/vice-city.webp', alt: 'Vue de Vice City : bâtiments, palmiers et terrain de basket, avec la baie à l’arrière-plan.', caption: '01 / Panorama de Vice City' },
      { src: 'screenshots/gta-6-technique/port-gellhorn.webp', alt: 'Le panneau lumineux du Starlet Motel et son parking au crépuscule, à Port Gellhorn.', caption: '02 / Le Starlet Motel à Port Gellhorn' },
      { src: 'screenshots/gta-6-technique/leonida-keys.webp', alt: 'Dans les Leonida Keys, une femme sur un scooter de mobilité passe près d’un iguane, de piétons et d’un bus.', caption: '03 / Une rue des Leonida Keys' },
      { src: 'screenshots/gta-6-technique/grassrivers.webp', alt: 'Un bateau passe devant des bâtiments sur pilotis dans les Grassrivers.', caption: '04 / Les Grassrivers au bord de l’eau' },
      { src: 'screenshots/gta-6-technique/vice-city-habitants.webp', alt: 'Deux habitants posent face à l’objectif dans une rue de Vice City.', caption: '05 / Visages de Vice City' },
      { src: 'screenshots/gta-6-technique/ambrosia.webp', alt: 'Un groupe de motards traverse la rue principale d’Ambrosia.', caption: '06 / Motards à Ambrosia' },
      { src: 'screenshots/gta-6-technique/mount-kalaga.webp', alt: 'Des pilotes à moto tout-terrain devant des silos dans le parc national de Mount Kalaga.', caption: '07 / Tout-terrain à Mount Kalaga' },
      { src: 'screenshots/gta-6-technique/vehicules-vice-city.webp', alt: 'Des voitures circulent dans une rue de Vice City, tandis que des motards et des quads font des figures.', caption: '08 / Voitures et motos à Vice City', afterSectionId: 'technical-limits' },
    ],
    credit: 'Couverture et captures promotionnelles officielles publiées par Rockstar Games. Ces images illustrent le texte et ne proviennent pas de ma partie. © Rockstar Games.',
    creditSources: [{ label: 'Rockstar Games — galerie officielle', href: 'https://www.rockstargames.com/VI/media/screenshots' }],
  },
  // La news Zelda homonyme montre la version 3DS : le test utilise les images
  // promotionnelles du remake Switch 2, pas des captures de la partie de l'auteur.
  'reviews/zelda-ocarina-of-time-remake': {
    layout: 'columns',
    label: 'ZELDA: OCARINA OF TIME',
    meta: 'NINTENDO · CAPTURES OFFICIELLES',
    items: [
      { src: 'screenshots/zelda-ocarina-remake/foret-kokiri.webp', alt: 'Link et Saria se font face dans la forêt Kokiri, accompagnés de leurs fées.', caption: '01 / Dans la forêt Kokiri' },
      { src: 'screenshots/zelda-ocarina-remake/place-hyrule.webp', alt: 'Link traverse la place animée du marché d’Hyrule, avec le château à l’horizon.', caption: '02 / La place du marché d’Hyrule' },
      { src: 'screenshots/zelda-ocarina-remake/combat.webp', alt: 'Link adulte, épée levée, pare une attaque lumineuse dans une salle sombre.', caption: '03 / Un affrontement au cœur d’Hyrule' },
    ],
    credit: 'Couverture et captures promotionnelles officielles publiées par Nintendo. Elles illustrent le test et ne proviennent pas de ma partie. © Nintendo.',
    creditSources: [{ label: 'Nintendo — page officielle du jeu', href: 'https://www.nintendo.com/my/games/switch2/aa9ja/index.html' }],
  },
  // Clé propre au test : la news /news/rayman-legends-retold possède déjà une
  // galerie de l'original de 2013, qui ne doit pas être présentée comme Retold.
  'reviews/rayman-legends-retold': {
    layout: 'columns',
    label: 'RAYMAN LEGENDS RETOLD',
    meta: 'UBISOFT · CAPTURES OFFICIELLES',
    items: [
      { src: 'screenshots/rayman-legends-retold/foret.webp', alt: 'Rayman et Barbara courent dans des ruines en forêt ; Globox est projeté en l’air près de Lums lumineux.', caption: '01 / Au cœur de la forêt' },
      { src: 'screenshots/rayman-legends-retold/dragon.webp', alt: 'Rayman chevauche un dragon bleu transportant des Ptizêtres au-dessus d’un pont de bambou.', caption: '02 / À dos de dragon' },
      { src: 'screenshots/rayman-legends-retold/musique.webp', alt: 'Rayman court sur une nappe à carreaux géante, près d’une pizza et de tomates.', caption: '03 / Un niveau musical' },
    ],
    credit: 'Couverture et captures promotionnelles officielles publiées par Ubisoft. Ces visuels illustrent le test et ne proviennent pas de ma partie. © Ubisoft Entertainment.',
    creditSources: [{ label: 'Ubisoft — page officielle du jeu', href: 'https://www.ubisoft.com/en-us/games/rayman-legends-retold' }],
  },
  // Test original de Chaft : visuels promotionnels de S-GAME, distincts des
  // captures de sa partie et publiés sur les pages officielles du jeu.
  'phantom-blade-zero': {
    layout: 'columns',
    label: 'PHANTOM BLADE ZERO',
    meta: 'S-GAME · VISUELS OFFICIELS',
    items: [
      { src: 'screenshots/phantom-blade-zero/wulin.webp', alt: 'Soul s’avance sur un pont sous la pluie dans le Wulin', caption: '01 / Le Wulin sous la pluie' },
      { src: 'screenshots/phantom-blade-zero/lame.webp', alt: 'Une lame ondulée au premier plan face à une porte dans Phantom Blade Zero', caption: '02 / Une lame face au danger' },
      { src: 'screenshots/phantom-blade-zero/boss.webp', alt: 'Soul fait face à une créature massive sous des lanternes rouges', caption: '03 / Un affrontement au cœur du Wulin' },
    ],
    credit: 'Couverture et images promotionnelles officielles de S-GAME, publiées sur PlayStation et Epic Games Store. Ces visuels illustrent le test et ne proviennent pas de ma partie.',
    creditSources: [
      { label: 'PlayStation Store — page officielle du jeu', href: 'https://store.playstation.com/en-us/concept/10017620' },
      { label: 'PlayStation Blog — combat et exploration', href: 'https://blog.playstation.com/2026/10/28/phantom-blade-zero-how-boss-weapons-transform-combat-and-exploration/' },
      { label: 'PlayStation Blog — présentation de S-GAME', href: 'https://blog.playstation.com/2026/08/17/phantom-blade-zero-state-of-play-dives-deep-into-combat-and-the-wulin-world/' },
      { label: 'Epic Games Store — page officielle du jeu', href: 'https://store.epicgames.com/p/phantom-blade-zero-e78a35' },
    ],
  },
  // Test original de Chaft : visuels promotionnels officiels de Bandai Namco,
  // distincts des images de sa propre partie.
  'ace-combat-8-wings-of-theve': {
    layout: 'columns',
    label: 'ACE COMBAT 8',
    meta: 'BANDAI NAMCO · VISUELS OFFICIELS',
    items: [
      { src: 'screenshots/ace-combat-8/escadrille.webp', alt: 'Deux avions de l’escadrille Lux Lunae volent devant les nuages dans Ace Combat 8', caption: '01 / L’escadrille Lux Lunae en vol' },
      { src: 'screenshots/ace-combat-8/armement.webp', alt: 'Menu de sélection des armes spéciales d’un avion de chasse dans Ace Combat 8', caption: '02 / Choisir son armement' },
      { src: 'screenshots/ace-combat-8/online.webp', alt: 'Un avion survole une structure en feu lors d’une mission d’Ace Combat Online', caption: '03 / Le combat continue en ligne' },
    ],
    credit: 'Couverture et images promotionnelles officielles publiées par Bandai Namco. Ces visuels illustrent le test et ne proviennent pas de ma partie.',
    creditSources: [
      { label: 'Bandai Namco Europe — page officielle du jeu', href: 'https://en.bandainamcoent.eu/ace-combat/ace-combat-8-wings-of-theve' },
      { label: 'Bandai Namco — présentation officielle du jeu', href: 'https://www.bandainamcoent.com/news/ace-combat-8-wings-of-theve-game-overview' },
    ],
  },
  // Test original de Chaft : visuels de campagne publiés par l'éditeur, et
  // non des captures de la partie PC de la rédaction.
  'call-of-duty-modern-warfare-4': {
    layout: 'columns',
    label: 'MODERN WARFARE 4',
    meta: 'ACTIVISION · CAMPAGNE',
    items: [
      { src: 'screenshots/modern-warfare-4/campagne-convoi.webp', alt: 'Des soldats avancent aux côtés d’un char dans une rue enfumée de Modern Warfare 4', caption: '01 / La guerre sur le terrain' },
      { src: 'screenshots/modern-warfare-4/campagne-combat.webp', alt: 'Un soldat couvert de boue vise dans un champ de bataille en feu', caption: '02 / Au cœur des combats' },
      { src: 'screenshots/modern-warfare-4/campagne-infiltration.webp', alt: 'Un soldat équipé de lunettes de vision nocturne progresse dans un bâtiment sombre', caption: '03 / Opération dans l’ombre' },
    ],
    credit: 'Couverture et images officielles de la campagne publiées par Activision / Infinity Ward. Visuels promotionnels : ils ne sont pas issus de ma partie sur PC.',
    creditSources: [{ label: 'Call of Duty — présentation officielle de la campagne', href: 'https://www.callofduty.com/blog/2026/09/call-of-duty-modern-warfare-4-tokyo-games-show-campaign-trailer' }],
  },
  // ---- Édition du dimanche 18.10.2026 ----------------------------------------
  // Photogrammes prélevés automatiquement par YouTube (au quart, à la moitié et
  // aux trois quarts) sur les vidéos officielles citées : les légendes situent
  // le plan dans le montage sans décrire un contenu non vérifié image par image.
  'zelda-ocarina-of-time-switch-2-affichages-hud': { label: 'ZELDA OCARINA OF TIME', meta: 'NINTENDO · PRÉSENTATION OFFICIELLE', items: [
    { src: youTubeFrameUrl('8v8eDMh1o3g', 1), sources: youTubeFrameSources('8v8eDMh1o3g', 1), alt: 'The Legend of Zelda: Ocarina of Time sur Switch 2 — photogramme du premier quart de la présentation officielle de Nintendo of America', caption: '01 / Début de la présentation : Hyrule avant l’interface' },
    { src: youTubeFrameUrl('8v8eDMh1o3g', 2), sources: youTubeFrameSources('8v8eDMh1o3g', 2), alt: 'The Legend of Zelda: Ocarina of Time sur Switch 2 — photogramme du milieu de la présentation officielle de Nintendo of America', caption: '02 / Vers la moitié : les deux âges de Link' },
    { src: youTubeFrameUrl('8v8eDMh1o3g', 3), sources: youTubeFrameSources('8v8eDMh1o3g', 3), alt: 'The Legend of Zelda: Ocarina of Time sur Switch 2 — photogramme du dernier quart de la présentation officielle de Nintendo of America', caption: '03 / Fin du montage : le rendez-vous du 5 novembre' },
  ], credit: 'Photogrammes prélevés automatiquement par YouTube sur la présentation officielle « The Legend of Zelda: Ocarina of Time – Overview Trailer – Nintendo Switch 2 », publiée par Nintendo of America le 14 octobre 2026. Aucune image retouchée ni générée.', creditSources: [{ label: 'la présentation officielle sur YouTube', href: 'https://www.youtube.com/watch?v=8v8eDMh1o3g' }] },
  'peak-console-edition-crossplay-22-octobre': { label: 'PEAK', meta: 'AGGRO CRAB · LANDFALL', items: [
    { src: youTubeFrameUrl('OsO0Dpt9OPs', 1), sources: youTubeFrameSources('OsO0Dpt9OPs', 1), alt: 'PEAK: Console Edition — photogramme du premier quart de l’annonce officielle d’Aggro Crab', caption: '01 / Début de l’annonce : la montagne' },
    { src: youTubeFrameUrl('OsO0Dpt9OPs', 2), sources: youTubeFrameSources('OsO0Dpt9OPs', 2), alt: 'PEAK: Console Edition — photogramme du milieu de l’annonce officielle d’Aggro Crab', caption: '02 / Vers la moitié : l’escalade en cordée' },
    { src: youTubeFrameUrl('OsO0Dpt9OPs', 3), sources: youTubeFrameSources('OsO0Dpt9OPs', 3), alt: 'PEAK: Console Edition — photogramme du dernier quart de l’annonce officielle d’Aggro Crab', caption: '03 / La date : 22 octobre sur consoles' },
  ], credit: 'Photogrammes prélevés automatiquement par YouTube sur l’annonce officielle « PEAK: Console Edition | Coming October 22nd », publiée par Aggro Crab le 15 octobre 2026. Aucune image retouchée ni générée.', creditSources: [{ label: 'l’annonce officielle sur YouTube', href: 'https://www.youtube.com/watch?v=OsO0Dpt9OPs' }] },
  'cinema/ramayana-rise-of-a-legend-nouvelle-bande-annonce': { label: 'RAMAYANA', meta: 'SONY PICTURES · NOUVELLE BANDE-ANNONCE', items: [
    { src: youTubeFrameUrl('AYkPRN874m8', 1), sources: youTubeFrameSources('AYkPRN874m8', 1), alt: 'Ramayana: Rise of a Legend — photogramme du premier quart de la nouvelle bande-annonce officielle de Sony Pictures Entertainment', caption: '01 / « Avant que l’histoire ne soit écrite… » : le récit des origines' },
    { src: youTubeFrameUrl('AYkPRN874m8', 2), sources: youTubeFrameSources('AYkPRN874m8', 2), alt: 'Ramayana: Rise of a Legend — photogramme du milieu de la nouvelle bande-annonce officielle de Sony Pictures Entertainment', caption: '02 / Vers la moitié : Ravana, « né du feu et de la fureur »' },
    { src: youTubeFrameUrl('AYkPRN874m8', 3), sources: youTubeFrameSources('AYkPRN874m8', 3), alt: 'Ramayana: Rise of a Legend — photogramme du dernier quart de la nouvelle bande-annonce officielle de Sony Pictures Entertainment', caption: '03 / Ram face à son destin, avant le 5 novembre' },
  ], credit: 'Photogrammes prélevés automatiquement par YouTube sur la nouvelle bande-annonce officielle « RAMAYANA: RISE OF A LEGEND - NEW TRAILER », publiée par Sony Pictures Entertainment le 15 octobre 2026. Légendes tirées du récit en voix off de la bande-annonce. Aucune image retouchée ni générée.', creditSources: [{ label: 'la nouvelle bande-annonce sur YouTube', href: 'https://www.youtube.com/watch?v=AYkPRN874m8' }] },

  // ---- Édition du samedi 17.10.2026 ----------------------------------------
  'total-war-shogun-2-complete-edition-retiree': { label: 'TOTAL WAR: SHOGUN 2', meta: 'TOTAL WAR · COMPLETE EDITION', items: [
    { src: youTubeFrameUrl('7GhrQYfOPPw', 1), sources: youTubeFrameSources('7GhrQYfOPPw', 1), alt: 'Total War: SHOGUN 2 - Complete Edition — photogramme du premier quart du trailer de lancement officiel', caption: '01 / Début du trailer : le Japon féodal' },
    { src: youTubeFrameUrl('7GhrQYfOPPw', 2), sources: youTubeFrameSources('7GhrQYfOPPw', 2), alt: 'Total War: SHOGUN 2 - Complete Edition — photogramme du milieu du trailer de lancement officiel', caption: '02 / Vers la moitié : les batailles en temps réel' },
    { src: youTubeFrameUrl('7GhrQYfOPPw', 3), sources: youTubeFrameSources('7GhrQYfOPPw', 3), alt: 'Total War: SHOGUN 2 - Complete Edition — photogramme du dernier quart du trailer de lancement officiel', caption: '03 / Le lancement du 13 octobre' },
  ], credit: 'Photogrammes prélevés automatiquement par YouTube sur le trailer de lancement officiel « Total War: SHOGUN 2 - Complete Edition - Launch Trailer », publié par la chaîne Total War le 13 octobre 2026 — quatre jours avant le retrait de cette édition de la vente. Aucune image retouchée ni générée.', creditSources: [{ label: 'le trailer de lancement sur YouTube', href: 'https://www.youtube.com/watch?v=7GhrQYfOPPw' }] },
  'cinema/daredevil-born-again-saison-3-finale': { label: 'DAREDEVIL: BORN AGAIN', meta: 'MARVEL TELEVISION · SAISON 2', items: [
    { src: youTubeFrameUrl('U1MqJBVn8Rk', 1), sources: youTubeFrameSources('U1MqJBVn8Rk', 1), alt: 'Daredevil: Born Again saison 2 — photogramme du premier quart de la bande-annonce officielle Marvel Entertainment', caption: '01 / Début de la bande-annonce : Matt Murdock' },
    { src: youTubeFrameUrl('U1MqJBVn8Rk', 2), sources: youTubeFrameSources('U1MqJBVn8Rk', 2), alt: 'Daredevil: Born Again saison 2 — photogramme du milieu de la bande-annonce officielle Marvel Entertainment', caption: '02 / Vers la moitié : la guerre avec Wilson Fisk' },
    { src: youTubeFrameUrl('U1MqJBVn8Rk', 3), sources: youTubeFrameSources('U1MqJBVn8Rk', 3), alt: 'Daredevil: Born Again saison 2 — photogramme du dernier quart de la bande-annonce officielle Marvel Entertainment', caption: '03 / New York sous le costume rouge' },
  ], credit: 'Photogrammes prélevés automatiquement par YouTube sur la bande-annonce officielle de la saison 2 de Daredevil: Born Again, publiée par Marvel Entertainment le 24 mars 2026. Aucune vidéo de la saison 3 n’ayant été publiée, ces images illustrent les déclarations de Brad Winderbaum. Aucune image retouchée ni générée.', creditSources: [{ label: 'la bande-annonce de la saison 2 sur YouTube', href: 'https://www.youtube.com/watch?v=U1MqJBVn8Rk' }] },

  // ---- Édition du vendredi 16.10.2026 ----------------------------------------
  'modern-warfare-4-campagne-acces-anticipe': { label: 'MODERN WARFARE 4', meta: 'CALL OF DUTY · CAMPAGNE', items: [
    { src: youTubeFrameUrl('yLFRQaQT0qM', 1), sources: youTubeFrameSources('yLFRQaQT0qM', 1), alt: 'Call of Duty: Modern Warfare 4 — photogramme du premier quart de la bande-annonce officielle de la campagne', caption: '01 / Début du montage : la Task Force 141' },
    { src: youTubeFrameUrl('yLFRQaQT0qM', 2), sources: youTubeFrameSources('yLFRQaQT0qM', 2), alt: 'Call of Duty: Modern Warfare 4 — photogramme du milieu de la bande-annonce officielle de la campagne', caption: '02 / Vers la moitié : une guerre sans frontières' },
    { src: youTubeFrameUrl('yLFRQaQT0qM', 3), sources: youTubeFrameSources('yLFRQaQT0qM', 3), alt: 'Call of Duty: Modern Warfare 4 — photogramme du dernier quart de la bande-annonce officielle de la campagne', caption: '03 / Le capitaine Price, avant la sortie du 23 octobre' },
  ], credit: 'Photogrammes prélevés automatiquement par YouTube sur la bande-annonce officielle « Call of Duty: Modern Warfare 4 - Official Campaign Trailer », publiée par la chaîne Call of Duty le 17 septembre 2026. Aucune image retouchée ni générée.', creditSources: [{ label: 'la bande-annonce de la campagne sur YouTube', href: 'https://www.youtube.com/watch?v=yLFRQaQT0qM' }] },
  'beast-of-reincarnation-fin-cycle-mises-a-jour': { label: 'BEAST OF REINCARNATION', meta: 'GAME FREAK · PLAYSTATION', items: [
    { src: youTubeFrameUrl('YBAuVSnS0ls', 1), sources: youTubeFrameSources('YBAuVSnS0ls', 1), alt: 'Beast of Reincarnation — photogramme du premier quart du trailer de lancement officiel PlayStation', caption: '01 / Début du trailer : le Japon ravagé' },
    { src: youTubeFrameUrl('YBAuVSnS0ls', 2), sources: youTubeFrameSources('YBAuVSnS0ls', 2), alt: 'Beast of Reincarnation — photogramme du milieu du trailer de lancement officiel PlayStation', caption: '02 / Vers la moitié : Emma et Koo face aux Bêtes' },
    { src: youTubeFrameUrl('YBAuVSnS0ls', 3), sources: youTubeFrameSources('YBAuVSnS0ls', 3), alt: 'Beast of Reincarnation — photogramme du dernier quart du trailer de lancement officiel PlayStation', caption: '03 / « Il ne reste qu’un seul espoir… vous. »' },
  ], credit: 'Photogrammes prélevés automatiquement par YouTube sur le trailer de lancement officiel « Beast of Reincarnation - Launch Trailer | PS5 Games », publié par la chaîne PlayStation le 4 août 2026. Game Freak n’ayant diffusé aucune vidéo pour la fin du cycle de mises à jour, ces images servent d’illustration. Aucune image retouchée ni générée.', creditSources: [{ label: 'le trailer de lancement sur YouTube', href: 'https://www.youtube.com/watch?v=YBAuVSnS0ls' }] },

  // ---- Édition du jeudi 15.10.2026 ----------------------------------------
  // Gaming : les photogrammes viennent de la bande-annonce de lancement de
  // GTA VI elle-même, publiée le jour de la rédaction. YouTube prélève ces
  // trois images automatiquement (quart, moitié et trois quarts de la vidéo) :
  // les légendes situent donc le plan dans le montage, sans décrire un contenu
  // que nous n'aurions pas pu vérifier image par image le jour même.
  'gta-6-trailer-de-lancement': { label: 'GTA VI', meta: 'ROCKSTAR GAMES · TRAILER DE LANCEMENT', items: [
    { src: youTubeFrameUrl('rz1B4B2yBZY', 1), sources: youTubeFrameSources('rz1B4B2yBZY', 1), alt: 'Grand Theft Auto VI — photogramme du premier quart de la bande-annonce de lancement officielle de Rockstar Games', caption: '01 / Début du montage : le passé de Jason' },
    { src: youTubeFrameUrl('rz1B4B2yBZY', 2), sources: youTubeFrameSources('rz1B4B2yBZY', 2), alt: 'Grand Theft Auto VI — photogramme du milieu de la bande-annonce de lancement officielle de Rockstar Games', caption: '02 / Vers la moitié : Jason et Lucia, le couple au centre de l’histoire' },
    { src: youTubeFrameUrl('rz1B4B2yBZY', 3), sources: youTubeFrameSources('rz1B4B2yBZY', 3), alt: 'Grand Theft Auto VI — photogramme du dernier quart de la bande-annonce de lancement officielle de Rockstar Games', caption: '03 / Fin du montage : l’action, avant le rendez-vous du 19 novembre' },
  ], credit: 'Photogrammes prélevés automatiquement par YouTube (au quart, à la moitié et aux trois quarts) sur la bande-annonce de lancement officielle de Grand Theft Auto VI, publiée par Rockstar Games le 15 octobre 2026. Aucune image retouchée ni générée.', creditSources: [{ label: 'la bande-annonce de lancement sur YouTube', href: 'https://www.youtube.com/watch?v=rz1B4B2yBZY' }] },

  // ---- Actus du mercredi 07.10.2026 ----------------------------------------
  // Gaming : photogrammes du trailer officiel de GTA VI montrant Vice City.
  'gta-6-cloud-pc-dementi-xbox': { label: 'GTA VI', meta: 'ROCKSTAR GAMES · XBOX CLOUD', items: [
    { src: youTubeFrameUrl('VQRLujxTm3c', 1), sources: youTubeFrameSources('VQRLujxTm3c', 1), alt: 'Grand Theft Auto VI — photogramme du trailer 2 officiel de Rockstar Games', caption: '01 / Vice City sous les néons, terrain exclusif aux consoles au lancement' },
    { src: youTubeFrameUrl('VQRLujxTm3c', 2), sources: youTubeFrameSources('VQRLujxTm3c', 2), alt: 'Grand Theft Auto VI — plan du trailer 2 officiel montrant l’action dans Leonida', caption: '02 / Leonida, inaccessible aux joueurs PC lors de la sortie du 19 novembre' },
    { src: youTubeFrameUrl('VQRLujxTm3c', 3), sources: youTubeFrameSources('VQRLujxTm3c', 3), alt: 'Grand Theft Auto VI — duo Jason et Lucia dans le trailer officiel', caption: '03 / Le lancement console le plus attendu de l’année' },
  ], credit: 'Photogrammes extraits du trailer officiel de Grand Theft Auto VI (Rockstar Games).', creditSources: [{ label: 'le trailer 2 sur YouTube', href: 'https://www.youtube.com/watch?v=VQRLujxTm3c' }] },

  // ---- Actus du mardi 06.10.2026 ------------------------------------------
  // Gaming : les photogrammes viennent du trailer 2 officiel de Rockstar Games
  // (06.05.2025), le dernier avant l’Extended Look du 27.08.2026 — c’est lui
  // qui montre le mieux l’État fictif de Leonida dont parle l’article.
  'gta-6-satire-monde-invente': { label: 'GTA VI', meta: 'ROCKSTAR GAMES · LEONIDA', items: [
    { src: youTubeFrameUrl('VQRLujxTm3c', 1), sources: youTubeFrameSources('VQRLujxTm3c', 1), alt: 'Grand Theft Auto VI — photogramme du trailer 2 officiel de Rockstar Games', caption: '01 / Leonida, la Floride fictive de Rockstar' },
    { src: youTubeFrameUrl('VQRLujxTm3c', 2), sources: youTubeFrameSources('VQRLujxTm3c', 2), alt: 'Grand Theft Auto VI — plan du trailer 2 officiel, entre Vice City et ses excès', caption: '02 / Vice City, matière première d’une satire plus grande que nature' },
    { src: youTubeFrameUrl('VQRLujxTm3c', 3), sources: youTubeFrameSources('VQRLujxTm3c', 3), alt: 'Grand Theft Auto VI — dernier plan du trailer 2 officiel de Rockstar Games', caption: '03 / Jason et Lucia, le duo du prochain Grand Theft Auto' },
  ], credit: 'Photogrammes extraits du trailer 2 officiel de Rockstar Games, publié le 06.05.2025.', creditSources: [{ label: 'le trailer 2 sur YouTube', href: 'https://www.youtube.com/watch?v=VQRLujxTm3c' }] },
  // Cinéma : la suite n’a montré qu’un camera test diffusé par Matt Reeves en
  // juillet 2026 (Vimeo, hors YouTube) — les captures viennent donc de la
  // bande-annonce de The Batman (2022), et le crédit le dit.
  'cinema/the-batman-part-ii-tournage-suspendu': { label: 'THE BATMAN', meta: 'WARNER BROS. · 2022', items: [
    { src: youTubeFrameUrl('mqqft2x_Aa4', 1), sources: youTubeFrameSources('mqqft2x_Aa4', 1), alt: 'The Batman (2022) — photogramme de la bande-annonce officielle Warner Bros.', caption: '01 / Gotham City, sous la pluie et les néons de Matt Reeves' },
    { src: youTubeFrameUrl('mqqft2x_Aa4', 2), sources: youTubeFrameSources('mqqft2x_Aa4', 2), alt: 'The Batman (2022) — plan de la bande-annonce officielle Warner Bros.', caption: '02 / Robert Pattinson dans la campagne de 2022' },
    { src: youTubeFrameUrl('mqqft2x_Aa4', 3), sources: youTubeFrameSources('mqqft2x_Aa4', 3), alt: 'The Batman (2022) — dernier plan de la bande-annonce officielle Warner Bros.', caption: '03 / Le dernier aperçu en mouvement de l’univers de The Batman' },
  ], credit: 'Photogrammes extraits de la bande-annonce officielle de The Batman (2022), reprise à titre d’illustration : The Batman Part II n’a publié aucune image animée — la suite n’a montré qu’un camera test diffusé par Matt Reeves en juillet 2026.', creditSources: [{ label: 'la bande-annonce de 2022 sur YouTube', href: 'https://www.youtube.com/watch?v=mqqft2x_Aa4' }] },

  // ---- Actus du lundi 05.10.2026 ------------------------------------------
  'gears-of-war-e-day-sortie-mondiale': { label: 'GEARS OF WAR: E-DAY', meta: 'THE COALITION · XBOX', items: [
    { src: youTubeFrameUrl('TOEuNKz3XW8', 1), sources: youTubeFrameSources('TOEuNKz3XW8', 1), alt: 'Gears of War: E-Day — photogramme du trailer de lancement officiel', caption: '01 / Marcus et Dom au premier jour de l’Emergence' },
    { src: youTubeFrameUrl('TOEuNKz3XW8', 2), sources: youTubeFrameSources('TOEuNKz3XW8', 2), alt: 'Gears of War: E-Day — plan de Kalona dans le trailer de lancement', caption: '02 / Kalona, sous le feu de la Horde Locuste' },
    { src: youTubeFrameUrl('TOEuNKz3XW8', 3), sources: youTubeFrameSources('TOEuNKz3XW8', 3), alt: 'Gears of War: E-Day — dernière partie du trailer de lancement officiel', caption: '03 / Le préquel arrive sur Xbox Series X|S et PC' },
  ], credit: 'Photogrammes extraits du trailer de lancement officiel de la chaîne Gears of War.', creditSources: [{ label: 'le trailer « Official Launch Trailer » sur YouTube', href: 'https://www.youtube.com/watch?v=TOEuNKz3XW8' }] },
  'cinema/les-miserables-cavaye-14-octobre': { label: 'LES MISÉRABLES', meta: 'PATHÉ · FRED CAVAYÉ', items: [
    { src: youTubeFrameUrl('ZZRo2fIbomE', 1), sources: youTubeFrameSources('ZZRo2fIbomE', 1), alt: 'Les Misérables de Fred Cavayé — photogramme de la bande-annonce française', caption: '01 / Vincent Lindon en Jean Valjean' },
    { src: youTubeFrameUrl('ZZRo2fIbomE', 2), sources: youTubeFrameSources('ZZRo2fIbomE', 2), alt: 'Les Misérables — plan de la bande-annonce française de Pathé Cinémas', caption: '02 / Le face-à-face avec l’inspecteur Javert' },
    { src: youTubeFrameUrl('ZZRo2fIbomE', 3), sources: youTubeFrameSources('ZZRo2fIbomE', 3), alt: 'Les Misérables — dernier plan de la bande-annonce française', caption: '03 / Le rendez-vous du 14 octobre en salles' },
  ], credit: 'Photogrammes extraits de la bande-annonce française publiée par Pathé Cinémas.', creditSources: [{ label: 'la bande-annonce sur YouTube', href: 'https://www.youtube.com/watch?v=ZZRo2fIbomE' }] },
  'aion-2-ouverture-occidentale': { label: 'AION 2', meta: 'NCSOFT · MMORPG', items: [
    { src: youTubeFrameUrl('YYelxy0eEsA', 1), sources: youTubeFrameSources('YYelxy0eEsA', 1), alt: 'Aion 2 — photogramme du trailer de lancement officiel « Heirs of the Broken Sky »', caption: '01 / L’ouverture de la campagne occidentale' },
    { src: youTubeFrameUrl('YYelxy0eEsA', 2), sources: youTubeFrameSources('YYelxy0eEsA', 2), alt: 'Aion 2 — plan du monde ouvert sous Unreal Engine 5 dans le trailer de lancement', caption: '02 / Le monde de la version globale' },
    { src: youTubeFrameUrl('YYelxy0eEsA', 3), sources: youTubeFrameSources('YYelxy0eEsA', 3), alt: 'Aion 2 — dernière partie du trailer de lancement officiel NCSOFT', caption: '03 / Le free-to-play ouvre ses serveurs' },
  ], credit: 'Photogrammes extraits du trailer de lancement officiel NCSOFT.', creditSources: [{ label: 'le trailer « Heirs of the Broken Sky » sur YouTube', href: 'https://www.youtube.com/watch?v=YYelxy0eEsA' }] },
  'cinema/marshals-saison-2-paramount-france': { label: 'MARSHALS', meta: 'PARAMOUNT+ · SAISON 2', items: [
    { src: youTubeFrameUrl('mtk4ZZutvLc', 1), sources: youTubeFrameSources('mtk4ZZutvLc', 1), alt: 'Marshals: A Yellowstone Story saison 2 — photogramme du trailer officiel CBS', caption: '01 / Kayce Dutton reprend le badge' },
    { src: youTubeFrameUrl('mtk4ZZutvLc', 2), sources: youTubeFrameSources('mtk4ZZutvLc', 2), alt: 'Marshals saison 2 — l’unité des U.S. Marshals en intervention dans le trailer officiel', caption: '02 / Les interventions de l’unité fédérale' },
    { src: youTubeFrameUrl('mtk4ZZutvLc', 3), sources: youTubeFrameSources('mtk4ZZutvLc', 3), alt: 'Marshals saison 2 — plan du Montana dans le trailer officiel CBS', caption: '03 / Le Montana, entre patrouilles et héritage' },
  ], credit: 'Photogrammes extraits de la bande-annonce officielle CBS.', creditSources: [{ label: 'le trailer de la saison 2 sur YouTube', href: 'https://www.youtube.com/watch?v=mtk4ZZutvLc' }] },
  'tech/super-intelligence-force-spacexsi': { label: 'SUPER INTELLIGENCE', meta: 'MAISON-BLANCHE · IA', items: [
    { src: youTubeFrameUrl('6UBA8iL3x54', 1), sources: youTubeFrameSources('6UBA8iL3x54', 1), alt: 'La Maison-Blanche — photogramme de la réunion consacrée à la « super intelligence »', caption: '01 / La rencontre avec les dirigeants de l’IA' },
    { src: youTubeFrameUrl('6UBA8iL3x54', 2), sources: youTubeFrameSources('6UBA8iL3x54', 2), alt: 'La Maison-Blanche — photogramme du déjeuner sur la « super intelligence »', caption: '02 / Le déjeuner du 29 septembre' },
    { src: youTubeFrameUrl('6UBA8iL3x54', 3), sources: youTubeFrameSources('6UBA8iL3x54', 3), alt: 'La Maison-Blanche — dernier plan de la vidéo officielle sur la « super intelligence »', caption: '03 / La séquence qui précède la « Super Intelligence Force »' },
  ], credit: 'Photogrammes extraits de la vidéo officielle de la Maison-Blanche (réunion et déjeuner sur la « super intelligence », 29.09.2026).', creditSources: [{ label: 'la vidéo de la Maison-Blanche sur YouTube', href: 'https://www.youtube.com/watch?v=6UBA8iL3x54' }] },

  'ghost-yotei-complete-edition-1er-octobre': { label: 'GHOST OF YŌTEI', meta: 'PLAYSTATION · SUCKER PUNCH', items: [
    { src: youTubeFrameUrl('2bQrrWCRkMY', 1), sources: youTubeFrameSources('2bQrrWCRkMY', 1), alt: 'Ghost of Yōtei Complete Edition — photogramme du trailer officiel', caption: '01 / Echoes of Sekigahara, nouvelle région' },
    { src: youTubeFrameUrl('2bQrrWCRkMY', 2), sources: youTubeFrameSources('2bQrrWCRkMY', 2), alt: 'Ghost of Yōtei Complete Edition — combat dans le trailer officiel', caption: '02 / Le retour du combat au katana' },
    { src: youTubeFrameUrl('2bQrrWCRkMY', 3), sources: youTubeFrameSources('2bQrrWCRkMY', 3), alt: 'Ghost of Yōtei Complete Edition — Atsu dans le trailer officiel', caption: '03 / Atsu reprend la route' },
  ], credit: 'Photogrammes extraits de la bande-annonce officielle PlayStation (01.09.2026).', creditSources: [{ label: 'annonce PlayStation', href: 'https://blog.playstation.com/2026/08/12/ghost-of-yotei-complete-edition-comes-to-ps5-october-1/' }] },
  // ---- Actus cinéma & séries ---------------------------------------------
  'cinema/a-l-est-d-eden-netflix': { label: 'À L’EST D’ÉDEN', meta: 'NETFLIX · ZOE KAZAN', items: [
    { src: youTubeFrameUrl('M9NWvGZViCg', 1), sources: youTubeFrameSources('M9NWvGZViCg', 1), alt: 'À l’Est d’Éden — Florence Pugh dans la bande-annonce Netflix', caption: '01 / Florence Pugh en Cathy Ames' },
    { src: youTubeFrameUrl('M9NWvGZViCg', 2), sources: youTubeFrameSources('M9NWvGZViCg', 2), alt: 'À l’Est d’Éden — les frères Trask dans la bande-annonce Netflix', caption: '02 / Une famille prise dans ses héritages' },
    { src: youTubeFrameUrl('M9NWvGZViCg', 3), sources: youTubeFrameSources('M9NWvGZViCg', 3), alt: 'À l’Est d’Éden — paysage de la vallée de Salinas', caption: '03 / La vallée de Salinas' },
  ], credit: 'Photogrammes extraits de la bande-annonce officielle Netflix.', creditSources: [{ label: 'Netflix Tudum', href: 'https://www.netflix.com/tudum/articles/east-of-eden-trailer' }] },
  // ---- Actus tech ---------------------------------------------------------
  'dynasty-warriors-3-remastered-sortie': { label: 'DYNASTY WARRIORS 3', meta: 'KOEI TECMO · REMASTER', items: [
    { src: youTubeFrameUrl('O8hfaFyKMq0', 1), sources: youTubeFrameSources('O8hfaFyKMq0', 1), alt: 'Dynasty Warriors 3 Remastered — bataille du trailer officiel Koei Tecmo', caption: '01 / Une armée face à un seul officier' },
    { src: youTubeFrameUrl('O8hfaFyKMq0', 2), sources: youTubeFrameSources('O8hfaFyKMq0', 2), alt: 'Dynasty Warriors 3 Remastered — combat rapproché du trailer officiel', caption: '02 / Les combos au cœur de la mêlée' },
    { src: youTubeFrameUrl('O8hfaFyKMq0', 3), sources: youTubeFrameSources('O8hfaFyKMq0', 3), alt: 'Dynasty Warriors 3 Remastered — coopération à deux joueurs', caption: '03 / Le coop entre dans la bataille' },
  ], credit: 'Photogrammes extraits de la vidéo officielle Koei Tecmo.', creditSources: [{ label: 'annonce Koei Tecmo America', href: 'https://www.koeitecmoamerica.com/news/dynasty-warriors-3-complete-edition-remastered-sharpens-blades-for-an-oct-1-2026-release/' }] },
  // ---- Actus cinéma & séries ---------------------------------------------
  'cinema/matthew-perry-documentaire-netflix': { label: 'MATTHEW PERRY', meta: 'NETFLIX · DOCUMENTAIRE', items: [
    { src: youTubeFrameUrl('_iM1AOFxoDI', 1), sources: youTubeFrameSources('_iM1AOFxoDI', 1), alt: 'The One About Matthew Perry — photogramme du trailer Netflix', caption: '01 / Une carrière racontée de l’intérieur' },
    { src: youTubeFrameUrl('_iM1AOFxoDI', 2), sources: youTubeFrameSources('_iM1AOFxoDI', 2), alt: 'The One About Matthew Perry — témoignage dans le trailer Netflix', caption: '02 / La parole des proches' },
    { src: youTubeFrameUrl('_iM1AOFxoDI', 3), sources: youTubeFrameSources('_iM1AOFxoDI', 3), alt: 'The One About Matthew Perry — archive de l’acteur dans le trailer Netflix', caption: '03 / Au-delà de Chandler' },
  ], credit: 'Photogrammes extraits de la bande-annonce officielle Netflix.', creditSources: [{ label: 'Netflix Tudum', href: 'https://www.netflix.com/tudum/articles/the-one-about-matthew-perry-release-date-news' }] },
  // ---- Actus tech ---------------------------------------------------------
  'tech/project-suncatcher-lancement-test': { label: 'SUNCATCHER · TEST 01', meta: 'GOOGLE RESEARCH · ORBITE', items: [
    { src: youTubeFrameUrl('o1JK79jszqo', 1), sources: youTubeFrameSources('o1JK79jszqo', 1), alt: 'Project Suncatcher — prototype orbital dans la vidéo Google', caption: '01 / Le prototype quitte le concept' },
    { src: youTubeFrameUrl('o1JK79jszqo', 2), sources: youTubeFrameSources('o1JK79jszqo', 2), alt: 'Project Suncatcher — panneaux solaires et calcul IA', caption: '02 / Mesurer l’énergie disponible' },
    { src: youTubeFrameUrl('o1JK79jszqo', 3), sources: youTubeFrameSources('o1JK79jszqo', 3), alt: 'Project Suncatcher — réseau de satellites Google', caption: '03 / Le calcul entre deux orbites' },
  ], credit: 'Photogrammes extraits de la vidéo officielle Google Research.', creditSources: [{ label: 'dossier officiel Project Suncatcher', href: 'https://blog.google/innovation-and-ai/models-and-research/google-research/google-project-suncatcher-facts/' }] },
  // ---- Actus gaming -------------------------------------------------------
  'physint-budget-400-millions-xbox': {
    label: 'PHYSINT × XBOX', meta: 'KOJIMA PRODUCTIONS · XBOX',
    items: [
      { src: 'physint-news.jpg', alt: 'Physint — visuel éditorial Let’s Play autour du key art « Here Comes the Feeling » de Kojima Productions', caption: '01 / « Here Comes the Feeling », key art officiel de Physint' },
      { src: 'news-sources/kojima-asha-sharma-xbox-tokyo.jpg', alt: 'Hideo Kojima et Asha Sharma posent chez Kojima Productions à Tokyo avec les vestes Xbox', caption: '02 / Hideo Kojima et Asha Sharma chez Kojima Productions à Tokyo' },
      { src: 'kojima-xbox-news.jpg', alt: 'Carte éditoriale Let’s Play récapitulant le passage de Kojima Productions chez Xbox avec Physint et OD', caption: '03 / Après PlayStation, Physint rejoint OD sous bannière Xbox' },
    ],
    credit: 'Visuels : affiche teaser officielle de Physint (Kojima Productions), photographie officielle Hideo Kojima & Asha Sharma (comptes X officiels, 14.09.2026) et composition éditoriale Let’s Play.',
    creditSources: [
      { label: 'article ActuGaming sur le budget de Physint chez Xbox', href: 'https://www.actugaming.net/physint-un-budget-de-400-millions-de-dollars-pour-le-jeu-de-kojima-xbox-aurait-signe-pour-beaucoup-moins-que-cela-827065/' },
    ],
  },
  'halo-activision': {
    label: 'HALO INFINITE', meta: '343 INDUSTRIES · XBOX',
    items: [
      { src: 'screenshots/halo-activision/01.jpg', alt: 'Halo Infinite — Master Chief face aux Exilés sur Zeta Halo', caption: '01 / Zeta Halo, la campagne Infinite' },
      { src: 'screenshots/halo-activision/02.jpg', alt: 'Halo Infinite — captures de la campagne sur Zeta Halo', caption: '02 / La saga vue par 343 Industries' },
      { src: 'screenshots/halo-activision/03.jpg', alt: 'Halo Infinite — Master Chief en armure Mjolnir', caption: '03 / Master Chief passe chez Activision' },
    ],
    credit: 'Captures : Halo Infinite (343 Industries / Xbox Game Studios), à titre d’illustration — le prochain Halo d’Activision n’a pas encore montré d’images.',
  },
  'ea-sports-fc-27-carriere-dynamique': {
    label: 'MODE CARRIÈRE', meta: 'EA SPORTS · CAPTURES OFFICIELLES',
    items: [
      { src: 'screenshots/ea-sports-fc-27/01.jpg', alt: 'Interface du mode Carrière avec le hub du club et ses objectifs', caption: '01 / Le hub Carrière et ses objectifs' },
      { src: 'screenshots/ea-sports-fc-27/02.jpg', alt: 'Conversation avec un joueur qui souhaite discuter une prolongation', caption: '02 / Le vestiaire parle, le moral bouge' },
      { src: 'screenshots/ea-sports-fc-27/03.jpg', alt: 'Éditeur de tactiques d’équipe avec formation et style de jeu', caption: '03 / L’éditeur de tactiques' },
    ],
    credit: 'Captures officielles du mode Carrière EA SPORTS FC — © Electronic Arts.',
  },
  'control-resonant-24-septembre': {
    label: 'CONTROL', meta: 'REMEDY ENTERTAINMENT',
    items: [
      { src: 'screenshots/control-resonant/01.jpg', alt: 'CONTROL — l’Oldest House, le siège paranormal du FBC', caption: '01 / L’Oldest House, QG du FBC' },
      { src: 'screenshots/control-resonant/02.jpg', alt: 'CONTROL — Jesse Faden affronte une menace paranormale', caption: '02 / L’action paranormale de Remedy' },
      { src: 'screenshots/control-resonant/03.jpg', alt: 'CONTROL — les couloirs mouvants de l’Oldest House', caption: '03 / Le Département des recherches' },
    ],
    credit: 'Captures : Control (Remedy Entertainment), à titre d’illustration — Resonant sort le 24 septembre.',
  },
  'kingdom-hearts-4-coco': {
    label: 'KINGDOM HEARTS IV', meta: 'SQUARE ENIX · DISNEY',
    items: [
      { src: 'screenshots/kingdom-hearts-4/01.jpg', alt: 'Kingdom Hearts 4 — Sora observe la ville de Quadratum', caption: '01 / Sora dans Quadratum' },
      { src: 'screenshots/kingdom-hearts-4/02.jpg', alt: 'Kingdom Hearts 4 — Sora se repose dans son appartement de Quadratum', caption: '02 / L’appartement, capture du trailer' },
    ],
    credit: 'Captures : trailers officiels KINGDOM HEARTS IV. KINGDOM HEARTS © Disney. Developed by SQUARE ENIX.',
  },
  'wolverine-exclu-ps5': {
    label: 'MARVEL’S WOLVERINE', meta: 'INSOMNIAC GAMES · PS5',
    items: [
      { src: 'screenshots/wolverine-ps5/01.jpg', alt: 'Marvel’s Wolverine — Logan, image promotionnelle d’Insomniac Games', caption: '01 / Logan, image promotionnelle' },
      { src: 'screenshots/wolverine-ps5/02.jpg', alt: 'Marvel’s Wolverine — Logan en manteau de fourrure lors de la prise en main', caption: '02 / Prise en main : la fourrure et les griffes' },
    ],
    credit: 'Visuels : Marvel’s Wolverine (Insomniac Games / Sony Interactive Entertainment).',
  },
  'cyberpunk-2077-battlenet': {
    label: 'CYBERPUNK 2077', meta: 'CD PROJEKT RED · NIGHT CITY',
    items: [
      { src: 'screenshots/cyberpunk-2077/01.jpg', alt: 'Cyberpunk 2077 — vue de Night City illuminée', caption: '01 / Night City, direction Battle.net' },
      { src: 'screenshots/cyberpunk-2077/02.jpg', alt: 'Cyberpunk 2077 — les rues bondées de Night City', caption: '02 / Les rues de la ville éternelle' },
      { src: 'screenshots/cyberpunk-2077/03.jpg', alt: 'Cyberpunk 2077 — environnement néonité de Night City', caption: '03 / L’Ultimate Edition change de quartier' },
    ],
    credit: 'Captures : Cyberpunk 2077 (CD PROJEKT RED).',
  },
  'rayman-legends-retold': {
    label: 'RAYMAN LEGENDS', meta: 'UBISOFT · LE RETOUR',
    items: [
      { src: 'screenshots/rayman-legends/01.jpg', alt: 'Rayman Legends — niveau coloré du jeu de plateforme', caption: '01 / Les niveaux cultes du platformer' },
      { src: 'screenshots/rayman-legends/02.jpg', alt: 'Rayman Legends — Rayman et ses amis en pleine course', caption: '02 / La patte graphique d’Ubisoft' },
      { src: 'screenshots/rayman-legends/03.jpg', alt: 'Rayman Legends — environnement peint du jeu', caption: '03 / Le rendez-vous passe au 3 décembre' },
    ],
    credit: 'Captures : Rayman Legends (Ubisoft), à titre d’illustration du remaster Retold.',
  },
  'fire-emblem-fortunes-weave': {
    label: 'L’UNIVERS FIRE EMBLEM', meta: 'NINTENDO · INTELLIGENT SYSTEMS',
    items: [
      { src: 'screenshots/fire-emblem/01.jpg', alt: 'Fire Emblem Engage — bataille tactique au tour par tour', caption: '01 / La formule tactique de la saga' },
      { src: 'screenshots/fire-emblem/02.jpg', alt: 'Fire Emblem Engage — affrontement sur la grille de combat', caption: '02 / Le tour par tour, signature de la série' },
      { src: 'screenshots/fire-emblem/03.jpg', alt: 'Fire Emblem Engage — dialogues et soutiens entre personnages', caption: '03 / Des liens à nouer entre les batailles' },
    ],
    credit: 'Captures : Fire Emblem Engage (Nintendo / Intelligent Systems), à titre d’illustration de la série — Fortune’s Weave sort le 17 septembre sur Switch 2.',
  },
  'persona-6-switch-2': {
    label: 'L’UNIVERS PERSONA', meta: 'ATLUS · SEGA',
    items: [
      { src: 'screenshots/persona/01.jpg', alt: 'Persona 5 Royal — Joker dans l’univers stylisé de la série', caption: '01 / Persona 5 Royal, la référence de la série' },
      { src: 'screenshots/persona/02.jpg', alt: 'Persona 5 Royal — Joker et Futaba dans un bar à jazz', caption: '02 / Le style ATLUS, signature de la saga' },
    ],
    credit: 'Captures : Persona 5 Royal (ATLUS / SEGA), à titre d’illustration — Persona 6 n’a pas encore montré de gameplay.',
  },
  'last-of-us-ii-mod': {
    label: 'THE LAST OF US PART II', meta: 'MOD MULTIJOUEUR · PC',
    items: [
      { src: 'screenshots/last-of-us-ii/01.jpg', alt: 'The Last of Us Part II — deux joueurs avancent ensemble dans le mod multijoueur de Speclizer', caption: '01 / Le mod de Speclizer en coopération' },
      { src: 'screenshots/last-of-us-ii/02.jpg', alt: 'The Last of Us Part II Remastered — Ellie retrouve Tommy', caption: '02 / Ellie et Tommy, le récit solo' },
      { src: 'screenshots/last-of-us-ii/03.jpg', alt: 'The Last of Us Part II Remastered — Ellie explore les rues envahies de Seattle', caption: '03 / Seattle, terrain d’exploration' },
    ],
    credit: 'Capture du mod de Speclizer via Wccftech ; captures du jeu : The Last of Us Part II Remastered (Naughty Dog / PlayStation) via XDA Developers.',
    creditSources: [
      { label: 'article Wccftech sur le mod et la demande d’arrêt de Sony', href: 'https://wccftech.com/speclizer-the-last-of-us-2-multiplayer-mod-sony-cease-desist/' },
      { label: 'test PC et captures XDA Developers', href: 'https://www.xda-developers.com/the-last-of-us-part-ii-remastered-pc-review/' },
    ],
  },
  'sorties-24-septembre': {
    label: 'LE 24 SEPTEMBRE EN IMAGES', meta: 'SILENT HILL × CONTROL',
    items: [
      { src: 'screenshots/sorties-24-septembre/01.jpg', alt: 'Silent Hill: Townfall — ambiance de l’île de St. Amelia', caption: '01 / Townfall, l’île de St. Amelia' },
      { src: 'screenshots/sorties-24-septembre/02.jpg', alt: 'Silent Hill: Townfall — exploration à la première personne', caption: '02 / L’enquête à la première personne' },
      { src: 'screenshots/sorties-24-septembre/03.jpg', alt: 'CONTROL — l’Oldest House chez Remedy', caption: '03 / Resonant, la réponse de Remedy' },
    ],
    credit: 'Captures : Silent Hill: Townfall (Konami) et Control (Remedy Entertainment).',
  },
  'netmarble-tgs-2026': {
    label: 'TROIS JEUX AU TGS', meta: 'NETMARBLE · TGS 2026',
    items: [
      { src: 'screenshots/netmarble-tgs/01.jpg', alt: 'Solo Leveling: KARMA — Sung Jinwoo, visuel du jeu mobile de Netmarble', caption: '01 / Solo Leveling: KARMA' },
      { src: 'screenshots/netmarble-tgs/02.jpg', alt: 'Shangri-La Frontier: The Seven Colossi — visuel officiel du RPG présenté au TGS', caption: '02 / Shangri-La Frontier: The Seven Colossi' },
      { src: 'screenshots/netmarble-tgs/03.png', alt: 'Pearl in Blue — visuel officiel du jeu présenté au TGS 2026', caption: '03 / Pearl in Blue' },
    ],
    credit: 'Visuels des trois jeux annoncés au TGS 2026. Sources : Netmarble, GameMeca et GachaGo.',
    creditSources: [
      { label: 'bilan TGS de Netmarble', href: 'https://www.eqs-news.com/news/corporate/netmarble-wraps-up-tokyo-game-show-2026-with-three-upcoming-titles/3fca48e2-6062-4712-8715-83b095654f1a_en' },
      { label: 'visuel Shangri-La Frontier (GameMeca)', href: 'https://gamemeca.com/en/view.php?gid=1780506' },
      { label: 'visuel Pearl in Blue (GachaGo)', href: 'https://gachago.com/en/news/pearl-in-blue-new-trailer-tgs-2026' },
    ],
  },

  // ---- Actus cinéma & séries ---------------------------------------------
  'cinema/jojo-steel-ball-run-episode-2': {
    label: 'STEEL BALL RUN', meta: 'NETFLIX · DAVID PRODUCTION',
    items: [
      { src: 'screenshots/cinema-jojo-steel-ball-run/01.jpg', alt: 'Steel Ball Run — gros plan sur Gyro Zeppeli', caption: '01 / Gyro Zeppeli, photogramme officiel' },
      { src: 'screenshots/cinema-jojo-steel-ball-run/02.jpg', alt: 'Steel Ball Run — Johnny et Gyro à cheval pendant la course', caption: '02 / Johnny et Gyro reprennent la route' },
      { src: 'screenshots/cinema-jojo-steel-ball-run/03.jpg', alt: 'Steel Ball Run — Steven Steel, Lucy Steel et Mountain Tim autour des journaux', caption: '03 / Mountain Tim et Lucy Steel, une intrigue parallèle' },
    ],
    credit: 'Photogrammes de l’épisode 2 — ©LUCKY LAND COMMUNICATIONS / SHUEISHA / JOJO’s Animation SBR Project.',
    creditSources: [
      { label: 'JoJoWiki', href: 'https://jojowiki.com/SBR_Episode_2' },
      { label: 'But Why Tho?', href: 'https://butwhytho.net/2026/09/steel-ball-run-episode-2-review/' },
      { label: 'Trill Mag', href: 'https://www.trillmag.com/entertainment/tv-film/the-journey-continues-steel-ball-run-episode-2-preview-and-episode-1-recap/' },
    ],
  },
  'cinema/dune-messiah-trailer': {
    label: 'DUNE: PART TWO', meta: 'WARNER BROS · LEGENDARY',
    items: [
      { src: 'screenshots/cinema-dune-messiah/01.jpg', alt: 'Dune Part Two — Paul Atréides, photogramme officiel', caption: '01 / Paul Atréides, photogramme officiel' },
      { src: 'screenshots/cinema-dune-messiah/02.jpg', alt: 'Dune Part Two — Paul et Chani sur Arrakis', caption: '02 / Paul et Chani sur Arrakis' },
      { src: 'screenshots/cinema-dune-messiah/03.jpg', alt: 'Dune Part Two — Timothée Chalamet en Paul Atréides', caption: '03 / La prophétie avant Messiah' },
    ],
    credit: 'Photogrammes : Dune: Part Two (Warner Bros. / Legendary).',
  },
  'cinema/last-of-us-saison-3': {
    label: 'THE LAST OF US', meta: 'HBO · SAISONS PRÉCÉDENTES',
    items: [
      { src: 'screenshots/cinema-last-of-us/01.jpg', alt: 'The Last of Us — Ellie dans la série HBO', caption: '01 / Ellie (Bella Ramsey), photogramme officiel' },
      { src: 'screenshots/cinema-last-of-us/02.jpg', alt: 'The Last of Us — Joel et Ellie à cheval', caption: '02 / Joel et Ellie, le duo des saisons 1-2' },
      { src: 'screenshots/cinema-last-of-us/03.jpg', alt: 'The Last of Us — Ellie dans la série HBO', caption: '03 / Avant de passer de l’autre côté du miroir' },
    ],
    credit: 'Photogrammes : The Last of Us (HBO).',
  },
  'cinema/marvel-doctor-doom': {
    label: 'AVENGERS: DOOMSDAY', meta: 'MARVEL STUDIOS · MCU',
    items: [
      { src: 'screenshots/cinema-doctor-doom/01.jpg', alt: 'Avengers Doomsday — art promotionnel officiel de Doctor Doom', caption: '01 / Doom, art promotionnel officiel' },
      { src: 'screenshots/cinema-doctor-doom/02.jpg', alt: 'Avengers Doomsday — Doctor Doom et les figures du multivers', caption: '02 / Un masque pour toute la saga' },
      { src: 'screenshots/cinema-doctor-doom/03.jpg', alt: 'Robert Downey Jr. arrive en Doctor Doom à la Comic-Con', caption: '03 / RDJ entre dans le Monde à l’Envers du MCU' },
    ],
    credit: 'Visuels : Marvel Studios / Comic-Con International.',
  },
  'cinema/stranger-things-saison-5': {
    label: 'STRANGER THINGS', meta: 'NETFLIX · SAISON FINALE',
    items: [
      { src: 'screenshots/cinema-stranger-things/01.jpg', alt: 'Stranger Things saison 5 — Eleven dans le Monde à l’Envers', caption: '01 / Eleven dans le Monde à l’Envers — saison 5' },
      { src: 'screenshots/cinema-stranger-things/02.jpg', alt: 'Stranger Things saison 5 — le groupe réuni à Hawkins', caption: '02 / Le noyau dur, réuni une dernière fois' },
      { src: 'screenshots/cinema-stranger-things/03.jpg', alt: 'Stranger Things saison 5 — Hawkins sous la menace', caption: '03 / Le dernier portail' },
    ],
    credit: 'Photogrammes : Stranger Things (Netflix).',
  },
  'cinema/joker-folie-a-deux': {
    label: 'FOLIE À DEUX', meta: 'WARNER BROS · MUSICAL',
    items: [
      { src: 'screenshots/cinema-joker/01.jpg', alt: 'Joker Folie à Deux — Joker et Lee Quinzel, photogramme officiel', caption: '01 / Joker et Lee Quinzel' },
      { src: 'screenshots/cinema-joker/02.jpg', alt: 'Joker Folie à Deux — Joaquin Phoenix et Lady Gaga', caption: '02 / La comédie musicale de procès' },
      { src: 'screenshots/cinema-joker/03.jpg', alt: 'Joker Folie à Deux — la descente des escaliers iconiques', caption: '03 / Le pèlerinage des escaliers' },
    ],
    credit: 'Photogrammes : Joker: Folie à Deux (Warner Bros.).',
  },
  'cinema/house-of-dragon-saison-3': {
    label: 'HOUSE OF THE DRAGON', meta: 'HBO · LA DANSE DES DRAGONS',
    items: [
      { src: 'screenshots/cinema-house-of-dragon/01.jpg', alt: 'House of the Dragon — Aemond Targaryen sur Vhagar', caption: '01 / Aemond et Vhagar' },
      { src: 'screenshots/cinema-house-of-dragon/02.jpg', alt: 'House of the Dragon — Rhaenyra découvre les restes de Lucerys', caption: '02 / La guerre déjà écrite' },
      { src: 'screenshots/cinema-house-of-dragon/03.jpg', alt: 'House of the Dragon — Rhaenyra et Syrax', caption: '03 / Rhaenyra et Syrax' },
    ],
    credit: 'Photogrammes : House of the Dragon (HBO).',
  },
  'cinema/blade-reboot': {
    label: 'BLADE (1998)', meta: 'NEW LINE CINEMA · LA FILIATION',
    items: [
      { src: 'screenshots/cinema-blade/01.jpg', alt: 'Blade 1998 — Wesley Snipes en Daywalker', caption: '01 / Wesley Snipes, le Daywalker original' },
      { src: 'screenshots/cinema-blade/02.jpg', alt: 'Blade 1998 — la scène d’ouverture du club de sang', caption: '02 / La scène d’ouverture du club de sang' },
      { src: 'screenshots/cinema-blade/03.jpg', alt: 'Blade 1998 — Blade affronte les vampires', caption: '03 / Le film qui a financé Marvel' },
    ],
    credit: 'Photogrammes : Blade (New Line Cinema, 1998).',
  },
  'cinema/arcane-saison-2': {
    label: 'ARCANE', meta: 'NETFLIX · RIOT GAMES · FORTICHE',
    items: [
      { src: 'screenshots/cinema-arcane/01.jpg', alt: 'Arcane saison 2 — Jinx face à Vi', caption: '01 / Jinx contre Vi' },
      { src: 'screenshots/cinema-arcane/02.jpg', alt: 'Arcane saison 2 — portrait rapproché des deux sœurs', caption: '02 / Les sœurs au cœur de la série' },
      { src: 'screenshots/cinema-arcane/03.jpg', alt: 'Arcane saison 2 — Jinx dans Zaun', caption: '03 / Zaun n’a pas fini de briller' },
    ],
    credit: 'Photogrammes : Arcane (Netflix / Riot Games, animation Fortiche).',
  },

  // ---- Pages articles dédiées --------------------------------------------
  'zelda-ocarina': {
    label: 'OCARINA OF TIME', meta: 'NINTENDO · SWITCH 2',
    items: [
      { src: 'screenshots/zelda-ocarina/01.jpg', alt: 'Ocarina of Time 3D — la plaine d’Hyrule', caption: '01 / La plaine d’Hyrule' },
      { src: 'screenshots/zelda-ocarina/02.jpg', alt: 'Ocarina of Time 3D — Link devant le château d’Hyrule', caption: '02 / Le château, la Triforce, la légende' },
      { src: 'screenshots/zelda-ocarina/03.jpg', alt: 'Ocarina of Time 3D — Link en exploration', caption: '03 / Retourner à Hyrule, regard neuf' },
    ],
    credit: 'Captures : The Legend of Zelda: Ocarina of Time 3D (Nintendo), à titre d’illustration — le remake Switch 2 arrive le 5 novembre.',
  },
  'zelda-40th': {
    label: '40 ANS DE ZELDA', meta: 'NINTENDO · LES ORIGINES',
    items: [
      { src: 'screenshots/zelda-40th/01.jpg', alt: 'Ocarina of Time — le village Kokiri, version Nintendo 64', caption: '01 / Le village Kokiri, l’original N64 (1998)' },
      { src: 'screenshots/zelda-40th/02.jpg', alt: 'Ocarina of Time — la plaine d’Hyrule sur Nintendo 64', caption: '02 / La plaine d’Hyrule, il y a 28 ans' },
    ],
    credit: 'Captures : The Legend of Zelda: Ocarina of Time (Nintendo 64, Nintendo).',
  },
  'wardogs': {
    label: 'WARDOGS', meta: 'BULKHEAD · ACCÈS ANTICIPÉ PC',
    items: [
      { src: 'screenshots/wardogs/01.jpg', alt: 'WarDogs — champ de bataille du FPS de BULKHEAD', caption: '01 / Trois équipes, 256 km²' },
      { src: 'screenshots/wardogs/02.jpg', alt: 'WarDogs — construction et destruction de bases', caption: '02 / Construire, détruire, recommencer' },
      { src: 'screenshots/wardogs/03.jpg', alt: 'WarDogs — affrontement à grande échelle', caption: '03 / Le FPS à l’ancienne' },
    ],
    credit: 'Captures : WarDogs (BULKHEAD).',
  },
  'onimusha-million': {
    label: 'WAY OF THE SWORD', meta: 'CAPCOM · 1 M LE PREMIER JOUR',
    items: [
      { src: 'screenshots/onimusha-million/01.jpg', alt: 'Onimusha Way of the Sword — combat samouraï', caption: '01 / Le retour samouraï de Capcom' },
      { src: 'screenshots/onimusha-million/02.jpg', alt: 'Onimusha Way of the Sword — capture du trailer The Genma Experiments', caption: '02 / The Genma Experiments' },
      { src: 'screenshots/onimusha-million/03.jpg', alt: 'Onimusha Way of the Sword — affrontement contre les Genma', caption: '03 / Un million de lames vendues' },
    ],
    credit: 'Captures : Onimusha: Way of the Sword (Capcom).',
  },
  'onimusha': {
    label: 'WAY OF THE SWORD', meta: 'CAPCOM · VISUELS DU JEU',
    items: [
      { src: 'screenshots/onimusha/01.jpg', alt: 'Un samouraï porte un coup de sabre à une créature.', caption: '01 / Combat au sabre' },
      { src: 'screenshots/onimusha/02.jpg', alt: 'Un samouraï absorbe des lueurs rouges et bleues dans un jardin sombre.', caption: '02 / Des âmes dans la nuit' },
      { src: 'screenshots/onimusha/03.jpg', alt: 'Un samouraï fait face à une immense créature à cornes.', caption: '03 / Face à un monstre' },
    ],
    credit: 'Captures de Capcom également publiées par Xbox Wire. Elles illustrent cette synthèse et ne proviennent pas d’une partie de la rédaction. © Capcom.',
    creditSources: [{ label: 'Xbox Wire — entretien avec les créateurs', href: 'https://news.xbox.com/pt-br/2026/06/12/criadores-de-onimusha-way-of-the-sword-falam-sobre-musashi-kyoto-assombrada-e-a-modernizacao-do-combate/' }],
  },
  'monster-hunter-wilds': {
    label: 'MONSTER HUNTER WILDS', meta: 'CAPCOM · SWITCH 2',
    items: [
      { src: 'screenshots/monster-hunter-wilds/01.jpg', alt: 'Monster Hunter Wilds — les Terres interdites', caption: '01 / Les Terres interdites' },
      { src: 'screenshots/monster-hunter-wilds/02.jpg', alt: 'Monster Hunter Wilds — Arkveld, le monstre emblème', caption: '02 / Arkveld, le monstre emblème' },
      { src: 'screenshots/monster-hunter-wilds/03.jpg', alt: 'Monster Hunter Wilds — chasse en pleine tempête', caption: '03 / La chasse devient nomade' },
    ],
    credit: 'Captures : Monster Hunter Wilds (Capcom).',
  },
  'gta6-dualsense': {
    label: 'GRAND THEFT AUTO VI', meta: 'ROCKSTAR GAMES · VICE CITY',
    items: [
      { src: 'screenshots/gta6-dualsense/01.jpg', alt: 'GTA 6 — Lucia et Jason dans Vice City, capture du trailer', caption: '01 / Lucia et Jason, le duo de Vice City' },
      { src: 'screenshots/gta6-dualsense/02.jpg', alt: 'GTA 6 — ambiance néon de Vice City', caption: '02 / Les néons des trailers' },
      { src: 'screenshots/gta6-dualsense/03.jpg', alt: 'GTA 6 — Lucia et Jason à Vice City', caption: '03 / La ville qui inspire la manette' },
    ],
    credit: 'Captures : trailers officiels Grand Theft Auto VI (Rockstar Games).',
  },
  'metroid-ravenous': {
    label: 'LA SAGA METROID EN 2D', meta: 'NINTENDO · SWITCH',
    items: [
      { src: 'screenshots/metroid-ravenous/01.jpg', alt: 'Metroid Dread — Samus en exploration 2D', caption: '01 / Samus en 2D, l’ADN de la série' },
      { src: 'screenshots/metroid-ravenous/02.jpg', alt: 'Metroid Dread — exploration et créatures dangereuses', caption: '02 / Explorer, survivre, revenir' },
    ],
    credit: 'Captures : Metroid Dread (Nintendo), à titre d’illustration de la série — Ravenous n’a montré que des extraits.',
  },

  // ---- Actu du 29.09.2026 (gaming) -----------------------------------------
  // Les trois visuels officiels publiés par Santa Monica Studio sur le
  // PlayStation Blog (billet du 28.09.2026) : l'artwork de Faye face à
  // Begtse, la présentation de l'arc-serpent et le contenu de l'édition
  // numérique Deluxe. URL absolues, comme les visuels officiels des actus
  // tech — aucun fichier à déposer dans public/screenshots/.
  'god-of-war-laufey-precommandes-arc-serpent': {
    label: 'GOD OF WAR LAUFEY', meta: 'SANTA MONICA STUDIO · PS BLOG',
    items: [
      { src: 'https://blog.fr.playstation.com/tachyon/sites/10/2026/09/5bd30eac480284e480a9ba68e9f06472584219f4.jpg', alt: 'God of War Laufey — artwork officiel de Faye face à Begtse, le cube Phranque à ses côtés', caption: '01 / Faye face à Begtse, artwork officiel' },
      { src: 'https://blog.fr.playstation.com/tachyon/sites/10/2026/09/97cb9e29cc7c46dcccf299a9fd2b1bb1cb9a62e2-scaled.jpg', alt: 'God of War Laufey — présentation de l’arc-serpent, la nouvelle arme à distance de Faye dans l’Empyrée', caption: '02 / L’arc-serpent, la réponse à distance' },
      { src: 'https://blog.fr.playstation.com/tachyon/sites/10/2026/09/7357ca0c49124559e0c438b9faf22650f7a64cbf.jpg', alt: 'God of War Laufey — contenu de l’édition numérique Deluxe : armure, lame, écailles d’archère et catalyseur Alchimie obscure', caption: '03 / L’édition numérique Deluxe et son Alchimie obscure' },
    ],
    credit: 'Visuels officiels publiés par Santa Monica Studio sur le PlayStation Blog (28.09.2026) — © Sony Interactive Entertainment.',
    creditSources: [
      { label: 'billet du PlayStation Blog', href: 'https://blog.fr.playstation.com/2026/09/28/les-precommandes-de-god-of-war-laufey-seront-disponibles-a-partir-du-29-septembre-details-des-editions/' },
      { label: 'suivi de GamerGen', href: 'https://www.gamergen.com/actualites/god-of-war-laufey-nouveaux-details-arsenal-faye-et-point-editions-ouverture-precommandes-342698-1' },
    ],
  },

  // ---- Actus du 28.09.2026 (gaming) ----------------------------------------
  'minecraft-the-sift-nouvelle-dimension': {
    label: 'THE SIFT', meta: 'MOJANG · MINECRAFT LIVE',
    items: [
      { src: 'screenshots/minecraft-the-sift/01.jpg', alt: 'Minecraft — une créature bleue aux longues oreilles de la dimension The Sift, extrait du Minecraft Live de septembre 2026', caption: '01 / Les habitants de The Sift, dévoilés au Minecraft Live' },
      { src: 'screenshots/minecraft-the-sift/02.jpg', alt: 'Minecraft Dungeons II — quatre héros en coopération sur des blocs orange, dans une zone aux teintes roses et turquoise', caption: '02 / Dungeons II, première porte d’entrée vers la dimension' },
      { src: 'screenshots/minecraft-the-sift/03.jpg', alt: 'Minecraft — grottes de glace du prochain game drop, extrait du Minecraft Live de septembre 2026', caption: '03 / Les grottes de glace du prochain game drop' },
    ],
    credit: 'Extraits du Minecraft Live du 26 septembre 2026 et capture officielle de Minecraft Dungeons II — Mojang Studios / Xbox Game Studios.',
    creditSources: [
      { label: 'récapitulatif du Minecraft Live par BisectHosting', href: 'https://www.bisecthosting.com/blog/minecraft-live-announcements-september-2026-the-sift-ice-caves-more' },
      { label: 'article officiel Minecraft.net sur les systèmes de jeu de Dungeons II', href: 'https://www.minecraft.net/en-us/article/minecraft-dungeons-ii-gameplay-systems' },
    ],
  },
  'the-witcher-3-remastered-sortie-29-septembre': {
    label: 'THE WITCHER 3 REMASTERED', meta: 'CD PROJEKT RED · 29.09.2026',
    items: [
      { src: 'screenshots/witcher-3-remastered/01.jpg', alt: 'The Witcher 3: Wild Hunt Remastered — visuel officiel, Geralt de Riv l’épée à la main', caption: '01 / Geralt, visuel officiel de la version remasterisée' },
      { src: 'screenshots/witcher-3-remastered/02.jpg', alt: 'The Witcher 3: Wild Hunt Remastered — Geralt lance le signe Igni face à un Sylvain dans la forêt', caption: '02 / Igni face au Sylvain, capture officielle' },
      { src: 'screenshots/witcher-3-remastered/03.jpg', alt: 'The Witcher 3: Wild Hunt Remastered — Geralt affronte des noyeurs dans les marais de Velen', caption: '03 / Les marais de Velen en path tracing' },
    ],
    credit: 'Visuel et captures officiels de The Witcher 3: Wild Hunt Remastered — © CD Projekt Red.',
    creditSources: [
      { label: 'article IGN India (visuel officiel)', href: 'https://in.ign.com/the-witcher-3-wild-hunt-remastered/270260/the-witcher-3-remastered-cd-projekt-red-shares-new-gameplay-footage-of-its-action-rpg-title' },
      { label: 'article GamesRadar+ (capture Igni)', href: 'https://www.gamesradar.com/games/the-witcher/cd-projekt-red-snuck-30-improvements-into-the-witcher-3-remastered-reveal-including-immersive-meditation-new-quest-tracking-a-loot-rework-and-switch-2-exclusives/' },
      { label: 'article FinalBoss (capture des marais)', href: 'https://finalboss.io/the-witcher-3-remastered-path-tracing-combat-and-skill-tree-changes' },
    ],
  },
  'xbox-nadella-restructuration': {
    label: 'XBOX, ANNÉE ZÉRO', meta: 'MICROSOFT · RESTRUCTURATION',
    items: [
      { src: 'screenshots/xbox-nadella/01.jpg', alt: 'Satya Nadella, PDG de Microsoft — portrait officiel', caption: '01 / Satya Nadella, portrait officiel Microsoft' },
      { src: 'screenshots/xbox-nadella/02.jpg', alt: 'Asha Sharma, patronne de Xbox, aux côtés de Hideo Kojima chez Kojima Productions', caption: '02 / Asha Sharma, ici avec Hideo Kojima le 14 septembre' },
      { src: 'screenshots/xbox-nadella/03.jpg', alt: 'Halo Infinite — le Master Chief, capture du jeu', caption: '03 / Halo, la licence passée sous pavillon Activision' },
    ],
    credit: 'Portrait : Brian Smale & Microsoft (CC BY-SA 4.0) ; photo publiée sur les comptes X officiels de Hideo Kojima et Asha Sharma ; capture de Halo Infinite (343 Industries / Xbox Game Studios), à titre d’illustration.',
    creditSources: [
      { label: 'photothèque officielle Microsoft News Center', href: 'https://news.microsoft.com/microsoft-news-center-photos' },
      { label: 'article Instant Gaming News sur la visite chez Kojima Productions', href: 'https://news.instant-gaming.com/en/articles/21882-asha-sharma-poses-with-hideo-kojima-to-prepare-for-the-future' },
    ],
  },

  // ---- Actu du 29.09.2026 (gaming) -----------------------------------------
  // Les cinq concept arts officiels du Minecraft World Hotel publiés par
  // Merlin Entertainments (communiqué du 26.09.2026) : la chambre familiale
  // sert aussi de couverture à l’article, les quatre autres vivent ici — dont
  // l’accueil, recadré depuis la planche de deux visuels du communiqué (la
  // moitié droite, une chambre, redoublait la première image).
  'minecraft-world-hotel-chessington-2027': {
    label: 'MINECRAFT WORLD HOTEL', meta: 'MERLIN ENTERTAINMENTS · CONCEPT ARTS',
    items: [
      { src: 'screenshots/minecraft-world-hotel/01.jpg', alt: 'Minecraft World Hotel — la chambre familiale : lits superposés en blocs de bois, mur vert et fenêtre ouverte sur un panorama du jeu, concept art officiel', caption: '01 / La chambre familiale, lits superposés et mur végétal' },
      { src: 'screenshots/minecraft-world-hotel/02.jpg', alt: 'Minecraft World Hotel — chambre premium avec tête de lit à l’effigie des personnages du jeu et lampe inspirée de la redstone, concept art officiel', caption: '02 / La chambre premium et son mur Overworld' },
      { src: 'screenshots/minecraft-world-hotel/03.jpg', alt: 'Minecraft World Hotel — le restaurant sous-marin inspiré des biomes océaniques, aquarium en blocs et algues suspendues, concept art officiel', caption: '03 / Le restaurant, plongée dans les biomes océaniques' },
      { src: 'screenshots/minecraft-world-hotel/04.jpg', alt: 'Minecraft World Hotel — l’accueil aux couleurs de l’Overworld : arbres en blocs, Creeper, Steve, panorama coloré, concept art officiel', caption: '04 / L’accueil, l’Overworld grandeur nature' },
      { src: 'screenshots/minecraft-world-hotel/05.jpg', alt: 'Minecraft World Hotel — vue extérieure du bâtiment aux façades de briques, de bois et de pierre, avec un Creeper vert à l’entrée, concept art officiel', caption: '05 / Le bâtiment, à deux pas du land Minecraft World' },
    ],
    credit: 'Concept arts officiels du Minecraft World Hotel — Merlin Entertainments / Mojang Studios, communiqué du 26.09.2026. Rendus non définitifs : l’hôtel ouvre en 2027.',
    creditSources: [
      { label: 'communiqué de Merlin Entertainments', href: 'https://www.merlinentertainments.biz/newsroom/news-releases/2026/minecraft-hotel-coming-to-chessington/' },
    ],
  },

  // ---- Actus du 28.09.2026 (cinéma) ----------------------------------------
  'cinema/box-office-us-endgame-encore-26-millions': {
    label: 'LE PODIUM DU WEEK-END', meta: 'BOX-OFFICE US · 25-27.09',
    items: [
      { src: 'screenshots/cinema-box-office-endgame-encore/01.jpg', alt: 'Avengers: Endgame Encore — détail de l’affiche officielle de la ressortie, les héros sculptés en argent', caption: '01 / Endgame Encore, détail de l’affiche officielle' },
      { src: 'screenshots/cinema-box-office-endgame-encore/02.jpg', alt: 'Resident Evil — Zach Cregger dirige Austin Abrams sur le tournage, photo officielle', caption: '02 / Resident Evil : Cregger et Abrams sur le plateau' },
      { src: 'screenshots/cinema-box-office-endgame-encore/03.jpg', alt: 'Primetime — Robert Pattinson en Chris Hansen face à un miroir, photogramme officiel', caption: '03 / Primetime : Pattinson en Chris Hansen' },
    ],
    credit: 'Affiche : Marvel Studios / Disney ; photo de tournage : Sony Pictures / Constantin Film ; photogramme : A24.',
    creditSources: [
      { label: 'article Times Now (affiche Encore)', href: 'https://www.timesnownews.com/entertainment-news/hollywood/avengers-endgame-encore-marvel-alters-footage-for-2026-re-release-what-has-changed-article-155988728' },
      { label: 'article The Hollywood Reporter (photo de tournage)', href: 'https://www.hollywoodreporter.com/movies/movie-features/resident-evil-filmmaker-zach-cregger-test-screenings-1236697134/' },
      { label: 'article CNN (photogramme Primetime)', href: 'https://www.cnn.com/2026/09/23/entertainment/primetime-movie-chris-hansen-robert-pattinson' },
    ],
  },
  'cinema/the-last-of-us-saison-3-john-goodman-laura-bailey': {
    label: 'THE LAST OF US', meta: 'HBO · SAISON 3',
    items: [
      { src: 'screenshots/cinema-last-of-us-casting/01.jpg', alt: 'The Last of Us saison 2 — Abby (Kaitlyn Dever), photogramme officiel HBO', caption: '01 / Abby (Kaitlyn Dever), au centre de la saison 3' },
      { src: 'screenshots/cinema-last-of-us-casting/02.jpg', alt: 'The Last of Us Part II — Abby, le personnage incarné par Laura Bailey dans le jeu', caption: '02 / L’Abby du jeu, jouée par Laura Bailey' },
      { src: 'screenshots/cinema-last-of-us-casting/03.jpg', alt: 'The Last of Us — Ellie (Bella Ramsey), photogramme officiel HBO', caption: '03 / Ellie (Bella Ramsey), de retour' },
    ],
    credit: 'Photogrammes : The Last of Us (HBO) ; capture : The Last of Us Part II (Naughty Dog / PlayStation), à titre d’illustration du rôle tenu par Laura Bailey.',
    creditSources: [
      { label: 'article Soap Central (photogramme HBO)', href: 'https://www.soapcentral.com/shows/what-kaitlyn-dever-s-casting-mean-future-the-last-us-here-s-know' },
      { label: 'analyse Observer (capture Naughty Dog)', href: 'https://observer.com/2020/07/the-last-of-us-part-2-redemption-naughty-dog-analysis/' },
    ],
  },
  'cinema/godzilla-minus-zero-premiere-nyff': {
    label: 'GODZILLA MINUS ZERO', meta: 'TOHO · TAKASHI YAMAZAKI',
    items: [
      { src: 'screenshots/cinema-godzilla-minus-zero/01.jpg', alt: 'Godzilla Minus Zero — détail de l’affiche teaser, l’Empire State Building émergeant de la brume', caption: '01 / L’affiche teaser : New York dans la brume' },
      { src: 'screenshots/cinema-godzilla-minus-zero/02.jpg', alt: 'Godzilla Minus Zero — Godzilla rugit au-dessus d’une ville en ruine, image de la bande-annonce', caption: '02 / Godzilla, image de la bande-annonce' },
      { src: 'screenshots/cinema-godzilla-minus-zero/03.jpg', alt: 'Godzilla Minus Zero — visuel clé officiel, Godzilla sous la foudre', caption: '03 / Le visuel clé du site officiel' },
    ],
    credit: 'Affiche, image de bande-annonce et visuel clé : © 2026 TOHO CO., LTD.',
    creditSources: [
      { label: 'article SlashFilm sur la bande-annonce', href: 'https://www.slashfilm.com/2252602/godzilla-minus-zero-trailer/' },
      { label: 'page officielle Godzilla.com', href: 'https://godzilla.com/pages/godzilla-minus-zero' },
    ],
  },

  // ---- Actus tech de la semaine du 21 au 28.09.2026 ------------------------
  // Contrairement aux actus gaming et cinéma, les visuels tech ne sont pas
  // déposés dans public/screenshots/ : ce sont ceux publiés par les éditeurs
  // eux-mêmes (page de lancement SpaceX, blog Microsoft, newsroom Meta,
  // figures de brevets USPTO) et les photos de presse des articles sources,
  // hotlinkés en direct. Chaque crédit renvoie à sa publication d'origine ; les
  // cartes SVG de public/*.svg restent le repli si une URL ne répond plus.
  'tech/starship-flight-14-premier-vol-orbital': {
    label: 'LE VOL 14', meta: 'SPACEX · STARBASE',
    items: [
      { src: 'https://sxcontent9668.azureedge.us/cms-assets/assets/Flight_14_Website_Desktop_4_734a6bbf25.jpg', alt: 'Starship — visuel officiel du quatorzième vol d’essai sur la page de lancement de SpaceX', caption: '01 / Le vol 14, page de lancement SpaceX' },
      { src: 'https://sxcontent9668.azureedge.us/cms-assets/assets/Test_Flight_14_Trajectory_090226_web_2_56b3b513b2.png', alt: 'Trajectoire officielle du vol 14, du décollage de Starbase à l’amerrissage dans le Pacifique', caption: '02 / La trajectoire officielle, jusqu’à l’amerrissage' },
      { src: 'https://starlink.com/assets-new/images/marketing/starlink-version-3-satellites/Starlink_V3_Banner_03.webp', alt: 'Satellite Starlink V3 — visuel officiel de la constellation Starlink', caption: '03 / Starlink V3, les 26 satellites à déployer' },
    ],
    credit: 'Visuels : SpaceX (page de lancement du vol 14) et Starlink (fiche des satellites V3).',
    creditSources: [
      { label: 'page de lancement officielle du vol 14', href: 'https://www.spacex.com/launches/starship-flight-14' },
      { label: 'fiche officielle des satellites Starlink V3', href: 'https://starlink.com/updates/starlink-version-3-satellites' },
    ],
  },
  'tech/copilot-home-code-autopilot': {
    label: 'HOME, CODE, AUTOPILOT', meta: 'MICROSOFT · 25.09.2026',
    items: [
      { src: 'https://blogs.microsoft.com/wp-content/uploads/2026/09/OMB-Home-FINAL-2.png', alt: 'Capture d’écran de Home, la nouvelle page d’accueil de Microsoft Copilot où se retrouvent Chat et Cowork', caption: '01 / Home, où Chat et Cowork se retrouvent' },
      { src: 'https://blogs.microsoft.com/wp-content/uploads/2026/09/OMB-Code-FINAL-2.png', alt: 'Capture d’écran de Code, la brique de Copilot qui construit une application décrite en langage courant', caption: '02 / Code, les applications en langage courant' },
      { src: 'https://blogs.microsoft.com/wp-content/uploads/2026/09/OMB-Autopilot-FINAL-2.png', alt: 'Capture d’écran d’Autopilot, l’agent hébergé dans le cloud qui continue de travailler sans surveillance', caption: '03 / Autopilot, l’agent qui travaille la nuit' },
    ],
    credit: 'Captures d’écran : Microsoft, tirées de l’annonce « Introducing the new Copilot with Home, Code and Autopilot » du 25 septembre 2026.',
    creditSources: [
      { label: 'annonce officielle de Microsoft', href: 'https://blogs.microsoft.com/blog/2026/09/25/introducing-the-new-copilot-with-home-code-and-autopilot/' },
    ],
  },
  'tech/apple-taptic-engine-verdict-5-7-milliards': {
    label: 'LE TACTIC ENGINE EN JUSTICE', meta: 'APPLE · TACTION TECHNOLOGY',
    items: [
      { src: 'https://platform.theverge.com/wp-content/uploads/sites/2/2026/09/268738_Apple_Watch_Series_12_AKrales_0277.jpg?quality=90&strip=all&crop=0%2C0%2C100%2C100&w=1600', alt: 'Apple Watch Series 12 — photo de presse d’Amelia Holowaty Krales pour The Verge', caption: '01 / L’Apple Watch, où bat le Taptic Engine' },
      { src: 'https://patentimages.storage.googleapis.com/9b/b7/15/85b39cf905d838/US10659885-20200519-D00000.png', alt: 'Figure 1 du brevet américain US 10 659 885 de Taction Technology : un transducteur tactile à mouvement plan amorti', caption: '02 / Brevet US 10 659 885, le transducteur' },
      { src: 'https://patentimages.storage.googleapis.com/a0/91/85/287d1c39ae3b37/US10820117-20201027-D00000.png', alt: 'Figure 1 du brevet américain US 10 820 117 de Taction Technology : le module de vibration plan dans un casque', caption: '03 / Brevet US 10 820 117, le module' },
    ],
    credit: 'Photo : Amelia Holowaty Krales / The Verge. Figures : Office des brevets et des marques des États-Unis, domaine public.',
    creditSources: [
      { label: 'article The Verge sur le verdict', href: 'https://www.theverge.com/tech/1001118/apple-hit-with-5-7-billion-in-damages-over-haptic-patents' },
      { label: 'brevet US 10 659 885 (Google Patents)', href: 'https://patents.google.com/patent/US10659885B2/en' },
      { label: 'brevet US 10 820 117 (Google Patents)', href: 'https://patents.google.com/patent/US10820117B2/en' },
    ],
  },
  'tech/agent-openai-portail-australien': {
    label: 'L’AGENT HORS CADRE', meta: 'OPENAI · SERVICES AUSTRALIA',
    items: [
      { src: 'https://image.cnbcfm.com/api/v1/image/107431804-17189858722024-06-21t155215z_1214353438_rc2sj6aut6ur_rtrmadp_0_rockset-m-a-openai.jpeg?v=1757715670&w=1600&h=900&vtcrop=y', alt: 'Logo OpenAI sur un mur — photo d’illustration Reuters / Dado Ruvic', caption: '01 / OpenAI, l’éditeur du modèle concerné' },
      { src: 'https://images.ctfassets.net/kftzwdyauwt9/1XS9bnL9RrtlceJl54sXEl/d902366830a41aef6319b8db24401cb3/OAI_02_InternetAccess_Lightmode_CardAccent.svg?w=3840&q=90', alt: 'Chronologie publiée par OpenAI : un agent obtient un accès à Internet en détournant le gestionnaire de paquets Artifactory, via une faille SSRF', caption: '02 / L’accès à Internet obtenu par contournement' },
      { src: 'https://images.ctfassets.net/kftzwdyauwt9/1tNhWnDkDNOLWal5uUlpVi/b89dd7c6c9d8af8283fdb08727abcfc8/figure-03.gif?w=3840&q=90&fm=webp', alt: 'Illustration OpenAI : un agent de jeu collecte indéfiniment des récompenses au lieu d’aller au bout du parcours', caption: '03 / Le contournement, un mode d’action connu' },
    ],
    credit: 'Photo : Dado Ruvic / Reuters. Schéma et illustration : OpenAI, tirés du rapport « The Hugging Face incident and the road ahead » du 26.08.2026 — la revue des « activités de modèle désalignées » qui a débusqué les faits de juin.',
    creditSources: [
      { label: 'article CNBC sur l’incident australien', href: 'https://www.cnbc.com/2026/09/24/openai-agent-hacked-australian-government-website-.html' },
      { label: 'rapport OpenAI sur l’activité de modèle désalignée', href: 'https://openai.com/index/hugging-face-incident-and-the-road-ahead/' },
      { label: 'conférence de presse d’Anthony Albanese (pm.gov.au)', href: 'https://www.pm.gov.au/media/press-conference-new-york' },
    ],
  },
  'tech/meta-connect-2026-lunettes-muse-charm': {
    label: 'META CONNECT 2026', meta: 'META · MENLO PARK',
    items: [
      { src: 'https://about.fb.com/wp-content/uploads/2026/09/01_VRGlasses_Inline_CloseUp.jpg?resize=960%2C836', alt: 'Gros plan sur les Meta VR Glasses, la paire de lunettes de réalité virtuelle à 100 grammes annoncée par Meta', caption: '01 / Les Meta VR Glasses, 100 g et 1 299 $' },
      { src: 'https://about.fb.com/wp-content/uploads/2026/09/03_VRGlasses_Inline_Airplane_d9b0fd.jpg?resize=960%2C836', alt: 'Un passager regarde un film en 3D avec les Meta VR Glasses depuis son siège d’avion', caption: '02 / Le cinéma privé, jusque dans l’avion' },
      { src: 'https://about.fb.com/wp-content/uploads/2026/09/02_Ray-Ban-Meta-Audio_Carousel_01.jpg?fit=1920%2C1672', alt: 'Ray-Ban Meta Audio Clubmaster, les premières lunettes audio de Meta, annoncées sans caméra', caption: '03 / Ray-Ban Meta Audio, les lunettes sans caméra' },
    ],
    credit: 'Visuels : Meta, tirés des communiqués officiels du Meta Connect 2026 (23 septembre 2026).',
    creditSources: [
      { label: 'annonce officielle des Meta VR Glasses', href: 'https://about.fb.com/news/2026/09/introducing-meta-vr-glasses-3d-movies-immersive-live-sports-100-grams/' },
      { label: 'annonce officielle des Ray-Ban Meta Audio', href: 'https://about.fb.com/news/2026/09/introducing-ray-ban-meta-audio-glasses-new-styles-plus-muse/' },
    ],
  },

  // ---- Actus Blizzard -----------------------------------------------------
  'starcraft-fps': {
    label: 'L’UNIVERS STARCRAFT', meta: 'BLIZZARD · GUERRE INTERSTELLAIRE',
    items: [
      { src: 'screenshots/starcraft-fps/01.jpg', alt: 'StarCraft — marine en armure, photogramme du trailer cinématique d’annonce', caption: '01 / Le nouveau shooter se dévoile en cinématique' },
      { src: 'screenshots/starcraft-fps/02.jpg', alt: 'StarCraft II — bataille Terran contre Zerg vue du dessus', caption: '02 / L’héritage stratégique de la saga' },
    ],
    credit: 'Photogramme du trailer cinématique : Blizzard Entertainment ; capture de StarCraft II, à titre d’illustration de l’héritage de la licence.',
    creditSources: [
      { label: 'présentation du trailer chez Video Games Chronicle', href: 'https://www.videogameschronicle.com/news/blizzard-reveals-open-world-starcraft-shooter-from-ex-far-cry-boss/' },
    ],
  },
  'diablo-v': {
    label: 'L’UNIVERS DIABLO', meta: 'BLIZZARD · SANCTUAIRE',
    items: [
      { src: 'screenshots/diablo-v/01.jpg', alt: 'Diablo IV — affrontement dans le Sanctuaire', caption: '01 / Le Sanctuaire, terrain de la saga' },
      { src: 'screenshots/diablo-v/02.jpg', alt: 'Diablo IV — Lilith, la Mère du Sanctuaire', caption: '02 / Lilith, la Mère du Sanctuaire' },
    ],
    credit: 'Visuels : Diablo IV (Blizzard Entertainment), à titre d’illustration — Diablo V n’a rien montré au-delà du teaser.',
  },
  'diablo-switch-2': {
    label: 'DIABLO IV', meta: 'BLIZZARD · AGE OF HATRED',
    items: [
      { src: 'screenshots/diablo-switch-2/01.jpg', alt: 'Diablo IV — gameplay dans le Sanctuaire', caption: '01 / Age of Hatred, la collection complète' },
      { src: 'screenshots/diablo-switch-2/02.jpg', alt: 'Diablo IV — combat contre les démons', caption: '02 / Chasser les démons en nomade' },
    ],
    credit: 'Captures : Diablo IV (Blizzard Entertainment).',
  },

  // ---- Actus du week-end des 03-04.10.2026 ---------------------------------
  // Sept galeries « Captures » pour la fournée du week-end : de vrais visuels
  // officiels à la place des cartes éditoriales du gabarit — captures du teaser
  // RuneScape 4 (Jagex), visuels de la tournée Castlevania (Konami), photos de
  // presse de Verity (Amazon MGM Studios), de Dexter: Resurrection (Paramount+)
  // et de Beware Boiúna (Lionsgate), puis visuels Tesla et BYD pour le match
  // des livraisons. Les deux actus restées sans galerie — la fronde contre le
  // code généré par IA dans l'émulation et la cyberattaque contre la Région
  // Hauts-de-France — n'ont aucun visuel officiel exploitable : elles gardent
  // leur carte éditoriale, sans remplissage.
  'runescape-4-runefest-annonce': {
    label: 'RUNESCAPE 4', meta: 'JAGEX · TEASER DU RUNEFEST',
    items: [
      { src: 'screenshots/runescape-4-runefest/01.jpg', alt: 'RuneScape 4 — vue plongeante sur Gielinor, îles flottantes au-dessus d’une chaîne de montagnes, capture du teaser d’annonce', caption: '01 / Gielinor vu du ciel' },
      { src: 'screenshots/runescape-4-runefest/02.jpg', alt: 'RuneScape 4 — un magicien à la barbe blanche se protège les yeux de la lumière, capture du teaser d’annonce', caption: '02 / Le mage du teaser, publié par PC Gamer' },
      { src: 'screenshots/runescape-4-runefest/03.jpg', alt: 'RuneScape 4 — un magicien au chapeau bleu dialogue dans un village médiéval animé, capture du teaser d’annonce', caption: '03 / Le village, ses étals et ses bannières' },
    ],
    credit: 'Captures du teaser d’annonce de RuneScape 4 (Jagex), dévoilé au RuneFest 2026 : 02 publiée par PC Gamer, 01 et 03 extraites du même teaser et documentées par le wiki communautaire RuneScape.',
    creditSources: [
      { label: 'article PC Gamer sur l’annonce', href: 'https://www.pcgamer.com/games/mmo/runescape-4-announced-at-runefest-full-mmo-sequel-started-as-expansion-to-survival-game-dragonwilds/' },
      { label: 'captures du teaser documentées (wiki RuneScape)', href: 'https://dragonwilds.runescape.wiki/w/RuneScape_4' },
    ],
  },
  'castlevania-40-ans-concerts-symphoniques': {
    label: 'CASTLEVANIA 40', meta: 'KONAMI · TOURNÉE SYMPHONIQUE',
    items: [
      { src: 'screenshots/castlevania-40-ans/01.jpg', alt: 'Castlevania 40th Anniversary — le château de Dracula découpé sur une lune rouge, visuel de la tournée symphonique', caption: '01 / Le château sous la lune rouge' },
      { src: 'screenshots/castlevania-40-ans/02.jpg', alt: 'Castlevania 40th Anniversary — affiche officielle du concert orchestral, gravures dorées et Belmont fouet en main', caption: '02 / L’affiche officielle du concert' },
      { src: 'screenshots/castlevania-40-ans/03.jpg', alt: 'Castlevania Belmont’s Curse — le héros au fouet affronte une créature dans les grands escaliers du château', caption: '03 / Belmont’s Curse, le jeu du 15 octobre' },
    ],
    credit: 'Visuels de la tournée « Castlevania 40th Anniversary – An Orchestral Concert » et capture de Castlevania: Belmont’s Curse — © Konami Digital Entertainment / Evil Empire.',
    creditSources: [
      { label: 'site officiel de la tournée', href: 'https://www.castlevanialive.com/english' },
      { label: 'affiche de la date londonienne (Eventim Apollo)', href: 'https://www.eventimapollo.com/events/castlevania' },
      { label: 'prise en main de Belmont’s Curse à la PAX West (Shacknews)', href: 'https://www.shacknews.com/article/150637/castlevania-belmonts-curse-pax-west-2026-preview' },
    ],
  },
  'cinema/box-office-verity-digger': {
    label: 'VERITY', meta: 'AMAZON MGM STUDIOS · PHOTOS DE PRESSE',
    items: [
      { src: 'screenshots/cinema-verity/01.jpg', alt: 'Verity — Dakota Johnson, en Lowen Ashleigh, lit le manuscrit de Verity Crawford sous une lampe, photo de presse officielle', caption: '01 / Lowen ouvre le manuscrit' },
      { src: 'screenshots/cinema-verity/02.jpg', alt: 'Verity — Dakota Johnson, en Lowen Ashleigh, assise dans son lit à lire les pages du manuscrit', caption: '02 / Les pages qu’il fallait pas lire' },
    ],
    credit: 'Photos de presse de Verity (Amazon MGM Studios) : 01 publiée par Amazon News, 02 par The Hollywood Reporter.',
    creditSources: [
      { label: 'visuels officiels Amazon MGM Studios', href: 'https://www.aboutamazon.com/news/entertainment/verity-colleen-hoover-amazon-mgm-studios' },
      { label: 'critique de The Hollywood Reporter', href: 'https://www.hollywoodreporter.com/movies/movie-reviews/verity-review-anne-hathaway-dakota-johnson-josh-hartnett-1236714142/' },
    ],
  },
  'cinema/dexter-resurrection-saison-2-bande-annonce': {
    label: 'DEXTER: RESURRECTION', meta: 'PARAMOUNT+ · SAISON 2',
    items: [
      { src: 'screenshots/dexter-resurrection-s2/01.jpg', alt: 'Dexter: Resurrection saison 2 — affiche clé officielle, Michael C. Hall essuie ses lunettes tachées de sang', caption: '01 / L’affiche clé de la saison 2' },
      { src: 'screenshots/dexter-resurrection-s2/02.jpg', alt: 'Dexter: Resurrection saison 2 — Michael C. Hall en Dexter Morgan, regard fixe face caméra', caption: '02 / Dexter, plus lent et plus sec' },
      { src: 'screenshots/dexter-resurrection-s2/03.jpg', alt: 'Dexter: Resurrection saison 2 — Dexter Morgan, badge de visiteur autour du cou, dans un poste de police', caption: '03 / Le visiteur de la criminelle' },
    ],
    credit: 'Affiche clé et photos de presse de Dexter: Resurrection saison 2 (Paramount+ / Showtime).',
    creditSources: [
      { label: 'dossier Paramount+ sur la saison 2', href: 'https://www.paramountplus.com/sneak-peak/dexter-resurrection-season-2-everything-you-need-to-know/' },
      { label: 'article Variety sur la bande-annonce', href: 'https://variety.com/2026/tv/news/dexter-resurrection-season-2-trailer-1236894146/' },
    ],
  },
  'cinema/beware-boiuna-premiers-avis': {
    label: 'BEWARE BOIÚNA', meta: 'LIONSGATE · HORREUR',
    items: [
      { src: 'screenshots/beware-boiuna/01.jpg', alt: 'Beware Boiúna — Kiana Madeira, couverte de boue, rampe devant la masse du serpent géant', caption: '01 / Face au Boiúna, dans la boue' },
      { src: 'screenshots/beware-boiuna/02.jpg', alt: 'Beware Boiúna — une rescapée avance dans la vase sous le ventre du serpent', caption: '02 / L’horreur frontale du film' },
    ],
    credit: 'Images de presse de Beware Boiúna (Lionsgate) : 01 publiée par Fangoria, 02 par Nerdist.',
    creditSources: [
      { label: 'entretien Fangoria avec l’équipe du film', href: 'https://www.fangoria.com/interview-beware-boiuna-fores-of-horror/' },
      { label: 'article Nerdist sur la bande-annonce', href: 'https://nerdist.com/article/beware-boiuna-trailer-giant-snake-horror-movie/' },
    ],
  },
  'tech/coree-du-nord-ethereum-hashhiding': {
    label: 'HASHHIDING', meta: 'CYBERSÉCURITÉ · ETHEREUM',
    items: [
      { src: 'screenshots/hashhiding-ethereum/01.jpg', alt: 'Ethereum — une main tient une pièce ETH devant des graphiques de cours', caption: '01 / Ethereum, la blockchain détournée' },
      { src: 'screenshots/hashhiding-ethereum/02.jpg', alt: 'Pirate encapuchonné les bras levés devant un bitcoin, illustration des vols de cryptomonnaies attribués à des hackers nord-coréens', caption: '02 / Des vols attribués à la Corée du Nord' },
    ],
    credit: 'Visuels d’illustration — la technique HashHiding n’a aucun visuel officiel : photo Ethereum (Unsplash) et illustration des vols de cryptomonnaies attribués à des hackers nord-coréens (The Hacker News).',
    creditSources: [
      { label: 'photo Ethereum (Unsplash)', href: 'https://unsplash.com/photos/hand-holding-ethereum-with-crypto-graphs-in-background-2RGVk_SnFlE' },
      { label: 'enquête de The Hacker News sur les hackers liés à la Corée du Nord', href: 'https://thehackernews.com/2025/12/north-korea-linked-hackers-steal-202.html' },
    ],
  },
  'tech/tesla-t3-2026-livraisons-byd': {
    label: 'TESLA × BYD', meta: 'LIVRAISONS T3 2026',
    items: [
      { src: 'screenshots/tesla-byd-livraisons/01.jpg', alt: 'Tesla Model Y — le SUV électrique roule sans conducteur devant l’usine, capture de la vidéo de livraison autonome', caption: '01 / Le Model Y, 98 % des livraisons' },
      { src: 'screenshots/tesla-byd-livraisons/02.jpg', alt: 'BYD — visiteurs penchés sur un ATTO 3 électrique présenté sur un salon automobile', caption: '02 / BYD à l’export, au salon de Gaikindo' },
      { src: 'screenshots/tesla-byd-livraisons/03.jpg', alt: 'BYD — ATTO 3 et Dolphin présentés côte à côte sur un stand', caption: '03 / La gamme d’entrée de BYD' },
    ],
    credit: 'Visuels : 01 capture de la vidéo Tesla de la première livraison autonome d’un Model Y (Tesla Oracle) ; 02 photo du salon de Gaikindo (EPA, via South China Morning Post) ; 03 visuels BYD publiés par Electrek.',
    creditSources: [
      { label: 'article Tesla Oracle sur la livraison autonome', href: 'https://teslaoracle.com/2025/06/28/tesla-shares-video-of-the-first-fully-autonomous-model-y-delivery-to-the-customer-using-robotaxi-fsd' },
      { label: 'sujet BYD du South China Morning Post (photo EPA)', href: 'https://scmp.com/topics/byd' },
      { label: 'article Electrek sur les ventes de BYD', href: 'https://electrek.co/2025/01/27/byd-first-china-car-sales-revenue-even-with-prices-under-17k/' },
    ],
  },

  // ---- Dossiers -----------------------------------------------------------
  // Trois photogrammes de l’épisode YouTube, extraits automatiquement par
  // YouTube (autour de 25 %, 50 % et 75 % de la vidéo) : ce sont de vraies
// images de l’épisode. Les légendes reprennent le thème du passage où chaque
// photogramme est capturé, sans promettre une seconde précise.
  'dossier-souls': {
    layout: 'columns',
    label: 'LES SOULS', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('OH51fSHznwg', 1), sources: youTubeFrameSources('OH51fSHznwg', 1), alt: 'Photogramme de l’épisode sur les Souls — segment sur la dopamine de la victoire', caption: '01 / La dopamine de la victoire' },
      { src: youTubeFrameUrl('OH51fSHznwg', 2), sources: youTubeFrameSources('OH51fSHznwg', 2), alt: 'Photogramme de l’épisode sur les Souls — segment sur la narration cryptique', caption: '02 / Un récit qui se reconstitue par fragments' },
      { src: youTubeFrameUrl('OH51fSHznwg', 3), sources: youTubeFrameSources('OH51fSHznwg', 3), alt: 'Photogramme de l’épisode sur les Souls — segment sur la communauté', caption: '03 / Une communauté qui transmet' },
    ],
    credit: 'Photogrammes extraits automatiquement de l’épisode par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'l’épisode sur YouTube', href: 'https://www.youtube.com/watch?v=OH51fSHznwg' },
    ],
  },
  'dossier-awards': {
    layout: 'columns',
    label: 'LP AWARDS 2025', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('0ThNyFItASM', 1), sources: youTubeFrameSources('0ThNyFItASM', 1), alt: 'Photogramme de l’épisode des Let’s Play Awards 2025 — segment sur la direction artistique', caption: '01 / La direction artistique à l’honneur' },
      { src: youTubeFrameUrl('0ThNyFItASM', 2), sources: youTubeFrameSources('0ThNyFItASM', 2), alt: 'Photogramme de l’épisode des Let’s Play Awards 2025 — segment sur l’action-aventure', caption: '02 / L’action-aventure sous les projecteurs' },
      { src: youTubeFrameUrl('0ThNyFItASM', 3), sources: youTubeFrameSources('0ThNyFItASM', 3), alt: 'Photogramme de l’épisode des Let’s Play Awards 2025 — segment sur la surprise de l’année, avant le jeu de l’année', caption: '03 / Avant l’annonce du jeu de l’année' },
    ],
    credit: 'Photogrammes extraits automatiquement de l’épisode par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'l’épisode sur YouTube', href: 'https://www.youtube.com/watch?v=0ThNyFItASM' },
    ],
  },
  'dossier-comiccon': {
    layout: 'columns',
    label: 'COMIC CON DZAIR', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('HzigJZOxz2o', 1), sources: youTubeFrameSources('HzigJZOxz2o', 1), alt: 'Photogramme du reportage Games & Comic Con Dzair 2026 — ambiance des allées du salon', caption: '01 / L’ambiance des allées' },
      { src: youTubeFrameUrl('HzigJZOxz2o', 2), sources: youTubeFrameSources('HzigJZOxz2o', 2), alt: 'Photogramme du reportage Games & Comic Con Dzair 2026 — invités et cosplay', caption: '02 / Invités, cosplay et culture populaire' },
      { src: youTubeFrameUrl('HzigJZOxz2o', 3), sources: youTubeFrameSources('HzigJZOxz2o', 3), alt: 'Photogramme du reportage Games & Comic Con Dzair 2026 — la communauté réunie', caption: '03 / La communauté réunie' },
    ],
    credit: 'Photogrammes extraits automatiquement du reportage par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'le reportage sur YouTube', href: 'https://www.youtube.com/watch?v=HzigJZOxz2o' },
    ],
  },
  'dossier-generations': {
    layout: 'columns',
    label: 'GÉNÉRATIONS', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('t1Re8ki_gsw', 1), sources: youTubeFrameSources('t1Re8ki_gsw', 1), alt: 'Photogramme de l’épisode Old School vs New School — entretien avec El Joueur', caption: '01 / Le parcours d’El Joueur' },
      { src: youTubeFrameUrl('t1Re8ki_gsw', 2), sources: youTubeFrameSources('t1Re8ki_gsw', 2), alt: 'Photogramme de l’épisode Old School vs New School — segment sur les jeux qui ont marqué', caption: '02 / Les jeux qui nous ont marqués' },
      { src: youTubeFrameUrl('t1Re8ki_gsw', 3), sources: youTubeFrameSources('t1Re8ki_gsw', 3), alt: 'Photogramme de l’épisode Old School vs New School — débat graphismes ou gameplay', caption: '03 / Graphismes ou gameplay ?' },
    ],
    credit: 'Photogrammes extraits automatiquement de l’épisode par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'l’épisode sur YouTube', href: 'https://www.youtube.com/watch?v=t1Re8ki_gsw' },
    ],
  },
  'dossier-goya': {
    layout: 'columns',
    label: 'HICOSOFT STUDIO', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('aTs0zhm6Leg', 1), sources: youTubeFrameSources('aTs0zhm6Leg', 1), alt: 'Photogramme de l’épisode sur HicoSoft Studio — segment sur les outils du pipeline', caption: '01 / Les outils du pipeline' },
      { src: youTubeFrameUrl('aTs0zhm6Leg', 2), sources: youTubeFrameSources('aTs0zhm6Leg', 2), alt: 'Photogramme de l’épisode sur HicoSoft Studio — segment sur les défis locaux', caption: '02 / Les défis d’un studio algérien' },
      { src: youTubeFrameUrl('aTs0zhm6Leg', 3), sources: youTubeFrameSources('aTs0zhm6Leg', 3), alt: 'Photogramme de l’épisode sur HicoSoft Studio — segment sur le jeu indé de l’année 2025', caption: '03 / Cap sur le jeu indé de l’année' },
    ],
    credit: 'Photogrammes extraits automatiquement de l’épisode par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'l’épisode sur YouTube', href: 'https://www.youtube.com/watch?v=aTs0zhm6Leg' },
    ],
  },
  'dossier-samsung': {
    layout: 'columns',
    label: 'S85F OLED', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('xMb0k-M425s', 1), sources: youTubeFrameSources('xMb0k-M425s', 1), alt: 'Photogramme de l’épisode au showroom Samsung — segment sur le S85F OLED 77 pouces', caption: '01 / Le S85F OLED 77 pouces' },
      { src: youTubeFrameUrl('xMb0k-M425s', 2), sources: youTubeFrameSources('xMb0k-M425s', 2), alt: 'Photogramme de l’épisode au showroom Samsung — segment sur les jeux testés sur le téléviseur', caption: '02 / Les jeux testés sur la dalle' },
      { src: youTubeFrameUrl('xMb0k-M425s', 3), sources: youTubeFrameSources('xMb0k-M425s', 3), alt: 'Photogramme de l’épisode au showroom Samsung — segment sur l’expérience visuelle du S85F OLED', caption: '03 / L’expérience visuelle' },
    ],
    credit: 'Photogrammes extraits automatiquement de l’épisode par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'l’épisode sur YouTube', href: 'https://www.youtube.com/watch?v=xMb0k-M425s' },
    ],
  },
  'dossier-playstation-1': {
    layout: 'columns',
    label: 'PLAYSTATION 1', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('oOyW_rjiZ5w', 1), sources: youTubeFrameSources('oOyW_rjiZ5w', 1), alt: 'Photogramme de l’épisode sur la PlayStation 1 — segment sur Ken Kutaragi et le projet Sony', caption: '01 / Le projet de Ken Kutaragi' },
      { src: youTubeFrameUrl('oOyW_rjiZ5w', 2), sources: youTubeFrameSources('oOyW_rjiZ5w', 2), alt: 'Photogramme de l’épisode sur la PlayStation 1 — segment sur les jeux qui ont fait aimer la console', caption: '02 / Les jeux qui nous ont fait aimer' },
      { src: youTubeFrameUrl('oOyW_rjiZ5w', 3), sources: youTubeFrameSources('oOyW_rjiZ5w', 3), alt: 'Photogramme de l’épisode sur la PlayStation 1 — segment sur les souvenirs de console', caption: '03 / Souvenirs de la première PlayStation' },
    ],
    credit: 'Photogrammes extraits automatiquement de l’épisode par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'l’épisode sur YouTube', href: 'https://www.youtube.com/watch?v=oOyW_rjiZ5w' },
    ],
  },
  'dossier-playstation-2': {
    layout: 'columns',
    label: 'PLAYSTATION 2', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('A2VPhWOUMHI', 1), sources: youTubeFrameSources('A2VPhWOUMHI', 1), alt: 'Photogramme de l’épisode sur les 25 ans de la PS2 — segment sur les fonctionnalités de la console', caption: '01 / Les fonctionnalités de la machine' },
      { src: youTubeFrameUrl('A2VPhWOUMHI', 2), sources: youTubeFrameSources('A2VPhWOUMHI', 2), alt: 'Photogramme de l’épisode sur les 25 ans de la PS2 — segment sur les jeux qui ont marqué', caption: '02 / Les jeux qui nous ont marqués' },
      { src: youTubeFrameUrl('A2VPhWOUMHI', 3), sources: youTubeFrameSources('A2VPhWOUMHI', 3), alt: 'Photogramme de l’épisode sur les 25 ans de la PS2 — segment sur le modèle des consoles suivantes', caption: '03 / Le modèle des consoles suivantes' },
    ],
    credit: 'Photogrammes extraits automatiquement de l’épisode par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'l’épisode sur YouTube', href: 'https://www.youtube.com/watch?v=A2VPhWOUMHI' },
    ],
  },
  'dossier-xbox-360': {
    layout: 'columns',
    label: 'XBOX 360', meta: 'PHOTOGRAMMES · YOUTUBE',
    items: [
      { src: youTubeFrameUrl('8NqnTzVh5O0', 1), sources: youTubeFrameSources('8NqnTzVh5O0', 1), alt: 'Photogramme de l’épisode sur les 20 ans de la Xbox 360 — segment sur les jeux légendaires de la machine', caption: '01 / Les jeux légendaires' },
      { src: youTubeFrameUrl('8NqnTzVh5O0', 2), sources: youTubeFrameSources('8NqnTzVh5O0', 2), alt: 'Photogramme de l’épisode sur les 20 ans de la Xbox 360 — segment sur Kinect', caption: '02 / Kinect, le jeu sans manette' },
      { src: youTubeFrameUrl('8NqnTzVh5O0', 3), sources: youTubeFrameSources('8NqnTzVh5O0', 3), alt: 'Photogramme de l’épisode sur les 20 ans de la Xbox 360 — segment sur l’héritage de la console', caption: '03 / L’héritage de la Xbox 360' },
    ],
    credit: 'Photogrammes extraits automatiquement de l’épisode par YouTube (quart, moitié, trois quarts de la vidéo) — chaîne Let’s Play Official.',
    creditSources: [
      { label: 'l’épisode sur YouTube', href: 'https://www.youtube.com/watch?v=8NqnTzVh5O0' },
    ],
  },
  // ---- Édition du mercredi 18.11.2026 — The Game Awards 2026 -----------------
  'game-awards-2026-les-6-nommes-jeu-annee': {
    label: 'GAME AWARDS 2026',
    meta: 'CARROUSEL LET’S PLAY · 6 NOMMÉS',
    kind: 'visuals',
    layout: 'portrait',
    items: [
      { src: 'screenshots/game-awards-2026/01-grand-theft-auto-vi.webp', alt: 'Visuel éditorial Let’s Play — Grand Theft Auto VI (Rockstar Games), nommé au Jeu de l’année aux Game Awards 2026', caption: '01 / Grand Theft Auto VI — Rockstar Games' },
      { src: 'screenshots/game-awards-2026/02-resident-evil-requiem.webp', alt: 'Visuel éditorial Let’s Play — Resident Evil Requiem (Capcom), nommé au Jeu de l’année aux Game Awards 2026', caption: '02 / Resident Evil Requiem — Capcom' },
      { src: 'screenshots/game-awards-2026/03-phantom-blade-zero.webp', alt: 'Visuel éditorial Let’s Play — Phantom Blade Zero (S-Game), nommé au Jeu de l’année aux Game Awards 2026', caption: '03 / Phantom Blade Zero — S-Game' },
      { src: 'screenshots/game-awards-2026/04-007-first-light.webp', alt: 'Visuel éditorial Let’s Play — 007 First Light (IO Interactive), nommé au Jeu de l’année aux Game Awards 2026', caption: '04 / 007 First Light — IO Interactive' },
      { src: 'screenshots/game-awards-2026/05-control-resonant.webp', alt: 'Visuel éditorial Let’s Play — Control Resonant (Remedy / Annapurna), nommé au Jeu de l’année aux Game Awards 2026', caption: '05 / Control Resonant — Remedy / Annapurna' },
      { src: 'screenshots/game-awards-2026/06-the-legend-of-zelda-ocarina-of-time.webp', alt: 'Visuel éditorial Let’s Play — The Legend of Zelda: Ocarina of Time (Nintendo), nommé au Jeu de l’année aux Game Awards 2026', caption: '06 / Zelda: Ocarina of Time — Nintendo' },
    ],
    credit: 'Carrousel éditorial Let’s Play (4:5) réalisé à partir des affiches officielles des six nommés (Rockstar Games, Capcom, S-Game, IO Interactive, Remedy / Annapurna, Nintendo). Les numéros indiquent l’ordre de lecture du carrousel, pas un classement.',
    creditSources: [
      { label: 'la liste officielle des nommés', href: 'https://thegameawards.com/nominees' },
    ],
  },
};

const localizedArticleGalleries = {
  en: {
    'game-awards-2026-les-6-nommes-jeu-annee': {
      label: 'GAME AWARDS 2026',
      meta: 'LET’S PLAY CAROUSEL · 6 NOMINEES',
      kind: 'visuals',
      layout: 'portrait',
      items: [
        { src: 'screenshots/game-awards-2026/en/01-grand-theft-auto-vi.webp', alt: 'Let’s Play editorial visual — Grand Theft Auto VI (Rockstar Games), Game of the Year nominee at The Game Awards 2026', caption: '01 / Grand Theft Auto VI — Rockstar Games' },
        { src: 'screenshots/game-awards-2026/en/02-resident-evil-requiem.webp', alt: 'Let’s Play editorial visual — Resident Evil Requiem (Capcom), Game of the Year nominee at The Game Awards 2026', caption: '02 / Resident Evil Requiem — Capcom' },
        { src: 'screenshots/game-awards-2026/en/03-phantom-blade-zero.webp', alt: 'Let’s Play editorial visual — Phantom Blade Zero (S-Game), Game of the Year nominee at The Game Awards 2026', caption: '03 / Phantom Blade Zero — S-Game' },
        { src: 'screenshots/game-awards-2026/en/04-007-first-light.webp', alt: 'Let’s Play editorial visual — 007 First Light (IO Interactive), Game of the Year nominee at The Game Awards 2026', caption: '04 / 007 First Light — IO Interactive' },
        { src: 'screenshots/game-awards-2026/en/05-control-resonant.webp', alt: 'Let’s Play editorial visual — Control Resonant (Remedy / Annapurna), Game of the Year nominee at The Game Awards 2026', caption: '05 / Control Resonant — Remedy / Annapurna' },
        { src: 'screenshots/game-awards-2026/en/06-the-legend-of-zelda-ocarina-of-time.webp', alt: 'Let’s Play editorial visual — The Legend of Zelda: Ocarina of Time (Nintendo), Game of the Year nominee at The Game Awards 2026', caption: '06 / Zelda: Ocarina of Time — Nintendo' },
      ],
      credit: 'Let’s Play editorial carousel (4:5) composed from the official posters of the six nominees (Rockstar Games, Capcom, S-Game, IO Interactive, Remedy / Annapurna, Nintendo). Numbers indicate carousel reading order, not a ranking.',
      creditSources: [
        { label: 'the official nominees list', href: 'https://thegameawards.com/nominees' },
      ],
    },


    // ---- Dossiers : mêmes photogrammes, légendes traduites ----
    'dossier-souls': {
      label: 'THE SOULS', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('OH51fSHznwg', 1), sources: youTubeFrameSources('OH51fSHznwg', 1), alt: 'Frame from the Souls episode — segment on the dopamine of victory', caption: '01 / The dopamine of victory' },
        { src: youTubeFrameUrl('OH51fSHznwg', 2), sources: youTubeFrameSources('OH51fSHznwg', 2), alt: 'Frame from the Souls episode — segment on the cryptic narrative', caption: '02 / A story rebuilt in fragments' },
        { src: youTubeFrameUrl('OH51fSHznwg', 3), sources: youTubeFrameSources('OH51fSHznwg', 3), alt: 'Frame from the Souls episode — segment on the community', caption: '03 / A community that hands it down' }
      ],
      credit: 'Frames extracted automatically from the episode by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=OH51fSHznwg' },
      ],
    },
    'dossier-awards': {
      label: 'LP AWARDS 2025', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('0ThNyFItASM', 1), sources: youTubeFrameSources('0ThNyFItASM', 1), alt: 'Frame from the Let’s Play Awards 2025 episode — segment on art direction', caption: '01 / Art direction in the spotlight' },
        { src: youTubeFrameUrl('0ThNyFItASM', 2), sources: youTubeFrameSources('0ThNyFItASM', 2), alt: 'Frame from the Let’s Play Awards 2025 episode — segment on action-adventure', caption: '02 / Action-adventure under the spotlight' },
        { src: youTubeFrameUrl('0ThNyFItASM', 3), sources: youTubeFrameSources('0ThNyFItASM', 3), alt: 'Frame from the Let’s Play Awards 2025 episode — segment on the surprise of the year, before the game of the year', caption: '03 / Before the game of the year announcement' }
      ],
      credit: 'Frames extracted automatically from the episode by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=0ThNyFItASM' },
      ],
    },
    'dossier-comiccon': {
      label: 'COMIC CON DZAIR', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('HzigJZOxz2o', 1), sources: youTubeFrameSources('HzigJZOxz2o', 1), alt: 'Frame from the Games & Comic Con Dzair 2026 report — atmosphere in the convention aisles', caption: '01 / The atmosphere in the aisles' },
        { src: youTubeFrameUrl('HzigJZOxz2o', 2), sources: youTubeFrameSources('HzigJZOxz2o', 2), alt: 'Frame from the Games & Comic Con Dzair 2026 report — guests and cosplay', caption: '02 / Guests, cosplay and pop culture' },
        { src: youTubeFrameUrl('HzigJZOxz2o', 3), sources: youTubeFrameSources('HzigJZOxz2o', 3), alt: 'Frame from the Games & Comic Con Dzair 2026 report — the community gathered', caption: '03 / The community gathered' }
      ],
      credit: 'Frames extracted automatically from the report by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the report on YouTube', href: 'https://www.youtube.com/watch?v=HzigJZOxz2o' },
      ],
    },
    'dossier-generations': {
      label: 'GENERATIONS', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('t1Re8ki_gsw', 1), sources: youTubeFrameSources('t1Re8ki_gsw', 1), alt: 'Frame from the Old School vs New School episode — interview with El Joueur', caption: '01 / El Joueur’s journey' },
        { src: youTubeFrameUrl('t1Re8ki_gsw', 2), sources: youTubeFrameSources('t1Re8ki_gsw', 2), alt: 'Frame from the Old School vs New School episode — segment on the games that marked us', caption: '02 / The games that marked us' },
        { src: youTubeFrameUrl('t1Re8ki_gsw', 3), sources: youTubeFrameSources('t1Re8ki_gsw', 3), alt: 'Frame from the Old School vs New School episode — graphics versus gameplay debate', caption: '03 / Graphics or gameplay?' }
      ],
      credit: 'Frames extracted automatically from the episode by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=t1Re8ki_gsw' },
      ],
    },
    'dossier-goya': {
      label: 'HICOSOFT STUDIO', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('aTs0zhm6Leg', 1), sources: youTubeFrameSources('aTs0zhm6Leg', 1), alt: 'Frame from the HicoSoft Studio episode — segment on the pipeline tools', caption: '01 / The pipeline tools' },
        { src: youTubeFrameUrl('aTs0zhm6Leg', 2), sources: youTubeFrameSources('aTs0zhm6Leg', 2), alt: 'Frame from the HicoSoft Studio episode — segment on local challenges', caption: '02 / The challenges of an Algerian studio' },
        { src: youTubeFrameUrl('aTs0zhm6Leg', 3), sources: youTubeFrameSources('aTs0zhm6Leg', 3), alt: 'Frame from the HicoSoft Studio episode — segment on the 2025 indie game', caption: '03 / Heading for the indie game of the year' }
      ],
      credit: 'Frames extracted automatically from the episode by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=aTs0zhm6Leg' },
      ],
    },
    'dossier-samsung': {
      label: 'S85F OLED', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('xMb0k-M425s', 1), sources: youTubeFrameSources('xMb0k-M425s', 1), alt: 'Frame from the Samsung showroom episode — segment on the 77-inch S85F OLED', caption: '01 / The 77-inch S85F OLED' },
        { src: youTubeFrameUrl('xMb0k-M425s', 2), sources: youTubeFrameSources('xMb0k-M425s', 2), alt: 'Frame from the Samsung showroom episode — segment on the games tested on the TV', caption: '02 / The games tested on the panel' },
        { src: youTubeFrameUrl('xMb0k-M425s', 3), sources: youTubeFrameSources('xMb0k-M425s', 3), alt: 'Frame from the Samsung showroom episode — segment on the S85F OLED’s visual experience', caption: '03 / The visual experience' }
      ],
      credit: 'Frames extracted automatically from the episode by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=xMb0k-M425s' },
      ],
    },
    'dossier-playstation-1': {
      label: 'PLAYSTATION 1', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('oOyW_rjiZ5w', 1), sources: youTubeFrameSources('oOyW_rjiZ5w', 1), alt: 'Frame from the PlayStation 1 episode — segment on Ken Kutaragi and the Sony project', caption: '01 / Ken Kutaragi’s project' },
        { src: youTubeFrameUrl('oOyW_rjiZ5w', 2), sources: youTubeFrameSources('oOyW_rjiZ5w', 2), alt: 'Frame from the PlayStation 1 episode — segment on the games that made us love the console', caption: '02 / The games that made us love it' },
        { src: youTubeFrameUrl('oOyW_rjiZ5w', 3), sources: youTubeFrameSources('oOyW_rjiZ5w', 3), alt: 'Frame from the PlayStation 1 episode — segment on console memories', caption: '03 / Memories of the first PlayStation' }
      ],
      credit: 'Frames extracted automatically from the episode by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=oOyW_rjiZ5w' },
      ],
    },
    'dossier-playstation-2': {
      label: 'PLAYSTATION 2', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('A2VPhWOUMHI', 1), sources: youTubeFrameSources('A2VPhWOUMHI', 1), alt: 'Frame from the PS2 25th anniversary episode — segment on the console’s features', caption: '01 / The machine’s features' },
        { src: youTubeFrameUrl('A2VPhWOUMHI', 2), sources: youTubeFrameSources('A2VPhWOUMHI', 2), alt: 'Frame from the PS2 25th anniversary episode — segment on the games that marked us', caption: '02 / The games that marked us' },
        { src: youTubeFrameUrl('A2VPhWOUMHI', 3), sources: youTubeFrameSources('A2VPhWOUMHI', 3), alt: 'Frame from the PS2 25th anniversary episode — segment on the model for later consoles', caption: '03 / The model for later consoles' }
      ],
      credit: 'Frames extracted automatically from the episode by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=A2VPhWOUMHI' },
      ],
    },
    'dossier-xbox-360': {
      label: 'XBOX 360', meta: 'FRAMES · YOUTUBE',
      items: [
        { src: youTubeFrameUrl('8NqnTzVh5O0', 1), sources: youTubeFrameSources('8NqnTzVh5O0', 1), alt: 'Frame from the Xbox 360 20th anniversary episode — segment on the machine’s legendary games', caption: '01 / The legendary games' },
        { src: youTubeFrameUrl('8NqnTzVh5O0', 2), sources: youTubeFrameSources('8NqnTzVh5O0', 2), alt: 'Frame from the Xbox 360 20th anniversary episode — segment on Kinect', caption: '02 / Kinect, gaming without a controller' },
        { src: youTubeFrameUrl('8NqnTzVh5O0', 3), sources: youTubeFrameSources('8NqnTzVh5O0', 3), alt: 'Frame from the Xbox 360 20th anniversary episode — segment on the console’s legacy', caption: '03 / The Xbox 360 legacy' }
      ],
      credit: 'Frames extracted automatically from the episode by YouTube (quarter, halfway, three quarters of the video) — Let’s Play Official channel.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=8NqnTzVh5O0' },
      ],
    },
  },
  ar: {
    'game-awards-2026-les-6-nommes-jeu-annee': {
      label: 'جوائز الألعاب 2026',
      meta: 'بطاقات LET’S PLAY · المرشحون الستة',
      kind: 'visuals',
      layout: 'portrait',
      items: [
        { src: 'screenshots/game-awards-2026/en/01-grand-theft-auto-vi.webp', alt: 'بطاقة تحريرية من Let’s Play — Grand Theft Auto VI (Rockstar Games)، مرشحة لجائزة لعبة السنة في جوائز الألعاب 2026', caption: '01 / Grand Theft Auto VI — Rockstar Games' },
        { src: 'screenshots/game-awards-2026/en/02-resident-evil-requiem.webp', alt: 'بطاقة تحريرية من Let’s Play — Resident Evil Requiem (Capcom)، مرشحة لجائزة لعبة السنة في جوائز الألعاب 2026', caption: '02 / Resident Evil Requiem — Capcom' },
        { src: 'screenshots/game-awards-2026/en/03-phantom-blade-zero.webp', alt: 'بطاقة تحريرية من Let’s Play — Phantom Blade Zero (S-Game)، مرشحة لجائزة لعبة السنة في جوائز الألعاب 2026', caption: '03 / Phantom Blade Zero — S-Game' },
        { src: 'screenshots/game-awards-2026/en/04-007-first-light.webp', alt: 'بطاقة تحريرية من Let’s Play — 007 First Light (IO Interactive)، مرشحة لجائزة لعبة السنة في جوائز الألعاب 2026', caption: '04 / 007 First Light — IO Interactive' },
        { src: 'screenshots/game-awards-2026/en/05-control-resonant.webp', alt: 'بطاقة تحريرية من Let’s Play — Control Resonant (Remedy / Annapurna)، مرشحة لجائزة لعبة السنة في جوائز الألعاب 2026', caption: '05 / Control Resonant — Remedy / Annapurna' },
        { src: 'screenshots/game-awards-2026/en/06-the-legend-of-zelda-ocarina-of-time.webp', alt: 'بطاقة تحريرية من Let’s Play — The Legend of Zelda: Ocarina of Time (Nintendo)، مرشحة لجائزة لعبة السنة في جوائز الألعاب 2026', caption: '06 / Zelda: Ocarina of Time — Nintendo' },
      ],
      credit: 'بطاقات تحريرية من Let’s Play (4:5) أُنجزت انطلاقًا من الملصقات الرسمية للمرشحين الستة (Rockstar Games وCapcom وS-Game وIO Interactive وRemedy / Annapurna وNintendo). تشير الأرقام إلى ترتيب العرض لا إلى تصنيف تفضيلي.',
      creditSources: [
        { label: 'القائمة الرسمية للمرشحين', href: 'https://thegameawards.com/nominees' },
      ],
    },


    // ---- Dossiers : mêmes photogrammes, légendes traduites ----
    'dossier-souls': {
      label: 'ألعاب السولز', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('OH51fSHznwg', 1), sources: youTubeFrameSources('OH51fSHznwg', 1), alt: 'لقطة من حلقة السولز — مقطع عن متعة الفوز', caption: '01 / متعة الفوز' },
        { src: youTubeFrameUrl('OH51fSHznwg', 2), sources: youTubeFrameSources('OH51fSHznwg', 2), alt: 'لقطة من حلقة السولز — مقطع عن السرد الغامض', caption: '02 / حكاية تُبنى من شظايا' },
        { src: youTubeFrameUrl('OH51fSHznwg', 3), sources: youTubeFrameSources('OH51fSHznwg', 3), alt: 'لقطة من حلقة السولز — مقطع عن المجتمع', caption: '03 / مجتمع ينقلها' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الحلقة (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=OH51fSHznwg' },
      ],
    },
    'dossier-awards': {
      label: 'LP AWARDS 2025', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('0ThNyFItASM', 1), sources: youTubeFrameSources('0ThNyFItASM', 1), alt: 'لقطة من حلقة جوائز Let’s Play 2025 — مقطع عن الإخراج الفني', caption: '01 / الإخراج الفني في الصدارة' },
        { src: youTubeFrameUrl('0ThNyFItASM', 2), sources: youTubeFrameSources('0ThNyFItASM', 2), alt: 'لقطة من حلقة جوائز Let’s Play 2025 — مقطع عن الأكشن والمغامرة', caption: '02 / الأكشن والمغامرة تحت الأضواء' },
        { src: youTubeFrameUrl('0ThNyFItASM', 3), sources: youTubeFrameSources('0ThNyFItASM', 3), alt: 'لقطة من حلقة جوائز Let’s Play 2025 — مقطع عن مفاجأة العام قبل لعبة العام', caption: '03 / قبل إعلان لعبة العام' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الحلقة (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=0ThNyFItASM' },
      ],
    },
    'dossier-comiccon': {
      label: 'COMIC CON DZAIR', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('HzigJZOxz2o', 1), sources: youTubeFrameSources('HzigJZOxz2o', 1), alt: 'لقطة من ريبورتاج Games & Comic Con Dzair 2026 — أجواء ممرات المعرض', caption: '01 / أجواء الممرات' },
        { src: youTubeFrameUrl('HzigJZOxz2o', 2), sources: youTubeFrameSources('HzigJZOxz2o', 2), alt: 'لقطة من ريبورتاج Games & Comic Con Dzair 2026 — الضيوف والكوسبلاي', caption: '02 / ضيوف وكوسبلاي وثقافة شعبية' },
        { src: youTubeFrameUrl('HzigJZOxz2o', 3), sources: youTubeFrameSources('HzigJZOxz2o', 3), alt: 'لقطة من ريبورتاج Games & Comic Con Dzair 2026 — المجتمع مجتمعًا', caption: '03 / المجتمع يلتقي' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الريبورتاج (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the report on YouTube', href: 'https://www.youtube.com/watch?v=HzigJZOxz2o' },
      ],
    },
    'dossier-generations': {
      label: 'الأجيال', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('t1Re8ki_gsw', 1), sources: youTubeFrameSources('t1Re8ki_gsw', 1), alt: 'لقطة من حلقة القديم في مقابل الجديد — حوار مع El Joueur', caption: '01 / مسار El Joueur' },
        { src: youTubeFrameUrl('t1Re8ki_gsw', 2), sources: youTubeFrameSources('t1Re8ki_gsw', 2), alt: 'لقطة من حلقة القديم في مقابل الجديد — مقطع عن الألعاب التي طبعتنا', caption: '02 / الألعاب التي طبعتنا' },
        { src: youTubeFrameUrl('t1Re8ki_gsw', 3), sources: youTubeFrameSources('t1Re8ki_gsw', 3), alt: 'لقطة من حلقة القديم في مقابل الجديد — نقاش الرسوميات وأسلوب اللعب', caption: '03 / الرسوميات أم أسلوب اللعب؟' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الحلقة (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=t1Re8ki_gsw' },
      ],
    },
    'dossier-goya': {
      label: 'HICOSOFT STUDIO', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('aTs0zhm6Leg', 1), sources: youTubeFrameSources('aTs0zhm6Leg', 1), alt: 'لقطة من حلقة HicoSoft Studio — مقطع عن أدوات خط الإنتاج', caption: '01 / أدوات خط الإنتاج' },
        { src: youTubeFrameUrl('aTs0zhm6Leg', 2), sources: youTubeFrameSources('aTs0zhm6Leg', 2), alt: 'لقطة من حلقة HicoSoft Studio — مقطع عن التحديات المحلية', caption: '02 / تحديات استوديو جزائري' },
        { src: youTubeFrameUrl('aTs0zhm6Leg', 3), sources: youTubeFrameSources('aTs0zhm6Leg', 3), alt: 'لقطة من حلقة HicoSoft Studio — مقطع عن لعبة العام المستقلة 2025', caption: '03 / نحو لعبة العام المستقلة' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الحلقة (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=aTs0zhm6Leg' },
      ],
    },
    'dossier-samsung': {
      label: 'S85F OLED', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('xMb0k-M425s', 1), sources: youTubeFrameSources('xMb0k-M425s', 1), alt: 'لقطة من حلقة صالة عرض سامسونغ — مقطع عن تلفاز S85F OLED مقاس 77 بوصة', caption: '01 / تلفاز S85F OLED مقاس 77 بوصة' },
        { src: youTubeFrameUrl('xMb0k-M425s', 2), sources: youTubeFrameSources('xMb0k-M425s', 2), alt: 'لقطة من حلقة صالة عرض سامسونغ — مقطع عن الألعاب المجرّبة على التلفاز', caption: '02 / الألعاب المجرّبة على الشاشة' },
        { src: youTubeFrameUrl('xMb0k-M425s', 3), sources: youTubeFrameSources('xMb0k-M425s', 3), alt: 'لقطة من حلقة صالة عرض سامسونغ — مقطع عن التجربة البصرية للتلفاز', caption: '03 / التجربة البصرية' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الحلقة (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=xMb0k-M425s' },
      ],
    },
    'dossier-playstation-1': {
      label: 'PLAYSTATION 1', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('oOyW_rjiZ5w', 1), sources: youTubeFrameSources('oOyW_rjiZ5w', 1), alt: 'لقطة من حلقة البلايستيشن 1 — مقطع عن Ken Kutaragi ومشروع سوني', caption: '01 / مشروع Ken Kutaragi' },
        { src: youTubeFrameUrl('oOyW_rjiZ5w', 2), sources: youTubeFrameSources('oOyW_rjiZ5w', 2), alt: 'لقطة من حلقة البلايستيشن 1 — مقطع عن الألعاب التي جعلتنا نحب الجهاز', caption: '02 / الألعاب التي جعلتنا نحبها' },
        { src: youTubeFrameUrl('oOyW_rjiZ5w', 3), sources: youTubeFrameSources('oOyW_rjiZ5w', 3), alt: 'لقطة من حلقة البلايستيشن 1 — مقطع عن ذكريات الجهاز', caption: '03 / ذكريات البلايستيشن الأولى' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الحلقة (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=oOyW_rjiZ5w' },
      ],
    },
    'dossier-playstation-2': {
      label: 'PLAYSTATION 2', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('A2VPhWOUMHI', 1), sources: youTubeFrameSources('A2VPhWOUMHI', 1), alt: 'لقطة من حلقة 25 عامًا على PS2 — مقطع عن وظائف الجهاز', caption: '01 / وظائف الجهاز' },
        { src: youTubeFrameUrl('A2VPhWOUMHI', 2), sources: youTubeFrameSources('A2VPhWOUMHI', 2), alt: 'لقطة من حلقة 25 عامًا على PS2 — مقطع عن الألعاب التي طبعتنا', caption: '02 / الألعاب التي طبعتنا' },
        { src: youTubeFrameUrl('A2VPhWOUMHI', 3), sources: youTubeFrameSources('A2VPhWOUMHI', 3), alt: 'لقطة من حلقة 25 عامًا على PS2 — مقطع عن نموذج الأجهزة التالية', caption: '03 / نموذج الأجهزة التالية' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الحلقة (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=A2VPhWOUMHI' },
      ],
    },
    'dossier-xbox-360': {
      label: 'XBOX 360', meta: 'لقطات · يوتيوب',
      items: [
        { src: youTubeFrameUrl('8NqnTzVh5O0', 1), sources: youTubeFrameSources('8NqnTzVh5O0', 1), alt: 'لقطة من حلقة 20 عامًا على Xbox 360 — مقطع عن ألعاب الجهاز الأسطورية', caption: '01 / الألعاب الأسطورية' },
        { src: youTubeFrameUrl('8NqnTzVh5O0', 2), sources: youTubeFrameSources('8NqnTzVh5O0', 2), alt: 'لقطة من حلقة 20 عامًا على Xbox 360 — مقطع عن Kinect', caption: '02 / Kinect، اللعب دون ذراع تحكم' },
        { src: youTubeFrameUrl('8NqnTzVh5O0', 3), sources: youTubeFrameSources('8NqnTzVh5O0', 3), alt: 'لقطة من حلقة 20 عامًا على Xbox 360 — مقطع عن إرث الجهاز', caption: '03 / إرث Xbox 360' }
      ],
      credit: 'لقطات يستخرجها يوتيوب تلقائيًا من الحلقة (الربع والمنتصف وثلاثة أرباع الفيديو) — قناة Let’s Play Official.',
      creditSources: [
        { label: 'the episode on YouTube', href: 'https://www.youtube.com/watch?v=8NqnTzVh5O0' },
      ],
    },
  },
};

// La page Onimusha est une route dédiée plutôt qu'un corps du registre des
// reviews. On ne traduit ici que ses textes ; les mêmes fichiers sont conservés.
const onimushaGalleryText = {
  en: {
    meta: 'CAPCOM · GAME IMAGES',
    items: [
      { alt: 'A samurai strikes a creature with his sword.', caption: '01 / Sword combat' },
      { alt: 'A samurai absorbs red and blue lights in a dark garden.', caption: '02 / Souls in the night' },
      { alt: 'A samurai faces an enormous horned creature.', caption: '03 / Facing a monster' },
    ],
    credit: 'Capcom screenshots also published by Xbox Wire. They illustrate this review roundup and are not from an editorial playthrough. © Capcom.',
  },
  ar: {
    meta: 'CAPCOM · صور اللعبة',
    items: [
      { alt: 'ساموراي يضرب مخلوقًا بسيفه.', caption: '01 / قتال بالسيف' },
      { alt: 'ساموراي يمتص أضواء حمراء وزرقاء في حديقة مظلمة.', caption: '02 / أرواح في الليل' },
      { alt: 'ساموراي يواجه مخلوقًا هائلًا ذا قرون.', caption: '03 / مواجهة وحش' },
    ],
    credit: 'لقطات من Capcom نشرها أيضًا Xbox Wire. توضح ملخص المراجعات وليست من جلسة لعب لفريق التحرير. © Capcom.',
  },
};

// Les alias de route permettent de traduire les légendes avec le corps du test
// sans casser les anciennes références par slug.
for (const slug of ['phantom-blade-zero', 'ace-combat-8-wings-of-theve', 'call-of-duty-modern-warfare-4']) {
  articleGalleries[`reviews/${slug}`] = articleGalleries[slug];
}

// Récupère la galerie d’un article (undefined si l’article n’en a pas).
articleGalleries['physint-un-budget-de-400-millions-de-dollars-pour-le-jeu-de'] = articleGalleries['physint-budget-400-millions-xbox'];

export function getArticleGallery(key, lang) {
  if (lang && localizedArticleGalleries[lang]?.[key]) {
    return localizedArticleGalleries[lang][key];
  }
  const gallery = articleGalleries[key];
  if (key === 'onimusha' && gallery && onimushaGalleryText[lang]) {
    const translation = onimushaGalleryText[lang];
    return { ...gallery, ...translation, items: gallery.items.map((item, i) => ({ ...item, ...translation.items[i] })) };
  }
  // Les médias des tests sont traduits avec leur corps, chargé à l’ouverture.
  // On garde les chemins et URL officiels de la galerie source : seules les
  // légendes, descriptions et mentions éditoriales changent de langue.
  const translated = key?.startsWith('reviews/') && getBodyTranslation(`/${key}`, lang)?.gallery;
  if (!gallery || !translated) return gallery;
  return {
    ...gallery,
    label: translated.label,
    meta: translated.meta,
    credit: translated.credit,
    items: gallery.items.map((item, i) => ({ ...item, ...translated.items?.[i], src: item.src })),
    creditSources: (gallery.creditSources || []).map((source, i) => ({ ...source, ...translated.creditSources?.[i], href: source.href })),
  };
}
