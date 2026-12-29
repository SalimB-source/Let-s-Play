import { dailySeoEntries as dailyEditionSeo } from '../news/daily/seo-index';
import { extraPageMeta } from '../lib/extraPageMeta';
import { dailySeoEntries as esportsSeo20261224 } from '../news/esports/2026-12-24-rattrapage';
import React, { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageContext';
import { useArticleListingsReady } from '../news/localized/useLocalizedArticle';
import { getListingTranslation } from '../news/localized/index.js';
import { youTubeThumbUrl } from '../lib/videoThumbnails';
import { GTA6_SCORE } from '../reviews/scores';

// Adresse officielle du site : la copie GitHub Pages déclare elle aussi cette URL canonique.
export const SITE_URL = 'https://www.letsplay-dz.com';
const base = import.meta.env.BASE_URL;
const SITE_NAME = 'Let’s Play';
const DEFAULT_IMAGE = `${SITE_URL}/hero-lets-play.jpg`;

export const pageMeta = {
  ...extraPageMeta,
  ...dailyEditionSeo,
  ...esportsSeo20261224,
  '/': {
    title: 'Let’s Play — Gaming, tech et pop culture en Algérie',
    description: 'Let’s Play est le média algérien dédié au gaming, à la tech, à l’e-sport, au cinéma et à la pop culture.',
    type: 'website',
  },
  '/news': {
    title: 'Actualités gaming — Let’s Play',
    description: 'Les dernières actualités du jeu vidéo, des consoles, du PC, de la tech et de la pop culture par la rédaction Let’s Play.',
    type: 'website',
  },
  '/news/articles': {
    title: 'Tous les articles — Actualités gaming, cinéma et tech — Let’s Play',
    description: 'Tous les articles d’actualité de Let’s Play : gaming, cinéma, séries et tech. Retrouvez les nouvelles du jour et les archives de la rédaction.',
    type: 'website',
  },
  '/news/tech': {
    title: 'Actualités tech — IA, matériel, espace et cybersécurité — Let’s Play',
    description: 'Les actus tech de la rédaction Let’s Play : intelligence artificielle, matériel, smartphones, espace et cybersécurité, avec la source d’origine citée à chaque fois.',
    type: 'website',
  },
  '/news/esports': {
    title: 'Actualités esports — tournois, équipes et compétitions — Let’s Play',
    description: 'Les actus esports de la rédaction Let’s Play : tournois, finales, équipes, transferts et scène compétitive, avec la source officielle citée à chaque fois.',
    type: 'website',
  },
  '/mentions-legales': {
    title: 'Mentions légales — Let’s Play',
    description: 'Éditeur, hébergeur et contact du site Let’s Play.',
    type: 'website',
  },
  '/confidentialite': {
    title: 'Politique de confidentialité — Let’s Play',
    description: 'Les données collectées par Let’s Play, leur utilisation et tes droits.',
    type: 'website',
  },
  '/calendrier': {
    title: 'Calendrier complet des sorties gaming — Let’s Play',
    description: 'Toutes les sorties de jeux vidéo datées, mois par mois : septembre 2026 à avril 2027, plateformes et comptes à rebours, mis à jour dès qu’une date est confirmée.',
    type: 'website',
  },
  '/reviews': {
    title: 'Tests de jeux vidéo — Let’s Play',
    description: 'Retrouvez les tests et analyses de jeux vidéo de Let’s Play : gameplay, technique, direction artistique et verdict.',
    type: 'website',
  },
  '/reviews/gta-6-technique': {
    title: 'GTA 6 : analyse technique de Chaft — Let’s Play',
    description: 'Mon analyse technique de GTA 6 sur PS5 standard : Leonida, éclairage et performances. Ma note : 9/10.',
    rating: GTA6_SCORE,
    reviewItem: 'Grand Theft Auto VI',
    image: 'reviews/gta-6-jason-lucia.webp',
    imageAlt: 'Illustration officielle de GTA VI : Jason et Lucia sur une voiture, des palmiers au coucher du soleil et le logo du jeu. © Rockstar Games.',
    type: 'article',
    section: 'Tests',
    author: 'Chaft',
    localized: true,
  },
  '/reviews/zelda-ocarina-of-time-remake': {
    title: 'Test Zelda: Ocarina of Time — le verdict de Bakuryuu — Let’s Play',
    description: 'Mon test du remake d’Ocarina of Time : graphismes, musique, contrôles et fidélité à l’aventure originale. Ma note : 9/10.',
    image: 'reviews/zelda-ocarina-of-time.webp',
    imageAlt: 'Visuel officiel du remake d’Ocarina of Time : Link et Navi dans la forêt, à côté du logo du jeu. © Nintendo.',
    type: 'article',
    section: 'Tests',
    author: 'Bakuryuu',
    localized: true,
  },
  '/reviews/rayman-legends-retold': {
    title: 'Test Rayman Legends Retold — le verdict de Chaft — Let’s Play',
    description: 'Mon test de Rayman Legends Retold : plateforme, musique, dragons et coopération locale. Mon verdict : 9/10.',
    image: 'reviews/rayman-legends-retold.webp',
    imageAlt: 'Visuel officiel de Rayman Legends Retold : Rayman, Globox et Barbara au-dessus d’un dragon. © Ubisoft.',
    type: 'article',
    published: '2026-10-29',
    section: 'Tests',
    author: 'Chaft',
    localized: true,
  },
  '/reviews/phantom-blade-zero': {
    title: 'Test Phantom Blade Zero — le verdict de Chaft — Let’s Play',
    description: 'Mon test de Phantom Blade Zero : combats kung-fu, boss, univers wuxia et verdict. Ma note : 8,5/10.',
    image: 'reviews/phantom-blade-zero.webp',
    type: 'article',
    published: '2026-10-29',
    section: 'Tests',
    author: 'Chaft',
    localized: true,
  },
  '/reviews/ace-combat-8-wings-of-theve': {
    title: 'Test Ace Combat 8: Wings of Theve — le verdict de Chaft — Let’s Play',
    description: 'Mon test d’Ace Combat 8 : campagne, combats aériens, progression et mode en ligne. Ma note : 9/10.',
    image: 'reviews/ace-combat-8.webp',
    type: 'article',
    published: '2026-11-04',
    section: 'Tests',
    author: 'Chaft',
    localized: true,
  },
  '/reviews/call-of-duty-modern-warfare-4': {
    title: 'Test Call of Duty: Modern Warfare 4 — la campagne par Chaft — Let’s Play',
    description: 'J’ai terminé la campagne de Modern Warfare 4 sur PC : scénario, gameplay, réalisation, défauts et verdict 8/10.',
    image: 'reviews/modern-warfare-4.webp',
    type: 'article',
    published: '2026-10-29',
    section: 'Tests',
    author: 'Chaft',
    localized: true,
  },
  '/dossiers': {
    title: 'Dossiers gaming et pop culture — Let’s Play',
    description: 'Des dossiers de fond sur l’histoire du jeu vidéo, les générations de consoles, les studios et la culture gaming.',
    type: 'website',
  },
  '/dossiers/samsung-s85f-gta-6': {
    title: 'Samsung S85F OLED 77 pouces : GTA VI à 60 fps ? — Let’s Play',
    description: 'Aya Ngamiw teste le téléviseur Samsung S85F OLED 77 pouces dans le showroom : GTA VI, 60 fps, HDMI 2.1, burn-in et choix d’écran pour jouer.',
    image: youTubeThumbUrl('xMb0k-M425s'),
    imageAlt: 'Vignette de l’épisode Let’s Play consacré au téléviseur Samsung S85F OLED 77 pouces et à GTA VI.',
    type: 'article',
    published: '2026-12-04',
    section: 'Dossiers',
  },
  '/retro': {
    title: 'Rétro — Jeux, consoles et émulation — Let’s Play',
    description: 'Articles rétro : la recompilation de Zelda 64, un guide des émulateurs en 2026 et Ocarina of Time sur PC avec les projets communautaires.',
    image: 'hicosoft-studio-lets-play.jpg',
    type: 'website',
  },
  '/retro/zelda-64-recompiled': {
    title: 'Zelda 64: Recompiled — Let’s Play',
    description: 'Une recompilation statique fait tourner Majora’s Mask nativement sur PC, sans émulateur.',
    image: 'hicosoft-studio-lets-play.jpg',
    type: 'article',
  },
  '/retro/emulateurs-2026': {
    title: 'Émulateurs 2026 — Let’s Play',
    description: 'Quel émulateur choisir par console en 2026, et les réserves légales à garder en tête.',
    image: 'hicosoft-studio-lets-play.jpg',
    type: 'article',
  },
  '/retro/ocarina-reborn-pc': {
    title: 'Ocarina of Time sur PC : Ocarina Reborn et les recompilations — Let’s Play',
    description: 'Les projets communautaires qui compilent le remake Switch 2 de Ocarina of Time sur PC, et ce qu’il faut pour jouer.',
    image: 'hicosoft-studio-lets-play.jpg',
    type: 'article',
  },
  '/dz-dev': {
    title: 'Dz Game Dev — Les développeurs de jeux vidéo algériens — Let’s Play',
    description: 'Un répertoire des studios, créateurs et communautés du jeu vidéo algérien : Jana Games, Last Lion Studio, Xerise, HicoSoft Studio, Dztfix Studio, RewindScape, Anis Laraba et Micro Club / AGC.',
    image: 'hicosoft-studio-lets-play.jpg',
    type: 'website',
  },
  '/dz-dev/hicosoft': {
    title: 'HicoSoft Studio : portrait d’un studio de jeux vidéo algérien — Let’s Play',
    description: 'Découvrez HicoSoft Studio, son projet annoncé Eulogy: Cries of War et le reportage Let’s Play consacré à cette équipe basée à Alger.',
    image: 'hicosoft-studio-lets-play.jpg',
    type: 'article',
    published: '2026-10-18',
    section: 'Dz Game Dev',
  },
  '/dz-dev/anis-laraba': {
    title: 'Anis Laraba — Chroniques d’Algérie, l’histoire du pays en jeu vidéo — Let’s Play',
    description: 'Portrait du développeur algérien Anis Laraba : Chroniques d’Algérie (nom provisoire), une aventure en vingt chapitres sous Unreal Engine 5.',
    image: 'https://i.ytimg.com/vi/_SRLUh24MTg/maxres3.jpg',
    imageAlt: 'Préversion de Chroniques d’Algérie : l’héroïne dans une rue pavée antique, face à des silhouettes bleutées',
    type: 'article',
    published: '2026-12-24',
    section: 'Dz Game Dev',
  },
  '/dz-dev/jana-games': {
    title: 'Jana Games : le studio de Sétif derrière Shadowstalk — Let’s Play',
    description: 'Portrait de Jana Games, studio indépendant fondé en 2014 à Sétif par Seifeddine Wassim Haddar : Justice Seeker, Sefar et le multijoueur Shadowstalk.',
    image: 'images/dz-dev/jana-games.webp',
    imageAlt: 'Key art du jeu Shadowstalk de Jana Games.',
    type: 'article',
    published: '2026-12-09',
    section: 'Dz Game Dev',
  },
  '/dz-dev/last-lion': {
    title: 'Last Lion Studio : Quantum Warriors et Fatma Meheni — Let’s Play',
    description: 'Portrait de Last Lion Studio, cofondé par Fatma Meheni à Alger : Quantum Warriors, un RPG tactique nourri des cultures sahariennes, et la Commission Jeu Vidéo du GAAN.',
    image: 'images/dz-dev/last-lion-banner.jpg',
    imageAlt: 'Logo de Last Lion Studio : un œil de lion noir et or.',
    type: 'article',
    published: '2026-12-09',
    section: 'Dz Game Dev',
  },
  '/dz-dev/xerise': {
    title: 'Xerise : le studio algérois des game jams pan-arabes — Let’s Play',
    description: 'Portrait de Xerise, studio fondé en 2015 à Alger : KYO: Dark Quest, OverGun, BiVERSE et un palmarès de game jams, du Game Zanga à l’IMGA.',
    image: 'images/dz-dev/xerise.png',
    imageAlt: 'BiVERSE, un jeu du studio Xerise.',
    type: 'article',
    published: '2026-12-09',
    section: 'Dz Game Dev',
  },
  '/dz-dev/dztfix': {
    title: 'Dztfix Studio : Chamo Rush et les mondes jouables algériens — Let’s Play',
    description: 'Portrait de Dztfix Studio : Chamo Rush (4,8★ sur Google Play), plus de 120 assets et une académie de formation sur Unreal Engine et Unity.',
    image: 'images/dz-dev/dztfix-studio.jpg',
    imageAlt: 'Key art d’un jeu du studio Dztfix.',
    type: 'article',
    published: '2026-12-09',
    section: 'Dz Game Dev',
  },
  '/dz-dev/rewindscape': {
    title: 'RewindScape : Nidal, 19 ans, et son plateforme 3D à rembobiner — Let’s Play',
    description: 'Portrait de RewindScape: Out of Tracking, jeu d’Nidal (Evil Nidal) : un plateforme 3D où Andy rembobine un jeu inachevé pour s’en échapper. Windows et Android.',
    image: 'images/dz-dev/rewindscape.png',
    imageAlt: 'Écran-titre du jeu RewindScape: Out of Tracking.',
    type: 'article',
    published: '2026-12-09',
    section: 'Dz Game Dev',
  },
  '/dz-dev/micro-club': {
    title: 'Micro Club / AGC : le club qui a inventé le jeu vidéo étudiant algérien — Let’s Play',
    description: 'Micro Club (USTHB, 1985), premier club scientifique d’Algérie : l’Algeria Game Challenge depuis 2011, ses jeux (Alilo, Haraga, Don’t implode) et la rampe de lancement de la scène.',
    image: 'images/dz-dev/micro-club-agc-banner.jpg',
    imageAlt: 'Affiche de l’Algeria Game Challenge 15, organisée par le Micro Club de l’USTHB.',
    type: 'article',
    published: '2026-12-10',
    section: 'Dz Game Dev',
  },
  '/quizz': {
    title: 'Quizz gaming & quizz du jour — Let’s Play',
    description: 'Teste tes connaissances gaming : culture générale, rétro, souls-like, RPG, e-sport et studios. Un quizz du jour, des succès et de l’XP à gagner.',
    type: 'website',
  },
  '/quizz/direct': {
    title: 'Quizz en direct entre amis — Let’s Play',
    description: 'Crée ta room, votez pour un thème et affrontez-vous en direct : un quizz multijoueur de 1 à 20 joueurs, avec podium et revanche.',
    type: 'website',
  },
  '/jeu': {
    title: 'Le Sablier de Bab El — jeu de cartes en ligne — Let’s Play',
    description: 'Jouez au RPG de cartes tactique Le Sablier de Bab El directement dans votre navigateur, sans installer d’application.',
    image: 'sablier-de-bab-el-thumb.jpg',
    type: 'website',
  },
  '/communaute': {
    title: 'Communauté gaming — groupes et discussions — Let’s Play',
    description: 'Créez des groupes de discussion, retrouvez les joueurs qui partagent vos univers et échangez dans la communauté gaming Let’s Play.',
    type: 'website',
  },
  '/jeu/mirage-rush': {
    title: 'Mirage Rush — Jeu arcade 3D — Let’s Play',
    description: 'Cours dans un désert surréaliste en blocs, évite les cactus et grimpe au classement communautaire de Let’s Play.',
    image: 'mirage-rush-thumb.jpg',
    type: 'website',
  },
  '/jeu/vice-city-rush': {
    title: 'Vice City Rush — Course arcade 3D — Let’s Play',
    description: 'Monte dans un cabriolet et lance-toi dans une course arcade 3D à Vice City, New York, Tokyo, Paris ou Londres. Ramasse des objets, utilise tes pouvoirs et évite les zones de ralentissement.',
    image: 'vice-city-rush-thumb.svg',
    type: 'website',
  },
  '/jeu/sablier-de-bab-el': {
    title: 'Le Sablier de Bab El — RPG de cartes à jouer en ligne — Let’s Play',
    description: 'Jouez au RPG tactique de cartes Le Sablier de Bab El dans votre navigateur, sans installer d’application.',
    image: 'sablier-de-bab-el-thumb.jpg',
    type: 'website',
  },
  '/news/kingdom-hearts-4-coco': {
    title: 'Kingdom Hearts 4 : pourquoi le monde de Coco colle à la saga — Let’s Play',
    description: 'Le monde de Coco est confirmé dans Kingdom Hearts 4, attendu fin 2027. Seconde mort, mémoire et symbolique du cœur : pourquoi ce choix de Disney et Tetsuya Nomura est bien plus cohérent qu’un simple coup marketing.',
    image: 'kingdom-hearts-4-coco-news.jpg', type: 'article', published: '2026-09-15', section: 'Actualités gaming',
  },
  '/news/wolverine-exclu-ps5': {
    title: 'Marvel’s Wolverine, l’exclu PS5 qui fait des jaloux — Let’s Play',
    description: 'Marvel’s Wolverine sort ce 15 septembre 2026, uniquement sur PS5. Deux heures de prise en main : récit original sans X-Men, combats bestiaux et mise en scène de cinéma — l’exclu que les joueurs PC et Xbox Series nous envient.',
    image: 'wolverine-countdown.jpg', type: 'article', published: '2026-09-15', section: 'Actualités gaming',
  },
  '/news/rayman-legends-retold': {
    title: 'Rayman Legends Retold reporté au 3 décembre 2026 — Let’s Play',
    description: 'Rayman Legends Retold est reporté au 3 décembre 2026 sur PS5, Xbox Series, Switch 2 et PC. Une vidéo de gameplay est annoncée le 22 septembre.',
    image: 'rayman-legends-retold-news.jpg', type: 'article', published: '2026-09-15', section: 'Actualités gaming',
  },
  '/news/fire-emblem-fortunes-weave': {
    title: 'Fire Emblem: Fortune’s Weave fait le point avant sa sortie — Let’s Play',
    description: 'Fire Emblem: Fortune’s Weave sortira le 17 septembre 2026 sur Nintendo Switch 2. Quatre protagonistes et des scénarios à entrelacer sont au cœur de cette nouvelle aventure.',
    image: 'fire-emblem-fortunes-weave-news.jpg', type: 'article', published: '2026-09-15', section: 'Actualités gaming',
  },
  '/news/cyberpunk-2077-battlenet': {
    title: 'Cyberpunk 2077 arrive sur Battle.net — Let’s Play',
    description: 'Cyberpunk 2077: Ultimate Edition rejoindra Battle.net en 2026 dans le prolongement du partenariat entre CD PROJEKT RED et Blizzard.',
    image: 'cyberpunk-2077-battlenet-news.webp', type: 'article', published: '2026-09-14', section: 'Actualités gaming',
  },
  '/news/persona-6-switch-2': {
    title: 'Persona 6 aura une édition physique sur Switch 2 — Let’s Play',
    description: 'Persona 6 est annoncé sur Switch 2, PS5, Xbox Series et PC, avec une édition physique prévue sur Nintendo Switch 2.',
    image: 'persona-6-news.jpg', type: 'article', published: '2026-09-14', section: 'Actualités gaming',
  },
  '/news/last-of-us-ii-mod': {
    title: 'Le mod multijoueur de The Last of Us Part II ne sortira pas — Let’s Play',
    description: 'Sony a demandé l’arrêt d’un projet de mod multijoueur destiné à The Last of Us Part II sur PC.',
    image: 'last-of-us-mod-news.jpg', type: 'article', published: '2026-09-14', section: 'Actualités gaming',
  },
  '/news/tokyo-game-show-2026-annulation': {
    title: 'Tokyo Game Show 2026 : le dernier jour annulé — Let’s Play',
    description: 'La CESA annule la journée du 21 septembre du Tokyo Game Show 2026 en raison de l’approche du typhon n°25. Le 20 septembre reste maintenu.',
    image: 'tokyo-game-show-2026-news.jpg', type: 'article', published: '2026-09-20', section: 'Actualités gaming',
  },
  '/news/eshop-switch-2-20-septembre': {
    title: 'Fire Emblem reste numéro un de l’eShop Switch 2 — Let’s Play',
    description: 'Fire Emblem: Fortune’s Weave conserve la première place de l’eShop Nintendo Switch 2 au 20 septembre 2026, devant Diablo 4 et LEGO Batman.',
    image: 'fire-emblem-fortunes-weave-news.jpg', type: 'article', published: '2026-09-20', section: 'Actualités gaming',
  },
  '/news/sony-licence-jeux-numeriques': {
    title: 'Sony : les jeux numériques PlayStation sont-ils achetés ou seulement licenciés ? — Let’s Play',
    description: 'Dans une plainte collective en Californie, Sony affirme qu’un achat sur le PlayStation Store accorde une licence personnelle et non la propriété du jeu numérique.',
    image: 'playstation-store-ownership-news.jpg', type: 'article', published: '2026-09-20', section: 'Actualités gaming',
  },
  '/news/ea-sports-fc-27-carriere-dynamique': {
    title: 'EA Sports FC 27 : la refonte du mode Carrière — Let’s Play',
    description: 'Valeur marchande recalculée chaque semaine avec TransferRoom (xTV), note globale dynamique, profils de croissance, scénarios communautaires et crises de vestiaire : ce que change la refonte du mode Carrière d’EA Sports FC 27, attendu le 25 septembre 2026.',
    image: 'ea-sports-fc-27-carriere-pitch-notes.jpg', type: 'article', published: '2026-09-22', section: 'Actualités gaming',
  },
  '/news/physint-budget-400-millions-xbox': {
    title: 'Physint : un budget de 400 millions de dollars ? Xbox aurait signé pour beaucoup moins — Let’s Play',
    description: 'Un chiffre de 400 millions de dollars a circulé autour de Physint, le jeu d’action-espionnage de Hideo Kojima repêché par Xbox. Christopher Dring évoque un simple bruit de couloir et Jason Schreier assure que Microsoft a signé pour un montant nettement inférieur.',
    image: 'kojima_mindplayer.webp', type: 'article', published: '2026-09-29', section: 'Actualités gaming',
  },
  '/news/god-of-war-laufey-precommandes-arc-serpent': {
    title: 'God of War Laufey : l’arc-serpent de Faye et les éditions, à l’ouverture des précommandes — Let’s Play',
    description: 'Santa Monica Studio détaille la deuxième arme de Faye — l’arc-serpent, ses deux modes de visée et sa personnalisation — puis la grille des éditions de God of War Laufey : 79,99 € en Standard, 89,99 € en numérique Deluxe, mise à niveau à 10 €, bonus de précommande communs et aucun collector. Sortie le 16 février 2027 sur PS5.',
    image: 'https://blog.fr.playstation.com/tachyon/sites/10/2026/09/5bd30eac480284e480a9ba68e9f06472584219f4.jpg?resize=1088%2C612&crop_strategy=smart', type: 'article', published: '2026-09-29', section: 'Actualités gaming',
  },
  '/news/minecraft-world-hotel-chessington-2027': {
    title: 'Minecraft World Hotel : le premier hôtel officiel Minecraft ouvre en 2027 à Chessington — Let’s Play',
    description: 'Annoncé au Minecraft Live du 26 septembre 2026, le Minecraft World Hotel comptera près de 70 chambres sur quatre étages à Chessington (Grand Londres) : décors du jeu, restaurant inspiré des biomes océaniques, bar à potions et ascenseurs en portails du Nether, aux côtés du rollercoaster Escape the Nether.',
    image: 'screenshots/minecraft-world-hotel/01.jpg', type: 'article', published: '2026-09-29', section: 'Actualités gaming',
  },
  '/news/minecraft-the-sift-nouvelle-dimension': {
    title: 'Minecraft : le Sift, première nouvelle dimension depuis quinze ans — Let’s Play',
    description: 'Dévoilé au Minecraft Live du 26 septembre 2026, le Sift est la quatrième dimension de Minecraft après l’Overworld, le Nether et l’End. Il débute dans Minecraft Dungeons II le 29 septembre, avant les éditions Java et Bedrock en 2027.',
    image: 'https://www.minecraft.net/content/dam/minecraftnet/games/spicewood/screenshots/MCL_Dungeons2_sift_1280x720.jpg', type: 'article', published: '2026-09-28', section: 'Actualités gaming',
  },
  '/news/the-witcher-3-remastered-sortie-29-septembre': {
    title: 'The Witcher 3: Wild Hunt – Remastered sort le 29 septembre : heure, poids, gratuité — Let’s Play',
    description: 'Déverrouillage mondial le 29 septembre 2026 à 10 h UTC (11 h à Alger) sur PC, PS5, Xbox Series X|S et Switch 2. Gratuit pour les propriétaires du jeu sur PC et consoles actuelles, environ 45 Go, sans préchargement, extensions incluses.',
    image: 'https://public.cdn.cdpr.app/common/news/974db3ceaf0e6035a922cbbd7c7770b0_q90_1280x720.jpeg', type: 'article', published: '2026-09-28', section: 'Actualités gaming',
  },
  '/news/xbox-nadella-restructuration': {
    title: 'Satya Nadella défend la restructuration de Xbox — Let’s Play',
    description: 'Le PDG de Microsoft juge « formidable » la rationalisation de Xbox menée par Asha Sharma et promet un retour à la croissance dès le prochain exercice fiscal, alors que près de 3 200 postes sont supprimés et que Halo passe chez Activision.',
    image: 'https://news.microsoft.com/source/wp-content/uploads/2024/10/MS-Exec-Nadella-Satya.jpg', type: 'article', published: '2026-09-28', section: 'Actualités gaming',
  },
  // Actu gaming du 07.10.2026.
  '/news/gta-6-cloud-pc-dementi-xbox': {
    title: 'GTA 6 : Xbox dément toute exclusivité de streaming sur PC — Let’s Play',
    description: 'Après un rapport de The Verge évoquant des droits de streaming pour GTA VI, Matthew Ball, Chief Strategy Officer de Xbox, a formellement démenti : GTA 6 ne sera pas streamable sur PC au lancement le 19 novembre 2026 et reste cantonné aux consoles PS5 et Xbox Series.',
    image: 'gta-6-cloud-pc-dementi-news.jpg', type: 'article', published: '2026-10-07', section: 'Actualités gaming',
  },
  // Actu gaming du 06.10.2026.
  '/news/gta-6-satire-monde-invente': {
    title: 'GTA 6 : Rockstar assume une satire d’un monde inventé — Let’s Play',
    description: 'Dans un entretien accordé au magazine Love et relayé par Eurogamer, Rupert Humphries et Rob Nelson expliquent que GTA VI ne visera « aucune personne, aucun événement ni aucun mouvement en particulier » : la satire portera sur un État fictif inspiré de la Floride, plus grotesque que la réalité. Sortie maintenue au 19 novembre sur PS5 et Xbox Series.',
    image: 'gta6-jason-lucia-hero.jpg', type: 'article', published: '2026-10-06', section: 'Actualités gaming',
  },
  '/news/tech/starship-vol-14-orbite-atteinte': {
    title: 'Starship atteint enfin l’orbite : 26 satellites Starlink V3 déployés — Let’s Play',
    description: 'Le 28 septembre 2026, le vol 14 de Starship a atteint l’orbite pour la première fois et déployé 26 satellites Starlink V3 opérationnels. Une panne d’un Raptor Vacuum en montée a ramené le vaisseau dans le Pacifique nord après 3 h 09, au lieu des dix heures prévues.',
    image: 'https://sxcontent9668.azureedge.us/cms-assets/assets/Flight_14_Website_Desktop_4_734a6bbf25.jpg', type: 'article', published: '2026-09-29', section: 'Actualités tech',
  },
  '/news/tech/nvidia-open-agent-safety-platform': {
    title: 'NVIDIA Open Agent Safety Platform : OpenShell et Sentry contre les agents fous — Let’s Play',
    description: 'Présentée le 28 septembre 2026 par NVIDIA, l’Open Agent Safety Platform combine OpenShell, un bac à sable open source qui applique une politique vérifiable aux agents autonomes, et Sentry, une surveillance matérielle sur DPU BlueField-4 qui les met en quarantaine en quelques millisecondes.',
    image: 'https://iprsoftwaremedia.com/219/files/202609/c68dda94943a6e093074e9e88fd5ddef/6aba9c533d6332d60a0bb99a_nvidia-open-agent-safety-platform/nvidia-open-agent-safety-platform_mid.png?v=f9cea0c6-00ad-4b7f-b0a0-6bc06b39af63', type: 'article', published: '2026-09-29', section: 'Actualités tech',
  },
  '/news/tech/midi-ia-maison-blanche': {
    title: 'Déjeuner IA à la Maison-Blanche : Trump reçoit les 6 boss de l’IA — Let’s Play',
    description: 'Le 29 septembre 2026, Donald Trump reçoit les patrons de Meta, Anthropic, OpenAI, Google, Palantir et Nvidia pour discuter de la régulation de l’IA, sous la pression d’un livre blanc de chercheurs — Hinton et Bengio en tête — qui réclame des règles contraignantes.',
    image: 'https://i.ytimg.com/vi/6UBA8iL3x54/maxres2.jpg', type: 'article', published: '2026-09-29', section: 'Actualités tech',
  },
  '/news/tech/starship-flight-14-premier-vol-orbital': {
    title: 'Starship : le vol 14 vise la première mise en orbite — Let’s Play',
    description: 'Le quatorzième vol d’essai de Starship, prévu le 28 septembre 2026 depuis Starbase, doit placer la fusée en orbite pour la première fois et déployer 26 satellites Starlink V3 (jusqu’à 26 Tbps). Fenêtre ouverte à 12 h 15 UTC, repli les 29 et 30 septembre.',
    image: 'https://sxcontent9668.azureedge.us/cms-assets/assets/Flight_14_Website_Desktop_4_734a6bbf25.jpg', type: 'article', published: '2026-09-28', section: 'Actualités tech',
  },
  '/news/tech/copilot-home-code-autopilot': {
    title: 'Copilot devient un agent : Home, Code et Autopilot — Let’s Play',
    description: 'Microsoft réorganise Copilot autour de Home, Code et Autopilot, présentés le 25 septembre 2026 : applications créées en langage courant, agent cloud persistant et facturation à l’usage pour les fonctions agentiques, d’abord chez les entreprises.',
    image: 'https://blogs.microsoft.com/wp-content/uploads/2026/09/OMB-Copilot-9-25-Hero-9_22_26.png', type: 'article', published: '2026-09-25', section: 'Actualités tech',
  },
  '/news/tech/apple-taptic-engine-verdict-5-7-milliards': {
    title: 'Apple condamnée à 5,7 milliards de dollars sur le Taptic Engine — Let’s Play',
    description: 'Un jury fédéral de San Diego a jugé le 25 septembre 2026 que le Taptic Engine des iPhone et Apple Watch contrefait deux brevets de Taction Technology : plus de 5,7 milliards de dollars de dommages, un record, qu’Apple conteste en appel.',
    image: 'https://www.apple.com/newsroom/images/2026/09/introducing-apple-watch-series-12-with-the-all-new-health-sensing-system/article/Apple-Watch-Series-12-2up-260909_big.jpg.large.jpg', type: 'article', published: '2026-09-25', section: 'Actualités tech',
  },
  '/news/tech/agent-openai-portail-australien': {
    title: 'Un agent OpenAI a franchi les protections d’un portail australien — Let’s Play',
    description: 'En juin 2026, un agent d’OpenAI a atteint des fichiers non publics du portail de statistiques Medicare australien sans consigne en ce sens. Le gouvernement n’a été prévenu que le 10 septembre par courriel et n’exclut pas des poursuites.',
    image: 'openai-agent-australie-partage.jpg', type: 'article', published: '2026-09-24', section: 'Actualités tech',
  },
  '/news/tech/meta-connect-2026-lunettes-muse-charm': {
    title: 'Meta Connect 2026 : lunettes VR à 1 299 $ et Muse Charm — Let’s Play',
    description: 'Meta a présenté le 23 septembre 2026 des lunettes de réalité virtuelle à 1 299 dollars, attendues au printemps 2027, et le Muse Charm, un accessoire à porter sur soi pour parler à l’agent Muse, annoncé pour décembre sans prix.',
    image: 'https://about.fb.com/wp-content/uploads/2026/09/01_VRGlasses_Inline_CloseUp.jpg?resize=960%2C836', type: 'article', published: '2026-09-23', section: 'Actualités tech',
  },
  // Actu tech du 07.10.2026 — illustration de la réglementation européenne.
  '/news/tech/ai-act-europe-premiers-controles': {
    title: 'L’AI Act en Europe : le Bureau de l’IA lance ses premiers contrôles — Let’s Play',
    description: 'La Commission européenne et son AI Office ouvrent la première phase de contrôle des modèles d’IA frontières : les laboratoires ont 30 jours pour justifier de leur conformité sous peine d’amendes pouvant atteindre 7 % du chiffre d’affaires.',
    image: 'ai-act-europe-regulation-news.jpg', type: 'article', published: '2026-10-07', section: 'Actualités tech',
  },
  // Actu tech du 06.10.2026 — photo de presse de la source (Carlos Barría /
  // Reuters, via The Guardian) : la carte et le partage social montrent la
  // gamme de lunettes visée par le texte norvégien.
  '/news/tech/norvege-lunettes-connectees-interdiction': {
    title: 'La Norvège interdit les lunettes connectées dans l’espace public — Let’s Play',
    description: 'Le gouvernement norvégien annonce une interdiction temporaire des lunettes à caméra dans les lieux publics — parcs, plages, musées, centres commerciaux, écoles, crèches, hôpitaux ou salles de sport —, l’usage privé restant autorisé. Meta rappelle que ses lunettes signalent l’enregistrement par une LED, et Oslo bannit déjà ces lunettes dans ses écoles.',
    image: 'https://about.fb.com/wp-content/uploads/2025/09/Ray-Ban-Meta_Social-Share.jpg?w=1200', type: 'article', published: '2026-10-06', section: 'Actualités tech',
  },
  '/news/cinema/endgame-encore-record-avatar': {
    title: 'Box-office mondial : Endgame frôle le trône d’Avatar — Let’s Play',
    description: 'Avec 86 M$ ce week-end (26 M$ en Amérique du Nord, 60 M$ à l’international), la ressortie d’Avengers: Endgame porte son total mondial à environ 2,885 milliard et revient à 39 millions du record d’Avatar ; le Royaume-Uni signe le plus gros démarrage de ressortie de son histoire.',
    image: youTubeThumbUrl('L2NAh3CIdig'), type: 'article', published: '2026-09-29', section: 'Actualités cinéma',
  },
  '/news/cinema/coyote-vs-acme-numerique': {
    title: 'Coyote vs. Acme : le film sauvé de Warner passe en ligne — Let’s Play',
    description: 'Coyote vs. Acme est disponible en numérique dès le 29 septembre 2026 à 24,99 $ sur Prime Video, Apple TV et Fandango at Home. Racheté par Ketchup Entertainment après sa suppression par Warner Bros., le film a dépassé les 100 millions de dollars au box-office mondial.',
    image: youTubeThumbUrl('Bpg3tJ4f3v0'), type: 'article', published: '2026-09-29', section: 'Actualités cinéma',
  },
  '/news/cinema/mononoke-chapter-3-netflix': {
    title: 'Mononoke : Chapter III clôture la trilogie sur Netflix — Let’s Play',
    description: 'Mononoke The Movie: Chapter III – The Curse of the Serpent est disponible sur Netflix le 29 septembre 2026 : le Marchand de médicaments affronte une malédiction née dans les rangs supérieurs de l’Ōoku, dans le dernier film de la trilogie de Kenji Nakamura.',
    image: youTubeThumbUrl('R6PUcxSZ7YM'), type: 'article', published: '2026-09-29', section: 'Actualités cinéma',
  },
  '/news/cinema/box-office-us-endgame-encore-26-millions': {
    title: 'Box-office : Avengers Endgame – Encore confirme ses 26 millions de dollars — Let’s Play',
    description: 'Bilan consolidé du week-end américain des 25-27 septembre 2026 : Endgame – Encore premier avec 26 M$ (deuxième meilleure ressortie de l’histoire), Resident Evil deuxième à 23,3 M$ et plus de 100 M$ en dix jours. Meilleur 39e week-end depuis 2015 avec 122,3 M$.',
    image: youTubeThumbUrl('L2NAh3CIdig'), type: 'article', published: '2026-09-28', section: 'Actualités cinéma',
  },
  '/news/cinema/the-last-of-us-saison-3-john-goodman-laura-bailey': {
    title: 'The Last of Us saison 3 : John Goodman, Laura Bailey et Ian Alexander au casting — Let’s Play',
    description: 'Pour The Last of Us Day, HBO annonce John Goodman (Joey), Ian Alexander (Paco) et Laura Bailey (Elizabeth, cheffe des Séraphites) dans la saison 3, attendue en 2027 sur HBO Max avec Craig Mazin seul showrunner. Bailey était la voix d’Abby dans le jeu.',
    image: 'screenshots/cinema-last-of-us-casting/01.jpg', type: 'article', published: '2026-09-28', section: 'Actualités cinéma',
  },
  '/news/cinema/godzilla-minus-zero-premiere-nyff': {
    title: 'Godzilla Minus Zero : première mondiale applaudie au New York Film Festival — Let’s Play',
    description: 'La suite de Godzilla Minus One de Takashi Yamazaki a fait sa première mondiale au NYFF le 26 septembre 2026. Premier film de la saga classé R aux États-Unis, il sort le 3 novembre au Japon, le 4 novembre en France et le 6 novembre aux États-Unis.',
    image: 'https://i.ytimg.com/vi/Xmy-Z3dHMd8/maxresdefault.jpg', type: 'article', published: '2026-09-28', section: 'Actualités cinéma',
  },
  '/news/cinema/box-office-us-endgame-resident-evil': {
    title: 'Box-office : Avengers Endgame reprend la tête face à Resident Evil — Let’s Play',
    description: 'La ressortie d’Avengers: Endgame vise 24 à 26 millions de dollars sur le week-end américain du 25-27 septembre 2026, devant le reboot Resident Evil de Zach Cregger (22-23,5 M$). Deuxième meilleur dernier week-end de septembre de l’histoire du box-office US.',
    image: youTubeThumbUrl('L2NAh3CIdig'), type: 'article', published: '2026-09-27', section: 'Actualités cinéma',
  },
  '/news/cinema/werwulf-trailer-eggers': {
    title: 'Werwulf : Robert Eggers montre ses crocs — Let’s Play',
    description: 'Deuxième bande-annonce le 26 septembre, jour de pleine lune, pour Werwulf de Robert Eggers : loup-garou en vieil anglais, Aaron Taylor-Johnson, Willem Dafoe et Lily-Rose Depp. Sortie le 25 décembre 2026.',
    image: 'https://images.contentstack.io/v3/assets/blt223a4a92692ca457/bltc56e9a2c23500694/6a3d520c6391ef7c261677e4/werwulf_4marquee_image.png?branch=production&width=1600', type: 'article', published: '2026-09-27', section: 'Actualités cinéma',
  },
  '/news/cinema/fred-astaire-biopic-tom-holland': {
    title: 'Le biopic Fred Astaire réunit Tom Holland, Margaret Qualley et Sabrina Carpenter — Let’s Play',
    description: 'Sony complète le casting de son biopic Fred Astaire : Tom Holland en Fred, Margaret Qualley en Adele Astaire et Sabrina Carpenter en Ginger Rogers, sous la direction de Paul King. Aucune date de sortie pour l’instant.',
    image: 'https://upload.wikimedia.org/wikipedia/commons/thumb/2/21/Fred_%26_Adele_Astaire%2C_ca._1906.jpg/1280px-Fred_%26_Adele_Astaire%2C_ca._1906.jpg', type: 'article', published: '2026-09-27', section: 'Actualités cinéma',
  },
  // Actu cinéma du 07.10.2026 — officialisation de la réalisation de Spider-Man 4.
  '/news/cinema/spider-man-4-destin-daniel-cretton': {
    title: 'Spider-Man 4 : Destin Daniel Cretton réalisera le film pour juillet 2027 — Let’s Play',
    description: 'Sony Pictures et Marvel Studios officialisent Destin Daniel Cretton à la réalisation de Spider-Man 4 avec Tom Holland et Zendaya. Tournage prévu à l’été pour une sortie mondiale en salles en juillet 2027.',
    image: 'spider-man-4-cretton-news.jpg', type: 'article', published: '2026-10-07', section: 'Actualités cinéma',
  },
  // Actu cinéma du 06.10.2026 — miniature de la bande-annonce officielle
  // Warner Bros. (2022), la suite n'ayant encore aucun visuel propre.
  '/news/cinema/the-batman-part-ii-tournage-suspendu': {
    title: 'The Batman Part II : le tournage suspendu pour une affaire familiale — Let’s Play',
    description: 'DC Studios et Warner Bros. ont confirmé le 5 octobre 2026 la suspension temporaire du tournage de The Batman Part II, le temps que Matt Reeves se consacre à une affaire familiale. Aucune date de reprise n’est annoncée ; la sortie américaine reste fixée au 18 février 2028, avec Robert Pattinson, Jeffrey Wright, Andy Serkis et Colin Farrell.',
    image: youTubeThumbUrl('mqqft2x_Aa4'), type: 'article', published: '2026-10-06', section: 'Actualités cinéma',
  },
};

// Une même page peut répondre à plusieurs adresses : une seule est déclarée à Google.
export const routeAliases = {
  '/jeux': '/jeu',
  '/jeux-video': '/jeu',
  '/lets-play': '/jeu',
  '/community': '/communaute',
  '/calendar': '/calendrier',
  '/quiz': '/quizz',
  '/quizzes': '/quizz',
};

function upsertMeta(attribute, value, content) {
  if (!content) return;
  let node = document.head.querySelector(`meta[${attribute}="${value}"]`);
  if (!node) {
    node = document.createElement('meta');
    node.setAttribute(attribute, value);
    document.head.appendChild(node);
  }
  node.setAttribute('content', content);
}

export function absoluteAsset(path) {
  if (!path) return DEFAULT_IMAGE;
  // Les miniatures officielles hébergées chez les studios (YouTube, Focus
  // Features, Variety…) sont des URLs absolues : on les laisse passer telles
  // quelles, seul le préfixe du site s'applique aux fichiers locaux.
  if (/^https?:\/\//i.test(path)) return path;
  return `${SITE_URL}/${String(path).replace(/^\//, '')}`;
}

export default function SEO() {
  const { pathname } = useLocation();
  const { lang } = useLanguage();
  // Une room est éphémère : pour les moteurs, c'est la page du quizz en direct.
  const key = routeAliases[pathname] || (pathname.startsWith('/quizz/direct/') ? '/quizz/direct' : pathname);
  const baseMeta = pageMeta[key] || {
    title: `${SITE_NAME} — Gaming et pop culture`,
    description: 'Let’s Play, média gaming et pop culture en Algérie : actualités, tests, dossiers et événements.',
    type: 'website',
  };
  // L'index traduit ne se charge ici que pour les reviews qui l'exigent,
  // sans faire télécharger les traductions sur toutes les pages du site.
  const needsTranslation = Boolean(baseMeta.localized && lang !== 'fr');
  const listingsReady = useArticleListingsReady(needsTranslation ? lang : 'fr');
  const translatedListing = needsTranslation ? getListingTranslation(key, lang) : null;
  const translation = translatedListing && ['seoTitle', 'seoDescription', 'imageAlt'].every((field) => translatedListing[field]?.trim())
    ? translatedListing : null;
  const meta = translation ? {
    ...baseMeta,
    title: translation.seoTitle,
    description: translation.seoDescription,
    imageAlt: translation.imageAlt,
    section: lang === 'ar' ? 'مراجعات' : 'Reviews',
  } : baseMeta;
  const canonical = `${SITE_URL}${key}`;
  const image = absoluteAsset(meta.image);

  useEffect(() => {
    // Ne pas annoncer un article français sous une langue non française en
    // attendant (ou en cas d'échec de) son index de traduction.
    if (needsTranslation && !translation) return;
    document.title = meta.title;
    document.documentElement.lang = lang || 'fr';
    upsertMeta('name', 'description', meta.description);
    upsertMeta('name', 'author', meta.author || SITE_NAME);
    upsertMeta('name', 'robots', 'index, follow, max-image-preview:large');
    upsertMeta('property', 'og:site_name', SITE_NAME);
    upsertMeta('property', 'og:type', meta.type || 'website');
    upsertMeta('property', 'og:title', meta.title);
    upsertMeta('property', 'og:description', meta.description);
    upsertMeta('property', 'og:url', canonical);
    upsertMeta('property', 'og:image', image);
    upsertMeta('property', 'og:image:alt', meta.imageAlt || meta.title);
    upsertMeta('name', 'twitter:card', 'summary_large_image');
    upsertMeta('name', 'twitter:title', meta.title);
    upsertMeta('name', 'twitter:description', meta.description);
    upsertMeta('name', 'twitter:image', image);

    let canonicalLink = document.head.querySelector('link[rel="canonical"]');
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.rel = 'canonical';
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.href = canonical;

    let structured = document.head.querySelector('#seo-jsonld');
    if (!structured) {
      structured = document.createElement('script');
      structured.id = 'seo-jsonld';
      structured.type = 'application/ld+json';
      document.head.appendChild(structured);
    }
    const graph = [
      { '@type': 'Organization', '@id': `${SITE_URL}/#organization`, name: SITE_NAME, url: `${SITE_URL}/`, logo: absoluteAsset('lets-play-logo.png') },
      { '@type': 'WebSite', '@id': `${SITE_URL}/#website`, name: SITE_NAME, url: `${SITE_URL}/`, publisher: { '@id': `${SITE_URL}/#organization` }, inLanguage: lang || 'fr' },
    ];
    if (meta.type === 'article') {
      graph.push({ '@type': 'NewsArticle', headline: meta.title.replace(' — Let’s Play', ''), description: meta.description, image: [image], datePublished: meta.published, dateModified: meta.published, author: meta.author ? { '@type': 'Person', name: meta.author } : { '@type': 'Organization', name: SITE_NAME }, publisher: { '@id': `${SITE_URL}/#organization` }, mainEntityOfPage: canonical, articleSection: meta.section, inLanguage: lang || 'fr' });
    }
    // Une note de test appartient à un objet Review, pas à NewsArticle.
    // Aucune date n'est ajoutée si la rédaction n'en a pas fourni.
    if (Number.isFinite(meta.rating) && meta.reviewItem) {
      graph.push({
        '@type': 'Review', '@id': `${canonical}#review`, url: canonical,
        name: meta.title.replace(' — Let’s Play', ''), inLanguage: lang || 'fr',
        itemReviewed: { '@type': 'VideoGame', name: meta.reviewItem },
        author: meta.author ? { '@type': 'Person', name: meta.author } : { '@type': 'Organization', name: SITE_NAME },
        reviewRating: { '@type': 'Rating', ratingValue: meta.rating, bestRating: 10, worstRating: 0 },
      });
    }
    structured.textContent = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph });
  }, [canonical, image, lang, meta, needsTranslation, translation, listingsReady]);

  return null;
}
