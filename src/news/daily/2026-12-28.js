// Édition du lundi 28 décembre 2026. Chaque article distingue la date de
// l'annonce officielle de la date de l'événement : Nintendo publie le 24
// décembre la version 5.0 de son application Nintendo Today!, l'Esports
// Foundation présente sur le site de l'Esports Nations Cup le tournoi RIVALS
// prévu le 7 novembre 2027 à Riyad, Netflix fixe le 25 décembre la saison 5 de
// Bridgerton au 13 mai 2027, et Samsung dévoile le 21 décembre le teaser de
// The First Look 2027, sa conférence d'avant-CES du 4 janvier.
export const editionDate = '28.12.2026';
export const editionIsoDate = '2026-12-28';
const art = (name) => `news/2026-12-28/${name}.svg`;

export const dailyStories = {
  'nintendo-today-mise-a-jour-5-0-24-decembre': {
    date: editionDate, category: 'GAMING · NINTENDO', title: 'NINTENDO TODAY!',
    accent: 'VERSION 5.0.', cover: 'NINTENDO TODAY! · VERSION 5.0',
    dek: 'Nintendo a mis à jour le 24 décembre son application Nintendo Today! : la version 5.0 range désormais ses contenus en cinq catégories, dont des séries et des collections que chacun peut suivre selon ses goûts.',
    lead: 'L’annonce a été publiée le 24 décembre sur le site officiel de Nintendo of America. L’application pour smartphone, qui livre chaque jour les dernières nouvelles de Nintendo, s’organise maintenant autour de cinq catégories : News, Series, Collection, Daily et Game Guide.',
    intro: 'La logique change : au lieu d’un seul fil commun, l’accueil de l’application se compose en partie selon les centres d’intérêt du joueur. Il suffit d’appuyer sur « Follow » pour suivre une série de jeux ou une collection, et les contenus correspondants arrivent ensuite sur l’écran d’accueil.',
    h2: 'CINQ CATÉGORIES, DEUX À SUIVRE',
    p1: 'La catégorie News rassemble l’actualité de Nintendo, Nintendo Direct compris, et s’affiche pour tout le monde. Series détaille les jeux récemment sortis : jusqu’à quatre contenus par jour arrivent des séries suivies. Collection propose illustrations de personnages, bandes dessinées, vidéos et musiques, à raison de deux contenus par jour au maximum.',
    p2: 'Les choix se modifient depuis le bouton « View More » de l’accueil ou depuis le menu Content, en bas de l’écran, et s’appliquent dès le lendemain. Certaines collections sont livrées dans l’ordre, d’autres au hasard, signalées par la mention « Random » ; une collection non suivie montre tout de même un aperçu.',
    quote: 'Up to four pieces of content from the series you follow will appear on your Home screen each day.', quoteBy: 'NINTENDO OF AMERICA, ANNONCE DE LA VERSION 5.0, 24 DÉCEMBRE 2026',
    h2b: 'DES GUIDES LIÉS À VOTRE PARTIE',
    p3: 'Les deux dernières catégories restent toujours accessibles. Daily propose un contenu qui change chaque jour, renouvelé le lendemain. Game Guide réunit des vidéos de présentation et des informations de jeu, dont une partie dépend de la progression du joueur : il faut alors activer le partage des données de jeu du compte Nintendo.',
    p4: 'Nintendo Today! demande un compte Nintendo, une connexion internet permanente et un appareil sous iOS 16.0 ou Android 10.0 au minimum. Nintendo précise aussi que certaines actualités peuvent n’être distribuées qu’à une partie des utilisateurs.',
    take: 'À RETENIR', takeText: 'Le 24 décembre 2026, Nintendo a déployé la version 5.0 de Nintendo Today! : cinq catégories (News, Series, Collection, Daily, Game Guide), jusqu’à quatre contenus par jour pour les séries suivies et deux pour les collections, et des guides qui s’adaptent à la progression.',
    sourceName: 'NINTENDO', source: 'Source officielle : NINTENDO OF AMERICA, « Nintendo Today! app update brings new ways to categorize and follow your interests », publié le 24 décembre 2026 sur nintendo.com ; catégories, limites quotidiennes et conditions consultées le 28 décembre.',
    sourceUrl: 'https://www.nintendo.com/us/whatsnew/nintendo-today-app-update-brings-new-ways-to-categorize-and-follow-your-interests/', sourceDate: '2026-12-24', sourceDetail: 'Lire l’annonce de Nintendo',
    image: 'https://assets.nintendo.com/image/upload/q_auto/f_auto/c_fill,w_813/dpr_2.0/ncom/en_US/articles/2026/nintendo-today-app-update-brings-new-ways-to-categorize-and-follow-your-interests/Nintnedo-Today-V5',
    thumbnail: 'https://assets.nintendo.com/image/upload/q_auto/f_auto/c_fill,w_813/dpr_2.0/ncom/en_US/articles/2026/nintendo-today-app-update-brings-new-ways-to-categorize-and-follow-your-interests/Nintnedo-Today-V5',
    fallbackImage: art('gaming-nintendo-today'), imageAlt: 'Visuel officiel de Nintendo présentant la version 5.0 de l’application Nintendo Today!.',
    imageCredit: 'VISUEL OFFICIEL · NINTENDO',
    credit: 'Visuel repris de l’annonce officielle de Nintendo of America du 24 décembre 2026.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'NINTENDO TODAY! APPLICATION MISE À JOUR VERSION 5.0 NEWS SERIES COLLECTION DAILY GAME GUIDE FOLLOW NINTENDO DIRECT SMARTPHONE IOS ANDROID COMPTE NINTENDO 24 DÉCEMBRE 2026',
  },
  'esports/roblox-rivals-esports-nations-cup-2027': {
    date: editionDate, category: 'ESPORTS · ENC 2027', title: 'RIVALS',
    accent: 'REJOINT L’ENC 2027.', cover: 'RIVALS · ESPORTS NATIONS CUP',
    dek: 'L’Esports Foundation s’associe à Roblox pour ajouter RIVALS à l’Esports Nations Cup 2027 : 32 joueurs, chacun sous les couleurs de son pays, se disputeront 250 000 dollars le 7 novembre 2027 à Riyad.',
    lead: 'L’annonce figure sur le site officiel de l’Esports Nations Cup (ENC), la compétition par nations de l’Esports Foundation, également organisatrice de l’Esports World Cup. RIVALS, un jeu de tir en vue subjective construit sur Roblox autour de duels en manches, rejoint ainsi la programmation de la première édition.',
    intro: 'L’ENC présente l’accord comme une première pour Roblox, qui permettra à des joueurs de s’affronter au niveau international en représentant leur pays ou leur territoire. La compétition, repoussée de novembre 2026 à 2027, se tiendra à Riyad, en Arabie saoudite, de novembre à décembre 2027.',
    h2: 'DES CLASSEMENTS OUVERTS JUSQU’AU 22 JANVIER',
    p1: 'La route vers Riyad commence par des classements régionaux ouverts du 16 décembre 2026 au 22 janvier 2027, à 23 h 59 (heure d’Arabie saoudite), dans neuf régions. Ils attribuent seize invitations directes, une par pays au maximum. Pour participer, il suffit de parler au personnage de l’ENC dans le lobby de RIVALS.',
    p2: 'Des qualifications en ligne, à 64 joueurs par région, se jouent ensuite du 8 au 21 février 2027 et offrent quatorze places. Les deux dernières reviennent au meilleur joueur des pays du Golfe lors des qualifications Moyen-Orient et au vainqueur d’une qualification finale hors ligne. L’inscription est gratuite et ouverte dès 13 ans.',
    quote: 'The Esports Foundation is partnering with Roblox to bring RIVALS to the Esports Nations Cup (ENC) 2027 lineup.', quoteBy: 'ESPORTS NATIONS CUP, ANNONCE OFFICIELLE',
    h2b: 'UNE FINALE EN UNE SEULE JOURNÉE',
    p3: 'Le tournoi principal se joue en 1 contre 1 et en une seule journée. Quatre groupes de huit joueurs s’affrontent en poules, en une manche gagnante à cinq rounds, et les quatre premiers de chaque groupe passent en phase finale. Les seize qualifiés jouent alors au meilleur des trois manches, avant une grande finale au meilleur des cinq.',
    p4: 'Les joueurs peuvent concourir sur PC, mobile, tablette ou console. Ils doivent posséder la nationalité du pays représenté, et les moins de 18 ans ont besoin de l’accord d’un parent ou d’un tuteur, dont la présence, ou celle d’un accompagnateur agréé par l’ENC, est requise à Riyad.',
    take: 'À RETENIR', takeText: 'RIVALS, jeu de tir sur Roblox, rejoint l’Esports Nations Cup 2027 : 32 joueurs représentant leur pays s’affronteront en 1 contre 1 le 7 novembre 2027 à Riyad pour 250 000 dollars. Les classements qualificatifs sont ouverts jusqu’au 22 janvier 2027.',
    sourceName: 'ESPORTS NATIONS CUP', source: 'Source officielle : ESPORTS NATIONS CUP, « Roblox RIVALS Joins the Esports Nations Cup 2027 Lineup », annonce et page de la compétition sur esportsnationscup.com ; format, calendrier des qualifications, dotation et conditions consultés le 28 décembre 2026.',
    sourceUrl: 'https://esportsnationscup.com/en/news/roblox-rivals-joins-the-enc-2027-lineup', sourceDate: '2026-12-27', sourceDetail: 'Lire l’annonce de l’Esports Nations Cup',
    image: 'https://d30fi9kdqxg7ko.cloudfront.net/roblox_editorial_thumbnail_1cdb34d4bb.png',
    thumbnail: 'https://d30fi9kdqxg7ko.cloudfront.net/roblox_editorial_thumbnail_1cdb34d4bb.png',
    fallbackImage: art('esports-rivals-enc'), imageAlt: 'Visuel officiel de l’Esports Nations Cup annonçant l’arrivée de RIVALS, jeu de tir sur Roblox, dans la programmation 2027.',
    imageCredit: 'VISUEL OFFICIEL · ESPORTS NATIONS CUP',
    credit: 'Visuel repris de l’annonce officielle de l’Esports Nations Cup.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'ROBLOX RIVALS ESPORTS NATIONS CUP ENC 2027 ESPORTS FOUNDATION RIYAD ARABIE SAOUDITE 250 000 DOLLARS 32 JOUEURS 1V1 CLASSEMENTS RÉGIONAUX QUALIFICATIONS FÉVRIER 2027 7 NOVEMBRE 2027',
  },
  'cinema/bridgerton-saison-5-13-mai-2027': {
    date: editionDate, category: 'SÉRIES · NETFLIX', title: 'BRIDGERTON 5',
    accent: 'LE 13 MAI 2027.', cover: 'BRIDGERTON · SAISON 5',
    dek: 'Netflix a fixé le 25 décembre la date de la saison 5 de Bridgerton : les huit épisodes arriveront ensemble le 13 mai 2027. Francesca, jouée par Hannah Dodd, et Michaela, incarnée par Masali Baduza, en sont les héroïnes.',
    lead: 'La date a été annoncée le jour de Noël sur Tudum, le site officiel de Netflix, avec un premier teaser et une série de photos. Après une quatrième saison centrée sur Benedict (Luke Thompson) et Sophie (Yerin Ha), la série de Shondaland tourne la page et suit l’histoire de Francesca Bridgerton.',
    intro: 'Deux ans après la mort de son mari John, Francesca revient sur le marché matrimonial, pour des raisons pratiques. Au même moment, Michaela Stirling, cousine de John et héritière qui a parcouru le monde, rentre à Londres pour s’occuper du domaine des Kilmartin. Victor Alli, qui jouait John, est cité au passé.',
    h2: 'L’HISTOIRE DE FRANCESCA ET MICHAELA',
    p1: 'D’après Tudum, la saison adapte « When He Was Wicked », le roman de Julia Quinn consacré à Francesca. La showrunneuse Jess Brownell résume l’esprit de ces épisodes en un mot : le désir contenu. Hannah Dodd renchérit dans un entretien publié par Netflix, en soulignant que Michaela aussi se languit.',
    p2: 'Le teaser montre une séance d’essayage où les deux femmes se croisent, sur la voix de Lady Whistledown, toujours prêtée par Julie Andrews. La chroniqueuse y glisse que la tenue idéale est parfois plus proche qu’on ne le pense. Les photos officielles, signées Liam Daniel et Colin Hutton, montrent robes de bal et salons d’époque.',
    quote: 'If there’s anything really specific about this season, it is the yearning — big-time yearning.', quoteBy: 'JESS BROWNELL, SHOWRUNNEUSE DE BRIDGERTON, SUR TUDUM, 25 DÉCEMBRE 2026',
    h2b: 'HUIT ÉPISODES D’UN SEUL COUP',
    p3: 'Les huit épisodes de la saison 5 seront mis en ligne en même temps le 13 mai 2027, uniquement sur Netflix. Les deux saisons précédentes avaient été coupées en deux parties diffusées à quelques semaines d’écart : cette fois, Netflix annonce une seule date pour toute la saison.',
    p4: 'Netflix n’a pas encore publié la distribution complète de la saison. Les quatre premières saisons restent disponibles sur la plateforme, de quoi revoir le mariage de Francesca et John avant le retour de la série au printemps.',
    take: 'À RETENIR', takeText: 'Le 25 décembre 2026, Netflix a annoncé que les huit épisodes de la saison 5 de Bridgerton sortiront ensemble le 13 mai 2027. La saison suit Francesca (Hannah Dodd) et Michaela (Masali Baduza), d’après le roman « When He Was Wicked » de Julia Quinn.',
    sourceName: 'NETFLIX', source: 'Source officielle : NETFLIX, « What Is Bridgerton Season 5 Release Date? See Premiere Date, First Photos, Teaser Trailer », Tudum, article d’Ariana Romero publié le 25 décembre 2026, et page du teaser sur Tudum ; date, épisodes, distribution et citations consultés le 28 décembre.',
    sourceUrl: 'https://www.netflix.com/tudum/articles/bridgerton-season-5-release-date-announcement-teaser-photos', sourceDate: '2026-12-25', sourceDetail: 'Lire l’annonce sur Tudum',
    image: 'https://dnm.nflximg.net/api/v6/s0XAg4q_jvYbSSbLvySyUsliNSg/AAAAQWdB6SzngGaYN_S8DoTczhCyGpgNcwQmV64VGK2VBkS2z9ohGDPxfrdgsBqTrsU_MfRSVXA9IcorhBUDcTgTiIAg8TOpDP47AG1hMs0CbIHb6aGMPYaNaw1RrQuEW-fxYfo5GOL4NS-2NsEVRGo11vLfEsU.jpg?r=2ad',
    thumbnail: 'https://dnm.nflximg.net/api/v6/s0XAg4q_jvYbSSbLvySyUsliNSg/AAAAQWdB6SzngGaYN_S8DoTczhCyGpgNcwQmV64VGK2VBkS2z9ohGDPxfrdgsBqTrsU_MfRSVXA9IcorhBUDcTgTiIAg8TOpDP47AG1hMs0CbIHb6aGMPYaNaw1RrQuEW-fxYfo5GOL4NS-2NsEVRGo11vLfEsU.jpg?r=2ad',
    fallbackImage: art('cinema-bridgerton-5'), imageAlt: 'Photo officielle de la saison 5 de Bridgerton : des femmes essaient des robes dans un salon d’essayage d’époque.',
    imageCredit: 'PHOTO OFFICIELLE · NETFLIX (LIAM DANIEL)',
    credit: 'Photo de Liam Daniel reprise de Tudum, le site officiel de Netflix.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'BRIDGERTON SAISON 5 NETFLIX TUDUM 13 MAI 2027 FRANCESCA MICHAELA HANNAH DODD MASALI BADUZA JESS BROWNELL JULIA QUINN WHEN HE WAS WICKED LADY WHISTLEDOWN JULIE ANDREWS SHONDALAND TEASER 25 DÉCEMBRE 2026',
  },
  'tech/samsung-first-look-2027-ces-4-janvier': {
    date: editionDate, category: 'TECH · SAMSUNG', title: 'SAMSUNG',
    accent: 'TEASE SES TV 2027.', cover: 'SAMSUNG · THE FIRST LOOK 2027',
    dek: 'Samsung a publié le 21 décembre le teaser de The First Look 2027, la conférence qu’il tiendra le 4 janvier à Las Vegas avant le CES : le groupe y présentera sa nouvelle gamme de téléviseurs, sur le thème « The Next Era of TV Begins ».',
    lead: 'Le communiqué a été mis en ligne le 21 décembre sur la Samsung Global Newsroom, le site d’actualités officiel du groupe. La conférence de presse aura lieu le 4 janvier à 19 h, heure du Pacifique, au Wynn Las Vegas, soit le 5 janvier à 4 h en Algérie, et sera suivie d’un espace d’exposition ouvert du 5 au 7 janvier.',
    intro: 'Le teaser retrace l’histoire des téléviseurs Samsung en quatre dates : un modèle noir et blanc à transistors en 1973, un premier téléviseur couleur en 1977, le design « Bordeaux » en 2006 et une Smart TV haut de gamme de 75 pouces en 2011. La nouvelle gamme doit, elle, faire ses débuts en 2027.',
    h2: 'QUATRE DATES ET UNE NOUVELLE GAMME',
    p1: 'Samsung ne montre pas encore les nouveaux modèles. Le communiqué cite toutefois la Consumer Technology Association (CTA), organisatrice du CES, selon laquelle le groupe devrait dévoiler un téléviseur entièrement nouveau, piloté par l’intelligence artificielle. Aucune taille, technologie d’écran ni prix n’est encore annoncé.',
    p2: 'La page officielle de l’événement annonce aussi une nouvelle vision pour la division Device eXperience (DX), qui regroupe les téléviseurs, l’électroménager et les appareils mobiles. Elle rassemble déjà d’autres annonces : des appareils Bespoke AI et une gamme de barres de son menée par le modèle HW-Q1000J.',
    quote: 'The Next Era of TV Begins', quoteBy: 'SAMSUNG, THÈME DE THE FIRST LOOK 2027',
    h2b: 'UN RENDEZ-VOUS DU 4 AU 7 JANVIER',
    p3: 'The First Look est le rendez-vous que Samsung organise chaque année juste avant l’ouverture du CES. L’édition 2027 suivra une invitation envoyée le 3 décembre, et l’espace d’exposition du Wynn Las Vegas permettra de voir les nouveaux produits du 5 au 7 janvier.',
    p4: 'Le communiqué ne précise pas encore comment suivre la conférence en direct. Le teaser vidéo est intégré à l’annonce de la Samsung Global Newsroom, qui renvoie vers la chaîne officielle du groupe pour la suite.',
    take: 'À RETENIR', takeText: 'Le 21 décembre 2026, Samsung a publié le teaser de The First Look 2027 : la conférence se tiendra le 4 janvier à 19 h (heure du Pacifique) au Wynn Las Vegas, avec une exposition du 5 au 7 janvier et une nouvelle gamme de téléviseurs attendue pour 2027.',
    sourceName: 'SAMSUNG NEWSROOM', source: 'Source officielle : SAMSUNG GLOBAL NEWSROOM, « Samsung Unveils ‘The First Look 2027’ Teaser », communiqué du 21 décembre 2026, et page officielle « The First Look 2027 » ; date, horaire, lieu et contenu du teaser consultés le 28 décembre.',
    sourceUrl: 'https://news.samsung.com/global/samsung-unveils-the-first-look-2027-teaser', sourceDate: '2026-12-21', sourceDetail: 'Lire le communiqué de Samsung',
    image: 'https://img.global.news.samsung.com/global/wp-content/uploads/2026/12/18164923/Samsung-TVs-and-Displays-CES-2027-The-First-Look-2027_main1.jpg',
    thumbnail: 'https://img.global.news.samsung.com/global/wp-content/uploads/2026/12/18164923/Samsung-TVs-and-Displays-CES-2027-The-First-Look-2027_main1.jpg',
    fallbackImage: art('tech-samsung-first-look'), imageAlt: 'Visuel officiel de Samsung pour le teaser de The First Look 2027, sa présentation de téléviseurs avant le CES 2027.',
    imageCredit: 'VISUEL OFFICIEL · SAMSUNG',
    credit: 'Visuel repris du communiqué officiel de la Samsung Global Newsroom.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'SAMSUNG THE FIRST LOOK 2027 CES 2027 TÉLÉVISEURS TV IA WYNN LAS VEGAS 4 JANVIER THE NEXT ERA OF TV BEGINS TEASER DEVICE EXPERIENCE BESPOKE AI HW-Q1000J 21 DÉCEMBRE 2026',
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
  !story.to.startsWith('/news/cinema/') && !story.to.startsWith('/news/tech/') && !story.to.startsWith('/news/esports/'));
export const dailySeoEntries = Object.fromEntries(Object.entries(dailyStories).map(([key, story]) => [
  `/news/${key}`, {
    title: `${story.title} ${story.accent} — Let’s Play`, description: story.dek,
    image: story.thumbnail, type: 'article', published: editionIsoDate,
    section: key.startsWith('cinema/') ? 'Actualités cinéma' : key.startsWith('tech/') ? 'Actualités tech' : key.startsWith('esports/') ? 'Actualités esports' : 'Actualités gaming',
  },
]));
