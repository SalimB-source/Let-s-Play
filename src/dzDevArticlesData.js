/*
 * Portraits « Dz Game Dev » — données éditoriaux des articles.
 *
 * Une seule source de vérité pour le générique `DzDevArticle` : contenu,
 * numérotation, voisins (portrait précédent/suivant) et chemins. Le portrait
 * HicoSoft reste une page sur mesure (`DzDevHicosoft.jsx`) mais figure dans
 * l’ordre et les métadonnées pour la navigation.
 *
 * Tous les faits proviennent de sources publiques citées dans les articles
 * (sites des studios, L’Expression, Games Industry Africa, itch.io, Google
 * Play…) — aucune citation inventée.
 */

export const DZ_DEV_ARTICLE_ORDER = ['hicosoft', 'jana-games', 'last-lion', 'xerise', 'dztfix', 'rewindscape', 'micro-club', 'anis-laraba'];

export const DZ_DEV_ARTICLE_META = {
  hicosoft: { num: '01', label: 'HicoSoft Studio', path: '/dz-dev/hicosoft' },
  'jana-games': { num: '02', label: 'Jana Games', path: '/dz-dev/jana-games' },
  'last-lion': { num: '03', label: 'Last Lion Studio', path: '/dz-dev/last-lion' },
  xerise: { num: '04', label: 'Xerise', path: '/dz-dev/xerise' },
  dztfix: { num: '05', label: 'Dztfix Studio', path: '/dz-dev/dztfix' },
  rewindscape: { num: '06', label: 'RewindScape', path: '/dz-dev/rewindscape' },
  'micro-club': { num: '07', label: 'Micro Club / AGC', path: '/dz-dev/micro-club' },
  'anis-laraba': { num: '08', label: 'Anis Laraba', path: '/dz-dev/anis-laraba' },
};

/** Portrait qui suit celui donné dans l’ordre de lecture, ou null. */
export function dzDevNextArticle(slug) {
  const index = DZ_DEV_ARTICLE_ORDER.indexOf(slug);
  if (index === -1 || index === DZ_DEV_ARTICLE_ORDER.length - 1) return null;
  const nextSlug = DZ_DEV_ARTICLE_ORDER[index + 1];
  return { slug: nextSlug, ...DZ_DEV_ARTICLE_META[nextSlug] };
}

