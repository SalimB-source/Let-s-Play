// Contenu éditorial des DOSSIERS — la donnée, pas la page.
//
// Chaque dossier était écrit en dur dans son composant (`src/pages/Dossier*.jsx`) :
// impossible de le traduire, puisqu’un traducteur ne peut pas réécrire du JSX.
// Le texte vit désormais ici, en français (langue de référence), et la page
// `DossierPage` le rend. Les traductions suivent le même chemin que celles des
// actus : `src/news/localized/<langue>/dossiers/<slug>.js`, produites par
// `npm run news:translate`, chargées à l’ouverture du dossier.
//
// Conventions de rédaction
// ------------------------
//   - `h1`, `h2`, et les libellés de statistique s’écrivent en deux lignes ;
//     la seconde est mise en avant en cyan par la page ;
//   - `*texte*` marque un titre d’œuvre (jeu, film, émission) repris à
//     l’identique d’une langue à l’autre ;
//   - `|` sépare deux lignes dans un libellé de statistique.
//
// La page ne contient plus aucune phrase : si un champ manque dans une
// traduction, `localizeDossier` retombe champ par champ sur le français.

export const dossierSlugs = [
  'pourquoi-les-souls',
  'goya-hicosoft',
  'games-comic-con-dzair',
  'let-play-awards-2025',
  'heritage-playstation-1',
  'choc-generations-gaming',
  '20-ans-xbox-360',
  '25-ans-playstation-2',
  'samsung-s85f-gta-6',
];

