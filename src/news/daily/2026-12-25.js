// Édition du vendredi 25 décembre 2026. Chaque article distingue la date de
// l'annonce officielle de la date de l'événement : Nintendo annonce le 24
// décembre qu'il fera de PUX une filiale consolidée au 1er avril 2027, un
// communiqué du 22 décembre détaille le KIC 2026 d'Honor of Kings, ouvert le 26
// décembre à Jakarta, NBCUniversal présente le 16 décembre Werwulf, le film de
// Robert Eggers qui sort en salles le 25, et la NASA rend compte le 24 décembre
// de la sortie spatiale du réveillon pour réparer le refroidissement de l'ISS.
export const editionDate = '25.12.2026';
export const editionIsoDate = '2026-12-25';
const art = (name) => `news/2026-12-25/${name}.svg`;

export const dailyStories = {
  'nintendo-pux-filiale-1er-avril-2027': {
    date: editionDate, category: 'GAMING · NINTENDO', title: 'NINTENDO',
    accent: 'S’OFFRE PUX.', cover: 'NINTENDO · PUX',
    dek: 'Nintendo va porter sa participation dans PUX de 49,22 % à 70 % et en faire une filiale consolidée le 1er avril 2027. Ce spécialiste japonais de la reconnaissance d’image développe et teste déjà des systèmes et des logiciels liés aux jeux de Nintendo.',
    lead: 'L’annonce figure dans un communiqué publié le 24 décembre sur le site officiel de Nintendo. Le groupe de Kyoto a signé le même jour un accord de cession d’actions avec Morpho, actionnaire de PUX, pour lui racheter 374 actions, soit 20,78 % du capital, pour 210 millions de yens.',
    intro: 'Nintendo détiendra alors 1 260 actions, contre 886 aujourd’hui. L’opération doit être réalisée le 1er avril 2027, sous réserve des conditions habituelles pour ce type de transaction. Panasonic Holdings conserve ses 30 % du capital, sans changement.',
    h2: 'UN PARTENAIRE TECHNIQUE DEPUIS 2013',
    p1: 'Installée à Osaka et fondée le 2 avril 2012, PUX est née d’un programme de création d’entreprises internes de Panasonic. Elle conçoit des logiciels et des plateformes de traitement de l’information, avec une forte expertise en reconnaissance d’image, et prend en charge pour Nintendo le développement et les tests de systèmes et de logiciels liés à la création de jeux.',
    p2: 'Les liens ne datent pas d’hier : Nintendo a noué une alliance capitalistique avec PUX en 2013 en prenant 27 % de son capital, avant de monter à 49,22 % en 2023. Le communiqué présente l’entreprise comme un partenaire technologique important de l’infrastructure de développement logiciel du groupe.',
    quote: 'This acquisition will have only a minor effect on Nintendo’s results.', quoteBy: 'NINTENDO, COMMUNIQUÉ OFFICIEL, 24 DÉCEMBRE 2026',
    h2b: 'RENFORCER LE DÉVELOPPEMENT MAISON',
    p3: 'Nintendo explique vouloir établir une base solide pour le développement de ses logiciels et renforcer encore la structure de développement technologique du groupe. En passant sous son contrôle majoritaire, PUX entrera dans ses comptes consolidés, alors qu’elle participe déjà au développement et aux tests de ses systèmes.',
    p4: 'Le groupe précise que l’acquisition n’aura qu’un effet mineur sur ses résultats. Le communiqué ne cite aucun jeu ni aucun projet sur lequel travaille PUX, dirigée par Hidetaka Fukae, et ne donne pas le nombre de ses salariés.',
    take: 'À RETENIR', takeText: 'Le 24 décembre 2026, Nintendo annonce racheter à Morpho 20,78 % de PUX pour 210 millions de yens. Sa participation passera de 49,22 % à 70 % le 1er avril 2027, et ce spécialiste de la reconnaissance d’image, partenaire du groupe depuis 2013, deviendra une filiale consolidée.',
    sourceName: 'NINTENDO', source: 'Source officielle : NINTENDO, « Conversion of Equity-Method Affiliate PUX Corporation into a Consolidated Subsidiary », communiqué publié le 24 décembre 2026 sur le site officiel du groupe ; montants, participations et calendrier consultés le 25 décembre.',
    sourceUrl: 'https://www.nintendo.co.jp/corporate/release/en/2026/261224.html', sourceDate: '2026-12-24', sourceDetail: 'Lire le communiqué de Nintendo',
    image: 'https://www.nintendo.co.jp/img/og_nintendo.png',
    thumbnail: 'https://www.nintendo.co.jp/img/og_nintendo.png',
    fallbackImage: art('gaming-nintendo-pux'), imageAlt: 'Logo officiel de Nintendo, repris du site officiel du groupe.',
    imageCredit: 'VISUEL OFFICIEL · NINTENDO',
    credit: 'Visuel repris du site officiel de Nintendo.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'NINTENDO PUX FILIALE CONSOLIDÉE MORPHO PANASONIC RECONNAISSANCE D’IMAGE DÉVELOPPEMENT LOGICIEL OSAKA KYOTO 210 MILLIONS DE YENS 1ER AVRIL 2027 24 DÉCEMBRE 2026',
  },
  'esports/honor-of-kings-kic-2026-jakarta-26-decembre': {
    date: editionDate, category: 'ESPORTS · HONOR OF KINGS', title: 'HONOR OF KINGS',
    accent: 'LE KIC À JAKARTA.', cover: 'HONOR OF KINGS · KIC 2026',
    dek: 'Le championnat international d’Honor of Kings, le KIC 2026, s’ouvre le 26 décembre à Jakarta : seize équipes de six régions s’y disputent un million de dollars, jusqu’à une grande finale prévue le 10 janvier 2027.',
    lead: 'Le programme a été détaillé dans un communiqué diffusé le 22 décembre pour Honor of Kings, le MOBA mobile publié à l’international par Level Infinite. La compétition, placée sous le thème « Ours to Take », se joue au GBK Tennis Indoor de Jakarta, en Indonésie.',
    intro: 'Le tournoi réunit les meilleures équipes des ligues régionales du jeu. La phase de groupes, en matchs au meilleur des cinq manches, se tient du 26 au 30 décembre, avant une phase à élimination directe du 31 décembre au 3 janvier 2027.',
    h2: 'SEIZE ÉQUIPES, SIX RÉGIONS',
    p1: 'L’Indonésie, pays hôte, aligne quatre équipes de l’Indonesia Kings Laga : DMT, KAGE, BTR et RRQ. La Malaisie (GKE, AURA, ROC) et les Philippines (BOOM, JGE, TNT) en envoient trois chacune, comme la Honor of Kings Major League avec NAVI, NS et STS.',
    p2: 'Le Brésil est représenté par INF et LOS, issues du championnat brésilien CHOKBR, et l’Inde par S8UL, seule équipe du pays. Le communiqué ne précise ni la composition des groupes ni le nom du tenant du titre.',
    quote: 'Ours to Take', quoteBy: 'THÈME OFFICIEL DU KIC 2026, HONOR OF KINGS, 22 DÉCEMBRE 2026',
    h2b: 'UNE GRANDE FINALE LE 10 JANVIER',
    p3: 'Les équipes encore en course se retrouvent du 7 au 9 janvier 2027 pour décrocher une place en grande finale, qui opposera les deux derniers qualifiés le 10 janvier. Les organisateurs promettent un spectacle à la mi-temps avec un invité surprise, ainsi que des animations et des vitrines culturelles autour des matchs.',
    p4: 'La cagnotte totale atteint un million de dollars ; sa répartition par place n’est pas détaillée. En parallèle, Honor of Kings lance Peak Stars, une recherche de talents amateurs dotée de 30 000 dollars, dont le tournoi court du 22 décembre au 21 janvier.',
    take: 'À RETENIR', takeText: 'Le KIC 2026 d’Honor of Kings se tient au GBK Tennis Indoor de Jakarta du 26 décembre 2026 au 10 janvier 2027. Seize équipes venues d’Indonésie, de Malaisie, des Philippines, du Brésil, d’Inde et de la Honor of Kings Major League s’y disputent un million de dollars.',
    sourceName: 'HONOR OF KINGS', source: 'Source officielle : HONOR OF KINGS, communiqué de presse du 22 décembre 2026 consacré au KIC 2026, et site officiel de l’esport Honor of Kings ; dates, lieu, équipes et dotation consultés le 25 décembre.',
    sourceUrl: 'https://www.honorofkings.com/esports/?language=en', sourceDate: '2026-12-22', sourceDetail: 'Voir le site officiel de l’esport Honor of Kings',
    image: 'https://www.honorofkings.com/esports/ossweb-img/share_v2.jpg',
    thumbnail: 'https://www.honorofkings.com/esports/ossweb-img/share_v2.jpg',
    fallbackImage: art('esports-honor-of-kings-kic-2026'), imageAlt: 'Visuel officiel de l’esport Honor of Kings, repris du site officiel du jeu.',
    imageCredit: 'VISUEL OFFICIEL · HONOR OF KINGS',
    credit: 'Visuel repris du site officiel de l’esport Honor of Kings.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'HONOR OF KINGS KIC 2026 INTERNATIONAL CHAMPIONSHIP JAKARTA GBK ESPORTS MOBA LEVEL INFINITE RRQ NAVI S8UL UN MILLION DE DOLLARS 26 DÉCEMBRE 2026 10 JANVIER 2027',
  },
  'cinema/werwulf-robert-eggers-sortie-25-decembre': {
    date: editionDate, category: 'CINÉMA · FOCUS FEATURES', title: 'WERWULF',
    accent: 'EGGERS EN SALLES.', cover: 'WERWULF · ROBERT EGGERS',
    dek: 'Le nouveau film d’horreur de Robert Eggers, Werwulf, sort en exclusivité dans les salles américaines ce 25 décembre. Focus Features réunit Aaron Taylor-Johnson, Willem Dafoe et Lily-Rose Depp, avec des séances en 35 mm dans six villes.',
    lead: 'NBCUniversal, maison mère de Focus Features, a présenté la sortie le 16 décembre sur son site officiel. Le groupe y décrit le film comme la vision la plus intransigeante du réalisateur de Nosferatu, et comme un récit de dévotion, de damnation et du diable intérieur.',
    intro: 'Robert Eggers réalise le film et en signe le scénario avec l’écrivain islandais Sjón. Tous deux le produisent aux côtés de Tim Bevan, Eric Fellner et Garrett Bird. Le studio ne dévoile presque rien de l’intrigue avant la sortie.',
    h2: 'UNE FASCINATION D’ENFANCE',
    p1: 'Dans un making-of officiel intitulé « A Look Inside », Robert Eggers explique que son intérêt pour les loups-garous remonte à l’enfance. NBCUniversal souligne que l’inspiration du film vient de cette époque, et le présente comme une plongée dans l’horreur portée par Aaron Taylor-Johnson, Willem Dafoe et Lily-Rose Depp.',
    p2: 'La page officielle ne précise ni les rôles des trois acteurs, ni la durée du film, ni sa classification. Elle renvoie vers la billetterie de Focus Features, qui distribue le film aux États-Unis, et vers une boutique de produits dérivés.',
    quote: 'I have had a fascination with werewolves since I was a kid.', quoteBy: 'ROBERT EGGERS, FEATURETTE « A LOOK INSIDE », DÉCEMBRE 2026',
    h2b: 'DES SÉANCES EN PELLICULE 35 MM',
    p3: 'Werwulf sort uniquement en salles, avec une sélection de séances en pellicule 35 mm à travers le pays : New York, Los Angeles, San Francisco, Dallas, Atlanta et Somerville, près de Boston. Focus Features consacre une page dédiée à ces projections.',
    p4: 'Le film arrive le jour de Noël, une période chargée pour les salles américaines. Le communiqué n’indique pas de date de sortie dans les autres pays, et le studio n’a communiqué aucun chiffre de préventes.',
    take: 'À RETENIR', takeText: 'Werwulf, film d’horreur écrit par Robert Eggers et Sjón et réalisé par Eggers, sort en exclusivité dans les salles américaines le 25 décembre 2026 avec Aaron Taylor-Johnson, Willem Dafoe et Lily-Rose Depp. Focus Features propose des séances en 35 mm dans six villes.',
    sourceName: 'NBCUNIVERSAL', source: 'Source officielle : NBCUNIVERSAL, « Focus Features and Robert Eggers Bring New Horror Film ‘Werwulf’ to Theaters This Christmas », publié le 16 décembre 2026 ; date de sortie, équipe et séances en 35 mm consultées le 25 décembre.',
    sourceUrl: 'https://www.nbcuniversal.com/article/robert-eggers-returns-focus-features-werwulf', sourceDate: '2026-12-16', sourceDetail: 'Lire l’annonce de NBCUniversal',
    image: 'https://cdn2.nbcuni.com/NBCUniversal/2026-11/imgi_32_werwulf_4marquee_image_0.png?VersionId=m9DD35t16x2INkOfIuhFITf2STbOqHnc',
    thumbnail: 'https://cdn2.nbcuni.com/NBCUniversal/2026-11/imgi_32_werwulf_4marquee_image_0.png?VersionId=m9DD35t16x2INkOfIuhFITf2STbOqHnc',
    fallbackImage: art('cinema-werwulf-eggers'), imageAlt: 'Visuel officiel de Werwulf, le film de Robert Eggers distribué par Focus Features, publié par NBCUniversal.',
    imageCredit: 'VISUEL OFFICIEL · FOCUS FEATURES',
    credit: 'Visuel repris de l’annonce officielle de NBCUniversal du 16 décembre 2026.',
    readTime: '3 MIN DE LECTURE', sentiment: 'positive',
    keywords: 'WERWULF ROBERT EGGERS FOCUS FEATURES NBCUNIVERSAL AARON TAYLOR-JOHNSON WILLEM DAFOE LILY-ROSE DEPP SJÓN LOUP-GAROU HORREUR 35 MM NOËL 25 DÉCEMBRE 2026',
  },
  'tech/iss-sortie-spatiale-reveillon-pompe-24-decembre': {
    date: editionDate, category: 'TECH · NASA', title: 'ISS',
    accent: 'SORTIE DE RÉVEILLON.', cover: 'ISS · SORTIE SPATIALE',
    dek: 'Le 24 décembre, deux astronautes sont sortis de la Station spatiale internationale pour remplacer une pompe de refroidissement en panne. Le travail n’a pas pu être terminé : une pièce bloquée oblige la NASA à prévoir une nouvelle sortie dès le 27 décembre.',
    lead: 'L’astronaute de la NASA Anil Menon et celui de l’Agence spatiale canadienne Joshua Kutryk ont passé 6 heures et 20 minutes dans le vide, selon le blog officiel de la station. La sortie s’est achevée à 13 h 42, heure de l’Est des États-Unis, soit 19 h 42 en Algérie.',
    intro: 'C’était la 287e sortie consacrée à l’assemblage, à la maintenance et à l’amélioration de l’ISS, la sixième pour Anil Menon et la troisième pour Joshua Kutryk. Elle répond à l’arrêt inattendu, le 21 décembre, de l’une des deux boucles de refroidissement externes de la station.',
    h2: 'UNE POMPE À AMMONIAC EN PANNE',
    p1: 'La boucle arrêtée dépend d’un module de pompe qui fait circuler de l’ammoniac pour refroidir les systèmes de la station ; il est installé sur la poutre bâbord de l’ISS. L’autre boucle, la boucle A, fonctionne normalement, et l’équipage doit remplacer le module défaillant par un module de rechange.',
    p2: 'Pendant la sortie, les deux astronautes ont retiré deux des quatre conduites d’ammoniac à raccord rapide du module en panne, débranché trois de ses cinq connecteurs électriques, desserré les boulons de l’ancien et du nouveau module, et déplacé une barre de préhension servant à les manipuler.',
    quote: '287th spacewalk in support of space station assembly, maintenance and upgrades', quoteBy: 'NASA, BLOG OFFICIEL DE LA STATION SPATIALE, 24 DÉCEMBRE 2026',
    h2b: 'UNE NOUVELLE SORTIE DÈS LE 27',
    p3: 'Un dispositif de positionnement, une sorte de collier à retirer avant de déposer une troisième conduite, est resté coincé ; la quatrième n’a pas été tentée. La NASA programme la 103e sortie américaine au plus tôt le dimanche 27 décembre à 7 h 30, heure de l’Est, pour retirer la pompe en panne et installer celle de rechange.',
    p4: 'Une 104e sortie pourra suivre si nécessaire, pour achever les tâches restantes et ranger définitivement le module défaillant ; aucune date n’est encore fixée. Les ingénieurs au sol préparent une procédure pour débloquer la pièce, et la NASA diffusera les sorties sur son site.',
    take: 'À RETENIR', takeText: 'Le 24 décembre 2026, Anil Menon (NASA) et Joshua Kutryk (Agence spatiale canadienne) ont mené une sortie de 6 h 20 pour remplacer une pompe de refroidissement de l’ISS. Une pièce coincée a empêché de finir : une nouvelle sortie est prévue au plus tôt le 27 décembre, et une autre pourra suivre.',
    sourceName: 'NASA', source: 'Source officielle : NASA, « Astronauts Complete First Spacewalk for Thermal Repairs » et « NASA Updates Spacewalk Dates to Replace Space Station Pump Module », blog officiel de la Station spatiale internationale, publiés le 24 décembre 2026 ; durée, tâches et calendrier consultés le 25 décembre.',
    sourceUrl: 'https://www.nasa.gov/blogs/spacestation/2026/12/24/astronauts-complete-first-spacewalk-for-thermal-repairs/', sourceDate: '2026-12-24', sourceDetail: 'Lire le compte rendu de la NASA',
    image: 'https://www.nasa.gov/wp-content/uploads/2026/12/blog-menon-useva-102-122426.jpg',
    thumbnail: 'https://www.nasa.gov/wp-content/uploads/2026/12/blog-menon-useva-102-122426.jpg',
    fallbackImage: art('tech-iss-sortie-reveillon'), imageAlt: 'Photo officielle de la NASA : l’astronaute Anil Menon tient une main courante de la Station spatiale internationale à la fin de la sortie du 24 décembre.',
    imageCredit: 'PHOTO OFFICIELLE · NASA',
    credit: 'Photo reprise du blog officiel de la Station spatiale internationale.',
    readTime: '3 MIN DE LECTURE', sentiment: 'mixed',
    keywords: 'ISS STATION SPATIALE INTERNATIONALE SORTIE SPATIALE RÉVEILLON NASA AGENCE SPATIALE CANADIENNE ANIL MENON JOSHUA KUTRYK POMPE AMMONIAC REFROIDISSEMENT 24 DÉCEMBRE 27 DÉCEMBRE 2026',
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