export const DZ_DEV_ARTICLES = {
  'jana-games': {
    eyebrow: 'STUDIO INDÉPENDANT · SÉTIF',
    titleA: 'JANA',
    titleB: 'GAMES.',
    dek: 'À Sétif, depuis août 2014, Seifeddine Wassim Haddar et son équipe publient sur PC, web et mobile — et préparent Shadowstalk, leur tactique stealth multijoueur.',
    facts: [
      { label: 'Fondé', value: 'Août 2014' },
      { label: 'Siège', value: 'Sétif, Algérie' },
      { label: 'Fondateur', value: 'S. W. Haddar' },
      { label: 'Équipe', value: '2 – 10 personnes' },
      { label: 'Plateformes', value: 'PC · Web · Mobile' },
    ],
    banner: {
      src: 'images/dz-dev/jana-games.webp',
      alt: 'Key art du jeu Shadowstalk de Jana Games : quatre figures mythologiques devant un temple.',
      caption: 'Shadowstalk, en développement sous Unity · jana.games',
    },
    lead: 'Fondé le 13 août 2014 par Seifeddine Wassim Haddar, Jana Games (anciennement Jana Games Studios) est un studio indépendant basé à Sétif. Douze ans plus tard, le studio revendique une bibliothèque de titres originaux et une équipe de 2 à 10 personnes qui conçoit, programme et dessine ses jeux en interne — « qualité mieux que la réalité », comme le dit sa devise.',
    sections: [
      {
        kicker: 'UNE DÉCENNIE DE TITRES',
        titleA: 'CONÇUS À',
        titleB: 'SÉTIF.',
        paragraphs: [
          'Justice Seeker: Unsafe Data, l’enquête noïr autour du détective Axel Zakon, a été récompensée ; Sefar, aventure au cœur d’une cité perdue du désert algérien, a été distinguée à plusieurs reprises ; The Rootkit, Atomica et PENGUI complètent le catalogue. En août 2025, le studio célébrait « The Eleven-Year Journey », onze années de production continue.',
          'Au-delà de ses jeux, Jana Games vend un savoir-faire complet : architecture logicielle et ingénierie Unity, netcode multijoueur autoritatif, portage PC, console et mobile, game design et art prêt pour la production — du concept à la production, comme le résume son site officiel.',
        ],
        quote: {
          text: 'The games industry in Algeria is a bit low, there are no constant activities for game developers except for us and few other studios as far as I know, but I’m pretty sure there are a lot of people that are actually interested or working on projects.',
          source: 'Seifeddine Wassim Haddar — Games Industry Africa, janvier 2022',
          lang: 'en',
        },
        links: [{ href: 'https://jana.games/', label: 'Voir le site officiel de Jana Games' }],
      },
      {
        panel: true,
        kicker: 'PROJET EN COURS',
        titleA: 'SHADOWSTALK,',
        titleB: 'DANS L’OMBRE.',
        paragraphs: [
          'Shadowstalk est un jeu de tactique et de furtivité multijoueur en vue du dessus, développé sous Unity. Quatre légendes mythologiques s’affrontent en temps réel — Kage no Akuma, Lila The Nightfall ou Claw of Incas — chacune avec ses capacités spéciales, sur des cartes inspirées du Pérou, de l’Égypte, du Japon et du Cambodge. Trois manches rapides, un seul survivant.',
          'Le jeu tourne en bêta Steam, en Windows et Linux, avec une interface traduite en anglais, arabe, français, portugais et allemand. Les devlogs d’octobre 2026 évoquent de nouvelles arènes, l’historique des matchs et des optimisations réseau : le studio publie son avancement en grand public depuis dix ans.',
        ],
        links: [
          { href: 'https://jana.games/', label: 'Suivre le développement de Shadowstalk' },
          { href: 'https://www.linkedin.com/company/janagamesstudios', label: 'Suivre Jana Games sur LinkedIn' },
        ],
      },
    ],
  },

  'last-lion': {
    eyebrow: 'PRODUCTION & ÉDITION · ALGÉRIE',
    titleA: 'LAST LION',
    titleB: 'STUDIO.',
    dek: 'Cofondé à Alger par Fatma Meheni, Last Lion Studio développe Quantum Warriors — un RPG tactique nourri des cultures sahariennes, attendu début 2028.',
    facts: [
      { label: 'Cofondatrice', value: 'Fatma Meheni' },
      { label: 'Siège', value: 'Alger, Algérie' },
      { label: 'Projet', value: 'Quantum Warriors' },
      { label: 'Sortie visée', value: 'Début 2028' },
      { label: 'Distinction', value: 'Grand Prix Smala AwarDz 2026' },
    ],
    banner: {
      src: 'images/dz-dev/last-lion-banner.jpg',
      alt: 'Logo de Last Lion Studio : un œil de lion stylisé, noir et or, à côté du nom du studio.',
      caption: 'Last Lion Studio, « for the unseen » · lastlionstudio.com',
    },
    lead: 'Last Lion Studio est un studio indépendant de développement de jeux vidéo cofondé à Alger par l’entrepreneuse et productrice Fatma Meheni. Sa promesse, affichée sur son site : des jeux originaux « for the unseen » — des jeux pour ceux qu’on ne voit pas. Son premier projet, Quantum Warriors, est un RPG tactique au tour par tour inspiré des cultures sahariennes, attendu début 2028 sur PC et console. Le studio cultive une conviction : « des milliards de personnes se reconnaissent peu dans les jeux auxquels elles jouent », et c’est exactement ce qu’il veut changer.',
    sections: [
      {
        kicker: 'LE PARCOURS',
        titleA: 'REVENIR',
        titleB: 'CHEZ SOI.',
        paragraphs: [
          'Née et élevée à Alger, Fatma Meheni a d’abord travaillé à la télévision — El Djazairia One, puis la rédaction d’AL24 News — avant de bifurquer vers l’industrie du jeu. Elle fonde et dirige Zolizola de 2019 à 2024, passe par la communication de Yassir, puis rejoint Mawa Hub, le premier programme d’incubation franco-algérien dédié aux industries culturelles et créatives.',
          'En France, elle suit le master Game Producer d’Isart Digital (2023-2024) et exerce comme cheffe de projet et game producer chez Magic Pockets, studio français, entre fin 2023 et juillet 2024 — « la production et l’édition du jeu vidéo », dit-elle. « La décision a été rapidement prise, celle de rentrer chez moi. »',
        ],
        quote: {
          text: 'J’ai découvert l’industrie du jeu vidéo grâce à eux… j’ai donc pensé à faire tout ça ici, chez moi ; en Algérie, après avoir étudié en France, à Isart Digital.',
          source: 'Fatma Meheni — L’Expression, avril 2025',
        },
        links: [
          { href: 'https://www.lexpressiondz.com/culture/notre-mission-est-d-editer-des-jeux-video-made-in-algeria-392469', label: 'Lire l’entretien dans L’Expression' },
        ],
      },
      {
        kicker: 'LA MISSION',
        titleA: 'POUR CEUX',
        titleB: 'QU’ON NE VOIT PAS.',
        paragraphs: [
          'La promesse tient en trois mots, affichés en tête du site : « for the unseen ». Last Lion veut créer des jeux originaux inspirés de cultures, d’histoires et de points de vue encore absents du médium — plutôt que de recycler des références empruntées à d’autres.',
          'Le périmètre va du développement à l’édition : conception du jeu, direction artistique, production, mais aussi marketing, communication et partenariats. Une fonction encore rare dans l’écosystème algérien, où beaucoup de studios développent sans jamais éditer.',
          'La ligne éditoriale vient de loin : Fatma Meheni rappelait dès avril 2025 vouloir « créer des jeux qu’on aurait envie de jouer et qu’on ne trouve pas », avec un ancrage algérien et MENA dans chacun d’eux.',
        ],
        quote: {
          text: 'Notre mission dans notre studio, en tout cas, c’est que tous les jeux qu’on va sortir et éditer porteront une touche algérienne dedans.',
          source: 'Fatma Meheni — L’Expression, avril 2025',
        },
        links: [
          { href: 'https://www.ecomnewsmed.com/2025/06/25/lalgerie-nouvel-eldorado-des-createurs-de-jeux-video/', label: 'Lire le portrait dans Ecomnews Med' },
        ],
      },
      {
        kicker: 'LE PROJET',
        titleA: 'QUANTUM',
        titleB: 'WARRIORS.',
        paragraphs: [
          'C’est le jeu qui porte le studio. Quantum Warriors est un RPG tactique au tour de tour — combat stratégique, mécaniques temporelles, univers immersif — inspiré des cultures sahariennes et de l’Algérie. Le site du studio annonce PC et console, pour un statut « en développement », avec une sortie visée début 2028.',
          'L’univers vient de Quantum Warriors: Le Pacte d’Azao, le roman de Red Naks : une fantasy urbaine qui traverse plusieurs siècles d’histoire algérienne, de la culture touareg aux peintures rupestres de Sefar. Last Lion en tire un jeu original, et non une adaptation directe.',
          'Depuis juillet 2025, Fatma Meheni préside en parallèle la Commission Jeu Vidéo du groupement algérien du numérique (GAAN) — la même logique de structuration de la filière, à l’échelle du pays.',
          'Le dossier n’est pas resté sans écho : Grand Prix aux Smala AwarDz 2026 pour Last Lion Studio, et Fatma Meheni finaliste du Rising Star Award aux GamesBeat Summit 2026 — avant une présence annoncée aux gamescom asia x Thailand Game Show, en octobre 2026.',
        ],
        links: [
          { href: 'https://www.lastlionstudio.com/', label: 'Voir le site de Last Lion Studio' },
          { href: 'https://www.instagram.com/reel/DfAWAbepnB-/', label: 'Voir la dernière vidéo du studio' },
          { href: 'https://www.instagram.com/fatma.meheni/', label: 'Suivre Fatma Meheni sur Instagram' },
        ],
      },
    ],
  },

  xerise: {
    eyebrow: 'STUDIO INDÉPENDANT · ALGER',
    titleA: 'XERISE',
    titleB: 'STUDIO.',
    dek: 'Quatre créatifs algérois, des game jams pan-arabes et un catalogue qui va du puzzle au shoot ’em up — depuis 2015.',
    facts: [
      { label: 'Fondé', value: '2015' },
      { label: 'Siège', value: 'Alger, Algérie' },
      { label: 'Équipe', value: '4 fondateurs' },
      { label: 'Plateformes', value: 'PC · Mobile · VR · AR' },
    ],
    banner: {
      src: 'images/dz-dev/xerise.png',
      alt: 'BiVERSE, un jeu d’énigmes du studio Xerise : titre en pixels et sous-titre en arabe.',
      caption: 'BiVERSE, développé sous Unity par Xerise · xerise.net',
    },
    lead: 'Xerise est un studio algérien fondé en 2015 à Alger par un groupe de jeunes créatifs issus de l’informatique et de l’ingénierie. Sur son site, le studio se décrit comme une équipe « de créatifs passionnés » qui mêle expertise technique et design pour fabriquer des jeux — et des expériences de marque.',
    sections: [
      {
        kicker: 'L’ÉQUIPE',
        titleA: 'QUATRE',
        titleB: 'CRÉATIFS.',
        paragraphs: [
          'Mohamed Walid Yousfi, cofondateur et game developer ; Imad Eddine Toubal, designer graphique et motion ; Lotfi Bouchama, game designer et développeur ; Jalal Chachoua, ingénieur électricien et informaticien passionné d’infographie. Autour de ces quatre-là, Xerise a grandi jusqu’à une équipe de 2 à 10 personnes.',
          'Le studio partage son savoir-faire au-delà du jeu : advergames, campagnes gamifiées et développement mobile « de bout en bout », avec conservation des droits pour le client — tout en restant un studio de jeux avant tout.',
        ],
        links: [{ href: 'https://www.xerise.net/', label: 'Voir le site de Xerise' }],
      },
      {
        kicker: 'PALMARÈS',
        titleA: 'DES JAMS',
        titleB: 'AUX PRIX.',
        paragraphs: [
          'Colorica est sacrée meilleur jeu d’Algérie à l’Algeria Game Challenge 2015 ; le studio remporte le Festival algérien du jeu vidéo 2015 et les Algeria Web Awards 2016, et organise la copie algérienne du Global Game Jam 2016.',
          'Côté pan-arabe : premier prix du Game Zanga 7 en 2017, puis, au Game Zanga 9 en 2020, BiVERSE — développé solo par Imad en 48 heures — termine second quand Back to the Universe l’emporte. KYO: Dark Quest est finaliste de l’International Mobile Gaming Awards 2017.',
        ],
        links: [{ href: 'https://www.xerise.net/game/biverse/', label: 'Jouer à BiVERSE' }],
      },
      {
        kicker: 'CATALOGUE',
        titleA: 'DU PUZZLE',
        titleB: 'AU SHOOT ’EM UP.',
        paragraphs: [
          'KYO: Dark Quest, OverGun — shoot ’em up 2D en pixel art, créé pour le GMTK Jam 2020 —, BiVERSE, Back to the Universe, Pinou (Arabic Game Jam Zanga 2016), What Home Means to You? (Global Game Jam 2019), Dreaded Drafts (GM48 2019), Tower Attack ou encore Gharsoon’s Adventures : une vingtaine de jeux couvrant puzzle, plateforme, action et éducation.',
          'Xerise co-fonde l’Algerian Game Developers Association et tuteure les événements de la scène, dont l’Algeria Game Challenge. « Nous visons à promouvoir l’industrie du développement de jeux dans la prochaine génération en Algérie », résume le studio.',
        ],
        links: [{ href: 'https://www.xerise.net/', label: 'Explorer le catalogue de Xerise' }],
      },
    ],
  },

  dztfix: {
    eyebrow: 'STUDIO · ALGÉRIE',
    titleA: 'DZTFIX',
    titleB: 'STUDIO.',
    dek: 'Jeux multijoueur, assets et académie : un studio algérien qui produit des mondes jouables — de Chamo Rush aux pipelines Unreal et Unity.',
    facts: [
      { label: 'Moteurs', value: 'Unreal Engine · Unity' },
      { label: 'Jeu phare', value: 'Chamo Rush' },
      { label: 'Note Google Play', value: '4,8★ · 10 K+ téléch.' },
      { label: 'Catalogue', value: '+120 assets' },
    ],
    banner: {
      src: 'images/dz-dev/dztfix-studio.jpg',
      alt: 'Key art coloré d’un jeu Dztfix : un chevalier et des créatures pixel devant un monument algérien.',
      caption: 'Key art d’un jeu Dztfix · dztfix.com',
    },
    lead: 'Dztfix Studio est une startup algérienne qui résume sa promesse en une phrase : innover dans les jeux et applications intelligents, « avec une identité algérienne et une qualité mondiale ». Sur son site arabe, le studio se présente comme un atelier à trois entrées — jeux, assets numériques, anime et VFX — doublé d’une académie de formation.',
    sections: [
      {
        kicker: 'TROIS PARCOURS',
        titleA: 'JOUABLE,',
        titleB: 'ASSETS, VFX.',
        paragraphs: [
          'Le premier parcours va du concept au jeu fini sur Unreal Engine et Unity — mobile et PC, systèmes de jeu, intelligence artificielle, multiplayer et outils sur mesure. Le second propose plus de 120 assets prêts à l’emploi — personnages, environnements, systèmes — à une communauté annoncée à plus de 3 500 développeurs. Le troisième produit anime et effets visuels.',
          'Dztfix Adventurers Academy complète le dispositif : une formation interactive en arabe, structurée en missions — Unreal Blueprints, VFX, art de niveau — du débutant au professionnel, pour « apprendre par les missions et bâtir un projet réel à chaque niveau ».',
        ],
        links: [{ href: 'https://dztfix.com/', label: 'Voir le site de Dztfix' }],
      },
      {
        panel: true,
        kicker: 'JEU PHARE',
        titleA: 'CHAMO',
        titleB: 'RUSH.',
        paragraphs: [
          'Chamo Rush est un jeu de cache-cache multijoueur dans des arènes colorées : les chasseurs traquent des cacheurs malins, les équipes coopèrent pour rester dans l’ombre et déjouer l’adversaire. « Choisissez votre stratégie, poursuivez vos cibles, maîtrisez chaque arène. »',
          'Disponible sur Android et Windows, le titre affiche une note de 4,8 sur 5 pour plus de 10 000 téléchargements sur Google Play (mise à jour en septembre 2026). Les avis y saluent explicitement le travail du « développeur algérien » — une reconnaissance directe, adressée au studio.',
        ],
        links: [
          { href: 'https://play.google.com/store/apps/details?id=com.dztfix.chamorush', label: 'Télécharger Chamo Rush' },
          { href: 'https://dztfix.com/', label: 'Voir le catalogue Dztfix' },
        ],
      },
    ],
  },

  rewindscape: {
    eyebrow: 'DEV INDÉPENDANT · ALGÉRIE',
    titleA: 'REWIND',
    titleB: 'SCAPE.',
    dek: 'Nidal, 19 ans, a construit seul un plateforme 3D où la seule issue est de rembobiner tout le jeu. Sorti le 11 novembre 2026.',
    facts: [
      { label: 'Auteur', value: 'Nidal — Evil Nidal' },
      { label: 'Âge', value: '19 ans' },
      { label: 'Développement', value: '5 mois, seul' },
      { label: 'Sortie', value: '11 novembre 2026' },
      { label: 'Plateformes', value: 'Windows · Android' },
    ],
    video: {
      id: 'nFb-3BgCTh8',
      caption: 'La bande-annonce de RewindScape: Out of Tracking · YouTube.',
    },
    lead: 'RewindScape: Out of Tracking est un jeu d’aventure et de plateforme en 3D signé Evil Nidal — de son vrai nom Nidal, 19 ans, développeur indépendant algérien. Cinq mois de travail solitaire, une sortie le 11 novembre 2026 sur itch.io, en Windows et Android : « mon plus grand projet jusqu’ici », écrit-il.',
    sections: [
      {
        kicker: 'L’HISTOIRE',
        titleA: 'ANDY, LES ANNÉES',
        titleB: '90, ET LE JEU.',
        paragraphs: [
          'Andy est un enfant des années 90 qui voulait juste jouer à un jeu — il se retrouve aspiré dedans. Il atterrit dans un monde construit avec les idées inachevées du développeur : rien ne tient, rien n’est sûr, et Andy, aussi effrayé soit-il, doit s’en faire un chemin.',
          'La seule issue : retrouver le Livre du Temps et rembobiner tout le jeu, jusqu’à l’instant où il n’a pas été aspiré. Andy n’est pas un héros — il essaie juste de rentrer chez lui.',
        ],
        links: [{ href: 'https://evil-nidal.itch.io/rewindscape-out-of-tracking', label: 'Voir RewindScape sur itch.io' }],
      },
      {
        kicker: 'GAMEPLAY',
        titleA: 'DIX NIVEAUX,',
        titleB: 'LE TEMPS EN BOUCLE.',
        paragraphs: [
          'Dix niveaux d’aventure pleins d’énigmes, d’ennemis, d’obstacles et de choses à découvrir. Andy apprend à rembobiner le temps — une mécanique centrale, qui devient la clé de progression. Fidèle à son pitch : le seul moyen de sortir est de rembobiner tout le jeu.',
          'Sur Windows, on joue à la manette ou au clavier-souris, au choix ; une version mobile est aussi disponible. Sur itch.io, le jeu est proposé libre (« name your own price »), noté 5 sur 5, et l’auteur précise qu’aucune IA générative n’a été utilisée.',
        ],
        quote: {
          text: 'I’d be happy for you to test it, and if you like it, feel free to share some clips or your opinion on it with your audience.',
          source: 'Nidal — message adressé à la rédaction Let’s Play',
          lang: 'en',
        },
        links: [
          { href: 'https://evil-nidal.itch.io/rewindscape-out-of-tracking', label: 'Télécharger sur itch.io' },
          { href: 'https://www.youtube.com/watch?v=nFb-3BgCTh8', label: 'Voir la vidéo sur YouTube' },
        ],
      },
    ],
  },

  'micro-club': {
    eyebrow: 'COMMUNAUTÉ & GAME JAM · USTHB, ALGER',
    titleA: 'MICRO',
    titleB: 'CLUB.',
    dek: 'Le premier club scientifique d’Algérie (1985) a inventé l’Algeria Game Challenge en 2011 — et n’a plus jamais lâché la scène du jeu vidéo étudiant.',
    facts: [
      { label: 'Fondé', value: '5 mars 1985' },
      { label: 'Siège', value: 'USTHB, Bab Ezzouar' },
      { label: 'Statut', value: 'Club scientifique étudiant' },
      { label: 'Événements', value: '80 organisés' },
      { label: 'AGC', value: 'Depuis 2011' },
    ],
    banner: {
      src: 'images/dz-dev/micro-club-agc-banner.jpg',
      alt: 'Affiche de l’Algeria Game Challenge 15, édition spéciale « jeux sur mobile », organisée par le Micro Club de l’USTHB.',
      caption: 'AGC 15, édition spéciale jeux sur mobile · microclub.info',
    },
    lead: 'Le Micro Club n’est pas un studio : c’est une institution. Fondé le 5 mars 1985 à l’Université des sciences et de la technologie Houari Boumediene (USTHB) de Bab Ezzouar, à Alger, il revendique le titre de premier club scientifique d’Algérie — et le site du club rappelle qu’il a été reconnu « meilleur club » par le président de la République en 2024. De cette longévité est née une filiation : la plupart des créateurs de jeux vidéo algériens d’aujourd’hui sont passés, un jour, par une salle du Micro Club.',
    sections: [
      {
        kicker: 'LE CLUB',
        titleA: 'SAVOIR,',
        titleB: 'TRANSMETTRE.',
        paragraphs: [
          'Association à but non lucratif animée par des étudiants bénévoles, le Micro Club s’est donné une mission simple : rendre l’informatique accessible et enthousiasmante. Le club revendique aujourd’hui 80 événements, 188 ateliers et 31 formations à son actif.',
          'Trois sections structurent son activité : IT (intelligence artificielle, cybersécurité, développement web et mobile), Game Dev (programmation de jeux, design 2D et 3D, projets collaboratifs) et Robotics (conception, construction et programmation de robots). Huit départements — design, marketing, développement, communication, multimédia, relations extérieures, ressources humaines et logistique — font tourner la machine.',
        ],
        links: [{ href: 'http://microclub.info', label: 'Voir le site du Micro Club' }],
      },
      {
        kicker: 'L’AGC',
        titleA: 'LE CONCOURS',
        titleB: 'QUI A TOUT LANCÉ.',
        paragraphs: [
          'Tout commence en 2010 : de jeunes membres du Micro Club, passionnés de développement, veulent offrir une scène à la communauté naissante. Microsoft, alors partenaire du club, met à disposition son framework XNA — la compétition s’appellera donc XNA Game Challenge, et sa première édition se tient en avril 2011. La presse algérienne en parle comme d’une première nationale, avec Xbox 360, Kinect et comptes BizSpark à la clé.',
          'Le concours deviendra l’Algeria Game Challenge (AGC). À partir de 2012–2013, le règlement s’ouvre à tous les outils — y compris open source — et le concours quitte le seul giron Microsoft. Les équipes de 2 à 5 personnes y développent un prototype, le présentent au public, et le club y ajoute conférences, ateliers et rencontres avec les studios.',
          'AGC en est aujourd’hui à sa dixième édition (« AGC X »). L’ambition affichée sur la page du concours dépasse le simple prix : présenter le potentiel des développeurs algériens, faire découvrir le métier, structurer la communauté, soutenir les studios émergents et ouvrir la voie aux investisseurs.',
        ],
        links: [
          { href: 'https://algeria-game-challenge.itch.io/', label: 'Page du concours AGC sur itch.io' },
          { href: 'https://www.itmag.dz/2011/02/24/les-inscriptions-sont-ouvertes-depuis-novembre-2010-xna-game-challenge-pour-la-premiere-fois-en-algerie/', label: 'L’annonce du XNA Game Challenge en 2011 (ITMag)' },
        ],
      },
      {
        kicker: 'LES JEUX',
        titleA: 'DES PROTOTYPES',
        titleB: 'DEVENUS DES NOMS.',
        paragraphs: [
          'Une quinzaine d’années de concours, cela produit un catalogue. Alilo, Haraga, Ikozio, GOOP, Indigo Dream, Cavitary, The Right Way, Zeo, Pepiro, Lotus of Prophecy, Hubby the Clay Cube : autant de jeux nés dans le cadre de l’AGC, présentés dans les supports de présentation du club au fil des éditions.',
          'La section Game Dev continue de publier hors concours. Parmi les projets mis en avant sur le site du club : Area 9 to 5 (un serveur alien qui doit garder son plateau en équilibre), Unstable Connection (un puzzle game dont la télé ne cesse de glitcher), Don’t implode (horreur sous-marine en style PSX) et Crowd Rush Hour (arcade frénétique de mini-jeux). Tous sont jouables et signés par des membres.',
        ],
        links: [
          { href: 'https://www.microclub.info/', label: 'Voir les projets du Micro Club' },
        ],
      },
      {
        kicker: 'L’ÉCOSYSTÈME',
        titleA: 'LA RAMPE',
        titleB: 'DE LANCEMENT.',
        paragraphs: [
          'Le rôle du Micro Club ne s’arrête pas à ses murs. Les studios portraiturés dans ce dossier — Xerise, Jana Games, et d’autres — citent l’AGC et les game jams algériennes comme leurs premières scènes. Xerise a d’ailleurs cofondé l’Algerian Game Developers Association et tuteure les événements de la scène, dont l’AGC.',
          'Le club s’est aussi donné une vitrine technique avec des projets open source : une bibliothèque de composants React (Mcoli UI), un service d’identité centralisé pour ses projets (MCID), un service d’IA documentaire (mAIcro) ou encore un SDK de sécurité écrit en Rust pour Flutter (M-security). La même logique : apprendre en construisant, puis partager.',
          'Quarante ans après sa fondation, le Micro Club reste ce qu’il a toujours été — la porte d’entrée. Pas un studio qui signe des jeux, mais la structure qui permet aux suivants de commencer à en faire.',
        ],
        links: [
          { href: 'https://gamesindustryafrica.com/2022/01/31/state-of-the-industry-algeria/', label: 'State of the Industry — Algeria (Games Industry Africa)' },
        ],
      },
    ],
  },
  'anis-laraba': {
    // Portrait établi à partir de la présentation transmise par le développeur
    // et de sa vidéo de préversion ; rien d’autre n’est avancé.
    eyebrow: 'DÉVELOPPEUR ALGÉRIEN · JEU EN DÉVELOPPEMENT',
    titleA: 'ANIS',
    titleB: 'LARABA.',
    dek: 'Avec Chroniques d’Algérie, un nom encore provisoire, Anis Laraba prépare un jeu d’aventure et d’exploration à travers l’histoire du pays, des premiers outils de pierre à la Libération.',
    facts: [
      { label: 'Développeur', value: 'Anis Laraba' },
      { label: 'Projet', value: 'Chroniques d’Algérie (nom provisoire)' },
      { label: 'Genre', value: 'Aventure · Exploration' },
      { label: 'Moteur', value: 'Unreal Engine 5' },
      { label: 'Langues', value: 'Français · Anglais · Arabe · Amazigh' },
      { label: 'État', value: 'En développement' },
    ],
    video: {
      id: '_SRLUh24MTg',
      caption: 'Préversion de Chroniques d’Algérie (nom provisoire) · vidéo d’Anis Laraba, images d’un jeu en développement',
    },
    lead: 'Vingt chapitres pour traverser l’histoire de l’Algérie : c’est le pari d’Anis Laraba. Dans Chroniques d’Algérie, une voyageuse rallume des mémoires que l’oubli efface, d’Aïn Boucherit et ses premiers outils de pierre jusqu’à la Libération. Le jeu est en cours de développement, et son titre peut encore changer.',
    sections: [
      {
        kicker: 'LE JEU',
        titleA: 'RALLUMER',
        titleB: 'LES MÉMOIRES.',
        paragraphs: [
          'On y explore des lieux reconstitués, comme le Tassili, Tipaza, Timgad ou Alger. On escalade, on enquête et on affronte les ombres de l’oubli.',
          'La préversion montre une aventure à la troisième personne. L’héroïne descend une rue pavée bordée de maisons aux toits de tuiles, croise des silhouettes bleutées et traverse un théâtre à la romaine. À l’écran, des objectifs guident la marche et un carnet s’enrichit de nouvelles fiches au fil des découvertes.',
        ],
        links: [{ href: 'https://www.youtube.com/watch?v=_SRLUh24MTg', label: 'Voir la préversion sur YouTube' }],
      },
      {
        panel: true,
        kicker: 'L’HISTOIRE',
        titleA: 'PROUVÉ',
        titleB: 'OU SUPPOSÉ.',
        paragraphs: [
          'Les décors s’appuient sur les fouilles et les textes anciens. Le jeu distingue toujours ce qui est prouvé de ce qui est supposé : le joueur sait quand il regarde un fait établi et quand il regarde une hypothèse.',
          'Dans la vidéo, un « éclat de mémoire » évoque ainsi Juba, ses écrits en grec et Pline l’Ancien, qui le cite.',
        ],
      },
      {
        kicker: 'LA SUITE',
        titleA: 'QUATRE',
        titleB: 'LANGUES.',
        paragraphs: [
          'Développé avec Unreal Engine 5, le jeu existe en français, en anglais, en arabe et en amazigh. Aucune date de sortie ni aucune plateforme n’est annoncée pour l’instant.',
        ],
      },
    ],
  },
};