const dossiers = {

  'pourquoi-les-souls': {
    slug: "pourquoi-les-souls",
    videoId: "OH51fSHznwg",
    galleryKey: "dossier-souls",
    label: {
      dossier: "DOSSIER",
      section: "GAMING",
      meta: "LECTURE LONGUE · 24 MIN",
    },
    eyebrow: "Analyse gaming",
    h1: ["POURQUOI", "*LES SOULS ?*"],
    dek: "Derrière la difficulté, il y a une sensation rare : celle d’avoir compris, progressé et gagné par soi-même.",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "05.12.2025"],
    videoTitle: "Pourquoi les Souls ? — Let’s Play Official",
    videoNote: "La vidéo est le point de départ de ce dossier. Lancez l’épisode, puis revenez explorer les idées qui structurent la conversation.",
    sidebar: {
      kicker: "DANS CET ÉPISODE",
      title: "LE CHAPITRAGE",
      button: "Voir l’épisode",
    },
    chapters: [
      ["00:00", 0, "Introduction"],
      ["01:30", 90, "Les jeux Souls"],
      ["04:55", 295, "La difficulté"],
      ["05:56", 356, "La dopamine de la victoire"],
      ["07:56", 476, "L’expérience « YOU DIED »"],
      ["09:23", 563, "Une narration cryptique et mystérieuse"],
      ["13:11", 791, "Dark Souls 1 & 2"],
      ["16:32", 992, "La communauté"],
      ["20:10", 1210, "Les conseils du joueur"],
      ["22:41", 1361, "Conclusion"]
    ],
    intro: {
      kicker: "LE SUJET",
      lead: "Les jeux Souls ne demandent pas seulement au joueur d’être meilleur. Ils lui demandent d’accepter l’échec, de lire un monde qui ne s’explique jamais complètement et de trouver du plaisir dans la progression la plus lente.",
      ps: ["De Demon’s Souls à Elden Ring, la formule a changé de décor mais rarement de philosophie. Chaque victoire semble méritée parce qu’elle arrive après une série d’essais, d’observations et de décisions minuscules. La difficulté n’est donc pas une fin : c’est le langage du jeu."],
    },
    blocks: [
      {
        type: "section",
        quote: "« La victoire n’est pas donnée. Elle devient une histoire que le joueur peut raconter. »",
        h2: ["APPRENDRE À", "*ÉCHOUER*"],
        ps: ["Le fameux écran « YOU DIED » est une ponctuation, pas une condamnation. Il transforme chaque défaite en information : une attaque à esquiver, un rythme à comprendre, une distance à respecter. Le joueur ne revient pas au même endroit ; il y revient avec un regard différent.", "C’est cette boucle qui crée la dopamine de la victoire. Le jeu ne célèbre pas uniquement le résultat, il fait ressentir le chemin parcouru pour l’obtenir."],
      },
      {
        type: "dark",
        kicker: "AU-DELÀ DU COMBAT",
        h2: ["UN MONDE", "*QUI SE TAIT.*"],
        ps: ["La narration des Souls avance par fragments : descriptions d’objets, silhouettes rencontrées au détour d’un chemin, ruines qui suggèrent une histoire plus vaste. Le joueur doit relier les indices et accepter qu’une part du mystère reste intacte.", "Cette retenue donne au monde une densité particulière. On ne visite pas seulement un décor ; on enquête sur ses traces, on discute avec une communauté et l’on construit sa propre interprétation."],
      },
      {
        type: "stat",
        stat: {
          value: "10",
          label: ["CHAPITRES POUR", "REVENIR AU SUJET"],
          foot: "DIFFICULTÉ · RÉCIT · COMMUNAUTÉ",
        },
        h2: ["LA COMMUNAUTÉ", "*TRANSMET.*"],
        ps: ["Messages au sol, signes d’invocation, vidéos d’analyse et conseils partagés : les Souls sont aussi des jeux sociaux, même lorsqu’ils se jouent seul. La communauté prolonge le monde en donnant des clés, des avertissements et parfois de fausses pistes.", "Le meilleur conseil reste peut-être le plus simple : avancer à son rythme. Il n’existe pas une seule bonne manière de jouer, seulement celle qui donne envie de retenter."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["LA DIFFICULTÉ", "*COMME LANGAGE.*"],
      p: "Un bon jeu Souls ne vous demande pas d’aimer perdre. Il vous donne une raison de recommencer. C’est dans cet espace entre frustration et compréhension que naît son identité.",
    },
    next: {
      kicker: "PROCHAIN DOSSIER",
      h2: ["À QUEL SUJET", "*JOUE-T-ON ?*"],
      to: "/dossiers",
      label: "Retour aux dossiers",
    },
  },

  'goya-hicosoft': {
    slug: "goya-hicosoft",
    videoId: "aTs0zhm6Leg",
    galleryKey: "dossier-goya",
    label: {
      dossier: "DOSSIER",
      section: "INDUSTRIE",
      meta: "LECTURE LONGUE · 17 MIN",
    },
    eyebrow: "Scène indé algérienne",
    h1: ["GOYA,", "*LE MONDE D’APRÈS.*"],
    dek: "Dans les coulisses de HicoSoft Studio, une équipe algérienne construit ses outils, ses ambitions et une nouvelle façon de raconter le jeu vidéo local.",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "19.09.2025"],
    videoTitle: "HicoSoft Studio et le projet GOYA — Let’s Play Official",
    videoNote: "La vidéo ouvre une fenêtre sur un studio, mais aussi sur tout un écosystème : les outils, les marchés et les communautés nécessaires pour faire exister un jeu depuis l’Algérie.",
    sidebar: {
      kicker: "DANS CET ÉPISODE",
      title: "LE CHAPITRAGE",
      button: "Voir l’épisode",
    },
    chapters: [
      ["00:00", 0, "Introduction"],
      ["00:40", 40, "HicoSoft Studio"],
      ["01:39", 99, "Les outils du pipeline"],
      ["06:29", 389, "Le projet GOYA"],
      ["08:41", 521, "Les défis locaux"],
      ["11:32", 692, "Marché et public cible"],
      ["13:35", 815, "Le jeu indé de l’année 2025"],
      ["14:39", 879, "Les réseaux de HicoSoft Studio"],
      ["15:57", 957, "Idoom Market"],
      ["16:54", 1014, "Conclusion"]
    ],
    intro: {
      kicker: "LE SUJET",
      lead: "Faire un jeu vidéo en Algérie ne consiste pas seulement à avoir une bonne idée. Il faut construire le pipeline, trouver les bons profils, comprendre son public et créer les conditions pour aller jusqu’au bout.",
      ps: ["La rencontre avec HicoSoft Studio montre cette réalité sans romantisme inutile. Le studio avance par projets, par outils et par décisions concrètes, avec l’envie de faire émerger des jeux qui puissent parler localement tout en regardant vers le monde."],
    },
    blocks: [
      {
        type: "section",
        quote: "« Avant de construire un monde, il faut construire la manière de le fabriquer. »",
        h2: ["LE PIPELINE", "*COMME BASE.*"],
        ps: ["Les outils de production sont souvent invisibles pour le joueur. Pourtant, ils déterminent la vitesse d’une équipe, sa capacité à itérer et la qualité de ce qu’elle peut réellement livrer. Pour un studio indépendant, chaque outil bien pensé libère du temps pour le design, l’art et le récit.", "Cette approche révèle une maturité importante : le projet ne repose pas uniquement sur l’inspiration, mais sur une organisation capable de transformer une vision en prototype, puis en jeu."],
      },
      {
        type: "dark",
        kicker: "LE PROJET",
        h2: ["GOYA,", "*AMBITION LOCALE.*"],
        ps: ["GOYA concentre cette envie de créer un jeu avec une identité propre. Le projet doit trouver son ton, ses références et son public sans se réduire à une simple promesse de « jeu algérien ».", "La question centrale est celle de l’équilibre : raconter un univers qui vient d’ici, tout en restant lisible pour des joueurs qui ne partagent pas nécessairement le même contexte culturel. C’est dans cet espace que l’identité peut devenir une force de design."],
      },
      {
        type: "stat",
        stat: {
          value: "10",
          label: ["CHAPITRES POUR", "COMPRENDRE LE PROJET"],
          foot: "STUDIO · OUTILS · MARCHÉ",
        },
        h2: ["FAIRE INDÉ,", "*ICI ET MAINTENANT.*"],
        ps: ["Les défis sont nombreux : financement, visibilité, recrutement, accès aux outils et taille du marché. Mais ils créent aussi une manière particulière de travailler, plus directe, plus inventive et très attentive aux communautés qui peuvent porter un projet.", "Les événements et les initiatives comme Idoom Market deviennent alors des points de rencontre essentiels. Ils rapprochent les créateurs des joueurs et rendent visible une scène qui mérite de sortir de la marge."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["LA SCÈNE INDÉ", "*DOIT PRENDRE SA PLACE.*"],
      p: "Le plus important dans cette histoire n’est pas seulement le jeu à venir. C’est la preuve qu’une équipe locale peut penser production, identité et marché avec une ambition qui dépasse ses frontières.",
    },
    next: {
      kicker: "DOSSIER PRÉCÉDENT",
      h2: ["POURQUOI", "*LES SOULS ?*"],
      to: "/dossiers/pourquoi-les-souls",
      label: "Lire le dossier",
    },
  },

  'games-comic-con-dzair': {
    slug: "games-comic-con-dzair",
    videoId: "HzigJZOxz2o",
    galleryKey: "dossier-comiccon",
    label: {
      dossier: "DOSSIER",
      section: "CULTURE",
      meta: "REPORTAGE · 15 MIN",
    },
    eyebrow: "Culture gaming algérienne",
    h1: ["LA CULTURE", "*SE RÉUNIT.*"],
    dek: "À Games & Comic Con Dzair 2026, le jeu vidéo devient un lieu de rencontre : cosplay, invités, découvertes et communauté au même endroit.",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "2026"],
    videoTitle: "Games & Comic Con Dzair 2026 — Let’s Play Official",
    videoNote: "Ce dossier accompagne le reportage vidéo et revient sur ce que raconte un événement pop culture lorsqu’il rassemble joueurs, créateurs, artistes et curieux dans un même espace.",
    sidebar: {
      kicker: "À VOIR DANS L’ÉPISODE",
      title: "LE REPORTAGE",
      button: "Voir le reportage",
      note: "Les chapitres détaillés ne sont pas publiés sur cette vidéo. Le reportage se regarde comme une immersion continue dans l’événement.",
    },
    chapters: [],
    intro: {
      kicker: "LE SUJET",
      lead: "Un salon gaming ne se résume pas à une suite de stands. C’est un endroit où une communauté devient visible, où les passions quittent les écrans et où chacun peut trouver sa manière de participer.",
      ps: ["Games & Comic Con Dzair 2026 fait partie de ces rendez-vous qui mélangent jeu vidéo, comics, cosplay et culture populaire. Le public vient pour voir, essayer et photographier, mais surtout pour partager les mêmes références."],
    },
    blocks: [
      {
        type: "section",
        quote: "« Une convention réussie ne montre pas seulement une culture : elle lui donne un espace pour se reconnaître. »",
        h2: ["CULTURE", "*EN PRÉSENCE.*"],
        ps: ["Le gaming est souvent vécu seul, face à un écran. Les conventions renversent cette logique. Un cosplay devient une conversation, une démonstration déclenche un défi et une rencontre transforme un spectateur en membre actif de la communauté.", "Cette présence compte particulièrement dans un paysage où les joueurs algériens ont longtemps dû se retrouver dans des espaces dispersés. Le salon crée un point de rendez-vous commun, avec ses codes, ses souvenirs et ses nouvelles découvertes."],
      },
      {
        type: "dark",
        kicker: "LE SPECTACLE",
        h2: ["COSPLAY,", "*CRÉATION ET FIERTÉ.*"],
        ps: ["Le cosplay donne un visage immédiat à cette culture. Il demande du temps, du travail et une vraie envie de partager. Quand un personnage traverse l’allée d’une convention, il devient une performance autant qu’un hommage.", "Les invités, les activités et les espaces de jeu complètent cette énergie. Ils proposent plusieurs portes d’entrée dans la même passion : regarder, jouer, créer, collectionner ou simplement rencontrer ceux qui comprennent déjà."],
      },
      {
        type: "stat",
        stat: {
          value: "01",
          label: ["REPORTAGE POUR", "UNE COMMUNAUTÉ EN MOUVEMENT"],
          foot: "JEU · COSPLAY · CULTURE",
        },
        h2: ["LE PUBLIC", "*FAIT L’ÉVÉNEMENT.*"],
        ps: ["La force d’un rendez-vous comme Games & Comic Con Dzair vient de son public. Les organisateurs peuvent réunir les formats, mais c’est la communauté qui leur donne une atmosphère et une mémoire.", "Chaque édition devient ainsi un signal pour l’écosystème local : il existe une audience, une curiosité et une envie de vivre la culture gaming au-delà des sorties internationales."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["RENDEZ-VOUS", "*QUI RASSEMBLENT.*"],
      p: "Le plus important n’est pas seulement ce qui est exposé, mais ce qui se crée entre les personnes. Une convention donne à la culture gaming algérienne un lieu, une voix et un souvenir commun.",
    },
    next: {
      kicker: "DOSSIERS À EXPLORER",
      h2: ["RETROUVEZ", "*LES AUTRES.*"],
      to: "/dossiers",
      label: "Retour aux dossiers",
    },
  },

  'let-play-awards-2025': {
    slug: "let-play-awards-2025",
    videoId: "0ThNyFItASM",
    galleryKey: "dossier-awards",
    label: {
      dossier: "DOSSIER",
      section: "GAMING",
      meta: "LECTURE LONGUE · 27 MIN",
    },
    eyebrow: "Les choix de la rédaction",
    h1: ["LES JEUX", "*DE L’ANNÉE.*"],
    dek: "Les Let’s Play Awards 2025 passent en revue les jeux qui ont marqué l’année, de la prouesse technique à la surprise indépendante, jusqu’au choix du GOTY.",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "09.01.2026"],
    videoTitle: "Let’s Play Awards 2025 — Let’s Play Official",
    videoNote: "Ce dossier accompagne l’épisode spécial des Let’s Play Awards 2025, une sélection éditoriale fondée sur les expériences et les tests de l’équipe en Algérie.",
    sidebar: {
      kicker: "DANS CET ÉPISODE",
      title: "LE CHAPITRAGE",
      button: "Voir l’épisode",
    },
    chapters: [
      ["00:00", 0, "Introduction"],
      ["01:00", 60, "Claque visuelle"],
      ["03:42", 222, "Meilleure narration"],
      ["05:57", 357, "Direction artistique"],
      ["08:12", 492, "Meilleure musique"],
      ["11:37", 697, "Action-aventure"],
      ["16:15", 975, "Jeu indépendant"],
      ["19:50", 1190, "Surprise de l’année"],
      ["24:21", 1461, "Jeu de l’année"],
      ["26:26", 1586, "Conclusion"]
    ],
    intro: {
      kicker: "LE SUJET",
      lead: "2025 n’a pas été l’année d’un seul jeu. Elle a été une année de contrastes, où les grosses productions, les expériences narratives et les créations indépendantes ont chacune trouvé une manière de se distinguer.",
      ps: ["Dans cet épisode présenté par Chaft et Papou, Let’s Play revient sur les jeux qui ont retenu l’attention de la rédaction. Le classement ne cherche pas à reproduire mécaniquement les grandes cérémonies internationales : il assume un regard éditorial, nourri par ce que les jeux font ressentir et par la façon dont ils construisent leur identité."],
    },
    blocks: [
      {
        type: "section",
        quote: "« Un bon jeu de l’année ne gagne pas seulement une catégorie : il laisse une trace dans plusieurs conversations. »",
        h2: ["UNE ANNÉE", "*À PLUSIEURS VISAGES.*"],
        ps: ["La sélection passe de la performance visuelle de *Death Stranding 2: On the Beach* à la narration plus terre-à-terre de *Kingdom Come: Deliverance II*. Elle s’intéresse aussi à la direction artistique singulière de *Clair Obscur: Expedition 33*, au concept de clones de *The Alters* et à l’atmosphère de *South of Midnight*.", "Cette diversité constitue le fil rouge de l’émission. Les catégories ne mesurent pas toutes la même chose, mais elles cherchent toutes le même résultat : identifier les jeux dont les choix créatifs sont immédiatement reconnaissables."],
      },
      {
        type: "dark",
        kicker: "LES RÉCOMPENSES",
        h2: ["DES TALENTS", "*CONFIRMÉS.*"],
        ps: ["*Clair Obscur: Expedition 33* repart avec deux distinctions, pour sa direction artistique et sa musique. *Death Stranding 2* est récompensé pour sa claque visuelle avant de recevoir le prix du jeu de l’année. *Ghost of Yotei* est distingué dans l’action-aventure, tandis qu’*Arc Raiders* remporte le prix du multijoueur grâce aux alliances et aux trahisons qu’il fait naître entre joueurs.", "La cérémonie n’oublie pas les concepts plus risqués. *The Alters* est salué comme meilleur jeu indépendant pour son idée de survivre avec plusieurs versions de soi-même. *South of Midnight* devient la surprise de l’année avec son animation inspirée du stop-motion et son imaginaire sombre."],
      },
      {
        type: "stat",
        stat: {
          value: "09",
          label: ["CATÉGORIES POUR", "RELIRE L’ANNÉE GAMING"],
          foot: "TECHNIQUE · CRÉATION · EXPÉRIENCE",
        },
        h2: ["LE GOTY", "*COMME SYNTHÈSE.*"],
        ps: ["Le choix final de *Death Stranding 2: On the Beach* repose sur sa régularité. Le jeu revient dans plusieurs discussions, par sa technologie, ses paysages, sa mise en scène et son ambition. Pour la rédaction, cette présence répétée finit par former un dossier solide en faveur du titre.", "L’émission évoque également le calendrier de *GTA VI* et son report au 19 décembre 2025. Sans le lancement du jeu le plus attendu de l’année au centre de la saison, d’autres productions ont eu davantage d’espace pour exister et être comparées."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["LE MEILLEUR", "*N’A PAS UNE SEULE FORME.*"],
      p: "Le palmarès rappelle qu’une année forte ne se résume pas à la puissance d’une franchise. Elle appartient aussi aux jeux qui prennent un risque, trouvent une voix et donnent envie de continuer la conversation après le générique.",
    },
    next: {
      kicker: "LES AUTRES DOSSIERS",
      h2: ["POURSUIVEZ", "*LA LECTURE.*"],
      to: "/dossiers",
      label: "Retour aux dossiers",
    },
  },

  'heritage-playstation-1': {
    slug: "heritage-playstation-1",
    videoId: "oOyW_rjiZ5w",
    galleryKey: "dossier-playstation-1",
    label: {
      dossier: "DOSSIER",
      section: "HISTOIRE DU GAMING",
      meta: "LECTURE LONGUE · 19 MIN",
    },
    eyebrow: "Journal du Geek",
    h1: ["PLAYSTATION,", "*LA RÉVOLUTION.*"],
    dek: "Trente et un ans après son lancement, la première PlayStation reste le symbole d’un changement de génération : des cartouches aux CD, de la 2D à la 3D, du jeu d’enfant à une culture de masse.",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "25.12.2025"],
    videoTitle: "PlayStation 1, 31th anniversary: The Legacy Explained — Let’s Play Official",
    videoNote: "Ce dossier accompagne l’épisode spécial de Let’s Play consacré à la console qui a changé la manière dont une génération joue, regarde et parle du jeu vidéo.",
    sidebar: {
      kicker: "DANS CET ÉPISODE",
      title: "LE CHAPITRAGE",
      button: "Voir l’épisode",
    },
    chapters: [
      ["00:00", 0, "Introduction"],
      ["01:18", 78, "Avant la PlayStation"],
      ["02:23", 143, "Le projet Super Nintendo CD"],
      ["03:13", 193, "PlayStation et Ken Kutaragi"],
      ["05:56", 356, "Les jeux qui nous ont fait aimer"],
      ["11:41", 701, "Les raisons du succès"],
      ["13:01", 781, "Les souvenirs"],
      ["18:02", 1082, "Les manettes PlayStation"],
      ["18:50", 1130, "Conclusion"]
    ],
    intro: {
      kicker: "LE SUJET",
      lead: "La PlayStation 1 n’a pas seulement lancé une nouvelle machine. Elle a changé l’échelle du jeu vidéo, son langage et le public auquel il pouvait s’adresser.",
      ps: ["Dans cet épisode de *Journal du Geek*, Chaft et Rami reviennent sur le lancement japonais du 3 décembre 1994 et sur les événements qui ont rendu possible l’arrivée de Sony dans le jeu vidéo. Leur récit mêle histoire industrielle, souvenirs personnels et une galerie de jeux devenus des références."],
    },
    blocks: [
      {
        type: "section",
        quote: "« La PlayStation est devenue plus qu’une console : le nom d’une manière de jouer ensemble. »",
        h2: ["LA CONSOLE", "*NÉE D’UNE RUPTURE.*"],
        ps: ["Avant la PlayStation, le marché est dominé par Sega et Nintendo. Le projet initial de Sony avec Nintendo autour d’un lecteur CD échoue, mais cette rupture ne fait pas disparaître l’idée. Elle donne à Sony l’occasion de développer sa propre machine.", "Le prototype connu sous le nom de “Nintendo PlayStation” apparaît dans l’épisode comme la trace visible d’une histoire qui aurait pu prendre une autre direction. La console finale naît d’un conflit industriel devenu point de départ."],
      },
      {
        type: "dark",
        kicker: "LE CHANGEMENT TECHNIQUE",
        h2: ["DU CD-ROM", "*À LA 3D.*"],
        ps: ["Le CD-ROM apporte une capacité de stockage largement supérieure à celle des cartouches. Il ouvre la porte à des musiques plus riches, à des voix, à des cinématiques et à des mondes qui peuvent multiplier les ambiances sans être limités par le format précédent.", "L’épisode présente ce choix comme l’un des moteurs de la réussite de Sony. La PlayStation ne vend pas seulement une puissance supplémentaire : elle vend une nouvelle grammaire visuelle, fondée sur la 3D, le disque et la mise en scène."],
      },
      {
        type: "stat",
        stat: {
          value: "09",
          label: ["CHAPITRES POUR", "RACONTER UNE RÉVOLUTION"],
          foot: "HISTOIRE · JEUX · SOUVENIRS",
        },
        h2: ["LES JEUX", "*QUI RESTENT.*"],
        ps: ["La console est aussi devenue une mémoire collective grâce à sa bibliothèque. *Rage Racer*, *Tekken 3*, *Wipeout*, *Tomb Raider*, *Gran Turismo*, *Castlevania: Symphony of the Night*, *Metal Gear Solid*, *Final Fantasy VII* et *Crash Bandicoot* apparaissent comme autant de portes d’entrée vers cette époque.", "Ces jeux ne proposent pas tous la même expérience. Leur point commun est d’avoir donné une forme reconnaissable à la promesse PlayStation : vitesse, cinéma, exploration, compétition, aventure et personnages capables de devenir des icônes."],
      },
      {
        type: "section",
        quote: "« Dans beaucoup de foyers, “jouer” a fini par se dire “faire une Play”. »",
        h2: ["CULTURE", "*QUI S’INSTALLE.*"],
        ps: ["Le dossier insiste sur la dimension sociale de la console. En Algérie comme ailleurs, le mot “Play” devient une façon ordinaire de désigner le jeu vidéo. Les parties de *PES* ou d’*ISS* transforment la console en lieu de rendez-vous, de compétition et de négociation entre amis.", "Les souvenirs évoqués — câbles abîmés, échanges de jeux, difficultés rencontrées dans certains titres comme *Harry Potter* — donnent à l’histoire une dimension concrète. L’héritage de la PS1 ne se trouve pas uniquement dans ses chiffres, mais dans les habitudes qu’elle a créées."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["LA PREMIÈRE", "*RESTE PRÉSENTE.*"],
      p: "La PlayStation 1 a préparé le terrain pour les consoles modernes, mais son héritage est aussi affectif. Elle a rendu visibles de nouveaux mondes et a donné à toute une génération des souvenirs à partager.",
    },
    next: {
      kicker: "LES AUTRES DOSSIERS",
      h2: ["POURSUIVEZ", "*LA LECTURE.*"],
      to: "/dossiers",
      label: "Retour aux dossiers",
    },
  },

  'choc-generations-gaming': {
    slug: "choc-generations-gaming",
    videoId: "t1Re8ki_gsw",
    galleryKey: "dossier-generations",
    label: {
      dossier: "DOSSIER",
      section: "CULTURE GAMING",
      meta: "ENTRETIEN · 27 MIN",
    },
    eyebrow: "Old school vs new school",
    h1: ["LE CHOC", "*DES GÉNÉRATIONS.*"],
    dek: "Avec Chaft et El Joueur, Let’s Play confronte deux façons de vivre le jeu vidéo : le souvenir des salles d’arcade et l’énergie des communautés en ligne.",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "04.12.2025"],
    videoTitle: "Old School vs New School Gamers — Let’s Play Official",
    videoNote: "Ce dossier accompagne l’entretien de Chaft avec El Joueur, créateur de contenu et témoin d’une génération passée de la console familiale aux communautés numériques.",
    sidebar: {
      kicker: "DANS CET ÉPISODE",
      title: "LE CHAPITRAGE",
      button: "Voir l’épisode",
    },
    chapters: [
      ["00:00", 0, "Introduction"],
      ["01:29", 89, "Comment tout a commencé"],
      ["04:56", 296, "Qui est El Joueur ?"],
      ["07:05", 425, "Le gaming à travers les époques"],
      ["07:41", 461, "L’accessibilité du jeu vidéo"],
      ["11:20", 680, "Les jeux qui nous ont marqués"],
      ["16:14", 974, "L’ère des mises à jour"],
      ["19:04", 1144, "Graphismes ou gameplay ?"],
      ["21:06", 1266, "Quelle est la meilleure époque ?"],
      ["24:31", 1471, "Le hackathon Algérie Télécom"],
      ["25:50", 1550, "Conclusion"]
    ],
    intro: {
      kicker: "LE SUJET",
      lead: "La question “quelle génération a connu la meilleure époque ?” ressemble à un débat de nostalgie. Elle révèle surtout que le jeu vidéo change avec les outils, les habitudes et les lieux où les joueurs se retrouvent.",
      ps: ["Dans cet épisode de *Journal du Geek*, Chaft et El Joueur remontent le fil de cette transformation. Leur conversation va des consoles Sega et Nintendo aux jeux mobiles, de la PS2 aux FPS compétitifs, puis des téléviseurs cathodiques à Discord."],
    },
    blocks: [
      {
        type: "section",
        quote: "« Chaque génération croit défendre ses jeux. En réalité, elle défend aussi le lieu et les personnes avec qui elle a joué. »",
        h2: ["AVANT LE", "*CHOC DES ÉPOQUES.*"],
        ps: ["Le débat commence avec les anciennes rivalités entre Sega et Nintendo, puis avec l’opposition durable entre PC et consoles. À cette époque, le matériel impose davantage de limites et chaque machine possède une identité très marquée.", "Ces contraintes participent à la mémoire des joueurs. Elles rendent les choix techniques visibles et transforment les différences entre plateformes en véritables cultures de jeu."],
      },
      {
        type: "dark",
        kicker: "L’ACCÈS AU JEU",
        h2: ["DU SALON", "*AU TÉLÉPHONE.*"],
        ps: ["Pour El Joueur, l’arrivée de titres comme *Free Fire* et *PUBG* a changé l’accès au jeu vidéo en Algérie. Le téléphone ne remplace pas simplement la console : il permet à des joueurs qui n’auraient pas pu s’équiper de participer à une culture mondiale.", "Cette démocratisation déplace aussi les habitudes. Le jeu devient plus immédiat, plus connecté et souvent plus dépendant d’un service qui évolue après sa sortie. L’accessibilité progresse, mais la relation au produit change."],
      },
      {
        type: "stat",
        stat: {
          value: "11",
          label: ["CHAPITRES POUR", "TRAVERSER LES ÉPOQUES"],
          foot: "ARCADE · CRÉATION · COMMUNAUTÉ",
        },
        h2: ["LES JEUX", "*QUI FORMENT.*"],
        ps: ["El Joueur raconte ses débuts sur PS2, autour de 2005-2006, et l’influence de *Sly Cooper*. Les images d’archives de ses premières vidéos montrent ensuite comment une passion de joueur peut devenir une pratique de créateur.", "Le parcours passe aussi par *Counter-Strike 1.6* et *Half-Life*, par les salles d’arcade et par les jeux qui ont marqué l’enfance : *Sonic*, *Aladdin* ou *Donkey Kong Country*. Les références diffèrent, mais chaque époque possède ses jeux-formateurs."],
      },
      {
        type: "section",
        quote: "« Le gameplay garde une idée en vie plus longtemps que la nouveauté d’un rendu. »",
        h2: ["GAMEPLAY", "*CONTRE IMAGE.*"],
        ps: ["Le débat sur les graphismes oppose moins deux générations qu’il ne pose une question de durée. Un jeu peut impressionner au lancement, mais ce sont ses mécaniques qui déterminent souvent l’envie d’y revenir.", "L’épisode critique également l’ère des sorties incomplètes et des mises à jour du premier jour. Les anciens jeux pouvaient être imparfaits, mais ils étaient livrés comme des objets finis. Les jeux modernes peuvent corriger davantage de problèmes, au prix d’une expérience plus évolutive et moins définitive."],
      },
      {
        type: "dark",
        kicker: "LE TROISIÈME LIEU",
        h2: ["JOUER", "*ENSEMBLE.*"],
        ps: ["Les salles d’arcade, les salons et les parties locales ont longtemps servi de lieux de rencontre. Aujourd’hui, Discord et les espaces numériques remplissent une fonction comparable : ils permettent de rester ensemble, même lorsque les joueurs ne partagent plus la même pièce.", "La technologie a donc déplacé la communauté sans la supprimer. La nostalgie porte sur les écrans et les manettes, mais aussi sur une forme de présence sociale que chaque génération réinvente."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["IL N’Y A PAS", "*QU’UNE BONNE ÉPOQUE.*"],
      p: "Les générations ne s’annulent pas. Elles ajoutent des façons de jouer, de créer et de se retrouver. Le meilleur héritage du gaming est peut-être cette capacité à faire coexister le souvenir d’un CRT et la conversation d’un serveur Discord.",
    },
    next: {
      kicker: "LES AUTRES DOSSIERS",
      h2: ["POURSUIVEZ", "*LA LECTURE.*"],
      to: "/dossiers",
      label: "Retour aux dossiers",
    },
  },

  '20-ans-xbox-360': {
    slug: "20-ans-xbox-360",
    videoId: "8NqnTzVh5O0",
    galleryKey: "dossier-xbox-360",
    label: {
      dossier: "DOSSIER",
      section: "HISTOIRE DU GAMING",
      meta: "RÉTROSPECTIVE · 21 MIN",
    },
    eyebrow: "20 ans de Xbox 360",
    h1: ["XBOX 360,", "*UNE GÉNÉRATION.*"],
    dek: "Retour sur la Xbox 360, la machine qui a installé la haute définition dans les salons, transformé le jeu en ligne et marqué l’ère HD malgré le traumatisme du Red Ring of Death.",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "27.11.2025"],
    videoTitle: "20 سنة على Xbox 360: الأسطورة لي بدّلت عالم الألعاب — Let’s Play Official",
    videoNote: "Ce dossier accompagne l’épisode de *Journal du Geek* consacré aux vingt ans de la Xbox 360, avec Chaft et Rami.",
    sidebar: {
      kicker: "DANS CET ÉPISODE",
      title: "LE CHAPITRAGE",
      button: "Voir l’épisode",
    },
    chapters: [
      ["00:00", 0, "Introduction"],
      ["01:10", 70, "La première bataille de Microsoft"],
      ["01:34", 94, "La stratégie Xbox 360"],
      ["02:14", 134, "Le hardware"],
      ["04:50", 290, "Les jeux légendaires"],
      ["08:10", 490, "Xbox Live"],
      ["10:15", 615, "Kinect"],
      ["12:31", 751, "Le Red Ring of Death"],
      ["16:04", 964, "L’héritage de la Xbox 360"],
      ["18:53", 1133, "Le modem XGS-PON"],
      ["20:37", 1237, "Conclusion"]
    ],
    intro: {
      kicker: "LE SUJET",
      lead: "La Xbox 360 n’a pas gagné sa génération par la puissance seule. Elle a changé le rythme de l’industrie, la place du jeu en ligne et la manière dont une console pouvait devenir un service.",
      ps: ["Dans cet épisode, Chaft et Rami reviennent sur le lancement de 2005, arrivé un an avant celui de la PlayStation 3. Ils racontent une machine pensée pour prendre de vitesse Sony, installer le HD dans les foyers et faire de Xbox Live le centre d’une nouvelle expérience connectée."],
    },
    blocks: [
      {
        type: "section",
        quote: "« La Xbox 360 a transformé la console en plateforme : un appareil, un compte, une communauté et des jeux qui continuent d’évoluer. »",
        h2: ["PRENDRE", "*DE L’AVANCE.*"],
        ps: ["Microsoft arrive dans cette génération avec le souvenir d’une première Xbox encore loin de la domination de la PS2. La stratégie de la 360 consiste à agir tôt, à proposer la haute définition et à rendre immédiatement visible la différence entre l’ancienne génération et la nouvelle.", "Le pari est industriel autant que culturel. La console doit devenir le lieu où l’on joue, mais aussi celui où l’on se connecte, télécharge, discute et construit un profil de joueur."],
      },
      {
        type: "dark",
        kicker: "LE HARDWARE",
        h2: ["UNE MANETTE", "*QUI S’IMPOSE.*"],
        ps: ["La manette Xbox 360 installe ses sticks asymétriques comme une référence durable. Son ergonomie devient un repère pour les joueurs console et influence aussi de nombreux accessoires destinés au PC.", "L’épisode évoque également le passage du modèle Fat à la Slim et l’évolution du stockage, de capacités modestes aux disques durs plus confortables. La machine change de forme, mais conserve une identité immédiatement reconnaissable."],
      },
      {
        type: "stat",
        stat: {
          value: "11",
          label: ["CHAPITRES POUR", "RACONTER L’ÈRE HD"],
          foot: "HARDWARE · JEUX · SERVICES",
        },
        h2: ["UNE BIBLIOTHÈQUE", "*QUI DÉBORDE.*"],
        ps: ["La force de la Xbox 360 passe par ses jeux. Les grands portages de *Battlefield 3*, *Red Dead Redemption* et *GTA V* côtoient les phénomènes maison comme *Halo 3* et *Gears of War*.", "*Fable*, *Forza*, *Skyrim*, *Call of Duty* et de nombreuses productions tierces donnent à la console une bibliothèque capable de toucher plusieurs publics. C’est aussi l’époque où les exclusivités et les jeux multiplateformes se livrent une bataille particulièrement visible."],
      },
      {
        type: "section",
        quote: "« Avec Xbox Live, la partie ne s’arrête plus lorsque le disque quitte la console. »",
        h2: ["JOUER", "*EN RÉSEAU.*"],
        ps: ["Xbox Live donne une structure à la pratique en ligne. Les profils, les succès, les amis et les téléchargements créent un environnement persistant autour des jeux. Xbox Live Arcade ouvre en parallèle un espace pour des expériences plus courtes et des productions indépendantes comme *Limbo*.", "Les Avatars et l’interface participent à cette idée d’une console qui devient un espace social. La Xbox 360 prépare ainsi les services qui définiront les générations suivantes."],
      },
      {
        type: "dark",
        kicker: "L’INNOVATION ET LA CRISE",
        h2: ["KINECT,", "*PUIS LES PANNES.*"],
        ps: ["Kinect promet de faire du joueur la manette. Son lancement rencontre un succès commercial important, avec une expérience pensée pour élargir le public et rendre le mouvement visible dans le salon. Mais l’effet de nouveauté ne suffit pas à maintenir la même dynamique sur la durée.", "Le Red Ring of Death reste l’ombre de la génération. Les premières machines souffrent de problèmes de surchauffe et de fiabilité qui obligent Microsoft à investir massivement dans les réparations et les garanties. La crise abîme l’image de la console sans effacer ce qu’elle a apporté à l’industrie."],
      },
      {
        type: "stat",
        stat: {
          value: "20",
          label: ["ANS D’UNE CONSOLE", "QUI A CHANGÉ LES RÈGLES"],
          foot: "MICROSOFT · XBOX LIVE · HD",
        },
        h2: ["UN HÉRITAGE", "*TOUJOURS ACTIF.*"],
        ps: ["Avec environ 86 millions de consoles vendues face à une PlayStation 3 autour de 87 millions, la Xbox 360 termine sa génération au coude-à-coude avec Sony. Son influence se mesure pourtant au-delà des chiffres.", "La console a normalisé le jeu connecté, les succès, les services numériques et les interfaces de communauté. Pour la rédaction, elle reste la console la plus marquante de l’ère HD : imparfaite, mais décisive."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["UNE CONSOLE", "*QUI A LAISSÉ SA TRACE.*"],
      p: "La Xbox 360 a connu le succès, l’innovation et une crise technique historique. Son héritage tient dans cette combinaison : une manette devenue standard, des jeux mémorables et la première vraie sensation d’un salon connecté.",
    },
    next: {
      kicker: "LES AUTRES DOSSIERS",
      h2: ["POURSUIVEZ", "*LA LECTURE.*"],
      to: "/dossiers",
      label: "Retour aux dossiers",
    },
  },

  '25-ans-playstation-2': {
    slug: "25-ans-playstation-2",
    videoId: "A2VPhWOUMHI",
    galleryKey: "dossier-playstation-2",
    label: {
      dossier: "DOSSIER",
      section: "HISTOIRE DU GAMING",
      meta: "RÉTROSPECTIVE · 18 MIN",
    },
    eyebrow: "25 ans de PlayStation 2",
    h1: ["LA REINE", "*DES CONSOLES.*"],
    dek: "Vingt-cinq ans après son lancement, la PlayStation 2 reste une référence mondiale : un lecteur DVD, une bibliothèque immense et des souvenirs qui dépassent largement le jeu vidéo.",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "07.11.2025"],
    videoTitle: "PS2 Turns 25 — Let’s Play Official",
    videoNote: "Ce dossier accompagne l’épisode de *Journal du Geek* consacré aux 25 ans de la PlayStation 2, avec Chaft et Papou.",
    sidebar: {
      kicker: "DANS CET ÉPISODE",
      title: "LE CHAPITRAGE",
      button: "Voir l’épisode",
    },
    chapters: [
      ["00:00", 0, "Introduction"],
      ["01:24", 84, "L’écran de démarrage"],
      ["02:26", 146, "La console la plus vendue"],
      ["03:01", 181, "La sortie de la PS2"],
      ["03:43", 223, "Les fonctionnalités"],
      ["05:21", 321, "Les manettes"],
      ["05:43", 343, "La rétrocompatibilité"],
      ["06:10", 370, "L’ancêtre de Kinect"],
      ["07:18", 438, "Les jeux qui nous ont marqués"],
      ["11:43", 703, "Le phénomène PlayStation 2"],
      ["13:26", 806, "Le modèle des consoles suivantes"],
      ["15:46", 946, "Les souvenirs"],
      ["16:47", 1007, "Les références à Goldorak"],
      ["17:58", 1078, "Conclusion"]
    ],
    intro: {
      kicker: "LE SUJET",
      lead: "La PlayStation 2 est devenue la console la plus vendue de l’histoire parce qu’elle a compris que le jeu vidéo pouvait être à la fois une machine, un lecteur multimédia et un objet culturel.",
      ps: ["Dans cet épisode, Chaft et Papou reviennent sur le lancement de 2000, sur l’étrange écran de démarrage de la console et sur le catalogue qui a accompagné toute une génération. Leur récit associe architecture technique, marketing, cinéma et souvenirs de joueurs."],
    },
    blocks: [
      {
        type: "section",
        quote: "« La PS2 n’est pas entrée dans les salons uniquement par les jeux : elle y est entrée par le DVD, puis elle y est restée par les souvenirs. »",
        h2: ["UN ÉCRAN", "*QUI INTRIGUE.*"],
        ps: ["L’écran de démarrage de la PlayStation 2 fait partie de ses signes les plus reconnaissables. Les colonnes et les cubes blancs changent selon les données présentes sur la carte mémoire, donnant à chaque console une apparence légèrement différente.", "Ce détail transforme une séquence technique en signature émotionnelle. Avant même d’arriver au menu, le joueur retrouve une machine qui semble conserver la trace de ses propres parties."],
      },
      {
        type: "dark",
        kicker: "LA RÉVOLUTION DVD",
        h2: ["UNE CONSOLE", "*FAMILIALE.*"],
        ps: ["Le lecteur DVD est l’un des grands avantages de la PS2. À son lancement, la console propose une porte d’entrée abordable vers un format qui change la manière de regarder des films. Sony ne vend donc pas seulement un appareil de jeu : la machine devient un équipement du salon.", "Cette polyvalence aide la PlayStation 2 à dépasser le public traditionnel des joueurs. Le DVD crée une justification familiale à l’achat, tandis que les jeux construisent ensuite une relation durable avec la console."],
      },
      {
        type: "stat",
        stat: {
          value: "14",
          label: ["CHAPITRES POUR", "RACONTER UN PHÉNOMÈNE"],
          foot: "TECHNOLOGIE · DVD · CULTURE",
        },
        h2: ["UNE ARCHITECTURE", "*À DOMPTER.*"],
        ps: ["L’Emotion Engine donne à la console une réputation de puissance, mais sa conception rend aussi le développement complexe pour les studios tiers. L’aliasing, la mémoire et les contraintes de programmation obligent les équipes à trouver des solutions très spécifiques.", "La PS2 est ainsi une machine paradoxale : difficile à maîtriser, mais capable de résultats visuels et techniques qui semblaient improbables au début de la génération. Sa courbe d’apprentissage participe à la diversité de sa bibliothèque."],
      },
      {
        type: "section",
        quote: "« Une génération entière a découvert la 3D, le cinéma et l’aventure dans la même bibliothèque. »",
        h2: ["LES JEUX", "*QUI ONT TOUT CHANGÉ.*"],
        ps: ["La liste des jeux évoqués suffit à mesurer l’ampleur de l’héritage : *GTA*, *Devil May Cry*, *Metal Gear Solid*, *Final Fantasy*, *God of War*, *Tekken 5*, *Okami*, *Shadow of the Colossus*, *Jak and Daxter*, *Ratchet & Clank*, *Onimusha*, *Final Fantasy X* et *Pro Evolution Soccer 6*.", "Ces jeux ne forment pas un genre unique. Ils montrent plutôt la capacité de la PS2 à accueillir le blockbuster, le jeu de combat, l’aventure expérimentale, le RPG, le sport et les expériences qui semblaient impossibles ailleurs."],
      },
      {
        type: "dark",
        kicker: "L’HÉRITAGE",
        h2: ["UNE FORMULE", "*DEVENUE STANDARD.*"],
        ps: ["La PlayStation 2 a laissé un modèle qui dépasse ses composants : une identité forte, une technologie identifiable, des exclusivités, une compatibilité avec le passé et une présence dans la culture populaire.", "Les générations suivantes ont tenté de prolonger cette formule, avec des réussites et des accidents industriels comme celui que l’émission associe aux débuts de la PS3. La PS2 reste le point d’équilibre auquel Sony continue d’être comparé."],
      },
      {
        type: "stat",
        stat: {
          value: "25",
          label: ["ANS D’UNE CONSOLE", "QUI A DÉFINI UN SALON"],
          foot: "JEUX · DVD · SOUVENIRS",
        },
        h2: ["UNE CONSOLE", "*QUI RESTE.*"],
        ps: ["Les chiffres de vente peuvent varier selon les sources, mais l’ordre de grandeur ne change pas : la PS2 demeure la console la plus vendue de l’histoire avec environ 160 millions d’exemplaires. Sa performance commerciale n’explique pas à elle seule son statut.", "La console est restée dans les mémoires parce qu’elle a accompagné des passages importants : l’arrivée du DVD, les premières expériences en ligne et la découverte de mondes comme ceux de *GTA San Andreas*, *God of War* ou *Metal Gear Solid 3*."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["LA REINE", "*EST TOUJOURS LÀ.*"],
      p: "La PlayStation 2 a réussi à être une console de jeu, un lecteur DVD et un souvenir commun. Vingt-cinq ans plus tard, son héritage tient dans cette capacité rare à avoir changé à la fois la technologie et les habitudes du salon.",
    },
    next: {
      kicker: "LES AUTRES DOSSIERS",
      h2: ["POURSUIVEZ", "*LA LECTURE.*"],
      to: "/dossiers",
      label: "Retour aux dossiers",
    },
  },

  'samsung-s85f-gta-6': {
    slug: "samsung-s85f-gta-6",
    videoId: "xMb0k-M425s",
    galleryKey: "dossier-samsung",
    label: {
      dossier: "DOSSIER",
      section: "MATÉRIEL & JEU",
      meta: "LECTURE LONGUE · 8 MIN",
    },
    eyebrow: "Aya Ngamiw × Samsung",
    h1: ["L’ÉCRAN", "*COMPTE AUSSI.*"],
    dek: "Dans le showroom Samsung, Aya Ngamiw met le S85F OLED 77 pouces à l’épreuve sur GTA VI, Call of Duty, EA SPORTS FC 27 et Street Fighter 6 — et repose la seule question qui vaille : qu’est-ce qu’on demande vraiment à un écran de jeu en 2026 ?",
    byline: ["PAR LA RÉDACTION LET’S PLAY", "04.12.2026"],
    videoTitle: "Samsung S85F 77 pouces OLED et GTA VI à 60 fps — Let’s Play Official",
    videoNote: "Épisode réalisé dans le showroom Samsung avec Aya Ngamiw : visite, entretien avec le Training Manager et sessions de jeu sur le S85F OLED 77 pouces.",
    sidebar: {
      kicker: "DANS CET ÉPISODE",
      title: "LE CHAPITRAGE",
      button: "Voir l’épisode",
    },
    chapters: [
      ["00:00", 0, "Introduction"],
      ["00:52", 52, "Le S85F OLED 77 pouces"],
      ["02:12", 132, "GTA VI à 60 fps : comment ça marche"],
      ["03:27", 207, "Les conseils aux parents"],
      ["03:57", 237, "Les specs du S85F OLED"],
      ["05:16", 316, "Pas de brûlure sur l’OLED ?"],
      ["05:34", 334, "Les jeux testés sur le téléviseur"],
      ["06:29", 389, "L’expérience visuelle"],
      ["07:01", 421, "Conclusion"]
    ],
    intro: {
      kicker: "LE SUJET",
      lead: "Choisir un écran pour jouer ne se résume plus à comparer des diagonales. Il faut regarder ce que le téléviseur accepte en entrée, ce qu’il fait des images qu’il reçoit, et le temps qu’il met à répondre.",
      ps: ["Le showroom Samsung est un bon terrain d’observation : des dizaines de dalles, toutes les tailles, tous les prix, et une question qui revient dès qu’on branche une console. Le S85F OLED 77 pouces sert de fil rouge à l’épisode, avec une session GTA VI au centre et une promesse à vérifier — celle des 60 images par seconde."],
    },
    blocks: [
      {
        type: "section",
        quote: "« Un écran 120 Hz ne fabrique pas des images : il restitue celles que la console lui envoie. »",
        h2: ["60 FPS,", "*MODE D’EMPLOI.*"],
        ps: ["À 60 images par seconde, chaque image dispose de 16,7 millisecondes pour être calculée et affichée. À 30 images, ce budget double, à 33,3 millisecondes. Toute la différence tient dans cette arithmétique : une dalle rapide ne compense pas un moteur de jeu qui plafonne, et un jeu fluide ne sauve pas un écran qui répond trop lentement.", "Le point mérite d’être posé clairement, parce que le titre de l’épisode est une question. GTA VI, sorti le 19 novembre 2026 sur PS5, PS5 Pro et Xbox Series X|S, vise 30 images par seconde sur toutes les consoles : Rockstar l’a écrit noir sur blanc à l’ouverture des préchargements, et Digital Foundry mesure une résolution interne d’environ 1440p, sans mode 40 ni 60 fps au lancement. Un téléviseur 120 Hz ne change pas ce plafond. Il rend simplement le 30 images le plus propre possible, et il laisse de la marge pour les jeux qui, eux, montent à 60 ou à 120."],
      },
      {
        type: "dark",
        kicker: "LA FICHE TECHNIQUE",
        h2: ["CE QU’IL", "*ACCEPTE VRAIMENT.*"],
        ps: ["Derrière la diagonale de 77 pouces, le S85F OLED est un écran 4K (3 840 × 2 160) à dalle 120 Hz, avec quatre entrées HDMI 2.1 capables de recevoir du 4K à 120 Hz. C’est cette combinaison — bande passante, fréquence et compatibilité — qui décide de ce qu’une PS5 ou une Xbox peut réellement envoyer.", "S’y ajoutent les outils qui comptent manette en main : le VRR FreeSync Premium pour absorber les variations d’images, l’ALLM qui bascule le téléviseur en mode jeu dès qu’une console démarre, et le HGiG pour que le HDR suive les réglages du jeu plutôt que ceux de la dalle. Le processeur NQ4 AI Gen2 et l’OLED HDR s’occupent du reste, y compris du HDR10+ adaptatif."],
      },
      {
        type: "stat",
        stat: {
          value: "120",
          label: ["HZ SUR LA DALLE,", "4 ENTRÉES HDMI 2.1"],
          foot: "VRR · ALLM · HGiG",
        },
        h2: ["PAS DE", "*BRÛLURE ?*"],
        ps: ["La question revient à chaque OLED, et l’épisode y consacre un chapitre entier. La réponse honnête tient en deux temps. D’abord, les constructeurs ont empilé des garde-fous : décalage régulier des pixels, baisse de luminosité des logos fixes, rafraîchissement des pixels, et économiseur d’écran déclenché après deux minutes d’image figée — une fonction que Samsung documente comme non désactivable.", "Ensuite, ces protections réduisent le risque, elles ne l’annulent pas. Une interface de jeu affichée des centaines d’heures au même endroit reste le pire cas de figure pour une dalle organique. Sur une utilisation familiale et variée — séries, sport, jeux différents — le sujet reste théorique ; sur un jeu de tir joué tous les soirs avec la même barre de vie, mieux vaut connaître les réglages Panel Care et ne pas pousser la luminosité en permanence."],
      },
      {
        type: "section",
        quote: "« La bonne diagonale est celle qui laisse encore de la place pour s’asseoir. »",
        h2: ["LA TAILLE,", "*ET LA DISTANCE.*"],
        ps: ["Un 77 pouces impressionne dans un showroom, beaucoup moins dans un salon de 18 mètres carrés. Plus l’écran est grand, plus le recul nécessaire augmente : trop près, l’image perd en cohérence et l’œil fatigue ; trop loin, la définition 4K devient un argument théorique.", "L’épisode consacre aussi un passage aux parents, et ce n’est pas un détail. L’écran du salon est souvent partagé : dessins animés le matin, match l’après-midi, jeu le soir. Choisir un téléviseur, c’est arbitrer entre ces usages, pas seulement optimiser une session de jeu — et c’est peut-être là que le S85F, avec ses modes d’image et son traitement anti-reflet, trouve sa vraie place."],
      }
    ],
    take: {
      eyebrow: "Le point de vue Let’s Play",
      h2: ["LE MATÉRIEL", "*NE JOUE PAS SEUL.*"],
      p: "Un bon téléviseur ne rend pas un jeu plus rapide : il rend visible ce que la console a calculé, sans le trahir. C’est un maillon de la chaîne, pas un argument de vente. La vraie question reste celle du jeu qu’on veut jouer, de la pièce où on le joue et du recul dont on dispose.",
    },
    next: {
      kicker: "DOSSIER PRÉCÉDENT",
      h2: ["LA PS2,", "*LA REINE.*"],
      to: "/dossiers/25-ans-playstation-2",
      label: "Lire le dossier",
    },
  },
};

/** Un dossier par sa route : `samsung-s85f-gta-6` → contenu français. */
export function getDossier(slug) {
  return dossiers[slug] || null;
}

/** Tous les dossiers, dans l’ordre du hub (du plus récent au plus ancien). */
export function allDossiers() {
  return dossierSlugs.map((slug) => dossiers[slug]).filter(Boolean);
}
