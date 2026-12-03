/**
 * Insère une centaine de questions supplémentaires dans les banques des quizz
 * (`src/quizzesData.js`) : +1 Facile, +2 Confirmé, +1 Expert par quizz
 * (25 quizz × 4 = 100 questions), chaque quizz passant de 24 à 28 questions.
 *
 * Script à usage unique (re-exécutable sans effet : il saute un niveau
 * dont le premier identifiant cible est déjà présent). Il ne modifie rien
 * d'autre : les questions sont insérées à la fin de chaque banque, dans le
 * style du fichier (objet sur une ligne, 8 espaces d'indentation).
 */
import { readFileSync, writeFileSync } from 'node:fs';

const QUESTIONS = {
  'culture-gaming': {
    easy: [
      { id: 'cg9', q: 'Dans quel jeu de plateforme affronte-t-on des Goombas et des Koopas dans le Royaume Champignon ?', choices: ['Super Mario Bros', 'Sonic the Hedgehog', 'Metroid', 'The Legend of Zelda'], answer: 0, why: 'Dans Super Mario Bros (1985), Mario traverse le Royaume Champignon, où les Goombas et les Koopas sont ses ennemis emblématiques.' },
    ],
    medium: [
      { id: 'cgm9', q: 'Quel jeu de construction et d\u2019exploration, paru en 2011, permet de créer des mondes en blocs avec un mode créatif sans limites ?', choices: ['Minecraft', 'Terraria', 'Roblox', 'Fortnite'], answer: 0, why: 'Minecraft, sorti en 2011, a popularisé la construction en blocs et son mode créatif infini.' },
      { id: 'cgm10', q: 'Quel jeu de stratégie en temps réel, paru en 1998, oppose trois races dans un univers de science-fiction et a installé la scène compétitive en Corée ?', choices: ['StarCraft', 'Warcraft', 'Age of Empires', 'Command & Conquer'], answer: 0, why: 'StarCraft (1998) équilibre trois races et a fait de la Corée un pays de compétition.' },
    ],
    hard: [
      { id: 'cgh9', q: 'Quel jeu d\u2019aventure textuelle, écrit par Will Crowther en 1976, est considéré comme l\u2019ancêtre des jeux d\u2019aventure sur ordinateur ?', choices: ['Colossal Cave Adventure', 'Zork', 'The Secret of Monkey Island', 'Myst'], answer: 0, why: 'Adventure (1976) de Will Crowther ouvre la voie aux aventures textuelles et aux énigmes en terminal.' },
    ],
  },
  'consoles-retro': {
    easy: [
      { id: 'cre9', q: 'Quelle console portable de Nintendo, sortie en 1989, affiche un unique écran monochrome vert ?', choices: ['La Game Boy', 'La Game Gear', 'L\u2019Atari Lynx', 'La Neo Geo Pocket'], answer: 0, why: 'La Game Boy (1989) propose un écran monochrome et une autonomie record : le portable de masse.' },
    ],
    medium: [
      { id: 'crm9', q: 'Quelle console portable Nintendo, sortie en 2001, est la première de la marque à afficher la couleur ?', choices: ['La Game Boy Advance', 'La Game Boy Color', 'La Nintendo DS', 'La PSP'], answer: 0, why: 'La Game Boy Advance (2001) marque le passage à la couleur et à la puissance accrue sur portable.' },
      { id: 'crm10', q: 'Quelle console Sony, sortie en 2000, se vend aussi comme lecteur de DVD et lit les jeux de sa devancière ?', choices: ['La PS2', 'La PS1', 'La PS3', 'La PSP'], answer: 0, why: 'La PS2 (2000) double le lecteur DVD et la rétrocompatibilité : des arguments décisifs face à la Dreamcast.' },
    ],
    hard: [
      { id: 'crh9', q: 'Quelle console portable de Sega, sortie en 1995, se branchait directement sur la télévision pour jouer à la maison ?', choices: ['La Nomad', 'La Game Gear', 'La Saturn', 'La Dreamcast'], answer: 0, why: 'Le Nomad (1995) est une Game Gear portable qui se connecte à la TV : une conception rare.' },
    ],
  },
  'souls-fromsoftware': {
    easy: [
      { id: 'sfe9', q: 'Dans Elden Ring, quelle ressource faut-il collecter pour faire monter le niveau de son personnage ?', choices: ['Les Runes', 'Les Âmes', 'Les fragments de mémoire', 'Les gemmes d\u2019amélioration'], answer: 0, why: 'Les Runes servent de monnaie d\u2019expérience : en accumuler permet d\u2019augmenter ses caractéristiques.' },
    ],
    medium: [
      { id: 'sfm9', q: 'Dans Sekiro, quelle mécanique de combat permet, en paradant au bon moment, de briser la garde adverse et d\u2019ouvrir une riposte ?', choices: ['La parade parfaite', 'Le rouleau d\u2019esquive', 'La charge d\u2019attaque', 'L\u2019utilisation du pistolet'], answer: 0, why: 'Sekiro repose sur la parade parfaite, qui brise la posture de l\u2019ennemi et déclenche des attaques critiques.' },
      { id: 'sfm10', q: 'Dans Bloodborne, quel type d\u2019attaque, déclenché en tirant avec l\u2019arme à feu au bon moment, crée une ouverture pour une attaque dévastatrice ?', choices: ['Le coup de pistolet', 'Le coup de hache', 'Le lancer de flamme', 'La charge de la bête'], answer: 0, why: 'Le coup de pistolet crée une ouverture : la contre-attaque qui en découle permet des attaques viscérales.' },
    ],
    hard: [
      { id: 'sfh9', q: 'Quel boss de Dark Souls III, ancien héros devenu gardien du feu, est célèbre pour sa seconde phase incandescente ?', choices: ['Gwyn, Seigneur des Cendres', 'Izalith', 'La Sœur de la Lune', 'Le Roi sans Nom'], answer: 0, why: 'Gwyn, premier héros à marcher vers le feu, offre un combat enflammé resté légendaire dans la saga.' },
    ],
  },
  'rpg-legends': {
    easy: [
      { id: 'rle9', q: 'Dans la saga Dragon Quest, quel petit monstre vert et larmoyant est la mascotte de la série depuis 1986 ?', choices: ['Le Slime', 'Le Golem', 'Le Dragon', 'Le Spectre'], answer: 0, why: 'Le slime, petite boule de gel, est l\u2019emblème inoffensif mais emblématique de Dragon Quest.' },
    ],
    medium: [
      { id: 'rlm9', q: 'Quel ennemi surnaturel, la Chasse Sauvage, poursuit le héros et menace le monde dans The Witcher 3 ?', choices: ['La Chasse Sauvage', 'Les Scoia\u2019tael', 'Les Nilfgaardiens', 'Les Striga'], answer: 0, why: 'La Chasse Sauvage, menée par Eredin, est la menace centrale qui conduit l\u2019intrigue de The Witcher 3.' },
      { id: 'rlm10', q: 'Dans Final Fantasy, quel mécanisme permet au joueur de faire intervenir des créatures surnaturelles pendant les combats ?', choices: ['Les invocations', 'Les combos', 'Les sorts de soin', 'Les transformations'], answer: 0, why: 'Les invocations accompagnent les héros de Final Fantasy depuis le premier épisode de la saga.' },
    ],
    hard: [
      { id: 'rlh9', q: 'Quelle trilogie de jeux de rôle, développée par BioWare, transmet les choix du joueur d\u2019un épisode à l\u2019autre jusqu\u2019à une guerre contre une armée de machines ?', choices: ['Mass Effect', 'Dragon Age', 'Baldur\u2019s Gate', 'The Witcher'], answer: 0, why: 'La trilogie Mass Effect mémorise vos décisions et culmine dans la guerre contre les Récolteurs.' },
    ],
  },
  'esport-competition': {
    easy: [
      { id: 'ese9', q: 'Quel jeu compétitif, sorti en 2020 et développé par Riot Games, se joue en équipe de 5 avec des agents aux compétences uniques ?', choices: ['Valorant', 'Overwatch', 'Counter-Strike', 'Team Fortress 2'], answer: 0, why: 'Valorant (2020) oppose deux équipes de 5 agents aux rôles et compétences distincts.' },
    ],
    medium: [
      { id: 'esm9', q: 'Dans Counter-Strike, quel fusil d\u2019assaut est réputé pour sa puissance et sa précision à courte et moyenne distance ?', choices: ['L\u2019AK-47', 'Le M4A4', 'L\u2019AWP', 'Le P90'], answer: 0, why: 'L\u2019AK-47 est l\u2019arme privilégiée des terroristes : un tir en tête fait souvent la différence.' },
      { id: 'esm10', q: 'Quel événement annuel réunit chaque année les meilleures équipes de League of Legends pour le championnat du monde ?', choices: ['Les Worlds', 'Les MSI', 'La LCS', 'Le Rift Rogue'], answer: 0, why: 'Les Worlds, le championnat du monde de LoL, clôt la saison et réunit les meilleures équipes.' },
    ],
    hard: [
      { id: 'esh9', q: 'Quelle équipe a remporté le tout premier championnat du monde de League of Legends, en 2011 ?', choices: ['Fnatic', 'SK Telecom T1', 'Team Liquid', 'Cloud9'], answer: 0, why: 'Fnatic a remporté la Season 1 Worlds en 2011 : le premier sommet de l\u2019histoire de la compétition.' },
    ],
  },
  'studios-legends': {
    easy: [
      { id: 'sle9', q: 'Quel studio a créé la saga Uncharted et ses aventures de Nathan Drake ?', choices: ['Naughty Dog', 'Rockstar Games', 'Respawn Entertainment', 'Ubisoft'], answer: 0, why: 'Naughty Dog, studio de Sony, signe Uncharted et, plus tard, The Last of Us.' },
    ],
    medium: [
      { id: 'slm9', q: 'Quel studio polonais, créateur des jeux The Witcher, a aussi développé Cyberpunk 2077 ?', choices: ['CD Projekt Red', 'Techland', 'People Can Fly', '11 bit studios'], answer: 0, why: 'CD Projekt Red, fondé à Varsovie, signe The Witcher puis le monde ouvert de Cyberpunk 2077.' },
      { id: 'slm10', q: 'Quel studio, créateur de Halo, a été racheté par Microsoft en 2000 ?', choices: ['Bungie', 'Retro Studios', 'Rare', 'Insomniac Games'], answer: 0, why: 'Microsoft rachète Bungie en 2000 : Halo devient la grande exclusivité de la Xbox.' },
    ],
    hard: [
      { id: 'slh9', q: 'Quel studio, fondé en 1991 sous le nom de Silicon & Synapse, est devenu l\u2019un des plus grands éditeurs du jeu vidéo ?', choices: ['Blizzard Entertainment', 'id Software', 'Valve', 'Epic Games'], answer: 0, why: 'Fondée en 1991 comme Silicon & Synapse, la société devient Blizzard et édite World of Warcraft, Diablo et StarCraft.' },
    ],
  },
  'tech-hardware': {
    easy: [
      { id: 'the9', q: 'Quel composant d\u2019un ordinateur stocke les fichiers et les jeux de façon permanente, même éteint ?', choices: ['Le disque dur (SSD/HDD)', 'La mémoire vive (RAM)', 'Le processeur', 'La carte graphique'], answer: 0, why: 'Le SSD ou le disque dur conserve les données, contrairement à la RAM qui perd tout à l\u2019arrêt.' },
    ],
    medium: [
      { id: 'thm9', q: 'Quel composant détermine principalement la puissance de rendu graphique d\u2019un PC ?', choices: ['La carte graphique (GPU)', 'Le processeur', 'La mémoire vive', 'Le disque dur'], answer: 0, why: 'La carte graphique calcule les images : sa puissance dicte les performances visuelles du PC.' },
      { id: 'thm10', q: 'Quel système de refroidissement est le plus courant pour dissiper la chaleur du processeur sur un PC de bureau ?', choices: ['Le dissipateur thermique avec ventilateur', 'Le radiateur d\u2019eau', 'Le ventilateur de boîtier', 'La pâte thermique seule'], answer: 0, why: 'Le dissipateur à ventilateur évacue la chaleur du processeur et garde le PC stable en charge.' },
    ],
    hard: [
      { id: 'thh9', q: 'Quelle interface de connexion, réversible et multi-usage, est devenue la norme sur les ordinateurs et smartphones récents ?', choices: ['L\u2019USB-C', 'L\u2019USB Type-A', 'Le HDMI', 'Le VGA'], answer: 0, why: 'L\u2019USB-C s\u2019insère dans les deux sens et transporte données, vidéo et charge sur un même port.' },
    ],
  },
  'cinema-pop-culture': {
    easy: [
      { id: 'cpe9', q: 'Qui a réalisé Les Dents de la mer (Jaws), le film de 1975 qui a créé le phénomène du blockbuster ?', choices: ['Steven Spielberg', 'George Lucas', 'Martin Scorsese', 'Alfred Hitchcock'], answer: 0, why: 'Steven Spielberg signe en 1975 ce film qui établit la notion de blockbuster moderne.' },
    ],
    medium: [
      { id: 'cpm9', q: 'Quel réalisateur est à l\u2019origine de la saga Star Wars, à partir de 1977 ?', choices: ['George Lucas', 'Steven Spielberg', 'Ridley Scott', 'James Cameron'], answer: 0, why: 'George Lucas signe en 1977 La Guerre des étoiles, base de l\u2019univers Star Wars.' },
      { id: 'cpm10', q: 'Dans les films Harry Potter, quelle actrice incarne Hermione Granger ?', choices: ['Emma Watson', 'Rupert Grint', 'Daniel Radcliffe', 'Helena Bonham Carter'], answer: 0, why: 'Emma Watson campe Hermione, l\u2019érudite du trio, dans les huit films de la saga.' },
    ],
    hard: [
      { id: 'cph9', q: 'Quel film de 1968, réalisé par Stanley Kubrick, est considéré comme un sommet de la science-fiction ?', choices: ['2001, l\u2019Odyssée de l\u2019espace', 'Blade Runner', 'Alien', 'The Matrix'], answer: 0, why: '2001, l\u2019Odyssée de l\u2019espace (1968) pose les bases visuelles et philosophiques de la SF moderne.' },
    ],
  },
  'films-cultes': {
    easy: [
      { id: 'fce9', q: 'Quel film d\u2019animation Disney de 1994 raconte l\u2019histoire d\u2019un lion héritier du trône des animaux ?', choices: ['Le Roi Lion', 'Bambi', 'Tarzan', 'Le Petit Merlin'], answer: 0, why: 'Le Roi Lion (1994) suit Simba, jeune lion destiné au trône des terres sauvages.' },
    ],
    medium: [
      { id: 'fcm9', q: 'Quel film de 1955, avec James Dean, est devenu l\u2019emblème de la rébellion adolescente ?', choices: ['Rebel Without a Cause', 'À l\u2019Est d\u2019Éden', 'Giant', 'Le Monde, la Chair et le Diable'], answer: 0, why: 'Rebel Without a Cause (1955) condensé le malaise adolescent et a fixé l\u2019image de James Dean.' },
      { id: 'fcm10', q: 'Quel réalisateur japonais est le père de Sept samouraïs (1954), film qui a inspiré des générations de cinéastes ?', choices: ['Akira Kurosawa', 'Yasujirō Ozu', 'Kenji Mizoguchi', 'Hideo Nakata'], answer: 0, why: 'Akira Kurosawa signe en 1954 un film qui influence le cinéma mondial, du western au jeu vidéo.' },
    ],
    hard: [
      { id: 'fch9', q: 'Quel film muet de 1927, réalisé par Fritz Lang, est un classique fondateur de la science-fiction ?', choices: ['Metropolis', 'Le Voyage dans la Lune', 'Nosferatu', 'L\u2019Invincible'], answer: 0, why: 'Metropolis (1927) de Fritz Lang offre une vision monumentale du monde futuriste et des robots.' },
    ],
  },
  'super-heros-cinema': {
    easy: [
      { id: 'she9', q: 'Dans l\u2019univers DC, quelle super-héroïne, également appelée la Femme Chauve-souris, est l\u2019alliée parfois rivale de Batman ?', choices: ['Catwoman', 'Wonder Woman', 'Supergirl', 'Poison Ivy'], answer: 0, why: 'Catwoman (Selina Kyle) est la « Femme Chauve-souris », souvent à la fois alliée et adversaire de Batman.' },
    ],
    medium: [
      { id: 'shm9', q: 'Quel acteur incarne Batman dans la trilogie de Christopher Nolan (2005-2012) ?', choices: ['Christian Bale', 'Ben Affleck', 'Michael Keaton', 'George Clooney'], answer: 0, why: 'Christian Bale campe le Chevalier Noir dans Batman Begins, The Dark Knight et The Dark Knight Rises.' },
      { id: 'shm10', q: 'Quelle équipe de super-héros Marvel rassemble Thor, Iron Man et Captain America ?', choices: ['Les Avengers', 'Les X-Men', 'Les Gardiens de la Galaxie', 'Le Spectre'], answer: 0, why: 'Les Avengers forment l\u2019équipe emblématique de Marvel, rassemblant ses plus grands héros.' },
    ],
    hard: [
      { id: 'shh9', q: 'Quel méchant de Spider-Man, un scientifique transformé en rhinoceros, a été créé par Stan Lee et Steve Ditko ?', choices: ['Le Rhino', 'Le Shocker', 'Le Caméléon', 'Le Frelon'], answer: 0, why: 'Le Rhino (Aleksei Sytsevich) apparaît en 1966 dans les comics de Spider-Man signés Lee et Ditko.' },
    ],
  },
  'series-cultes': {
    easy: [
      { id: 'sce9', q: 'Quelle série d\u2019animation, créée par Matt Groening, est la série d\u2019animation la plus longue de la télévision américaine ?', choices: ['Les Simpson', 'Futurama', 'South Park', 'Family Guy'], answer: 0, why: 'Les Simpson, créés par Matt Groening, détiennent le record de la série d\u2019animation américaine la plus longue.' },
    ],
    medium: [
      { id: 'scm9', q: 'Quelle série de HBO, adaptée des romans de George R.R. Martin, a connu un succès planétaire ?', choices: ['Game of Thrones', 'The Wire', 'The Sopranos', 'Westworld'], answer: 0, why: 'Game of Thrones adapte le Trône de Fer de G.R.R. Martin et a marqué les années 2010.' },
      { id: 'scm10', q: 'Quelle série de Netflix, dans un univers rétro des années 80, suit un groupe d\u2019adolescents face à des phénomènes surnaturels ?', choices: ['Stranger Things', 'Dark', 'The OA', 'Locke & Key'], answer: 0, why: 'Stranger Things mélange horreur et nostalgie dans la ville de Hawkins, au cœur des années 80.' },
    ],
    hard: [
      { id: 'sch9', q: 'Quelle série de science-fiction, diffusée de 1997 à 2007, suit une équipe explorant la galaxie à travers un portail ?', choices: ['Stargate SG-1', 'Battlestar Galactica', 'Firefly', 'Fringe'], answer: 0, why: 'Stargate SG-1, diffusée de 1997 à 2007, a marqué une génération de fans de SF avec ses explorations à travers les portails.' },
    ],
  },
  'ps4-generation': {
    easy: [
      { id: 'p4e9', q: 'Quel jeu de 2018, épisode de la saga God of War, oppose Kratos à la mythologie nordique ?', choices: ['God of War', 'The Last of Us Part II', 'Ghost of Tsushima', 'Spider-Man'], answer: 0, why: 'God of War (2018) déplace Kratos vers les dieux nordiques et offre une aventure en monde ouvert.' },
    ],
    medium: [
      { id: 'p4m9', q: 'Quel jeu de tir de 2016, sur PS4, place le joueur aux commandes d\u2019un Titan dans un monde post-apocalyptique ?', choices: ['Titanfall 2', 'Destiny', 'Call of Duty', 'Battlefield 1'], answer: 0, why: 'Titanfall 2 (2016) mêle mobilité du pilote et puissance des Titans dans un univers mécanisé.' },
      { id: 'p4m10', q: 'Dans Spider-Man (2018) sur PS4, quelle ville est le décor emblématique du jeu ?', choices: ['New York', 'Los Angeles', 'Chicago', 'San Francisco'], answer: 0, why: 'Spider-Man (2018) s\u2019ouvre sur New York, où l\u2019araignée déploie sa liberté de mouvement.' },
    ],
    hard: [
      { id: 'p4h9', q: 'Quel jeu de FromSoftware, exclusif à la PS4 en 2015, se déroule dans la ville gothique de Yharnam ?', choices: ['Bloodborne', 'Dark Souls', 'Sekiro', 'Elden Ring'], answer: 0, why: 'Bloodborne (2015) transpose l\u2019univers sombre de FromSoftware dans une ville gothique et vampirique.' },
    ],
  },
  'nintendo-64': {
    easy: [
      { id: 'n6e9', q: 'Dans Super Mario 64, quel est le nom du royaume où Mario doit sauver la princesse Peach ?', choices: ['Le Royaume Champignon', 'Le Royaume d\u2019Hyrule', 'Le Royaume de Bowser', 'Le Royaume des Dinosaures'], answer: 0, why: 'Super Mario 64 débute dans le Royaume Champignon, où Mario part sauver Peach.' },
    ],
    medium: [
      { id: 'n6m9', q: 'Quel jeu de course sorti en 1997 sur Nintendo 64 propose des circuits et des courses en 4 joueurs ?', choices: ['Mario Kart 64', 'F-Zero X', 'Wave Race 64', 'Star Fox 64'], answer: 0, why: 'Mario Kart 64 (1997) est le jeu de course emblématique de la console, pensé pour le 4 joueurs.' },
      { id: 'n6m10', q: 'Dans The Legend of Zelda: Ocarina of Time, quel instrument permet à Link de voyager dans le temps ?', choices: ['L\u2019ocarina', 'L\u2019épée', 'La lanterne', 'Le bouclier'], answer: 0, why: 'L\u2019ocarina, instrument magique, permet à Link de jouer des mélodies et de voyager dans le temps.' },
    ],
    hard: [
      { id: 'n6h9', q: 'Quel jeu de la Nintendo 64, sorti en 1998, suit un ours et un oiseau dans une aventure 3D à collection de notes ?', choices: ['Banjo-Kazooie', 'Conker\u2019s Bad Fur Day', 'GoldenEye 007', 'The Legend of Zelda: Majora\u2019s Mask'], answer: 0, why: 'Banjo-Kazooie (1998, Rareware) est un classique du jeu de plateforme 3D à la collection maniaque.' },
    ],
  },
  'megadrive': {
    easy: [
      { id: 'mde9', q: 'Quel jeu de plateforme sur Mega Drive met en scène un hérisson bleu capable de courir à toute vitesse ?', choices: ['Sonic the Hedgehog', 'Kirby', 'Altered Beast', 'Ecco the Dolphin'], answer: 0, why: 'Sonic (1991) est le hérisson bleu de Sega, symbole de la vitesse sur la Mega Drive.' },
    ],
    medium: [
      { id: 'mdm9', q: 'Quel jeu de tir de la Mega Drive, sorti en 1993, est réputé pour ses boss colossaux ?', choices: ['Gunstar Heroes', 'Contra', 'Shinobi', 'Streets of Rage'], answer: 0, why: 'Gunstar Heroes (1993) est un classique du shoot them up à la jouabilité nerveuse et aux boss démesurés.' },
      { id: 'mdm10', q: 'Dans Sonic the Hedgehog 2, quel renard aux deux queues, mécanicien de talent, accompagne Sonic ?', choices: ['Tails', 'Knuckles', 'Amy Rose', 'Dr. Robotnik'], answer: 0, why: 'Tails, renard à deux queues, rejoint Sonic dans le deuxième épisode et peut voler.' },
    ],
    hard: [
      { id: 'mdh9', q: 'Quelle série de jeux de rôle et de stratégie de la Mega Drive, créée par Square, est célèbre pour ses batailles sur grille ?', choices: ['Shining Force', 'Final Fantasy', 'Secret of Mana', 'Chrono Trigger'], answer: 0, why: 'Shining Force mélange exploration, stratégie au tour par tour et batailles sur une grille.' },
    ],
  },
  'pc-legends': {
    easy: [
      { id: 'pce9', q: 'Quel moteur graphique, développé par id Software, a révolutionné les jeux 3D sur PC en 1996 ?', choices: ['Le moteur id Tech (Quake engine)', 'Le moteur Unreal', 'Le moteur Unity', 'Le moteur Source'], answer: 0, why: 'Le moteur de Quake (1996) d\u2019id Software a imposé la 3D temps réel comme norme sur PC.' },
    ],
    medium: [
      { id: 'pcm9', q: 'Quel jeu de rôle de Bethesda, sorti en 2008, se déroule dans les ruines de Washington DC ?', choices: ['Fallout 3', 'The Elder Scrolls V: Skyrim', 'Fallout: New Vegas', 'Wasteland'], answer: 0, why: 'Fallout 3 (2008) ouvre le Capital Wasteland, les ruines de Washington, à l\u2019exploration.' },
      { id: 'pcm10', q: 'Quel jeu de 2007, de Valve, place le joueur dans un complexe de tests avec un portail pour résoudre des énigmes ?', choices: ['Portal', 'Half-Life 2', 'Team Fortress 2', 'Left 4 Dead'], answer: 0, why: 'Portal (2007) repose sur l\u2019utilisation de portails pour résoudre des énigmes spatiales.' },
    ],
    hard: [
      { id: 'pch9', q: 'Quel jeu d\u2019aventure de LucasArts, paru en 1993, est un classique humoristique à énigmes ?', choices: ['Day of the Tentacle', 'The Secret of Monkey Island', 'Maniac Mansion', 'Loom'], answer: 0, why: 'Day of the Tentacle (1993) est un sommet de l\u2019aventure point-and-click à l\u2019humour décalé.' },
    ],
  },
  'fps-legends': {
    easy: [
      { id: 'fpe9', q: 'Quel FPS de 1998, développé par Valve, a défini le genre avec ses niveaux et son histoire immersive ?', choices: ['Half-Life', 'Doom', 'Quake', 'Unreal'], answer: 0, why: 'Half-Life (1998) signe une aventure FPS remarquable par son immersion et ses niveaux pensés.' },
    ],
    medium: [
      { id: 'fpm9', q: 'Quel FPS de Valve, paru en 2004, a relancé la compétition en équipe sur PC ?', choices: ['Counter-Strike : Source', 'Half-Life 2', 'Day of Defeat : Source', 'Left 4 Dead'], answer: 0, why: 'Counter-Strike : Source (2004) adapte la compétition légendaire sur le moteur de Half-Life 2.' },
      { id: 'fpm10', q: 'Dans Halo, quel super-soldat, équipé d\u2019une combinaison verte, est incarné par le joueur ?', choices: ['Master Chief', 'L\u2019Arbiter', 'Cortana', 'Guilty Spark'], answer: 0, why: 'Master Chief, le Spartan-117, est le héros de la saga Halo, archétype du FPS sur console.' },
    ],
    hard: [
      { id: 'fph9', q: 'Quel jeu de tir, sorti en 2016, a popularisé le mode Battle Royale sur PC avec 100 joueurs sur une île ?', choices: ['PlayerUnknown\u2019s Battlegrounds', 'Fortnite', 'Apex Legends', 'Overwatch'], answer: 0, why: 'PUBG (2016) impose le modèle Battle Royale et entraîne une vague de jeux similaires.' },
    ],
  },
  'horror-gaming': {
    easy: [
      { id: 'hre9', q: 'Quel jeu d\u2019horreur à la première personne, paru en 2013, place le journaliste dans un asile psychiatrique hanté ?', choices: ['Outlast', 'Resident Evil', 'Silent Hill', 'Amnesia: The Dark Descent'], answer: 0, why: 'Outlast (2013) plonge le joueur, muni d\u2019une caméra, dans les couloirs d\u2019un asile abandonné.' },
    ],
    medium: [
      { id: 'hrm9', q: 'Quel jeu de 1998, de Capcom, a popularisé le survival horror avec une ville infestée de zombies ?', choices: ['Resident Evil 2', 'Resident Evil', 'Silent Hill', 'Dino Crisis'], answer: 0, why: 'Resident Evil 2 (1998) installe la ville de Raccoon City et codifie le survival horror.' },
      { id: 'hrm10', q: 'Dans Silent Hill, quel monstre emblématique, un guerrier en costume, impose une présence oppressante au joueur ?', choices: ['Pyramid Head', 'Jason Voorhees', 'Leatherface', 'Freddy Krueger'], answer: 0, why: 'Pyramid Head, avec son casque et son immense couteau, est l\u2019icône de l\u2019horreur de Silent Hill.' },
    ],
    hard: [
      { id: 'hrh9', q: 'Quel jeu de Supermassive Games, paru en 2015, reprend les codes du cinéma d\u2019horreur avec des choix qui changent le destin des personnages ?', choices: ['Until Dawn', 'The Quarry', 'Man of Medan', 'Dark Pictures Anthology'], answer: 0, why: 'Until Dawn (2015) fait dépendre la survie de chaque personnage des décisions du joueur.' },
    ],
  },
  'fighting-legends': {
    easy: [
      { id: 'fie9', q: 'Dans Street Fighter, quel personnage, au style japonais, utilise les arts martiaux et incarne le héros de la saga ?', choices: ['Ryu', 'Ken', 'Chun-Li', 'M. Bison'], answer: 0, why: 'Ryu, martial zen, est le visage de Street Fighter et l\u2019un des premiers héros du jeu de combat.' },
    ],
    medium: [
      { id: 'fim9', q: 'Quel personnage de Mortal Kombat, un ninja masqué, est célèbre pour son masque et sa mort légendaire ?', choices: ['Scorpion', 'Sub-Zero', 'Reptile', 'Kano'], answer: 0, why: 'Scorpion, ninja au masque jaune, est une figure iconique de la saga et son cri de défi est légendaire.' },
      { id: 'fim10', q: 'Quelle série de combat de SNK est célèbre pour ses personnages exagérés et son système de combos ?', choices: ['The King of Fighters', 'Samurai Shodown', 'Fatal Fury', 'Art of Fighting'], answer: 0, why: 'The King of Fighters, de SNK, rassemble des univers variés et un système de combos très technique.' },
    ],
    hard: [
      { id: 'fih9', q: 'Dans Tekken, quelle famille de combattants, dirigée par Heihachi Mishima, est au cœur de l\u2019intrigue ?', choices: ['La famille Mishima', 'La famille Kazama', 'La famille Wang', 'La famille King'], answer: 0, why: 'La famille Mishima, avec Heihachi et son fils Kazuya, structure l\u2019histoire et les rivalités de Tekken.' },
    ],
  },
  'racing-legends': {
    easy: [
      { id: 'rae9', q: 'Quel jeu de course de 1997, sur PlayStation, est réputé pour son réalisme et sa vaste collection de voitures ?', choices: ['Gran Turismo', 'Need for Speed', 'Ridge Racer', 'F1'], answer: 0, why: 'Gran Turismo (1997) pose un standard de réalisme et de collection de voitures sur PlayStation.' },
    ],
    medium: [
      { id: 'ram9', q: 'Quel jeu de course futuriste de 1998, sur Nintendo 64, propose des bolides sur des circuits vertigineux en 3D ?', choices: ['F-Zero X', 'Wave Race 64', 'Star Fox 64', 'Mario Kart 64'], answer: 0, why: 'F-Zero X (1998) fait la course à extrême vitesse sur des circuits en 3D, à l\u2019ambiance futuriste.' },
      { id: 'ram10', q: 'Quel jeu de course, paru en 2005, place le joueur dans des courses urbaines avec des poursuites et la police ?', choices: ['Need for Speed: Most Wanted', 'Burnout Revenge', 'Midnight Club', 'Project Gotham Racing'], answer: 0, why: 'Need for Speed: Most Wanted (2005) mêle courses urbaines, poursuites et défis contre la police.' },
    ],
    hard: [
      { id: 'rah9', q: 'Quel jeu de course de 2010, développé par Codemasters, a redéfini les jeux de Formule 1 sur consoles ?', choices: ['F1 2010', 'Gran Turismo 5', 'Forza Motorsport 4', 'Race Driver: Grid'], answer: 0, why: 'F1 2010 (2010) de Codemasters offre une simulation accessible et complète de la saison de F1.' },
    ],
  },
  'indie-gems': {
    easy: [
      { id: 'ine9', q: 'Quel jeu indépendant parodique de 2013 met en scène un narrateur qui commente les choix du joueur ?', choices: ['The Stanley Parable', 'Gone Home', 'Journey', 'Braid'], answer: 0, why: 'The Stanley Parable (2013) joue avec les codes du jeu d\u2019aventure et le narrateur omniprésent.' },
    ],
    medium: [
      { id: 'inm9', q: 'Quel jeu d\u2019action en 2D du studio Supergiant se déroule dans la mythologie grecque et a connu un succès majeur ?', choices: ['Hades', 'Bastion', 'Transistor', 'Pyre'], answer: 0, why: 'Hades, de Supergiant, transpose les mythes grecs en un roguelite d\u2019action salué par la critique.' },
      { id: 'inm10', q: 'Quel jeu indépendant narratif, paru en 2016, place un groupe d\u2019amis sur une île avec des éléments surnaturels ?', choices: ['Oxenfree', 'Firewatch', 'Gone Home', 'What Remains of Edith Finch'], answer: 0, why: 'Oxenfree (2016) est une aventure narrative en dialogues où les choix influencent les liens et les destins.' },
    ],
    hard: [
      { id: 'inh9', q: 'Quel jeu d\u2019aventure narratif, paru en 2015, laisse le joueur remonter le temps et voir l\u2019avenir sous forme d\u2019échos ?', choices: ['Life is Strange', '12 Minutes', 'The Return of the Obra Dinn', 'Disco Elysium'], answer: 0, why: 'Life is Strange (2015) repose sur le pouvoir de remonter le temps et des choix qui changent l\u2019histoire.' },
    ],
  },
  'nintendo-legends': {
    easy: [
      { id: 'nle9', q: 'Quel champignon, en s\u2019appliquant sur Mario, lui permet de grossir et d\u2019acquérir sa forme « Super » ?', choices: ['Le Super Champignon', 'Le Champignon de Feu', 'La Fleur de Glace', 'L\u2019Étoile'], answer: 0, why: 'Le Super Champignon est l\u2019objet iconique de Mario : il permet de passer en mode Super.' },
    ],
    medium: [
      { id: 'nlm9', q: 'Dans Animal Crossing, quel commerçant emblématique, un tanuki avide, fait construire la maison du joueur ?', choices: ['Tom Nook', 'K.K. Slider', 'Mabel', 'Claude'], answer: 0, why: 'Tom Nook, tanuki intéressé, prête des services à la maison du joueur en échange de commissions.' },
      { id: 'nlm10', q: 'Dans la saga Pokémon, quel petit héros aux joues rouges est la mascotte universelle de la série ?', choices: ['Pikachu', 'Charizard', 'Mewtwo', 'Greninja'], answer: 0, why: 'Pikachu, électricité de type Souris, est la mascotte mondiale de Pokémon depuis 1996.' },
    ],
    hard: [
      { id: 'nlh9', q: 'Quel méchant de Nintendo, roi des Koopa, est l\u2019antagoniste principal de Mario depuis 1985 ?', choices: ['Bowser', 'Wario', 'Kamek', 'Fawful'], answer: 0, why: 'Bowser, roi des Koopa, est le grand rival de Mario depuis le premier Super Mario Bros en 1985.' },
    ],
  },
  'open-world-legends': {
    easy: [
      { id: 'owe9', q: 'Dans Skyrim, quel type de créature, un grand dragon, est au cœur du conflit et peut s\u2019abattre sur le joueur ?', choices: ['Les dragons', 'Les géants', 'Les vampires', 'Les Daedra'], answer: 0, why: 'Les dragons, dont Alduin, survolent Skyrim et constituent la menace centrale du jeu.' },
    ],
    medium: [
      { id: 'owm9', q: 'Quel jeu de 2018, d\u2019Ubisoft, place le joueur dans la Grèce antique en tant que spartiate ?', choices: ['Assassin\u2019s Creed Odyssey', 'Assassin\u2019s Creed Origins', 'Ghost Recon Breakpoint', 'Far Cry 5'], answer: 0, why: 'Assassin\u2019s Creed Odyssey (2018) explore la Grèce antique à travers le regard d\u2019un spartiate.' },
      { id: 'owm10', q: 'Quel jeu de 2019, de Rockstar Games, se déroule dans un monde ouvert inspiré de la Californie du début du XXe siècle ?', choices: ['Red Dead Redemption 2', 'Grand Theft Auto V', 'The Last of Us Part II', 'Cyberpunk 2077'], answer: 0, why: 'Red Dead Redemption 2 (2019) offre un monde ouvert immense et détaillé dans le Far West.' },
    ],
    hard: [
      { id: 'owh9', q: 'Quel jeu de 2015, de Bethesda, se déroule dans un Boston post-apocalyptique et propose un monde ouvert complet ?', choices: ['Fallout 4', 'Fallout 3', 'The Elder Scrolls V: Skyrim', 'Dishonored 2'], answer: 0, why: 'Fallout 4 (2015) ouvre le Commonwealth, un Boston post-apocalyptique à explorer en liberté.' },
    ],
  },
  'sci-fi-gaming': {
    easy: [
      { id: 'sfe9a', q: 'Quel est le nom du vaisseau spatial qui porte l\u2019équipage du joueur dans la saga Mass Effect ?', choices: ['La Normandie', 'Le Voyager', 'Le Discovery', 'Le Enterprise'], answer: 0, why: 'La Normandie (Normandy SR-1 puis SR-2) est le vaisseau amiral de la saga Mass Effect.' },
    ],
    medium: [
      { id: 'sfm9a', q: 'Dans la saga Mass Effect, quelle race alien, disparue mais incroyablement avancée, a laissé des messages à travers la galaxie ?', choices: ['Les Prothéens', 'Les Quariens', 'Les Turiens', 'Les Hanar'], answer: 0, why: 'Les Prothéens, civilisation disparue, ont laissé des messages cryptés à travers la galaxie.' },
      { id: 'sfm10a', q: 'Dans Destiny, quel nom porte le héros incarné par le joueur, protecteur de la Terre ?', choices: ['Le Gardien', 'Le Voyageur', 'Le Chasseur', 'Le Titan'], answer: 0, why: 'Le Gardien est le personnage du joueur dans Destiny, qui protège la dernière ville de la Terre.' },
    ],
    hard: [
      { id: 'sfh9a', q: 'Quel jeu de 2016, de Hello Games, propose un univers ouvert procédural avec des millions de planètes à explorer ?', choices: ['No Man\u2019s Sky', 'Elite Dangerous', 'Star Citizen', 'Destiny'], answer: 0, why: 'No Man\u2019s Sky (2016) génère procéduralement des systèmes solaires entiers à explorer.' },
    ],
  },
  'battle-royale': {
    easy: [
      { id: 'bre9', q: 'Quel jeu de 2017, développé par Epic Games, a popularisé les danses et les constructions dans un mode Battle Royale ?', choices: ['Fortnite', 'PUBG', 'Apex Legends', 'Overwatch'], answer: 0, why: 'Fortnite (2017) mélange Battle Royale, construction et culture pop, et devient un phénomène.' },
    ],
    medium: [
      { id: 'brm9', q: 'Dans Fortnite, quel système permet au joueur de construire des structures (murs, plateformes) pendant le combat ?', choices: ['Le système de construction', 'Le système de forge', 'Le système d\u2019artisanat', 'Le système de base'], answer: 0, why: 'La construction de structures est une signature de Fortnite, utile pour se protéger et gagner du terrain.' },
      { id: 'brm10', q: 'Quel jeu de Battle Royale, sorti en 2019, est développé par Respawn dans l\u2019univers de Titanfall ?', choices: ['Apex Legends', 'Titanfall 2', 'Star Wars Jedi: Fallen Order', 'Battlefield'], answer: 0, why: 'Apex Legends (2019) transpose le mouvement de Titanfall dans un Battle Royale d\u2019équipe.' },
    ],
    hard: [
      { id: 'brh9', q: 'Quel jeu de Battle Royale, sorti en 2020, s\u2019intègre à l\u2019univers de Call of Duty avec des réapparitions ?', choices: ['Call of Duty: Warzone', 'PUBG', 'The Culling', 'H1Z1'], answer: 0, why: 'Call of Duty: Warzone (2020) adapte le Battle Royale à l\u2019univers de Call of Duty et autorise les réapparitions.' },
    ],
  },
  'mmo-legends': {
    easy: [
      { id: 'mme9', q: 'Quel MMO, sorti en 2004, se déroule dans le monde d\u2019Azeroth et oppose deux grandes factions ?', choices: ['World of Warcraft', 'Final Fantasy XIV', 'EVE Online', 'Guild Wars'], answer: 0, why: 'World of Warcraft (2004) installe le monde d\u2019Azeroth et ses deux factions, Alliance et Horde.' },
    ],
    medium: [
      { id: 'mmm9', q: 'Quel MMO, paru en 2003, se déroule dans l\u2019espace et laisse les joueurs gérer des entreprises spatiales ?', choices: ['EVE Online', 'World of Warcraft', 'RuneScape', 'The Lord of the Rings Online'], answer: 0, why: 'EVE Online (2003) place la politique et l\u2019économie spatiales au cœur du jeu.' },
      { id: 'mmm10', q: 'Quel MMO, sorti en 2007, adapte l\u2019univers du Seigneur des Anneaux en monde ouvert ?', choices: ['The Lord of the Rings Online', 'EverQuest II', 'Star Wars Galaxies', 'Age of Conan'], answer: 0, why: 'The Lord of the Rings Online (2007) permet d\u2019explorer la Terre du Milieu en groupe.' },
    ],
    hard: [
      { id: 'mmh9', q: 'Quel MMO, refondu en 2013, est l\u2019une des sagas les plus populaires du jeu de rôle en ligne ?', choices: ['Final Fantasy XIV', 'World of Warcraft', 'EverQuest', 'RuneScape'], answer: 0, why: 'Final Fantasy XIV, relancé sous le titre A Realm Reborn en 2013, devient un pilier du MMO moderne.' },
    ],
  },
};

