// Édition du jeudi 24 décembre 2026. Chaque article distingue la date de
// l'annonce officielle de la date de l'événement : PlatinumGames publie le 23
// décembre sur son blog officiel une table ronde où la direction confirme la
// mise en pause de Project G.G., Nintendo rassemble le 21 décembre ses démos et
// jeux gratuits sur Switch 2 et Switch, Disney annonce le 22 décembre
// qu'Avengers: Doomsday a franchi le milliard de dollars en six jours, et
// SpaceX détaille le vol 16 de Starship (21-22 décembre), premier lanceur
// orbital récupéré en entier.
export const editionDate = '24.12.2026';
export const editionIsoDate = '2026-12-24';
const art = (name) => `news/2026-12-24/${name}.svg`;

export const dailyStories = {
  'platinumgames-project-gg-en-pause-23-decembre': {
    date: editionDate, category: 'GAMING · PLATINUMGAMES', title: 'PROJECT G.G.',
    accent: 'MIS EN PAUSE.', cover: 'PLATINUMGAMES · PROJECT G.G.',
    dek: 'PlatinumGames confirme sur son blog officiel que le développement de Project G.G. est en pause. Le studio de Bayonetta dit avoir donné la priorité à un autre grand projet et revoir sa façon de créer ses jeux.',
    lead: 'L’aveu figure dans la première partie d’une table ronde publiée le 23 décembre sur le blog officiel de PlatinumGames, menée par Katsuhiko Hayashi, du groupe Famitsu. Quatre responsables y participent, dont le PDG et directeur créatif Atsushi Inaba et le vice-président Takao Yamane.',
    intro: 'Project G.G., jeu de héros annoncé il y a plusieurs années, ne donnait plus de nouvelles depuis longtemps. Atsushi Inaba le dit sans détour : le studio ne l’avait pas annoncé publiquement, mais son développement est à l’arrêt. Aucune date de reprise n’est donnée.',
    h2: 'UN PROJET BÂTI « À L’ANCIENNE »',
    p1: 'Selon Atsushi Inaba, Project G.G. était développé selon l’ancienne méthode du studio, et ses fondations ne permettaient pas d’absorber les défis supplémentaires d’un projet de grande ampleur. Il décrit une époque où l’on acceptait tout « tant que c’était amusant », avec des chantiers qui s’arrêtaient puis repartaient à mesure qu’ils grossissaient.',
    p2: 'Takao Yamane précise que l’entreprise a choisi de prioriser un autre projet, apparu à peu près au même moment, sans pouvoir en dire plus. Il ajoute que « rien n’est fixé » pour Project G.G. et que le studio ne peut pas affirmer qu’il ne sera jamais repris : le jeu n’est donc pas officiellement annulé.',
    quote: 'Our old way of making games had hit a wall.', quoteBy: 'ATSUSHI INABA, PDG DE PLATINUMGAMES, BLOG OFFICIEL, 23 DÉCEMBRE 2026',
    h2b: 'UN STUDIO TOURNÉ VERS L’INTERNATIONAL',
    p3: 'Le studio dit changer sa manière de travailler, y compris la façon de décider si une idée est amusante : un retour en arrière qui prenait une ou deux semaines peut désormais coûter trois ou quatre mois. Takao Yamane explique aussi démarcher davantage d’éditeurs internationaux, alors que 80 à 90 % des ventes des jeux PlatinumGames se font hors du Japon.',
    p4: 'Atsushi Inaba assure que la relation avec Tencent, entré au capital du studio, « n’a pas changé du tout ». Aucun nouveau titre n’est nommé, mais la direction se dit débordée de travail. La table ronde compte trois parties ; la suivante doit porter sur l’organisation du développement.',
    take: 'À RETENIR', takeText: 'Le 23 décembre 2026, sur son blog officiel, PlatinumGames confirme que le développement de Project G.G. est en pause : le jeu reposait sur une méthode de travail que le studio abandonne, et un autre grand projet a été jugé prioritaire. La direction refuse de parler d’annulation définitive et ne donne aucune date de reprise.',
    sourceName: 'PLATINUMGAMES', source: 'Source officielle : PLATINUMGAMES, « Action, Reinvented: Where PlatinumGames Stands Today and What Comes Next » (partie 1), blog officiel, publié le 23 décembre 2026 ; propos d’Atsushi Inaba et de Takao Yamane consultés le 24 décembre.',
    sourceUrl: 'https://www.platinumgames.com/official-blog/article/14112', sourceDate: '2026-12-23', sourceDetail: 'Lire la table ronde sur le blog de PlatinumGames',
    image: 'https://www.platinumgames.com/official-blog/wp-content/uploads/sites/2/2026/12/DSC7484_s.jpg',
    thumbnail: 'https://www.platinumgames.com/official-blog/wp-content/uploads/sites/2/2026/12/DSC7484_s.jpg',
    fallbackImage: art('gaming-platinumgames-project-gg'), imageAlt: 'Photo de la table ronde de la direction de PlatinumGames, publiée sur le blog officiel du studio.',
    imageCredit: 'PHOTO OFFICIELLE · PLATINUMGAMES',
    credit: 'Photo reprise du billet officiel de PlatinumGames du 23 décembre 2026. Le billet n’intègre aucune vidéo.',
    readTime: '3 MIN DE LECTURE', sentiment: 'negative',
    keywords: 'PLATINUMGAMES PROJECT G.G. PAUSE DÉVELOPPEMENT ATSUSHI INABA TAKAO YAMANE TENCENT BAYONETTA FAMITSU TABLE RONDE 23 DÉCEMBRE 2026',
  },
  'nintendo-switch-2-demos-gratuites-fetes-2026': {
    date: editionDate, category: 'GAMING · NINTENDO', title: 'SWITCH 2',
    accent: 'LES DÉMOS DES FÊTES.', cover: 'NINTENDO · ESSAIS GRATUITS',
    dek: 'Nintendo rassemble les démos et jeux gratuits de l’eShop sur Switch 2 et Switch : Donkey Kong Bananza, Resident Evil Requiem, Monster Hunter Wilds ou Fortnite peuvent s’essayer sans rien payer pendant les fêtes.',
    lead: 'La liste est publiée le 21 décembre sur le site européen de Nintendo, au moment où de nombreuses consoles sont offertes à Noël. Elle réunit des démos de jeux payants et des titres gratuits au démarrage, tous téléchargeables depuis le Nintendo eShop.',
    intro: 'Le billet ne crée pas de nouvelle offre : il regroupe ce qui existe déjà en essai gratuit. Il distingue trois familles : les démos Nintendo Switch 2, les démos Nintendo Switch et les jeux gratuits au démarrage, proposés sur les deux consoles.',
    h2: 'DONKEY KONG, RESIDENT EVIL ET FOX',
    p1: 'Côté Switch 2, Nintendo met en avant les démos de Donkey Kong Bananza, Splatoon Raiders, Yoshi and the Mysterious Book et Star Fox, aux côtés de grosses productions tierces : Resident Evil Requiem, Monster Hunter Wilds, Metaphor: ReFantazio et Street Fighter 6. De quoi tester la console sans acheter de jeu.',
    p2: 'Sur Switch, la liste cite Tomodachi Life: Living the Dream, Rhythm Paradise Groove, Kirby et le monde oublié, Metroid Dread, Final Fantasy Resonance et Just Dance. Le billet ne précise pas, jeu par jeu, la durée de chaque démo ni si la progression peut être reprise dans la version complète.',
    quote: 'Check out these free demos and free-to-play games on Nintendo Switch 2 and Nintendo Switch!', quoteBy: 'NINTENDO, SITE OFFICIEL, 21 DÉCEMBRE 2026',
    h2b: 'FORTNITE ET POKÉMON EN ACCÈS LIBRE',
    p3: 'Pour les jeux gratuits au démarrage, Nintendo liste Fortnite, Pokémon Champions, Apex Legends, Overwatch, Palia, Fall Guys, Sky: Children of the Light, Rocket League et Yu-Gi-Oh! Master Duel. Ces titres se téléchargent sans frais, mais peuvent proposer des achats en jeu.',
    p4: 'Le billet est publié par la branche britannique de Nintendo : la liste exacte et la disponibilité des démos peuvent varier selon l’eShop de chaque région. Les prix des jeux complets ne sont pas indiqués, et aucune réduction n’est associée à ces essais dans le billet.',
    take: 'À RETENIR', takeText: 'Le 21 décembre 2026, Nintendo publie la liste des démos et jeux gratuits au démarrage de l’eShop. Sur Switch 2, on peut notamment essayer Donkey Kong Bananza, Splatoon Raiders, Resident Evil Requiem ou Monster Hunter Wilds ; sur Switch, Metroid Dread ou Kirby et le monde oublié ; Fortnite et Pokémon Champions sont gratuits au démarrage.',
    sourceName: 'NINTENDO', source: 'Source officielle : NINTENDO, « Check out these free demos and free-to-play games on Nintendo Switch 2 and Nintendo Switch! », site officiel (Royaume-Uni), publié le 21 décembre 2026 ; liste des démos et des jeux gratuits consultée le 24 décembre.',
    sourceUrl: 'https://www.nintendo.com/en-gb/News/2026/December/Check-out-these-free-demos-and-free-to-play-games-on-Nintendo-Switch-2-and-Nintendo-Switch--3267451.html', sourceDate: '2026-12-21', sourceDetail: 'Lire la liste sur le site de Nintendo',
    image: 'https://www.nintendo.com/eu/media/images/news_12/2026/december_59/try_for_free_2026/16x9_Other_TryForFree2026_UK_en_image1280w.jpg',
    thumbnail: 'https://www.nintendo.com/eu/media/images/news_12/2026/december_59/try_for_free_2026/16x9_Other_TryForFree2026_UK_en_image1280w.jpg',
    fallbackImage: art('gaming-nintendo-demos-fetes'), imageAlt: 'Visuel officiel de Nintendo consacré aux démos et jeux gratuits sur Nintendo Switch 2 et Nintendo Switch.',
    imageCredit: 'VISUEL OFFICIEL · NINTENDO',
    credit: 'Visuel repris du billet officiel de Nintendo du 21 décembre 2026. Le billet n’intègre pas de vidéo dédiée.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'NINTENDO SWITCH 2 DÉMOS GRATUITES ESHOP DONKEY KONG BANANZA SPLATOON RAIDERS RESIDENT EVIL REQUIEM MONSTER HUNTER WILDS FORTNITE POKÉMON CHAMPIONS FÊTES 21 DÉCEMBRE 2026',
  },
  'cinema/avengers-doomsday-un-milliard-six-jours': {
    date: editionDate, category: 'CINÉMA · MARVEL STUDIOS', title: 'AVENGERS',
    accent: 'UN MILLIARD EN 6 JOURS.', cover: 'AVENGERS · DOOMSDAY',
    dek: 'Selon Disney, Avengers: Doomsday a dépassé le milliard de dollars au box-office mondial en six jours seulement. C’est le sixième film de 2026 à franchir ce cap et le 40e milliardaire issu des studios du groupe.',
    lead: 'The Walt Disney Company annonce le cap le 22 décembre, deux jours après avoir revendiqué pour le film le plus gros premier week-end de l’histoire aux États-Unis. La page a été mise à jour le 23 décembre.',
    intro: 'Le film des frères Russo, qui réunit de nouveau les Avengers, confirme ainsi son démarrage record. Disney ne donne pas, dans cette annonce, le montant exact atteint au sixième jour : il se contente d’indiquer que le seuil du milliard est franchi.',
    h2: 'DÉJÀ QUATRIÈME DE L’ANNÉE',
    p1: 'Avec ce score, Doomsday devient le sixième film sorti en 2026 à dépasser le milliard de dollars et se place déjà au quatrième rang des plus grosses recettes de l’année. Le 20 décembre, Disney annonçait 365 millions de dollars aux États-Unis et au Canada et 977,2 millions dans le monde pour le premier week-end.',
    p2: 'Disney souligne que les frères Russo ont réalisé trois des cinq plus gros week-ends de démarrage de l’histoire, aux États-Unis comme dans le monde. Le groupe avait déjà mis en avant le deuxième démarrage mondial de tous les temps, derrière Avengers: Endgame.',
    quote: 'The extraordinary fan reaction to Avengers: Doomsday has made that clear once again.', quoteBy: 'THE WALT DISNEY COMPANY, 22 DÉCEMBRE 2026',
    h2b: 'LE 40E MILLIARDAIRE DE DISNEY',
    p3: 'Selon Disney, 66 films ont dépassé le milliard dans l’histoire du box-office, et 40 d’entre eux viennent de ses studios, en comptant les films de 20th Century Studios et les Spider-Man milliardaires de Marvel Studios. Treize de ces quarante films portent la marque Marvel Studios.',
    p4: 'Ces chiffres sont communiqués par le studio lui-même, et ne détaillent ni la répartition par pays ni la part des salles premium. Les vacances de fin d’année, période forte pour les salles, diront jusqu’où le film peut grimper au classement de l’année.',
    take: 'À RETENIR', takeText: 'The Walt Disney Company annonce le 22 décembre 2026 qu’Avengers: Doomsday a dépassé le milliard de dollars au box-office mondial en six jours. Il devient le sixième film de 2026 à franchir ce cap, le quatrième plus gros succès de l’année et le 40e film milliardaire des studios Disney.',
    sourceName: 'THE WALT DISNEY COMPANY', source: 'Source officielle : THE WALT DISNEY COMPANY, « ‘Avengers: Doomsday’ Surpasses $1 Billion at the Global Box Office in Just Six Days », publié le 22 décembre 2026 et mis à jour le 23 ; classements et comparaisons consultés le 24 décembre.',
    sourceUrl: 'https://thewaltdisneycompany.com/news/avengers-doomsday-one-billion-global-box-office/', sourceDate: '2026-12-22', sourceDetail: 'Lire l’annonce de The Walt Disney Company',
    image: 'https://thewaltdisneycompany.com/app/uploads/2026/12/XEC1440_comp_WTA_v0650.1048-scaled.jpg',
    thumbnail: 'https://thewaltdisneycompany.com/app/uploads/2026/12/XEC1440_comp_WTA_v0650.1048-scaled.jpg',
    fallbackImage: art('cinema-avengers-doomsday-milliard'), imageAlt: 'Image officielle d’Avengers: Doomsday publiée par The Walt Disney Company pour annoncer le milliard de dollars.',
    imageCredit: 'IMAGE OFFICIELLE · MARVEL STUDIOS',
    credit: 'Image reprise de l’annonce officielle de The Walt Disney Company du 22 décembre 2026. L’annonce n’intègre aucune vidéo.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'AVENGERS DOOMSDAY MILLIARD DE DOLLARS BOX-OFFICE MONDIAL SIX JOURS MARVEL STUDIOS DISNEY RUSSO ENDGAME 2026 22 DÉCEMBRE 2026',
  },
  'tech/spacex-starship-flight-16-recuperation-complete': {
    date: editionDate, category: 'TECH · SPACEX', title: 'STARSHIP',
    accent: 'TOUT EST RÉCUPÉRÉ.', cover: 'STARSHIP · VOL 16',
    dek: 'Pour son 16e vol, Starship a été rattrapé en entier : le booster Super Heavy V3 puis le vaisseau sont revenus dans les bras de la tour de Starbase. SpaceX parle du premier lanceur orbital récupéré dans sa totalité.',
    lead: 'Le vol a décollé le lundi 21 décembre du Pad 2 de Starbase, au Texas, et le vaisseau est revenu le mardi 22. SpaceX détaille la mission sur sa page officielle, chronologie à l’appui, et y voit l’arrivée d’une fusée entièrement réutilisable.',
    intro: 'C’était aussi le premier lancement et le premier retour d’un booster Super Heavy de troisième génération, dit V3. Pendant la mission, Starship a déployé 24 satellites Starlink V3, tous contactés depuis le sol selon SpaceX, avant de revenir se poser.',
    h2: 'LE BOOSTER RATTRAPÉ EN SIX MINUTES',
    p1: 'Le Super Heavy a décollé sur ses 33 moteurs Raptor. Après la séparation à chaud, où le vaisseau allume six Raptor, le booster a effectué son allumage d’atterrissage et s’est glissé entre les « baguettes » de la tour 2 de Starbase : la capture intervient environ six minutes et demie après le départ.',
    p2: 'Le vaisseau a ensuite rejoint son orbite, déployé ses satellites pendant environ quarante minutes, puis effectué sa manœuvre de désorbitation près de 21 h 35 après le décollage. Il est rentré dans l’atmosphère environ trente-cinq minutes plus tard.',
    quote: 'Humanity now has a fully reusable rocket.', quoteBy: 'SPACEX, PAGE OFFICIELLE DU VOL 16 DE STARSHIP, DÉCEMBRE 2026',
    h2b: 'LE VAISSEAU RENTRE AU BERCAIL',
    p3: 'Pour finir, Starship a basculé à la verticale en rallumant trois Raptor et est descendu dans les bras de la tour de lancement : la capture est annoncée 22 h 32 min 09 s après le décollage. SpaceX parle de la première récupération d’un système de lancement orbital complet, étage et vaisseau.',
    p4: 'La page ne précise ni l’état des deux engins après leur retour, ni la date de leur prochain vol, ni s’ils voleront de nouveau. Récupérer un lanceur entier ne suffit pas encore à prouver qu’il peut repartir rapidement : c’est la prochaine étape à surveiller.',
    take: 'À RETENIR', takeText: 'Lancé le 21 décembre 2026 depuis Starbase, le vol 16 de Starship s’est achevé le 22 par la capture du vaisseau dans les bras de la tour, après celle du booster Super Heavy V3, une première. Starship a aussi déployé 24 satellites Starlink V3. SpaceX revendique le premier lanceur orbital récupéré en entier.',
    sourceName: 'SPACEX', source: 'Source officielle : SPACEX, « Starship Flight 16 », page officielle de la mission, publiée après le vol du 21 au 22 décembre 2026 ; chronologie, récupérations et déploiement des satellites consultés le 24 décembre.',
    sourceUrl: 'https://www.spacex.com/launches/starship-flight-16', sourceDate: '2026-12-22', sourceDetail: 'Lire la page officielle de SpaceX',
    image: 'https://content.spacex.com/cms-assets/assets/Flight_16_Website_Desktop_2_f2ce835ffe.jpg',
    thumbnail: 'https://content.spacex.com/cms-assets/assets/Flight_16_Website_Desktop_2_f2ce835ffe.jpg',
    fallbackImage: art('tech-starship-flight-16'), imageAlt: 'Image officielle du vol 16 de Starship publiée par SpaceX.',
    imageCredit: 'IMAGE OFFICIELLE · SPACEX',
    credit: 'Image reprise de la page officielle du vol 16 de Starship. La retransmission de SpaceX n’est pas diffusée sur une chaîne YouTube contrôlée : aucune vidéo n’est intégrée.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'SPACEX STARSHIP VOL 16 FLIGHT 16 SUPER HEAVY V3 CAPTURE TOUR CHOPSTICKS STARBASE STARLINK V3 RÉUTILISABLE 21 DÉCEMBRE 22 DÉCEMBRE 2026',
  },
};

export const dailyNewsListing = Object.entries(dailyStories).map(([key, story]) => ({
  to: `/news/${key}`, image: story.thumbnail, poster: story.thumbnail,
  fallbackImage: story.fallbackImage, alt: story.imageAlt,
  imageCredit: story.imageCredit, badge: story.category,
  kicker: `${story.date} · ${story.sourceName}`,
  title: `${story.title} ${story.accent}`, excerpt: story.dek,
  read: 'LIRE L’ARTICLE', sentiment: story.sentiment, keywords: story.keywords,
}));
export const gamingNews = dailyNewsListing.filter((story) =>
  !story.to.startsWith('/news/cinema/') && !story.to.startsWith('/news/tech/'));
export const dailySeoEntries = Object.fromEntries(Object.entries(dailyStories).map(([key, story]) => [
  `/news/${key}`, {
    title: `${story.title} ${story.accent} — Let’s Play`, description: story.dek,
    image: story.thumbnail, type: 'article', published: editionIsoDate,
    section: key.startsWith('cinema/') ? 'Actualités cinéma' : key.startsWith('tech/') ? 'Actualités tech' : 'Actualités gaming',
  },
]));