const FILE = 'src/quizzesData.js';
let text = readFileSync(FILE, 'utf8');

const formatQuestion = ({ id, q, choices, answer, why }) => (
  `        { id: '${id}', q: { fr: '${q}' }, choices: [${choices.map((c) => `{ fr: '${c}' }`).join(', ')}], answer: ${answer}, why: { fr: '${why}' } },`
);

let inserted = 0;
for (const [slug, levels] of Object.entries(QUESTIONS)) {
  const slugMarker = `    slug: '${slug}',`;
  const slugIndex = text.indexOf(slugMarker);
  if (slugIndex === -1) throw new Error(`slug introuvable : ${slug}`);
  for (const [level, questions] of Object.entries(levels)) {
    const levelMarker = `      ${level}: [`;
    const levelIndex = text.indexOf(levelMarker, slugIndex);
    if (levelIndex === -1) throw new Error(`niveau introuvable : ${slug} ${level}`);
    const closeIndex = text.indexOf('\n      ],\n', levelIndex);
    if (closeIndex === -1) throw new Error(`fermeture introuvable : ${slug} ${level}`);
    const block = text.slice(levelIndex, closeIndex);
    // Idempotence : le premier identifiant cible existe déjà → on ne recommence pas.
    if (block.includes(`id: '${questions[0].id}'`)) {
      console.log(`  ${slug} [${level}] : déjà présent, saut`);
      continue;
    }
    const lines = questions.map(formatQuestion).join('\n');
    const insertion = `${lines}\n      ],\n`;
    text = text.slice(0, closeIndex + 1) + insertion + text.slice(closeIndex + 10);
    inserted += questions.length;
    console.log(`  ${slug} [${level}] : +${questions.length} question(s)`);
  }
}

writeFileSync(FILE, text, 'utf8');
console.log(`Questions ajoutées : ${inserted}`);
