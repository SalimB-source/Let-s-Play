# Let’s Play — page officielle

Landing page éditoriale dédiée à **Let’s Play**, l’émission algérienne qui parle de gaming, cinéma, e-sport, tech et pop culture.

## Organisation du dépôt

- **`src/`** : code du site et des jeux ; les ressources importées restent à côté du code.
- **`public/`** : fichiers servis directement par le site (cartes, sons, images, vidéos).
- **`assets/`** : ressources de création non publiées : illustrations et mythiques 4K du Sablier, sources audio, visuels Instagram.
- **`scripts/` et `tools/`** : génération, maintenance et vérifications.
- **`tests/`** : tests automatisés.
- **`docs/`** : documentation ; **`docs/assets/`** contient les captures qui l'accompagnent.
- **`android/` et `desktop/`** : applications et empaquetage.
- **`visuels/`** : rendus locaux et exports quotidiens à télécharger, ignorés par Git (hors archives historiques déjà suivies).

Les anciens dossiers `illustrations`, `mythiques-4k` et `instagram` sont regroupés
sous `assets/`. Voir le [guide de rangement des ressources](assets/README.md)
pour leurs nouveaux chemins et la distinction entre sources, fichiers publiés
et exports locaux.

## Lancer le projet

```bash
npm install
npm run dev
```

Pour produire la version de production :

```bash
npm run build
```

## Dernière actu à la une

La page `/news` affiche automatiquement en horizontal la première carte de
l'édition publiée la plus récente, sans modifier le hub `/actus`. Le module Vite
`scripts/lib/latest-published-news.mjs` repère les éditions `dailyStories`
effectivement enregistrées dans `CurrentNews.jsx` : ajouter une édition au
registre habituel suffit, sans modifier le bandeau. À date égale, l'ordre des
éditions dans ce registre, puis l'ordre de leur `dailyNewsListing`, sert de
départage ; aucune heure de publication n'est supposée. La grille `/news`
affiche au plus trois autres cartes, sans doublon avec la une : les articles
supplémentaires restent accessibles dans les archives. Seules les métadonnées
des cartes sont transmises au navigateur, pas les corps de toutes les éditions.

Les étapes habituelles de publication restent nécessaires, notamment les
traductions FR/EN/AR, les routes, le sitemap et l'index SEO. Vérification :
`npm run check:latest-news` (sélection, publication simulée et navigateur).

## Jeu de conduite : version actuelle

La route `/jeu/vice-city-rush` propose désormais **l’auto-école (23 situations)** et **la conduite libre**, accessible depuis son accueil. Les anciens modes course, histoire et tournoi et leurs ressources dédiées ont été retirés. Le moteur 3D est chargé seulement au lancement de la conduite.

Documentation et vérifications à jour : [`docs/driving-school.md`](docs/driving-school.md). Tests : `npm run check:city-rush` ; interfaces : `npm run check:driving-interface` et `npm run check:free-drive-interface` (Chromium requis).

### Le bouton RENDU de la conduite libre : standard, cinéma, essai WebGPU

La barre de la conduite libre porte une entrée **◈ RENDU** (touche **V** aussi)
qui fait le tour de trois rendus :

| Mode | Ce que la ville fait | Coût |
| --- | --- | --- |
| **STANDARD** | la ville se dessine droit dans l'écran, ACES et sRGB faits par chaque matériau | le moins cher, rien de plus qu'avant |
| **CINÉMA** | la scène passe dans une cible HDR, reçoit le halo des néons et du soleil (`UnrealBloomPass`), puis revient à l'écran par `OutputPass` qui refait ACES et sRGB **une seule fois** pour toute l'image | une cible de rendu et trois passes plein écran |
| **WEBGPU · ESSAI** | la ville est reconstruite avec `WebGPURenderer` (`three/webgpu`), dessinée en WGSL par le GPU | un demi-mégaoctet de code, chargé seulement si on le demande |

Trois règles, tenues par `src/games/cityRushPost.js` :

- **l'essai ne se promet pas.** Le navigateur doit exposer `navigator.gpu`
  **et** `requestAdapter()` doit rendre une carte. Sans les deux, le cycle
  revient au standard et l'annonce (`STANDARD · REPLI`, infobulle explicite) :
  il n'y a jamais un mode qui ne dessine rien ;
- **un moteur ne se remplace pas à chaud.** Chaque changement d'époque
  (`graphicsEpoch`) démonte et remonte la ville — un renderer, une scène ;
- **la qualité allégée** (écran tactile, WebView Android, `window.LetsPlayAndroid`)
  reste en standard : c'est le matériel qu'on ménage, et le choix du joueur
  revit sur un appareil capable.

Deux détails du portage WebGPU, propres à la ville :

- les ombres passent de `PCFSoftShadowMap` à `PCFShadowMap` : le backend WebGPU
  de three.js ne connaît pas le filtrage doux et l'ignorerait en silence ;
- le **rétroviseur du cockpit** garde son miroir peint sous WebGPU : il repose
  sur `setRenderTarget` et une cible `HalfFloatType`, dont les réglages diffèrent
  d'un backend à l'autre, et une image fausse serait pire qu'un miroir sage.

Vérifications : `npm run check:city-rush-webgpu` — les règles pures
(`tests/city-rush-webgpu.test.js`, 12 cas) puis la **vraie page** montée en
jsdom avec un renderer factice et un `navigator.gpu` simulé
(`scripts/city-rush-webgpu-check.mjs`) : sans carte l'essai n'est jamais tenté,
avec carte le moteur WebGPU est réellement ouvert, le halo est bien la chaîne
qui dessine, et une préférence WebGPU retrouvée sur un appareil sans carte rend
une ville en standard — jamais un écran noir.

Les anciennes sections « Vice City Rush » plus bas constituent l’historique du développement ; leurs commandes de contrôle des modes retirés ne sont plus proposées dans `package.json`.

## Thème clair / sombre

Le site se joue en deux thèmes. Le **sombre** reste l'identité d'origine et le
défaut ; le **clair** est un choix explicite de l'utilisateur.

- Bascule dans la barre de navigation (icône soleil / lune), dernière commande
  utilitaire à droite de la recherche. En menu mobile, elle occupe toute la
  largeur avec son libellé.
- Le choix est mémorisé (`localStorage`, clé `lp-theme`) et repris au chargement
  par un script en ligne dans `index.html` : la page ne s'affiche jamais en
  sombre avant de basculer, ce qui produirait un flash très visible.
- `?theme=light` (ou `?theme=dark`) force le thème le temps d'une visite :
  pratique pour partager un lien de recette.
- La barre du navigateur (`theme-color`) suit le thème actif.

Le thème clair est décrit dans **`src/theme.css`**, importé en dernier dans
`src/main.jsx` (il surcharge les dix-huit autres feuilles). Trois principes le
gouvernent, et il vaut la peine de les connaître avant d'y toucher :

1. **Les accents s'assombrissent pour le texte, pas pour le remplissage.** Le
   cyan `#22d3ee` tombe à 1,7:1 sur blanc. Chaque teinte existe donc en deux
   versions : `--cyan` (encre lisible), `--cyan-bright` (remplissages, halos).
   Le jaune de marque `--yellow` reste le jaune d'origine en aplat — c'est
   l'*encre posée dessus* qui est sombre — et `--yellow-ink` sert quand il doit
   être du texte.
2. **Les médias restent sombres.** Lecteur YouTube, fenêtre vidéo,
   vignettes et voiles posés sur une photo gardent leur fond sombre et leur
   texte blanc dans les deux thèmes. Seules les surfaces de l'interface
   passent au clair. La section 8 de `theme.css` (commentée) ré-affirme cette
   intention. Seule exception : le héros d'accueil utilise une image unique
   (`public/hero-keyart.jpg`) plein cadre, identique dans les deux thèmes,
   avec un voile sombre discret à gauche et un texte blanc/jaune pour garantir
   la lisibilité du titre, du texte et des actions (bloc « Héros clair » de la
   section 8).
3. **Les halos deviennent des ombres.** Un `text-shadow` néon sur fond clair
   produit un halo sale ; il est remplacé par une ombre colorée douce.

Deux points d'attention pour la suite :

- **Le wordmark est blanc à l'origine.** Sur fond clair, `Layout` sert
  `public/lets-play-logo-light.png` (généré par `tools/make-light-assets.py`) :
  mêmes formes, le « Let's » blanc devient indigo, le jaune et le violet de
  marque ne bougent pas. Si le logo officiel change, régénérer ce fichier.
- **Le mur des partenaires garde une bande sombre.** Les logos tiers (Djezzy,
  egor, LG, IFA, TMV…) sont dessinés clairs sur sombre : les recolorer serait
  trahir des marques qui ne nous appartiennent pas. C'est aussi un rappel du
  thème d'origine au milieu d'une page claire.

### Vérifier le thème clair

```bash
npm run theme:ink-sweep   # régénère la liste des encres à rabattre vers le sombre
```

`theme:ink-sweep` reparcourt les feuilles et réécrit la section « encre claire →
encre sombre » de `src/theme.css` : environ 200 règles posent une encre claire
(blanc, jaune de marque) parce qu'elles visaient un fond noir, et cette liste
mécanique évite d'en oublier une quand le site évolue. Les contextes qui gardent
leur encre claire (médias, bandeaux de marque, pastilles de statut) sont exclus
du générateur et traités à la main dans `theme.css`.

Contrôle de contraste (outil d'atelier, hors dépôt) : chaque page est parcourue
dans les deux thèmes, le fond effectif de chaque texte est calculé en empilant
les couches translucides, et tout ce qui passe sous le seuil WCAG AA est
signalé. Onze pages sont aujourd'hui à zéro écart en clair.

## Héros « GTA 6 / Vice City » (habillage retiré, visuel conservé)

Le site a porté un troisième thème temporaire, `vice`, pour la sortie de
*Grand Theft Auto VI*. **Il a été retiré** : le site a retrouvé ses deux thèmes
d'origine (sombre, clair), sa barre et son tiroir habituels.

Il reste **une seule chose** de cet habillage : la clé d'art du héros fournie
par le propriétaire du site — Jason et Lucia marchant dans le champ devant la
voiture en feu — dans `public/gta6-jason-lucia-hero.jpg`, servie par
`src/theme/viceTheme.js` (avec une variante portrait recadrée pour téléphone,
`gta6-jason-lucia-hero-portrait.jpg`).

- Le héros garde **le voile du site** (`.hero-shade` dans `styles.css`) : un
  dégradé sombre à gauche qui porte le titre clair. Aucune teinte rose, aucun
  cadre spécial. C'est ce voile, et lui seul, qui garantit le contraste sur
  le ciel clair de cette image — ne pas le retirer sans remesurer.
- C'est un **hommage non officiel** : Let's Play n'est affilié ni à Rockstar
  Games ni à Take-Two. L'image vient du propriétaire du site — ne pas la
  remplacer sans son accord.
- Un visiteur qui avait `vice` mémorisé dans `lp-theme` retombe sur le sombre
  tout seul : la valeur est ignorée au chargement comme au démarrage.

**Tout retirer** : dans `Home.jsx`, remplacer `viceHeroImage` par
`defaultHeroImage` (même import, `src/theme/viceTheme.js`), puis supprimer ce
fichier et `public/gta6-jason-lucia-hero.jpg`. Rien d'autre n'en dépend.

## Mise en page téléphone (iPhone, Android, WebView)

Le site bascule sur sa mise en page mobile via des requêtes média
`@media(max-width:800px)`. Or **la fenêtre de mise en page n'est pas toujours
la largeur de l'écran** :

- **Safari iOS mémorise un zoom par site** (menu « Aa » → −, pincement, ou
  « version ordinateur ») et le réapplique au chargement : la fenêtre de mise en
  page peut valoir 800–1100 px sur un écran de 390 px. Toutes les requêtes
  `max-width:800px` sont alors ignorées, et le téléphone affiche la mise en page
  du PC — barre de navigation complète, blocs côte à côte.
- **Une WebView n'honore `<meta name="viewport">`** que si l'application le lui
  demande ; sinon elle met la page en page à ~980 px, puis la réduit pour la
  faire tenir dans l'écran. Même symptôme dans l'APK.

Deux parades, dans cet ordre :

1. **`normalizePhoneViewport()`** (`src/lib/phoneLayout.js`, appelé avant le
   premier rendu dans `src/main.jsx`, puis deux fois après le montage — Safari
   applique parfois son zoom une fois la page chargée) : sur un téléphone
   (écran ≤ 600 px sur son petit côté) dont la fenêtre de mise en page dépasse
   800 px **et** reste plus haute que large, le `<meta name="viewport">` est
   réécrit — le navigateur recalcule alors la mise en page, qui revient à
   l'échelle 1. La fenêtre est écrite une fois sous sa forme d'origine, puis une
   fois sous une variante équivalente (`initial-scale=1` au lieu de `1.0`) : la
   chaîne change, donc le recalcul est relancé même si le viewport était déjà le
   bon, et au troisième appel il n'y a plus rien à faire. Un téléphone en
   **paysage** (fenêtre 844 × 390) n'est jamais touché : sa fenêtre est la
   largeur réelle de son écran, et la mise en page large y est celle voulue.
2. **Les feuilles de style ne dépendent plus de la seule largeur.** Chaque
   requête « petit écran » est écrite en OU d'une condition qui décrit un
   téléphone d'après la **taille d'écran** (`max-device-width`, insensible au
   zoom), et chaque requête « bureau » est restreinte aux appareils qui ne sont
   pas des téléphones en portrait :

   ```css
   /* petit écran — un téléphone à fenêtre large est couvert aussi */
   @media(max-width:800px), (hover:none) and (pointer:coarse) and (max-device-width:600px){ … }

   /* bureau — plus appliqué à un téléphone en portrait, mais toujours actif
      sur ordinateur, tablette et téléphone en paysage */
   @media(min-width:801px) and (hover:hover), (min-width:801px) and (min-device-width:601px){ … }
   ```

   Une liste média est fausse si **une** de ses conditions est inconnue du
   navigateur : la mise en page d'origine continue donc de fonctionner partout
   ailleurs (Firefox, qui ne connaît pas `device-width`, ignore simplement la
   seconde condition). C'est le même critère qui pilote le JavaScript : les
   décisions « mobile » de `Layout.jsx` (barre qui ne se cache pas au
   défilement, pastille de navigation masquée) et des contextes social /
   messagerie (`SOCIAL_MOBILE_MEDIA` : page `/messages` plutôt que pop-up)
   passent par `isPhoneLayout()` / `isHandheld()` du même module.

```bash
npm run check:phone-css      # échoue si une requête média perd sa condition téléphone
npm run check:phone-layout   # détection « téléphone » : zoom, paysage, iPad, bureau (jsdom)
```

`check:phone-css` relit toutes les feuilles, compte 86 requêtes « petit écran »
et 12 requêtes « bureau » et échoue si l'une d'elles repart sans garde-fou : un
nouveau composant qui écrirait `@media(max-width:700px)` sans la condition
téléphone casse la vérification. C'est la règle à connaître avant d'ajouter une
requête média. `check:phone-layout` rejoue les situations gênantes sur un faux
DOM (écran de 390 px et fenêtre de 860 px, viewport élargi, paysage, iPad,
ordinateur) et vérifie que la normalisation du viewport ne se déclenche que là
où il faut — et une seule fois.

Côté **APK Android**, la WebView reçoit `setUseWideViewPort(true)` et
`setLoadWithOverviewMode(true)` (`android/app/src/main/java/dz/letsplay/officiel/MainActivity.java`) :
sans eux, elle ignorait `<meta viewport>` et l'app affichait la mise en page PC.

## Grand écran (≥ 1440 px)

Tout le site éditorial garde un conteneur maximal de **1240 px** — `.wrap`,
`.nav` et `.hero-content` partagent cette limite. Même sur un écran large, le
contenu reste centré et les lignes de lecture ne s'étirent pas sur toute la
fenêtre. Les grilles conservent leur densité habituelle au lieu d'ajouter des
colonnes qui rapetissent les cartes.

**`src/large-screen.css`** est la surcouche qui règle ça. Importée après les
feuilles de page et juste avant `theme.css` (qui ne s'occupe que des couleurs),
elle ne s'applique **jamais en dessous de 1440 px** : le rendu sur téléphone,
tablette et portable est inchangé.

Trois paliers, dans l'esprit des points de rupture déjà utilisés (801 / 1201 px) :

| Palier | Conteneur maximal | Grilles de cartes | Rythme vertical |
|---|---:|---|---|
| ≥ 1440 px | 1240 px | inchangées | 110 → 124 px |
| ≥ 1920 px | 1240 px | inchangées | 140 px |
| ≥ 2560 px | 1240 px | inchangées | 160 px |

Le conteneur est piloté par une seule variable par palier (`--lp-shell`), que
les trois conteneurs du site consomment ensemble — impossible d'en élargir un
sans les autres. Les titres montent d'un cran au palier 2 (les plafonds de
`clamp()` étaient atteints dès ~1300 px), et le corps du texte d'un article
passe à 18 px au palier 3 **sans allonger la mesure de lecture** (68 caractères).
La limite de 1240 px s'applique également aux grilles et aux colonnes d'articles.

### Deux règles à connaître avant d'y toucher

1. **N'ajouter une colonne qu'aux grilles alimentées par des données** (tests,
   flux d'articles, recherche, calendrier des sorties). Une grille à nombre
   d'éléments fixe — les 4 reels, les 3 cartes du hub d'actu, les 3 actus du
   jour du hub (verrouillées à trois colonnes dans `src/news-carousel.css`), les
   3 formats, les 3 statistiques — laisserait un trou béant dans sa dernière
   rangée. Celles-là
   grandissent avec le conteneur, ce qui est voulu.
2. **Les grilles remplissent la largeur, la prose ne la remplit jamais.** Une
   ligne de 150 caractères est illisible, même si elle « occupe la place ». Les
   colonnes de lecture (`.article-layout`, `.dossier-reading`) sont recadrées
   plutôt qu'élargies : sur un écran large, la colonne latérale d'un article
   partait sinon à près de 600 px du texte qu'elle accompagne.

Toute requête `min-width` de ce fichier doit porter son garde-fou téléphone
(`(min-device-width:601px)`), comme partout ailleurs.

```bash
npm run check:large-screen   # paliers, conteneurs, garde-fous et grilles fixes
```

`check:large-screen` relit la feuille, vérifie que les trois paliers restent
plafonnés à 1240 px, que `.wrap` / `.nav` / `.hero-content` avancent ensemble,
que chaque requête média garde sa condition téléphone, et qu'aucune grille à
nombre d'éléments fixe ne reçoit de colonne supplémentaire.

## Mirage Rush : le plein écran

Le jeu (`/jeu/mirage-rush`) **se lance en plein écran de base**, sur ordinateur
comme sur téléphone. Le mécanisme est **commun aux jeux d'arcade**
(`gameFullscreen.js` / `useGameFullscreen.js`) : Vice City Rush s'en sert aussi
(voir « Vice City Rush : le plein écran »).

| Geste | Effet |
|---|---|
| Ouverture de la page | l'interface occupe tout de suite tout l'écran (couche fixe, sans geste) ; le navigateur exige un geste pour le plein écran natif : il part au **premier clic ou à la première touche** du joueur |
| Bouton **PLEIN ÉCRAN** de la barre du jeu | ouvre ou ferme, à tout moment (choix du mode, course, pause) |
| **LANCER EN PLEIN ÉCRAN** (écran du terrain) | n'apparaît qu'une fois le plein écran quitté : lance alors la course directement en plein écran |
| Touche **F** | ouvre ou ferme (Ctrl/Cmd/Alt + F restent au navigateur ; un « f » tapé dans un champ de saisie ne fait rien) |
| **Échap**, ou le geste « retour » d'Android | le navigateur referme le plein écran : la course se met **en pause** |

- **Plein écran de base.** La couche fixe (qui couvre tout le viewport) est posée
  au montage de la page, et le choix est « épinglé » : intro, courses et arrivées
  le gardent jusqu'à ce que le joueur le quitte (bouton de la barre, touche F,
  Échap ou geste « retour » du navigateur). Téléphone, tablette et application
  Android : le clic sur une carte de map (ou de coupe) demande en plus le natif
  dans le geste (`opensFullscreenOnLaunch()`), ce qui rouvre un plein écran
  quitté. Sur la seule couche fixe, Échap met simplement la course en pause.
- **Course en ligne** : la fenêtre de course a son propre bouton et la touche F.
  Jamais d'ouverture automatique — le départ vient du serveur, sans geste du
  joueur, et le navigateur refuserait. Pas de pause non plus : une course en
  ligne ne s'arrête pas pour un joueur. La fenêtre se referme à l'arrivée pour
  laisser voir les résultats.
- **Deux couches.** Le plein écran natif (Fullscreen API, préfixe WebKit compris ;
  dans l'APK, la WebView le prend en charge) et une couche fixe, la classe
  `is-immersive`, qui règle la mise en page. Quand l'API manque ou refuse (iPhone,
  `iframe` sans `allowfullscreen`), la couche fixe seule suffit pour jouer. À la
  sortie, la couche reste jusqu'à la fin de l'animation du navigateur : la piste
  ne rétrécit pas dans une fenêtre encore en plein écran.
- **Fluidité.** Une scène de cubes n'a pas besoin de la définition d'un écran 4K :
  `miragePixelBudget.js` plafonne l'image à environ 2,2 millions de pixels (un
  peu plus que 1920 × 1080) et le navigateur étire le reste. Le 1080p plein écran
  garde sa définition native ; la vue dans la page et le téléphone ne changent pas.

### Où vit le code

- `src/games/gameFullscreen.js` — les gestes du navigateur (demande, sortie, qui
  ouvre au lancement, touche F), sans React ; **partagé avec Vice City Rush** ;
- `src/games/useGameFullscreen.js` — l'état React : `is-immersive`, verrou de
  défilement `game-immersive-lock`, sortie différée jusqu'à `fullscreenchange` ;
- `src/games/FullscreenIcon.jsx` — l'icône, dessinée en SVG (le glyphe ⛶
  manque à beaucoup de polices) ; **partagée elle aussi** ;
- `src/games/MirageRushPage.jsx` (pause, intro, touche F) et
  `src/games/MirageOnline.jsx` (fenêtre de course) ; styles dans
  `src/games/mirage-rush.css` (`.is-immersive`).

### Vérifications

```bash
npm run check:mirage-fullscreen          # page et fenêtre en ligne dans jsdom, Fullscreen API simulée
node --test tests/game-fullscreen.test.js   # touche F, API, budget de pixels (moteur partagé)
```

jsdom n'a ni WebGL ni Fullscreen API : la vérification remplace le moteur 3D par
une doublure (`scripts/mirage-world-stub.jsx`) et la Fullscreen API par une
doublure qui répond comme un navigateur (elle sait aussi refuser, attendre, ou
fermer « de l'extérieur » comme Échap). Elle ne dit rien du rendu réel : pour
cela, ouvrir le jeu dans un vrai navigateur (`npm run dev`) et le passer en plein
écran sur un grand écran.

## Mirage Rush : une carte = une partie

L'écran 02 (après le choix du mode) n'a **plus de bouton de lancement** : c'est la
carte elle-même qui démarre la partie.

| Carte touchée | Effet |
|---|---|
| Map (RUÉE ou DUEL) | la partie démarre aussitôt sur cette map (compte à rebours, puis la course) |
| Map d'un défi (`?duel=…`) | la carte imposée est la seule jouable — les autres restent verrouillées |
| Coupe | la coupe choisie démarre aussitôt sa première course |
| Map en mode EN LIGNE | la map devient celle du salon, et le lobby s'ouvre |

- **✓ vert des cartes finies.** Une map gagnée en 1ʳᵉ place (`wonStages`) porte un
  ✓ vert dans son coin et le libellé « ✓ TERMINÉE · JOUER » : elle reste jouable
  pour rejouer. Une coupe remportée (`completedCups`) porte le même ✓ vert et
  « ✓ TERMINÉE · REJOUER ». Le ✓ est réservé aux cartes réellement finies : une
  carte seulement sélectionnée montre un point (●), une carte libre un ▶, une
  carte verrouillée son cadenas.
- **L'attente du moteur 3D** s'affiche en pastille (« CHARGEMENT DU PARCOURS… ») à
  la place de l'ancien bouton ; sur ordinateur, « LANCER EN PLEIN ÉCRAN » reste
  proposé à côté pour démarrer directement en grand.

### Où vit le code

- `src/games/MirageCoursePicker.jsx` — `MirageStagePicker` / `MirageCupPicker` :
  le clic appelle `onStart(…)`, et les classes `is-won` / `is-completed` /
  `is-imposed` portent le ✓ vert et la carte imposée d'un défi ;
- `src/games/MirageRushPage.jsx` — `startStageCard()` / `startCupCard()` lancent la
  course ou la coupe demandée dans le même clic, sans état intermédiaire ;
- `src/games/mirage-rush.css` — ✓ vert (`.is-won`, `.is-completed`), consigne
  (`.mirage-picker-hint`) et pastille d'attente (`.mirage-stage-loading`).

### Vérifications

```bash
npm run check:mirage-flow         # clic sur une carte = partie lancée, ✓ vert des maps et des coupes
npm run check:mirage-cup          # coupe lancée au clic, relance d'une coupe terminée
npm run check:mirage-fullscreen   # plein écran de base au lancement, natif au premier geste, commandes F / bouton / « LANCER EN PLEIN ÉCRAN »
```

## Mirage Rush : quand aucune partie ne se lance

Symptôme : la page s'ouvre, l'écran 02 et ses cartes s'affichent, mais **aucune
course ne démarre** — ni en RUÉE, ni en DUEL, ni en coupe, ni dans la fenêtre EN
LIGNE. On reste sur une piste noire, sans le moindre message.

La cause était un identifiant utilisé sans être déclaré dans
`src/games/MirageWorld.jsx`. Le commit « Fix Snake Way stutter » (le Chemin du
Serpent) appelait `syncSnakewayClouds()` depuis `updateVisualRoute()` — appelée à
chaque image et à chaque `reset()`, **sur tous les terrains** — sans jamais
déclarer la variable. Un module ES est en mode strict : le `ReferenceError`
faisait échouer `makeWorld()`, la page ne recevait jamais le `onReady()` du
moteur, et le compte à rebours ne menait donc nulle part. Le même commit
laissait `powerStwerUp(...)`, une faute de frappe, dans le chemin du Turbo.

Ce qui a changé :

- `let syncSnakewayClouds = () => {};` est déclaré avec les autres réglages du
  monde : les autres maps gardent une fonction vide, le Chemin du Serpent y
  branche le `sync` de `makeSnakewayCloudSea()` ;
- le Turbo reprend son code d'origine — une seule charge consommée, puis
  `powerState = res.state` ;
- une panne du moteur ne se tait plus : `MirageWorld` l'écrit en console
  (`[mirage] construction du monde impossible : …`) et la page affiche
  `.mirage-world-error` (« Impossible d'afficher la piste », bouton RECHARGER LE
  JEU), comme le faisait déjà la fenêtre de course EN LIGNE.

### Où vit le code

- `src/games/MirageWorld.jsx` — `let syncSnakewayClouds` (réglages du monde),
  `useBoost()`, et le `catch` de `makeWorld` (console + `onError`) ;
- `src/games/MirageRushPage.jsx` — état `worldError`, `onError` du moteur et
  overlay `.mirage-world-error` ; styles dans `src/games/mirage-rush.css` ;
- `scripts/mirage-engine-scan.mjs` — l'analyse qui relève les identifiants
  utilisés sans déclaration (affectations et appels) dans le moteur 3D.

### Vérifications

```bash
npm run check:mirage-engine    # aucun identifiant utilisé sans déclaration dans le moteur 3D
npm run check:mirage-flow      # le clic sur une carte lance bien la partie
```

## Mirage Rush : les bruitages des techniques de Cloud

Le chocobo doré ne se bat pas comme les autres cavaliers : ses deux pouvoirs —
l'**onde d'épée** jaune (W/Z) et l'**éclair** rouge (R) — ont leur propre
matière sonore, synthétisée en Web Audio dans `src/games/arcadeAudio.js` (comme
toute la bande-son du jeu, sans aucun fichier).

| Technique | Instant | Son |
|---|---|---|
| **Onde d'épée** (jaune) | lancer | `cloudSwordWave()` — rafale de vent qui s'ouvre, sifflement de lame, accord doré |
| **Onde d'épée** (jaune) | impact | `cloudWaveExplosion()` — déflagration grave, boule de feu qui s'assombrit, éclats dorés en cascade, écho du désert |
| **Éclair** (rouge) | évocation | `cloudStormCharge()` — vent d'orage qui se lève, grondement lointain dans le grave |
| **Éclair** (rouge) | frappe | `cloudThunderStrike()` — claquement sec, détonation qui tombe à 26 Hz, tonnerre qui roule et s'éteint |

- **Au bon instant.** Le monde three.js ne joue aucun son : quand la foudre
  claque et quand l'onde percute, il prévient la page
  (`callbacks.cloudStrike`, prop `onCloudStrike`), qui déclenche le bruitage.
- **En ligne aussi.** `MirageRushPage` et `MirageOnline` branchent les quatre
  sons ; le cavalier standard garde le lasso et le pistolet. Touché par un rival
  de Cloud, on entend le tonnerre ou l'explosion de l'onde
  (`cloudThunderStrike()` / `cloudWaveExplosion()`), pas le coup de pistolet ni
  le lasso.
- **Coupé, rien ne part.** Comme les autres bruitages, les quatre méthodes
  sortent immédiatement si la musique est arrêtée (bouton SON).

### Vérifications

```bash
node --test tests/mirage-audio.test.js   # vent doré, explosion, orage, tonnerre + câblage du monde et des deux pages
```

## Mirage Rush : Link & Épona, offerts 3 jours

Un crossover de plus dans la boutique de `/jeu/mirage-rush` : **Link & Épona**
(320 OR). Le cavalier porte la tunique et la casquette vertes, l'épée de légende
à la main droite et le bouclier hylien sanglé dans le dos ; le cheval de base
est remplacé par **Épona**, jument baie à crins blonds, liste et balzanes crème,
selle verte et cuir.

Le duo est **offert à tous les joueurs pendant 3 jours** (72 h), comme Cloud et
son chocobo le sont sans limite de date. Passé la fenêtre, il repasse
automatiquement derrière son prix de 320 OR : rien à reconfigurer, le
verrouillage est calculé sur l'horodatage courant.

| Skin | Accès | Prix habituel |
|---|---|---|
| Gyro Zeppeli | boutique | 200 OR |
| Cloud & son Chocobo | offert (accès temporaire permanent) | 280 OR |
| Link & Épona | offert 3 jours | 320 OR |

### Ses trois techniques

Quand Link est en selle, les objets spéciaux changent de nature (les
diamants chargent les mêmes barres, aux mêmes touches) :

| Couleur | Touche | Standard | Link |
|---|---|---|---|
| Bleu | AUTO | Bouclier | **Bombe** : sphère noire posée derrière Épona, mèche allumée de 1,5 s, puis explosion de zone qui fait tomber tout ennemi à **2 cases** ; un adversaire qui la **touche** la fait sauter avant la fin de la mèche |
| Jaune | W / Z | Lasso | **Boomerang** : blanc, va tout droit sur quelques mètres puis revient ; un adversaire touché est ralenti ; **deux lancers** par charge |
| Rouge | R | Pistolet | **Triforce** : le triangle d'or fonce sur l'adversaire **juste devant** et le fait tomber |
| Vert | AUTO | Turbo | Turbo (inchangé) |

En ligne, la victime reçoit l'effet qui correspond à la technique subie
(`link-boomerang`, `link-triforce`, `link-bomb`) : le message du salon et le
tangage du cavalier touché s'adaptent. La bombe emprunte le canal réseau du
tir avec une cause `link-bomb` pour rester reconnaissable.

### Où vit le code

- `src/games/mirageLinkPowers.js` — les trois effets 3D (pur three.js,
  testable) : `makeLinkBomb()` / `updateLinkBombVisual()` (mèche
  `LINK_BOMB_FUSE_DURATION`, portée `LINK_BOMB_AOE_TILES`), `detonateLinkBomb()`
  (détonation au contact, rayon `LINK_BOMB_TOUCH_RADIUS`) / `linkBombTouched()`,
  `makeLinkBoomerang()` /
  `updateLinkBoomerangVisual()` (portée `LINK_BOOMERANG_RANGE`, deux lancers),
  `makeLinkTriforce()` / `updateLinkTriforceVisual()` ;
- `src/games/MirageWorld.jsx` — `isLinkRider()`, `dropLinkBomb()`,
  `launchLinkPower()`, `findTriforceTarget()` (l'adversaire juste devant),
  `linkBombVictims()` (rayon de 2 cases) et `explodeLinkBomb()` ; la bombe
  recule avec le décor et saute dès qu'un adversaire la touche
  (`linkBombRiderPoints()`) ;
- `src/games/mirageRooms.js` — `slowEffectFor()` / `stunEffectFor()` /
  `slowHitMessage()` / `stunHitMessage()` : effets et messages côté salon ;
- `src/games/arcadeAudio.js` — `linkBombDrop()`, `linkBombExplosion()`,
  `linkBoomerangThrow()`, `linkTriforce()` et `linkTriforceImpact()` ;
- `src/games/miragePowerIcons.js` + `public/icons/mirage-rush/link-*.svg` et
  `src/games/MiragePowerIcon.jsx` — icônes « Bombe / Boomerang / Triforce » ;
- `src/games/mirageCharacters.js` — palette, nom, accessoire `link-epona` et
  prix (index `LINK_EPONA_INDEX`) ; le personnage est aussi ajouté au lobby en
  ligne (`LOBBY_CHARACTER_INDICES`) ;
- `src/games/mirageExplorer.js` — `attachLinkEpona()` : la monture Épona, la
  casquette, l'épée (`parts.masterSword`) et le bouclier (`parts.hylianShield`) ;
- `src/games/mirageProgression.js` — `LINK_EPONA_FREE_FROM` /
  `LINK_EPONA_FREE_UNTIL` (fenêtre de 3 jours), `isSkinTemporarilyFree()`,
  `temporaryFreeUntil()` et `formatFreeWindow()` (compte à rebours affiché) ;
- `src/games/MirageRushPage.jsx`, `src/games/MirageOnline.jsx` et
  `src/games/mirage-rush.css` — vitrine verte dans « Ton cavalier » et la
  boutique, étiquette « OFFERT 3 JOURS » et compte à rebours.

### Vérifications

```bash
npm run check:mirage-link    # personnage, fenêtre de 3 jours, retour au prix de 320 OR, bombe / boomerang / Triforce
npm run check:mirage-flow    # la boutique affiche les trois skins, leurs prix et les techniques de Link dans les règles
```

## Mirage Rush : graphismes baissés et glissement tactile

### Graphismes baissés (moins de lag)

Une option du jeu (`/jeu/mirage-rush`) allège l'image sur les appareils qui
rament. C'est un **choix du joueur**, jamais imposé : par défaut le jeu est dessiné
comme avant.

| Où | Quoi |
|---|---|
| Bouton **GRAPHISMES : NORMAUX / BAISSÉS** de la barre du jeu (entre SON et PLEIN ÉCRAN) | interrupteur, à tout moment ; réduit à son icône (trois barres) sur la barre étroite d'un téléphone |
| Choix **NORMAUX / BAISSÉS** sur l'écran du choix du mode et sur l'écran de pause | le même réglage en toutes lettres |
| Fenêtre de course **En ligne** | le même bouton, en tête de sa barre |

Le choix est mémorisé sur l'appareil (`letsplay_mirage_graphics_v1`), partagé par
tous les onglets et **se change en direct**, même en pleine course : le monde 3D relit
le réglage sans être reconstruit, la course ne s'interrompt pas.

| | Normaux | Baissés |
|---|---|---|
| Résolution | jusqu'à 1,55 pixel par pixel CSS, 2,2 M pixels | 1 pixel par pixel CSS, 0,92 M pixels (1280 × 720) — sur un téléphone de densité 3, **2,4 fois moins de pixels** à remplir |
| Lissage des arêtes (Château de l'Infini) | oui | non (fixé à la création de la course) |
| Décor du désert | nuages animés, rides du sable, voile d'eau, poussière, rayons du soleil, coup de chaleur à l'horizon | ciel et sable simplifiés (un uniforme de shader, aucun recalcul), sans voile, poussière ni faisceaux ; le mirage reste |
| Halos de lumière des cristaux | oui (un sprite additif par gemme) | non — la gemme reste, elle brille simplement moins |
| Décor des autres terrains | tout dessiné | blocs de décor au-delà de 85 % de la portée du brouillard non dessinés (déjà fondus à près de 90 %) — jusqu'à 27 % d'appels de dessin en moins sur les plaines |
| Éclats d'un cristal ramassé | 10 | 5 (jamais moins de 3) |
| HUD (score, chrono) | toutes les 125 ms | toutes les 200 ms |
| Menu, compte à rebours, pause | une image par rafraîchissement | environ 15 images par seconde (la piste est alors immobile) |
| Habillage de la page | flous, grain, lignes de balayage, fond néon | opaque, sans flou (les flous sur un canevas animé coûtent cher aux GPU de téléphone) |

Seul l'habillage change : voies, distances de visibilité des obstacles et des
cristaux, brouillard, collisions, vitesse et chronos restent identiques — un score en
graphismes baissés est un score comme les autres.

Sur un écran de densité 1 dont la vue tient déjà dans 0,92 M pixels (la fenêtre de la page
sur ordinateur), la résolution ne bouge pas : seuls les autres leviers jouent ; le gain de
résolution apparaît en plein écran et sur les écrans denses (téléphones, portables Retina).

### Un glissement = une seule action

Sur téléphone et dans l'application Android, **un geste ne fait qu'une chose** : qu'on
glisse lentement, qu'on claque le doigt d'un bord à l'autre de l'écran ou qu'on traverse
toute la piste, le cheval se décale d'**une** voie (ce qui compte sur les trois voies d'un
téléphone : un balayage depuis le bord ne le jette plus de l'autre côté) — ou saute.

- La voie part **dès que le doigt a parcouru 22 px**, sans attendre qu'il se lève : aucun
  délai ajouté. Pas de temps mort entre deux gestes — on enchaîne deux glissements à 30 ms
  d'écart, chacun fait sa voie.
- **Le saut en diagonale a disparu.** Un geste ne donne plus une voie **et** un saut : sur
  une diagonale, l'axe le plus engagé au-delà de son seuil l'emporte (à égalité, la voie),
  et un geste qui a déjà parlé ne déclenche plus rien. Revenir en arrière dans le même
  geste ne fait rien de plus non plus : pour repartir, on relève le doigt.
- **Pendant le saut, les commandes de mouvement sont bloquées** : le cheval retombe dans la
  voie où il a décollé. La glissade engagée avant le décollage va jusqu'au bout, mais aucune
  nouvelle voie n'est prise en l'air — le geste latéral fait pendant le saut est ignoré, pas
  mis en attente : au sol, il repart immédiatement. Le saut, lui, garde son buffer d'entrée
  (0,22 s) : une tape juste avant de retomber repart à l'atterrissage.
- Un seul doigt pilote le cheval : un second posé par accident (paume, autre main) est
  ignoré jusqu'au relâchement du premier. Un geste interrompu (appel entrant, geste
  système) ne bloque pas les suivants.
- Le clavier suit les mêmes règles : ← → et ↑ restent des actions séparées (la touche
  maintenue était déjà ignorée) et ← → ne répondent pas tant que le cheval est en l'air.

### Où vit le code

- `src/games/mirageGraphics.js` — les profils (ce que change chaque niveau), la
  mémorisation et l'état partagé, sans DOM ni React ;
- `src/games/useMirageGraphics.js` — le hook React (suit aussi l'évènement `storage`) ;
- `src/games/MirageGraphicsToggle.jsx` — le bouton de la barre et le choix en toutes
  lettres ;
- `src/games/miragePixelBudget.js` — `renderPixelRatio(largeur, hauteur, densité, profil)` ;
- `src/games/mirageGlow.js` — les deux dégradés peints (halo, ombre) et les objets qui
  les portent : c'est `glowHalos` qui allume ou éteint les halos des cristaux ;
- `src/games/MirageWorld.jsx` (application du profil à la volée : `setGraphics`),
  `desertStage.js` / `desertTerrain.js` (`setLite`) ;
- `src/games/mirage-rush.css` — la section « GRAPHISMES BAISSÉS » (classe
  `is-low-graphics` sur la coque de la page et de la fenêtre de course) ;
- `src/games/mirageTouch.js` — le suivi des glissements (`createSwipeTracker`,
  `attachSwipeControls`).

Ajouter un réglage : un champ de plus dans `GRAPHICS_PROFILES`, relu par le moteur.
`tests/mirage-graphics.test.js` fige la liste des champs : un réglage de **jeu** (vitesse,
voies, collisions) n'a rien à y faire.

### Vérifications

```bash
node --test tests/mirage-graphics.test.js tests/mirage-touch.test.js tests/mirage-desert-stage.test.js
npm run check:mirage-graphics            # page et fenêtre en ligne dans jsdom : bouton, classes, mémorisation, bascule en course
```

jsdom n'a pas de WebGL : la vérification de la page remplace le moteur 3D par une
doublure (`scripts/mirage-world-stub.jsx`) et ne dit rien du rendu. Pour la fluidité réelle,
ouvrir le jeu sur le téléphone (ou dans les outils de développement, mode appareil mobile)
et alterner les deux niveaux en pleine course. Le gain se mesure en images par seconde :
sur un téléphone comme sur un ordinateur, il vient d'abord des pixels (résolution), puis,
sur les terrains chargés, du nombre d'objets dessinés.

## Mirage Rush : le soleil, les halos et les ombres

Les **dix terrains** gagnent leur lumière : des faisceaux s'ouvrent depuis leur
soleil (ou leur lune), les cristaux de la piste brillent dans un halo, et les
cavaliers projettent une ombre douce au sol. « Dunes de l'Écho » — le terrain
d'origine — a en plus sa traînée dans la brume et son coup de chaleur à l'horizon.

| Où | Quoi |
|---|---|
| Ciel du désert (`desertTerrain.js`) | **rayons** du soleil (six faisceaux qui battent lentement), **traînée** horizontale à la hauteur du disque, **coup de chaleur** juste au-dessus de la ligne d'horizon |
| Ciel partagé — prairie, western, Sardaigne, Alger, Japon, Remparts, Airbase, Serpent (`MirageWorld.jsx`) | **faisceaux** qui battent lentement depuis le soleil du terrain, et **traînée** à sa hauteur ; ils s'effacent quand le soleil descend sous l'horizon (les nuits de la Prairie et du Far West ne les allument pas) |
| Ciel du Château de l'Infini (`infinityAtmosphere.js`) | **faisceaux figés** autour du soleil de la Grande Arche, appuyés sur l'enveloppe de sa couronne : ils ne débordent ni derrière le bout du pont ni sur les flancs |
| Cristaux (`MirageWorld.jsx`, `mirageGlow.js`) | un halo additif devant chaque gemme, qui respire à sa propre phase ; couleur du palier (rose, bleu, vert, or) |
| Ramassage (`MirageWorld.jsx`) | l'éclair d'un cristal ramassé — ou la gerbe d'une flaque de boue — s'entoure d'un halo qui prend sa couleur et vit ses 0,52 s |
| Cavaliers (`MirageWorld.jsx`) | une ombre douce au sol sous le joueur, sous les rivaux du duel et sous les cavaliers de la course en ligne ; elle pâlit quand ils sautent et suit le clignotement d'invulnérabilité |

La force des faisceaux est un réglage **du terrain**, dans son objet d'ambiance
(`rays`), pour que chaque ciel garde son caractère : plein soleil du couchant sur
la Prairie et le Far West (1), soleil doré d'Alger (0,75), Château de l'Infini
(0,6), plein jour de Sardaigne et d'Airbase (0,5), soleil blanc des Remparts
(0,45), soleil couchant du Serpent (0,35), lune froide du Japon (0,25). Entre 0,04
et 0,11 d'écart par canal à leur maximum : visibles, jamais au point de manger la
palette du terrain.

**Pas de post-traitement, et c'est un choix.** Le ciel et le sable du désert
écrivent leurs couleurs sRGB telles quelles (`desertTerrain.js` : « pas de
tone-mapping ici »), alors que la piste, les cristaux et les cavaliers passent par
le tone-mapping ACES du moteur. Un *bloom* ou un étalonnage en fin de chaîne
obligerait à reprendre une à une toutes ces couleurs — c'est-à-dire à refaire le
désert. La lumière est donc **peinte**, comme au temps des sprites : un dégradé
radial (128 px) reçoit la couleur du cristal et s'ajoute à la scène
(`blending: AdditiveBlending`), sans écrire de profondeur — un halo ne cache
jamais la piste et ne change ni la difficulté ni la lisibilité.

Ce qui ne bouge pas : la palette, la brume, la géométrie du relief, la position des
obstacles, les voies, la vitesse et les chronos. Seul l'habillage lumineux change —
et il s'éteint avec les **graphismes baissés** : les ciels gardent alors leur halo
et leur disque, sans faisceaux, et les gemmes perdent leur halo, pas leur couleur.

Deux détails d'implémentation qui comptent :

- les deux textures (halo, ombre) sont créées **une fois par monde 3D** et
  partagées : un halo qui fabriquerait sa texture à chaque apparition en laisserait
  une derrière lui à chaque recyclage de rangée, en pleine course ;
- les sprites partagent **une seule géométrie** (`THREE.Sprite`) : ni le recyclage
  des rangées ni `destroy()` ne doivent la libérer (`populateRow`), sans quoi les
  halos du reste du jeu seraient coupés.

### Où vit le code

- `src/games/mirageGlow.js` — les dégradés (`makeGlowTexture`, `makeShadowTexture`),
  le halo (`makeHalo`) et l'ombre au sol (`makeGroundShadow`) ;
- `src/games/desertTerrain.js` — `SKY_FRAGMENT` : rayons, traînée et coup de chaleur,
  sous `uLite < 0.5` (graphismes normaux), et l'horloge du ciel du désert ;
- `src/games/MirageWorld.jsx` — le ciel partagé (`uRays` par terrain, `uTime`), son
  `applySkyRays()`, `makeCrystal` (halo), les ombres des cavaliers, la respiration
  des cristaux dans la boucle, `setGraphics` (`glowHalos`, faisceaux) ;
- `src/games/infinityAtmosphere.js` — les faisceaux figés de la Grande Arche
  (`uRays` posé à la création) ;
- `src/games/snakewayStage.js` — `rays` de l'ambiance du Serpent ;
- `src/games/mirageGraphics.js` — le champ `glowHalos` des deux profils, et
  `sceneryEffects`, qui commande les faisceaux des ciels.

### Vérifications

```bash
node --test tests/mirage-glow.test.js tests/mirage-desert-stage.test.js tests/mirage-graphics.test.js
npm run check:mirage-graphics            # page et fenêtre en ligne : le réglage se bascule en direct
npm run build
```

jsdom n'a pas de WebGL : ces vérifications disent ce que les dégradés contiennent,
que les halos s'ajoutent sans masquer, que l'ombre est couchée au sol, que les
champs `glowHalos` et `rays` existent, et que le décor du désert est intact — pas à
quoi la lumière ressemble. Le rendu se juge à l'œil, en jeu, en basculant
« GRAPHISMES : NORMAUX / BAISSÉS » pour comparer.

Le ciel du Château reste **figé** (son shader ne dépend pas du temps :
`tests/mirage-infinity-stage.test.js` le fige aussi), là où le ciel partagé et
celui du désert reçoivent une horloge — c'est elle qui fait battre leurs faisceaux.

## Mirage Rush : les cavaliers et leurs montures

Le cheval d'origine n'avait ni regard, ni naseau, ni queue : un bloc, une selle et
quatre jambes. Les **douze personnages** (les huit robes de base et les quatre
skins de la boutique) ont maintenant un vrai corps — et tout ce qui pouvait bouger
bouge.

| Où | Quoi |
|---|---|
| Cheval (`mirageExplorer.js`) | yeux (blanc + pupille) et naseaux, museau plus clair, liste sur le chanfrein, oreilles, **crinière en trois mèches** ; poitrail éclairci et arrière-main assombri ; selle complète (tapis, selle, pommeau, **étriers suspendus**, **sacoches** à rabats) ; sabots sombres et balzanes |
| Cavalier | **yeux, bandana remonté sur le nez et nœud dans la nuque** — c'est ce que voit la caméra de course —, quartier de pantalon, éperon au talon, cordon au chapeau |
| Queue | trois mèches dégradées au lieu d'un bâton, puis **quatre mèches étagées** larges à la naissance |
| Seconde passe | joue et ganache, toupet entre les oreilles, **bride complète** (montants, muserolle, frontale), garrot, ventre arrondi, **sangle et poitrail sanglé** à l'anneau ; cavalier : épaules, col, ceinture à boucle et **mains posées sur les rênes**, bras pliés à l'épaule vers l'avant |
| Jambes | deux segments sur **toutes** les montures (cheval, Épona, chocobo) : la cuisse part de la hanche, le genou se plie et le sabot se replie à chaque foulée — au saut, les antérieurs s'étendent et les postérieurs se replient sous le corps |
| Mouvement | la **tête hoche**, les **bras tirent sur les rênes**, le **pan de cape bat** la croupe, la queue balance et les genoux se plient — joueur **et** rivaux, chacun à sa phase |
| Boutique | les vignettes 3D animent la tête, les rênes, les genoux et le pan de cape ; les portraits 2D (`MirageCharacterPortrait`) reçoivent les yeux du cavalier, son bandana, le mors, la rêne et les sabots |

**Aucune couleur n'est ajoutée aux palettes.** Le relief vient de tons *dérivés* de
la robe et des crins (`shadeMaterial` : la même teinte, éclaircie ou assombrie), et
`paintModel` les recalcule quand on change de skin — une robe claire garde son
relief comme une robe sombre. Seuls les yeux sont fixes (un blanc cassé, une
pupille presque noire) : pris dans la palette, ils donneraient des yeux clairs sur
les robes claires, et le cheval perdrait son regard.

**Le détail ne coûte presque rien en appels de dessin.** Les blocs *fixes* d'un
groupe sont soudés par matière (`mergeStaticBlocks`, la même idée que
`bakeStaticScenery` pour le décor), et seules les pièces animées restent des nœuds
à part : la tête, les quatre jambes (cuisse **et** genou), la queue, la cape, le
pan, les bras et le chapeau — celui-ci tombe quand Cloud ou Link prend la selle.
Un seul mesh par matière, donc :

| Skin | Meshes (avant → après) | Triangles (avant → après) |
|---|---|---|
| Alezan (base) | 44 → **48** | 1008 → **1344** |
| Gyro | 58 → **62** | 2056 → **2392** |
| Cloud | 100 → **104** | 1676 → **2012** |
| Link | 149 → **153** | 2226 → **2562** |

Le double de triangles pour quelques appels de dessin de plus : c'est le prix du
regard, de la sellerie et d'un vrai galop. Épona et le chocobo ont le même genou
— un jarret pour l'oiseau coureur, qui replie ses doigts sous lui. Le module 3D reste
**partagé** par les huit cavaliers d'une course — les vignettes de la boutique
réutilisent un unique moteur de rendu hors écran (`mirageSkinRenderer.js`) pour
tous les skins à la fois.

Cloud et Link gardent leur propre tête : le visage du cow-boy (yeux + bandana) est
un groupe à part que leur skin **masque** au lieu de le leur faire porter sous le
leur — et qui revient dès qu'on reprend une robe de base.

### Où vit le code

- `src/games/mirageExplorer.js` — `makeExplorer` (le corps, la tête, la queue, le
  visage, le pan de cape, le chapeau, les bras), `shadeMaterial`, `mergeStaticBlocks`,
  `paintModel` (palette + tons dérivés), `setExplorerAccessories` (`parts.face`) ;
- `src/games/MirageWorld.jsx` — l'animation en course (tête, rênes, genoux, pan de
  cape) pour le joueur **et** pour chaque rival ;
- `src/games/mirageSkinRenderer.js` — les mêmes pièces dans les vignettes de skin ;
- `src/games/mirageTrophyScene.js` — le vainqueur qui salue sur le podium ;
- `src/games/MirageCharacterPortrait.jsx` — le portrait 2D assorti (boutique,
  salon en ligne, coupes).

### Vérifications

```bash
node --test tests/mirage-explorer.test.js tests/mirage-explorer-details.test.js
npm run check:mirage-scoreboard           # les portraits 2D se rendent toujours
npm run build
```

Les tests disent que les yeux, les naseaux, le bandana, les sabots et les genoux
sont là, que Cloud et Link masquent le visage du cow-boy, que les tons dérivés
suivent la palette, que les pièces animées ne sont **jamais** soudées, qu'un genou
plié lève le sabot sans le planter dans la piste — et que le coût du modèle reste
sous son plafond. La silhouette, elle, se juge à l'œil, en jeu.

## Mirage Rush : les coupes et les gains d'or

Cinq coupes (`/jeu/mirage-rush`, bouton **COUPE**) enchaînent des duels sur
des terrains imposés, à quatre cavaliers (trois sur une piste de téléphone à
trois voies). Chaque victoire de course crédite **10 OR** et une coupe peut en
plus offrir une **prime de champion** au vainqueur du classement général — c'est
le cas de la Steel Ball Run, qui paie **90 OR** pour son titre. Le maximum
théorique additionne donc les courses gagnées et la prime :

| Coupe | Courses | Prime de champion | OR maximum |
|---|---:|---:|---:|
| Coupe du Désert | 3 | — | **30 OR** |
| Coupe des Vents | 3 parcours différents | — | **30 OR** |
| Coupe Grand Tour | 4 | — | **40 OR** |
| Coupe des Légendes | 5 | — | **50 OR** |
| **Steel Ball Run** | **10** (les dix cartes du jeu) | **90 OR** | **190 OR** |

Le meilleur total de points après la dernière course soulève le trophée. Dans
l'aperçu, chaque coupe est un vrai bouton cliquable au relief 3D : son parcours
n'est pas déroulé et le maximum d'OR est mis en évidence — la carte de la Steel
Ball Run affiche en plus sa prime de champion. La toucher **démarre la
coupe** (voir « Mirage Rush : une carte = une partie »), et une coupe remportée y
porte un ✓ vert. Le podium distingue
les OR réellement gagnés pendant les courses du maximum théorique de la coupe,
et affiche la prime de champion sur sa propre ligne : elle n'est créditée
qu'une fois le titre acquis, jamais pour une victoire de course isolée (la
rejouer remporte à nouveau la coupe, donc reverse la prime). La Steel
Ball Run est la cinquième et dernière coupe du catalogue : elle ne s'ouvre
qu'une fois les quatre autres remportées, et son trophée est la **Boule
d'Acier** — sphère polie serrée dans une cage dorée de trois anneaux.

### Où vit le code

- `src/games/mirageCup.js` — catalogue `CUPS`, les maximums `maxCoins`, les
  primes `championCoins`, `cupGoldMaximum()` et `cupChampionBonus()` ;
- `src/games/mirageProgression.js` — `WIN_COINS` (10 OR par victoire),
  `coinsForRun()` et `championBonusForRun()` (la prime, une seule fois, quand
  le résultat porte `cupWon`) ;
- `src/games/MirageRushPage.jsx` — cumul des OR gagnés course par course,
  marquage du titre (`cupWon`) et transmission du total au podium ;
- `src/games/MirageCupTrophy.jsx` — OR réellement gagnés, prime de champion et
  maximum théorique ;
- `src/games/mirageTrophy.js` et `src/games/mirageTrophyScene.js` — la boule
  d'acier en voxels, son icône SVG et son éclairage de podium ;
- `src/games/MirageCoursePicker.jsx` et `src/games/mirage-rush.css` — boutons
  3D des coupes et mise en valeur des gains.

Ajouter une coupe : une entrée dans `CUPS` avec ses terrains, son maximum
(`nombre de courses × 10 OR + championCoins`) et son design (`mirageTrophy.js`) ;
le sélecteur, l'enchaînement des courses et l'écran du trophée suivent tout
seuls.

### Progression de compte et grants administratifs

La progression de Mirage Rush reste disponible hors connexion dans un cache
local distinct par compte. Quand un joueur est connecté, son instantané est aussi
chargé/sauvegardé dans la table privée `mirage_rush_progress`, ce qui permet de
retrouver ses cartes, coupes et OR sur un autre appareil. Les déploiements
existants reçoivent la table et la colonne `profiles.is_verified` en relançant
`supabase/schema.sql`.

Pour un déblocage administrateur ponctuel, appliquez ensuite
`supabase/mirage-account-grants.sql` dans l’éditeur SQL Supabase, puis appelez :

```sql
select public.admin_grant_mirage_rush_access('adresse-du-compte', 'Salim');
```

Le grant ouvre les dix cartes et les cinq coupes, ajoute **5 000 OR** au
solde existant et pose le badge de profil vérifié. La fonction est réservée à
l’administration, protège le badge contre l’auto-attribution et n’ajoute l’or
qu’une seule fois par compte. L’e-mail doit correspondre à un compte déjà
présent dans `auth.users`. Vice City Rush a son propre grant, sur le même
modèle : `supabase/vice-city-account-grants.sql` (voir « Progression de compte
et grants administratifs » dans le chapitre Vice City Rush).

### Vérifications

```bash
node --test tests/mirage-cup.test.js tests/mirage-progression.test.js
npm run check:mirage-cup     # les courses jouées de bout en bout, récompenses et podium
npm run check:mirage-flow    # boutons de coupe, aperçu épuré et maxima annoncés
```

## Vice City Rush : le plein écran

Le jeu (`/jeu/vice-city-rush`) **se lance en plein écran**, avec le même moteur
que Mirage Rush (`gameFullscreen.js` / `useGameFullscreen.js`) : la coque du jeu
occupe tout l'écran dès l'ouverture, et toutes ses étapes — choix du mode, choix
de la ville, garage, cinématiques de l'histoire, compte à rebours, course,
pause, arrivée — s'y tiennent.

| Geste | Effet |
|---|---|
| Ouverture de la page | la coque occupe tout de suite tout l'écran (couche fixe `is-immersive`, sans geste) ; le plein écran natif, que le navigateur exige dans un geste, part au **premier clic ou à la première touche** du joueur |
| Bouton **PLEIN ÉCRAN** de la barre du jeu | ouvre ou ferme, à tout moment (intro, cinématique, course, pause, arrivée) |
| Touche **F** | ouvre ou ferme (Ctrl/Cmd/Alt + F restent au navigateur ; un « f » tapé dans un champ de saisie ne fait rien) |
| **Échap**, ou le geste « retour » d'Android | le navigateur referme le plein écran : la course se met **en pause** ; **REPRENDRE** rend l'écran quitté — la course, ou le compte à rebours |
| Lancement d'une course (téléphone, application) | le plein écran natif est demandé dans le geste (`opensFullscreenOnLaunch()`) ; cette ouverture automatique se referme à l'arrivée, la page reprend sa forme |

- **Plein écran de base.** La couche fixe (qui couvre tout le viewport) est posée
  au montage de la page, et le choix est « épinglé » : le jeu ne le referme pas
  de lui-même — il reste en changeant d'écran, en passant d'une ville à l'autre,
  pendant la course et à l'arrivée, jusqu'à ce que le joueur le quitte (bouton de
  la barre, touche F, Échap ou geste « retour » du navigateur).
- **Deux couches, comme Mirage.** Le plein écran natif (Fullscreen API, préfixe
  WebKit compris ; dans l'APK, la WebView le prend en charge) et la couche fixe,
  la classe `is-immersive`, qui règle la mise en page. Quand l'API manque ou
  refuse (iPhone, `iframe` sans `allowfullscreen`), la couche fixe seule suffit
  pour jouer. Le verrou de défilement est le même que celui de Mirage
  (`game-immersive-lock`).

### Où vit le code

- `src/games/gameFullscreen.js` et `src/games/useGameFullscreen.js` — le moteur
  partagé (voir « Mirage Rush : le plein écran ») ;
- `src/games/ViceCityRushPage.jsx` — le plein écran au montage, la demande au
  premier geste, la touche F, la pause sur une sortie du navigateur
  (`pauseRace` / `resumeRace`, qui rendent le compte à rebours ou la course) et
  le bouton de la barre ;
- `src/games/vice-city-rush.css` — `.city-rush-shell.is-immersive`,
  `body.game-immersive-lock` et le bouton `.city-rush-fullscreen-button`.

### Vérifications

```bash
npm run check:vice-city-fullscreen   # la page dans jsdom (moteur 3D doublé), Fullscreen API simulée
```

La vérification remplace le moteur 3D par une doublure
(`scripts/vice-city-world-stub.jsx`) et la Fullscreen API par une doublure qui
répond comme un navigateur (elle sait aussi refuser, attendre, ou fermer « de
l'extérieur » comme Échap). Elle ne dit rien du rendu réel : pour cela, ouvrir le
jeu dans un vrai navigateur (`npm run dev`) et le passer en plein écran sur un
grand écran.

## Vice City Rush : le garage 3D, façon Need for Speed

L'écran de préparation — **MODE → VILLE → GARAGE** pour une course libre — est
devenu un garage. La voiture du moment est **modélisée en 3D** (`three.js`),
posée sur un plateau tournant au milieu de la salle d'exposition du
concessionnaire, éclairée comme un studio, et **tous les menus restent au-dessus,
sur la même page** : rien ne change de route, rien ne s'ouvre par-dessus, on
prépare sa course en regardant sa voiture.

```
┌──────────────────────────────────────────────────────────┐
│ ✦ HISTOIRE  🏆 TOURNOIS  ⚑ COURSE RAPIDE  ⌂ GARAGE  3/11 │ ← barre des pages
│                        MISTRAL 1.4 · DÉPART                │   + plaque du plateau
├───────────────────────────────────────────────────╥──────┤
│  UNE PISTE,                                       ║ ▓▓▓ │
│  UN MOTEUR.                    [1 MODE][2 VILLE]  ║ ▓▓▓ │ ← la salle, en fond
│  Choisis un mode libre, une   [3 GARAGE]         ║ ▓▓▓ │   (les étapes : parcours seul)
│  ville…  [CIRCUIT] [SPRINT]   [POURSUITE]         ║ ▓▓▓ │
│  + tour guidé · plus de bannière Histoire ici     ║ ▓▓▓ │
└───────────────────────────────────────────────────╨──────┴─┘
```

La barre d'étapes ne se montre que sur un **parcours** (mode → ville → garage) :
les pages de liste — la campagne, les plateaux, le concessionnaire — n'ont rien
à numéroter. La plaque du plateau, elle, est restée dans la barre du haut et
non dans les étapes, pour qu'une page sans étapes sache quand même ce qui tourne
derrière elle.

- **La scène.** `ViceCityGarageStage.jsx` monte sa propre scène three.js : une
  **salle d'exposition de concessionnaire**, pas un atelier. Dalles polies qui
  renvoient le néon (le sol est écrit au canvas, sans une tache d'huile), façade
  vitrée à menuiseries noires sur une ville de 1986 dessinée derrière la vitre,
  mur de marque à lames sombres avec l'enseigne rétroéclairée (« VICE CITY RUSH
  MOTORS · CONCESSION 1986 » + le nom du modèle au plateau), damier de dalles
  lumineuses au plafond, tapis cerise bordé d'un liseré et quatre poteaux à
  cordon autour du plateau, comptoir d'accueil et ses tabourets, présentoir de
  jantes, palmiers en pot, tablette des coupes, caillebotis du service. Au fond,
  **le lot** : les trois modèles les plus chers du catalogue, garés sur leur
  tapis, étiquette de prix au poteau — et sur la voiture du plateau, le nœud de
  livraison posé sur le capot. La voiture, elle, sort du même constructeur que la
  course (`makeRacerCar`, phares allumés) : pas un deuxième modèle à maintenir,
  et le lot non plus. Sur un appareil tactile (`pointer: coarse`), le lot rentre
  au garage — la salle garde son architecture, le titre économise trois voitures
  de matériaux clairs.
- **Le cadre est réglé sur le plateau, et sur l'écran.** La table
  `GARAGE_FRAMINGS` de `ViceCityGarageStage.jsx` connaît deux cadrages de la
  même salle : **`garage`** (l'écran de préparation — le plateau remplit ~92 %
  de la largeur visible) et **`vitrine`** (l'écran-titre — plan large, plateau à
  ~50 % du cadre, objectif ouvert à 50°, brume de studio repoussée pour que la
  salle reste lisible de loin, résolution bornée à 1,5 : un décor ne paie pas le
  même pixel qu'un écran qu'on choisit). À l'intérieur d'un cadrage, la caméra se
  place à la distance qui fait remplir le cadre selon la forme de la fenêtre :
  elle se rapproche sur un écran large (gros plan) et recule jusqu'à 13 m, sur un
  téléphone en tout cas, pour qu'une voiture entière, diagonale comprise puisque
  le plateau tourne, passe dans le champ. La voiture occupe alors ~63 % de la
  largeur au garage, ~93 % sur un téléphone, et ~39 % à l'écran-titre : elle y
  est un sujet dans un décor, plus un nez à nez. Le
  dégradé du voile de contraste dégage justement la bande du milieu, là où la
  voiture se lit.
- **Le plateau tourne.** Un tour en ~37 secondes. Glisser le regard (souris ou
  doigt) décale légèrement la caméra autour de la voiture ; au doigt, seul le
  geste horizontal regarde la voiture (`touch-action: pan-y`), le vertical
  continue de faire défiler la page. `prefers-reduced-motion` arrête la rotation.
- **La plaque du garage**, en bout de la **barre des pages** (et non des étapes,
  pour qu'elle survive aux pages qui n'ont pas de parcours), annonce le modèle
  monté sur le plateau et son état (DÉPART / OFFERTE / ACHETÉE / prix). Survoler une carte
  du garage — ou la prendre au clavier — fait tourner le modèle au plateau et
  passe la plaque en **APERÇU** : on admire, la course ne part qu'au lancer.
- **Un décor, jamais un obstacle.** La scène est posée en couche de fond
  (`position: absolute; inset: 0; pointer-events: none`) : les grilles à zones
  nommées des menus (`stepper / copy / modes / story / actions / foot`) n'ont pas
  bougé d'une ligne, et un clic sur une voiture part en course comme avant.
- **Sans WebGL** (vieux appareil, contexte perdu, bac à sable de test), la scène
  se retire et la photo du modèle prend le relais dans la même baie : l'écran de
  préparation reste complet.
- **Batterie.** La boucle de rendu se met en pause quand l'onglet est caché ou
  que la scène sort de l'écran ; matériaux, géométries et le contexte WebGL sont
  rendus à la fermeture (changement de voiture, départ en course, démontage).

### Où vit le code

- `src/games/ViceCityGarageStage.jsx` — la scène three.js (cabine, plateau,
  lumières, poussières, boucle de rendu, repli sans WebGL) ;
- `src/games/vice-city-rush-garage.css` — la couche de fond, le voile de
  contraste, le cadre de baie, la plaque du garage et la carte en aperçu ;
  importée en dernier par la page, elle surcharge la mise en page de préparation
  sans toucher aux feuilles déjà vérifiées ;
- `src/games/ViceCityRushPage.jsx` — la scène montée dans le hub, la plaque, et
  l'état `previewCarId` (survol / focus clavier) qui choisit le modèle monté ;
- `scripts/vice-city-garage-3d-scene-check.mjs` — la vérification de la scène
  (avec `vice-city-garage-3d-scene-smoke.jsx`, `vice-city-garage-3d-three-stub.mjs`
  et `vice-city-garage-3d-fake-renderer.mjs`).

### Vérifications

```bash
npm run check:city-rush-garage-3d         # la page dans jsdom, scène de garage doublée
npm run check:city-rush-garage-3d-scene   # la scène three.js, renderer factice
```

jsdom n'a pas de WebGL : la vérification monte la vraie page et prouve au passage
que le repli photo fonctionne. Elle lit ensuite les feuilles de style pour tenir
les invariants — la scène reste hors flux (`position: absolute`, `z-index: 0`,
`pointer-events: none`), les menus passent devant (`position: relative`,
`z-index: 1`), les zones nommées des grilles sont intactes — et regarde la page
monter l'étape garage, la plaque annoncer la voiture, le focus clavier la faire
tourner au modèle visé (APERÇU) sans lancer la course, et le tap sur une voiture
offerte partir au compte à rebours.

`check:city-rush-garage-3d-scene` va plus loin : `three` y est remplacé par une
doublure dont le renderer est factice, donc **la scène se construit pour de
vrai** sans GPU. Elle inspecte alors la cabine (88 maillages, six lumières,
poussières), la voiture modélisée, le plateau qui tourne, la caméra qui reste
dans la cabine, et le cadrage : part de la largeur occupée par le plateau,
part occupée par la voiture (elle est le sujet du cadre, pas un détail du décor)
et recul maximal qui fait tenir une voiture entière sur un écran de téléphone.
Le rendu réel, lui, se juge dans un vrai navigateur (`npm run dev`).

## Vice City Rush : les tours, ligne de départ et décor

Le jeu (`/jeu/vice-city-rush`) est une course d'arcade à quatre voies dans cinq
villes (Vice City, New York, Tokyo, Paris, Londres), complétées par **trois
parcours** (Route 66, campagne mexicaine, Nürburgring Nordschleife — voir « Le
Nordschleife » plus bas). Chaque parcours est une boucle
de **1 200 m** qu'on reparcourt — la boucle a été doublée (600 m → 1 200 m)
pour rendre les stages plus longs : deux fois plus de décor avant de repasser
sous le portique. Les courses standard comptent **six tours**, avec un dernier
tour double de **2 400 m** : **8 400 m au total**. Le Sprint s'allonge lui
aussi à seize checkpoints. En Circuit, la police entre au dernier tour du
joueur ; le mode Poursuite la déploie dès le départ.
**Tokyo se joue sur la Shuto Expressway Route 1** —
la C1 首都高速都心環状線, l'anneau intérieur réel de 14,8 km autour du palais
impérial, dans le sens 内回り : chaque boucle de 1 200 m rejoue la boucle
officielle secteur par secteur (voir « Tokyo : la C1 » plus bas).

| Mode | Tours / checkpoints | Distance | À 29 m/s, sans incident |
| --- | --- | --- | --- |
| Circuit, Poursuite | 6 tours | 8 400 m (5 × 1 200 m, puis 2 400 m) | ≈ 4 min 50 |
| Sprint (solo) | 16 checkpoints | 4 800 m (16 portes × 300 m) | ≈ 2 min 46 |
| Histoire, chapitres 1 à 5 | 6 tours | 8 400 m | ≈ 4 min 50 |
| Histoire, chapitre 6 « Le dernier tour » | 7 tours | 9 600 m (6 × 1 200 m, puis 2 400 m) | ≈ 5 min 31 |

Le trafic, les tirs et la police ralentissent les courses réelles (le pilote
d'essai du smoke met 10 à 15 % de plus que ces temps), tandis que le bonus de
« ligne propre » (jusqu'à +12 % en tenant sa voie) et celui de **contresens**
(jusqu'à +35 % en restant dans les voies inverses) les raccourcissent. Changer de
voie ne compte ni dans l'un ni dans l'autre : le malus d'écart a été supprimé
(voir « Changer de voie ne ralentit plus » et « Le contresens paie »). Avant ces réglages, une course ne
comptait que 1 à 3 tours d'une boucle de 600 m (1 min 02 en Circuit)
et le dernier tour durait 21 s.

- **La zone de départ.** Grille peinte au sol avec les quatre emplacements,
  ligne à damier, vibreurs rouge et blanc, tribunes garnies de spectateurs qui
  s'agitent, fanions, mâts d'éclairage, tour de direction de course, et un
  **portique** qui porte le panneau *DÉPART · ARRIVÉE*, le tableau de tour
  (« TOUR 1/6 », puis « TOUR 6/6 · DERNIER TOUR », puis « PLUS QUE 1200 M » au
  passage du milieu du dernier tour) et les **cinq feux**
  du compte à rebours (3 → 2 → 1 → vert). Un commissaire agite le drapeau au
  passage, les flashs des tribunes crépitent, les confettis tombent à l'arrivée.
- **Les tours.** Chaque passage de ligne fait avancer la carte TOUR du HUD
  (et les rivaux annoncent leur dernier tour) ; le dernier passage termine la
  course. **Rien ne s'affiche à l'écran** : la bannière « LIGNE FRANCHIE ·
  TOUR 2/6 » et le « PLUS QUE 1200 M » du milieu du dernier tour ont disparu
  avec le reste des messages de course (voir « Le mode au doigt et la course
  muette »).
- **Le grand dernier tour.** Il fait `CITY_RUSH_FINAL_LAP_LOOPS` = **2** boucles
  (2 400 m, `CITY_RUSH_FINAL_LAP_LENGTH`). Le portique est fixe dans le décor,
  donc on le recroise **au milieu du dernier tour** : ce n'est qu'un **point de
  passage** — bannière « PLUS QUE 1200 M · ce n'est pas encore l'arrivée »,
  tableau « PLUS QUE 1200 M », cloche — sans confettis, sans nouveau tour et sans
  arrivée. La jauge du dernier tour court sur ses 2 400 m (elle ne retombe pas à
  zéro au portique), le suivi de tour du HUD donne au dernier segment deux fois
  la largeur des autres, et la liste des positions (`CityRushRaceList`, prop
  `laps`) affiche par exemple « T5/6 » en début de dernier tour.
  `cityRushLineKind(ligne, tours)` dit ce que vaut chaque ligne (`'lap'`,
  `'checkpoint'`, `'finish'`), `cityRushRaceDistance(tours)` donne la distance
  totale et `cityRushLapLength(tour, tours)` la longueur d'un tour. Une ligne
  n'est annoncée qu'une fois : un choc frontal qui recale le joueur derrière le
  portique ne fait pas sonner la cloche une seconde fois quand il le repasse.
  **Pour régler la longueur** : le nombre de tours est `laps` dans
  `RACE_MODES` (Circuit, Sprint, Poursuite), `STORY_LAPS` et `STORY_FINALE_LAPS`
  (Histoire) dans `ViceCityRushPage.jsx` ; la longueur du dernier tour est
  `CITY_RUSH_FINAL_LAP_LOOPS` dans `cityRushRules.js` (`1` redonne un dernier
  tour ordinaire) ; la longueur de la boucle du stage elle-même est
  `CITY_RUSH_LAP_LENGTH` (1 200 m — le décor, le portique et les tests suivent).
  Les chronos sont rangés sous `letsplay_vice_city_rush_bests_v4` : les records
  des anciennes boucles de 600 m, plus courtes, n'auraient jamais pu être battus.
- **Le Sprint, solo contre la montre.** Le mode `SPRINT` de `RACE_MODES`
  (`format: 'sprint'`) ne se court **contre personne** : `raceFormat='sprint'`
  descend jusqu'à `createCityRushWorld`, qui ne crée **aucun rival**
  (`racerSpecs = []`), **aucune police** (escouade jamais déployée, berline
  retirée du trafic — `CITY_RUSH_TRAFFIC_TYPES` filtré sur `id !== 'police'` —,
  hélicoptère d'observation laissé au sol), **aucune arme** (l'AK-47 comme le
  fusil à pompe sont ignorés, la barre de coque ne s'arme pas). Seuls les bonus turbo verts — des
  ronds peints sur le bitume, posés une rangée sur huit
  (`CITY_RUSH_SPRINT_BOOST_ROW_INTERVAL = 8`) — sont
  placés périodiquement ;
  aucun bonus rouge ni pouvoir d'hélicoptère n'apparaît. À la place :
  **16 checkpoints**
  espacés de `CITY_RUSH_SPRINT_CHECKPOINT_SPACING` = **300 m**
  (`CITY_RUSH_SPRINT_DISTANCE` = **4 800 m**), chacun rendant
  `CITY_RUSH_SPRINT_CHECKPOINT_TIME` = **15 s** au chrono — le compteur repart
  de 15 et ne cumule pas l'avance. Seize portes de 300 m font quatre boucles
  exactes : la dernière tombe pile sous le portique. Chrono à zéro : effet
  `sprint-timeout`, course perdue, ni record ni victoire enregistrés.
  **L'interface suit le solo.** Carte HUD « SOLO » et jauge des checkpoints à
  la place de la position et du tour, radar et bouton de tir absents,
  compte à rebours et pied de coque en « 16 CHECKPOINTS » plutôt qu'en
  « 1 TOURS ». La colonne latérale remplace le classement à trois par un
  chrono solo — `buildCityRushMinimapState({ solo: true })` ne garde que le
  pilote —, la carte « OBJETS · 1 ARME + TURBO » par « SOLO · CHRONO », et la
  carte rouge « 🚨 ESCOUADE DE POLICE » par une carte solo sans sirène. Deux
  vérifications tiennent l'ensemble : `npm run check:city-rush-sprint`
  (une course complète dans les cinq villes, jouée image par image : solo,
  aucune police, aucun bonus d'arme, 16 checkpoints) et
  `npm run check:city-rush-sprint-ui` (la vraie page dans jsdom : rien n'y
  évoque la poursuite ou les rivaux en Sprint, et les modes Circuit et
  Poursuite gardent les leurs).
- **L'escouade de police.** En Circuit, trois voitures d'interception entrent
  au début du **sixième et dernier tour du joueur** — le dernier tour de
  2 400 m. En Poursuite, les trois le ciblent dès le départ, même si un rival
  mène. Une unité détruite par le joueur est remplacée par un renfort différé
  pendant le dernier tour. Les voitures restent **hors classement** :
  `rankCityRushRacers` ne les voit jamais, la grille garde trois pilotes, et le
  HUD les affiche à part (`hud.police`, marqueurs rouge et bleu de la mini-carte).
  Elles convoitent les bonus rouges d'AK-47 ; un bonus rouge ne représente que
  **8 % des objets tirés** sur la route, contre 6 % de trousses de soin et
  83 % de bonus turbo (`CITY_RUSH_TRACK_BOOST_PICKUP_CHANCE`) — mais un turbo
  tiré sur quatre n'est jamais posé (`CITY_RUSH_BOOST_SPAWN_CHANCE = 0.75`).
  Les 3 % restants (`CITY_RUSH_BLUE_PICKUP_CHANCE`) laissent un emplacement
  vide : le fusil à pompe bleu ne se pose plus sur la route, il vit sur les
  tremplins (voir « Les bonus »). Près de trois fois plus rare que l'AK-47, il
  **n'appartient qu'au pilote** : ni les rivaux ni la police ne peuvent le
  ramasser, il leur est invisible dans leur choix de voie
  (`canCollectCityRushPickup(..., { player: false })`).
  Un bonus de tir vaut cinq bonus
  ordinaires dans leur choix de voie (`CITY_RUSH_POLICE_HUNT_TYPES`,
  `chooseCityRushPoliceLane`). Elles arrivent sans charge d'arme et rechargent
  sept balles avec chaque bonus rouge.

  **Un seul mini-garage, à mi-course.** Sur chaque carte, un unique portique
  traversable apparaît sur la voie la plus à droite du sens de course, jamais en
  Sprint. Il se dresse **à la moitié de la distance totale** — 4 200 m sur les
  8 400 m d'un Circuit, pendant le quatrième tour — dès que la course bat son
  plein, même en Poursuite : aucune porte n'attend plus le dernier tour.
  Quelques mètres avant l'entrée, la voie est peinte au sol (flèche et
  « GARAGE ») et bordée de chevrons lumineux, avec un panneau de bord de voie
  qui rappelle la distance (`CITY_RUSH_MINI_GARAGE_SIGN_LEAD`) : l'indication
  naît et disparaît avec sa porte, pour qu'on ne la manque pas. Sortir du
  portique dans sa voie **fait baisser la recherche d'un cran** au-dessus de
  trois étoiles — de cinq à quatre, de quatre à trois — et la **ramène à zéro**
  à trois étoiles ou moins (`cityRushMiniGarageWantedLevel`) ; il rend aussi
  **jusqu'à deux cellules de vie**, sans dépasser la résistance maximale de la
  voiture choisie (`CITY_RUSH_MINI_GARAGE_REPAIR_AMOUNT`,
  `cityRushMiniGarageRepair`). La réparation fonctionne aussi sans étoiles, mais
  ne ressuscite pas une épave. **Quand la recherche retombe à zéro, la poursuite
  est abandonnée** : les berlines qui chassaient le joueur reprennent une
  conduite normale, à l'allure du trafic, dans leur voie — plus de tir, plus de
  barrage, plus de mire —, puis quittent la scène une fois distancées ; il faut
  une nouvelle provocation pour qu'une escouade reparte. Au-dessus de trois
  étoiles, elle continue au niveau réduit, et les dispositifs suivent le
  niveau : la herse reste montée à quatre étoiles, les SUV d'interception
  rentrent au loin dès qu'on redescend sous cinq.
  Le garage ne sert **qu'une fois par course** ; la porte ratée revient au
  même repère dans la boucle suivante. Le compteur ne s'allume qu'à l'approche
  de la porte (`CITY_RUSH_MINI_GARAGE_HUD_RANGE`) ; les points rendus se lisent
  sur la coque et dans la carte de vie du HUD. Un nouveau départ réarme la porte et la masque à
  nouveau. **La traversée s'entend** : l'atelier prend la voiture en charge —
  pont hydraulique qui monte, clé à chocs, capot qui claque — et ne joue
  l'accord de « réparée » que si la coque a repris des points (`garageRepair`,
  bande-son).

  **Le bazooka se ramasse deux fois par course, sur toutes les cartes.** Deux
  **conteneurs maritimes de 40 pieds** jalonnent la piste, posés à **30 % puis à
  65 % de la distance totale** (`CITY_RUSH_BAZOOKA_PICKUP_SHARES`,
  `cityRushBazookaTrackDistances`) : le premier se dresse **avant** la porte de
  mi-course (50 %), le second **après**, quel que soit le nombre de tours et
  quelle que soit la carte — les repères portent sur le parcours entier, pas sur
  une boucle. Chaque caisse prend **deux voies** du sens de course : la **voie
  extérieure** de ramassage (la plus à droite en conduite à droite, la plus à
  gauche à Londres et sur la Shutō C1) et celle qui la borde vers l'axe jaune,
  soit 4,60 m de large (deux voies urbaines de 2,30 m ; sur le Ring, la caisse
  garde ses 4,20 m d'origine — `cityRushLaneConfig(...).laneWidth` suit le
  parcours). Elle est **ouverte aux deux bouts** — la voiture entre
  par la travée avant, ramasse la roquette sous le toit et ressort par la porte
  arrière — et ses quatre vantaux, rabattus à plat contre les parois, gardent
  toute la largeur libre. Le conteneur est **reflété** selon le côté de conduite
  (`bazookaOutwardSide`, `makeBazookaContainer(…, side)`) : sa paroi intérieure
  tombe au bord du contresens, sur l'axe jaune à Londres et sur la Shutō C1, au
  lieu de s'étaler sur les voies d'en face. Une
  traversée rend `CITY_RUSH_BAZOOKA_AMMO_PER_PICKUP` = **une seule roquette**
  (`CITY_RUSH_BAZOOKA_AMMO_PER_RACE` = **2 tirs par course**) ; le second
  conteneur réapprovisionne, chacun ne servant **qu'une fois par course** et un
  nouveau départ réarmant les deux. Le HUD porte le compte
  (`bazookaPickupsTaken`, `bazookaPickupsTotal`) et la distance du prochain
  repère (`bazookaNextDistance`, `bazookaWarehouseGap` pour les appelants
  historiques) ; `X` ou le bouton jaune tire droit devant — la roquette
  verrouille la première patrouille de la voie et son souffle balaie **deux
  cases** (`CITY_RUSH_BAZOOKA_BLAST_CELLS`). Le mode Histoire garde la main : le
  **Sprint** (solo sans arme) et les chapitres qui coupent les armes
  (`weaponsEnabled: false`), la police (`policeEnabled: false`) ou le bazooka
  (`bazookaEnabled: false`) n'ont aucun entrepôt.

  **Les rivaux aussi se font pourchasser par la police.** Une voiture
  supplémentaire par rival est gardée en réserve — deux en course libre — et
  **aucune** quand la police est coupée (Sprint, tutoriel, tournoi, chapitre
  « course pure ») ; **trois motifs**
  ouvrent son dossier : un tir réussi sur une voiture de police — escouade ou
  police du trafic —, un **carambolage** avec elle — la berline de ronde
  percutée sort de sa patrouille (`rallyTrafficPolice`), la patrouille du
  contresens heurtée de face se retourne pour lui (`applyOncomingImpact`), et la
  berline de poursuite emboutie encaisse le choc (`checkRivalPoliceCollisions`,
  `cityRushPoliceCollisionHit`) —, et la **tête de course à l'ouverture du
  dernier tour** (`chaseLastLapLeader`, `cityRushRivalLeaderWanted`). Chaque
  motif vaut **trois étoiles**, le barème du contact du joueur
  (`cityRushRivalWantedLevelAfterContact`), et sort l'unité réservée du rival,
  qui le chasse exclusivement — jamais le joueur, jamais un autre rival — sans
  détourner les trois voitures du joueur. Une unité dédiée détruite est relevée
  après le même délai que l'escouade, tant que le dossier reste ouvert
  (`reason: 'pursuer-renewal'`) ; l'épave d'un rival, elle, referme son dossier
  et lâche ses poursuivants. Le classement l'annonce : la ligne du rival
  recherché allume la pastille rouge de poursuite (`wanted`, `pursued`), jamais
  celle du joueur. Les voitures de police du trafic sont également vulnérables
  aux tirs rouges. **L'attaque d'hélicoptère a été retirée** : aucun missile ni
  frappe aérienne ne peut toucher qui que ce soit.

  L'escouade opère dans les cinq villes et sur les routes de carrière — jamais
  en Sprint. Elle choisit les voies dégagées et évite le trafic lent
  (`isCityRushPoliceLaneJammed`) ; si elle est malgré tout bloquée, elle heurte
  le véhicule lent comme un rival : **0,6 s de ralentissement et un dérapage**,
  puis le trafic se rabat (`blockedBy`, `resolveCityRushPoliceMovement`,
  `applyTrafficImpact`). Le changement de voie est calculé à la position de la
  berline, pas à celle du joueur.

  **Elle suit l'écart de voie avec une seconde de retard.** Quand sa cible
  change de voie, la berline garde **une seconde**
  (`CITY_RUSH_POLICE_LANE_REACTION_DELAY`, `cityRushPoliceLaneReaction`) la
  voie qu'elle surveillait : son choix de trajectoire continue de viser cette
  voie-là (`targetLane`, `interceptLane`, `fireLane`), elle roule droit et ne se
  décale pas. C'est la fenêtre du pilote — le coup de volant qui surprend la
  poursuite, casse une mire déjà fermée et laisse passer devant une berline qui
  barrait la route. Le minuteur n'est **pas** relancé par un nouvel écart : le
  retard est borné à une seconde, pour qu'un balayage continu des voies ne gèle
  pas la chasse (à l'échéance, la berline voit la vraie voie). Le réflexe de
  poursuite (`CITY_RUSH_POLICE_PURSUIT_REFLEX`), lui, ne joue qu'**après** ce
  délai : il raccourcit le minuteur de décision, il ne supprime pas le temps de
  réaction. Deux motifs gardent leur verrouillage immédiat, parce qu'ils ne
  relèvent pas du choix de voie : la charge de face des SUV à cinq étoiles
  (`cityRushSuvChargeLocked`) et le demi-tour d'une patrouille du contresens
  après un choc frontal. `npm run check:city-rush-police-reaction` mesure le
  délai sur de vraies courses : le pilote change de voie, et aucune berline qui
  tenait sa voie ne se rabat avant la fin de la seconde (médiane relevée sur les
  cinq villes : ~1,1 s, délai + minuteur de décision), tandis que la poursuite
  reprend bien sa voie ensuite.

  **Ce sont les rafales qui vident la coque du joueur.** La mitrailleuse d'une
  berline part **tout droit dans sa voie** : la berline doit donc se placer
  derrière le pilote, dans sa voie, pour ouvrir le feu. Une seule unité prend
  cette « ligne de tir » par client — la plus proche **derrière** lui
  (`fireLiners`, `CITY_RUSH_POLICE_FIRE_LINE_RANGE`) — ; les autres gardent
  leur voie, leurs vols de bonus et leurs rafales opportunistes, et une berline
  du trafic rappelée par un contact n'y a jamais droit. **La rafale n'est tirée
  qu'après un temps d'alignement** (`CITY_RUSH_POLICE_AIM_TIME` = 1,05 s) :
  tant que la cible reste sur l'axe de la voie, le viseur se ferme
  (`cityRushPoliceAimHold`), et le moindre écart latéral
  (`CITY_RUSH_POLICE_AIM_TOLERANCE` = 1,15 m) ou changement de voie le remet à
  zéro — c'est la contre-mesure du joueur, et le HUD l'annonce (`aim`,
  `aimTargetId`, halo `is-aimed` du cadre). **La
  police ne tire jamais sur ses collègues** : la liste des cibles d'un tireur
  policier exclut la police (`laneShotCandidates`), sinon l'escouade — qui
  roule en file devant le leader — vidait ses chargeurs dans le pare-chocs de
  la berline qui la précédait, et le joueur ne perdait jamais un carré. Chaque
  rafale qui touche le joueur lui retire **une cellule** ; la barre à zéro le
  met en épave.
  **Percuter la police en accélérant abîme les deux coques.** Le contact
  ne compte que si la berline est devant et que le joueur arrive dessus plus
  vite (`cityRushPoliceCollisionHit`). Il retire **un point de vie** à la
  police **et un carré de vie** à la voiture du joueur, comme n'importe quel
  carambolage (`CITY_RUSH_PLAYER_DAMAGE.collision`), le tout espacé par le
  répit de choc. Une berline a six carrés de vie : **un tir rouge d'AK-47 lui
  retire un seul carré** — le même prix qu'contre un pilote — ; trois tirs
  bleus (2 points chacun), six carambolages (1 point chacun), six balles
  rouges, **une seule cartouche de fusil à pompe** (`CITY_RUSH_SHOTGUN_DAMAGE`,
  six carrés d'un coup), ou une combinaison équivalente la détruisent
  (`CITY_RUSH_POLICE_HEALTH`, `CITY_RUSH_POLICE_DAMAGE`, `cityRushPoliceDamage`) ; sa
  barre au-dessus du toit dessine ces six carrés (`attachPoliceHealthBar`).
  **Un saut de tremplin ne la détruit plus à la retombée.** Chaque
  atterrissage lui coûte **deux carrés** — le prix d'un tir bleu
  (`CITY_RUSH_POLICE_RAMP_LANDING_DAMAGE`, source `'ramp-landing'` de
  `CITY_RUSH_POLICE_RAMP_LANDING_SOURCE` dans `CITY_RUSH_POLICE_DAMAGE`) — avec
  le boum d'atterrissage, la gomme, le flash de la barre et les flammes de
  dégâts : une berline neuve retombe **trois fois** avant la casse, un SUV
  blindé **cinq fois**. Tant qu'il lui reste un carré elle poursuit ; à zéro,
  `damagePolice` passe la main à `destroyPolice` avec la même source, et
  l'agonie décrite ci-dessous suit son cours. Le monde publie chaque saut
  encaissé (effet `police-ramp-landing` : `damage`, `health`, `maxHealth`,
  `landingsToDestroy`) et `npm run check:city-rush-police-wreck` vérifie qu'une
  berline encore en vie n'est jamais détruite par son atterrissage, et qu'une
  destruction d'atterrissage tombe bien sur une barre vidée.
  À la destruction, la berline ne disparaît pas d'un coup : elle **part en
  tête-à-queue** — **deux tours sur elle-même** (`cityRushStunSpin`,
  `CITY_RUSH_POLICE_WRECK_SPIN_TURNS`) pendant que sa vitesse fond jusqu'à
  l'arrêt (`cityRushPoliceWreckSpeed`, 1,7 s,
  `CITY_RUSH_POLICE_WRECK_SPIN_SECONDS`), gomme, fumée et gyrophare allumé —
  puis elle **explose à l'arrêt** et laisse une **carcasse en feu** immobile
  sur la piste : coque noircie, vitres soufflées, quatre flammes qui faiblissent
  vers les braises et colonne de fumée noire
  (`CITY_RUSH_POLICE_WRECK_*`, nœuds `police-wreck` et `police-wreck-fire`).
  La carcasse reste **visible et en feu** tout l'incendie
  (`CITY_RUSH_POLICE_WRECK_BURN_SECONDS`), tant qu'elle est dans le cadre, puis
  quitte la scène une fois consumée ; au-delà de
  `CITY_RUSH_POLICE_WRECK_MAX` épaves suivies, la plus ancienne — la plus loin
  derrière — cède son modèle. Le maillage de la berline appartient à son agonie
  jusqu'au bout : sa relève, retenue pendant le tête-à-queue
  (`wreckPending`), ne reprend la piste qu'à l'explosion — sans quoi la berline
  s'évanouirait en pleine toupie, le renfort réutilisant le même objet.
  Le retrait de la course et de la mini-carte, lui,
  reste immédiat, avec **+200 pts** pour le pilote qui l'abat
  (`CITY_RUSH_POLICE_DESTROY_SCORE`) ; la vérif
  `npm run check:city-rush-police-wreck` compte les tours, la décélération, le
  moment de l'explosion et la durée du feu ; une agonie que le pilote **dépasse
  pendant le tête-à-queue** (la carcasse naît alors derrière lui, hors de la
  fenêtre de dessin de 22 m, et le monde a raison de ne pas la dessiner) est
  écartée, la vérif attendant la destruction suivante. Elle écarte de même une
  agonie qui **commence trop loin** — au-delà de `TARGET_GAP_MAX` (110 m), alors
  que l'épave n'est dessinée que jusqu'à 150 m et roule encore pendant sa
  glissade : une berline abattue par un rival loin devant le pilote n'offre
  rien à mesurer, et la vérif échouait sur ce seul hasard de la simulation. La berline du trafic
  rappelée par un contact est destructible comme l'escouade ; à la course
  suivante, le trafic repart au complet.
- **Quatre étoiles : la herse.** À partir de la quatrième étoile, deux voitures
  de police — une berline et un SUV (`CITY_RUSH_SPIKE_BLOCK_VEHICLE_TYPES`) —
  apparaissent **devant** le pilote et se rangent **en travers des trois voies
  du sens de course** (`CITY_RUSH_SPIKE_BLOCK_STARS` = 4,
  `CITY_RUSH_SPIKE_LANES` = 3), 340 m devant lui
  (`CITY_RUSH_SPIKE_BLOCK_LEAD`). Le dispositif se lit en trois temps : les
  voitures **se rangent** (0,9 s, `CITY_RUSH_SPIKE_BLOCK_DEPLOY_DURATION`),
  puis la herse **se déroule voie par voie** (1,4 s,
  `CITY_RUSH_SPIKE_LAY_DURATION`, `cityRushSpikeLaidLanes`) — un pilote qui
  arrive pendant la pose passe encore par les voies non couvertes —, puis elle
  est **posée**. Franchir la ligne sur une voie couverte **crève les pneus** :
  **un carré de coque** (`CITY_RUSH_SPIKE_DAMAGE`, source `spike` dans
  `CITY_RUSH_PLAYER_DAMAGE`) et une longue remise en vitesse à **0,42 ×** de la
  vitesse visée pendant **2,6 s** (`CITY_RUSH_SPIKE_SLOW_FACTOR`,
  `CITY_RUSH_SPIKE_SLOW_DURATION`, `cityRushSpikePace`), avec une secousse de
  caisse à l'impact (`CITY_RUSH_SPIKE_IMPACT_DURATION`). La détection est
  **balayée** (`cityRushSpikeHit` : `previous < ligne <= next`) et bornée à la
  voie du pilote, si bien qu'**un saut** au-dessus du tapis et **les voies du
  contresens** restent des échappatoires — la herse ne couvre que le sens de la
  course. Une fois le pilote passé, les voitures rangent le dispositif et
  repartent ; un barrage jamais franchi est démonté au bout de 22 s
  (`CITY_RUSH_SPIKE_BLOCK_LIFETIME`), et le suivant ne revient qu'après 26 s de
  délai (`CITY_RUSH_SPIKE_BLOCK_COOLDOWN`). Le HUD expose `spikeBlock`
  (`state` : `deploying`, `laying`, `set`, `packing`, plus `gap`, `lanes`,
  `covered`, `slowLeft`, `cooldown`) et la page raconte chaque étape (« HERSE ·
  LES BLEUS SE RANGENT EN TRAVERS… », « HERSE EN COURS DE POSE… », « HERSE
  POSÉE · TA VOIE EST COUVERTE · DÉCALE-TOI, SAUTE OU PASSE EN CONTRESENS. »,
  « HERSE RANGÉE · LA ROUTE SE LIBÈRE. ») jusqu'au constat du passage (« HERSE ·
  PNEUS CREVÉS · … · VITESSE EN BERNE … S. »). La herse est rangée par
  `reset()` et à l'arrivée, et elle n'existe **jamais en Sprint**
  (`cityRushSpikeBlockCount` rend 0).
- **Cinq étoiles : les SUV d'interception.** En plus des demi-tours à vue des
  patrouilles du contresens — qui restent en place —, la cinquième étoile fait
  entrer **deux SUV de police** par les voies en sens inverse
  (`CITY_RUSH_SUV_CHARGE_COUNT` = 2, `CITY_RUSH_SUV_CHARGE_TYPE` =
  `police-suv`). Ils naissent 420 m devant le pilote
  (`CITY_RUSH_SUV_CHARGE_SPAWN_LEAD`), espacés de 60 m pour que la première
  charge se lise avant la seconde, et **foncent sur lui** : leur vitesse suit la
  pointe du pilote × **1,22** (`CITY_RUSH_SUV_CHARGE_SPEED_FACTOR`) avec un
  plancher de **24 m/s** (`CITY_RUSH_SUV_CHARGE_MIN_SPEED`,
  `cityRushSuvChargeSpeed`). La charge est annoncée à 300 m
  (`CITY_RUSH_SUV_CHARGE_ALERT_RANGE`, effet `police-suv-charge` — l'effet est
  bien émis, mais **plus rien ne s'écrit à l'écran** : le SUV qui arrive face à
  soi se lit dans la scène) ; à moins de 150 m
  (`CITY_RUSH_SUV_CHARGE_LOCK_RANGE`), le SUV **verrouille la voie du pilote**
  (`cityRushSuvChargeLocked`) et se rabat dessus à **3,4 m/s**
  (`CITY_RUSH_SUV_CHARGE_LATERAL_RATE`, `cityRushSuvChargeStep`) — doubler ne
  suffit plus, il faut sortir de sa trajectoire. Le choc est le plus cher du
  jeu : **deux carrés de coque** (`suv-collision` dans
  `CITY_RUSH_PLAYER_DAMAGE`). Après nous avoir touchés, les SUV
  **font demi-tour et nous pourchassent** : ils rejoignent la chasse par
  `rallyPoliceVehicle` (nom « POLICE SUV », même coque que la police,
  `cityRushPoliceMaxHealth`). Un SUV qui passe 45 m derrière le pilote sans le
  toucher a manqué sa charge : il recharge 2,4 s et revient
  (`CITY_RUSH_SUV_CHARGE_RECYCLE_BEHIND`, `CITY_RUSH_SUV_CHARGE_RELOAD`). Le
  HUD les suit un par un (`suvCharges` : `state` — `dormant`, `charging`,
  `reloading` —, `gap`, `lane`, `locked`, `turnedAround`, `destroyed`) ; ils
  rentrent au loin si la poursuite retombe sous cinq étoiles, et ni eux ni la
  herse n'existent en Sprint (`cityRushSuvChargeCount` rend 0 sans contresens,
  ou en Sprint).
- **Le dernier tour sous surveillance.** Deux choses accompagnent l'escouade.
  D'abord un **hélicoptère d'observation** se poste dans le ciel pendant le
  dernier tour : 18 m devant la voiture du pilote, 8 m au-dessus de la
  chaussée, décalé vers la droite, il suit la course **jusqu'à l'arrivée sans
  jamais ouvrir le feu** — pas de missile à bord, seulement le rotor qui tourne
  et le pod caméra qui balaie (`cityRushWatchHelicopterPose`,
  `CITY_RUSH_WATCH_HELI_*`, nœud `watch-helicopter` dans
  `ViceCityWorld.jsx`) — puis s'éloigne en montant une fois la ligne franchie.
  Sa hauteur et son avance sont réglées sur le cadre réel de la caméra de
  poursuite (6,6 m, visée vers le bas) : plus haut, il passait au bord de
  l'écran sous les cartes du HUD ; le smoke projette sa position avec la vraie
  caméra et refuse qu'il quitte la bande de ciel visible. Sous une **voûte**
  (les tunnels de la Shuto de Tokyo), il n'y a plus de ciel : l'appareil
  s'efface (`WATCH_HELI_TUNNEL_HIDE`) plutôt que de voler dans les panneaux
  suspendus, et il reparaît à la sortie — le smoke compte ces rentrées.
  La **barre de vie du joueur et des rivaux** est active dès le départ :
  **quinze cellules de base** en trois groupes de cinq — bleu, vert, jaune —
  dont les trois dernières virent au rouge à l'état critique
  (`CITY_RUSH_PLAYER_HEALTH`, `cityRushHealthSegments`,
  `CITY_RUSH_PLAYER_BAR_COLORS`). **Chaque voiture a sa propre coque** :
  la citadine offerte MISTRAL 1.4 en compte **vingt-trois**, la PULSE RS
  **sept** — la coque suit la solidité du modèle
  (`cityRushCarMaxHealth` = quinze fois `durabilityMultiplier`, bornée par
  `CITY_RUSH_CAR_HEALTH_MIN`) ; les rivaux gardent la coque de base. Chaque tir rouge reçu retire **une cellule**
  sans dérapage ni ralentissement ; le tir bleu en retire aussi une. Les tirs
  reçus par les voitures de police suivent leur coque distincte : rouge −3,
  bleu −2, collision −1. **Percuter une voiture retire un carré au pilote**,
  quel que soit le véhicule — trafic lent, voiture venant en face ou berline de
  police (`CITY_RUSH_PLAYER_DAMAGE.collision`). Un carambolage de police abîme
  donc **les deux coques** : la berline perd un point
  (`CITY_RUSH_POLICE_DAMAGE.collision`) **et** le pilote un carré. Un même
  carambolage ne coûte jamais plus d'un carré : le choc arme un **répit
  partagé** de 1,5 s (`CITY_RUSH_PLAYER_COLLISION_COOLDOWN`), le temps de
  reprendre, pour qu'un embouteillage ou deux carrosseries restées collées ne
  vident pas la barre d'un coup. Le seuil de choc contre le **trafic lent**
  n'est plus la distance de sécurité de 4,8 m mais **l'enveloppe de la
  carrosserie** : 3,6 m pare-chocs contre pare-chocs, 2,9 m une fois l'aile
  dégagée (`cityRushTrafficContactGap`, `CITY_RUSH_TRAFFIC_CAR_GAP`,
  `CITY_RUSH_TRAFFIC_PASS_GAP`) — une esquive entamée à temps raccourcit le
  seuil et passe, une esquive jamais entamée touche. Les voitures **qui
  circulent sur la route** — trafic lent, contresens, berlines lâchées par un
  mini-garage et patrouilles du flot — sont en plus jugées sur une **boîte de
  contact resserrée** : `CITY_RUSH_TRAFFIC_HITBOX_SCALE` = **0,6** de leur
  largeur réelle (`cityRushTrafficHitboxWidth`), soit 1,16 m pour une berline
  de 1,94 m. Sur une chaussée à voies de 2,30 m (voir « Les voies s'élargissent »
  plus bas), la boîte pleine exige 84 % du changement de voie pour être dégagée,
  la boîte resserrée se contente de 67 % : un coup de volant donné **au dernier
  moment** passe là où il se payait un carré. La même boîte sert partout où le véhicule est jugé — détection du
  choc, retenue du suiveur (`resolveCityRushCarMovement`), choc frontal
  (`checkOncomingImpacts`) et contact d'une patrouille (`checkPoliceRally`) —
  pour que le pilote ne soit pas dégagé par l'un et raboté par l'autre. Le
  verrou de rabattement (`canEnterLane`) garde, lui, les carrosseries : c'est
  une distance de sécurité de changement de voie (4,8 m), plus stricte que le
  choc qu'elle évite. Les berlines de **police en chasse** gardent leur
  carrosserie pleine : leur contact est jugé à part
  (`cityRushPoliceCollisionHit`). La retenue du suiveur suit
  la même enveloppe, sans quoi le moteur arrêterait la voiture juste au-delà du
  seuil et le choc ne tomberait jamais. Le trafic et les rivaux ne se heurtent entre
  eux qu'en ralentissant, sans toucher la coque du pilote. Le contact policier
  compte seulement quand le pilote **arrive sur** une berline **devant lui**, à
  une vitesse supérieure
  (`cityRushPoliceCollisionHit`) ; la berline repliée derrière lui pour tirer
  ne déclenche pas de choc. À trois cellules ou moins, la barre passe en
  « CRITIQUE » (pulsation rouge), et **à zéro la course est perdue** : le pilote
  part en toupie (`cityRushStunSpin`, deux tours) dans une **fumée noire**,
  pétarade de pneus et explosion, s'immobilise, puis la course se clôt sur une
  **épave** — dernier du classement, `COQUE DÉTRUITE · COURSE PERDUE`
  (`CITY_RUSH_WRECK_SECONDS`, `CITY_RUSH_WRECK_SPIN_TURNS`). Une fois l'épave
  en toupie, la ligne d'arrivée d'un rival ne clôt plus la course : la scène va
  au bout de ses 3,2 s, c'est `updateWreck` qui signe la défaite
  (`CITY_RUSH_PLAYER_DAMAGE`, `CITY_RUSH_PLAYER_HEALTH_CRITICAL`,
  `CITY_RUSH_POLICE_COLLISION_COOLDOWN`).
- **Le choc latéral : on pousse la voiture qui bloque.** Une voiture à côté du
  pilote, dans la voie qu'il veut rejoindre, lui ferme cette voie
  (`canEnterLane`). S'il tourne quand même vers elle, la voiture se pousse sur la
  voie voisine, **du côté opposé au pilote**, avec le petit choc du carambolage
  (flash, étincelles, dérapage) : **le pilote et elle perdent chacun un carré**
  — un PV pour une berline de police qui en a, rien pour le trafic ordinaire.
  « À côté » = même hauteur, pare-chocs contre pare-chocs
  (`CITY_RUSH_SIDE_CONTACT_GAP`, 3,6 m) ; entre 3,6 m et la distance de sécurité
  de 4,8 m, la voie reste fermée sans choc. Pas de voie libre dans son sens de
  circulation (bord de la chaussée, voie d'à côté occupée) : la voiture ne bouge
  pas et il n'y a pas de choc. **Un seul choc par côte-à-côte** : tant que les
  voitures restent à la même hauteur, tourner de nouveau vers elle ne refait pas
  de choc (`cityRushSideBumpKeep`). Une ronde touchée rejoint la poursuite. Les
  **rivaux se traversent comme avant** : ils ne ferment pas la voie et ne sont
  pas poussés. Règles dans `cityRushSideBumpChoice`, le choc dans `trySideBump`.
- **Le taxi remplace la berline banalisée.** La voiture de police **en civil**
  noire a quitté la route : `CITY_RUSH_TRAFFIC_TYPES` aligne désormais le
  **taxi** jaune à bandeau damier (`taxi`, `isTaxi` dans `cityRushCars.js`), au
  même profil de conduite (6,8 m/s) que la banalisée qu'elle remplace. Il roule
  comme le trafic ordinaire et ne déclenche **aucune** poursuite ;
  `CITY_RUSH_POLICE_TRAFFIC_TYPES` ne contient plus que les voitures
  **marquées** (`['police']`), seules à sortir de leur ronde quand on les
  percute, et la raison d'effet `'undercover-contact'` a disparu. Le taxi n'a ni
  gyrophare ni marquage latéral : caisse jaune, toit noir et damier sur les
  flancs.
- **Les voies s'élargissent.** La voie urbaine double à **5,00 m**
  (`CITY_RUSH_LANE_WIDTH`) : la caisse (1,90 m) respire largement dans sa voie,
  les doublages et glissés latéraux ont de la place, et le passage d'une voie à
  l'autre se lit mieux à l'écran. La chaussée suit —
  `CITY_RUSH_ROAD_WIDTH` = **30,80 m**, trottoirs et mobilier urbain reculant
  d'autant — et la grille des six voies avec
  (`CITY_RUSH_LANE_X`, de −12,50 m à +12,50 m ; les séparateurs peints tombent à
  ∓5,00 m et ∓10,00 m). **Les circuits permanents gardent leurs 2,10 m** : le
  Ring et le tōgé roulent sur leur bitume réel (8,40 m utiles pour quatre
  voies), d'où `CITY_RUSH_RACEWAY_LANE_WIDTH` et `cityRushLaneWidth(course)` —
  la largeur d'une voie dépend du parcours, `cityRushLaneConfig(...).laneWidth`
  la porte au monde 3D (conteneur à bazooka de 10,00 m en ville contre 4,20 m
  sur le Ring, mini-garage de 11,20 m en ville contre 5,40 m sur le Ring,
  hystérésis de la conduite libre). Le marquage, les flèches et les textures
  suivent la grille, rien n'est codé en dur.
- **Changer de voie ne ralentit plus.** Doubler, se rabattre ou esquiver le
  trafic est **gratuit en vitesse** : la voiture glisse latéralement vers
  `CITY_RUSH_LANE_X` à pleine allure, sans coup de frein. L'ancien malus —
  `CITY_RUSH_LANE_CHANGE_SLOW_FACTOR` = **0,9 ×** pendant
  `CITY_RUSH_LANE_CHANGE_SLOW_DURATION` = **0,8 s** après chaque écart — n'existe
  plus : les deux constantes ont quitté `cityRushRules.js`, `targetPlayerSpeed`
  dans `ViceCityWorld.jsx` ne multiplie plus aucun facteur d'écart, et rien
  ne l'annonce à l'écran. Seule la
  récompense subsiste : tenir sa voie charge le bonus **« ligne propre »**
  (`cityRushCleanLineFactor`, jusqu'à `CITY_RUSH_CLEAN_LINE_MAX_BONUS` =
  **1,12 ×** au bout de `CITY_RUSH_CLEAN_LINE_RAMP_DURATION` = **3,5 s**), et un
  changement de voie le remet à zéro — zigzaguer reste donc payant à terme,
  jamais punitif sur l'instant. Deux tests tiennent la règle :
  `tests/city-rush-rules.test.js` (le module ne doit plus exposer de facteur de
  ralentissement, et le seul levier « voie » reste ≥ 1) et
  `tests/city-rush-hud.test.js` (le malus ne doit réapparaître ni dans le monde
  ni dans la page).
- **Maintenir la flèche enchaîne les écarts.** Garder `←` / `→` (ou `Q` / `D`)
  enfoncé décale la voiture **voie par voie, tout seul**, jusqu'à la relâche :
  plus besoin de marteler la touche pour traverser la chaussée. Le calendrier
  est celui d'un clavier système, dans `ViceCityWorld.jsx` — l'écart part à
  l'image même de la pression, le **deuxième** attend le délai de répétition
  `STEER_HOLD_FIRST_DELAY` = **0,26 s**, les suivants s'enchaînent à
  `STEER_HOLD_LANE_INTERVAL` = **0,18 s** : un appui simplement un peu long
  reste **un** écart (en avaler deux par accident, c'est un pare-chocs dans le
  trafic), tandis qu'un vrai maintien traverse les six voies en ~0,8 s. La
  cadence est calée sur le glissement latéral (`playerX` rejoint
  `laneX(playerLane)` à raison de `dt * 12`) : chaque écart est presque terminé
  quand le suivant démarre, la dérive reste lisible et continue. C'est le même
  schéma que le maintien de `Z` à l'AK-47 (`PISTOL_HOLD_FIRE_INTERVAL` — le
  fusil à pompe, lui, se réarme en `CITY_RUSH_SHOTGUN_FIRE_COOLDOWN` = 1,5 s
  par cartouche), et la
  **répétition native du clavier est ignorée** (`event.repeat`) : trop lente au
  premier cran puis incontrôlable, elle ne donnait ni fluidité ni précision.
  Une voie fermée (trafic, contresens, berline) ne déclenche rien sur le coup ;
  le cran suivant retente sa chance et la voiture se rabat dès que la voie
  s'ouvre. En l'air, le volant ne répond toujours pas
  (`cityRushLaneAfterAction`). Les touches sont suivies **physiquement**
  (`STEER_KEY_DIRECTIONS`, `steerKeysHeld` en `Map` ordonnée) : les deux
  flèches enfoncées ensemble donnent la main à **la dernière pressée**, et la
  relâcher rend la main à celle qui reste enfoncée ; `Q` et `←` tiennent la même
  direction sans doublonner la cadence ni se couper l'un l'autre. Le maintien
  est lâché à la relâche, en pause, à la perte de la fenêtre (`blur`), au
  `reset()` et au démontage : aucune touche ne reste coincée, et une touche
  tenue pendant le compte à rebours ne décale pas la voiture au feu vert. La
  page l'annonce — `← → / Q D : VOIES (MAINTENIR)` dans le pied de l'écran de
  préparation et le rappel bureau, plus une phrase dans le règlement du mode.
  Deux vérifications le tiennent : « maintenir une flèche enchaîne les
  changements de voie jusqu'à la relâche » (`tests/city-rush-hud.test.js`) et
  `npm run check:city-rush-steer-hold`, qui dispatche de **vrais événements
  clavier** dans le moteur et mesure le calendrier image par image (60 Hz) sur
  les cinq villes, conduite à droite comme à gauche.
- **Le contresens paie — tant qu'on y reste.** Les **trois voies en sens
  inverse** (à gauche de l'axe jaune en conduite à droite, à droite à Londres et
  sur la Shuto) chargent une **jauge de vitesse cumulative** : `playerOncomingTime`
  monte d'une seconde par seconde passée dans ces voies, jusqu'à
  `CITY_RUSH_ONCOMING_BONUS_RAMP_DURATION` = **4 s**, et le facteur de vitesse
  `cityRushOncomingBonusFactor` suit de **1 ×** à `CITY_RUSH_ONCOMING_BONUS_MAX` =
  **1,35 ×**. Il se **multiplie** au bonus de ligne propre dans
  `targetPlayerSpeed` (jusqu'à ~1,51 × combinés) : c'est la récompense des voies
  les plus dangereuses de la chaussée. Revenir dans le sens de la course vide la
  jauge en `CITY_RUSH_ONCOMING_BONUS_DECAY_DURATION` = **0,8 s seulement** —
  elle retombe plus vite qu'elle n'a monté — et un **choc frontal** l'annule
  net (`playerOncomingTime = 0` dans `applyOncomingImpact`, avec l'effet
  `oncoming-bonus` de palier `'lost'`) : le pilote est recalé derrière la voiture
  en face, sans vitesse. Le HUD expose `oncomingBonus` (facteur courant) et la
  page affiche le pourcentage gagné dans la carte **VITESSE** (badge
  `.city-rush-speed-bonus`) **et nulle part ailleurs** : la pastille d'état
  **CONTRESENS · +X %** (`.city-rush-status-pill.is-oncoming`) a été retirée
  avec le reste des messages de course. Un parcours sans trafic en
  face — le Ring — ne charge jamais cette jauge : `oncomingLanes` est vide, donc
  `advanceCityRushOncomingBonus` ne monte pas. Le smoke vérifie que la jauge a
  bougé sur les sept parcours à contresens, qu'elle reste dans
  [1 ; 1,35] et qu'elle n'a **jamais** bougé sur le Nordschleife.
- **En plein saut, la voie est verrouillée.** Un saut de tremplin ne se pilote
  pas : tant que `playerJumpState.active` (ou `racer.jumpState.active` pour un
  rival), `cityRushLaneAfterAction` reçoit `{ airborne: true }` et **rend la voie
  de décollage inchangée** — la voiture retombe dans la voie qu'elle a quittée,
  jamais à côté. Le verrou est dans la règle pure
  (`cityRushLaneAfterAction`, option `airborne`), appliqué au joueur par
  `action()` (`airborne: playerJumpState.active`) et aux rivaux par
  `racerAirborne` dans leur choix de voie ; la visée du joueur, elle, reste
  libre. Le guide des tremplins de `ViceCityRushPage.jsx` l'annonce
  (« en l'air, la voiture garde sa voie ») et
  `tests/city-rush-rules.test.js` le tient pour les six voies.
- **Londres et Tokyo roulent à gauche.** Les deux parcours portent
  `driveSide: 'left'` (`CITY_RUSH_CITIES` dans `cityRushRules.js`, et le même
  champ sur leur thème pour les textures) : `cityRushLaneConfig` échange alors
  les moitiés — la **course** tient les trois voies de **gauche** (abscisses
  négatives), le **contresens** arrive par la **droite**, la police chasse dans
  le sens de la course et la **grille de départ est reflétée**
  (`CITY_RUSH_DEFAULT_LANES_LEFT_HAND` = `[1, 0, 2]` : le joueur au milieu de la
  moitié gauche, ses rivaux de part et d'autre). Les abscisses ne changent pas :
  c'est le **rôle** des moitiés qui s'échange, et donc les flèches peintes au sol
  — `makeRoadTexture` (rues, dont Londres) et `makeExpresswayDeckTexture`
  (tablier de la Shuto) déduisent `leftHand` de `cityRushThemeDriveSide(theme)`
  et peignent une flèche de contresens **vers le bas** sur la moitié droite.
  La déviation après un choc frontal suit le même miroir :
  `cityRushOncomingImpactX(startX, elapsed, width, driveSide)` renvoie la voiture
  vers le **bord extérieur de son sens** — à droite à Londres et sur la C1 — et
  l'effet `traffic-impact` porte `pushDirection: 'right'` — la poussée se lit
  dans la scène, plus aucun bandeau ne l'écrit. Le pilote automatique du smoke et le test des
  règles lisent tous deux `cityRushLaneConfig`, plus aucune voie n'est codée en
  dur. Trois tests tiennent la bascule : « London and the Shutō C1 drive on the
  left… » (`tests/city-rush-rules.test.js`), « the driving side is painted by
  the theme… » (`tests/city-rush-themes.test.js`) et « Londres et Tokyo roulent
  à gauche jusque dans le décor et la page » (`tests/city-rush-hud.test.js`).
- **Les bonus.** En course, trois objets apparaissent sur la route : le **bonus
  turbo vert**, le bonus **rouge d'AK-47** et la **trousse de soin**. Le **bonus
  bleu de fusil à pompe** ne traîne plus sur la chaussée : il se pose **sur un
  tremplin**, au centre de la rampe et dans sa voie. Chaque tremplin posé après
  le départ en porte un avec une chance de 40 %
  (`CITY_RUSH_RAMP_BLUE_PICKUP_CHANCE = 0.4`), tirée à chaque pose, recyclage
  compris (`setupRampPickup`) ; les trois premiers, devant la grille, n'en
  portent jamais. Cela garde environ 1,3 bleu par
  kilomètre, comme avant ; seul leur lieu change. Seul le pilote le ramasse, en
  franchissant la rampe dans sa voie (`updateRampPickups`, avec la même fenêtre
  de passage que les bonus de la route) : il ne réapparaît pas, la rampe le
  reprend à son recyclage. Ni rivaux ni police ne le prennent. Aucun bleu en
  Sprint, dans le tutoriel, ni dans une course sans armes (`storyRules`
  `weaponsEnabled` à faux). Les deux armes partagent un **emplacement unique** :
  `cityRushActiveWeapon` lit l'arme en main, `cityRushEquipWeapon` la remplace —
  ramasser l'une vide l'autre. Le bouton de tir (et la touche Z) reste donc
  **vide** tant qu'aucune arme n'a été ramassée, et tire ensuite avec celle en
  main : sept balles d'un chargeur rouge, trois cartouches d'un pompe bleu. Les pouvoirs et les
  trousses de soin **flottent** au-dessus de la chaussée
  (`PICKUP_FLOAT_HEIGHT` = 1,3 m dans `ViceCityWorld.jsx`) ; le turbo, lui, est
  un **cercle peint au sol** (`PICKUP_GROUND_TYPES`, `PICKUP_GROUND_HEIGHT` =
  0,05 m) : aucune icône ne vole au-dessus du bitume, on lit le rond et on le
  traverse. Le disque est un plan de 2 m posé à plat dans le repère déjà incliné
  de la rangée — il suit donc les côtes et les descentes —, texturé par
  `makeBoostPadMaterial()` (`cityRushTextures.js`) : halo diffus, anneau vert,
  cercle pointillé et deux chevrons vers l'avant. Son anneau `userData.pulse`
  respire (échelle et opacité, matière privée par slot car chaque cercle garde
  son rythme) et c'est la seule animation du bonus ; l'anneau incliné
  `userData.orbit` de l'ancienne icône flottante a disparu. L'éclair blanc de
  `makePickupMaterial('boost', …)` ne sert plus qu'aux légendes du guide et du
  HUD. La couleur vient de `pickupColor()`
  — vert `CITY_RUSH_TRACK_BOOST_COLOR`, rouge des soins, ou la teinte du
  pouvoir. Le rouge reste **très
  rare** : **8 % des emplacements** tirés sont des chargeurs, contre 6 % de
  soins et 83 % de ronds turbo (`CITY_RUSH_RED_PICKUP_CHANCE = 0.08`,
  `CITY_RUSH_TRACK_BOOST_PICKUP_CHANCE = 0.83`). Chaque bonus rouge rare recharge les
  **sept balles** du chargeur ; chaque pression en tire une, et maintenir `Z`
  tire à cadence régulière. Le bonus vert s'active automatiquement et accélère
  pendant `CITY_RUSH_TRACK_BOOST_DURATION` = 2 s. Comme il se voit moins qu'une
  icône suspendue, il se fait aussi plus rare : `keepsCityRushBoostPickup()`
  écarte un quart des emplacements tirés « turbo », en course ; le tutoriel
  garde tous les siens, pour que chaque leçon croise son exemple. Un cercle
  ramassé éclate malgré tout à hauteur de capot (`PICKUP_GROUND_BURST_LIFT`),
  sinon la voiture passerait dessus sans rien voir. Les anciens pouvoirs bleu et jaune
  restent dans les règles internes mais ne sont ni générés ni proposés au
  joueur : **aucune attaque d'hélicoptère** n'est disponible. L'appareil visible
  au dernier tour est un hélicoptère d'observation sans armement.

  Les rangées — une ou deux pastilles chacune — tournent sur la piste et se
  recyclent **derrière le pilote** (`rowRecycleAnchor`) : le nombre de rangées
  semées suit la vitesse de la voiture, pour qu'il reste toujours des objets
  visibles devant elle, même en fin de course. La police et les rivaux
  convoitent eux aussi les bonus rouges, mais n'en trouvent que rarement.
  Un bonus ramassé **éclate** : flash, anneau qui s'ouvre et éclats de sa
  couleur repris par la gravité (`cityRushPickupBurstShards` /
  `cityRushPickupShardState` / `cityRushPickupFlashState`, pool de six objets
  dans `ViceCityWorld.jsx`, sans éclats si `prefers-reduced-motion`), puis
  **réapparaît 0,1 s** plus tard sur sa voie (`CITY_RUSH_PICKUP_RESPAWN_DELAY`,
  `markCityRushPickupTaken` / `isCityRushPickupHidden` /
  `cityRushPickupPopScale`).
- **Le décor.** Chaque ville a sa boucle : façades texturées (fenêtres allumées,
  enseignes verticales, boutiques), porte monumentale à mi-tour (arche Art déco,
  **portique d'échangeur de la Shuto**, torii, arc de triomphe, Tower Bridge),
  monument, lampadaires, guirlandes, feux tricolores, panneaux qui clignotent,
  ciel dégradé avec étoiles, skyline au loin, pluie à Londres et bruine à New
  York. Tokyo fait exception : **ni rue ni trottoir**, mais un tablier de viaduc
  treize mètres au-dessus de la ville (`theme.expressway` → `shutoC1Stage.js`).
- **Vice City en plein jour.** Le stage de Vice City se joue **de jour, ambiance
  plage** : ciel bleu de Floride, soleil haut (ni étoiles ni lune), brume marine
  claire, sable au sol, trottoirs crème, façades Art déco pastel et vitres qui
  renvoient le ciel, palmiers, parasols, planches de surf, poste de
  maître-nageur et douche de plage. Tout passe par `theme.daylight` +
  `theme.beach` (`cityRushThemes.js`) : les enseignes deviennent presque mates
  (`glow`), les halos de lampadaires et les faisceaux du portique s'éteignent,
  les phares volumétriques des voitures sont coupés (`makeRacerCar({ daylight })`)
  et l'éclairage est résolu par `cityRushLightRig` (soleil 3,2, hémisphère
  ciel/sable, exposition 1,02, phares 0). **Les quatre autres villes gardent
  leur ambiance nocturne inchangée** : sans bloc `light`/`materials`, les valeurs
  d'origine s'appliquent. L'accroche de l'écran d'accueil suit l'ambiance du
  circuit choisi (« LE SOLEIL PREND LA ROUTE. » à Vice City, « LA NUIT… »
  ailleurs), et la vignette `public/vice-city-rush-thumb.svg` comme la carte de
  la page Jeux montrent désormais la plage en plein jour.
- **Tokyo : la C1, anneau intérieur de la Shuto.** Le circuit de Tokyo suit la
  **Route 1 都心環状線** telle qu'elle existe : 14,8 km, trois voies par sens,
  **conduite à gauche** (comme au Japon : le contresens arrive par la droite,
  voir « Londres et Tokyo roulent à gauche »), limité à **50 km/h**, kilomètre
  zéro au **pont de 日本橋**, sens de la course
  **内回り** (anti-horaire). `CITY_RUSH_SHUTO_C1` (`cityRushRules.js`) découpe
  l'anneau en **quinze secteurs** portant chacun son point kilométrique officiel,
  sa nature et son côté réel : 江戸橋JCT → 神田橋 → **竹橋JCT** (le grand
  balayage) → **北の丸トンネル** (700 m) → **千代田トンネル** (1 900 m, le plus
  long, 危険物通行禁止) → la **tranchée de 霞が関** avec le **谷町JCT** (km 8,0,
  la porte de mi-tour du jeu) → 飯倉 → **芝公園** (la Tokyo Tower à gauche,
  km 5,4) → **浜崎橋JCT** (le Rainbow Bridge et la baie à droite) → 汐留JCT →
  **汐留トンネル** (700 m, LED) → **銀座** (panneaux à gauche) → **新富町** (les
  piles de l'ancienne 築地川 montent entre les files, d'où les lignes jaunes et
  l'interdiction de changer de voie) → 京橋JCT → **宝町** et son péage ETC. Le
  décor (`shutoC1Stage.js`) construit le tablier et ses murets New Jersey, les
  glissières galvanisées, les murs antibruit translucides, la **forêt de piles**
  treize mètres plus bas, les **tours de Shiodome et de Ginza**, le **palais
  impérial à gauche** (douves, murs de pierre, pins, toitures de Kitanomaru),
  les rivières franchies (日本橋川, 神田川, 築地川), les **bretelles d'échangeur
  qui enjambent l'anneau** avec leurs balises aviation, les **trois tunnels**
  (parois carrelées, bandeaux sodium ou LED, niches de secours, portails avec
  plaque de longueur), la **tranchée ouverte** avec ses ponts de surface, un
  **portique vert par secteur** (sorties numérotées, badge C1, romaji), la
  plaque du **道路元標** au kilomètre zéro, les postes kilométriques (qui
  décroissent de 14 à 0 en 内回り), les téléphones de secours 非常電話, les
  panneaux à message variable **道路情報板** qui redessinent l'état du trafic
  toutes les trois secondes, et les deux repères de la légende : **Tokyo Tower**
  et **Rainbow Bridge**. Le tablier et la ville d'en dessous sont des rubans
  courbés chaque image sur la ligne centrale du circuit, et le décor fusionné
  est tronçonné puis cintré une fois (`bendAware`, `bendLoopGeometry`) pour
  suivre les mêmes S et le même relief que la chaussée. Sous les voûtes, le
  monde s'adapte (`shutoC1CoverAt` dans `ViceCityWorld.jsx`) : la pluie
  s'arrête, les phares montent, le brouillard se resserre à 96 m et l'exposition
  baisse ; le HUD affiche la **plaque verte** du secteur, du point kilométrique
  et de la prochaine jonction (`shutoC1Readout`, position sur la boucle et non
  progression du grand dernier tour). `cityRushMinimapTrackShape` et les
  `routeTicks` de `buildCityRushMinimapState` exposent en plus le vrai anneau et
  ses échangeurs aux interfaces qui veulent les dessiner.
- **Les voitures.** Cabriolets et rivaux modélisés (phares, feux arrière,
  flammes de turbo, roues qui tournent et se braquent, roulis et tangage selon
  la conduite, fumée au démarrage et dans les dérapages) ; le trafic (police,
  taxi, ambulance, camion-poubelle, Lamborghini blanche) a ses gyrophares et ses
  décalcomanies. Les cabriolets sont **décapotés et leurs pilotes ont le visage
  à l'air** (voir « Les pilotes dans le cockpit » plus bas) : plus un seul
  casque intégral dans la course, chaque tête est celle de l'avatar du pilote
  choisi.
- **La caméra.** Orbite autour de la grille pendant l'intro, travelling qui se
  recule pendant le compte à rebours, poursuite pendant la course (le champ
  s'élargit en turbo, l'image tremble sous un impact), tour d'honneur à
  l'arrivée. La caméra passe à 6,6 m : tout élément qui enjambe la route doit
  rester au-dessus de 7,1 m (voir `cityRushStage.js` et `cityRushStartLine.js`).
- **Le son.** Musique **disco** de synthé (une boucle de huit mesures, un tempo
  par ville) et bruitages écrits en Web Audio, sans aucun fichier : moteur à
  cinq rapports qui suit la vitesse, coup de feu, dérapage des pneus quand une
  voiture encaisse un tir, impacts et explosions de berlines détruites.
  L'hélicoptère d'observation reste silencieux et l'attaque aérienne est retirée. Bouton
  SON (touche M) pour tout couper ; voir « La bande-son » plus bas.
- **Téléphone / APK.** Mode allégé automatique (pointeur grossier ou
  `window.LetsPlayAndroid`) : pas d'ombres, moins de spectateurs et de pluie,
  définition plafonnée. Le décor est fusionné par matériau (quelques dizaines
  d'appels de rendu pour toute une ville).

### Les voitures du mode Histoire

La campagne « MIDNIGHT REVANCHE » (dix chapitres, dans `cityRushStory.js`) ne
change pas le garage du pilote : elle **prête** parfois une voiture, le temps
d'un chapitre. Deux prêts seulement, écrits dans les données du scénario
(`fixedCarId`) : la **MISTRAL 1.4** du prologue de 1983 — lente mais incassable,
c'est celle qui tombe en panne à 500 m de la ligne — et la **TEMPESTA LP-780**
de Mr. Voss sur le Nürburgring, dont le chrono cible (`storyRingTargetTime`) est
calculé sur elle. Les huit autres chapitres se courent avec la voiture choisie
au garage, et le briefing l'annonce (« VOITURE · … (prêtée) » ou le nom de la
voiture du pilote).

Un prêt ne vaut **que pour son chapitre** : il est appliqué à la course engagée
(`activeCarId`, dans `ViceCityRushPage.jsx`) sans jamais écraser la sélection du
garage (`carId`). Autrement la voiture prêtée suivait le pilote — la MISTRAL du
prologue remplaçait la voiture achetée pour les neuf chapitres suivants, la
TEMPESTA du Ring retombait sur la citadine de départ une fois rendue, et le
garage affichait la voiture prêtée comme sélectionnée après la campagne.
Les rivaux sont eux aussi adaptés à la voiture engagée : chaque profil est
choisi dans la même catégorie (`category` dans `cityRushRules.js`), puis départagé
par la proximité de vitesse. Un modèle imposé par un chapitre ou un tournoi est
conservé seulement s'il appartient à cette catégorie ; quand une catégorie n'a
qu'un modèle, les rivaux reprennent ce modèle plutôt que de changer de classe.
Les allures scénarisées restent appliquées (`rules.rivalPace` : Dante roule à
+5 % au duel de Paris, +6 % à la finale).

### Où vit le code

- `src/games/cityRushRules.js` — règles pures : tours, longueur, classement,
  objets, IA (`cityRushLapForDistance`, `cityRushLapCrossings`,
  `cityRushLapProgress`, `cityRushRaceDistance`, `cityRushLineKind` pour le
  grand dernier tour, `cityRushTrackGap` pour replier la boucle devant la
  caméra, `cityRushTrackOffset`/`Elevation`/`Yaw`/`Pitch` pour la ligne centrale
  courbée du rendu), **barème des étoiles** (`cityRushWantedLevelAfterHit`,
  `cityRushWantedLevelAfterPoliceDestroyed`), **herse** (`CITY_RUSH_SPIKE_*`,
  `cityRushSpikeLanes`, `cityRushSpikeLaidLanes`, `cityRushSpikeHit`,
  `cityRushSpikePace`), **SUV d'interception** (`CITY_RUSH_SUV_CHARGE_*`,
  `cityRushSuvChargeCount`, `cityRushSuvChargeSpeed`, `cityRushSuvChargeLocked`,
  `cityRushSuvChargeStep`), **données de la Shuto C1** (`CITY_RUSH_SHUTO_C1`,
  `shutoC1SectorAt`, `shutoC1KmAt`, `shutoC1CoverAt`, `shutoC1NextJunction`,
  `shutoC1Readout`) et **silhouette officielle de l'anneau**
  (`cityRushMinimapTrackShape`, `routeTicks`) ;
- `src/games/cityRushThemes.js` — palette, ciel, météo, enseignes de chaque
  ville, plus l'éclairage (`theme.light` résolu par `cityRushLightRig`, repli
  nocturne `CITY_RUSH_NIGHT_LIGHT`) et les matières en plein jour
  (`theme.materials`, `theme.glow`, `theme.ground`, `theme.skyline`) ;
- `src/games/cityRushBuilder.js` — fusion des géométries par matériau, textures
  canvas, atlas d'enseignes (dont `drawShutoSignCell`, la cellule verte des
  panneaux Shuto) ; `src/games/cityRushTextures.js` — façades, route,
  trottoirs, panneaux, tableau de tour, plaques, et les matières de la voie
  rapide (tablier, ville en dessous, paroi de tunnel, mur antibruit, béton de
  viaduc, skyline de la baie de Tokyo) ;
- `src/games/cityRushStage.js` — la boucle d'une ville (façades, portes,
  monuments, accessoires animés, rubans de chaussée courbés, ciel, skyline,
  pluie) et le cintrage du décor fusionné (`bendLoopGeometry`) ;
- `src/games/shutoC1Stage.js` — la boucle **voie rapide** de Tokyo : tablier de
  viaduc, tunnels, tranchée, échangeurs, portiques verts, mobilier de la Shuto,
  Tokyo Tower et Rainbow Bridge (`buildShutoExpressway`, `makeExpresswayRoad`,
  `buildShutoSignAtlas`, `createExpresswayMaterials`), activée par
  `theme.expressway` ;
- `src/games/cityRushStartLine.js` — la zone de départ (statique) et ses parties
  animées (feux, tableau, drapeaux, foule, flashs, confettis, commissaire) ;
- `src/games/cityRushCars.js` — voitures des pilotes (et leurs **pilotes à
  visage découvert**, voir « Les pilotes dans le cockpit »), trafic, fumée ;
- `src/games/cityRushRacerModels.js` — les douze carrosseries de course, et
  `scripts/city-rush-car-preview.mjs` (ou `npm run preview:city-rush-cars`) —
  rendu **logiciel** des douze voitures (trois angles + planche de contact) pour
  contrôler les formes sans lancer le jeu ; les images vont dans `.cache/`,
  ignoré par git ;
- `src/games/cityRushAudio.js` — la bande-son (musique disco, moteurs, tirs,
  dérapages, hélicoptère, explosions) ;
- `src/games/ViceCityWorld.jsx` — le monde three.js (phases, caméra, course,
  passages de ligne, environnement de tunnel de la C1, **hélicoptère
  d'observation**, **barre de vie du pilote** — `activatePlayerHealth`,
  `damagePlayer`, `checkPoliceCollisions` —, **herse** — `beginSpikeBlock`,
  `updateSpikeBlock`, `dismissSpikeBlock`, `applySpikeHit` — et **SUV
  d'interception** — `armSuvCharge`, `updateSuvCharges`, la boucle du contresens
  qui les fait demi-tour puis `rallyPoliceVehicle`) ;
  `src/games/ViceCityRushPage.jsx` et `src/games/vice-city-rush.css` — la page,
  le HUD (carte TOUR, bannière de tour, plaque de signalisation de la route,
  liste des pilotes) ;

### Progression de compte et grants administratifs

La progression de Vice City Rush — **portefeuille** (billets verts), **garage**,
**parcours validés** et **campagne Histoire** — reste disponible hors connexion
dans un cache local distinct par appareil et par compte
(`letsplay_vice_city_rush_progress_v1`, suffixé par l'identifiant du compte
connecté). Quand un joueur est connecté, son instantané est aussi chargé et
sauvegardé dans la table privée `vice_city_rush_progress` : la progression suit
le joueur d'un appareil à l'autre, et l'instantané du compte fait référence au
chargement (une course ne part pas tant qu'il n'est pas arrivé). La première
connexion sur un appareil reprend une seule fois la sauvegarde de l'appareil —
et l'ancienne campagne Histoire, dont les clés
`letsplay_vice_city_rush_story_v1` / `letsplay_vice_city_rush_ending_v1` sont
migrées puis retirées — avant de l'isoler sous la clé du compte. Les meilleurs
temps et la préférence de son restent, eux, propres à l'appareil. Les
déploiements existants reçoivent la table en relançant `supabase/schema.sql`.

**Le garage de départ est offert à tout le monde.** Les trois voitures les
moins puissantes du catalogue — **MISTRAL 1.4** (0,66), **NOVA 1.8 GT** (0,76)
et **WOLFSBURG GT-R** (0,92) — appartiennent à chaque joueur, sans billet vert
à dépenser. `cityRushFreeCarIds` (`cityRushRules.js`) les désigne par
`powerMultiplier`, la vitesse de pointe réelle — pas la barre « PUISSANCE » du
garage — et `normalizeCityRushProgress` les ajoute au garage de **toute**
sauvegarde : visiteur, compte connecté, instantané serveur, sauvegarde écrite
avant l'offre ou ligne accordée par l'administration. Aucune migration n'est
donc nécessaire, et `purchaseCityRushCar` ne débite jamais leur prix catalogue
(motif `'free-car'`). Les prix restent dans la fiche de chaque voiture — c'est
le garage qui affiche la pastille **« OFFERTE »** (cyan) à la place du cadenas,
et l'en-tête annonce « 3 VOITURES OFFERTES ». La progression du garage commence
donc à la quatrième voiture, l'**AE-86 PANDA GT** (350 billets), le petit coupé
panda à phares escamotables de la carrosserie `ae86` ; la CAVALLO F8 GTB (400)
et les suivantes gardent leur prix. Un joueur qui avait déjà acheté la Nova ou la
Wolfsburg garde sa sauvegarde telle quelle : les billets dépensés ne sont pas
rendus.

Pour un déblocage administrateur ponctuel, appliquez ensuite
`supabase/vice-city-account-grants.sql` dans l’éditeur SQL Supabase, puis
appelez :

```sql
select public.admin_grant_vice_city_rush_access('adresse-du-compte', 'Salim');
```

Le grant ouvre le garage complet (les huit voitures), valide les sept parcours,
termine les six chapitres de l’Histoire et ajoute **5 000 billets verts** au
solde existant. La fonction est réservée à l’administration, protège le badge
de profil contre l’auto-attribution et ne verse la prime qu’une seule fois par
compte (reçu `vice-city-rush-full-unlock-v1`), même si la requête est rejouée ;
les déblocages, eux, sont réappliqués à chaque appel, pour qu’une progression
repartie de zéro puisse être regrantée. La fin de l’histoire, elle, reste le
choix du joueur. L’e-mail doit correspondre à un compte déjà présent dans
`auth.users`.

### Les pilotes dans le cockpit

Les cabriolets sont **décapotés** : le pilote s'y voit de la caméra de poursuite,
et son visage y est plus intéressant qu'un casque. **Le casque intégral a donc
disparu** — plus un seul `helmet` n'est construit par `makeRacerCar` (le smoke
échoue même s'il en trouve un). À la place, chaque cabriolet reçoit **le pilote
de sa fiche** : `makeRacerCar(profile, { driver })`, où `driver` est l'entrée du
catalogue (`CITY_RUSH_DRIVERS`) déjà choisie pour la course (le joueur peut
changer de pilote au garage ; les deux rivaux ont le leur). Le pilote de la
piste est donc **exactement l'avatar de la fiche** : peau (`avatar.skin`),
cheveux (`avatar.hair`), **la coiffure parmi les douze du catalogue** (`spiky`,
`curly`, `bob`, `locs`, `braids`, `afro-curls`, `neon-bangs`, `swept`,
`headband`, `cap-back`, `short-fade`, `wavy-long`) et **l'accessoire** (`cyber-visor`,
`aviator-gold`, `retro-amber`, `cat-eye`, `mirror-shades`, `french-beret`,
`gold-shield`, `neon-headset`, `glacier-glass`, `octagon-gold`, `sport-visor`,
`palm-shades`), rendu en volume : visière d'un seul tenant teintée de la couleur
du pilote, lunettes rondes ou dorées, pointe de chat, béret posé de travers,
casque audio avec son micro. La **combinaison** reprend la tenue de l'avatar,
assagie vers le bleu de course, avec harnais, ceinture, gants, et un **col
sombre** qui sépare la tête du buste.

- **Un vrai visage, pas une boîte.** Crâne, mâchoire, nez, oreilles, yeux
  (blanc + pupille), sourcils et bouche sont sculptés dans le modèle de tête,
  qui est **légèrement agrandi** (1,12) : c'est la taille d'arcade qui rend le
  visage lisible à la distance de la caméra — c'était le rôle du casque, très
  gros, avant.
- **Peint par sommet, pas par matériau.** Les dix couleurs du pilote (peau,
  cheveux, accent, combinaison, gants, visière, verre, blanc et noir des yeux,
  bouche) sont des **couleurs par sommet** (`cityRushBuilder` les accepte comme
  pour les roues) : trois meshes suffisent (buste, tête, chaque bras), et la
  voiture garde **une trentaine de meshes** — moins que du temps du casque et de
  ses matériaux séparés. Le smoke vérifie le budget (600 meshes visibles) sur
  les cinq villes.
- **La tête et les bras vivent.** La tête reste sur son pivot animé (elle
  regarde dans le virage, tremble sous les chocs et les frappes, respire au
  ralenti) et **les deux bras** — épaule, manche, gant — sont des pivots qui
  vont chercher le volant : le coup de volant fait avancer une épaule et
  reculer l'autre, un choc fait encaisser les deux. Le **volant** gagne un
  **repère de sommet** aux couleurs de la voiture, pour que le coup de volant se
  lise.
- **L'habitacle n'est plus vide** : la banquette passager porte un sac de bord.
- **Changer de pilote au garage change la tête dans le cockpit.**
  `setRacerDriver(car, driver)` refait le buste, la tête et les bras aux
  couleurs du nouvel avatar — le matériau peint par sommet est réutilisé et les
  anciennes géométries libérées, donc rien ne s'accumule. `applyRoster` du monde
  l'appelle pour les trois voitures dès que la liste des pilotes change en cours
  de monde (`setRoster`, le bouton « CHANGER PILOTE » du garage), sans quoi la
  voiture du joueur garderait le visage du premier pilote de la partie. Le smoke
  le vérifie : en pleine intro, il change la liste et exige que les trois
  cockpits aient suivi.
- **Les couleurs viennent de la fiche** : `cityRushHexColor` /
  `cityRushDriverColor` (`cityRushRules.js`) convertissent les `#rrggbb` de
  l'avatar en entiers three.js (forme courte `#abc` comprise, repli sûr). Sans
  pilote — un appelant qui n'en passe pas —, le modèle retombe sur
  `profile.driverColor`.

### La bande-son

Tout est **synthétisé en Web Audio** (`src/games/cityRushAudio.js`) : aucun
fichier à charger, donc rien à attendre au premier tour de roue et pas un octet
de plus dans le bundle. Une seule classe, `CityRushAudio`, sur le modèle de
`arcadeAudio.js` (Mirage Rush).

- **La musique.** Un disco de synthé joué par un séquenceur : grosse caisse à
  quatre temps, charleston en croches avec ouverture sur le dernier temps,
  claquement sur les temps 2 et 4, basse qui saute d'octave, stabs de cuivres
  sur les contretemps, nappe de cordes tenue une mesure, et une mélodie qui
  n'entre qu'aux mesures 5 à 8 de la boucle. Progression Dm7 · G7 · Cmaj7 · Am7,
  huit mesures, un tempo par ville (Vice City 122, Paris 118, Tokyo 132).
- **Les moteurs.** Un nœud permanent (trois oscillateurs + bruit de
  roulement + trémolo) dont on ne fait bouger que la fréquence et le volume :
  **cinq rapports**, le régime remonte dans chacun puis retombe au passage de
  vitesse, le turbo le monte de 14 %. Le monde l'appelle à chaque image
  (`speed`, `throttle`, `boost`) — le HUD, émis toutes les 120 ms, serait trop
  saccadé. Les valeurs sont quantifiées (128 crans) pour ne pas empiler
  d'automations à chaque frame.
- **Les bruitages.** Coup de feu (claquement, corps, écho entre les façades),
  **dérapage** quand une voiture encaisse un tir — pneus dans un filtre très
  sélectif et sifflement qui tremble, joué à l'impact —, son plus doux pour les
  zones de ralentissement, **explosion** (descente dans le grave, souffle, débris,
  écho), **sirène de l'escouade de police** (deux tons qui alternent, tenus par
  un LFO carré — l'aller-retour « hi-lo » des berlines américaines — et une
  deuxième voix désaccordée qui fait battre la sirène ; le niveau suit la
  proximité de la berline la plus proche, `policeSiren({ level })`, et
  `policeSirenOff()` éteint les nœuds), **le passage au mini-garage**
  (`garageRepair({ restored })` : souffle du pont hydraulique, cliquetis de la
  clé à chocs, outil reposé, capot rabattu, et trois notes claires seulement si
  la coque a vraiment repris des points — coque intacte, l'atelier se contente
  de vérifier), plus les bips de ramassage, les feux de
  départ, les passages de ligne et la fanfare d'arrivée. Chaque bruitage est **panoramiqué** selon la voie de
  la voiture concernée (`vehiclePan`).
- **Le bouton SON** de la barre du jeu (touche **M**) : un interrupteur
  `aria-pressed`, mémorisé dans `localStorage`
  (`letsplay_vice_city_rush_sound_v1`), comme le bouton de Mirage Rush. Coupé,
  plus aucun nœud n'est programmé. La musique se met aussi en sourdine quand
  l'onglet passe en arrière-plan et s'arrête au retour à l'écran d'accueil.

### Vérifications

```bash
npm run check:city-rush          # règles pures (tours, repli, classement, objets, éclatement des bonus, voies de l'escouade, barre de vie du pilote, herse des quatre étoiles, SUV des cinq étoiles, hélicoptère d'observation) + thèmes (plein jour de Vice City, rigueur lumière des cinq villes)
npm run check:city-rush-webgpu   # le bouton RENDU de la conduite libre : règles du cycle, et la vraie page en jsdom (sans carte, avec carte, repli)
npm run check:city-rush-audio    # bande-son : tempo des villes, partition disco (grosse caisse, refrain en mesure 5), régime moteur, bruitages, pause et coupure
npm run check:city-rush-cars     # les cabriolets et leurs pilotes : plus de casque, têtes des douze avatars, cheveux de l'avatar, animation tête/bras, budget de meshes
npm run check:city-rush-garage   # le garage dans la vraie page (jsdom) : les trois voitures les moins puissantes offertes à tous (pastille « OFFERTE », aucun prix, départ sans billet vert), les cinq autres verrouillées avec leur prix
npm run check:city-rush-story-cars # les voitures du mode Histoire dans la vraie page (jsdom) : les dix chapitres parcourent le monde avec la bonne voiture — MISTRAL 1.4 prêtée au prologue, TEMPESTA LP-780 prêtée sur le Ring, voiture choisie au garage partout ailleurs (y compris juste après un prêt), briefing conforme et sélection du garage conservée après la campagne
npm run check:city-rush-tournament # la Coupe Sunset de bout en bout dans la vraie page (jsdom) : 3 manches sans police ni armes, sacre à 26 pts, prime +100 billets, Coupe d'Europe débloquée, sauvegarde à jour
npm run check:city-rush-smoke    # les huit parcours (cinq villes + Route 66 + campagne mexicaine + Nordschleife) : course complète de 6 tours (8 400 m, dernier tour de 2 400 m), sans exception, éclatements visibles, jauge de contresens chargée (jamais sur le Ring), herse et SUV d'interception vérifiés sans leurs dégâts
npm run check:city-rush-steer-hold # le maintien des flèches : une pression = un écart, le maintien enchaîne (délai 0,26 s puis 0,18 s) jusqu'au bord de la chaussée, la relâche / la pause / la perte de la fenêtre arrêtent tout, Q et D alignés, répétition native ignorée
npm run check:city-rush-quiet    # le choix du mode au doigt (empilé, sans carrousel, avant l'Histoire) et la course muette (la vraie page en jsdom, moteur doublé)
npm run check:city-rush-lanes    # les flèches peintes au sol : une par voie, vers l'avant côté course et vers le joueur côté contresens — Vice City à droite, Londres et la Shuto à gauche
npm run check:city-rush-bazooka  # les deux conteneurs du bazooka sur les huit cartes : repères à 30 % et 65 % encadrant le garage de vie, ramassages et réapprovisionnement, caisse de deux voies reflétée de son côté de l'axe en conduite à gauche, roquette droite, impact police, reset
npm run check:city-rush-mexico  # le parcours mexicain dans la vraie page (jsdom) : carte proposée et débloquée, miniature du fichier livré, garage sur la CARRETERA FEDERAL 45, départ sur le bon parcours
npm run check:city-rush-weapons   # bonus rouges rares, dégâts police, un carré par carambolage, aucune attaque d'hélicoptère (le nom blue-shot reste un alias historique)
npm run check:city-rush-ramp-blue # le fusil à pompe bleu : posé sur les tremplins seulement, ramassé par le pilote en franchissant la rampe, jamais en Sprint, au tutoriel ni sans armes
npm run check:city-rush-wreck   # carambolages : la police perd 1 point et le joueur 1 carré (espacés par le répit), l'épave est vérifiée si la coque se vide
npm run check:city-rush-police-fire # poursuite : les rafales touchent le pilote (une cellule par impact), la mire est annoncée, aucune berline n'est détruite par une autre
npm run check:city-rush-police-wreck # destruction d'une berline : deux tours de tête-à-queue en décélérant, explosion à l'arrêt, carcasse laissée en feu tout l'incendie
npm run check:city-rush-rival-police # les rivaux aussi sont pourchassés : carambolage avec la police et tête de course au dernier tour (deux passes : motifs mêlés, puis motif du premier seul)
npm run check:city-rush-side-bump # choc latéral : la voiture qui bloque se pousse sur la voie d'à côté, un carré pour le pilote, un PV pour un rival ou une berline, aucun PV pour le trafic, un seul choc par côte-à-côte (huit parcours)
npm run check:city-rush-ink  # la langue du hub sur toute la console (jetons, équerres, polices, ordre d'import)
npm run check:vice-city-fullscreen # la page dans jsdom : plein écran de base, natif au premier geste, bouton / F, pause sur sortie du navigateur
npm run check:vice-city-account-grants # progression de compte : cache isolé par compte, reprise de l'ancienne campagne, grant SQL privé, idempotent et complet
```

Le smoke remplace `WebGLRenderer` par une doublure et pompe la boucle d'animation
à 30 Hz avec un pilote naïf (6 tours par défaut, 8 400 m ;
`CITY_RUSH_SMOKE_LAPS=4 npm run check:city-rush-smoke` joue une course de
6 000 m, et `CITY_RUSH_SMOKE_SEED=42 npm run check:city-rush-smoke` fige le
hasard pour rejouer exactement le même scénario — un échec du smoke est
intermittent par nature, la graine le rend reproductible) : il vérifie les passages de ligne (début des tours
2 à 6, puis le point de passage du grand dernier tour, une seule fois), le
compteur du dernier tour (il court sur 2 400 m sans retomber à zéro au
portique), l’arrivée après 8 400 m, le HUD, le nombre de meshes affichés, la
visibilité des éclatements de bonus et le rejeu après `reset()`. Il vérifie
aussi l'**escouade de police** : une seule entrée en piste au dernier tour du
joueur, trois voitures (deux berlines et un SUV) qui apparaissent derrière lui,
le prennent pour cible même s'il n'est pas leader, le rejoignent à moins de 30 m
et restent dans son sillage (au moins 40 % du dernier tour à moins de 80 m,
jamais plus de 200 m de retard). Elles sont absentes du classement, disparaissent
à l'arrivée et font sonner puis éteindre leur sirène. Le smoke valide aussi
chaque événement de représailles émis — tir, carambolage (`police-contact`) ou
tête de course du dernier tour (`last-lap-leader`) — : le rival touchant une
voiture de police reçoit une unité dédiée qui le cible exclusivement. Il suit l'**hélicoptère
d'observation** (nœud `watch-helicopter` : absent hors du dernier tour, rotor et
pod animés pendant le suivi, **cadrage vérifié à l'écran** — projeté par la
vraie caméra, il doit rester dans la bande de ciel entre la route et les cartes
du HUD au moins 85 % du dernier tour —, éloigné à l'arrivée, effacé par
`reset()`) et les **barres de vie des pilotes** (la coque de chaque voiture
pleine dès le départ — vingt-trois cellules pour la MISTRAL, sept pour la
PULSE RS, quinze pour les rivaux —, bornées et jamais croissantes ; chaque tir
encaissé respecte le barème).
Il suit aussi les deux dispositifs du barème des étoiles : la **herse**
(quatre états `deploying` → `laying` → `set` → `packing`, trois voies du sens
de course annoncées, jamais montée avant la quatrième étoile ni en Sprint) et
les **SUV d'interception** (deux au plus, aucun armé sous cinq étoiles, contact
à deux carrés, demi-tour après le choc puis chasse). Comme pour le carambolage,
le harnais **neutralise leurs dégâts** pour ne pas finir en épave avant
l'arrivée : le lanceur patche `spike: 1` et `'suv-collision': 2` en `0` et
ramène `CITY_RUSH_SPIKE_SLOW_FACTOR` à `1`. Le barème réel — un carré sur la
herse, deux sur un SUV, vitesse à 0,42 × pendant 2,6 s — est tenu par les tests
purs (`npm run check:city-rush`) et par le harnais d'armes.
Le **carré du carambolage est neutralisé dans ce harnais** : le lanceur patche
l'ancre `collision: 1` de `cityRushRules.js` en `collision: 0`, sinon le pilote
d'essai — qui ne se dérobe jamais — finirait en épave avant l'arrivée. Le
barème réel (un carré par carambolage, police comprise) est vérifié par les
tests purs, `check:city-rush-weapons` et `check:city-rush-wreck`, qui démarre la
coque à trois carrés et exige un carré par choc, espacé par le répit. Il ne dit
rien du rendu réel : ouvrir le jeu dans un vrai navigateur (`npm run dev`) pour
juger l'image.

Le monde reçoit aussi une **fausse bande-son** qui ne fait que compter les
appels : une course complète doit piloter le moteur à chaque image, sonner les
quatre feux, chaque passage de ligne (point de passage compris) et la fanfare.
Aucun son de missile, de frappe ou de rotor d'attaque ne doit se déclencher ;
l'hélicoptère d'observation reste silencieux. Les compteurs sont imprimés à la
fin de chaque parcours.

## Vice City Rush : toute la console parle la langue du hub

L'écran-titre de Vice City Rush (`ViceCityRushMainMenu`, dessiné dans
`src/games/vice-city-rush-menu.css`) a été repensé le premier : encre
d'imprimerie, angles coupés au cutter, filets d'un cheveu, équerres jaunes de
cerise sur l'entrée choisie, grain de pellicule, « Pirata One » pour les titres
et « Permanent Marker » pour les tags. Le reste du jeu parlait encore la langue
d'avant — néons violets, cartons arrondis, Orbitron.

Deux choses ont suivi ce désaccord :

- **le plein écran revenait « comme avant »** : la cible native était
  `.city-rush-shell` (`#vice-city-rush-console`), promue dans la couche
  supérieure du navigateur, alors que le hub est son **frère** sous
  `.city-rush-page`. L'écran-titre, hors de la cible, restait donc peint par la
  page en dessous — l'ancienne peau gagnait à l'œil. La cible est maintenant
  `.city-rush-page` (`pageRef`), le hub est dans le plein écran, et
  `.city-rush-page.is-immersive` lui rend un cadre entier (100 vh, `padding: 0`,
  `overflow: hidden`, fond d'encre). Le `upgrade` de la permission de premier
  geste n'est plus sauté pendant que le hub est ouvert.
- **le jeu est descendu sous la barre du site** : la navigation flotte en
  `position: fixed` (16 px du bord haut, 64 px de haut, resserrée à 58 px au
  scroll — bord bas à 80 px), alors que la page de jeu ne réservait que 96 px :
  le bandeau supérieur de la console — titre, plein écran, son — frôlait l'île.
  La réserve passe par un jeton, `--cr-nav-clear: 124px`, relu et mesuré par
  `npm run check:vice-city-fullscreen` (96 px sur téléphone, où la barre plaque
  `top: 0` sur 68 px) ; `is-immersive` la remet à zéro, puisqu’en plein écran il
  n’y a plus de barre du tout.
- **l’écran-titre n’a plus de nuage noir** : les deux éclats d’encre grunge —
  celui du carrousel d’icônes, puis celui du logo — avaient été dessinés pour
  une photo figée. Posés sur la vitrine 3D, ils ne protégeaient plus rien et
  mangeaient la salle. `InkSplat` est sorti de `ViceCityRushMainMenu`, et la
  règle vaut pour tout ce qui se poserait sur la scène : pas d’encre par-dessus,
  des ombres portées et un dégradé.
- **la peau du hub a été passée sur les neuf feuilles du jeu** : les jetons
  `--cr-*` de `vice-city-rush.css` portent les encres et les rayons,
  `vice-city-rush-hub-skin.css` retouche surface par surface (filets, équerres,
  grain, puces de raccourcis — jamais la mise en page : `grid-template-areas`, zones
  et points de rupture sont intacts), et le bloc 8 de `src/typography.css` rend
  au hub ses polices, que le `body * !important` du bloc 1 écrasait.

### Retoucher la peau

```bash
npm run theme:city-rush-ink   # codemod : rabat les encres, rayons, polices et penchants du jeu sur ceux du hub
npm run check:city-rush-ink   # le contrat : aucune couleur ni aucun rayon de l'ancienne peau ne revient
```

Le décor de l'écran-titre est la scène de garage elle-même, remontée dans son
cadrage « vitrine » : le plateau tournant, la baie d'atelier, la voiture — mais
`pointer-events: none` de bout en bout (la feuille du garage rend le canvas
réactif au regard ; `vice-city-rush-menu.css` le lui reprend), et la photo du
modèle posée dessous en socle : sans WebGL, comme pendant le premier rendu, c'est
elle qui tient le cadre. La voiture montrée n'est pas celle du joueur :
`cityRushShowcaseCar()` (`src/games/cityRushRules.js`) désigne la pièce la plus
chère du catalogue — aujourd'hui la PULSE RS — parce qu'un écran-titre vend une
campagne, il n'en dresse pas l'inventaire. Derrière elle, au fond de la salle,
les trois modèles les plus chers **qui ne sont pas au plateau** sont garés sur
leur tapis, étiquette de prix au poteau : c'est le lot du vendeur, et il se
renouvelle tout seul quand le catalogue change. Enfin, la page de préparation ne monte
sa propre baie que hub refermé : deux scènes simultanées, ce seraient deux
contextes WebGL et deux boucles de rendu pour un seul écran.

Le codemod (`scripts/vice-city-rush-ink-sweep.mjs`) est un outil d'atelier, pas
un générateur idempotent : il réécrit les feuilles à partir du vocabulaire
d'avant, et se relance donc sur une peau neuve, avant les retouches à la main.
La vérification, elle, est mécanique et rapide : elle lit la feuille de base, la
peau, la typographie du site et l'ordre des `import` de la page.

### Vérifications

```bash
npm run check:city-rush-ink          # la langue du hub : jetons, équerres, thème clair, polices, ordre d'import
npm run check:vice-city-fullscreen   # la page (et donc le hub) en plein écran, hub ouvert qui survit au passage
```

## Vice City Rush : le mode au doigt et la course muette

Deux promesses d'écran que `npm run check:city-rush-quiet` vérifie ensemble,
parce qu'elles font la même chose : laisser la route au pilote.

- **Le choix du mode se touche.** Sur téléphone et sur tablette, les trois
  vignettes (CIRCUIT, SPRINT, POURSUITE) se rangeaient dans une bande
  horizontale à défilement aimanté : au moindre mouvement du doigt le
  glissement l'emportait sur le clic, et le mode restait dur à ouvrir. Elles
  sont maintenant **empilées en rangées pleine largeur** — icône à gauche,
  titre et détails à droite, `touch-action: manipulation` (pas de double tape,
  pas de délai), aucun défilement latéral nulle part —, et **remplissent la
  page COURSE RAPIDE** (la campagne a quitté cet écran pour la sienne) : une
  rangée, un doigt, la course. La grille s'adapte
  d'elle-même : trois rangées sur un téléphone tenu droit, deux ou trois
  vignettes côte à côte dès que l'écran s'élargit (tablette, téléphone couché),
  et sur une fenêtre basse le chapeau d'étape, le libellé « cours libres » et la
  description d'une ligne s'effacent pour que les trois modes tiennent dans
  l'écran. **Le desktop ne change pas** : trois colonnes, survol compris.
- **La course est muette.** Plus de fenêtre de message, plus de bandeau de tour
  (« LIGNE FRANCHIE · TOUR 2/6 », « PLUS QUE 1200 M »), plus de pastille d'état
  (« CONTRESENS · +X % », herse, garage, tunnel, poursuite abandonnée) pendant
  que la voiture roule : les faits de course vivent dans les **cartes du HUD**
  (position, tour, chrono, billets, vitesse, coque) et dans la **scène** — une
  berline qui vise garde son halo, un SUV qui charge arrive en face, un choc
  frontal reste un choc. La page ne demande même plus au moteur de les lui
  annoncer : `onPickup`, `onLap` et la radio de course ne sont plus branchés.
  Hors course, les menus répondent toujours (garage, voiture achetée, fin de
  chapitre) : l'unique fenêtre restante est celle des menus, montée seulement
  hors course, et `startRace()` la referme pour qu'un message de garage ne
  déborde jamais sur la piste (il réapparaissait sinon sur l'écran d'arrivée).

### Où vit le code

- `src/games/ViceCityRushPage.jsx` — `showToast` (sourd pendant la course),
  `startRace` (qui vide la fenêtre des menus), et plus aucun message branché
  sur les effets du moteur ;
- `src/games/vice-city-rush-hub-skin.css` — la section « Choix du mode au doigt »
  (grille empilée, `touch-action`, rappels de gestes au lieu du clavier) et les
  paliers « tablette » et « écrans bas » ;
- `tests/city-rush-hud.test.js` — le contrat muet (aucune surface de message
  dans la course, HUD complet, menus toujours bavards) ;
- `scripts/vice-city-quiet-race-check.mjs` et
  `scripts/vice-city-quiet-race-smoke.jsx` — la vérification : les règles de
  style se lisent dans la feuille, puis la vraie page est montée sous jsdom sur
  la doublure du moteur 3D.

### Vérifications

```bash
npm run check:city-rush-quiet    # les trois modes empilés (et la tablette en grille) + la course sans aucune surface de message
```

Le smoke achète une voiture (la fenêtre « DÉBLOQUÉE » doit répondre, dans la
fenêtre de jeu et non dans le HUD), lance la course avec la voiture offerte,
déverse seize effets de course d'un coup (trafic, tir, herse, SUV, garage,
tunnel, sprint, avertissement d'histoire) et exige **zéro** `.city-rush-toast`,
`.city-rush-lap-banner` et `.city-rush-status-pill`, puis l'arrivée sans
message traînant sur l'écran de résultat.

## Vice City Rush : le Nürburgring Nordschleife

Le huitième parcours jouable est la **Nordschleife du Nürburgring**, la « Grüne
Hölle » de l'Eifel : **20,832 km**, **73 virages** (33 à gauche, 40 à droite),
près de **300 m de dénivelé** entre le point bas de Breidscheid (320 m) et le
sommet de la Hohe Acht (620 m), jusqu'à 18 % de montée après le Karussell et
11 % de descente dans la Fuchsröhre. Le tour se court **dans le sens horaire**,
du pont d'Antoniusbuche (kilomètre zéro) à la ligne d'arrivée de la
Start-Ziel-Anlage — comme le vrai tour des 24 Heures.

### Ce qui est fidèle

- **L'enchaînement des virages.** Les 36 secteurs du jeu portent les noms réels,
  dans l'ordre du tour : Antoniusbuche, Tiergarten, T13, Hohenrain, les trois
  Hatzenbach, Hocheichen, Quiddelbacher Höhe, Flugplatz, Kottenborn,
  Schwedenkreuz, Aremberg, Fuchsröhre, Adenauer Forst, Metzgesfeld, Kallenhard,
  Spiegelkurve, Dreifach-Rechts, Wehrseifen, Breidscheid, Ex-Mühle,
  Lauda-Links, Bergwerk, Kesselchen, Mutkurve, Steilstrecke, **Caracciola-
  Karussell**, Hohe Acht, Hedwigshöhe, Wippermann, Eschbach, Brünnchen,
  Eiskurve, Pflanzgarten, Stefan-Bellof-S, Schwalbenschwanz, Galgenkopf,
  Döttinger Höhe, Start-Ziel.
- **Le relief.** La piste monte et descend pour de vrai : la boucle de 1 200 m
  porte le profil d'altitude réel du circuit (relevé kilomètre par kilomètre),
  remis à l'échelle pour rester lisible — le HUD affiche l'altitude officielle
  du point traversé (320 m à Breidscheid, 620 m à la Hohe Acht).
- **Le tracé.** Le déport latéral de la piste n'est plus la sinusoïde des
  villes : c'est l'intégrale de la courbure réelle du Ring (une cloche par
  virage, angle et point kilométrique réels), refermée pour repasser exactement
  sous le portique à chaque tour. Le Karussell (48°) devient le virage le plus
  serré du jeu.
- **De longs virages qui tournent presque sec.** Chaque virage porte, en plus de
  son angle et de son étendue, la *forme* de son appui : `'sustained'` garde la
  courbure à son maximum sur la moitié centrale du virage (c'est le long appui
  qui ne se relâche pas), `'tightening'` met 45 % de l'angle dans une longue
  entrée douce puis 55 % dans une cassure étroite en sortie (le virage qui se
  resserre quand on croit l'avoir pris), `'snap'` concentre tout l'angle sur
  une cassure (l'épingle d'Adenauer Forst, la virole du Karussell) et `'smooth'`
  reste la cloche rapide. Aire de chaque forme normalisée à 1 : l'angle annoncé
  est exactement l'angle dont le cap tourne. Résultat mesuré sur le profil
  rendu : **le tour tourne sur un tiers de sa longueur** (≥ 10°), **neuf appuis
  dépassent 14°**, le plus long tient **67 m de piste, soit près de deux
  secondes de volant braqué**, et le cap monte à **29°** dans la virole. Le
  profil précédent plafonnait à 14° avec des appuis de 30 m — aucun virage ne
  durait une seconde.
- **La mini-carte** dessine la silhouette du circuit, relevée dans
  OpenStreetMap (© les contributeurs d'OpenStreetMap, ODbL) : descente sud vers
  Breidscheid puis épingle est du Karussell.
- **Le décor** : forêt de l'Eifel, glissières et doubles glissières, vibreurs
  rouge et blanc, trappes à graviers, postes de commissaires, pierres
  kilométriques, panneaux blancs allemands (atlas dédié), pont d'Antoniusbuche,
  pont et village de Breidscheid, croix du Schwedenkreuz (1638), mémorial Niki
  Lauda, virole de béton du Karussell, tour de la Hohe Acht, talus spectateurs
  de Brünnchen et de Pflanzgarten, tribunes de la Start-Ziel-Anlage.

### Ce qui est adapté (et pourquoi)

- **L'échelle.** Comme la C1 (14,8 km) tient dans une boucle de 1 200 m, le
  Ring la rejoue au **1:17** : les repères kilométriques, les noms et l'ordre
  sont réels, la longueur ne l'est pas. Le HUD affiche le kilomètre officiel.
- **Les voies.** La piste fait **9,20 m** (les 8,40 m réels plus la marge
  peinte) au lieu des 14,60 m d'une artère urbaine, et se partage en **quatre
  voies dans le même sens** : un circuit permanent ne croise personne, donc
  **aucun véhicule en face** (les voies de contresens sont vides, la police, les
  bonus et les rivaux ne se placent que sur les voies de course). Le marquage
  est peint sur le bitume comme sur les routes des villes : deux **lignes de
  rive continues** ferment les 8,40 m utiles, et une **ligne blanche
  discontinue** sépare chaque paire de voies — à −2,10 m, 0 et +2,10 m, la
  largeur peinte d'une vraie ligne (16 cm). Les quatre voies se lisent ainsi à
  l'écran, sans ligne jaune d'axe : ici, personne ne vient en face.
- **Le trafic** est celui d'une journée de tourisme : une voiture médicale, une
  berline de police (les Touristenfahrten en voient) et une GT de passage —
  jamais de camion-poubelle. Deux véhicules seulement, un par voie : sur une
  piste étroite, un troisième condamne une voie et l'escouade du dernier tour
  ne peut plus revenir sur le leader.
- **Les petits zigzags sont retirés.** Le relevé réel compte 73 virages, dont
  beaucoup d'oscillations qui ne font plus, une fois ramenées au 1:17, que 9 à
  35 m de piste : les trois respirations de la ligne de départ (Antoniusbuche,
  Tiergarten, Sabine-Schmitz), la T13 et la chicane de Hohenrain, la bosse de
  Quiddelbacher Höhe, le gauche de Kottenborn, le gauche du « Miss-Hit-Miss » à
  la Spiegelkurve, la cuvette de Breidscheid et l'ouverture de la Döttinger
  Höhe. Elles ne faisaient qu'un zébru de volant entre deux grands virages :
  elles ont été **retirées du tracé, pas adoucies**. Il ne reste que les **31
  virages nommés**, tous d'au moins **16°**, et la ligne de départ comme la
  Döttinger Höhe se prennent désormais parfaitement droites — le test
  `check:city-rush` vérifie qu'aucun balancement de cap de 1 à 8° ne subsiste
  sur le profil rendu.
- **Les virages serrés** sont élargis par rapport au réel (200 m au Karussell
  deviennent 450 m de relevé) pour que leur rayon reste jouable au 1:17, et une
  cassure ne peut pas tourner plus vite que le ruban ne sait se plier : sa
  courbure s'arrête à un rayon minimal d'environ 5 unités monde (7 m), au-delà
  duquel la piste se replierait sur elle-même. La virole reste donc la cassure
  la plus dure du jeu, sans pli visible à l'image.
- **Le ruban de piste** a été affiné (176 rangées sur 462 m au lieu de 112, une
  rangée tous les 2,63 m) : les longs appuis du Ring sont découpés assez fin
  pour rester des courbes, là où 4,1 m par rangée tournaient de 31° d'un coup
  dans la cassure du Karussell.
- **Le tempo** est posé (116 BPM), plus proche du rythme d'un tour de huit
  minutes que d'une course de rue.
- **La vitesse de course** est plus posée elle aussi : le parcours porte
  `pace: CITY_RUSH_RACEWAY_PACE` (**0,85**), et **tout ce qui roule** passe par
  ce facteur — pilote, rivaux, trafic, contresens, police, projectiles, et
  jusqu'aux accélérations et aux freinages (plancher de freinage compris).
  73 virages sur 9,20 m de bitume ne se lisent pas au rythme d'une artère
  urbaine : à puissance égale, le Ring se joue à **~171 km/h au lieu de 202**.
  Le smoke le montre directement — `rythme 0.85 · pointe 81 km/h` sur le Ring
  contre `rythme 1 · pointe 96 km/h` à Vice City pour la même voiture. Rien ne
  devient plus facile pour autant : les écarts entre voitures, les distances de
  streaming (déjà exprimées en secondes de trajet à la vitesse de pointe
  réelle) et la difficulté relative sont inchangés, seul le défilement
  ralentit. La contrepartie est mécanique : à distance égale, la course dure
  `1 / 0,85`, soit ~18 % de plus. Le chrono du Sprint suit la même règle (la
  marge entre deux portes s'élargit, et le garage annonce la marge réellement
  accordée sur ce parcours), et le compteur du HUD affiche la vitesse vraie du
  parcours. Aucun autre parcours ne porte `pace` : les cinq villes, la Route 66
  et la campagne mexicaine gardent le rythme historique — vérifié image par
  image, un smoke de Tokyo joué à graine fixée étant strictement identique
  avant et après.

Le parcours se débloque **après la campagne mexicaine**, comme les autres : il
s'ajoute à la fin de `CITY_RUSH_COURSES`, donc sans toucher aux sauvegardes
existantes. Il porte les deux succès de collection (`vice-city-tour`,
`vice-grand-slam`), dont les seuils passent de 7 à 8 parcours.

### Où vit le code

- `src/games/cityRushRules.js` — données du circuit (`CITY_RUSH_NORDSCHLEIFE`,
  ses 36 `ringSector`, `NORDSCHLEIFE_ALTITUDE_KM`, `nordschleifeReadout`),
  profil de piste (`CITY_RUSH_NORDSCHLEIFE_TURNS`,
  `nordschleifeCornerCurve`, `nordschleifeTrackOffset/Tangent/Yaw/Elevation/
  Grade/Pitch`, `cityRushTrackProfile`), configuration des voies
  (`cityRushLaneConfig`) et marquage de leurs séparateurs
  (`CITY_RUSH_LANE_PAINT_WIDTH`, `cityRushLaneSeparators`), silhouette de
  mini-carte (`cityRushMinimapTrackShape`) et rythme du parcours
  (`CITY_RUSH_RACEWAY_PACE`, `CITY_RUSH_COURSE_PACE_MIN`, `cityRushCoursePace`,
  `cityRushPacedSpeed`, facteur `pace` de `approachCityRushSpeed`) ;
- `src/games/nordschleifeStage.js` — le décor du Ring (piste et son marquage de
  voies, herbe, glissières, vibreurs, graviers, panneaux allemands, ponts,
  village, karussell, tour, tribunes) ;
- `src/games/cityRushStage.js` — ruban de piste et décor fusionné pilotés par le
  profil du parcours (`updateCurvedStrip`, `makeRoad`, `finishLoopGeometry`) ;
- `src/games/cityRushStartLine.js` — gabarit de la zone de départ (portique,
  tribunes, dalles) à l'échelle de la piste, texte au sol `START` ;
- `src/games/ViceCityWorld.jsx` — aiguillage décor/route, voies du parcours,
  trafic propre au parcours, HUD de route (`nordschleifeRouteHud`) et le
  facteur `paced()`, qui applique `cityRushCoursePace(city)` à chaque vitesse
  du monde (pilote, rivaux, trafic, contresens, police, projectiles,
  accélérations, roue libre du tour d'honneur) ;
- `src/games/ViceCityRushPage.jsx` + `src/games/cityRushTextures.js` — vignette,
  plaque de route `NS · 20 832 km · SENS HORAIRE · V-MAX 300 km/h`, panneau du
  portique `START · ZIEL` ;
- `public/nordschleife-thumb.jpg` — vignette du circuit.

### Vérifications

```bash
npm run check:city-rush-smoke -- --city=nordschleife        # course complète sur le Ring
npm run check:city-rush                                     # règles et thèmes, Ring compris
npm run check:city-rush-nordschleife                        # l'interface de la carte au départ
npm run check:city-rush-nordschleife-lanes                  # le marquage des quatre voies
```

`check:city-rush-nordschleife-lanes` dessine la vraie texture de piste dans un
canevas qui enregistre chaque trait, puis relit le dessin en mètres : les trois
lignes discontinues tombent au milieu des paires de voies (−2,10 m, 0 et
+2,10 m), à 16 cm de large, quatre traits par carreau pour ne pas laisser de
couture au raccord, les deux rives continues tiennent dans les 9,20 m de bitume,
et rien de ce qui est peint ensuite ne recouvre une ligne. Une piste nue échoue
— c'est ce qui garantit que les quatre voies restent lisibles à l'écran.

`check:city-rush` porte aussi le test du tracé (`le Ring enchaîne de longs
appuis, avec des cassures qui se resserrent`) : il mesure le cap rendu tour par
tour, compte les portions au-dessus de 10° et 14°, vérifie que la cloche lisse
est symétrique alors que le virage qui se resserre appuie une fois et demie plus
fort en sortie, que le profil se referme sans marche sous le portique, qu'aucun
virage de moins de 16° ne subsiste dans la table et qu'aucun balancement de cap
de 1 à 8° ne traîne sur le tracé — les petits zigzags sont bel et bien partis,
et les deux longues lignes droites du tour en sont vraiment.

`check:city-rush` porte aussi le test du rythme (`the Nürburgring plays at a
slower pace, every other course keeps the historic speed`) : le Ring est le
seul parcours à porter `pace`, les sept autres gardent `1`, un facteur muet ou
hors bornes est ramené dans [`CITY_RUSH_COURSE_PACE_MIN`, 1], la pointe annoncée
tombe bien sous les 115 km/h, la marge du Sprint s'élargit au lieu de se
resserrer et — surtout — l'accélération comme le freinage suivent le facteur :
la durée pour atteindre la pointe du parcours reste exactement la même,
plancher de freinage compris.

Le smoke relit aussi le rythme dans le monde : `world.topSpeed` doit valoir
`CITY_RUSH_PLAYER_SPEED × powerMultiplier × cityRushCoursePace(course)` (donc
strictement moins que la pointe historique sur un parcours ralenti), et le
compteur du HUD ne doit jamais dépasser cette pointe multipliée par tous les
bonus de vitesse empilables. Un `paced()` oublié dans la boucle de rendu se lit
là, pas à l'œil.

Le smoke vérifie en plus, sur un parcours sans trafic en face, qu'**aucun choc
frontal** ne s'est produit (et qu'un parcours qui a du trafic en face, lui, en
produit bien un) : une voiture à contresens sur un circuit serait un vrai bogue.
Comme le hasard décide du trafic et des bonus,
`CITY_RUSH_SMOKE_SEED=31 npm run check:city-rush-smoke -- --city=nordschleife`
rejoue exactement le même scénario.

## Vice City Rush : une page par famille de courses

L'écran de préparation de Vice City Rush empilait tout sur un seul écran
« modes » : la campagne, les tournois, les trois modes libres et le tour
guidé. Il est découpé en **pages**, et une page ne contient que ce qu'elle
vend. L'entrée choisie dans le hub de lancement (`ViceCityRushMainMenu`) est
la page ouverte ; une barre d'onglets (`.city-rush-hub-bar` >
`.city-rush-pages`, en tête de l'écran de préparation) permet d'en changer sans
repasser par le logo.

| Page | Ce qu'elle tient | Ce qu'elle ne ressert plus |
| --- | --- | --- |
| **HISTOIRE** | la bannière du chapitre en cours, la liste des chapitres atteints, le compteur d'étoiles | les modes libres, les tournois |
| **TOURNOIS** | les quatre plateaux, leur barème, leurs titres gagnés | les modes libres, la campagne |
| **COURSE RAPIDE** | les trois modes libres (`circuit`, `sprint`, `poursuite`) et le tour guidé | **le mode histoire**, les tournois |
| **GARAGE** | le catalogue du concessionnaire, prix et billets verts | un départ de course |

Deux choses suivent ce découpage, et elles tiennent dans l'état de la page :

- `introStep` prend les identifiants des pages (`story`, `tournament`, `mode`,
  `garage`) ; le parcours d'une course reste `mode → city → garage`, et le
  **stepper** ne se montre que là — une page de liste n'a pas d'étapes à
  numéroter, et le garage ouvert en concession n'est pas « l'étape 3 sur 3 » ;
- la surimpression de préparation reprend ce même identifiant en classe
  (`is-step-mode`, `is-step-story`, …), et **c'est elle qui décide de la grille**
  dans `vice-city-rush-hub-skin.css` : une page ne s'y reconnaît plus à la
  présence d'un bloc (`:has(.cr-story-hub)` avait ce défaut : la campagne tenant
  deux pages, la règle aurait habillé la mauvaise) ;
- le garage a **deux vies**, tenues par `garageVisit`. En `'flow'`, il ferme un
  parcours : le tap sur une voiture possédée lance la course (le pilote se
  choisit juste au-dessus, et c'est ce dernier geste qui demande le plein écran
  sur téléphone). En `'shop'` — l'entrée GARAGE du menu, ou l'onglet — il est
  le **concessionnaire** : la carte d'un modèle qui n'est pas à toi
  l'**achète** (`purchaseCityRushCar`, billets débités, sauvegarde écrite,
  pastille qui passe à « ACHETÉE »), la carte d'un modèle possédé le **monte au
  plateau** et le choisit, et **rien ne démarre**. Le pilote n'y a rien à faire
  — ce n'est pas un départ — et un bouton « PRENDRE LA PISTE » ramène à la page
  des courses libres, qui déroulera mode → ville → voiture.

La page HISTOIRE ne plonge plus directement dans le chapitre en cours : elle
l'ouvre en le montrant, parce que reprendre un chapitre déjà atteint est un
choix fréquent et que le menu du jeu ne doit pas décider à la place du joueur.
Un tournoi abandonné ou sacré (« ← » du garage, bouton « AUTRES TOURNOIS » de
l'arrivée) ramène à la page TOURNOIS, pas au sélecteur de modes.

```bash
npm run check:city-rush-menu         # chaque entrée ouvre sa page, aucune ne ressert le contenu d'une autre
npm run check:city-rush-garage       # les voitures offertes, et l'achat au concessionnaire (portefeuille, sauvegarde, aucun départ)
npm run check:city-rush-tournament   # le plateau se choisit page TOURNOIS et s'abandonne en y revenant
npm run check:city-rush-quiet        # chaque page a sa grille, lue dans « is-step-* » — et la course reste muette
```

## Vice City Rush : les tournois

Le jeu (`/jeu/vice-city-rush`) propose quatre **tournois** — la **Coupe Sunset**
(Vice City, Route 66, New York), la **Coupe d'Europe** (Paris, Londres,
Nordschleife), la **Coupe Pacifique** (Tokyo, Route 66, Mexique) et la **Coupe
des Légendes** (New York, Nordschleife, Vice City). Chaque tournoi se joue en
**3 courses de 3 tours**, avec la même voiture et le **même plateau de huit
voitures de course** du début à la fin, **sans police ni armes** : la grille et
les règles sont imposées, seul le pilotage compte.

**La grille** (`CITY_RUSH_TOURNAMENT_RACER_SLOTS` dans `cityRushRules.js`)
aligne le pilote et **sept rivaux** — les places `nova`, `juno`, `lyra`,
`orion`, `altair`, `polaris`, `castor`, chacune tenue par un pilote du
catalogue (`CITY_RUSH_DRIVERS`, voiture et rythme propres au tournoi, qui
montent d'une coupe à l'autre). `cityRushRaceGrid` les répartit sur les voies
du sens de course, une rangée par groupe de voies (`CITY_RUSH_GRID_ROW_GAP` =
**5,4 m**) : **le pilote ferme la marche** et doit remonter le peloton, du
premier au dernier tour. Les mêmes sept visages se retrouvent aux trois
manches — même si le pilote prend l'identité de l'un d'eux, qui est alors
remplacé.

**Le trafic du tournoi** est celui d'une course à huit :
`CITY_RUSH_TOURNAMENT_TRAFFIC_COUNT` = **4 civiles** au lieu de 8 et
`CITY_RUSH_TOURNAMENT_ONCOMING_COUNT` = **1 voiture** en contresens, et
**aucune berline de police** — la course est annoncée « sans police », une
patrouille percutée partirait en chasse même au dernier tour, et
`chaseLastLapLeader` reste donc muet. Les respawns du trafic (et du contresens)
suivent la même règle « route dégagée » que les parcours déserts. Le mode libre
et l'Histoire gardent, eux, leur trafic complet.

La page TOURNOIS — c'est elle qui tient la liste des plateaux, voir la section
« une page par famille de courses » — les affiche en ordre : le
suivant se débloque en terminant le précédent, qu'on soit champion ou non. Une
manche courue **ne se rejoue pas** — le bouton propose la suivante, et la
touche Entrée l'enchaîne aussi. Les points suivent le barème **25 · 18 · 15 ·
12 · 10 · 8 · 6 · 4** (`CITY_RUSH_TOURNAMENT_POINTS`), et les égalités se
départagent aux points, puis aux victoires, puis à la dernière place (l'ordre
de la grille tranche les égalités parfaites). Chaque manche
paie le tarif du circuit (50 / 30 / 10 billets verts), et seul le champion
touche la prime du tournoi (100, 150, 200 puis 300 billets) — les tournois ne
débloquent jamais les parcours du mode libre. Huit lignes de classement
tiennent dans l'écran d'arrivée comme dans le HUD : les deux listes
**défilent** (`.cr-tournament-standings`, `.city-rush-race-list-rows`) au lieu
de pousser le reste de l'écran hors du cadre. Deux succès récompensent les
champions : un premier titre, puis les quatre titres.

### Où vit le code

- `src/games/cityRushTournaments.js` — le catalogue pur : les 4 tournois, le
  déblocage, le barème, les rivaux, les grilles et le classement général ;
- `src/games/ViceCityRushPage.jsx` — le hub, le garage imposé (ville et rivaux
  du tournoi) et les écrans de manche (classement, sacre, prime) ;
- `src/games/cityRushProgress.js` — la sauvegarde : `completedTournamentIds`
  et `tournamentTitles` (JSONB, aucune migration SQL) ;
- `src/games/city-rush-tournament.css` — le hub, les cartes et le classement
  (requêtes téléphone gardées, comme partout) ;
- `src/achievements/catalog.js` et `src/achievements/engine.js` — les succès
  `vice-tournament-title` et `vice-tournament-slam`, nourris par l'action
  `vice_city_tournament_won` (un tournoi n'est pas un « mode de course » : il
  ne valide pas « trois styles »).

### Vérifications

```bash
npm run check:city-rush-tournament
```

La vraie page est montée dans jsdom (moteur 3D doublé, comme le garage) et la
Coupe Sunset est jouée pour de vrai : hub (Sunset ouvert, les trois autres
verrouillés), règles « pures » reçues par le monde (3 tours, ni police ni
armes, rivaux attitrés), victoire puis 2e place puis victoire (sacre à
26 pts), prime +100, déblocage de la Coupe d'Europe, sauvegarde (230 billets)
et abandon propre depuis le garage.

## Vice City Rush : le tōgé freine avant le virage, la poursuite reste derrière

Le **mont Haruna** (neuvième parcours, `touge`) est la seule route de montagne du
jeu : 13,8 km de descente de nuit, chaussée de 8,40 m à quatre voies et désormais
**quatre virages isolés à 45°**, dont deux épingles. Les enfilades d’ouverture,
la chicane de Mizusawa et les épingles successives du ravin sont supprimées.

### Un virage à la fois, les immeubles devant nous

`CITY_RUSH_TOUGE_TURNS` garde un virage aux km 5,15, 6,65, 11,05 et 12,55.
Au moins **104 m de piste jouable** séparent la sortie d’une zone de virage de
l’entrée de la suivante : la voiture sort du drift et retrouve la pleine vitesse
avant le freinage suivant. Chaque secteur signale au plus un virage ; les noms,
panneaux et descriptions ne présentent plus de S ni de groupes d’épingles.
Les lignes droites conservent leur nouveau cap au lieu de masquer une courbe de
raccord. Le profil reste continu au passage du tour, incliné à 20°.

Les tours de la vallée ne sont plus seulement sur les côtés : le panorama
procédural porte deux rangées d’immeubles et des fenêtres éclairées en son centre.
`makeTougeSkyline` suit le **regard réellement lissé de la caméra**, horizontalement
et dans la descente, tout en gardant les tours verticales. Le fond reste devant
le pilote après un virage, en portrait comme en paysage, avec un seul mesh en
mode léger comme en mode complet. Le décor du tour précédent reprend aussi la
bonne altitude : forêt et glissières ne disparaissent plus sous la chaussée.

Les tests de règles vérifient la séparation des virages, le retour à pleine
vitesse et la correspondance des panneaux. Les tests de décor vérifient les
immeubles et leur projection dans le regard sur deux tours, en portrait et
paysage. Le smoke du vrai monde contrôle également ce cadrage et l’altitude du
décor à chaque image.

Les mesures qui suivent décrivent le correctif initial de poursuite et de
freinage, avant cette simplification du tracé.

### La poursuite reste derrière la voiture

La caméra se posait sur le morceau de route *derrière* la caisse et regardait le
morceau *devant*. Or une épingle tourne de 45° en neuf mètres : quinze mètres
plus loin, la route n'est plus devant, elle est à côté. Mesuré sur le profil
rendu, l'ancien cadrage déportait la caméra jusqu'à **18,3 m sur le flanc** de la
voiture, son regard jusqu'à **23,4 m** hors de l'axe, et la caisse sortait de
l'image (**|x| = 1,52** en coordonnée écran).

`cityRushChasePlacement(distance, profile)` calcule désormais les deux cadrages
et les départage : le cadrage historique, et le cadrage **ancré** — la caméra à
`CITY_RUSH_CHASE_BEHIND` (13,2 m) derrière la voiture *dans l'axe de la caisse*,
le regard à `CITY_RUSH_CHASE_ANCHOR_LOOK_AHEAD` (21 m) pour garder la même
plongée. L'écart entre les deux regards, mesuré à recul égal, donne le poids
d'ancrage (`cityRushChaseAnchorWeight`) : nul jusqu'à **7,5 m**
(`CITY_RUSH_CHASE_ANCHOR_DRIFT_START`), plein à **15 m**
(`CITY_RUSH_CHASE_ANCHOR_DRIFT_FULL`), lissé entre les deux. `cityRushChaseFollowRate`
monte le lissage de 4,5 à 7 pendant l'ancrage, et le relief suivi par la caméra
s'efface avec lui.

La règle est **géométrique** : elle ne connaît pas le tōgé, elle répond à « la
route décroche-t-elle de l'axe de la caisse ? ». Écart maximal relevé sur les
quatre profils : 0,04 m par défaut, 7,23 m à Vice City, 7,06 m sur le Ring — tous
sous le seuil, **poids exactement nul**, cadrage inchangé — et 10,51 m au tōgé, où
l'ancrage monte à **0,36** dans les trois enfilades (il atteignait 14,75 m, poids 1,
quand les mêmes virages tournaient à 60° : des virages plus doux décrochent moins
et la poursuite se recolle d'autant). Mesuré dans le monde (caméra réelle du
smoke) : la voiture du pilote tient le tiers bas du cadre, **|x| ≤ 0,58**, y de
−0,59 à −0,30, sur 8 138 images.

### Le freinage commence avant le virage

`cityRushTougeCornerPace(distance)` lit la **table des virages** du tōgé (angle
et étendue réels) au lieu du cap rendu — une cassure de neuf mètres est trop
courte pour que la courbure lissée la voie. `cityRushTougeCornerFactor` tient le
plancher `CITY_RUSH_CORNER_PACE_MIN` (0,58) à 45° — l'angle des douze virages —
0,790 à 37,5°, 1 au-delà de
`CITY_RUSH_TOUGE_CORNER_ANGLE_START` (30°), et `CITY_RUSH_TOUGE_PREBRAKE_METERS`
(**46 m**, contre 40 m à Vice City) fait descendre la cible *avant* l'entrée et
la tient jusqu'à la sortie. Les trois enfilades deviennent trois zones de
freinage de 202 m, 98 m et 150 m — 37 % du tour, rythme moyen 0,866 — et les
longues lignes droites restent à 1,000.

**Toutes les voitures freinent, pilote compris.** Le tōgé était le seul parcours
où le pilote ne ralentissait pas dans les virages : l'exemption `touge ? 1 : …`
est supprimée, et la règle passe par `cityRushCornerPace`, donc par les cinq
points d'appel du monde (patrouille, police, rivaux, trafic, voitures venant en
face). Lancée à la pointe du parcours (107 km/h), la voiture touche les freins
46 m avant l'épingle et arrive à **62 km/h** au moment de tourner. L'IA garde son
relief (`CITY_RUSH_TOUGE_AI_CORNER_RELIEF` = 0,35 : 0,73 là où le pilote est à
0,58), donc elle reste rattrapable ; le drift visuel et le contre-braquage
suivent la vitesse et restent.

### La forêt s'écarte de l'objectif

Une caméra qui quitte la chaussée de dix mètres traverse la forêt noire, plantée
à partir de 8,7 m de l'axe. `buildCameraCorridor` relève donc deux couloirs à
garder libres : la ligne centrale de tout le tour (rayon `ROAD_CORRIDOR_RADIUS`
= 3,8 m, rien sur l'asphalte) et chaque position de caméra ancrée (rayon
`CAMERA_CORRIDOR_RADIUS` = 3,4 m, le cône de feuillage le plus large plus la
marge de lissage). Un arbre qui tombe dedans est **repoussé** de 1,5 m en 1,5 m
vers l'extérieur, jamais supprimé tant qu'un déport libre existe. Sur la forêt
réellement plantée (499 arbres) : 24 repoussés (4,8 %), 1 abandonné, aucun dans
le couloir — et plus aucun cèdre sur l'asphalte d'un virage voisin (ils étaient
trois : les épingles se replient les unes sur les autres, une jambe passe à une
vingtaine de mètres de la précédente). Depuis que les virages sont redescendus de
60° à 45°, la caméra ne quitte plus le bas-côté (0,8 m du ruban au plus, contre
6,7 à 9,7 m) : le couloir n'a plus un seul arbre à repousser et la forêt reste
plantée comme la montagne l'était.

### Fichiers

- `src/games/cityRushRules.js` — le freinage du tōgé (`cityRushTougeCornerPace`,
  `cityRushTougeCornerFactor`, `CITY_RUSH_TOUGE_PREBRAKE_METERS`) et la poursuite
  (`cityRushChasePlacement`, `cityRushChaseAnchorWeight`, `cityRushChaseFollowRate`).
- `src/games/ViceCityWorld.jsx` — `updateCamera` appelle le placement de
  poursuite, `CHASE_POSITION` et `CHASE_LOOK` reprennent ses constantes, et le
  `cornerScale` du pilote suit `cornerPaceAt` sur tous les parcours.
- `src/games/tougeStage.js` — le couloir de la caméra et le déport des arbres.

### Vérifications

```bash
npm run check:city-rush-touge                    # couloir de la caméra + interface de la carte
npm run check:city-rush                          # règles pures : freinage et ancrage
npm run check:city-rush-smoke -- --city=touge    # course complète sur le mont Haruna
npm run check:city-rush-smoke                    # les neuf parcours, cadrage compris
```

`check:city-rush` porte deux tests. Le freinage (`le tōgé freine avant ses
épingles, pas une fois dedans`) : le plancher à 45°, la descente progressive à
37,5°, les trois enfilades retrouvées depuis la table des virages, la cible
à 1 avant la zone de freinage, au plancher de l'entrée à la sortie, à 1 juste
après, identique au tour suivant, les sept lignes droites à 1, le relief de l'IA,
et — en déroulant `approachCityRushSpeed` — les freins touchés plus de 30 m avant
l'entrée et la voiture arrivée sous 62 % de la pointe. L'ancrage (`la poursuite
reste derrière la voiture dans les cassures, sans bouger ailleurs`) : les bornes
du poids, son lissage, les trois autres profils dont la caméra ne bouge pas d'un
centième de son recul, la ligne droite du tōgé qui retombe au millième sur le
cadrage d'origine, et dans les épingles la caméra strictement derrière la caisse
(42 échantillons recollés à 45°, déport latéral sous un vingtième du recul).

`check:city-rush-touge` porte `tests/city-rush-touge-camera.test.js` : le
couloir couvre les 1 200 m de chaussée et une cinquantaine de mètres de caméra
décrochée — à 45°, elle sort du ruban sans jamais le perdre (0,8 m de l'axe au
plus) et n'atteint donc plus la bande plantée ; puis, sur toute la bande de la
forêt (8,7 à 32,7 m, tous les deux mètres), plus aucun arbre n'a besoin d'être
repoussé, aucun n'est abandonné, et la forêt garde la place que la montagne lui
donnait.

Le smoke juge maintenant le **cadrage de la voiture du pilote** sur les neuf
parcours : la caisse ne doit jamais sortir de l'image (|x| ≤ 0,98) et rester dans
sa bande sur 98 % des images. Les images d'arrivée, d'épave et les secondes qui
suivent un tremplin sont écartées. C'est ce contrôle qui attrape le défaut : sur
le tōgé non corrigé, il échoue avec |x| = 1,52.

## Vice City Rush : la vue cockpit

La course se joue aussi **depuis la place du pilote**. La caméra de poursuite
reste la vue par défaut ; la vue cockpit se choisit à tout moment :

- touche **C** (ignorée avec Ctrl, Cmd ou Alt — Ctrl + C copie toujours — et
  pendant une saisie de texte), y compris depuis l'écran-titre ;
- bouton **COCKPIT** de la barre du jeu (icône de volant, `aria-pressed`) ;
- **OPTIONS › CAMÉRA : POURSUITE / COCKPIT** dans l'écran-titre, et la même
  entrée dans l'écran de pause.

Le choix est une préférence de l'appareil (`letsplay_vice_city_rush_camera_v1`,
`'chase'` ou `'cockpit'` ; toute autre valeur retombe sur la poursuite), comme
le son. La vue embarquée ne vit qu'**au volant** — compte à rebours et course :
l'orbite de présentation, le tour d'honneur et l'épave (deux tours de toupie,
illisibles de l'intérieur) gardent leurs caméras extérieures. Chaque bascule est
un **cut net**, sans traverser la carrosserie pendant un lissage.

### Ce qu'on voit

- Le **vrai capot** de la voiture choisie : la coque coupée au pied du
  pare-brise (`makeRacerHoodGeometry`), à la couleur et à la livrée du modèle.
  Les cotes de l'habitacle viennent de chaque carrosserie
  (`cityRushCabinMetrics`) : la planche de bord raccorde exactement avec le capot.
- Planche de bord, combiné à aiguilles (compteur et compte-tours), volant qui
  braque — contre-braquage du drift compris —, montants, pavillon, portières,
  rétroviseurs latéraux et essuie-glaces.
- Un **rétroviseur intérieur** vivant : une cible de rendu 320 × 80, rafraîchie
  une image sur deux, voiture du joueur masquée et ombres figées pendant ce
  passage.
- Le volant est **à droite** là où l'on roule à gauche et au Japon (Londres,
  Shuto de Tokyo, mont Haruna), à gauche ailleurs.
- Les rivaux se traversent : au départ, quand la grille s'élance, un rival qui
  change de voie passe à travers la voiture du pilote. L'œil se retrouvait
  alors **dans** sa carrosserie — un grand pan noir sur le pare-brise pendant
  près d'une seconde. Le temps du rendu principal, une voiture dont la caisse
  englobe l'œil (45 cm de marge pour un rival, 12 cm pour une voiture solide)
  s'efface, et réapparaît dès qu'elle en sort (`cockpitGhostCars`).
- En vue cockpit, la coque fermée, ses détails, sa livrée et les cônes des
  phares s'effacent ; une doublure de la coque continue de porter l'ombre de la
  voiture sur la route. La pluie s'arrête à l'habitacle (aucune goutte dans un
  cylindre de 2,40 m autour du pilote), et le projecteur des phares de nuit
  passe au nez de la voiture : posé dans la moitié arrière de la caisse, il
  éclairait l'intérieur en gris clair.

### Où vit le code

- `src/games/cityRushCockpit.js` — règles pures (mode de caméra, cotes de
  l'habitacle, régime, angle du volant et des aiguilles) et l'habitacle
  three.js (`makeCityRushCockpit`).
- `src/games/cityRushRacerModels.js` — `cityRushCabinMetrics` et
  `makeRacerHoodGeometry`.
- `src/games/ViceCityWorld.jsx` — `setCameraMode`, `syncCockpitView` (l'échange
  de visibilité), `updateCockpitCamera` (œil lié à la caisse, regard qui anticipe
  la courbe), le rendu du rétroviseur et `renderMainView` (les voitures qui
  traversent l'œil s'effacent le temps du rendu).
- `src/games/cityRushStage.js` — la pluie accepte un cylindre d'exclusion.
- `src/games/ViceCityRushPage.jsx`, `src/games/ViceCityRushMainMenu.jsx` — la
  préférence, la touche C, le bouton COCKPIT et les entrées CAMÉRA.

### Vérifications

```bash
npm run check:city-rush-cockpit   # règles pures, les neuf parcours en vue cockpit, interface
```

`tests/city-rush-cockpit.test.js` (11 tests, aussi joués par `check:city-rush`)
vérifie le mode et sa valeur de repli, la vue limitée au volant, le volant à
droite des trois parcours concernés, l'habitacle de chaque modèle (pilote à sa
place, capot raccordé), le compte-tours, le braquage et le contre-braquage, les
aiguilles, le vrai capot coupé au pied du pare-brise, l'échange coque /
habitacle, les témoins et essuie-glaces, et les cotes du rétroviseur.
`scripts/city-rush-cockpit-check.mjs --all` joue le vrai monde avec un faux
renderer qui sait viser une cible de rendu : intro extérieure, compte à rebours
et course au volant, passage du rétroviseur, pluie hors habitacle, rival posé
sur la voiture du pilote (jamais affiché quand il englobe l'œil, rendu dès
qu'il s'écarte), retour en poursuite et épave vue de dehors, sur les neuf
parcours.
`scripts/vice-city-camera-ui-check.mjs` (jsdom) couvre l'entrée CAMÉRA, le
bouton de la barre, la touche C et la préférence.

## Vice City Rush : la conduite libre, sans voies

La voiture n'est plus aimantée aux voies. En **conduite libre** — la conduite
par défaut —, le volant pilote une **vitesse latérale** : tant que ← / →
(ou Q / D) reste enfoncée, la voiture glisse à gauche ou à droite ; à la
relâche, elle s'arrête **là où elle est**, entre deux voies si le pilote le
veut, sans braquage de cap ni dérive dans les virages. Au doigt, la voiture
suit le glissé pendant le geste : glisser sur 55 % de la largeur de l'écran
traverse toute la chaussée, et un geste vif se termine une fois le doigt levé.

La **conduite par voies** (un écart de voie entière par pression, maintien
cadencé) reste au choix : **OPTIONS › CONDUITE : LIBRE / VOIES** dans
l'écran-titre, et la même entrée dans l'écran de pause, applicable en pleine
course. Préférence de l'appareil : `letsplay_vice_city_rush_driving_v1`
(`'free'` ou `'lanes'`, toute autre valeur retombe sur la conduite libre).

### Le volant libre

- Vitesse latérale de pointe 18 m/s (une voie urbaine de 5,00 m en ~0,36 s),
  prise à 95 m/s², relâche et freinage opposé à 190 m/s² : la voiture s'arrête
  en moins de 0,11 s. Le déplacement latéral prend son plein effet à 12 m/s :
  arrêtée sur la grille, la voiture ne se décale pas en crabe.
- Débattement : toute la chaussée, moins la demi-largeur de la caisse et 10 cm
  de marge (±14,35 m en ville, ±3,6 m sur le Ring, ±3,2 m sur le tōgé), jamais
  en deçà du centre des voies extérieures (la chaussée étroite du tōgé garde ses
  quatre voies).
- Toupie, épave ou saut : le volant ne répond plus, et une voiture en l'air ne
  glisse pas.
- Lacet de la caisse, roues avant et volant du cockpit suivent le glissement.

### Le reste du jeu raisonne toujours en voies

Trafic, rivaux, police, bonus, herse, contresens et tutoriel gardent leurs
voies. La voie du pilote devient **la plus proche de sa position**, avec 20 cm
d'hystérésis pour qu'une voiture qui roule sur une ligne ne papillonne pas.
Franchir une ligne remet la ligne propre à zéro et compte comme un écart pour le
tutoriel. Le choix est cohérent avec les contacts : le choc contre le trafic se
juge à 1,52 m d'axe à axe (1,43 m pour la voiture la plus étroite du garage),
au-delà des 1,25 m (demi-voie + hystérésis) où une voie reste celle du pilote —
partager la voie d'une voiture veut donc toujours dire un vrai recouvrement.

Les contacts se jugent sur la position réelle :

- **Une voiture à hauteur** (moins de 3,6 m d'écart, celles qui ferment une voie
  dans `canEnterLane` : trafic, contresens, escouade, patrouilles) ne se traverse
  pas : la voiture du pilote bute contre sa carrosserie et s'y arrête.
  Insister vers elle déclenche le **choc latéral** (un seul par côte-à-côte), qui
  la pousse sur la voie suivante. Les rivaux restent traversables.
- **Mini-garage et conteneur à bazooka** : les parois canalisent la voiture.
  Sur les 10 m qui précèdent l'entrée, elle est guidée (6 m/s au plus) vers le
  passage praticable le plus proche — dedans ou à côté —, puis tenue hors des
  parois tant qu'elle les longe. Dix centimètres de frôlement sont tolérés :
  sans eux, longer le garage du Ring (portique de 5,40 m sur 9,20 m de chaussée)
  aurait été impossible et sa traversée forcée.
- **Tremplins** : un tremplin rattrape la voiture dont le centre passe à moins de
  1,50 m de son axe, même à cheval sur sa ligne ; au-delà, la voiture le dépasse
  franchement par le côté, jamais à travers sa joue.
- `action('left' | 'right')` (la démonstration du tutoriel, les harnais) devient
  un placement visé : la voiture rejoint le centre de la voie voisine par le
  pilote assisté et s'y gare exacte, alignée sur la route, sans la dépasser. La
  démonstration recentre aussi la voiture que le pilote a laissée à cheval sur
  une ligne.

### Où vit le code

- `src/games/cityRushFreeDrive.js` — règles pures : mode de conduite, glissement
  latéral (`cityRushFreeSteerStep`), débattement, voie déduite
  (`cityRushFreeLaneForX`), contact latéral, zones des parois et des tremplins,
  canalisation, glissé au doigt, lecture visuelle.
- `src/games/ViceCityWorld.jsx` — `setDrivingMode` et la prop `drivingMode`,
  `updateFreeSteering` (consigne, contact, structures, voie déduite),
  `freeSideObstacles`, `freeStructures`, `playerOnRamp`, les gestes
  `pointerdown` / `pointermove` / `pointerup`. Le moteur nu démarre en conduite
  par voies : les harnais historiques le pilotent ainsi, et la page lui transmet
  la préférence du joueur.
- `src/games/ViceCityRushPage.jsx`, `src/games/ViceCityRushMainMenu.jsx` — la
  préférence, l'entrée CONDUITE, les réglages de l'écran de pause et les rappels
  de commandes (« VOLANT LIBRE » ou « VOIES » selon la conduite).

### Vérifications

`npm run check:city-rush-free-drive` joue la conduite libre sur les 9 parcours :
débattement, appui bref (arrêt net à la relâche), doigt tenu et geste vif, tap
sans visée, repos (aucun rappel vers le centre d'une voie), contact à hauteur,
tremplin, garage et conteneur.

```bash
npm run check:city-rush-free-drive   # règles pures, monde joué au volant libre (9 parcours), interface
npm run check:city-rush              # inclut tests/city-rush-free-drive.test.js
CITY_RUSH_SMOKE_DRIVING=free npm run check:city-rush-smoke        # course complète au volant libre
CITY_RUSH_TUTORIAL_DRIVING=free npm run check:city-rush-tutorial-run
```

`tests/city-rush-free-drive.test.js` (20 tests) : mode et préférence, débattement
des neuf parcours, volant qui prend et se rend, cap qui tient à la relâche, arrêt
net sur route droite sans rappel vers un centre, virage (dérive vers l'extérieur
sans volant, ligne tenue au volant, 0,00 m en assisté), voiture gelée tant que le
volant n'est pas rendu, placement visé sans dépassement (le volant garde le
contre-braquage), bords, hystérésis, cohérence voie / boîte de collision sur
chaque parcours, contact latéral (sans effet tunnel ni répulsion), zones des
parois (le Ring garde un passage à côté du garage), tremplins, canalisation,
glissé au doigt, signes du lacet et du braquage.
`scripts/city-rush-free-drive-check.mjs --all` pilote le vrai monde par de vrais
événements clavier et tactiles : débattement, appui bref (cap tenu, arrêt net),
repos (aucun rappel vers le centre d'une voie), doigt tenu, geste vif, tap sans
visée jugé au volant, contact à hauteur jamais imbriqué et poussé une fois,
rival traversé, toupie, tremplin rattrapé ou évité, garage et conteneur longés
ou traversés — roquette prise dedans —, et le triple contrat du virage
(extérieur sans volant, ligne tenue au volant, 0,00 m assisté).
`scripts/vice-city-driving-ui-check.mjs` (jsdom) couvre l'entrée CONDUITE,
l'écran de pause, les rappels et la préférence. Les harnais de la conduite par
voies (`check:city-rush-steer-hold`, `check:city-rush-side-bump`,
`check:city-rush-police-reaction`, `check:city-rush-ramp-blue`…) jouent
toujours le moteur nu, donc la conduite par voies.

## Barre de navigation : le logo et le menu « Jeux »

Deux choses à savoir avant de toucher à la barre (`src/components/Layout.jsx`,
et les règles `.nav-*` de `src/styles.css`).

- **Le logo n'est jamais écrasé.** `public/lets-play-logo.png` est un lockup
  empilé (« Let's » au-dessus de « Play ») de **1248 × 905**. La barre le pose
  en `height: 42px; width: auto` (38 px entre 801 et 950 px, 40 px sur
  téléphone, 44 px dans le pied de page) et verrouille le dessin deux fois :
  les attributs `width` / `height` de la balise `img` portent le ratio natif —
  la place est réservée avant même le chargement — et la feuille ajoute
  `aspect-ratio: 1248/905` avec `object-fit: contain`. Un fichier différent
  (cache, CDN, export carré) est donc **ajusté** dans la boîte au lieu d'être
  étiré en largeur : c'est ce qui manquait quand le logo paraissait comprimé
  dans la barre.
- **« Jeux » est une entrée de section.** Elle regroupe les deux pages du pôle
  jeu — **Jeux-vidéo** (`/jeu`) et **Quizz** (`/quizz`) — sur un seul
  emplacement de la barre au lieu de deux pastilles. Le lien continue de
  naviguer vers `/jeu` ; un chevron (`button.nav-submenu-toggle`) ouvre le
  panneau.
  - Sur ordinateur, le panneau se déplie au survol, au clic sur le chevron et
    dès que le focus entre dans l'entrée ; il se referme à Échap, au clic à
    l'extérieur, après 200 ms de sortie du survol et à chaque changement de
    route. Un pont invisible (`.nav-submenu::before`) laisse la souris
    descendre de la pastille au panneau sans le refermer.
  - Sur téléphone, plus de panneau : les deux pages sont posées sous « Jeux »
    dans le menu plein écran, toujours visibles (rien à survoler sur un écran
    tactile).
  - Les sous-pages gardent l'entrée active : `/jeu/mirage-rush` ou
    `/quizz/survival` éclairent « Jeux » (`isSection`, dans `Layout`). Les
    liens du panneau ne portent **jamais** la classe `active` (seulement
    `is-current`) : `updateIndicator` cherche `a.active` dans la pastille, et
    la pastille jaune partirait se cacher dans le panneau. C'est l'enveloppe
    `.nav-item` qui porte l'état actif, donc la pastille couvre le libellé
    **et** le chevron.
  - Les libellés viennent de l'i18n (`nav.games`, `nav.videoGames`,
    `nav.quiz`, `nav.gamesMenuAria`) : les trois dictionnaires doivent rester
    complets, `npm run check:i18n` le vérifie.

Vérification : `npm run check:nav` (jsdom, pile réelle de l'application) —
ratio du logo, les deux pages du panneau, ouverture au chevron, fermeture par
Échap et par un clic à l'extérieur, état actif sur les sous-pages.

Piège verrouillé par `npm run check:nav-ghost` : sur téléphone, le menu plein
écran (`.nav-links`) se masque fermé par `opacity:0` + `pointer-events:none`,
mais la propriété **s'hérite** — un descendant qui se redonne `auto` redevient
cliquable *à travers* le calque. La requête média téléphone posait exactement
ça sur `.nav-submenu` : « Jeux-vidéo » et « Quizz » étaient des liens
invisibles pleine largeur au milieu de l'écran, et un appui sur « JOUER » ou
« LANCER LA PARTIE » de Mirage Rush atterrissait sur la grille des quizz. Le
sous-menu hérite désormais du calque (traversé menu fermé, cliquable menu
ouvert via `.nav-links.open .nav-submenu`), et l'état de survol bureau
(`is-open`) est neutralisé sur téléphone.

## Typographie : Orbitron pour les gros titres

Deux familles, un partage net, et un seul fichier qui tranche —
**`src/typography.css`** :

- **Orbitron** porte les gros titres (h1, h2, h3 et tout `[role="heading"]`) :
  une géométrique anguleuse, l'esprit « écran de jeu ». Héros d'accueil, titres
  de section, titres d'article et de dossier, questions de quizz. Poids 800
  pour les h1-h2, 700 pour les h3 — le titrage pèse, comme les feuilles de
  section le demandaient déjà. La pile de polices vit dans le jeton
  `--font-gaming` (`src/styles.css`), et la famille est chargée depuis Google
  Fonts dans `index.html` en variable 400-900, pour que les poids 700, 800 et
  900 des feuilles rendent vraiment.
- **Google Sans** reste sur tout le reste : paragraphes, libellés, boutons,
  pastilles, chiffres des compteurs et des scores. C'est la police de lecture
  du site, et les libellés de 9 à 15px des cartes, du menu et du ticker ne
  supportent pas une police d'affichage.

`typography.css` est importé en dernier dans `src/main.jsx` : ses règles
(`!important`) coiffent les dix-huit autres feuilles. C'est aussi pour ça que
les feuilles de section continuent de poser `font-family:var(--display)` sur
des éléments de 11 à 15px : `--display` reste Google Sans, et c'est le fichier
de politique — lui seul — qui décide où la police gaming s'applique. Pour
l'étendre (les grands chiffres d'un compte à rebours, le score d'un test, un
futur titre en h4), il suffit d'ajouter les sélecteurs concernés à la liste du
bloc 2 de `typography.css`.

**Le gras se décide ici aussi.** La règle `body *` du bloc 1 impose
`font-weight: 400 !important` à tout le site — `strong` et `b` compris — et
coiffe donc un `font-weight: 700` écrit dans une feuille de section. Les
exceptions sont listées dans ce fichier : les titres (blocs 2 et 4) et, pour la
messagerie, le bloc 5 (pseudos, navigation, aperçu et heure des discussions non
lues — voir « Messagerie »). Pour qu'un autre texte ressorte en gras, on ajoute
ses sélecteurs au bloc concerné.

**Trois lignes maximum.** Un gros titre du site tient sur trois lignes, jamais
plus. La règle se joue d'abord sur le texte : les titres sont écrits dans ce
budget (la rédaction et la traduction refusent un couple `title` + `accent`
au-delà du budget de titrage), et
`npm run check:headlines` rend toutes les routes, mesure chaque h1/h2/h3 à seize
largeurs de fenêtre avec les métriques d'Orbitron, puis échoue si l'un d'eux
dépasse. Le bloc 3 de `typography.css` n'est qu'un filet : les titres de carte y
sont plafonnés à trois lignes (`-webkit-line-clamp`), au cas où un titre correct
passerait malgré tout sur quatre lignes. Quand un titre est trop long, on le
réécrit — on ne le coupe pas.

Deux points d'attention :

- **Orbitron est plus large que Google Sans.** Un titre peut donc passer sur
  une ligne de plus ; `overflow-wrap: break-word` évite qu'un mot long déborde
  de sa colonne sur un écran étroit, mais si un titrage paraît trop large, c'est
  le corps ou l'interlettrage de la règle concernée qu'il faut reprendre —
  `check:headlines` dit lesquels.
- **Seule exception au titrage gaming :** les titres du mode Survie
  (`.horror-*`, dans `src/quizzes/quiz.css`) posent leur famille en
  `!important` et gardent donc leur rendu d'origine — leur habillage de
  dossier d'horreur est volontairement à part.

## Langue : FR / EN / AR, détectée sur l'appareil

Le sélecteur de langue est **de retour dans la barre de navigation** (FR / EN /
AR, l'arabe en écriture de droite à gauche). Il fonctionne dans les deux sens :
choisir une langue traduit l'interface et les articles, et le choix est
mémorisé.

### Quelle langue s'affiche à l'arrivée

1. **Le choix explicite du visiteur**, s'il en a déjà fait un — mémorisé sous
   la clé `letsplay-lang` dans `localStorage`, et prioritaire sur tout le
   reste. C'est ce que fait le switch : il tranche définitivement.
2. Sinon, **la langue de l'appareil** : `navigator.languages` est parcouru dans
   l'ordre de préférence et le premier code dont la langue principale fait
   partie du site l'emporte (`ar-DZ` vaut `ar`, `en-US` vaut `en`).
3. Sinon, **le français** — langue de rédaction et de référence.

La décision est prise **deux fois**, exprès : une fois par le petit script
inline d'`index.html`, qui pose `lang` et `dir` sur `<html>` avant le premier
paint (sinon un visiteur arabophone verrait la page en français puis un saut
vers la droite), et une fois par `LanguageContext`, qui lit exactement les mêmes
règles. Les deux implémentations doivent rester alignées : `matchDeviceLanguage`
(`src/i18n/languages.js`) est la référence.

### Comment l'interface est traduite

- **Les dictionnaires vivent dans `src/i18n/translations.js`** (`en`, `fr`,
  `ar`). Le français est **embarqué** dans le paquet de départ : un visiteur
  francophone ne télécharge jamais les deux autres. L'anglais et l'arabe
  arrivent **à la demande**, en chunk séparé (`dictionary.js`) — vérifiable
  dans `dist/assets` après un build.
- **`withBaseFallback`** complète une clé manquante du français par l'anglais,
  plutôt que d'afficher la clé brute ou de faire tomber la page (le bug ff6d390
  avait laissé la page Actus blanche pour cette raison).
- Le sens de lecture est posé sur `<html dir>`, et les blocs qui en dépendent
  ont leurs règles `[dir='rtl']` (`src/news-article.css`, `styles.css`).
- `src/i18n/translations-fr-site.js` est **généré** (français sur la base
  anglaise, `npm run i18n:fr-site`) : ne pas le modifier à la main.

### Comment les articles sont traduits

Le texte des articles est une **donnée**, pas de l'interface : aucun
dictionnaire ne peut le traduire. Chaque traduction est donc un fichier, rangé
à côté de l'original français :

- `src/news/localized/<langue>/index.js` — les listings (titre, chapô, accroche,
  catégorie, temps de lecture) de tous les articles traduits dans cette langue ;
- `src/news/localized/<langue>/<slug>.js` — le corps de l'article, chargé à la
  demande quand le visiteur ouvre la page ;
- `src/news/localized/<langue>/dossiers/<slug>.js` — le contenu d'un **dossier**
  (`/dossiers/<slug>`), chargé à l'ouverture de cette page seulement. Les
  dossiers sont écrits en données dans `src/dossiersData.js` et rendus par un
  gabarit unique, `src/pages/DossierPage.jsx` : la traduction n'a donc que des
  textes à fournir, jamais de mise en page.

Les deux sont **générés** par `npm run news:translate` ; il ne faut pas les
écrire à la main. Le contrat d'affichage : un article non traduit reste lisible
**en français**, avec un bandeau « Version française » ; le repli se fait champ
par champ, jamais par page vide.

**À la demande** — la commande traduit en anglais et en arabe les articles qui
n'ont pas encore leur version, avec le fournisseur configuré dans
`scripts/lib/llm.mjs` (`scripts/lib/translate.mjs`, une à deux requêtes par
article). Un échec de traduction **ne bloque rien** : l'article reste en
français, avec le bandeau, et une commande ultérieure le reprend.

```bash
npm run news:translate                      # tout le stock, en et ar
npm run news:translate -- --lang=en         # une seule langue
npm run news:translate -- --limit=10        # les 10 plus récents
npm run news:translate -- --slug=zelda-40th # un article précis
npm run news:translate -- --force           # retraduit ce qui existe déjà
npm run news:translate -- --dry-run         # liste ce qui manque, sans IA
```

Sans clé IA, la commande s'arrête en le disant, sans rien casser : les
articles restent en français et seront traduits plus tard.

Les dossiers suivent le même chemin, avec leurs propres options :

```bash
npm run news:translate -- --kind=dossiers              # les 9 dossiers, en et ar
npm run news:translate -- --kind=dossiers --slug=samsung-s85f-gta-6
npm run news:translate -- --kind=dossiers --dry-run    # liste ce qui manque
```

`--kind=news` ne traite que les actus, et l'absence d'option fait les deux.
Un dossier sans traduction s'affiche **en français**, avec le bandeau
« Version française » ; ses photogrammes gardent leurs images et reçoivent des
légendes traduites (`localizedArticleGalleries` dans `src/articleGalleries.js`).
`npm run check:localized` vérifie les deux : chaque dossier traduit ne doit plus
contenir un mot de français, et aucun dossier ne doit rendre une page vide.

### Succès « Polyglotte » et « Trilingue »

Le suivi des succès enregistre de nouveau la langue réellement utilisée : les
succès **« Polyglotte »** (2 langues) et **« Trilingue »** (3 langues) sont
débloquables en changeant de langue sur le site. Ceux qui les avaient obtenus
avant le retrait du sélecteur gardent leur grade, leur XP et leur progression.

### Vérifier la langue

```bash
npm run check:i18n       # chaque route rendue en fr, en et ar
npm run check:nav        # en-têtes et menus dans les trois langues
npm run check:lang-boot  # langue et dir posés avant le premier rendu
npm run check:localized  # traductions d'articles, repli français, recherche
npx vite build           # l'anglais et l'arabe restent hors du paquet initial
```

`check:lang-boot` rejoue le script inline d'`index.html` dans jsdom et compare
son verdict à `matchDeviceLanguage()` : si les deux décisions divergent un jour,
le contrôle échoue. `check:localized` vérifie le contrat des articles traduits —
corps chargés un par un, repli français sur un article non traduit, titre
traduit dans la recherche.


## Contenu

- Hero éditorial avec CTA YouTube
- Présentation de l’émission × Algérie Télécom avec l’épisode HicoSoft à la une (page d’accueil uniquement)
- Épisode partenaire Ooredoo : le FreeFire Algerian Championship 2023 (FFAC2023) en lecteur YouTube,
  présenté comme l’épisode HicoSoft — grille miroir, accents aux couleurs Ooredoo (page d’accueil uniquement)
- Présentation de l’émission et chiffres de communauté
- Formats : Gaming, Cinéma et Pop Culture
- Dernières vidéos YouTube avec filtres interactifs
- Liens vers les comptes officiels
- Bloc de diffusion YouTube live configurable sur la page d’accueil
- Partenaires & collaborations : Algérie Télécom, TCL et le Games & Comic Con Dzaïr 2026
  (section d’accueil + page dédiée `/partenaires`)
- Succès et trophées du joueur dans le profil (`/auth`) et sur la page de
  profil (`/profile`) : **60 trophées** débloqués par les actions réalisées sur
  le site **et par les parties jouées** (Mirage Rush, Vice City Rush), rangés
  **par catégorie** dans la vitrine du joueur (neuf familles, dont une par
  jeu), classés en quatre grades de difficulté — bronze, argent, or, platine —
  avec niveau, XP, grades visibles et notifications de déblocage (voir
  « Succès débloqués par les actions du site »)
- Quizz gaming, cinéma & pop culture et quizz du jour (`/quizz`, alias `/quiz` et `/quizzes`) :
  vingt-cinq quizz rédigés par la rédaction (culture gaming, consoles, PC,
  e-sport, tech, adaptations, films cultes, super-héros et séries), **tous
  jouables dès l'arrivée** et chacun en **trois niveaux à
  l'intérieur** (Facile ouvert, Confirmé puis Expert débloqués en cascade en
  terminant le palier précédent, progression synchronisée avec le compte ;
  questions différentes d'un niveau à l'autre et points multipliés
  ×1/×1,5/×2, un niveau ne rapportant qu'une fois — en points comme en XP),
  quizz du jour en rotation quotidienne avec série de jours, feedback
  instantané de chaque réponse (gel, vert/rouge, points de rapidité & combo),
  grille filtrable par famille (Gaming / Tech / Cinéma / E-sport, `?cat=` dans
  l'URL), corrections commentées, confettis du sans-faute, raccourcis clavier 1–4,
  commentaires, recherche et cinq succès dédiés ; classement des quizz (un
  classement par niveau, clé `slug:niveau`) par points gagnés et position au
  classement global affichée sur la page de profil (voir « Quizz gaming,
  cinéma & pop culture et quizz du jour »)
- Amis : demandes d'ami depuis les profils publics, les commentaires et le hub ;
  liste d'amis **en ligne / hors ligne** dans la fenêtre sociale en bas à
  droite, pour tout joueur connecté (voir « Amis : demandes, liste et
  présence »)
- Messagerie : discussions **1-à-1 entre amis** en texte et en temps réel,
  avec **non-lus**, accusé de lecture, **blocage** et **signalement**, dans la
  même fenêtre sociale (voir « Messagerie : discussions 1-à-1 entre amis »)
- Appels **vocaux et vidéo** 1-à-1 entre amis, depuis l'en-tête d'une
  discussion : pair-à-pair WebRTC signalé par Supabase Realtime, appel
  entrant avec sonnerie, micro/caméra coupables, bascule de caméra,
  refus / occupé / sans réponse, et **trace d'appel** déposée dans la
  discussion (voir « Appels vocaux & vidéo entre amis »)
- Amis + messagerie dans la **même fenêtre** : un seul lanceur « MESSAGERIE »
  (pastilles des non-lus et des demandes en attente, amis en ligne) ouvre un
  panneau à trois onglets — Messages / Demandes / Ajouter (la liste des amis
  vit dans l'onglet Messages, avec les discussions) ; sur mobile (≤ 760 px),
  la page `/messages` regroupe les trois onglets sans pop-up, accessible
  aussi depuis le menu, même avant connexion

Les visuels des cartes vidéo utilisent les miniatures publiques YouTube des épisodes correspondants
(voir « Miniatures YouTube » plus bas : aucune carte ne reste sans image).

## Player accounts & authentication (Supabase)

Registration, login, Google / Microsoft (Azure) sign-in, password reset and the
connected player hub (`/auth`) run on [Supabase Auth](https://supabase.com/auth)
(`@supabase/supabase-js`, client in `src/lib/supabase.js`, session in
`src/auth/AuthContext.jsx`). The navigation bar shows two separate buttons,
**Log in** and **Register** (highlighted), instead of the single « Join » link,
and `/auth` explains what is missing when Supabase is not configured — or the
visitor is offline.

Each button opens its own form: they are links to `/auth?mode=signin` and
`/auth?mode=signup`, and the page reads that `?mode=` parameter
(`readAuthMode` in `src/pages/Auth.jsx`) — **Register** therefore lands on the
register form (gamertag + password confirmation), never on the log-in one. The
`/register` shortcut passes `initialMode="signup"` and wins over the query
string, `state.mode` (links coming from the comment section) wins over both,
and while the pop-up is already open the form follows the address bar, so
clicking the other button switches forms instead of doing nothing. Values other
than `signin` / `signup` (or no parameter at all) fall back to log-in.

The one-click demo accounts (`VORTEX_DZ`, `PIXEL_QUEEN`) are **no longer shipped**:
`src/auth/demoProfiles.js` exports an empty registry, so the demo card on `/auth`
never renders and no visitor can borrow a fake identity. Everything the demo
preview used to exercise (friends dock, messaging, achievements hub) is still in
the codebase but dormant; the verification scripts re-activate it with the
fixtures in `scripts/demoFixtures.js` (see « Personas de démonstration » below).

### Environment variables

Local development — copy `.env.example` to `.env.local`:

```bash
VITE_SUPABASE_URL=https://YOUR_PROJECT_REF.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_or_anon_key
VITE_TURNSTILE_SITE_KEY=0x4AAAAAAA... # site key publique, facultative en local
```

Find both values in Supabase Dashboard → Settings → API (Project URL and the
publishable / anon public key). The app also accepts `VITE_SUPABASE_ANON_KEY`
as the key name.

On Vercel, two options (either works — **redeploy after changing variables**,
Vite embeds them at build time):

1. **Supabase marketplace integration** (recommended): Vercel → your project →
   Marketplace → Supabase → Connect. The integration provisions `SUPABASE_URL` /
   `SUPABASE_ANON_KEY` (no `VITE_` prefix) — `vite.config.js` mirrors those
   public values into the client bundle at build time, so nothing else is needed.
2. **Manual variables**: Vercel → Settings → Environment Variables → add
   `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY` for Production
   (and Preview if you want auth on preview deploys), plus
   `VITE_TURNSTILE_SITE_KEY` for the signup anti-bot check.

**These values are read at build time.** Vite inlines them into the bundle, so
adding a variable without rebuilding/redeploying changes nothing. Each target
needs its own copy:

| Where the site runs | Where to set the two values |
| --- | --- |
| Local `npm run dev` / Arena preview | `.env.local` at the repo root (never committed) |
| Vercel | Settings → Environment Variables, or the Supabase marketplace integration |
| GitHub Pages (`.github/workflows/deploy.yml`) | Settings → Secrets and variables → Actions → **Variables**: `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `VITE_TURNSTILE_SITE_KEY` |

Repository *variables* (not secrets) are enough for Pages: these values are
public by design — they ship inside the client bundle. The workflow accepts the
`SUPABASE_URL` / `SUPABASE_ANON_KEY` names too. When the Supabase values are
absent, the build still deploys but `/auth` stays in demo-preview mode, and the
workflow logs a warning (`Supabase non configuré`).

### Protection anti-bots des inscriptions (Turnstile + Supabase)

Le formulaire d’inscription embarque un widget **Cloudflare Turnstile**
uniquement lorsque `VITE_TURNSTILE_SITE_KEY` est défini. Le jeton à usage unique
est envoyé à Supabase Auth dans l’appel `signUp`; un honeypot discret complète
ce contrôle pour les robots les plus simples. Le widget côté navigateur n’est
pas une protection suffisante à lui seul : il faut impérativement activer le
CAPTCHA côté serveur dans Supabase.

Mise en place en production :

1. Cloudflare → Turnstile → créer un widget en mode *Managed*, avec le domaine
   Vercel de production, le domaine GitHub Pages et, si nécessaire, les domaines
   de prévisualisation autorisés. Copier la **site key** (publique).
2. Vercel → Settings → Environment Variables : ajouter
   `VITE_TURNSTILE_SITE_KEY` pour Production (et Preview si les préviews doivent
   aussi permettre l’inscription), puis redéployer.
3. GitHub → Settings → Secrets and variables → Actions → Variables : ajouter
   `VITE_TURNSTILE_SITE_KEY` pour le workflow Pages. Une site key est publique,
   mais elle ne doit jamais être confondue avec la **secret key** Cloudflare.
4. Supabase → Authentication → CAPTCHA : sélectionner **Cloudflare Turnstile**,
   coller la secret key Cloudflare et activer le CAPTCHA. Sans cette étape, un
   bot peut appeler Supabase directement en contournant l’interface.
5. Supabase → Authentication → Sign In / Up : laisser **Confirm email** activé,
   désactiver les inscriptions anonymes et les fournisseurs OAuth inutilisés,
   conserver les limites de requêtes par défaut (ou les durcir), activer la
   protection contre les mots de passe compromis et configurer un SMTP fiable.

Le build Pages affiche un avertissement si la site key manque. En local, on
peut laisser `VITE_TURNSTILE_SITE_KEY` vide pour travailler sans CAPTCHA, mais
il ne faut jamais publier ainsi si les inscriptions publiques sont ouvertes.
Après configuration, tester une inscription normale, une inscription bloquée
par Turnstile, puis le dépassement des limites dans les logs Supabase.

**Appels vocaux & vidéo (facultatif)** : `VITE_TURN_URL`, `VITE_TURN_USERNAME`
et `VITE_TURN_CREDENTIAL` ajoutent un relais TURN pour fiabiliser les appels
derrière les NAT stricts — mêmes règles (lues au build, redéploiement après
changement). Détails et choix d'hébergement dans « Appels vocaux & vidéo entre
amis ».

If a variable is missing, `/auth` shows exactly which one under the form.

### Troubleshooting

| Symptom on `/auth` | Cause | Fix |
| --- | --- | --- |
| “Supabase authentication is not configured … Missing configuration: …” | The values were absent **at build time** for that deployment | Add them for that host (table above) and redeploy — this is what the GitHub Pages mirror showed before the workflow passed them |
| “Unable to reach the Supabase server (…supabase.co) — Failed to fetch” | Wrong project URL/key, or the project is paused (free projects pause after a week of inactivity) | Check Settings → API, restore the project in the Supabase dashboard |
| “Your email address is not confirmed yet” | Authentication → Sign Up → *Confirm email* is ON, and the confirmation mail never arrived | Configure a custom SMTP provider (Authentication → Emails) or turn *Confirm email* off |
| Signup answers “check your inbox” but no mail ever arrives, or “Too many attempts” | Supabase's built-in mailer is for testing only (≈2–4 mails/hour, restricted recipients) | Connect Resend/SendGrid/… under Authentication → Emails |
| Google / Microsoft returns to the site without a session | The redirect target is not whitelisted | Authentication → URL Configuration: Site URL = the deployed domain, Redirect URLs = `https://<domain>/**` |
| “Unsupported provider: provider is not enabled” after clicking Google / Microsoft | That provider is disabled in the Supabase project (`google` / `azure` show up as `false` in `/auth/v1/settings`) | Authentication → Sign In / Up → enable Google / Azure, or hide the buttons |
| Sign-in works on Vercel but not on the Pages mirror | Pages has no Supabase variables | See the table above |

### Supabase dashboard checklist

1. **Database**: run `supabase/schema.sql` once in Dashboard → SQL Editor:
   paste the **whole** file and hit Run. It creates the `profiles` table (RLS
   enabled) and a trigger that inserts a profile row — with the gamertag chosen
   at registration — for every new user, plus the `comments` table behind the
   article comment section (see below), the `friendships` table behind the
   friends list (see « Amis : demandes, liste et présence ») and the
   `direct_messages` / `message_blocks` / `message_reports` tables behind the
   1-à-1 messaging (see « Messagerie : discussions 1-à-1 entre amis »). The
   script is idempotent: re-run it after pulling a newer version. The
   voice-messaging leftovers (old `kind` / `attachment_*` columns and the
   private `voice-messages` Storage bucket) are no longer part of it: on a
   project that still has them, run `supabase/remove-voice-messages.sql` once
   (see « Nettoyage de l'ancienne messagerie vocale » in the messaging
   section).
   The SQL Editor wraps the file in **one transaction**, so a single error used
   to roll everything back — and the script looks like it ran while nothing was
   created. It is therefore guarded: steps that depend on Supabase-internal
   objects (`auth.users`, the `anon` / `authenticated` roles) report a
   `WARNING` and let the rest apply. Read the output of the Run:
   - `WARNING … trigger sur auth.users refusé` → the profile trigger was
     skipped (profiles are then only created by the app's own flow); comments
     are unaffected because the author is read from the account metadata.
   - The last query is a control table — every line must read `OK`. If a line
     reads `MANQUANT`, the WARNING(s) above say why. The script also installs
     the `public.delete_my_account()` security-definer function used by the
     password-confirmed delete-account action on the profile hub; do not grant
     clients direct access to `auth.users`.
2. **URLs**: Dashboard → Authentication → URL Configuration →
   - Site URL: `https://<your-domain>` (your Vercel domain),
   - Redirect URLs: add `https://<your-domain>/**` (covers `/auth`, where
     email confirmation, OAuth and password-recovery links land) **and** the
     Pages mirror if you use it:
     `https://salimb-source.github.io/Let-s-Play/**`.
   - The Supabase → Vercel integration keeps these redirect URIs in sync
     automatically, including preview deployments.
3. **Email confirmation** (optional): Authentication → Sign Up → Confirm email
   is ON by default — new accounts receive a confirmation link plus a resend
   button. Turn it OFF and signups log in immediately; both flows are handled.
4. **Google / Microsoft buttons** (optional): Authentication → Sign In / Up →
   enable the Google and Azure providers with your OAuth client IDs/secrets
   (the app uses provider keys `google` and `azure`).

The SPA fallback in `vercel.json` keeps deep links such as `/auth` working on
Vercel (the `/api/*` serverless routes are excluded from the rewrite).

### Article comments

Every article page (`/news/*`, `/reviews/*`) ends with a comment section
(`src/components/Comments.jsx`, data layer in `src/lib/comments.js`) backed by
the `public.comments` table from `supabase/schema.sql`:

- **Reading** is public: visitors see the thread (newest first, 100 max) and a
  “sign in to comment” call to action that brings them back to the article
  (`#comments`) once signed in — including after an OAuth round trip (the target survives the
  full-page return).
- **Posting** requires a Supabase session. The client only sends the article
  route and the text; a `before insert` trigger stamps `user_id`, the author
  name (gamertag chosen on `/auth`, then profile, then e-mail) and the avatar
  server-side, so nobody can post under another name. Row Level Security lets
  players insert only as themselves and delete only their own comments.
- **Guard rails**: 1–1000 characters (enforced in the UI and by a check
  constraint), 5 comments per player per minute (trigger), comments are removed
  with the account (`on delete cascade`).
- **Demo profiles** (`/auth` → demo preview, no Supabase session) keep their
  comments in `localStorage` on that device only, flagged “DEMO” in the feed.

Threads are keyed by the article route (e.g. `/news/physint`), which is the
same on Vercel and on the GitHub Pages mirror. Nothing else to configure once
the SQL has been run; the section explains itself when something is off:

| Message in the comment section | Cause | Fix |
| --- | --- | --- |
| “Comments are not enabled on this deployment yet (the comments table is missing, or the API cache has not reloaded) — …” | The SQL was never run on the project this build points to | Dashboard → SQL Editor → paste **the whole** `supabase/schema.sql` and Run; the control table at the end must show `OK` on every line |
| Same message although the SQL was run | The file was run on another project, or only part of it was pasted | Check `VITE_SUPABASE_URL` points to the project where you ran it, and that the SQL Editor showed the control table |
| `WARNING Let's Play : ce rôle n'a pas le droit de créer un trigger sur auth.users` | `auth.users` belongs to Supabase; on some projects the SQL Editor role may not attach a trigger to it | Not blocking: `comments` and the rest of the script are applied. Profile rows then stay uncreated until the trigger can be attached |
| A line of the control table reads `MANQUANT` | That object is missing — see the WARNING above it | Re-run the file (it is idempotent) and read the warnings |
| “Your session has expired — sign in again to comment.” | The stored session is no longer valid | Sign out / in on `/auth` |
| “Easy there — wait a moment before posting again.” | More than 5 comments in one minute | Wait a minute |
| Sign-in gate although the site is deployed | Supabase variables missing at build time | See the environment-variable table above |

### Modération des commentaires (mots interdits et signalements)

Première étape, sans IA ni modérateurs : elle s'appuie sur `supabase/schema.sql`
(section 3f) et sur `src/lib/commentModeration.js`.

- **Mots interdits** : un message qui contient un mot de la liste est refusé
  par la base, avant d'être enregistré, dans les commentaires d'articles comme
  dans les commentaires de groupes communautaires. Le texte reste dans le champ
  et le message d'erreur (fr/en/ar) ne révèle pas la liste. La normalisation
  ignore la casse, les accents, les lettres répétées, les lettres séparées
  (`c.o.n`), l'écriture « leet » (`3`→e, `4`→a, `5`→s, etc.), les signes
  diacritiques de l'arabe (tachkil) et l'élongation (tatwil).
- **Signaler** : chaque commentaire d'un autre joueur a un bouton « Signaler »
  (motifs : harcèlement, haine, contenu sexuel, violence, spam, autre). Un
  joueur ne signale qu'une fois un commentaire, et 5 signalements par minute au
  maximum. Les visiteurs ne voient pas le bouton.
- **Masquage automatique** : à partir de **3 signalements distincts**, le
  commentaire est masqué pour tout le monde, auteur compris (`hidden_at`). Le
  champ n'est modifiable que depuis l'éditeur SQL (un joueur ne peut pas le
  changer).

Le filtre de mots s'applique aussi aux commentaires des groupes communautaires,
mais ceux-ci n'ont pas de bouton « Signaler » (l'auteur du groupe peut déjà les
supprimer). Les **photos et avatars** ne sont pas couverts par cette étape.

Gérer la liste (éditeur SQL, en tant que `postgres`) :

```sql
-- Ajouter un mot (la forme stockée est normalisée automatiquement)
insert into public.comment_blocked_terms (term, match_mode, note)
values ('mot', 'word', 'raison')
on conflict (term) do update set enabled = true;

-- Désactiver un mot : utiliser la forme normalisée (« connard » est stocké « conard »)
update public.comment_blocked_terms
   set enabled = false
 where term = public.moderation_normalize('connard');

-- Rétablir un commentaire masqué à tort
update public.comments set hidden_at = null where id = '<uuid>';
```

Modes de correspondance : `word` (le mot entier), `stem` (le début d'un mot,
4 lettres minimum) et `phrase` (automatique quand le terme contient un espace).
La liste de départ est volontairement modeste ; « retard » ou « pédale » n'y
figurent pas, car ce sont des mots français courants.

Tests : `npm run check:comment-moderation` (normalisation, règles de la base
sur PostgreSQL en mémoire via `@electric-sql/pglite`, et parcours du formulaire
de signalement dans JSDOM). Cette commande n'est pas lancée par la CI (qui ne
fait que le build).

Limites : les règles ont été vérifiées sur PostgreSQL 18 (via PGlite), pas encore
sur le projet Supabase réel ; le format des erreurs PostgREST reste à confirmer
après exécution du SQL. La modération automatique par IA et la page des
modérateurs ne sont pas encore faites.

## Amis : demandes, liste et présence

Tout joueur connecté (compte Supabase — ou persona de démonstration dans les
scripts de vérification) dispose d'une liste d'amis. Elle vit dans la **fenêtre sociale** en bas à droite,
présente sur toutes les pages : un lanceur compact « MESSAGERIE » — avec les
pastilles des **non-lus** (messagerie) et des **demandes en attente**, et le
compteur d'amis en ligne — ouvre un panneau à **trois onglets** (Messages /
Demandes / Ajouter). Amis et messagerie partagent donc la même fenêtre — la
liste des amis vit **dans** l'onglet Messages, avec les discussions : voir le
tableau plus bas. Le lanceur « MESSAGERIE »
reste visible pour un visiteur non connecté : il ouvre `/messages`, qui propose
la connexion sans afficher de conversations. Dans l'APK Android, la WebView a
une session distincte de celle du navigateur du téléphone : il faut s'y
connecter pour retrouver ses discussions. Sur mobile, un lien « MESSAGERIE »
est aussi présent dans le menu de navigation.

| Onglet | Ce qui s'y trouve |
| --- | --- |
| **Messages** | la messagerie 1-à-1 **et** la liste des amis, fusionnées : chaque ligne est un ami — **la photo ou le nom ouvre la discussion**, le point de présence et la mention « EN LIGNE » / « Vu il y a 2 h » restent visibles, et un bouton **« Profil »** (les amis sans discussion, classés en ligne d'abord, sous la section « DISCUSSIONS ») mène à sa fiche ; « Retirer » reste sur la fiche de profil. La liste des discussions puis le fil sont décrits plus bas |
| **Demandes** | les demandes **reçues** (Accepter / Refuser) et **envoyées** (Annuler) |
| **Ajouter** | recherche d'un joueur par pseudo (2 caractères minimum), demande en un clic |

L'état ouvert/fermé est mémorisé sur l'appareil ; Échap ferme le panneau. Les
notifications de succès partagent le coin : elles montent au-dessus du lanceur,
et glissent à côté du panneau quand il est ouvert.

**Sur mobile** (≤ 760 px), le lanceur nommé « MESSAGERIE » mène à la **page
sociale** `/messages` (voir plus bas), sans pop-up : les onglets Messages,
Demandes et Ajouter y sont accessibles et le bouton retour du téléphone revient
à la page précédente. Le menu mobile propose également un lien direct.

**Où envoyer une demande d'ami** (`src/friends/FriendButton.jsx`) :

- sur un **profil public** (`/profile/:id`) : bouton principal « Ajouter en
  ami », qui devient « Demande envoyée · Annuler », « Accepter / Refuser »
  (si ce joueur nous a écrit en premier) puis « Amis · Retirer » ; le badge du
  profil annonce aussi **EN LIGNE / HORS LIGNE** ;
- dans le **fil de commentaires** : une petite icône « + » à côté du pseudo de
  chaque auteur (✓ quand c'est déjà un ami, ⏱ quand la demande est partie) ;
- dans l'onglet **Ajouter** de la fenêtre sociale (lanceur en bas à droite) :
  recherche par pseudo, demande en un clic.

**Dans le hub joueur** (`/auth`), la section « **Mes amis** » n'affiche que la
liste : un ami par ligne — avatar avec son point de présence, « EN LIGNE » ou
« Vu il y a 2 h », niveau — et **toute la ligne mène à son profil**. Six amis en
aperçu, puis un bouton « Voir tous mes amis ». Aucun geste ici (ni demande, ni
discussion) : ils restent dans la fenêtre sociale. Un visiteur, ou une page
montée sans le provider des amis, ne rend rien du tout.

Un visiteur qui clique sur « Se connecter pour ajouter des amis » est renvoyé
sur la page où il était une fois connecté.

### Comptes Supabase

Les relations vivent dans `public.friendships` (`supabase/schema.sql`,
étape 3d) : une ligne par paire de joueurs, `status = 'pending'` tant que le
destinataire n'a pas répondu, `'accepted'` ensuite ; refuser, annuler ou
retirer un ami **supprime** la ligne. Un index unique sur la paire ordonnée
interdit deux lignes A→B et B→A. Row Level Security : chaque joueur ne voit que
les relations dont il fait partie, n'envoie des demandes qu'en son nom
(`requester_id` forcé côté serveur), ne répond qu'à celles qu'il a reçues et ne
supprime que les siennes. Envoyer une demande à quelqu'un qui nous avait déjà
écrit **accepte sa demande** au lieu d'en créer une seconde (trigger
`prepare_friendship`).

Le statut en ligne croise deux signaux (`src/friends/presence.js`) :

1. **Supabase Realtime Presence** — chaque joueur connecté rejoint le canal
   `letsplay-presence` ; les entrées et sorties arrivent en direct. Aucune table
   à créer, il suffit que Realtime soit actif sur le projet (c'est le cas par
   défaut).
2. **Battement de cœur** — `profiles.last_seen_at` est rafraîchi toutes les
   90 secondes ; un joueur vu il y a moins de 3 minutes est considéré en ligne
   même si Realtime est indisponible, et « Vu il y a… » s'affiche pour les amis
   hors ligne. Le battement crée aussi la ligne `profiles` d'un compte qui n'en
   aurait pas (trigger d'inscription refusé sur le projet), ce qui le rend
   trouvable dans l'onglet « Ajouter ».

La liste se recharge quand `friendships` change (Realtime `postgres_changes`,
la table est ajoutée à la publication `supabase_realtime` par le script), toutes
les minutes en secours, et au retour sur l'onglet. Pseudos, avatars et niveaux
viennent de `public.profiles` (lecture publique) ; la recherche interroge
`username` / `display_name` (`ilike`).

Rien d'autre à configurer une fois le SQL relancé — le tableau de contrôle en
fin de script doit afficher `OK` pour `table public.friendships`, `politiques
RLS friendships (4)`, `trigger demande d'ami` et `presence
profiles.last_seen_at` ; `realtime friendships` peut rester `ABSENT` (la fenêtre
se rafraîchit alors toutes les minutes). Tant que la table manque, la fenêtre
et les boutons l'expliquent (« Les amis ne sont pas encore activés sur ce
déploiement… ») sans rien casser d'autre.

### Personas de démonstration (devenues fixtures de test)

Les comptes de démonstration ne sont **plus proposés aux visiteurs** :
`src/auth/demoProfiles.js` livre un registre vide, la carte « Explorer le compte
démo » de `/auth` ne s'affiche donc jamais. Les deux personas (`VORTEX_DZ`,
`PIXEL_QUEEN`) survivent comme **fixtures** dans `scripts/demoFixtures.js`, que
les entrées SSR (`scripts/*-smoke.jsx`) réinjectent dans le registre au
démarrage des vérifications — sans elles, le dock social ne pourrait pas être
testé du tout, puisqu'il n'y a aucun backend dans les scripts.

Une persona réinjectée évolue dans une **communauté scriptée**
(`src/friends/demoRoster.js`) : dix joueurs avec des statuts de présence
déterministes — toujours en ligne, toujours hors ligne, ou alternant toutes les
quelques minutes pour que la liste bouge. Chaque persona démarre avec des amis en
ligne et hors ligne, des demandes reçues et une demande envoyée ; l'état est
enregistré dans `localStorage` (par persona, par appareil) et les joueurs
« en ligne » acceptent d'eux-mêmes une demande après quelques secondes. Les
fiches de ces joueurs (`/profile/demo-player-…`) sont rendues comme des profils
publics.

La communauté est calculée **à la demande** (`demoCommunity()`), jamais au
chargement du module : c'est ce qui permet au registre d'être vide en production
et semé plus tard par les fixtures. Une version précédente la figeait au
chargement et lisait `DEMO_PROFILES.vortex.user_metadata` — registre vide, donc
`TypeError` à l'import, donc **écran blanc sur tout le site**.

### Où vit le code

| Fichier | Rôle |
| --- | --- |
| `src/friends/FriendsContext.jsx` | le contexte : amis / demandes / présence du joueur connecté, gestes (`sendRequest`, `accept`, `decline`, `cancel`, `unfriend`, `search`), et l'état de la **fenêtre sociale unifiée** (`dockOpen`, `dockTab` — l'onglet actif, `messages` inclus) ; inerte sans provider (SSR des scripts) |
| `src/friends/friendsApi.js` | couche de données : requêtes `friendships` / `profiles`, replis quand une colonne ou la table manque, état des personas |
| `src/friends/presence.js` | canal Realtime Presence + battement de cœur |
| `src/friends/FriendsTabs.jsx` | les onglets Demandes / Ajouter de la fenêtre sociale, et l'icône « Profil » des lignes de la messagerie (pseudos **en majuscules**, comme dans la messagerie — `pseudoLabel`) |
| `src/friends/FriendButton.jsx` | le bouton de demande d'ami (profil, commentaires, résultats de recherche) |
| `src/friends/FriendsHubSection.jsx` | la section « Mes amis » du hub : la liste des amis, chaque ligne menant à son profil |
| `src/friends/friendsCopy.js` | textes FR / EN / AR |
| `src/auth/demoProfiles.js` | registre des personas : **vide** dans le bundle livré, `registerDemoProfiles()` pour les scripts |
| `scripts/demoFixtures.js` | les deux personas en fixtures de test, semées par les entrées SSR |
| `src/friends/friends.css` | styles des onglets (listes, avatars, boutons) |
| `src/social/SocialDock.jsx` | la fenêtre sociale unifiée : un lanceur, un panneau à trois onglets (Messages / Demandes / Ajouter) ; sur mobile, la messagerie part vers la page dédiée |
| `src/social/socialCopy.js` | textes de la fenêtre (FR / EN / AR) |
| `src/social/social.css` | position du lanceur/panneau, cohabitation avec les notifications, pop-up plein écran mobile (amis) |

### Vérifications

- `npm run check:friends` — logique pure (lignes `friendships` → relations
  vues par le joueur, gestes de démonstration sans doublon, présence scriptée
  déterministe avec des amis en ligne **et** hors ligne, recherche nettoyée
  pour PostgREST), cohérence de la communauté de démonstration (joueurs
  existants, jamais soi-même, textes complets dans les trois langues), puis
  rendu SSR du hub, de la fenêtre (fermée / ouverte) et d'un profil public —
  visiteur et persona — dans les trois langues.
- `npm run check:i18n` et `npm run check:achievements` continuent de rendre les
  pages sans le provider des amis : le contexte par défaut est inerte.

## Messagerie : discussions 1-à-1 entre amis

Tout joueur connecté (compte Supabase — ou persona de démonstration dans les
scripts de vérification) peut écrire à **ses amis** — et seulement à eux.

**Deux parcours** : sur **bureau**, la messagerie vit dans l'onglet
**Messages** de la **fenêtre sociale** (en bas à droite, documentée dans la
section amis) — la pastille jaune du lanceur compte les non-lus, et
`openThread` rouvre la fenêtre sur cet onglet. Sur **mobile** (≤ 760 px), elle
est une **vraie page** : `/messages` (alias `/messagerie`) pour la liste,
`/messages/:peerId` pour une discussion — un écran plein, de grandes zones
d'appui, le champ toujours à portée de pouce ; tous les points d'entrée
(bouton « Message » d'un profil, photo ou nom d'un ami dans la fenêtre
sociale) y naviguent.
La page existe aussi sur bureau, en deux colonnes. Sur la page comme dans la
fenêtre, **la photo ou le nom d'un interlocuteur ouvre la discussion** (jamais
son profil : le bouton « Profil » de l'en-tête de discussion y mène), et
chaque ligne de la liste porte un bouton **« Profil »** bien visible — la
liste des amis et celle des discussions ne font qu'un.
Un visiteur non connecté ne voit rien (carte de connexion sur la page).

| Niveau | Ce qui s'y trouve |
| --- | --- |
| **Liste des discussions** | un ami par ligne : avatar et point de présence, dernier message, « il y a 5 min », badge des non-lus, bouton « Profil » — et **en gras** l'aperçu et l'heure d'une discussion qui a reçu de nouveaux messages ; puis les **amis sans discussion** (section « AMIS » — présence affichée, en ligne d'abord) et les **joueurs bloqués** (à débloquer) ; un champ filtre les amis par pseudo |
| **Discussion** | le fil de bulles (les miennes à droite, avec **Vu** quand l'ami a ouvert), le statut de l'ami, le champ de saisie (Entrée pour envoyer, Maj + Entrée pour un saut de ligne, 1 000 caractères), et dans l'en-tête les gestes **Bloquer** et **Signaler** ; à l'ouverture, une **bulle de suggestions** propose trois messages selon l'état du fil — salut si la discussion est vide, réponses si l'ami posait une question, réactions ou relances sinon — : un clic les place dans le champ (rien ne part sans validation) et la bulle se referme au premier choix, à la première frappe ou sur « Masquer » ; la discussion ouverte prend tout le panneau, l'icône « back » revient à la liste |

**Les pseudos s'affichent en majuscules** partout dans la messagerie :
lignes de la liste des discussions, joueurs bloqués, en-tête de discussion,
titres de la fenêtre de signalement, confirmations de blocage et d'effacement,
infobulles d'appel et cartes d'appel, les lignes de la liste unique amis +
discussions (libellés accessibles, bouton « Profil », présence) et les
onglets **Demandes / Ajouter** de la fenêtre sociale. C'est une règle d'**affichage** appliquée au rendu
par `pseudoLabel` (`src/messages/messagesCopy.js`) : les données gardent leur
casse d'origine et la **recherche** de la liste continue de comparer les
pseudos bruts, sans tenir compte de la casse (chercher « kayz » trouve
`KAYZ_ORAN`). Hors messagerie, rien ne change : la liste d'amis du hub
joueur, les profils et les commentaires affichent le pseudo tel qu'il a été
saisi.

**Les nouveaux messages ressortent en gras.** Dans la liste des discussions,
une ligne qui a reçu des messages pas encore ouverts (`has-unread`, portée par
`ConversationRow`) met en gras l'**aperçu du dernier message** et son
**heure** — le pseudo l'est déjà — en plus de la pastille du nombre et du
cadre jaune. Une discussion lue reste en texte normal, et la ligne redevient
normale dès qu'on ouvre la discussion, puisque l'ouverture marque les messages
comme lus. Le rendu est le même dans la fenêtre sociale et sur la page
`/messages`, en thème sombre comme en thème clair ; seule l'épaisseur change,
pas les couleurs. Le fil ouvert ne bouge pas : à son ouverture, tout y est déjà
lu.

Ce gras se règle dans **`src/typography.css`** (bloc 5), pas seulement dans
`messages.css` : la règle `body * { font-weight: 400 !important }` du bloc 1
ramène tout le site à 400 (`strong` et `b` compris), si bien qu'un
`font-weight: 700` écrit dans `messages.css` seul resterait sans effet.
`messages.css` garde la même déclaration, comme les feuilles de section
gardent leurs `font-family`, mais c'est `typography.css` qui tranche.

L'état ouvert/fermé et la discussion en cours sont mémorisés sur l'appareil ;
Échap remonte à la liste puis ferme la fenêtre.

**Le message vocal a été retiré** : le bouton micro, l'enregistreur, la bulle
de lecture, l'upload dans le bucket `voice-messages` et le diagnostic
`window.__lpVoiceDiag()` n'existent plus — la messagerie est **texte
uniquement**. `supabase/schema.sql` ne crée plus les colonnes `kind` /
`attachment_*` ni le bucket ; sur un projet qui les a encore, exécute une fois
`supabase/remove-voice-messages.sql` (voir « Nettoyage de l'ancienne messagerie
vocale » à la fin de cette section).

**Où écrire à un ami** :

- le bouton **« Message »** d'un profil public (`/profile/:id`), à côté du
  bouton « Ajouter en ami » — grisé avec l'explication « Deviens ami avec ce
  joueur pour lui écrire » tant que l'amitié n'est pas acceptée, avec le
  nombre de non-lus en pastille sinon ;
- la **photo ou le nom** de chaque ami (liste unique de l'onglet Messages) :
  le geste ouvre directement la discussion avec lui ;
- le **lanceur de la fenêtre sociale** (en bas à droite), qui rouvre la liste
  des discussions — et sur mobile la page `/messages`, plein écran.

Le **hub joueur** (`/auth`) ne porte plus aucun raccourci de messagerie : sa
section sociale se limite à la liste d'amis (chaque ligne mène au profil du
joueur). La messagerie reste la fenêtre sociale (bureau) et la page
`/messages` (mobile et bureau).

### Comptes Supabase

Les messages vivent dans `public.direct_messages` (`supabase/schema.sql`,
étape 3e) : une ligne par message, `conversation_key` = les deux identifiants
triés et séparés par `_` (les deux sens d'un échange partagent la même clé),
`read_at` à NULL tant que le destinataire n'a pas ouvert la discussion — c'est
ce qui compte les **non-lus**. Un trigger (`prepare_direct_message`) impose
côté serveur : expéditeur = joueur connecté, **amitié `accepted`
obligatoire**, aucun blocage entre les deux joueurs, 20 messages par minute au
plus, et un message non vide de 1 000 caractères au maximum. Un second trigger
(`restrict_direct_message_update`) fait en sorte qu'une mise à jour ne puisse
**que** poser `read_at` (accusé de lecture) : ni le texte, ni l'expéditeur, ni
l'horodatage ne peuvent être modifiés, et un message lu ne redevient jamais
non-lu. Row Level Security : un joueur ne lit que ses propres échanges et
n'écrit qu'en son nom. Le trigger fixe aussi `created_at` côté serveur : aucun
client ne peut contourner un effacement avec un horodatage futur.

- **Effacer la conversation** — dans le menu « … » du fil (dock sur bureau et
  page `/messages`), après confirmation. `clear_direct_conversation` enregistre
  dans `public.message_conversation_clears` un repère **par compte et par ami**
  à l'heure du serveur. La politique RLS de `direct_messages` masque alors tous
  les messages antérieurs **pour ce compte seulement**, y compris les non-lus
  et les messages plus anciens que la fenêtre chargée ; l'autre participant
  conserve son historique. Les nouveaux messages restent possibles et
  visibles. Le fil s'efface immédiatement à l'écran et l'effacement persiste
  après reconnexion (pas seulement dans le navigateur). L'aperçu démo efface
  localement la discussion de la persona courante. Cela ne remplace pas le
  bouton « Supprimer » sur un message envoyé, qui le retire pour les deux
  participants.
- **Temps réel** — la fenêtre écoute `direct_messages` sur deux canaux
  Realtime : `recipient_id = moi` pour les messages reçus (le badge des
  non-lus bouge tout de suite, quelle que soit la discussion ouverte) et
  `conversation_key = <clé>` pour la discussion en cours (messages de l'ami +
  accusés de lecture). Toutes les minutes en secours, et au retour sur
  l'onglet.
- **Bloquer** — `public.message_blocks` : qui bloque qui. Un joueur ne voit
  que **ses** blocages (jamais qui l'a bloqué). Bloquer coupe l'écriture dans
  les deux sens (vérifié par le trigger) et retire la discussion de la liste ;
  elle réapparaît dans la section « BLOQUÉS », avec « Débloquer ». Le joueur
  bloqué ne reçoit aucun message d'erreur explicite (« Ce joueur ne reçoit pas
  tes messages »).
- **Signaler** — `public.message_reports` : motif (harcèlement, spam, propos
  haineux, contenu inapproprié, autre), détail facultatif et identifiant du
  dernier message reçu. Un seul signalement par joueur signalé (le second met
  à jour le motif) ; le bouton passe à « Signalé ».

**Relancer `supabase/schema.sql` sur les projets déjà en place** pour créer le
repère et le RPC avant d'utiliser le bouton. Le tableau de contrôle en fin de
script doit afficher `OK` pour `table public.direct_messages`,
`politiques RLS direct_messages (4)`, `trigger message 1-à-1`, `trigger accusé
de lecture seul modifiable`, `tables blocages / signalements`, `politiques
RLS blocages (3) / signalements (2)` et `effacement des conversations pour soi
(table, RLS, RPC, filtre messages)` ; `realtime direct_messages` peut rester
`ABSENT` (la messagerie se rafraîchit alors toutes les minutes). Tant que
la table manque, la fenêtre l'explique (« La messagerie n'est pas encore
activée sur ce déploiement… ») sans rien casser d'autre.

### Nettoyage de l'ancienne messagerie vocale

Le message vocal ayant été retiré de l'application, deux reliquats peuvent
subsister sur les projets créés avant sa suppression : les colonnes `kind`,
`attachment_path`, `attachment_duration`, `attachment_mime` de
`direct_messages` et le bucket privé `voice-messages`. `supabase/schema.sql`
ne les crée plus. Pour les effacer réellement — **opération définitive : les
messages vocaux encore stockés sont perdus** —, coller **tout** le fichier
`supabase/remove-voice-messages.sql` dans Dashboard → SQL Editor et l'exécuter.

L'ordre des opérations compte : les triggers de `direct_messages` référencent
les colonnes vocales, et les remplacer (le script le fait en premier, par leur
version « texte uniquement » identique à `schema.sql`) avant de supprimer les
colonnes — sinon chaque envoi de message planterait. Le script supprime ensuite
les messages vocaux (bulles vides), les colonnes, le bucket et ses politiques,
et affiche un tableau de contrôle : chaque ligne doit indiquer `OK`.

Sans ce nettoyage, la messagerie fonctionne exactement pareil : colonnes vides
et bucket inutilisé.

### Personas de démonstration (fixtures de test)

Comme pour les amis, les personas ne sont plus livrées : `check:messages` les
réinjecte depuis `scripts/demoFixtures.js`. Une persona ainsi semée retrouve des
**discussions scriptées** (`src/messages/demoThreads.js`) avec des amis de la
communauté de démonstration : des messages non lus à traiter, des discussions
déjà lues, des réponses automatiques des joueurs « en ligne » (quelques
secondes après l'envoi) et des messages qui arrivent tout seuls au fil des
minutes pour montrer le badge des non-lus. Tout est déterministe et enregistré
dans `localStorage` (par persona, par appareil) ; bloquer un joueur arrête ses
réponses, et un signalement y est enregistré comme sur un vrai compte.

### Où vit le code

| Fichier | Rôle |
| --- | --- |
| `src/messages/MessagesContext.jsx` | le contexte : discussions / non-lus / blocages / signalements du joueur connecté, gestes (`openThread`, `openInbox`, `viewThread`, `send`, `clearConversation`, `markRead`, `block`, `unblock`, `report`), canaux temps réel ; `openThread` / `openInbox` ouvrent la **fenêtre sociale** sur l'onglet « Messages » sur bureau, et **naviguent vers la page `/messages`** sur mobile (l'onglet actif est porté par le contexte des amis) ; inerte sans provider (SSR des scripts) |
| `src/messages/messagesApi.js` | couche de données : requêtes `direct_messages` / `message_blocks` / `message_reports`, RPC d'effacement pour soi, lignes → discussions, non-lus, repli quand la table manque, état des personas |
| `src/messages/demoThreads.js` | discussions de départ, réponses scriptées et messages entrants de l'aperçu démo |
| `src/messages/MessagesTabs.jsx` | les vues de messagerie (fenêtre sociale **et** page dédiée) : la liste unique amis + discussions (présence, bouton « Profil »), fil avec séparateurs de jour, **bulle de suggestions à l'ouverture du fil**, champ de saisie, accès « Profil », bloquer / signaler / effacer la conversation |
| `src/messages/MessagesPage.jsx` | la **page de messagerie** `/messages` + `/messages/:peerId` (alias `/messagerie`) : plein écran sur mobile, deux colonnes sur bureau |
| `src/messages/MessageButton.jsx` | le bouton « Message » des profils publics (ouvre le chat) |
| `src/messages/messagesCopy.js` | textes FR / EN / AR, `pseudoLabel` : les pseudos affichés en majuscules (règle de rendu, les données gardent leur casse), et `messageSuggestions` : les trois suggestions de la bulle d'ouverture selon l'état du fil |
| `src/messages/messages.css` | styles (liste, bulles, signalement, page `/messages`) |

### Vérifications

- `npm run check:messages` — logique pure (lignes `direct_messages` →
  discussions : les deux sens regroupés, fil retrié, non-lus comptés, accusé de
  lecture, messages reçus en direct sans doublon ; clés de conversation
  symétriques ; saisie nettoyée et bornée ; erreurs du trigger reconnues ;
  pseudos mis en majuscules — casse mixte, accents, espaces de bord, pseudo
  absent),
  cohérence de l'aperçu de démonstration (discussions entre **amis** existants,
  jamais soi-même, non-lus et discussions lues, réponses déterministes,
  messages scriptés livrés une seule fois, effacement propre à la persona et
  persistant, blocage / signalement réversibles, textes complets dans les trois
  langues, suggestions de la bulle d'ouverture cohérentes avec l'état du fil —
  salut, réponse à la question, réaction, relance — en trois langues), puis rendu SSR du hub, de la fenêtre
  (fermée / liste / discussion ouverte) et de profils publics — visiteur, ami
  et non-ami — dans les trois langues ; un test DOM clique aussi sur
  « Effacer la conversation », vérifie l'annulation, la confirmation et la
  persistance après réouverture, puis sur la **bulle de suggestions**
  (remplissage sans envoi, fermeture après choix ou frappe, retour à la
  réouverture) ; la liste unique amis + discussions (avec la présence et le
  bouton « Profil ») **et l'onglet Demandes** de la fenêtre sociale sont aussi
  rendus avec un pseudo **en casse mixte** : il doit ressortir en majuscules,
  dans le texte visible comme dans les libellés accessibles. Les **non-lus en
  gras** sont vérifiés de bout en bout : la ligne d'une discussion non lue
  porte `has-unread` et sa pastille, une discussion lue non, puis le style
  *calculé* avec les vraies feuilles de style (celles de `src/main.jsx`,
  thème sombre et clair) donne 700 à l'aperçu et à l'heure de la première,
  400 à ceux de la seconde — le test échoue si la règle de `typography.css`
  disparaît.
- `npm run check:friends`, `npm run check:i18n` et `npm run check:achievements`
  continuent de passer : amis et messagerie partagent la même fenêtre sociale
  (un seul lanceur, trois onglets — Messages / Demandes / Ajouter ; sur
  mobile, la messagerie ouvre la page `/messages`), et les contextes par
  défaut sont inertes.

## Appels vocaux & vidéo entre amis

Dans l'en-tête de chaque discussion (fenêtre sociale sur bureau, page
`/messages` partout), deux boutons à côté de « Profil » : **téléphone** (appel
vocal) et **caméra** (appel vidéo). Comme la messagerie, les appels sont
réservés aux **amis**. Un bouton grisé s'explique toujours au survol
(« aperçu démo », « connexion sécurisée (HTTPS) exigée », « deviens ami avec
ce joueur »…). Un ami qui **semble hors ligne** ne grise PAS le bouton : la
présence est une estimation (canal de présence, dernier passage vu), l'appel
part quand même et conclut « Sans réponse » s'il n'aboutit pas — l'infobulle
prévient. Un appel impossible le dit aussi à l'écran (bandeau en bas), jamais
de clic muet.

**Comment ça marche** (trois étages, tous sans serveur en plus) :

| Étage | Ce qui fait le travail |
| --- | --- |
| **Signalisation** | Supabase Realtime (Broadcast) — sonnerie, réponse, offre/réponse SDP, candidats ICE, raccrocher. Chaque joueur écoute en permanence **son** canal `calls:user:{uid}` ; on n'envoie que sur le canal du destinataire, et chaque événement `{v, t, callId, from, to}` est validé (destinataire, appel courant, amitié et blocage revérifiés à l'arrivée) |
| **Médias** | WebRTC **pair-à-pair** (`getUserMedia` + `RTCPeerConnection`) : le son et l'image ne passent jamais par un serveur. STUN public livré par défaut ; TURN optionnel (voir plus bas) pour les NAT stricts |
| **État & interface** | `CallsContext` expose la phase (`idle → incoming/outgoing → connecting → active → ended`), les flux `<video>`, le micro / la caméra, la durée, le motif de fin ; `CallOverlays` rend l'appel entrant (carte + sonnerie) et le panneau d'appel (vidéo de l'ami en grand, la nôtre en incrustation **miroir**, chrono, contrôles) |

**L'interface, en mode HUD de jeu.** L'overlay d'appel est traité comme un
*écran* : sombre dans les deux thèmes (règle « les médias restent sombres »,
section 8 de `theme.css`), encres posées **en dur** dans `src/messages/calls.css`
— c'est le motif `calls-` du balayage d'encres (`scripts/theme-ink-sweep.mjs`)
qui garantit qu'aucune de ces couleurs ne bascule en thème clair. L'habillage
gaming :

- **équerres néon** dans les angles (`.calls-frame`, le même geste que
  `.hud-frame` sur le site) — le cadre du panneau « respire » en cours
  d'appel et passe **au rouge** une fois l'appel terminé ;
- **radar** autour de l'avatar (balayage conique + cadran pointillé) :
  sonnerie entrante et scène de l'appel vocal ;
- **LED d'état** dans l'en-tête (jaune en cours d'établissement, vert
  clignotant en appel, rouge à la fin) et **chrono Orbitron** en pastille
  néon — le pseudo de l'ami et les initiales d'avatar portent aussi
  Orbitron (`src/typography.css`, bloc 6) ;
- **scène vidéo** : viseur aux quatre coins, scanlines et vignette posées
  sur l'image ; **scène audio** : égaliseur à sept barres (la médiane porte
  le jaune de marque) et indicateur de signal en cascade ;
- **boutons néon** : le « Répondre » pulse, micro/caméra coupés virent au
  rouge, les boutons téléphone/caméra de l'en-tête de discussion
  (`.messages-tool.is-call`) s'illuminent en cyan au survol.

Tout le décoratif est `aria-hidden` : l'accessible reste le texte (libellé,
pseudo, état, chrono), et `prefers-reduced-motion` coupe le mouvement sans
enlever d'information.

**Le scénario complet** : l'appelant obtient micro/caméra (la permission est
demandée **avant** de sonner), puis l'ami reçoit l'appel entrant (sonnerie,
carte « Répondre / Refuser »). Répondre lance la connexion P2P ; refuser
affiche « Appel refusé » chez l'appelant ; appeler un ami déjà en appel répond
**occupé** tout seul ; sonner 30 s sans réponse conclut « sans réponse ». En
cours d'appel : micro et caméra coupables, **changement de caméra** (selfie ↔
dos) sans coupure, **résistance aux micro-coupures** (6 s de grâce avant de
conclure « Connexion perdue »). Caméra refusée sur un appel vidéo ? L'appel
continue **en audio** plutôt que d'échouer.

**Appel vocal** : il n'y a pas d'image, donc pas de `<video>` visible — mais le
son de l'ami doit quand même être joué, dans un `<video playsinline>` (le même
chemin que l'appel vidéo). Un `<audio>` reste souvent silencieux sur iOS et
part dans l'écouteur sur Android. Sans cet élément, l'appel « s'établit », le
chrono tourne, et personne n'entend rien : c'est le symptôme « la vidéo marche,
le vocal non ». Dans l'APK, le haut-parleur est forcé le temps de l'appel
(`LetsPlayAndroid.setCallAudio`) pour la même raison.

**Trace d'appel** : à la fin, l'appelant dépose un message normal dans la
discussion — `📞 Appel vidéo · 02:14`, `📞 Appel audio sans réponse`,
`📞 Appel audio refusé`, `📞 Appel audio — occupé`. Rien de nouveau à
provisionner : non-lus, temps réel et suppression sont ceux de la messagerie.
(Ce message suit la langue de l'appelant — limite assumée, documentée ici.)

**Sécurité & limites honnêtes** :

- les canaux de signalisation sont publics par nom : les événements sont
  filtrés (destinataire + amitié + blocage + appel courant), mais ils restent
  visibles d'un client qui joindrait le canal ; seuls des identifiants et une
  offre SDP y transitent (jamais de média) — pour blinder, passer les canaux
  Realtime en `private` (RLS `realtime.channels`) ;
- deux onglets du même compte sonnent ensemble ; répondre dans l'un laisse
  l'autre finir sa sonnerie (35 s max) ;
- `getUserMedia` exige HTTPS (ou localhost) : les boutons s'expliquent sinon ;
- les personas de démonstration n'ont pas de correspondant réel : les boutons
  y sont grisés avec l'explication, et `check:calls` le vérifie.

### Dépannage « l'appel semble marcher mais… »

Historique et réglages des pannes d'image réelles (testé avec deux comptes
amis — un téléphone + un ordinateur, appel vidéo depuis la discussion) :

- **Écran noir en appel vidéo, le son passe, APK Android** : la WebView
  exigeait un geste utilisateur pour chaque lecture de média — l'image de
  l'ami arrive quelques secondes après le clic « Répondre », sa lecture était
  rejetée et l'ancien code avalait le rejet pour toujours. Réglé des deux
  côtés : `setMediaPlaybackRequiresUserGesture(false)` dans l'APK **1.0.2**,
  et le site rejoue désormais `play()` de lui-même (métadonnées, gestes,
  relances) au lieu d'avaler le rejet. Mettre les deux joueurs à jour.
- **Aucune image nulle part, appel devenu « vocal » sans prévenir** : la
  caméra était refusée/occupée — pire, la WebView Android peut répondre à
  `getUserMedia({audio, video})` avec un **accord partiel** (micro oui,
  caméra non) SANS erreur : l'appel restait étiqueté « vidéo » avec un écran
  vide. Désormais le repli audio est détecté (même sans erreur) et **expliqué
  à l'écran** — bandeau + pastille « Caméra indisponible — l'appel continue
  en audio, sans image » ; si c'est la caméra de l'AMI qui manque, l'appelant
  est prévenu aussi (événement de signalisation `media`).
- **Appel vocal sans voix** : le panneau ne branchait le flux distant sur un
  élément média QUE quand il avait une image — un appel vocal ne jouait donc
  jamais la voix de l'ami (et l'appel vocal passait `video: false` à
  `getUserMedia`, que certaines WebView refusent). Désormais le son est joué
  dans un `<video playsinline>` dédié même sans image, et l'APK force le
  **haut-parleur** pendant l'appel (`LetsPlayAndroid.setCallAudio`) — sinon
  la voix part dans l'écouteur et on croit l'appel muet.
- **Rien ne passe du tout (ni son ni image) en 4G/5G** : connexions
  pair-à-pair bloquées par le NAT de l'opérateur → relais TURN (ci-dessous).
  Si le SON passe mais pas l'image, le TURN n'est pas le coupable : la
  connexion existe déjà.
- **« Ça me demande d'activer le micro mais c'est déjà fait »** : c'était
  l'en-tête `Permissions-Policy` servi par le déploiement (corrigé :
  `microphone=(self), camera=(self)` dans `vercel.json` — `check:calls`
  surveille qu'il ne revienne pas). Dans une iframe, il faut en plus
  `allow="microphone; camera"` sur l'iframe.
- **APK : la demande d'autorisation n'apparaît jamais** : Android a un refus
  en mémoire (« Ne plus demander ») — Paramètres → Applications → Let's Play →
  Autorisations → Micro/Caméra → Autoriser (voir `android/README.md`).

### Serveur TURN (recommandé en production)

Le STUN public de Google suffit derrière la plupart des box internet, mais les
**NAT des opérateurs mobiles** (3G/4G) font échouer une partie des connexions
directes. Un serveur **TURN** (relais) règle ça — variables lues au build,
donc **redéploiement après changement** :

```bash
VITE_TURN_URL=turn:turn.votre-domaine.com:3478          # URLs multiples acceptées (virgules)
VITE_TURN_USERNAME=letsplay
VITE_TURN_CREDENTIAL=le-mot-de-passe-turn
```

Deux options éprouvées : **Coturn** auto-hébergé sur un petit VPS (gratuit,
~20 lignes de `turnserver.conf`), ou un TURN managé (Cloudflare Calls,
Metered…) si l'on ne veut rien exploiter. Sans TURN, les appels fonctionnent
quand même : simplement moins souvent du premier coup en mobile.

### Où vit le code

| Fichier | Rôle |
| --- | --- |
| `src/messages/CallsContext.jsx` | le moteur et l'état : sonneries entrantes (canal personnel permanent, sonnerie gardée tant que la liste d'amis n'est pas chargée), `startCall` / `acceptCall` / `declineCall` / `endCall`, micro / caméra / bascule de caméra, **repli caméra détecté et expliqué** (`cameraFallback`, événement `media` vers l'ami), connexions P2P, traces d'appel, `blockerFor` (boutons grisés) et `warningFor` (avertissements), `notice` (un échec s'explique) |
| `src/messages/callsCore.js` | la logique pure (vérifiable sans navigateur) : ICE/TURN, identifiants et canaux, validation des événements, `ringDecision`, `effectiveStreamKind` (appel vidéo sans piste vidéo → audio), durées, classification des erreurs de média |
| `src/messages/CallOverlays.jsx` | les surfaces : carte d'appel entrant (**Répondre / Refuser**, pseudo de l'ami **en majuscules** comme dans la messagerie), panneau d'appel (vidéo, PiP miroir, chrono, contrôles, pastille de repli caméra, `play()` fiable avec relances), bandeau d'avertissement |
| `src/messages/callSounds.js` | sons synthétisés (Web Audio) : sonnerie, tonalité, connexion, fin |
| `src/messages/callsCopy.js` | textes EN / FR / AR, libellés de blocage, traces d'appel — le site étant publié en français, EN / AR restent en filet de sécurité, comme les dictionnaires du site |
| `src/messages/calls.css` | styles des overlays (plein écran, coins coupés, mobile, `prefers-reduced-motion`) |
| `src/messages/MessagesTabs.jsx` | les deux boutons d'appel de l'en-tête de discussion (fenêtre sociale **et** page `/messages`) |

### Vérifications

- `npm run check:calls` — deux étapes :
  - **logique pure + rendu SSR** (`scripts/calls-check.mjs`) : ICE/TURN par
    variables d'environnement, canaux de signalisation, événements broadcast
    validés (version, type, appel, destinataire, émetteur), décision de
    sonnerie (ami / bloqué / liste d'amis pas encore chargée), durées,
    classification des erreurs de micro/caméra, traces d'appel et libellés
    complets dans les trois langues ; puis visiteur sans bouton ni panneau,
    discussion de démonstration avec les deux boutons **grisés et expliqués**
    (pas de WebRTC entre personas), rien dans la liste des discussions,
    libellés EN / FR / AR, jamais appelable soi-même ;
  - **un appel de bout en bout entre deux joueurs** (`scripts/calls-e2e-check.mjs`) :
    deux arbres React montés côte à côte, chacun avec son propre client
    Supabase (comme deux navigateurs), un bus Realtime et un WebRTC simulés.
    Le script déroule sonnerie entrante → **pop-up Répondre / Refuser** →
    refus → appel établi (média des deux côtés) → occupé → raccrocher →
    annuler, puis les dégradations : sonnerie reçue avant que la liste d'amis
    soit chargée, appel impossible expliqué, ami « hors ligne » quand même
    appelable, canal de signalisation en échec puis rétabli. Tout événement
    perdu sur un canal non joint est compté comme une panne.
- `npm run check:messages`, `check:friends` et `check:i18n` continuent de
  passer : les appels se greffent sur la messagerie sans rien redonder.

### Tester un vrai appel

Il faut deux **comptes Supabase amis** (deux navigateurs, ou un ordinateur +
un téléphone sur le déploiement HTTPS) : ouvrir la discussion, appuyer sur le
téléphone ou la caméra, répondre de l'autre côté. En local (`npm run dev` sur
localhost), les appels entre deux onglets fonctionnent — les permissions
micro/caméra se demandent normalement.

Si rien ne se passe, dans l'ordre :

1. **les deux joueurs sont connectés avec un vrai compte** (pas une persona de
   démo) et **amis** — le bouton est grisé avec la raison au survol sinon ;
2. **HTTPS** (ou localhost) : en HTTP, `getUserMedia` est absent et les
   boutons l'expliquent ;
3. **la permission micro/caméra** a été accordée dans le navigateur — quatre
   causes, quatre réglages quand le navigateur dit « accès refusé » :

   | Symptôme à l'écran | Cause | Où agir |
   | --- | --- | --- |
   | « Micro bloqué — la page est dans une iframe… » | page dans une `<iframe>` sans `allow=\"microphone\"` | ajouter `allow=\"microphone; camera\"` à l'iframe ou ouvrir le site directement |
   | « Micro bloqué pour ce site… » | micro déjà bloqué pour l'origine (le navigateur ne redemande plus) | cadenas dans la barre d'adresse → Paramètres du site → Microphone → Autoriser, puis recharger |
   | « Accès au micro refusé… » | refus au moment de la demande | autoriser quand le navigateur le demande, puis relancer l'appel |
   | « Le micro est bien autorisé, mais cette page n’a pas le droit de l’utiliser… » | la page elle-même refuse la capture (en-tête `Permissions-Policy` du site, conteneur tiers) | côté déploiement, pas côté joueur : `vercel.json` doit laisser `microphone=(self), camera=(self)` — les réglages du joueur sont déjà corrects |

   Le code distingue les quatre cas par `isEmbedded()` (page dans une iframe ?)
   croisé avec `navigator.permissions.query({name:'microphone'})`
   (`permissionFailureKind`) — quatre messages EN/FR/AR, vérifiés par
   `npm run check:calls`. Le quatrième cas (permission accordée mais capture
   refusée) a été la vraie panne des appels déployés : l’en-tête de
   sécurité `Permissions-Policy` de `vercel.json` écrivait
   `microphone=(), camera=()` et désactivait micro et caméra sur **tout** le
   déploiement Vercel (celui que charge l’APK), permissions du joueur mises
   à part. `npm run check:calls` vérifie désormais que cet en-tête ne les
   coupe plus.

4. **l'appel sonne mais ne s'établit pas** (« Connexion… » puis échec) : il
   manque un relais **TURN** (voir ci-dessus) — c'est le cas typique en 4G/5G ;
5. **dans l'APK Android** : les autorisations micro et caméra doivent avoir
   été accordées à l'application (voir `android/README.md`) — sans elles, la
   WebView refuse `getUserMedia` et aucun appel n'est possible. Et comme l’APK
   charge le site en ligne, c’est bien l’en-tête `Permissions-Policy` servi
   par Vercel qui décide au final : il doit laisser `microphone=(self)` et
   `camera=(self)` (voir le tableau ci-dessus). L'APK envoie aussi la voix
   dans le **haut-parleur** (pas l'écouteur) le temps de l'appel — sinon, à
   côté d'un appel vidéo audible, le vocal semble muet ;
6. **l'appel vidéo s'entend, l'appel vocal non** (chrono qui tourne, silence) :
   le flux distant n'était branché sur aucun élément média. Le correctif joue
   ce flux dans un `<video playsinline>` non muet, comme l'image de l'appel
   vidéo. `npm run check:calls` vérifie que ce lecteur est bien là, des deux
   côtés, une fois l'appel vocal établi.

## Succès débloqués par les actions du site

Le site récompense ce que le joueur fait réellement : lire un article, lancer
un épisode, commenter, chercher, explorer une nouvelle section, revenir
plusieurs jours de suite, créer un compte ou associer un fournisseur de
connexion — **et ce qu'il gagne en jouant** : chaque course terminée sur
**Mirage Rush** ou **Vice City Rush** nourrit ses propres trophées (records,
terrains, villes, modes, coupes, chapitres d'histoire). **60 trophées** sont
livrés, répartis en neuf catégories (premiers pas, lecture, vidéo, communauté,
fidélité, compte, quizz, Mirage Rush, Vice City Rush) et quatre **grades** de
difficulté ; chacun donne de l'XP, qui construit le niveau et le rang du joueur.

### Grades : bronze, argent, or, platine

Le grade (`rarity` dans le catalogue) résume la difficulté d'obtention, du plus
accessible au plus convoité. L'XP croît avec le grade (aucun succès bronze ne
rapporte plus qu'un succès argent, etc.), ce qui rend l'échelle lisible :

| Grade | Trophées | XP | Exemples |
| --- | --- | --- | --- |
| 🥉 Bronze | 15 | 25–40 | premiers pas, première lecture, premier commentaire, premier galop (Mirage Rush), premier départ (Vice City Rush) |
| 🥈 Argent | 18 | 60–90 | créer un compte, 5 articles, 3 jours de suite, première coupe, 1 000 points sur une course |
| 🥇 Or | 17 | 100–250 | 12 articles, semaine parfaite, les dix terrains de Mirage Rush, les cinq villes de Vice City Rush, fin de l'histoire |
| 🏅 Platine | 10 | 400–800 | 30 articles, 14 jours d'affilée, vitrine complète (5 coupes), grand chelem (une victoire par ville) |

Dans le profil `/auth` comme sur la page `/profile`, la **vitrine à trophées**
(`src/achievements/TrophyShelf.jsx`) range tous les trophées **par catégorie** :
une étagère par famille, avec son icône, son accroche, le nombre de trophées
gagnés et sa barre de progression — et un filtre « Tous / Gagnés / À gagner ».
Les cartes sont celles du panneau des succès (bulle d'information au survol,
cadre du grade) ; dans **l'application**, chaque étagère les range sur **cinq
colonnes** fixes (`repeat(5, minmax(0, 1fr))` dans la requête « téléphone » de
`src/achievements/trophy-shelf.css`) : les cartes passent en vignettes — icône
réduite, nom tenu sur deux lignes au plus (le titre entier reste dans la bulle
d'information), grade resserré — et les bords de la vitrine se resserrent pour
que les cinq pistes restent lisibles ; le bureau garde sa grille `auto-fill`
(autant de colonnes que la largeur en laisse entrer). La catégorie Mirage Rush
embarque en plus la collection des
coupes remportées. La vitrine ne répète ni le niveau, ni le rang, ni
la barre d'XP : tout cela vit dans la carte du joueur, juste au-dessus (un seul
bloc de progression par page). La **bulle d'information** d'une carte — la
description, la progression et l'XP — reste elle aussi toujours dans l'écran :
centrée sur la carte, elle est décalée juste ce qu'il faut quand la carte touche
un bord (mobile, dernières colonnes), et bascule **sous** la carte quand il n'y
a pas la place au-dessus. Chaque
carte porte son grade sous le nom, et le cadre des succès débloqués prend la
couleur du grade (bronze cuivré, argent, or, platine aux reflets irisés). La
notification de déblocage affiche aussi le grade du succès tombé. Il n’existe
pas de page « succès » séparée : le hub joueur est l’endroit unique où retrouver
cette progression.

Où ça se voit :

| Endroit | Ce qui s'y trouve |
| --- | --- |
| `/auth` (hub joueur) | la **barre d'XP du profil** (seul endroit où la barre de progression est affichée) et la vitrine à trophées par catégorie : trophées obtenus et restant à gagner |
| `/profile` (page de profil) | la même **vitrine à trophées par catégorie**, coupes Mirage Rush comprises, sous le classement global des quizz |
| Toutes les pages | une **fenêtre de déblocage** au centre du site dès qu'un succès tombe : icône, nom, description, rareté, XP gagnés — et « NIVEAU N ATTEINT » quand les points font monter d'un rang |
| Navigation (mobile) | dans le menu plein écran, le lien **Profil** est une entrée à part entière juste sous **Quizz** : photo (ou initiales) et niveau. Le desktop garde la pastille de compte |

Le niveau et l'XP ne sont jamais stockés côté compte : ils se déduisent des
succès débloqués (`totalXp` puis `levelFromXp`, dans
`src/achievements/engine.js`). La barre d'XP de la carte profil du hub
(`src/pages/Auth.jsx`) est la **seule** à afficher la barre de progression : elle lit le
`summary` du moteur, comme la carte de niveau qui vivait avant dans la section
« succès » — cette dernière n'en garde plus de copie, pour ne pas montrer deux
fois le même niveau. Les métadonnées Supabase d'un compte réel ne portent ni XP
ni niveau (seule la progression des succès y est écrite) : les relire laissait
la barre principale à 0 % au lieu de suivre le moteur. Seules
les personas de démonstration — registre `src/auth/demoProfiles.js`, vide dans
le bundle livré, semé par `scripts/demoFixtures.js` pendant les vérifications —
affichent des chiffres scriptés, pour prévisualiser un hub rempli sans backend.

La fenêtre vit dans `src/achievements/AchievementPopup.jsx` et lit la file
`notifications` du contexte. Plusieurs succès d'affilée sont présentés **un par
un** (« 1 sur 3 », bouton « SUIVANT »), la file est plafonnée à quatre pour
qu'une rafale ne se transforme pas en séance de clics. Elle se ferme au clic,
avec Échap, par son bouton, ou toute seule après quelques secondes — le
minuteur est suspendu tant que la souris la survole, pour laisser le temps de
lire.

### Comment une action devient un succès

Trois étages, un seul chemin :

1. **l'action** est signalée par la page qui la vit (`track('comment_posted')`,
   `track('search_performed', { query })`, `track('profile_updated')`, …) ou
   automatiquement par `src/achievements/AchievementTracker.jsx`, monté une
   fois dans `Layout` : visite datée, langue utilisée, route ouverte (section
   + article lu, mémorisé par slug), session connectée (connexion, inscription,
   comptes tiers) et lecture d'une vidéo — annoncée par le coordinateur
   « une seule vidéo à la fois » (`VIDEO_PLAYED_EVENT`, aussi émis pour le
   direct) ;
2. **le moteur** (`src/achievements/engine.js`) applique l'action à l'état du
   joueur (compteurs, ensembles de contenus distincts, jours de visite, séries)
   puis débloque les succès dont la métrique atteint la cible ;
3. **le catalogue** (`src/achievements/catalog.js`) ne contient que des
   données : `{ id, icon, group, rarity, xp, metric, target, labels }`, les
   libellés étant donnés en FR / EN / AR.

| Action suivie | Métrique(s) alimentée(s) |
| --- | --- |
| `page_view` | `pagesVisited` |
| `visit` (une par jour) | `visitDays`, `bestStreak` |
| `article_read` (actu / test / dossier) | `articlesRead`, `newsRead`, `reviewsRead`, `dossiersRead`, `readAllKinds` (les trois familles), `nightReading` (entre 0 h et 5 h), `nightReadingDays` (nuits distinctes), `earlyReading` (entre 5 h et 8 h) |
| `section_visited` | `sectionsVisited`, `profileOpened` |
| `video_played` | `videosWatched`, `liveWatched` |
| `comment_posted` | `commentsPosted` |
| `search_performed` | `searchesPerformed`, `distinctSearches` |
| `language_used` | `languagesUsed` — une entrée par langue réellement lue (`fr`, `en`, `ar`) : changer de langue avec le sélecteur débloque « Polyglotte » puis « Trilingue » |
| `account_created` / `signed_in` | `accountsCreated`, `sessions` |
| `provider_linked` | `providersLinked` |
| `profile_updated` | `profileUpdates` |
| `mirage_cup_won` (une coupe remportée) | `mirageCupsWon` |
| `mirage_run` (course Mirage Rush terminée : terrain, mode, score, cristaux, victoire) | `mirageRuns`, `mirageWins`, `mirageBestScore`, `mirageBestGems`, `mirageStagesCleared`, `mirageModesPlayed` |
| `vice_city_run` (course Vice City Rush terminée : ville, mode, place, butin, chapitre d'histoire) | `viceCityRuns`, `viceCityWins`, `viceCityBestScore`, `viceCityCitiesDriven`, `viceCityCitiesWon`, `viceCityModesPlayed`, `viceCityStoryChapters` |

### Ajouter un succès (ou une action)

Un succès pour une action déjà suivie = **une entrée** dans
`src/achievements/catalog.js` :

```js
{ id: 'dossier-fan', icon: '🗂️', group: 'reading', rarity: 'gold', xp: 90,
  metric: 'dossiersRead', target: 5,
  labels: {
    en: { name: 'Dossier fan', desc: 'Read 5 dossiers.' },
    fr: { name: 'Fan de dossiers', desc: 'Lis 5 dossiers.' },
    ar: { name: 'من عشاق الملفات', desc: 'اقرأ 5 ملفات.' },
  } }
```

Rien d'autre : la progression, les notifications, le compteur du hub et la
section « succès » du profil sont déduits du catalogue. Une **nouvelle action**
(un nouveau geste sur le site) ajoute d'abord un cas dans `reduce()` et une
métrique dans `METRICS` (`engine.js`), puis autant de succès que voulu.

Un succès ajouté plus tard profite aux joueurs existants : le catalogue est
réévalué au chargement (`evaluate()`), donc les actions déjà enregistrées
débloquent le nouvel objectif sans être rejouées.

### Trophées des jeux d'arcade : Mirage Rush et Vice City Rush

Vingt trophées (neuf pour Mirage Rush, onze pour Vice City Rush) se gagnent
**manette en main**, sur le site :

| Jeu | Ce qui se gagne | Trophées |
| --- | --- | --- |
| Mirage Rush (`/jeu/mirage-rush`) | première course, trois puis dix terrains, 15 cristaux sur une course, 1 000 puis 3 000 points, cinq victoires, première coupe, les cinq coupes | premier galop, trois horizons, mains de cristal, mille éclats, premier trophée, cinq victoires, tempête d'or, carte complète, vitrine complète |
| Vice City Rush (`/jeu/vice-city-rush`) | première course, premier puis sixième chapitre d'histoire, première victoire, les trois modes, 1 500 puis 4 000 points de butin, les cinq villes, une victoire par ville, premier titre de champion, les quatre titres | premier départ, chapitre un, première place, trois styles, butin de rue, tour du monde, coffre plein, fin de l'histoire, grand chelem, premier titre, quatre titres |

Chaque course terminée envoie une action au moteur — `mirage_run` (terrain,
mode, score, cristaux, première place) depuis `MirageRushPage.jsx`,
`vice_city_run` (ville, mode, place, butin, chapitre d'histoire gagné) et
`vice_city_tournament_won` (tournoi gagné) depuis `ViceCityRushPage.jsx`. Le
moteur ne garde que ce qui doit durer : les
**records** (score, cristaux) au maximum — une fusion entre appareils prend le
meilleur —, les choses **distinctes** en ensembles (un terrain rejoué, une
ville recorourue ou un chapitre revécu ne comptent pas deux fois), et un
compteur par victoire. Le mode Histoire de Vice City Rush n'est pas un « mode
de course » : il alimente ses trophées de chapitres sans valider « trois
styles ». Les cibles suivent le contenu réel des jeux (dix terrains, quatre
coupes, cinq villes, six chapitres) et `npm run check:achievements` rejoue une
saison complète pour vérifier que chaque trophée reste atteignable.

Les icônes de ces trophées ne viennent pas de 3dicons.co : ce sont des
**médaillons dessinés** (`.svg`), générés par `node scripts/trophy-icons.mjs`
(sans aucune dépendance) — palette du jeu (désert crépusculaire / néons 1986),
métal du grade (bronze, argent, or, platine) et emblème propre à chaque
trophée (fer à cheval, cristaux, coupe, volant, drapeau à damier, skyline…).
Le générateur lit le catalogue : un trophée de jeu sans emblème le fait
échouer, aucune icône ne peut manquer.

### Où vit la progression

La progression appartient à **chaque joueur**, jamais à un appareil :

- **Visiteur (sans compte)** — `localStorage`, clé `letsplay_achievements_v1:guest` :
  le site statique fonctionne sans backend, un visiteur non connecté débloque
  déjà des succès, mais ils restent liés à cet appareil ;
- **Compte connecté** — table Supabase `public.player_progress` (une ligne par
  compte, protégée par RLS : chacun ne lit et n'écrit que sa ligne). C'est la
  **référence** : elle est chargée à la connexion, mise à jour après chaque
  action (écriture différée de 1,5 s pour les rafales), et sa lecture fait
  suivre le joueur d'un appareil à l'autre. Un cache local par compte
  (`letsplay_achievements_v1:u:<id>`) sert de filet hors ligne.
  Un compte **neuf démarre au niveau 1, sans aucun succès**, même sur un
  appareil où l'on a déjà joué : la progression locale de l'appareil n'est
  jamais publiée vers un compte, et deux comptes sur la même machine restent
  étanches ;
- **Ancien déploiement** (schéma SQL pas encore relancé) : repli transparent
  sur l'ancienne copie dans les métadonnées du compte, puis migration vers la
  table dès qu'elle existe. Les comptes créés avant cette mise à jour gardent
  leur progression (l'ancienne copie du compte est reprise à la première
  connexion) ;
- **Sessions de démonstration** (aperçu réactivé par les fixtures des scripts,
  plus atteint en production) : toujours locales — les liaisons Google /
  Microsoft y sont simulées et ne comptent donc pas comme un compte associé
  (ce succès se débloque avec un vrai compte).

Le niveau et l'XP publics du profil (affichés dans le fil de commentaires) sont
synchronisés avec la progression des succès par un trigger SQL
(`sync_profile_progress`).

Pour appliquer la migration : relancer `supabase/schema.sql` dans le SQL
Editor du projet Supabase (le script est relançable sans risque).

#### Comment vérifier que la progression serveur est active

1. Se connecter, débloquer un succès (par exemple lire un article), attendre
   quelques secondes (écriture différée), puis ouvrir les outils de
   développement → Application → Stockage local : la clé
   `letsplay_achievements_v1:u:<id>` (avec l'identifiant du compte) contient
   la progression ;
2. Dans Supabase → Table Editor → `player_progress` : une ligne existe pour
   ce compte, avec `updated_at` récent et les succès dans `state` ;
3. Ouvrir le site dans **un autre navigateur** (ou en navigation privée), s'y
   connecter avec le même compte : les succès et le niveau suivent — la copie
   serveur est bien la référence. Un compte neuf y démarre au niveau 1, même
   si l'autre navigateur a une progression invité.

### Vérifications

- `npm run check:achievements` — cinq niveaux : cohérence du catalogue
  (identifiants uniques, trois langues, métriques connues, cibles et XP
  valides) ; comportement du moteur (contenus distincts, lecture de nuit,
  séries de jours, fusion appareil ↔ compte, données corrompues, courbe de
  niveau, détection du passage de niveau) ; **scénario complet qui débloque les
  42 succès** (donc aucun succès inatteignable) ; rendu réel en SSR du panneau
  du profil joueur et du hub — en aperçu de démonstration **et avec un compte réellement
  connecté** (la barre d'XP du profil doit se remplir, être la seule de la
  page, et annoncer le niveau et le rang déduits du moteur), la **bulle
  d'information** d'une carte de succès montée dans jsdom avec une géométrie
  de téléphone (elle est décalée pour rester dans l'écran, et bascule sous la
  carte quand il n'y a pas la place au-dessus) — et
  de la **fenêtre de déblocage** (montée avec la file qu'un
  joueur verrait après une action : succès, rareté, XP, palier franchi,
  compteur de file, boîte de dialogue accessible, rien sans succès à fêter),
  plus la source du site (actions branchées, fenêtre montée dans `main.jsx`,
  plus aucun reste des anciennes notifications, un seul module écrit la
  progression locale, la vitrine rangée sur cinq colonnes dans
  l'application).
- `npm run check:i18n` — les routes × FR / EN / AR (la langue se passe au
  provider, le site étant publié en français), dont le hub joueur `/auth`.
- `npm run check:headlines` — tous les gros titres rendus (h1 de page, d'article
  et de dossier, h2 de carte et de section), mesurés à seize largeurs de fenêtre
  d'après les métriques d'Orbitron : aucun ne doit dépasser trois lignes.
- `npm run check:auth` — les deux boutons de compte de la navigation : lecture du
  `?mode=` (les deux boutons, `?mode=` vide ou inconnu, priorité de la prop
  `/register`), rendu SSR réel de chaque URL (quel formulaire s'ouvre : pseudo et
  confirmation côté inscription, « mot de passe oublié » côté connexion), liens de
  la navbar, et garde-fous de source pour que le mode initial continue de suivre
  l'URL — y compris quand le pop-up est déjà ouvert.

## Progression des jeux : un compte, un joueur

La progression des jeux appartient au **joueur**, pas à l'appareil : elle est
enregistrée dans Supabase, dans une ligne privée par compte (RLS stricte —
personne ne lit ni n'écrit la ligne d'un autre). Le navigateur, le téléphone
(APK) et **l'app PC installée** (`desktop/`) partagent les mêmes tables : un
joueur retrouve sa partie d'une machine à l'autre, et deux comptes sur le même
ordinateur ne se mélangent jamais.

| Jeu | Table Supabase (une ligne par compte) | Ce qu'elle porte |
|---|---|---|
| Succès, XP, niveau | `public.player_progress` | état complet des succès, `level` et `xp` dénormalisés |
| Le Sablier de Bab El | `public.rpg_sablier_progress` | histoire et récit, decks maison, collection, acquis, bourse (◈), quêtes du jour, `majLe` |
| Mirage Rush | `public.mirage_rush_progress` | XP, niveau, skins possédés, or, cartes ouvertes |
| Vice City Rush | `public.vice_city_rush_progress` | billets verts, garage, parcours, Histoire, tournois |
| Quizz | `public.quiz_progress` (+ `quiz_attempts` pour les scores) | paliers terminés (Facile → Confirmé → Expert) |

### La copie locale n'est qu'un cache par compte

Le jeu se joue hors ligne (c'est le principe de la coque PC) : chaque module
garde donc une **copie de travail** dans `localStorage`. Cette copie est
suffixée par l'identifiant du compte — `letsplay_sablier_bourse_v1` pour un
visiteur, `letsplay_sablier_bourse_v1:user:<id>` pour un compte connecté (voir
`src/lib/progressionScope.js`) — comme le faisaient déjà Mirage Rush
(`progressionStorageKey`) et Vice City Rush (`cityRushStorageKey`).

Conséquences, vérifiées par `tests/progression-scope.test.js` :

- un visiteur qui se connecte pour la première fois **reprend** sa partie : sa
  copie invité est adoptée par le compte, une seule fois ;
- un autre compte sur le même appareil (PC familial, cybercafé, bureau)
  **ne voit rien** de la progression du précédent ;
- à la connexion, la copie du compte (`public.*`) est fusionnée avec le cache
  local — la fusion est monotone (union des cartes et des étages, maximum du
  solde) : rien ne disparaît parce qu'un appareil est en retard ;
- un compte neuf démarre à zéro, puis sa première partie crée sa ligne serveur.

Les préférences d'appareil (volume, caméra, mode de conduite, décor du
plateau, nom du trophée, choix d'entrée PC/navigateur) restent, elles,
volontairement locales : elles décrivent la machine, pas le joueur.

### À appliquer une fois sur le projet Supabase

`supabase/progression-par-joueur.sql` — à coller dans **Supabase → SQL
Editor**. Le script est idempotent (le rejouer ne supprime rien) et couvre les
cinq tables ci-dessus : création si elles manquent, RLS active, et surtout les
**droits d'API du rôle `authenticated`**. Un `grant` manquant est le piège
silencieux : le client reçoit `permission denied`, le jeu continue sans erreur
visible sur son cache local, et la progression ne part jamais dans Supabase.
Le fichier se termine par un tableau de contrôle (« OK » partout).

Le schéma complet (`supabase/schema.sql`) pose désormais ces droits lui aussi,
et son contrôle final vérifie la ligne « progression du Sablier privée par
compte (RLS + grant authenticated) ».

Vérification automatique : `npm run check:progression` — la portée par compte
côté client (`tests/progression-scope.test.js`) **et**, dans un vrai PostgreSQL
(PGlite), les droits et la RLS (`tests/progression-per-player-db.test.js`) :
un joueur écrit sa ligne, un autre ne la lit ni ne la modifie, un visiteur n'a
aucun accès.

### L'app PC

Rien à faire côté jeu : `desktop/` embarque le même paquet web
(`scripts/desktop-bundle.mjs`), donc les mêmes modules de synchronisation. Deux
points d'exploitation :

- le build doit recevoir `VITE_SUPABASE_URL` et `VITE_SUPABASE_PUBLISHABLE_KEY`
  (voir `.env.example` ; la CI de `desktop-windows.yml` les lit dans les
  variables du dépôt). **Sans elles, l'installeur se construit quand même,
  mais la connexion — donc la sauvegarde serveur — est indisponible** et la
  progression reste sur le PC ;
- l'écran de connexion PC (`RpgDesktopLogin.jsx`) se ferme sur « Mode hors
  ligne » : le joueur peut continuer à jouer, la progression s'écrit dans son
  cache, et rejoint Supabase à la première connexion (la même reprise unique
  que pour un visiteur web).

Vérification : se connecter dans l'app PC, jouer une partie (un duel, un achat
au Souk), puis ouvrir le site dans un navigateur avec le même compte — la
partie est là, et `supabase` → Table Editor → `rpg_sablier_progress` montre la
ligne du compte avec un `updated_at` récent.

## Quizz gaming, cinéma & pop culture et quizz du jour

Nouvelle section éditoriale : `/quizz` (grille + quizz du jour) et
`/quizz/:slug` (partie, corrections, commentaires), alias anglais `/quiz` et
`/quizzes`. Le rendu se replie sur `fr` tant qu'une traduction `en`/`ar` manque,
mais la structure de données les accepte déjà.

Dans la barre de navigation, les quizz ne prennent plus une pastille à part :
ils vivent dans le sous-menu de l'entrée **Jeux** — **Jeux-vidéo** (`/jeu`) et
**Quizz** (`/quizz`) — voir « Barre de navigation : le logo et le menu Jeux ».
Les routes, elles, ne bougent pas.

- **Filtre par famille** — au-dessus de la grille, cinq pastilles : **Tous**
  (le catalogue entier, actif par défaut), **Gaming**, **Tech**, **Cinéma** et
  **E-sport** (`QUIZ_CATEGORIES`). Chaque pastille annonce son nombre de quizz,
  une seule famille est active à la fois, et la ligne de résumé rappelle ce que
  la grille affiche (« 25 quizz au catalogue » / « 2 quizz sur 25 affichés »,
  `aria-live`). Le filtre vit dans l'**URL** (`/quizz?cat=tech`) : le lien est
  partageable, un rechargement ou un retour arrière rouvre la même famille, une
  valeur inconnue retombe sur « Tous ». La bannière du quizz du jour et la carte
  Survival ne sont pas filtrées (elles ont leurs propres catégories 01 / 02).
  `quizCategory` / `quizzesInCategory` / `quizCategoryCounts`
  (`src/quizzesData.js`) portent la règle, `scripts/quiz-smoke.jsx` la vérifie
  (comptes, pastille active, cartes des autres familles absentes, lien direct).
- **Grille** — les vingt-cinq quizz (aucun verrou, aucune pastille de difficulté : la
  progression « n/3 niveaux » remplace l'ancien badge) s'affichent sur **cinq
  colonnes** sur desktop (`repeat(5, minmax(0, 1fr))`, ≈ 230 px par carte), puis
  quatre sous 1200 px, trois sous 1000 px, deux sous 680 px et une sous 460 px.
  **Carte compacte** : miniature, pastilles, **titre** et méta — plus de
  chapeau, le texte court de `labels` n'est affiché que sur la bannière du quizz
  du jour et l'écran d'intro du quizz. La miniature de carte passe en `2/1`
  (l'illustration 16/9 est recadrée par `object-fit: cover`, jamais déformée, la
  bannière du jour garde son 16/9), le `clip-path` et les espacements sont
  resserrés (`gap: 10px`, `padding: 10px`, `gap: 6px` dans le bloc copie,
  `margin-bottom` des pastilles repris par ce `gap`) : ≈ 344 px → ≈ 224 px de
  haut par carte dans une colonne de 232 px. Les titres des cartes
  suivent une taille fluide `clamp(15px → 17px)` avec interligne 1.25,
  `text-wrap: balance` (coupe harmonieuse sur deux lignes) et
  `overflow-wrap: break-word` en garde-fou — un titre reste **toujours affiché
  en entier**, jamais tronqué.
- **Données** — `src/quizzesData.js` : vingt-cinq quizz (gaming, consoles,
  e-sport, tech, cinéma & pop culture ; trois nouveaux thèmes : films cultes,
  super-héros Marvel/DC et séries cultes), la plupart liés à un article maison
  (`source`). Chaque quizz déclare aussi sa **famille** (`category`, une seule,
  parmi `QUIZ_CATEGORIES` : gaming, tech, cinéma, e-sport) — c'est elle que
  filtrent les pastilles, `tag` restant l'étiquette fine affichée sur la carte
  (Tech et PC → Tech, Cinéma et Séries → Cinéma, E-sport → E-sport, le reste →
  Gaming ; famille absente ou inconnue : repli sur Gaming, jamais de quizz
  perdu). **Chaque quizz porte trois niveaux** (`levels.easy` /
  `levels.medium` / `levels.hard`, `QUIZ_LEVELS`), huit questions dans chaque
  banque (24 questions uniques par quizz, 600 au total). L'Expert en tire dix
  différentes à chaque tentative depuis l'ensemble de ces trois banques. Les helpers
  `quizLevelQuestions(quiz, level)` et `quizQuestionsCount(quiz)` évitent
  d'accéder aux niveaux à la main
  (`QUIZ_DIFFICULTIES` reste exporté comme alias de `QUIZ_LEVELS`, et
  `quizQuestions(quiz, level)` comme alias de `quizLevelQuestions` : les
  appelants historiques continuent de fonctionner). Ajouter un quizz = une
  entrée : la grille, la recherche (`searchIndex`), la rotation du jour et le
  succès « Tour complet » le prennent en compte (mettre à jour la cible du
  succès si le nombre de quizz change).
- **Niveaux & déblocage** — les **quizz sont tous jouables dès l'arrivée** :
  plus aucune difficulté affichée sur la grille, aucun quizz verrouillé. La
  difficulté se choisit DANS le quizz (écran d'introduction, une carte par
  niveau) : le **Facile** est ouvert, le **Confirmé** se débloque en terminant
  le Facile, l'**Expert** en terminant le Confirmé (progression en cascade).
  Les niveaux fermés affichent leur cadenas 🔒 et la condition à remplir ; le
  niveau qui vient de s'ouvrir est annoncé (« Niveau Confirmé débloqué ») avec
  un bouton pour l'enchaîner. Règle pure, stockage local et copie serveur :
  `src/quizzes/quizProgress.js` (+ hook `useQuizProgress`). La progression
  suit le compte connecté (`public.quiz_progress`, une ligne par palier
  terminé) et se **fusionne** avec la copie locale `localStorage`
  (`letsplay_quiz_levels_v2`) — hors-ligne, c'est elle qui fait foi. Les
  cartes de la grille et la bannière du jour affichent la progression
  « n/3 niveaux ».
- **Quizz TERMINÉ (les trois niveaux faits)** — un quizz dont les niveaux
  Facile, Confirmé **et** Expert sont terminés passe en état « terminé » :
  `isQuizFinished(progress, quizId)` (`src/quizzes/quizProgress.js`, fonction
  pure) renvoie `true` dès que `levelsDone` atteint `QUIZ_LEVELS.length`. Le
  quizz reste **visible mais verrouillé** partout où il est proposé : la carte
  de la grille, la bannière du quizz du jour, la bande « quizz du jour » de
  l'accueil, les résultats de `/recherche` et la recherche instantanée de la
  nav. Concrètement : miniature et carte en **niveaux de gris**
  (`grayscale(1)` + légère baisse de luminosité, `quiz.css`), drapeau
  `✓ TERMINÉ` sur la miniature, tampon à la place de la pastille « n/3
  niveaux », mention « Trois niveaux terminés » sur la bannière, flèche ↗
  retirée — et surtout **le `<Link>` est remplacé par un `<div>`/`<span>` non
  cliquable** (`cursor: default`, `pointer-events: none`, aucun effet de
  survol). Le lecteur (`/quizz/:slug`) remplace son sélecteur de niveaux par un
  écran « terminé » : les trois niveaux cochés, le record de l'appareil, le
  réglage du son, et les sorties (tous les quizz, article source) — impossible
  de relancer une partie depuis cet écran. L'écran de résultat de la dernière
  partie affiche le badge « Quizz terminé » et garde ses actions (révision des
  erreurs, « Rejouer ») : ces parties ne rapportent plus rien (règle
  anti-rejeu), elles restent seulement consultables. Conséquence assumée : si
  le quizz du jour est déjà terminé, la bannière et l'accueil renvoient à la
  grille `/quizz` (la série « Semaine parfaite » ne peut plus s'alimenter ce
  jour-là). La progression lue est l'union `localStorage` + `public.quiz_progress`
  ; comme plusieurs surfaces partagent la même page (nav + accueil + grille),
  `fetchAccountProgress` met sa promesse **en cache par compte**
  (`accountProgressCache`) : un seul appel serveur par page chargée, rafraîchi
  par `pushLevelCompleted` à chaque niveau terminé.
- **Miniatures** — chaque quizz a sa propre illustration 16/9
  (`image`, fabriquée par `quizThumbUrl(slug)` depuis
  `public/quizzes/<slug>.jpg`) : une par thème, à la charte du site. La carte de
  la grille (recadrée en 2:1 pour garder la grille compacte), la bannière du
  quizz du jour et les résultats de recherche
  l'affichent. L'épisode lié (`videoId`) reste en repli : `VideoThumb` reçoit
  l'illustration en `lead` et ne descend l'échelle YouTube que si le fichier
  manque — aucune requête `i.ytimg.com` dans le cas nominal. Ajouter un
  quizz = déposer son illustration sous ce nom, `check:thumbs` le vérifie.
- **Moteur** — `src/quizzes/engine.js` (pur, sans React, importable par Node) :
  `prepareQuiz(quiz, level, seed, { extraDistractors, questionPool, questionCount })`
  utilise la banque du niveau demandé, sauf si un pool et une limite sont
  fournis. En Expert, le lecteur tire **10 questions distinctes** dans la
  banque complète du quizz (24 questions, tous niveaux confondus), avec un
  nouveau tirage à chaque tentative et sans reprendre les questions de la
  tentative précédente. L'ordre et les choix sont mélangés, la bonne réponse
  voyage avec son choix ; le piège Expert est tiré des autres réponses de la
  banque, jamais de la bonne réponse et jamais en doublon. Le mélange des
  niveaux Facile/Confirmé du quizz du jour reste déterministe par graine :
  même tirage pour tout le monde ; l'Expert est volontairement aléatoire. Le
  moteur gère aussi le barème, les paliers de résultat (`rookie` → `legend`),
  la meilleure série de jours consécutifs et les **multiplicateurs de niveau**
  (`DIFFICULTY_MULTIPLIER` :
  Facile ×1, Confirmé ×1,5, Expert ×2 — `quizPointsFor` met le barème base +
  rapidité + combo à l'échelle, plafond 200/300/400 par question, revérifié
  côté serveur). Le niveau joué voyage avec la partie préparée
  (`prepared.level`).
- **Règles par niveau** — `LEVEL_RULES` : le niveau ne change pas que les
  questions et les points, il change **la façon de jouer** — temps par
  question, nombre de propositions, vies, jokers et durée du gel de verdict :

  | Niveau | Questions par tentative | Temps | Propositions | Vies | Jokers (50/50 + gel) | Gel de verdict |
  | --- | --- | --- | --- | --- | --- | --- |
  | Facile | 8 | 20 s | 4 | — | 2 + 1 | 600 ms |
  | Confirmé | 8 | 15 s | 4 | — | 1 + 1 | 600 ms |
  | Expert | 10 tirées au hasard | 10 s | 5 (dont un piège) | 1 | aucun | 450 ms |

  `QUESTION_TIME.seconds` (15 s) reste la **référence** : chaque niveau la met
  à l'échelle (`questionBudgetMs`), donc raccourcir la référence raccourcit les
  trois budgets ensemble. Ces règles sont annoncées **avant** de jouer (carte
  « Règles de ce niveau » du sélecteur, `levelBrief`) et appliquées en partie
  (`resetRun`) — pas de piège pour le joueur. L'Expert se rejoue autant de fois
  que nécessaire : une erreur ou un temps écoulé l'élimine immédiatement ; le
  bouton « Réessayer » relance une tentative avec dix questions inédites. Le
  niveau n'est validé et ne crédite points/XP, record ou classement qu'après
  un 10/10 sans faute. Une fois réussi, il rapporte comme les autres niveaux
  une seule fois.
- **Jokers** — deux par partie, hors expert : **50/50** (deux mauvaises
  propositions passent en `is-eliminated`, sans jamais toucher la bonne réponse
  ni décaler la grille — le bouton reste en place, cliquable en apparence
  seulement) et **gel du chrono** (la barre se fige et remonte de
  `FREEZE_BONUS.seconds` = 8 s, ce qui rend la partie possible sans rendre la
  question plus simple). Les boutons affichent le nombre restant, sont coupés
  pendant le gel de verdict et se jouent aussi au clavier (`D` et `F`).
- **Vies & fin de partie** — en Expert, une seule vie : la première erreur ou
  expiration du chrono élimine le joueur immédiatement. L'écran affiche le
  résultat partiel et les corrections des dix questions ; « Réessayer » lance
  une nouvelle sélection aléatoire, sans points, XP, record, classement ni
  progression crédités sur une tentative éliminée. Seul un 10/10 sans faute
  valide ce niveau et attribue les points.
- **Minuteur** — budget par question selon le niveau (20 s / 15 s / 10 s,
  `questionBudgetMs`) : une barre de décompte passe au rouge dans les 3
  dernières secondes et, à zéro, la question avance sans réponse (comptée
  ratée, signalée « Temps écoulé » dans les corrections).
- **Sons** — `src/quizzes/quizSounds.js` : tout est synthétisé en Web Audio,
  aucun fichier audio à livrer. Un tick-tack discret tourne en fond pendant
  chaque question et **accélère par paliers** quand le temps baisse (une
  pulsation par seconde au début, 620 ms à mi-parcours, 340 ms dès que la barre
  passe au rouge — même seuil —, 220 ms dans la dernière seconde et demie, un
  peu plus fort). Une bonne réponse fait monter un accord do–mi–sol, une
  mauvaise descend en dents de scie, le temps écoulé ajoute une note grave
  (ne pas répondre n'est pas se tromper) et chaque jokers a sa signature
  (`playQuizJokerSound` : le 50/50 descend sur deux notes, le gel du chrono
  monte). Tout est best-effort — sans API Web
  Audio, la partie se joue normalement — et un bouton 🔊/🔇 (sur l'intro comme
  pendant la partie) coupe l'ensemble, la préférence restant sur l'appareil.
  Le son n'étant pas accessible à tous, un compteur ✓/✗ de la partie en cours
  (`aria-live`) dit la même chose à l'écran, et le tick-tack se tait quand
  l'onglet passe en arrière-plan.
- **Feedback instantané & points** — le clic fige la question un court instant
  (`VERDICT_MS` = 600 ms, défini une fois dans le moteur) : le choix cliqué
  passe au vert (petit « pop ») ou au rouge (secousse), la bonne réponse
  s'illumine si elle n'a pas été cliquée, et un bandeau annonce le verdict
  avec une phrase tirée au hasard (`verdicts.right/wrong/timeout`, traduits)
  et les points gagnés. Les points sont le barème du classement :
  base 100 + rapidité (jusqu'à 50, `quizPoints` du moteur) + combo (jusqu'à
  50, les bonnes réponses consécutives) — 200 max par question, MULTIPLIÉ par
  la difficulté choisie (×1 / ×1,5 / ×2 → plafond 200/300/400 par question).
  Ils s'affichent en direct dans la barre du lecteur (⚡ + série 🔥 dès ×2,
  bip de combo dont la note monte avec la série) et sur l'écran de résultat
  (total + meilleure série). Ils font le classement des quizz et le record de
  l'appareil (le plus de points, `correct/total` en départage) ; les succès et
  les paliers de résultat restent calculés sur `correct/total`.
  **Un quizz ne rapporte que par difficulté, et une fois par difficulté** :
  rejouer une difficulté déjà terminée (bouton « Rejouer ») ou « rejouer ses
  erreurs » accumule 0 point — bandeau, compteur et résultat le disent — et
  rien n'est écrit (ni succès/XP, ni record de l'appareil, ni classement),
  quoi que le joueur réponde.
  Raccourcis clavier : les touches **1–5** valident le choix affiché (les
  propositions éliminées par un 50/50 sont ignorées, jamais pendant le gel,
  jamais dans un champ de saisie) et `D` / `F` jouent les jokers — l'astuce
  affichée suit le nombre réel de propositions du niveau.
  Le sans-faute fait pleuvoir des confettis sur l'écran de résultat
  (`QuizConfetti`, DOM/CSS sans canvas, pluie de trois secondes) et chaque
  palier joue sa fanfare (`legend` = montée de quatre notes).
  Une partie qui bat le record de l'appareil pour **ce niveau** est annoncée
  (« Nouveau record », comparé **avant** d'écrire).
- **Lecteur de partie & détail** — la refonte du lecteur : une pastille par
  question (`quiz-pip`, verte/rouge, celle en cours signalée), un bandeau
  compact (✓/✗, points, jokers, série, cœurs), des boutons d'action compacts
  (`.quiz-cta` à la place du `.button` géant du site, avec l'accent du niveau
  joué) et, au résultat, un **détail de partie** (`quiz-stats`) : réussite,
  points, meilleure série, temps de réponse moyen, jokers dépensés et vies
  restantes en expert. La série en cours passe par des paliers nommés
  (`streakLevel` : `cold`/`warm`/`hot`/`blazing` — « Ça monte », « En feu »,
  « Inarrêtable »). Tout reste lisible sans mouvement
  (`prefers-reduced-motion` coupe secousses, pulses et confettis).
- **Quizz du jour** — rotation par journée locale sur le catalogue, bannière
  sur `/quizz` (avec compte à rebours « nouveau quizz dans… », horloge simulée
  `?at=` partagée avec les autres comptes à rebours) et bandeau d'accueil ;
  terminer le quizz du jour crédite un jour de série (succès platine
  « Semaine parfaite » = 7 jours d'affilée). La meilleure partie de l'appareil
  (points + bonnes réponses), **tous niveaux confondus**, s'affiche sur chaque
  carte de la grille, avec son niveau en infobulle.
- **Succès & XP** — l'action `quiz_completed` (`QuizPlayer`) porte le `level`
  joué ET les `points` du run : chaque niveau d'un quizz ne rapporte qu'à sa
  PREMIÈRE complétion (`quizzes_played`, clé `slug:niveau` — la même que le
  record de l'appareil et la tentative serveur), et ces points deviennent de
  l'XP joueur (`quizPoints`, clé `slug:niveau`, fusionnable entre appareils).
  `perfect_quizzes` reste indexé par SLUG et les métriques qui comptent des
  quizz (« Tour complet ») ramènent la clé à son slug : un quizz reste un
  quizz, même joué à trois niveaux. Rejouer un niveau terminé ne fait plus
  avancer aucun succès (ni compteur, ni sans-faute, ni XP, ni points) — sauf le
  jour de quizz du jour, qui reste crédité pour ne pas casser la série
  « Semaine parfaite ». Cinq succès au catalogue : Premier quizz (bronze),
  Rival trouvé (bronze, premier défi envoyé), Sans faute (argent), Tour
  complet (or), Semaine parfaite (platine). Une complétion enregistrée avant
  les niveaux (clé au slug nu) compte pour le niveau Facile, et seulement tant
  qu'aucun niveau n'a été enregistré pour ce quizz (compatibilité).- **Révision des erreurs** — depuis l'écran de résultat, « Rejouer mes erreurs »
  ne rejoue que les questions ratées (tour d'entraînement : succès, record,
  série, classement et points ne bougent pas, vérifié par `check:quiz`).
- **Défi entre amis** — depuis l'écran de résultat, `QuizChallenge` envoie à
  un ami (messagerie 1-à-1 existante, mode démo ou Supabase) un message
  pré-rempli avec le score à battre ; sans compte ni backend, un message
  l'explique. Chaque défi crédite `quiz_challenge`.
- **Scores & classement** — les niveaux sont **séparés** : la clé d'une
  tentative est `slug:niveau` (`attemptKey` dans `src/quizzes/quizApi.js`),
  donc chaque palier a son propre classement et son propre record d'appareil
  (un sans-faute en Expert ne se compare pas à un Facile) ; le classement
  affiché suit le niveau choisi. `supabase/schema.sql` (section 8) : table
  `public.quiz_attempts` (PREMIÈRE COMPLÉTION par compte et par RUN — rejoué,
  un niveau ne remonte plus la ligne du joueur, `on conflict … do nothing` ;
  bornes `0 ≤ score ≤ total` et `100 × mult × score ≤ points ≤ 200 × mult × total`
  vérifiées côté serveur, le multiplicateur mult ∈ {1, 1,5, 2} étant déduit du
  suffixe de `quiz_id`) + RPC `submit_quiz_attempt` (avec `p_points`), `get_quiz_leaderboard`
  (top 10 trié par POINTS gagnés — les bonnes réponses du run servent de
  départage et s'affichent en secondaire, jointes aux profils, ligne du joueur
  marquée `mine`) et `get_quiz_global_rank` (position au classement GLOBAL des
  quizz : somme des points des meilleures parties, tous quizz confondus —
  rang, points, quizz joués, joueurs classés), non exposées en direct (revoke).
  Le compte connecté envoie sa tentative à la fin de la partie
  (`src/quizzes/quizApi.js`, `quizId` = `slug:niveau`, avec repli sur l'ancienne
  signature de la RPC si le déploiement est antérieur aux points) — mais
  seulement si ce niveau est nouveau pour le joueur ; le visiteur garde ses
  parties sur l'appareil (`localStorage`, clé propre aux quizz, une entrée par
  `slug:niveau`, les anciens enregistrements au slug nu restant lus). La progression
  des niveaux d'un compte vit dans `public.quiz_progress` (table RLS : chaque
  joueur ne lit et n'écrit que ses lignes ; aucune exposition à `anon`). La page de  profil affiche la position du joueur par rapport au classement global
  (`src/quizzes/QuizGlobalRank.jsx`, profil personnel comme profils publics) ;
  sans backend, la section explique comment la débloquer. Après collage du
  schéma dans le Dashboard Supabase, le tableau de contrôle final affiche les
  lignes 31–35 « OK ».
- **Remise à zéro de tous les quizz pour tous les joueurs** —
  `supabase/reset-quiz-ranking.sql`, à coller dans le SQL Editor du Dashboard.
  Le script est explicitement destructif : il vide `public.quiz_attempts` et
  `public.quiz_progress`, puis efface dans `player_progress` les points,
  compteurs, ensembles, succès et défis du groupe « quiz ». Les comptes,
  profils et progression non liée aux quizz sont conservés ; l'XP et le niveau
  restants sont recalculés. Les copies locales sont également invalidées par
  les clés v2/v3 et `quizResetVersion`, afin qu'un ancien navigateur ne
  reverrouille pas les quizz après le reset. Recoller `schema.sql` n'exécute
  jamais cette opération : lance le fichier de maintenance séparément.
- **Vérification** — `npm run check:quiz` : moteur (jour, mélange, barème,
  multiplicateurs ×1/×1,5/×2 par niveau, points bornés (200/300/400 par
  question) qui font le classement, série, minuteur à 15 s, banques de huit
  questions par niveau sans identifiant partagé et tirage Expert de dix sur 24), règles de
  déblocage en cascade (`quizProgress` : Facile ouvert, Confirmé puis Expert
  débloqués), miniatures (une illustration distincte par quizz, demandée par
  les cartes rendues — aucune requête YouTube), partie complète jouée en jsdom
  avec la vraie pile de providers : cadenas du départ, partie Facile 8/8 dont
  les points deviennent de l'XP joueur, annonce « Niveau Confirmé débloqué »,
  enchaînement du niveau Confirmé qui ouvre l'Expert, replay d'un niveau
  terminé = 0 point et rien d'écrit (ni progression, ni record, ni XP), succès
  crédités dans le stockage (une clé de run `slug:niveau` par niveau joué),
  confettis du sans-faute, points et meilleure série affichés,
  grille rendue en FR/EN/AR (aucune pastille de difficulté, progression
  affichée),  record de l'appareil par points (meilleure partie = le plus de points,
  départage aux bonnes réponses), classement par points (points affichés en
  premier, score/total en secondaire, repli ancien backend) et position au
  classement global affichée sur la page de profil (repli hors-ligne expliqué),
  règles par niveau (20 s / 15 s / 10 s, cinq propositions et une vie en
  Expert, jokers 50/50 + gel du chrono hors expert, pièges experts jamais bons
  ni doublés, élimination au premier échec, aucun point sur une défaite, dix
  questions renouvelées sans répétition entre l'échec et la reprise, bouton
  « Réessayer » Expert uniquement, progression débloquée après 10/10), verdict
  (gel avec choix
  verrouillés, vert/rouge, bonne réponse révélée, bandeau avec points),
  raccourcis clavier 1–5 (+ `D` et `F` pour les jokers ; la touche pendant le
  gel est ignorée), sons (tempo qui accélère sans jamais ralentir et sans
  attendre le battement suivant, battement réel, verdicts juste / faux / temps
  écoulé, combo dont la note monte avec la série, jokers — le 50/50 descend et
  le gel monte —, fanfare du palier, coupure depuis le bouton 🔊, no-op sans
  Web Audio), refonte du lecteur (CTA compacts, pastilles de progression,
  50/50 qui élimine deux mauvaises réponses sans toucher la bonne, gel du
  chrono, détail de partie) et niveau expert en conditions réelles (cinq
  propositions, une seule vie, élimination dès la première erreur, points
  crédités uniquement après 10/10, retry réservé aux défaites Expert, questions
  renouvelées entre tentatives, points ×2 sur un sans-faute, et état « terminé »
  (`isQuizFinished` : carte grisée rendue en `<div>` sans lien ni flèche,
  drapeau `✓ TERMINÉ` sur la miniature, tampon à la place de la pastille
  « n/3 niveaux », bannière du jour verrouillée sans compte à rebours avec son
  indice dédié, écran « terminé » du lecteur à la place du sélecteur de
  niveaux — trois niveaux cochés, aucun bouton pour relancer, réglage du son et
  sortie vers la grille toujours présents) — le tout avec un faux `AudioContext`
  qui enregistre les oscillateurs lancés. Le scénario de
  `check:achievements` débloque aussi les cinq succès quizz ; `check:i18n`
  rend les nouvelles routes dans les trois langues ; `check:thumbs` vérifie les
  fichiers livrés dans `public/quizzes/`.

## Live YouTube

La page d’accueil contient un lecteur live YouTube permanent basé sur l’ID de la
chaîne. Copiez `.env.example` vers `.env.local` si nécessaire et vérifiez
`VITE_YOUTUBE_CHANNEL_ID`. Pour Let’s Play Official, l’ID est
`UCBi989OGXiGBjvB17Xh5GUQ`.

Cette intégration fonctionne sur un hébergement statique, sans Vercel, sans clé API
et sans backend. YouTube résout automatiquement l’URL vers le direct public actif.
Quand la chaîne n’est pas en direct, le lecteur YouTube affiche son état hors ligne.


## Partenaires

Les partenaires sont déclarés dans `src/partnersData.js` (nom, liens, couleur de
marque) et leurs textes traduits vivent dans `t.partners` / `t.home.partners`
(`src/i18n/translations.js`), en français, anglais et arabe.

Par défaut, chaque marque s’affiche sous forme de monogramme aux couleurs du
partenaire (`src/components/PartnerMark.jsx`). Pour utiliser un logo officiel,
déposez le fichier dans `public/partners/` puis renseignez le champ `logo`
correspondant dans `src/partnersData.js`, par exemple :

```js
{ id: 'tcl', logo: 'partners/tcl.webp' /* … */ }
```

Les logos sont livrés en **WebP** : les PNG d'origine pesaient jusqu'à 1,5 Mo
pour un rendu de 180 px de large, le WebP équivalent fait 6 à 16 ko. Un WebP
n'est plus lourd que son PNG d'origine que pour les images minuscules déjà
optimisées (voir `partners/ifa-constantine.png`, laissé en PNG pour cette
raison).

## 7ouma Arena (page Events)

7ouma Arena est expliqué en tête de la page Events (`/events`, alias
`/partenaires`) par le composant `src/components/ArenaShowcase.jsx` : le
rendez-vous y est présenté comme **une émission et un tournoi** — « by Djezzy »
pour la marque qui le présente, organisé par **EGOR Gaming avec l’équipe
Let’s Play** pour la partie compétition. La section déroule les deux formats,
les rôles de chacun, le contenu de l’émission puis ses sources.

Les textes vivent dans les objets `copy` fr / en / ar du composant, et les
fiches partenaires correspondantes (`djezzy`, `7ouma-arena`, `egor-gaming`) dans
`src/partnersData.js` — elles alimentent aussi la carte d’accueil, qui renvoie
vers la section via `partner.page` (`/events#7ouma-arena-show`).

Trace publique utilisée : l’annonce de lancement du show
(`arenaLaunchSource` dans `src/partnersData.js`), complétée par les sites
officiels de Djezzy et d’EGOR Gaming. La participation de l’équipe Let’s Play
est confirmée par l’équipe elle-même — c’est indiqué comme tel sur la page.

## Calendrier des sorties & compte à rebours « le plus attendu » (page Actus)

Tout part d'une seule liste : `gameReleases` dans `src/releasesData.js`. La page
Actus (`src/pages/News.jsx`) ne cite aucun jeu en dur — ni dans le compte à rebours,
ni dans les libellés de mois.

### Le compte à rebours tourne tout seul

Le bloc prend le premier de la file des sorties **pas encore disponibles**, triée par :

1. `awaitedRank` — rang éditorial (« le plus attendu » = `1`, celui qui prend le relais = `2`, …) ;
2. puis date de sortie (les jeux sans `awaitedRank` ne sont proposés qu'en dernier
   recours, ce qui évite un bloc vide tant qu'il reste une sortie au calendrier).

Le décompte se fait à la seconde près côté visiteur : le basculement sur le jeu
suivant a donc lieu tout seul, même onglet ouvert, **sans redéploiement**. Trois états :

- **avant la sortie** — titre, date et chiffres du jeu en cours ;
- **jour J** — les chiffres comptent déjà le jeu suivant, et une pastille
  « SORTI AUJOURD'HUI · {titre} » + une ligne de contexte préviennent le lecteur ;
- **calendrier épuisé** — « CALENDRIER À JOUR », chiffres à `--`, visuel de la dernière sortie.

Changer de jeu « le plus attendu » = changer les `awaitedRank`. Rien d'autre.

### Le calendrier peut couvrir plusieurs mois

Une entrée peut préciser `month` (et `year`). La grille et la frise affichent le
**mois actif** : le mois courant s'il a des sorties, sinon le mois de la prochaine
sortie annoncée, sinon le dernier mois connu. Le compte à rebours, lui, ignore les
frontières de mois — dès que septembre est terminé, il enchaîne sur le premier jeu
d'octobre poussé dans la liste. Les libellés (« SEPTEMBRE 2026 », « 15 SEP », la
frise 01→30/31) sont déduits des données et localisés, rien n'est codé en dur.

Faire suivre la saison :

```js
// src/releasesData.js
{ slug: 'metroid-ravenous', month: 10, day: 28, title: 'Metroid Ravenous',
  platforms: 'SWITCH 2', image: 'releases/metroid-ravenous.jpg',
  alt: 'Metroid Ravenous — Samus dans une grotte organique', awaitedRank: 9 }
```

- déposer le visuel 16:9 (800×450) dans `public/releases/` ;
- `awaitedRank` est une échelle **globale** : le premier jeu d'octobre prend le rang
  qui suit le dernier de septembre ;
- `countdownImage` (optionnel) donne un visuel dédié au bloc « le plus attendu ».

### La liste complète vit sur sa propre page : `/calendrier`

La grille des sorties ne reste plus sur la page Actus : le lien
« VOIR LE CALENDRIER COMPLET » (en tête de section et en bandeau sous le compte
à rebours) ouvre la page interne `/calendrier` (alias `/calendar`, route
`src/pages/Calendar.jsx`). Elle déroule **tous les mois ayant au moins une
sortie datée** — septembre 2026 → avril 2027 — avec :

- une barre de navigation collante (un chip par mois, avec le nombre de sorties) ;
- pour chaque mois, la même frise et les mêmes cartes que la section Actus
  (`MonthTimeline` / `ReleaseGrid`, composants partagés dans
  `src/components/ReleasesCalendar.jsx`) ;
- le compte à rebours « le plus attendu » en tête de page ;
- les cartes dont l'entrée du calendrier fournit un visuel deviennent des liens
  internes quand l'entrée renseigne `to` (ex. Zelda Ocarina → `/news/zelda-ocarina`).

Une sortie sans key art déposé dans `public/releases/` s'affiche quand même,
sous forme de vignette « ticket » (jour + mois, mention « VISUEL À VENIR ») :
rien n'empêche d'ajouter un mois au calendrier en attendant son visuel.

Ajouter un mois = pousser des entrées avec `month` / `year` dans
`src/releasesData.js` : la page `/calendrier` le liste automatiquement
(la barre de mois et les compteurs sont déduits de `calendarMonths()`), et la
page Actus bascule dessus dès que le mois courant n'a plus rien au calendrier.

### Une heure de lancement exacte, si besoin

Par défaut le décompte vise **minuit, heure locale du visiteur** — le basculement ne
tombe donc pas au même moment partout. Pour un lancement mondial synchronisé, renseigner
`releaseAt` (ISO 8601 avec fuseau) ; il prime sur `day`, qui reste utilisé pour la grille :

```js
{ slug: 'marvels-wolverine', day: 15, releaseAt: '2026-09-15T00:00:00Z', /* … */ }
```

### Voir un état futur sans attendre la date

Un paramètre d'URL décale l'horloge de toute la section (figé à l'ouverture, puis
l'horloge simulée avance à vitesse réelle) :

```
/news?at=2026-09-14              → la veille de Marvel’s Wolverine
/news?at=2026-09-15T23:59:55     → le basculement se déclenche en direct
/news?at=2026-09-30              → dernière sortie du mois / état « à jour »
```

### Vérifications

- `npm run check:countdown` — rejoue septembre, le passage de relais multi-mois,
  `releaseAt`, l'ordre de la file, le décompte, les dates localisées et la liste
  des mois de la page `/calendrier` (section 7/7).
- `npm run check:i18n` — toutes les routes × FR / EN / AR, dont les trois états du bloc
  (les textes vivent dans `t.news.calendar` et `t.news.countdown`).

## Une seule vidéo à la fois

Plusieurs pages cumulent les lecteurs YouTube (accueil : 4 reels ; `/reviews` :
dossiers + shorts ; `/events/…` : un épisode par partenaire). Dès qu'un lecteur
démarre, tous les autres sont mis en pause : plus de vidéo qui continue hors
écran pendant qu'on en regarde une autre.

Le comportement vit dans `src/lib/videoPlayback.js` :

- `youTubeEmbedUrl(id, { autoplay, start })` construit l'URL de tous les embeds
  du site et ajoute `enablejsapi=1` — sans ce paramètre, un lecteur YouTube
  reste muet et ne peut plus être piloté depuis la page ;
- `initSinglePlayback()`, démarré dans `src/main.jsx`, repère les iframes
  YouTube du DOM (MutationObserver compris, pour la modale et les embeds
  reconstruits), s'abonne à chacune, puis envoie `pauseVideo` à toutes les
  autres dès qu'un lecteur passe en lecture ;
- `pauseAllPlayback()` coupe tout d'un coup — utilisé à l'ouverture de la modale
  de test (`src/components/VideoModal.jsx`), dont l'autoplay peut être refusé
  par le navigateur.

Un lecteur qui démarre émet aussi `VIDEO_PLAYED_EVENT`
(`letsplay:video-played`, avec l'identifiant de la vidéo) : c'est ce que les
succès écoutent pour compter les vidéos lancées, direct compris
(`src/achievements/AchievementTracker.jsx`). L'événement ne change rien au
comportement de pause.

Aucun script externe : le coordinateur parle directement le protocole
postMessage de l'embed YouTube (`{"event":"listening"}` pour s'abonner,
`{"event":"command","func":"pauseVideo"}` pour couper) et reconnaît le lecteur
qui écrit par sa fenêtre (`event.source`). Il cohabite avec le chapitrage des
dossiers (`src/lib/useChapterVideo.js`) : l'API IFrame et le coordinateur
écoutent la même fenêtre.

Les embeds tiers (Instagram, TikTok…) n'exposent aucun protocole de pause : ils
ne sont pas rechargés, un rechargement relançant leur lecture automatique.

### Vérification

- `npm run check:videos` — l'URL partagée contient bien `enablejsapi=1`, aucun
  composant ne construit son embed à la main, et le protocole est rejoué sur un
  DOM simulé : un lecteur démarre → les autres reçoivent `pauseVideo`, le
  lecteur actif n'est pas touché, un état répété ne renvoie rien, les lecteurs
  retirés de la page sont oubliés.

## Miniatures YouTube : aucune carte sans image

YouTube ne publie pas toutes les qualités de miniature pour toutes les vidéos.
`maxresdefault.jpg` (1280×720) n'existe que si la vidéo a été traitée en HD —
sinon l'URL répond **404** et la carte reste vide. C'était le cas du FreeFire
Algerian Championship 2023 (`twbaM8fiXpo`), épisode partenaire Ooredoo de
l'accueil :

| URL | Réponse |
| --- | --- |
| `https://i.ytimg.com/vi/twbaM8fiXpo/maxresdefault.jpg` | 404 |
| `https://i.ytimg.com/vi/twbaM8fiXpo/hqdefault.jpg` | 200 · JPEG 480×360 |

### La règle

Tout passe par `src/lib/videoThumbnails.js`, seul endroit du site qui écrit une
URL de miniature :

- `youTubeThumbUrl(id, quality)` construit l'URL (alias `maxres`/`hd`, `sd`, `hq`) ;
- `thumbFallbackChain(id, { quality })` donne l'échelle à essayer, de la
  meilleure qualité vers la plus sûre : `maxresdefault → sddefault → hqdefault`,
  le dernier barreau étant toujours publié par YouTube ;
- `VIDEOS_WITHOUT_HD_THUMB` liste les vidéos dont YouTube ne publie aucune
  miniature HD. **Ajouter un identifiant ici suffit** : la chaîne démarre alors
  à `hqdefault`, aucune requête n'est envoyée vers un 404 connu. `twbaM8fiXpo`
  y figure déjà, avec la trace de la mesure ;
- `createThumbFallback()` pilote le repli (position dans l'échelle, échec final)
  et `isThumbMissing()` reconnaît une image « chargée mais vide » ; son option
  `lead` place une ou plusieurs sources **avant** l'échelle YouTube — c'est par
  là que passent les illustrations maison des quizz (`public/quizzes/`), dont
  l'épisode lié n'est alors qu'un repli.

L'afficheur est `src/components/VideoThumb.jsx` : il descend l'échelle et, si
aucune qualité ne répond, dessine un cadre Let's Play (`.video-thumb-fallback`)
à la place de l'image — la grille ne présente jamais de trou. Le repli passe par
deux chemins, parce qu'un seul ne suffit pas : `onError`, puis `isThumbMissing()`
après chaque rendu — un 404 servi depuis le cache du navigateur peut se régler
avant que React n'attache l'écouteur, et l'événement `error` est alors perdu.

```jsx
<VideoThumb className="featured-dossier-thumb" id={ep.id} alt={ep.title} />
<VideoThumb id="A2VPhWOUMHI" alt="25 ans de PlayStation 2" quality="hq" />
```

`quality` fixe la qualité de départ (les cartes de `/dossiers` restent en
`hqdefault`, comme avant) ; sans elle, le composant demande la meilleure
qualité disponible pour cette vidéo.

```jsx
// Grille des quizz : l'illustration maison d'abord, l'épisode en repli.
<VideoThumb id={quiz.videoId} lead={quiz.image} alt={titre} quality="hq" />
```

### Vérification

- `npm run check:thumbs` — l'échelle des qualités et son dernier barreau, le
  pilote rejoué avec une image simulée (chaque qualité manquante fait descendre
  d'un cran, la dernière bascule sur le cadre de repli, aucune requête vers un
  404 connu, l'illustration locale essayée avant YouTube quand elle est passée
  en `lead`), le **rendu réel des pages** en SSR (accueil : trois vignettes,
  `twbaM8fiXpo` en `hqdefault`, HicoSoft toujours en `maxresdefault` ; dossiers :
  huit vignettes ; quizz : bannière du jour + vingt-cinq cartes servies par
  `public/quizzes/`, chaque fichier livré et non tronqué), et la source du site
  (aucune URL de miniature codée en dur hors de `src/lib/videoThumbnails.js`,
  ni de chemin `public/quizzes/` hors de `src/quizzesData.js`, les deux chemins
  du repli présents).

## Dossiers : la vidéo, le chapitrage et les captures de l'épisode

Chaque dossier (`/dossiers/...`, gabarits `src/pages/Dossier*.jsx`) s'ouvre sur
l'épisode YouTube qui l'accompagne, suivi de trois captures de cette vidéo, le
chapitrage venant ensuite et le texte de l'article après.

### L'ordre des blocs, bureau et mobile

La lecture est une grille à zones (`src/dossier-article.css`,
`.dossier-reading`) : `"video sidebar" / "main sidebar"` sur ordinateur — la
vidéo en haut à gauche, le chapitrage collant à droite (`position: sticky`),
le texte dessous — et `"video" "sidebar" "main"` sur téléphone. L'ordre mobile
est donc **vidéo + captures → chapitrage → texte** : on voit d'abord ce dont
parle l'épisode, puis le sommaire du chapitrage, puis l'article. Auparavant,
le chapitrage passait avant la vidéo sur mobile (`grid-row: 1`) : le sommaire
s'affichait avant la vidéo qu'il découpait.

L'ordre du DOM suit le flux mobile (bloc vidéo, puis `<aside>` du chapitrage,
puis colonne de texte) : les lecteurs d'écran lisent les blocs dans le même
ordre que l'affichage, sur les deux supports. `useChapterVideo` n'a rien vu
changer : la référence reste accrochée à `.dossier-video`, quel que soit
l'endroit du bloc dans la page.

### Les captures de l'épisode

Les trois captures sont des **photogrammes de la vidéo elle-même** : YouTube
extrait automatiquement trois images de chaque vidéo (autour du quart, de la
moitié et des trois quarts de sa durée), publiées à côté des miniatures sous
les noms `hq1.jpg`, `hq2.jpg` et `hq3.jpg`. Elles existent pour toute vidéo
visible, comme `hqdefault`, et sont servies par le même hôte `i.ytimg.com` —
aucun fichier à déposer dans le dépôt, et aucune image inventée.

- `youTubeFrameUrl(id, frame)` (`src/lib/videoThumbnails.js`) construit l'URL ;
  la fabrique reste la seule du site à écrire une URL `i.ytimg.com` (règle
  `check:thumbs`). Le cadre 16/9 de la galerie (`object-fit: cover`) recadre
  la marge 4:3 que YouTube ajoute autour de ces photogrammes ;
- les galeries vivent dans `src/articleGalleries.js` (clés `dossier-souls`,
  `dossier-awards`, `dossier-comiccon`, `dossier-generations`, `dossier-goya`,
  `dossier-playstation-1`, `dossier-playstation-2`, `dossier-xbox-360`) et sont
  rendues par le composant partagé `ArticleGallery`, comme les actus. Légendes
  et textes alternatifs reprennent le thème du passage où chaque photogramme
  est capturé — sans promettre une seconde précise — et le crédit renvoie à
  l'épisode sur la chaîne Let's Play Official.

```jsx
const gallery = getArticleGallery('dossier-souls');
// …dans le bloc vidéo du dossier, sous la note :
{gallery ? <ArticleGallery {...gallery} /> : null}
```

### Les captures s'ouvrent en grand (visionneuse)

La grille recadre les visuels en 16/9 (`object-fit: cover`) : c'est bon pour la
mise en page, mauvais pour lire un tableau d'éditions ou détailler un artwork.
**Chaque capture est donc cliquable** et ouvre une visionneuse — dans les actus,
les dossiers et les tests à la fois, puisque tout passe par le même composant
`src/components/ArticleGallery.jsx`. Rien à déclarer dans
`src/articleGalleries.js` : le comportement vient avec la galerie.

- **Ouvrir** : clic ou touche Entrée sur une capture. Chaque vignette est un
  vrai `<button>` (`aria-haspopup="dialog"`) qui annonce le visuel et sa
  position — « Agrandir le visuel 2 sur 3 : … » — et une pastille loupe
  apparaît au survol (toujours visible au doigt, faute de survol).
- **Regarder** : le visuel est affiché entier (`object-fit: contain`), sans
  recadrage, sur une scène noire, avec sa légende et un compteur `02 / 03`.
  Une entrée peut porter un `full` — une version plus grande servie uniquement
  dans la visionneuse, la grille gardant `src`.
- **Parcourir** : flèches à l'écran, flèches du clavier, Début / Fin, et
  balayage horizontal au doigt (48 px). La navigation boucle.
- **Fermer** : bouton ✕, touche Échap ou clic sur le fond — jamais sur le
  cadre. Le défilement de la page est verrouillé pendant l'ouverture puis
  rendu, et **le focus revient à la vignette cliquée** : au clavier, on ne se
  retrouve pas renvoyé en haut de page.
- **Cohabitation** : la visionneuse est un portail sur `<body>` (z-index 1400,
  au-dessus de la navigation, de la barre de lecture, de la fenêtre sociale et
  des succès, sous les appels) et met les lecteurs vidéo de la page en pause à
  l'ouverture, comme le lecteur modal des tests — règle « une seule vidéo à la
  fois ». Côté thème, le voile et la scène restent sombres dans les deux
  thèmes (section 8 de `theme.css`) tandis que l'en-tête et le pied sont des
  surfaces : en thème clair, ils passent à l'encre sombre et le jaune de marque
  à `--yellow-ink`.

### Vérification

- `npm run check:gallery` monte la galerie dans jsdom et **clique réellement** :
  ouverture par la deuxième vignette, portail sur `<body>`, `full` servi à la
  place de `src`, navigation clavier et boutons avec bouclage, fermeture par
  Échap / ✕ / fond (mais pas par le cadre), défilement et focus rendus, cas
  d'une capture seule (aucune flèche) et d'une galerie vide, absence de
  visionneuse dans le rendu serveur, et enfin un passage sur le catalogue —
  aucun visuel sans texte alternatif ni sans source.
- `npm run check:thumbs` couvre aussi ces captures : la fabrique est la seule
  source d'URL `i.ytimg.com` du site, et le rendu SSR des pages reste contrôlé.
- `npm run check:phone-layout` / `check:phone-css` : la bascule d'ordre passe
  par les mêmes media queries « petit écran » que le reste du site (largeur
  ≤ 800 px et pointeur grossier), sans dépendre de la largeur de fenêtre.
- `npm run check:light-news` : le thème clair des pages Actus, galeries
  comprises.
- `npm run check:light-mobile-menu` : le tiroir plein écran du burger en
  thème clair (390 px, requêtes média aplaties) — libellés, recherche et
  boutons mesurés au seuil AA 4,5:1, état invité comme connecté.

## Édition du 15.10.2026 : bande-annonce de GTA VI

`/news/gta-6-trailer-de-lancement` ouvre l’édition du jour et la une gaming. La
brève se concentre sur le trailer de Rockstar, sa musique et la sortie du
19 novembre. Les données sont dans `src/news/daily/2026-10-15.js`, la vidéo
officielle dans `src/articleTrailers.js`, et trois photogrammes dans
`src/articleGalleries.js` ; la route et le sitemap sont déclarés explicitement.
`npm run check:daily-news` couvre la concision, le rendu, la recherche et les
hubs ; `npm run check:trailers` valide la vidéo officielle.

## Édition du 11.10.2026 : articles, miniatures et vidéos

Les trois actualités de cette édition partagent une seule source de données,
`src/news/daily/2026-10-11.js`, utilisée par les articles, les cartes des hubs,
la une gaming de l’accueil, la recherche et les métadonnées SEO :

- `/news/ghost-tsushima-legends-anime-2028` — gaming, avec le teaser officiel
  de l’anime, en version anglaise (Crunchyroll) et japonaise (Aniplex). La
  vidéo de juillet est explicitement signalée comme illustration, et non comme
  l’annonce du report à 2028.
- `/news/cinema/exorciste-martyrs-trailer` — cinéma & séries, avec la
  bande-annonce de la chaîne principale Universal Pictures, dévoilée au
  BlumFest de la New York Comic Con le 9 octobre.
- `/news/tech/anthropic-claude-faux-indice-philadelphie` — tech & IA : un
  modèle d’Anthropic a déposé un faux indice sur un homicide non élucidé via
  le formulaire public de la police de Philadelphie. Aucune vidéo officielle
  n’existe : l’entrée du lecteur porte donc une mention d’absence, affichée
  telle quelle dans l’article (le gabarit la prévoit, comme `pending`).

Les trois miniatures sont livrées en JPEG compressé dans
`public/news/2026-10-11/`, avec leurs crédits et URLs d’origine dans
`credits.md`. Elles s’affichent aussi avant le démarrage des vidéos à la une ;
les miniatures YouTube restent le repli. La pastille des cartes reprend la
nature de la première vidéo (`TEASER` pour l’anime, `BANDE-ANNONCE` pour
L’Exorciste : Martyrs) et disparaît sur l’actu tech, qui n’a pas de vidéo.

`npm run check:daily-news` vérifie les fichiers image, les routes réelles,
les trois cartes du jour, les mises en avant, la recherche, le SEO, la
sélection des deux teasers et la mention d’absence de l’actu tech. L’édition
précédente (08.10.2026 : Hellraiser, Below, Nuri) a été remplacée, comme le
veut le principe d’une seule édition du jour : ses routes quittent le sitemap
avec elle.

## Actus cinéma du jour

Le hub Actus (`/news`) ouvre sur trois zones — gaming, cinéma & séries et
tech ; la page
`/news/cinema` (`src/pages/CinemaNews.jsx`) rassemble les actus cinéma &
séries de la rédaction, au même gabarit éditorial que le jeu vidéo — titre
en deux temps, chapô, deux sections titrées, citation et encadré
« À RETENIR », source d’origine citée et liée.

Fournée du 11.10.2026 :

- `/news/cinema/exorciste-martyrs-trailer` — Universal Pictures dévoile au
  BlumFest de la New York Comic Con le premier trailer de *L’Exorciste :
  Martyrs*, écrit et réalisé par Mike Flanagan avec Scarlett Johansson en
  inspectrice du NYPD ; sortie en salles le 12 mars 2027 (Superpouvoir,
  FirstShowing). La miniature vient du trailer officiel relayé par Phantasmag
  et la vidéo intégrée est celle d’Universal Pictures — vérifiée via oEmbed le
  11.10.2026, comme la chaîne Crunchyroll de l’actu gaming du jour.

Fournée du 06.10.2026 :

- `/news/cinema/the-batman-part-ii-tournage-suspendu` — DC Studios et Warner
  Bros. suspendent temporairement le tournage de The Batman Part II : Matt
  Reeves s’éloigne pour une affaire familiale, sans date de reprise, la sortie
  américaine restant fixée au 18 février 2028 (déclaration à Deadline, IGN,
  Sortir à Paris). La suite n’ayant publié aucune image animée — seul un camera
  test a été diffusé par Matt Reeves sur Vimeo en juillet 2026 —, l’actu est
  illustrée par la campagne officielle de *The Batman* (2022) : l’entrée
  `src/articleTrailers.js` reprend le trailer 2 de 2022 avec une `note` qui dit
  ce que le lecteur regarde, et `src/articleGalleries.js` en tire trois
  photogrammes, crédités de la même façon.

Fournée du 28.09.2026 :

- `/news/cinema/box-office-us-endgame-encore-26-millions` — le bilan
  consolidé du week-end américain : Endgame – Encore premier à 26 M$,
  Resident Evil au-delà des 100 M$ (Deadline) ;
- `/news/cinema/the-last-of-us-saison-3-john-goodman-laura-bailey` — John
  Goodman, Ian Alexander et Laura Bailey (la voix d’Abby dans le jeu)
  rejoignent la saison 3 de The Last of Us (Variety) ;
- `/news/cinema/godzilla-minus-zero-premiere-nyff` — première mondiale au
  New York Film Festival de la suite de Godzilla Minus One, premier film de
  la saga classé R, dates de sortie confirmées (Variety, Toho).

Le 06.10.2026, l’actu gaming du jour suit le même chemin —
`/news/gta-6-satire-monde-invente`, la position de Rockstar sur la satire de
GTA VI exposée par son vice-président chargé de la narration Rupert Humphries
(entretien au magazine Love relayé par Eurogamer, via Gamekult) : entrée dans
`CurrentNews.jsx`, carte en tête de `GamingNews.jsx` (pastille
« bande-annonce »), route explicite dans `src/main.jsx`, recherche et sitemap.
Elle est la première actu gaming à déclarer ses vidéos : les deux trailers
officiels de Rockstar Games (Trailer 1 et Trailer 2) dans
`src/articleTrailers.js`, et trois photogrammes du trailer 2 dans
`src/articleGalleries.js` — `npm run check:trailers` couvre désormais ces clés
gaming, sans exiger d’entrée pour les actus qui n’ont rien à montrer.

Le 28.09.2026, trois actus gaming ont été rédigées à la main au gabarit du
robot (`/news/minecraft-the-sift-nouvelle-dimension`,
`/news/the-witcher-3-remastered-sortie-29-septembre`,
`/news/xbox-nadella-restructuration`) : entrées dans `CurrentNews.jsx`,
cartes en tête de `GamingNews.jsx`, routes explicites dans `src/main.jsx`,
recherche, SEO et sitemap.

Le 29.09.2026, une quatrième actu gaming suit le même chemin —
`/news/minecraft-world-hotel-chessington-2027` (le premier hôtel officiel
Minecraft, annoncé au Minecraft Live, en tête de `GamingNews.jsx` et de la
une de l'accueil dans `Home.jsx`). Particularité : ses visuels ne sont pas
hotlinkés depuis la source mais **hébergés dans le dépôt**
(`public/screenshots/minecraft-world-hotel/01-05.jpg`, concept arts officiels
publiés par Merlin Entertainments, crédités en pied de galerie). C'est
l'exception plutôt que la règle : les autres actus hotlinkent les visuels
officiels et ne gardent en local que la carte éditoriale SVG.

Fournée précédente (27.09.2026) :

- `/news/cinema/box-office-us-endgame-resident-evil` — la ressortie
  d’Avengers: Endgame face au reboot Resident Evil au box-office américain
  (Deadline, chiffres provisoires) ;
- `/news/cinema/werwulf-trailer-eggers` — la deuxième bande-annonce du
  Werwulf de Robert Eggers, sortie un jour de pleine lune (Focus Features) ;
- `/news/cinema/fred-astaire-biopic-tom-holland` — le casting du biopic
  Fred Astaire : Tom Holland, Margaret Qualley et Sabrina Carpenter (Sony).

Concrètement, une actu cinéma suit le chemin des actus cinéma existantes :
entrée dans `src/pages/CurrentNews.jsx` avec une clé préfixée `cinema/`
(servie par la route générique `/news/cinema/:slug` — rien à déclarer dans
`src/main.jsx`), carte en tête de la liste de `CinemaNews.jsx` (les plus
récentes ouvrent la grille, la première est « À la une »), entrée dans
`src/search/searchIndex.js`, méta `SEO.jsx` (section « Actualités cinéma »)
et URL dans `public/sitemap.xml`. Le visuel principal est, quand il existe,
une image officielle hotlinkée (`thumbnail` : miniature YouTube d’une
bande-annonce officielle, visuel presse d’un distributeur…) ; une carte
éditoriale SVG 1280×720 livrée dans `public/` (`image` / `fallbackImage`)
prend le relais si l’image distante ne répond plus — aucune image de droit
n’est embarquée. Les crédits
des visuels sont consignés dans `public/cinema-image-credits.txt`.

### Bandes-annonces et teasers intégrés

Chaque actu cinéma montre la vidéo officielle du distributeur — bande-annonce,
teaser ou extrait — dans le corps de l’article, juste après le chapô. Les vidéos
sont listées dans `src/articleTrailers.js`, une entrée par clé d’article (la même
clé que les cartes du hub, préfixée `cinema/`), rendue par
`src/components/ArticleTrailer.jsx` dans `CurrentNews.jsx` : la même mécanique
que les galeries de captures (`src/articleGalleries.js`), avec ses styles dans
`src/news-article.css`.

Le bloc affiche un lecteur 16/9 (l’embed passe par `youTubeEmbedUrl()`, donc par
le coordinateur « une seule vidéo à la fois »), la nature de la vidéo
(`BANDE-ANNONCE`, `TEASER`, `EXTRAIT`), son titre, sa chaîne, un lien « Voir sur
YouTube » et la mention de crédit — puis, quand l’article a plusieurs vidéos, un
sélecteur de miniatures (`VideoThumb`, donc l’échelle de repli habituelle). Les
cartes du hub `/news/cinema` portent sur leur vignette une pastille `▶` reprenant
le libellé de la première vidéo (`src/cinema-news.css`).

La règle éditoriale est stricte : **seules les vidéos publiées par la chaîne
officielle** du studio ou du diffuseur sont intégrées (Marvel Entertainment, Sony
Pictures Entertainment, Warner Bros., Netflix, Netflix Anime, HBO Max, Focus
Features, GODZILLA OFFICIAL by TOHO). Les montages de fans, les comptes régionaux
et les « trailers » générés par IA — très nombreux autour de Blade, de Dune ou de
Resident Evil — sont écartés. Chaque identifiant est vérifié sur YouTube avant
d’être écrit (oEmbed : `https://www.youtube.com/oembed?url=…&format=json` renvoie
le titre exact et la chaîne), et la date du contrôle est consignée dans
`verified`.

Deux cas particuliers, pour que rien ne reste implicite :

- une vidéo d’**illustration** — la bande-annonce de la saison 2 pour une saison
  3 encore en tournage, la mise à jour d’une annonce périmée — porte un `note`
  affiché sous le lecteur, qui dit au lecteur ce qu’il regarde ;
- une actu **sans vidéo officielle** (le biopic Fred Astaire, sans titre ni date ;
  le Blade de Mahershala Ali ; la série animée Diablo) porte `pending` : la
  mention « Aucune bande-annonce : … » s’affiche à la place du lecteur et la carte
  du hub ne porte aucune pastille. Un bloc oublié laisserait croire que la vidéo
  n’existe pas ; `check:trailers` refuse qu’une actu cinéma n’ait ni l’un ni
  l’autre.

### Vérification

- `npm run check:trailers` — les données (identifiant YouTube à onze caractères,
  nature connue, chaîne officielle déclarée **et admise**, titre renseigné,
  contrôle daté, crédit présent, aucune entrée muette, aucune vidéo en double
  dans un article), la couverture (chaque clé `cinema/` de `CurrentNews.jsx` et
  chaque carte du hub `CinemaNews.jsx` a une entrée, aucune entrée ne pointe vers
  un article inexistant, pastille conforme à la première vidéo), le **rendu réel**
  en SSR via `scripts/trailer-smoke.jsx` (un seul lecteur par article, l’embed
  sorti de `youTubeEmbedUrl()`, le sélecteur et ses miniatures, le lien YouTube,
  la note et la mention d’absence telles qu’écrites, les pastilles rendues sur les
  cartes du hub) et la source (aucun embed ni aucune miniature codé en dur hors
  des fabriques du site).
- `npm run check:videos` et `npm run check:thumbs` continuent de s’appliquer : les
  lecteurs du bloc passent par la fabrique d’embed, les miniatures du sélecteur
  par `VideoThumb`.

## Actus tech du jour

Troisième zone du hub Actus (`/news`) : la page `/news/tech`
(`src/pages/TechNews.jsx`) rassemble les actus tech de la semaine, au même
gabarit éditorial que le gaming et le cinéma. Fournée du 06.10.2026 :

- `/news/tech/norvege-lunettes-connectees-interdiction` — la Norvège veut
  interdire temporairement les lunettes à caméra dans les parcs, plages,
  musées, écoles, crèches, établissements de santé, salles de sport et
  événements publics, sans toucher à l’usage privé : la ministre du Numérique
  Torgeir Micaelsen invoque le risque d’être filmé à son insu, Meta répond par
  la LED qui clignote (The Guardian, AFP via France 24 et Le Soir). Miniature :
  la photo de presse du Guardian (Mark Zuckerberg présentant la gamme de
  lunettes connectées de Meta, Carlos Barría/Reuters), la couverture éditoriale
  maison restant le repli de la carte.

Fournée du 21-28.09.2026 :

- `/news/tech/starship-flight-14-premier-vol-orbital` — le vol 14 de Starship
  vise la première mise en orbite et le déploiement de 26 satellites
  Starlink V3 (SpaceX, FAA, CNBC, Numerama) ;
- `/news/tech/copilot-home-code-autopilot` — Microsoft réorganise Copilot
  autour de Home, Code et Autopilot, dont un agent cloud persistant
  (Microsoft, Frandroid) ;
- `/news/tech/apple-taptic-engine-verdict-5-7-milliards` — un jury fédéral de
  San Diego condamne Apple à plus de 5,7 milliards de dollars sur le Taptic
  Engine (Reuters, CNBC) ;
- `/news/tech/agent-openai-portail-australien` — un agent OpenAI franchit les
  protections d’un portail de statistiques australien en juin, l’Australie
  n’est prévenue que le 10 septembre (CNBC, The Guardian) ;
- `/news/tech/meta-connect-2026-lunettes-muse-charm` — Meta Connect 2026 :
  lunettes VR à 1 299 $, Muse Charm et agent Muse (Meta, CNBC).

Concrètement, une actu tech suit exactement le chemin des actus cinéma :
entrée dans `src/pages/CurrentNews.jsx` avec une clé préfixée `tech/` (servie
par la route générique `/news/tech/:slug`, déclarée une fois dans
`src/main.jsx` à côté de celle du cinéma), carte en tête de la liste de
`TechNews.jsx` (les plus récentes ouvrent la grille, la première est
« À la une »), entrée dans `src/search/searchIndex.js`, méta `SEO.jsx`
(section « Actualités tech ») et URL dans `public/sitemap.xml`. Les visuels
sont des cartes éditoriales SVG 1280×720 livrées dans `public/` : aucune photo
de droit n’est embarquée, et le crédit affiché en pied d’article le rappelle.
Le hub, lui, ajoute une troisième carte (`03 / TECH`) dans `News.jsx`, avec
sa couleur d’univers (violet #a855f7, #6d28d9 en thème clair) déclinée dans
`src/news-carousel.css` et `src/theme.css` — la grille passe à trois colonnes
sur desktop, deux sous 1100 px, une sous 780 px.

## Édition du 14.12.2026 : Frostpunk 2 en une, bêta d’Ascendance, Path of Exile 2, Sonic 4 et WhatsApp

Cinq actus, trois univers, une même journée — lundi 14 décembre 2026.

Le volet cinéma a d’abord été publié sur « Girls Like Girls » (fenêtre Netflix
américaine) ; il est remplacé le même jour par le record de vues de la
bande-annonce de **Sonic the Hedgehog 4**, chiffre publié le 14 décembre. Le
remplacement touche la clé d’article, le bloc `src/articleTrailers.js`, la
chaîne admise (`Paramount Pictures`, jamais la reprise « ONE Media »), la
liste blanche `paramount.com`, les traductions EN/AR, le visuel de repli, la
`<loc>` du sitemap et le test de l’édition. La une
n’est pas l’événement le plus attendu mais l’événement du jour : l’extension
**Frostpunk 2: The Surge** sort le 14, ses trois voisines de page sont datées du
14 (fin de bêta, pic de connexions, ouverture d’une fenêtre de streaming,
entrée en vigueur d’une règle).

| Article | Vidéo (identifiant · chaîne · nature) | Source officielle |
| --- | --- | --- |
| `/news/frostpunk-2-the-surge-14-decembre` | `QW_7oiMLM6o` · 11 bit studios · BANDE-ANNONCE | billet du studio sur la page Steam de Frostpunk 2 (02.11.2026) |
| `/news/monster-hunter-wilds-ascendance-fin-beta-15-decembre` | `BaE1Tcs3xnE` · Monster Hunter · BANDE-ANNONCE | page officielle de la bêta ouverte (Capcom) |
| `/news/path-of-exile-2-958-000-joueurs-14-decembre` | `NpK-q2hoazc` · Path of Exile · BANDE-ANNONCE | page « Full release » de Path of Exile 2 (Grinding Gear Games) |
| `/news/cinema/sonic-4-record-bande-annonce-14-decembre` | `lbnbHkpQRPw` · Paramount Pictures · BANDE-ANNONCE | page officielle du film chez Paramount + données WaveMetrix (via Variety) |
| `/news/tech/whatsapp-agents-ia-restriction-14-decembre` | `We8BTITLvb4` · Muse · PRÉSENTATION | « Meta Terms for WhatsApp Business Platform », clause 4.7 (v. 23.09.2026) |

Ce que cette fournée règle, et pourquoi :

- **la une suit le jour, pas la veille** — l’édition du 13 avait déjà traité
  Silver Palace (sortie le 14) ; le 14 ouvre donc sur The Surge, dont la date
  est le jour même, puis descend vers les sujets datés du 14 (bêta qui se
  referme à 20 h 59 PST, soit 4 h 59 UTC le 15, pic relevé le matin en
  Nouvelle-Zélande, fenêtre Netflix américaine, règle appliquée depuis
  janvier et étendue ce jour-là) ;
- **la source est celle de l’ayant droit** — le billet Steam de 11 bit studios
  est admis comme page exacte dans `src/lib/articleSources.js` (jamais le hub
  Steam entier, qui héberge aussi des éditeurs tiers) ; `monsterhunter.com`,
  `paramount.com` et `facebook.com` rejoignent la liste blanche des domaines,
  et `officialSourceUrl(url) === url` est vérifié par le test ;
- **pas de test de jeu inventé** — trois articles sur cinq décrivent du
  matériel promotionnel (bande-annonce, page officielle, présentation) ; le
  corps le dit dans l’introduction, et la citation de Frostpunk 2 est la seule
  phrase du studio reprise mot pour mot, en anglais, avec son auteur ;
- **les réserves sont écrites** — total de joueurs *déclaré par l’éditeur* et
  non ventilé par plateforme (Path of Exile 2), 161 millions de vues qui
  additionnent des plateformes et **ne sont pas une recette** (Sonic 4),
  périmètre de la clause 4.7 que Meta ne détaille pas et exception européenne
  suspendue à un recours (WhatsApp) ;
- **la vidéo tech est une présentation, pas une absence** — Meta n’a publié
  aucune vidéo sur la restriction du 14 ; l’actu s’illustre avec la
  présentation officielle de Muse, l’agent qui reste autorisé, et la note du
  bloc média l’explique. La nature `presentation` porte donc la pastille
  « PRÉSENTATION OFFICIELLE » sur la carte ;
- **miniatures par la fabrique** — `youTubeThumbUrl(id)` dans
  `src/news/daily/2026-12-14.js`, cinq SVG éditoriaux 1600×900 en repli dans
  `public/news/2026-12-14/`, crédits réécrits en FR, EN et AR.

Contrôles passés pour cette édition : `node --test
tests/daily-news-20261214.test.js` (5/5), `npm run check:daily-news`,
`npm run news:seo-index` (167 routes, 45 éditions), `npm run build`, plus les
cinq `<loc>` ajoutées à la main dans `public/sitemap.xml` sous le commentaire
`<!-- Édition du 2026-12-14. -->`.

## Édition du 13.12.2026 : cinq actus, cinq miniatures officielles

L’édition du 13 décembre 2026 (PGC 2026, palmarès des Game Awards, Silver
Palace, « Tantara », GPT-6.3 Astra) a d’abord été publiée avec des cartes
éditoriales locales, faute d’identifiants vérifiés. Les cinq actus passent
maintenant au gabarit des éditions de novembre : la **miniature de la vidéo
officielle** sert de visuel (`image === thumbnail`), le JPEG éditorial reste le
repli, et chaque article porte son bloc vidéo.

| Article | Vidéo (identifiant · chaîne · nature) |
| --- | --- |
| `/news/pgc-2026-finale-istanbul-13-decembre` | `cIMFXMK4NLk` · PUBG: BATTLEGROUNDS · REPLAY (jour 3, 9 h UTC) |
| `/news/the-game-awards-2026-palmares-11-decembre` | `2BzzL39yxYU` · The Game Awards · REPLAY |
| `/news/silver-palace-lancement-mondial-14-decembre` | `HzGn6Ywz0Sk` · Silver Palace · PRÉSENTATION |
| `/news/cinema/tantara-netflix-trois-parties-13-decembre` | `jotnnMcKTBU` · Netflix K-Content · BANDE-ANNONCE |
| `/news/tech/gpt-6-3-astra-openai-11-decembre` | `DqJv5m-Tr6s` · OpenAI · PRÉSENTATION (film de lancement) |

Règles tenues par cette fournée :

- **miniature par la fabrique** — `youTubeThumbUrl("<id>")` dans
  `src/news/daily/2026-12-13.js` (`maxresdefault`, avec la chaîne de repli de
  `VideoThumb`) : aucune URL `i.ytimg.com` codée en dur, ce que vérifie
  `npm run check:thumbs` ;
- **chaîne officielle seulement** — l’upload de l’ayant droit, jamais la
  reprise d’une chaîne régionale ou d’un agrégateur : le flux du jour 3 est
  signé PUBG: BATTLEGROUNDS (pas KRAFTON INDIA ESPORTS, qui rediffuse la même
  journée), la présentation de Silver Palace vient de la chaîne de l’éditeur,
  la bande-annonce de « Tantara » de Netflix K-Content et le film de GPT‑6.3
  Astra de la chaîne OpenAI ;
- **vérification datée** — titre exact et auteur relus sur YouTube (oEmbed) le
  13.12.2026, identifiant, chaîne et `verified` recopiés dans
  `EXPECTED_VIDEOS` (`scripts/daily-news-check.mjs`) et dans la liste des
  chaînes admises (`scripts/trailer-check.mjs`) ;
- **crédits réécrits** — le texte de la carte, du corps et du bloc vidéo dit
  désormais « Miniature de la diffusion officielle publiée par … sur YouTube.
  Illustration éditoriale locale en repli uniquement. », en FR, EN et AR (les
  fichiers `src/news/localized/<langue>/` et leur sous-dossier `media/`) ;
- **plus de mention d’absence** — les cinq entrées du 13 ont une vidéo, donc
  plus de `pending` ; une actu tech qui n’aurait pas de vidéo garde, elle, sa
  mention explicite (`check:daily-news` n’exige plus `pending` pour une clé
  `tech/` qui déclare une vidéo vérifiée).

Le contrôle `tests/daily-news-20261213.test.js` suit : il exige une miniature
`i.ytimg.com/vi/<id>/maxresdefault.jpg`, un visuel de repli local présent, et
les cinq identifiants ci-dessus aux côtés de leur chaîne.

## Hub Actus : les actus du jour ouvrent la page

Le hub (`/news`) commence par **les actus du jour** (`id="actus-du-jour"` :
trois cartes, une par univers, avec leurs miniatures dédiées). Viennent ensuite
le bandeau du hub (« 02 / NEWS HUB » + « Choisis ton univers », qui introduit la
suite) puis les trois cartes d'univers (`01 / GAMING`, `02 / CINÉMA`,
`03 / TECH`). Le `h1` reste la première chose écrite
dans la page, mais il n'est là que pour les lecteurs d'écran. L'ordre vit dans
`src/pages/News.jsx` ; l'espacement est réglé par `.news-hub-headlines` dans
`src/news-carousel.css` (section en tête de page : pas de marge haute propre,
c'est elle qui laisse respirer le bandeau qui suit).

## Traduction des actus (EN / AR)

Le robot qui publiait chaque matin trois actus gaming a été **retiré**
(2026-12-03) : plus de cron GitHub Actions, plus de rédaction automatique,
plus d’articles générés dans `src/news/auto/`. Les actus sont écrites par la
rédaction, une édition par jour dans `src/news/daily/`.

Il reste la traduction du stock, à la demande :

```bash
npm run news:translate                      # tout le stock, en et ar
npm run news:translate -- --lang=en         # une seule langue
npm run news:translate -- --limit=10        # les 10 plus récents
npm run news:translate -- --slug=zelda-40th # un article précis
npm run news:translate -- --force           # retraduit ce qui existe déjà
npm run news:translate -- --dry-run         # liste ce qui manque, sans IA
```

La commande (`scripts/translate-articles.mjs`) construit le catalogue des
articles via un build SSR (`scripts/catalog-export.jsx`), repère ceux qui n’ont
pas encore de version anglaise ou arabe, et écrit les fichiers dans
`src/news/localized/<langue>/` avec le fournisseur configuré dans
`scripts/lib/llm.mjs` (secrets `OPENAI_API_KEY`, `ANTHROPIC_API_KEY`,
`MISTRAL_API_KEY` ou `GEMINI_API_KEY` — une seule suffit,
`NEWS_LLM_PROVIDER`/`NEWS_LLM_MODEL` pour affiner). Sans clé, elle s’arrête en
le disant, sans rien casser : le site continue d’afficher ces articles en
français avec la mention « Version française ».


## Sources éditoriales

- [Instagram @letsplay.officiel](https://www.instagram.com/letsplay.officiel/)
- [YouTube Let’s Play Official](https://www.youtube.com/@letsplay.officiel)
- [Games & Comic Con Dzaïr](https://www.gccdz.com/)
- [Algérie Télécom](https://www.algerietelecom.dz/) · [IdOOM Market](https://idoom-market.com.dz/fr)
- [TCL](https://www.tcl.com/)

### Réactions des articles actus

La section « Vous en pensez quoi ? » utilise désormais Supabase, et non les
compteurs du navigateur. **Relancer `supabase/schema.sql` dans le SQL Editor du
projet utilisé par le site avant de déployer le frontend.** Cette migration
ajoute `article_reactions` et les RPC `get_article_reactions` /
`set_article_reaction`.

Tous les visiteurs voient le total partagé et la répartition en pourcentages
(par choix, pas une note numérique). Un compte connecté peut voter, changer
son choix ou cliquer à nouveau pour le retirer. La clé primaire impose un seul
vote par compte et par article, y compris sur plusieurs appareils. Les RPC
n'exposent pas les identités des votants et l'identité d'écriture est issue de
`auth.uid()`. Les comptes démo ne votent pas. La tendance est relue toutes les
30 secondes, au retour sur la fenêtre et après chaque vote.

Les anciens compteurs locaux ne sont pas importés : ils ne constituent pas des
votes vérifiables. En cas de panne ou de migration manquante, une erreur est
affichée, sans simuler un enregistrement local.ts et l'identité d'écriture est issue de
`auth.uid()`. Les comptes démo ne votent pas. La tendance est relue toutes les
30 secondes, au retour sur la fenêtre et après chaque vote.

Les anciens compteurs locaux ne sont pas importés : ils ne constituent pas des
votes vérifiables. En cas de panne ou de migration manquante, une erreur est
affichée, sans simuler un enregistrement local.

### Mission 1 : intercepteur et tir sur le dealer

La livrée de police porte une rampe rouge/bleue **au-dessus du toit** (hauteur
calculée sur le modèle, plutôt que noyée dans la coque) et un marquage POLICE
arrière visible en caméra de poursuite. Elle suit les mouvements de caisse.

L’opération Filet rouge prête désormais un premier chargeur de **7 balles**,
remis à chaque tentative. Il ne compte pas comme un bonus ramassé : il faut
toujours récupérer au moins un chargeur rouge, neutraliser le dealer et finir
les trois tours. La cible ajuste son allure lorsqu’elle sort de la fenêtre de
poursuite (24–80 m), sans téléportation ; le trafic, les collisions et les tirs
restent réels. Ces réglages ne s’appliquent qu’à cette mission.

`npm run check:city-rush-missions` vérifie les règles, le parcours de la vraie
page (menu → briefing → départ → bouton tactile → replay) et deux courses
complètes du vrai moteur avec rendu GPU factice, tirs tactiles puis touche Z.
Aucun dégât ni trafic n’est désactivé. Pour varier la simulation :
`CITY_RUSH_MISSION_SEED=42 node scripts/city-rush-mission-run-check.mjs`.

## Le Sablier : prototype de RPG tour par tour

Troisième jeu de la page (`/jeu/sablier-de-bab-el`) : un **prototype de combat
tour par tour** dans la lignée de *Final Fantasy* et *Dragon Quest* — et
volontairement **sans** le système réactif de *Clair Obscur*. Ce n'est pas
encore un RPG : c'est le morceau qui décide si le RPG existera — **un combat
complet, jouable**, avec tout le système dedans.

Le dossier de conception vit dans **`docs/rpg/`** : les trois propositions
d'univers et la décision (`01-concepts.md`), l'histoire de Bab El
(`02-histoire.md`), le système de combat chiffre par chiffre
(`03-combat.md`), la progression et la direction artistique
(`04-progression-da.md`), la route de production (`05-production.md`).

### Le concept en une ligne

Bab El est une ville de neuf étages bâtie autour d'un portail fermé, au-dessus
d'un désert qui monte. Une horloge céleste — l'**Astrolabe** — égrène les
cycles ; à chaque cycle, l'étage le plus bas est repris par le sable avec ceux
qui y vivent. L'étage 1 est déjà perdu, on en est au 4, et la **Chambre des
Heures** publie la Liste de ceux qui sont « prioritaires ».

### Le combat, en quatre idées

- **Tout est annoncé.** Chaque ennemi montre son prochain coup un round à
  l'avance, avec sa famille : ⬇ lourd, ⬒ zone, ⧗ incantation, ⛃ sablier,
  ⚑ soutien. Aucune attaque ne surprend — la tension vient de ce qu'on sait.
- **Quatre réponses, zéro réflexe** : Garde (−60 %, +1 Verre si l'on était la
  cible annoncée), Barrage de verre (absorbe avant les PV), **Contre-élément**
  (frapper l'attaquant avec l'élément qui bat le sien : son coup −50 % et +15
  Fêlure), Reposition (monter d'un étage).
- **Le sable est une deuxième barre de vie.** La moitié des PV perdus tombe au
  sol, du côté de la victime : on le récolte pour se soigner, on souffle celui
  de l'ennemi pour l'empêcher de se réparer, et les sorts les plus lourds en
  consomment.
- **Les étages fondent.** Frapper de haut fait +15 % par étage, être en haut
  protège, tout le monde descend d'un étage chaque round, et une chute du 3ᵉ au
  1ᵉ frappe ×1,4. Au-dessus de tout, l'**Astrolabe** sonne tous les 5 rounds
  (4 sur les boss) : +20 % d'Attaque ennemie et tout le monde descend encore.

S'y ajoutent la **Fêlure** (à 100, l'ennemi n'agit pas, subit ×2 et le premier
coup qui le touche est gratuit), la **Consonance** (trois éléments dans un
round : ×1,5 et +1 Verre) et la **Cristallisation** (3 Verres : puissance ×2).

### Où vit le code

- `src/games/rpgCombat.js` — le moteur : règles pures, sans rendu ni DOM.
  Intentions, PA, Verre, sable au sol, étages, Fêlure, Consonance, Astrolabe,
  phases de boss. L'aléa est injectable (`rpgRng`), donc un combat se rejoue à
  l'identique.
- `src/games/rpgContent.js` — le seul fichier qui connaît l'univers : les 5
  compagnons et leurs 19 compétences, les 4 ennemis et leurs 16 actions, les
  trois vagues, et les deux paliers à explorer entre elles. Changer de concept
  n'exige qu'un autre fichier comme celui-ci.
- `src/games/rpgExplore.js` — l'exploration d'un palier : trois heures à
  dépenser en actions (soins, sable, buffs, choix moraux), versées au combat
  suivant. Même contrat : décider, jamais réagir.
- `src/games/RpgBattlePage.jsx` — l'écran : il n'affiche et ne pilote que ça.
  Le pilotage est impératif (`battleRef` + re-render forcé), comme les autres
  jeux du dépôt. Aucun minuteur côté joueur : la page n'attend jamais un appui.
- `src/games/rpgCards.js` — le concept cartes : anatomie façon Magic (bannière
  de titre avec coût en pastilles, ligne de type, encadré de règle beige,
  badge doré de PV, raretés), le catalogue des pouvoirs **collectionnables**,
  les cartes de base (une seule attaque par personnage au départ), l'action
  gratuite « Sonder le sol » et le **draft** d'après vague (trois cartes, une
  choisie). Le sable est le mana.
- `src/games/CardTable.jsx` — la table de jeu en bois, 100 % DOM (donc visible
  partout, sans WebGL) : chaque acteur est sa carte, l'adversaire en haut,
  l'équipe en bas, légèrement de travers comme posées à la main ; l'intention
  ennemie est la carte annoncée face visible. Mise en scène : carte qui bondit
  vers sa cible, clignement blanc à l'impact, chiffres flottants, carte
  détruite grisée sur la table, boîte de message à texte tapé lettre à lettre,
  bannière « des ennemis apparaissent ! ». La main se tient en éventail dans
  la barre du bas ; les magies rapides répondent pendant le tour ennemi.
- `src/games/rpgAudio.js` — le son, **entièrement fait de fichiers** : cartes,
  frappes, souffle du feu, vagues, pages, voix d'arrivée, survol compris. Plus
  rien n'est fabriqué en WebAudio. La partie pure est testée ; le lecteur
  s'éveille au premier geste joueur, bouton 🔊/🔇 mémorisé.
- `src/games/rpg-battle.css` — la palette laiton / indigo / ocre du concept,
  sur les variables de couleur du site (donc compatible thème clair).
- `public/sablier-de-bab-el-thumb.svg` — vignette vectorielle (une démo
  technique n'a pas encore de key art).
- `src/pages/Games.jsx`, `src/main.jsx` — la carte de la vitrine (badge
  `PROTOTYPE`) et la route `/jeu/sablier-de-bab-el`.

### Vérifications

```bash
npm run check:rpg      # règles du moteur + simulation des trois vagues
npm run check:rpg-ui   # la vraie page montée dans jsdom
```

`check:rpg` fait deux choses. Les **51 tests** de `tests/rpg-combat.test.js`
vérifient chaque règle du dossier : table des éléments et axe Encre ↔ Verre,
formule de dégâts et multiplicateur d'étage, intention annoncée et ses cinq
familles, garde, barrage, contre-élément, interruption, retard d'un round,
sable (chute au sol, récolte, souffle, sorts à coût de sable), Fêlure,
Consonance, Cristallisation, Astrolabe, phases de boss, réserve, récompenses,
difficultés. Les **13 tests** de `tests/rpg-explore.test.js` couvrent
l'exploration d'un palier : heures dépensées, actions uniques, soins, sable de
poche, choix moraux et versement des buffs au combat suivant. Puis
`scripts/rpg-battle-smoke.mjs` contrôle la cohérence du contenu (éléments,
familles d'intention, et surtout : **chaque incantation ennemie doit pouvoir
être interrompue par l'équipe**) et **joue vraiment les trois vagues** avec un
pilote automatique qui emploie les six réponses, jusqu'à la victoire,
Astrolabe et phase 2 du boss compris.

C'est cette simulation qui a fait corriger le prototype : elle a montré que la
Chaudière du boss s'annonçait interruptible à l'Eau alors qu'aucune compétence
d'Eau n'interrompait, que le boss mourait avant que l'horloge ait le temps de
sonner, et qu'un sort de « retard » ne retardait rien du tout.

`check:rpg-ui` construit la page avec Vite puis la monte dans jsdom : les trois
difficultés, l'ouverture du combat (étages, segments de Nom, sable au sol,
Astrolabe, ordre des tours), l'intention affichée sur chaque ennemi,
**l'absence vérifiée de toute option de parade ou d'esquive**, un coup joué et
tracé au journal, les cinq réponses proposées, la première vague gagnée en
jouant pour de vrai, le palier suivant enchaîné et la permutation avec la
réserve.

## Le Sablier : les plateaux du duel

Le duel se joue **sur une table** : un fond plein cadre, sous les cartes.
Jusqu'ici il n'y en avait qu'une — le bois gravé de Bab El. Le jeu en propose
désormais plusieurs, et le plateau d'une partie est imposé par **le deck de
l'un des deux duellistes** — sauf sur la moitié du joueur, qui peut **recevoir
chez lui** : la carte de profil propose les douze tables — chacune **nommée**
sur sa tuile — plus « au gré du deck » (dossier 20 §6.1).

### La règle

- **Chaque deck a son terrain.** Les Veilleurs du Désert se battent dans l'Erg
  du Sahara, la Cour des Djinns sur la Table des Heures, les Sentiers de cendre
  sur la piste de la Caravane de Gourara, la Marée des abysses dans les Ruines
  de Tipaza, le Serment des Neuf Hivers sur la glace du Fjord, le Serment du
  Soleil rouge dans la cour de son sanctuaire japonais, la Balance des Heures
  sur les dalles de la Nécropole. Les decks
  de campagne ont leur entrée aussi — la Souffleuse de verre tient la piste de
  caravane, le Grand Horloger reçoit dans la salle haute de la Chambre sur la
  Table des Heures, et les quatre étages de la Tour du Fjord (la Garde, la
  Meute, la Valkyrie, le Maître des Neuf Hivers) restent sur la glace
  (`RPG_PLATEAUX_PAR_DECK`).
- **Un paquet inconnu parle par sa couleur.** Un deck sans identité — paquet
  brut passé en prop à la page, deck maison — prend le terrain de sa **couleur
  dominante** : Sable → l'Erg, Braise → la Table des Heures, Eau → Tipaza,
  Neige → le Fjord, Ténèbres → la Nécropole des dalles, deux couleurs à
  égalité → la Caravane de Gourara, le carrefour des pistes. Rien de lisible :
  la Table des Heures, la table d'origine.
- **Les Ténèbres ont leurs deux terrains.** La Balance des Heures et les trois
  premières cryptes de la Tour de la Nécropole se battent sur **la Nécropole
  des dalles** — le plateau du désert, au pied des pyramides, en plein
  soleil. Le tribunal du sommet (`juges-de-la-necropole`) siège au **Palais du
  Pharaon**, dans la salle du trône — le dedans après le dehors, le dallage
  d'albâtre, le trône et les colonnes de lotus, sans rien qui encombre le
  centre. La Nécropole des dalles joue désormais `public/Egypt.mp3`, et le
  Palais du Pharaon le même morceau : **chaque table a sa piste**, il n'existe
  plus d'ambiance synthétique de tour pour prendre le relais.
- **Le Cercle des corbeaux a sa piste.** Les quatre étages de la Tour du
  Corbeau — et le plateau quand le profil le choisit — jouent
  `public/raspberrymusic - A Vikings.mp3`, un seul MP3 en boucle déclaré dans
  `RPG_PLATEAU_MUSIC_FILES`. Le relais de conquête 60/40 le traite comme les
  autres plateaux musicaux. En duel, c'est la seule musique : la boucle
  synthétisée « La neige tombe dans le noir » a disparu avec les ambiances de
  tour. La piste est aussi présentée dans `sons-du-sablier.html`.
- **La Terre de Damnation a été retirée.** La Cour des Djinns et les paquets
  de Braise se jouent désormais sur la Table des Heures.
- **Le sable désigne qui impose son terrain.** Au lancement du duel, un tirage
  choisit l'un des deux camps ; c'est le deck de ce duelliste qui donne son
  plateau à la partie. Le tirage passe par le `rng` du duel (injectable) et ne
  consomme qu'une valeur : une partie se rejoue à l'identique, valeurs hors
  bornes comprises, et la suite du moteur (le mélange des paquets) ne bouge pas.
- **Les terrains ont leur double merveilleux.** En partie réelle, un second
  tirage peut échanger le terrain imposé contre sa version fantaisiste —
  l'Erg contre le Désert de Verre, les Ruines contre les Abysses
  Phosphorescentes, le Fjord contre les Îles Célestes. La piste caravanière, la
  Table des Heures — la table d'origine — et la Cour de l’Empereur
  restent uniques. Tous les fonds sont livrés en 4K (3840×2560).
- **Les Cavernes de Cristal sont retirées.** Le double merveilleux de la Table
  des Heures quitte le jeu : son fond, sa plaque « vide », son thème 3D (les
  amas d'améthystes et de rubis des coins, avec le genre d'objet
  `buildCrystalCluster`), la couleur de repli de la CSS et le script qui
  fabriquait sa plaque sont retirés. La Table des Heures redevient un terrain
  sans double, comme la piste caravanière.
- **Plus aucun choix de plateau *par partie*.** Le bloc « Le terrain
  d'affrontement » du menu *Jouer* a été retiré, avec la pastille **Aléatoire**,
  le verrou de plateau et sa sauvegarde d'alors (la clé
  `letsplay_sablier_plateau_v1` n'est plus ni lue ni écrite) : rien à régler
  avant chaque duel, le terrain se découvre à l'ouverture. Le choix est revenu
  ailleurs, comme une préférence de maison : `profil.plateau`, choisi sur la
  carte de profil, peint la **moitié basse** de la table (`motif:
  'choix-du-joueur'`) — la moitié haute reste celle du deck adverse, un terrain
  choisi n'est jamais échangé contre son double merveilleux, et `null` rend la
  main au deck.
- **Le plateau se voit, il ne se raconte pas.** La table porte le terrain tiré
  dans sa classe (`card-table--plateau-<id>`), son fond et son nom dans son
  libellé accessible : aucune phrase ne le commente, la peinture sous les
  cartes suffit.

### Les plateaux

| Fichier | Plateau | Ce qu'on y voit |
| --- | --- | --- |
| `public/card-table.jpg` | **La Table des Heures** (Bab El) | le bois des Veilleurs, l'astrolabe doré gravé au centre, quatre bougies. |
| `public/plateau-erg-du-sahara.jpg` | **L'Erg du Sahara** | la rose des sables tracée à la main dans la dune, la lanterne de laiton et son feu, l'outre, la corde, les pierres noires. |
| `public/plateau-caravane-de-gourara.jpg` | **La Caravane de Gourara** | le lit sec de l'oued et sa piste : les deux empreintes du campement, l'outre, la corde et le compas abandonné. |
| `public/plateau-village-viking.jpg` | **Le Village Viking** (le village du Nord) | vu à vol d'oiseau sous la neige : la grande place dégagée bordée d'une frise de runes gravées, la halle du Jarl au fronton sculpté, les maisons longues en bois, les sapins, les tas de bûches, les râteliers de boucliers ronds peints, les stèles runiques, les tonneaux, la corde lovée et deux braseros enflammés. |
| `public/plateau-ruines-de-tipaza.jpg` | **Les Ruines de Tipaza** (Tipasa) | la mosaïque romaine ouverte par le vent, les dalles disjointes, les fûts de colonne tombés, le chapiteau corinthien et le débris d’architrave, coquillages et cristaux de sel. |
| `public/plateau-desert-de-verre.jpg` | **Le Désert de Verre** (double de l'Erg) | le sable vitrifié ambré et aigue-marine, l'anneau de cristal pilé, les roses de verre, l'astrolabe, l'outre et la corde. |
| `public/plateau-abysses-phosphorescentes.jpg` | **Les Abysses Phosphorescentes** (double des Ruines) | le sable pâle sous l'eau claire, l'anneau de coquillages, les coraux, les colonnes tombées, les amphores et la raie manta. |
| `public/plateau-iles-celestes.jpg` | **Les Îles Célestes** (double du Village Viking) | le lac de glace polie où danse l'aurore, l'anneau gravé, les sapins, les rochers, la lanterne et la corde. |
| `public/plateau-necropole-des-dalles.jpg` | **La Nécropole des dalles** (le plateau du désert, au pied des pyramides) | **décor entièrement extérieur, vu de dessus en plein jour** : le plateau de calcaire blanchi et, au centre, le grand cercle vide cerclé d'hiéroglyphes, **deux pyramides sur le plateau, à gauche, et une à droite**, vues d'en haut avec leur ombre portée, le reste du plateau laissé nu ; quelques objets seulement dans les deux angles du haut — la balance et sa plume contre le cœur, le khopesh d'or, deux canopes et un shabti —, et le **Nil turquoise qui longe le bas du cadre**. |
| `public/plateau-palais-du-pharaon.jpg` | **Le Palais du Pharaon** (Memphis, la salle du trône) | **l'intérieur du palais, vu de dessus** : le dallage d'albâtre et de granit encadré d'or, de lapis et de turquoise, et le grand disque de granit noir, vide, qu'entoure une frise de pétales de lotus. Très peu d'objets, tous aux bords : les marches d'albâtre et le trône doré en bas, les colonnes à chapiteau de lotus à gauche et à droite, un brasero de bronze et un éventail de plumes d'autruche dans les angles bas. Le centre reste nu : c'est là que les cartes se posent. |
| `public/plateau-cour-de-l-empereur-v2.jpg` | **La Cour de l'Empereur** (Kyō) | une cour japonaise à ciel ouvert, sans palais ni bâtiment : sol de dalles patinées et fissurées, gravier ratissé, pierres moussues, pins, pétales de cerisier et lanterne de pierre aux bords. Le milieu reste plat, texturé et dégagé pour les cartes. |

### Où vit le code

- `src/games/rpgPlateaux.js` — le catalogue des plateaux (identifiant, nom,
  lieu, fichier, résumé), la correspondance deck → terrain
  (`RPG_PLATEAUX_PAR_DECK`, `RPG_PLATEAUX_PAR_COULEUR`), la lecture d'un paquet
  (`plateauDeDeck`, `couleurDominanteDeck`) et le tirage du duel
  (`tirerPlateauDuDuel`, qui rend `{ plateau, camp, motif }`). Aucun rendu,
  aucun DOM, aucun `localStorage` : testable comme le moteur.
- `src/games/RpgDuelPage.jsx` — le tirage dans `nouvellePartie`, sur les deux
  paquets réellement joués (prop brute, deck du catalogue ou clé de deck
  d'étage), et la classe `card-table--plateau-<id>` + le `background-image`
  posés sur la table. Le terrain ne s'annonce plus par une phrase : il se
  **voit**, sous les cartes.
- `src/games/rpg-battle.css` — la **couleur de repli** de chaque plateau, celle
  qu'on voit le temps que la peinture arrive (ou si elle manque). Le plateau
  lui-même n'est plus recouvert : le voile noir du haut et du bas, puis les
  vignettes par famille de terrain, ont été retirés (voir « Le Sablier : le voile
  noir retiré »). La lisibilité des textes de la table tient désormais au
  **chrome** : chaque capsule — plaques des sorciers, barre de navigation du
  duel, rail du tour, compteurs de paquet et de cimetière, journal — porte son
  propre fond translucide, calibré sur la mesure des fonds livrés (luminance du
  haut du cadre, sur 255 : **Erg du Sahara 142**, **Cour de l'Empereur 127**, **Ruines de Tipaza 118**, Caravane de Gourara 102, Table des Heures 54).
- `public/plateau-erg-du-sahara.jpg`, `public/plateau-caravane-de-gourara.jpg`,
  `public/plateau-village-viking.jpg`, `public/plateau-ruines-de-tipaza.jpg`,
  `public/plateau-cour-de-l-empereur-v2.jpg`, `public/plateau-necropole-des-dalles.jpg`,
  `public/plateau-palais-du-pharaon.jpg`
  — les fonds, 4K (3840×2560) : des peintures vues de dessus, sans texte
  ni interface dessinée — l'interface du jeu se superpose (règle de
  `src/games/RPG-CARD-ART.md`). Le centre de chaque tableau est volontairement
  calme et peu contrasté : c'est la zone où les cartes se posent.

### Vérifications

```bash
npm run check:rpg            # règles + les tests des plateaux (catalogue, tirage, ambiances 3D)
npm run check:rpg-sanctuaire # la page montée dans jsdom : le deck du Soleil rouge ouvre sa partie sur l'estampe du sanctuaire
npm run check:rpg-tenebres   # la page montée dans jsdom : la Balance des Heures ouvre sur les dalles de la Nécropole, le tribunal siège au Palais du Pharaon
npm run check:rpg-ui         # la page montée dans jsdom : aucun sélecteur de plateau au menu, terrain imposé par le deck, lisibilité sans voile comprise
```

`tests/rpg-plateaux.test.js` vérifie le catalogue (identifiants uniques, fonds
livrés dans `public/`, retrait de la Terre de Damnation et présence de chaque
terrain restant, sanctuaire du Soleil rouge compris), le tirage (déterminisme
par `rng`, valeurs hors bornes sans plantage), les correspondances deck/couleur
et le repli vers la Table des Heures. `check:rpg-ui` monte la page : le menu ne propose aucun choix de
plateau, et le duel utilise bien le terrain du deck désigné. Il vérifie aussi
la **lisibilité sans voile** : aucune variable de voile ni calque `::before`
sur la table, chaque plateau restant garde sa couleur de repli, et les capsules
qui remplacent l'ombre (compteurs de piles, plaques, navigation du duel au
doigt, journal) sont en place.

## Le Sablier : le duel se joue sans consignes

Le duel parlait beaucoup. Sous l'indicateur de tour, un **bandeau
d'indications** (`.rpg-actions__wait`) commentait chaque geste en toutes
lettres : « Les cartes au halo doré sont jouables ; glissez-les sur la table… »
à l'ouverture, « Mana insuffisant pour Fennec des décombres », « Choisissez une
créature adverse », « Le sorcier a choisi ses bloqueurs. Les flèches jaunes
montrent chaque blocage… ». Soixante-neuf phrases au total, réécrites à chaque
action, qui doublaient une table déjà bavarde — et qui, au doigt, mangeaient la
bande du bas.

**La table dit déjà tout.** Les consignes sont retirées : l'état du duel se lit
là où il se passe.

- **Ce qui est jouable s'allume.** Le halo de la main (`is-playable`,
  `data-jouable`) est la seule réponse à « puis-je jouer cette carte ? » —
  **azur** pour toute la main, **or** pour une carte mythique (voir « la lueur
  de jouabilité — l'azur de l'arène, l'or pour les mythiques »). Une carte
  refusée reste éteinte, en main, avec son bruitage d'erreur — plus personne
  n'écrit « mana insuffisant » ni « vous avez déjà posé votre terrain ce
  tour ».
- **Les cibles s'allument aussi.** Une magie ou un effet d'arrivée qui attend sa
  victime allume la carte en main (`is-targeting`) et chaque cible légale sur la
  table (`is-ciblable`) — le sorcier adverse compris, mais seulement quand il
  est réellement visable. Le bouton « Annuler la cible » reste la sortie.
- **Le combat se montre.** Attaquants couchés, jeton « engagée », flèches jaunes
  de blocage, bloqueurs saisissables (`is-blocker-draggable`), victime du Coup
  rapide cerclée d'orange : la phase de défense n'a plus besoin qu'on écrive
  « glissez vos bloqueurs sur les attaquants ».
- **Ce qui reste est du HUD, pas une consigne.** L'indicateur de tour
  (`À VOTRE TOUR`, `À VOUS · DÉFENSE`…), les PV, le mana, les compteurs de
  zones, la piste des phases et le **journal du duel** (`.rpg-log`, écrit par le
  moteur : « Combat : 2 attaquant(s), 1 bloqué(s), 2 dégâts directs. ») disent
  ce qui s'est passé, jamais ce qu'il faut faire.
- **Une rangée vide reste vide.** Les deux champs de bataille affichaient une
  pastille en pointillés quand ils étaient déserts — « Vos alliés prendront
  place ici. », « Les gardiens du sorcier attendent. ». Une rangée sans carte se
  voit : la pastille et ses deux phrases partent (`.rpg-empty-lane`).
- **L'aperçu au doigt ne se légende plus.** Le volet d'appui long montre la
  carte, sans la ligne « Appui long d'une seconde · aperçu de la carte » : qui
  l'a sous les yeux vient de faire le geste. Les deux infobulles explicatives
  des boutons (« Attaquer avec tous », « Annuler la dernière action ») partent
  avec, leurs libellés se suffisant. Les libellés accessibles (`aria-label`),
  eux, sont intacts : le lecteur d'écran garde sa description complète de chaque
  carte et de chaque bouton.

L'écran de rotation a disparu avec le verrou de paysage : le Sablier se joue
debout comme couché. Les consignes de jeu, elles, n'ont pas bougé.

Une seule consigne subsiste, et elle reste **minuscule** : la puce d'action
(`.rpg-annonce-action`, `AnnonceActionJoueur`) qui, pendant une cible, une
défausse ou un blocage, nomme le geste attendu au centre de la table. Texte de
10 à 12 px, pastilles de 4 px, fond translucide et largeur plafonnée à 560 px :
elle se glisse sur les cartes sans les masquer, là où la plaque de tour garde sa
taille. Elle ne capte aucun geste et s'efface dès que l'attente est résolue.

### Où vit le code

- `src/games/RpgDuelPage.jsx` — l'état `message` et ses **69 appels**
  `setMessage(...)` ont disparu, avec le `<p className="rpg-actions__wait">` de
  la barre du bas, la ligne `.rpg-card-peek__hint` du volet d'aperçu, les deux
  `title` explicatifs et le helper `nommerOriginePlateau()` qui ne servait qu'à
  l'annonce d'ouverture. Les branches devenues vides ont été repliées (un
  `if (!res.ok)` qui ne faisait qu'écrire n'existe plus), et les variables qui
  ne nourrissaient que des phrases (`resume`, `noteEnvol`, `coupsRapides`…) avec
  elles. Les deux `<span className="rpg-empty-lane">` des champs de bataille
  rendent `null` — le moteur, lui, n'a pas bougé d'une ligne.
- `src/games/rpg-battle.css`, `src/games/rpg-mobile.css` — toutes les règles du
  bandeau (socle, variantes d'écran étroit, présentation tactile) et son
  animation d'arrivée (`rpg-message-arrive`), plus celles de la légende du
  volet d'aperçu.

### Vérifications

```bash
npm run check:rpg        # le moteur : inchangé, 69 phrases en moins ne changent aucune règle
npm run check:rpg-ui     # la page montée dans jsdom : plus de bandeau, l'état se lit sur la table
npm run check:rpg-mobile # au doigt (Playwright) : le refus ne s'écrit plus, rien n'est joué
```

Les épreuves qui lisaient le bandeau lisent désormais la table : le halo
(`data-jouable`) pour un refus, `is-ciblable` / `is-targeting` pour un choix de
cible, `is-pret` pour une créature déjà engagée, l'indicateur de tour pour la
reprise de la main, les PV du joueur pour une attaque encaissée, et le journal
du moteur pour le résultat d'un combat. `check:rpg-ui` interdit en plus le
retour du bandeau : ni `rpg-actions__wait`, ni `rpg-card-peek__hint`, ni
`rpg-empty-lane` ne doivent réapparaître dans la page ou la feuille de style,
et aucune phrase ne doit recommenter une rangée vide.

## Le Sablier : le dos des cartes

Les cartes face cachée — le paquet des deux camps, le dessus de la pioche, la
main du sorcier — étaient dessinées **en CSS** : un dégradé rouge-noir, une
trame diagonale, et un losange `◈` posé en `::after` au milieu de chaque carte
de la main adverse. Correct, mais générique : rien n'y disait Bab El.

Elles portent désormais un **vrai dos gravé** (`public/dos-de-carte.jpg`) : le
sablier du jeu dans un médaillon d'or, sur une laque grenat cernée d'un cadre
doré, assorti au Coffret du Souk. L'image est rendue sous Blender par
`tools/coffret/rendre-dos-de-carte.py`, au format exact d'une carte pour que le
cadre ne soit jamais rogné. Le médaillon reste lisible à **43 × 58 pixels**, la
taille réelle d'une carte de la pile. Duel, MOBA, profil et ouverture des
boosters montrent le même dos.

**Le chemin passe par une variable CSS.** Le site vit sous `/Let-s-Play/` hors
Vercel, et une feuille de style ne sait pas calculer `BASE_URL`. La racine du
duel pose donc `--rpg-dos-de-carte` (objet gelé `DOS_DE_CARTE_STYLE`, pour que
React garde la même référence d'un rendu à l'autre) et les trois surfaces qui
montrent un dos la lisent : la main cachée du sorcier, les cartes empilées, le
paquet agrandi. **Les dégradés d'origine restent déclarés dessous** : si
l'image tarde ou manque, la carte reste une carte, jamais un rectangle vide.

### Vérifications

```bash
npm run check:rpg-ui   # la variable, les trois surfaces, et le losange ◈ retiré
```

`check:rpg-ui` vérifie que le chemin suit bien `BASE_URL`, que la racine du duel
porte la variable, que chacune des trois surfaces appelle
`var(--rpg-dos-de-carte)` **avec son dégradé de repli derrière**, et que le
`::after` du losange a disparu des deux endroits où il était déclaré — le socle
et le palier étroit.

## Le Sablier : le vocabulaire des magies, et les créatures sans ligne de type

Deux retouches de la face des cartes, pour que la table se lise d'un coup d'œil.

**1. Magie Rapide et Sorcellerie.** Les deux familles de sorts s'appelaient
*Éphémère* et *Rituel*. Elles s'appellent désormais **Magie Rapide** (celle qui
se lance en réponse, pendant le tour adverse) et **Sorcellerie** (celle qui
attend son propre tour). Le nom dit maintenant *quand* on joue la carte, au lieu
de décrire sa durée de vie : un joueur qui découvre le duel n'a plus à deviner
qu'« éphémère » veut dire « jouable en réponse ». Les deux mots changent partout
en même temps — ligne de type imprimée sur la carte, texte de règle, catalogue,
listes de deck, aperçus — parce qu'ils ne sont qu'un seul libellé, calculé par
`cardTypeLine()`.

**2. Une créature ne dit plus son type.** Chaque carte portait sa ligne de type
sous l'illustration. Pour une magie ou un terrain, c'est l'information
principale : *Magie Rapide — Eau*, *Terrain — Désert* — sans elle, rien ne dit
ce que fait la carte ni quand la jouer. Pour une créature, la ligne affichait
`Type — Fennec` : le mot « Type » n'apprend rien, et la créature se présente
déjà par son cadre, son illustration et son couple attaque/défense en bas de
carte. En main, cette ligne tenait sur 5 à 6 pixels de haut — illisible, mais
assez grande pour manger l'illustration.

Les créatures et les héros n'impriment donc plus de ligne de type **en main ni
dans l'aperçu**. Sur la table, la carte posée n'en portait déjà pas. Le type
reste intégralement disponible là où l'on vient justement lire les fiches : le
**catalogue** et les **listes de deck** — et, partout, dans le libellé
accessible (`aria-label`) de la carte, pour les lecteurs d'écran.

### Où vit le code

- `src/games/rpgCards.js` — `cardTypeLine()` et les 20 `typeLine` du catalogue ;
  les textes de règle qui s'ouvraient par `Rituel —` ou `Éphémère —`.
- `src/games/RpgDuelPage.jsx` — `cardFaceTypeLine()` et son commentaire de
  règle ; la ligne de la main (`.rpg-hand__type`) et celle de l'aperçu
  (`.rpg-hover-card-preview__type`) sont rendues sous condition `!estCreature`.
  Les `aria-label` ne changent pas : ils annoncent toujours le type.
- `src/games/rpgDuel.js` — le moteur ne connaît que le drapeau `instant` : il
  n'a pas bougé, seuls ses commentaires suivent le nouveau vocabulaire.

### Vérifications

```bash
npm run check:rpg     # le moteur et le catalogue : le drapeau `instant` est inchangé
npm run check:rpg-ui  # la face des cartes : type en main pour les magies et les terrains, pas pour les créatures
```

`check:rpg-ui` vérifie l'équivalence dans les deux sens — une carte en main
porte une ligne de type **si et seulement si** elle n'est pas une créature —
puis que le type de la créature reste dans son `aria-label`, en main comme dans
l'aperçu. Le catalogue, lui, doit toujours présenter le Trait de braise comme
**Magie Rapide**.

## Le Sablier : l'aperçu d'une carte au doigt

À la souris, survoler une carte ouvre son **aperçu instantané** : le type, le
coût, les effets ligne à ligne, l'attaque et la défense. Sur écran tactile, le
survol n'existe pas — et dans l'application comme en version mobile, il ne
restait que le clic, qui **agit** : poser la carte, déclarer une attaque,
produire un mana. Consulter une carte sans la jouer était impossible.

### Le geste

- **Une seconde d'appui sur une carte ouvre son aperçu.** Le doigt reste posé
  une seconde (`RPG_LONG_PRESS_MS = 1000`), l'aperçu s'ouvre dans un volet
  sombre centré, et **rien n'est joué** : le clic synthétique qui suit le lever
  du doigt est avalé, comme le fait déjà le glisser-déposer tactile.
- **Partout où une carte est affichée.** Le geste est délégué à la page : toute
  carte qui porte un `data-card-id` y répond — la main, les créatures des deux
  camps, les rails de terrains, le dessus d'un cimetière, le catalogue, la
  liste d'un deck et le **créateur de deck** (bibliothèque et deck en cours),
  au menu comme en duel. Dans l'atelier, tenir une carte ou son bouton « + » ou
  « − » n'ajoute ni ne retire rien : le clic avalé après l'appui est celui qui
  agit.
- **Un appui court reste un clic.** Lever le doigt avant la seconde ne change
  rien au jeu : la carte se pose, la créature se déclare, le terrain produit son
  mana. Un doigt qui glisse au-delà de 10 px non plus — c'est un défilement de
  la main ou un glisser-déposer, et l'appui est annulé.
- **Le volet se referme** d'un toucher n'importe où dessus, du bouton « Fermer
  l'aperçu » ou de la touche Échap. Il se referme aussi en changeant d'écran et
  quand l'appareil repasse en portrait (l'écran de rotation reprend la main).
- **Le geste ne s'écrit pas en duel.** La table est muette (voir « le duel se
  joue sans consignes ») : ni la barre du bas ni le volet d'aperçu ne légendent
  l'appui long. Seul le créateur de deck le rappelle en tête de sa bibliothèque
  (« … sans rien ajouter ni retirer »), et seulement au doigt : au pointeur
  fin, le survol ouvre déjà l'aperçu.

### Où vit le code

- `src/games/rpgLongPress.js` — le geste seul, sans React ni DOM créé : même
  contrat que `rpgTouchDrag.js` (un `cleanup` idempotent). Il ne répond qu'au
  doigt et au stylet, annule sur déplacement, lever précoce, second pointeur,
  `pointercancel`, perte de focus, défilement ou page cachée, étouffe le menu
  contextuel natif (callout iOS, « enregistrer l'image » Android) et avale le
  clic qui suit l'aperçu ouvert.
- `src/games/RpgDuelPage.jsx` — un `pointerdown` délégué sur les deux écrans
  (`data-scene="menu"` et `data-scene="duel"`), l'état `apercuAppui`, le volet
  `ApercuCarteAppuiLong` qui réutilise `HoverCardPreview` dans sa variante
  `appui-long`, et la désactivation du glisser-déposé armé par le même doigt.
- `src/games/rpg-battle.css` — le volet `.rpg-card-peek` (fond sombre, panneau
  centré, bouton Fermer en encre crème quel que soit le thème du site),
  l'exception au `display: none` qui masque l'aperçu au survol sur pointeur
  tactile (dans le volet, il s'affiche), le cadrage en paysage de téléphone
  (`@media (max-height: 520px)` : l'illustration se règle sur la hauteur
  disponible, `42dvh`, au menu comme en duel) et l'annulation du callout natif,
  de la sélection de texte et du **drag natif de l'illustration** sur toute
  carte affichée — `[data-card-id]`, créateur de deck compris, jamais seulement
  les cartes du duel.
- `src/games/RpgDeckAtelier.jsx` + `src/games/rpg-deck-atelier.css` — l'astuce
  tactile de la bibliothèque (`.rpg-atelier__astuce`, masquée au pointeur fin) :
  le créateur de deck vit dans le menu, qui arme déjà le geste pour lui.

### Vérifications

```bash
npm run check:rpg        # les 11 tests du geste (tests/rpg-long-press.test.js)
npm run check:rpg-ui     # la page montée dans jsdom, appui long compris
```

`tests/rpg-long-press.test.js` vérifie le geste pur : une seconde de contact
immobile ouvre l'aperçu une seule fois, le clic qui suit est avalé, un appui
court laisse passer le clic de jeu, le menu contextuel est étouffé puis rendu,
un déplacement au-delà du seuil annule (un tremblement en dessous, non),
l'aperçu ouvert ne dépend plus du doigt, et `pointercancel`, perte de focus,
défilement, page cachée, second doigt, souris et démontage n'ouvrent rien.

`check:rpg-ui` monte la page en mode tactile : une seconde d'appui sur une carte
du **catalogue**, de la **main**, d'une **créature en jeu** ou du **créateur de
deck** (bibliothèque, bouton « + », ligne du deck en cours, bouton « − ») ouvre
le volet nommé, avec le type, les effets ligne à ligne et les statistiques ; la
carte n'est pas jouée, aucun terrain n'est posé, aucune confirmation demandée,
et dans l'atelier rien n'est ajouté ni retiré du deck ; le clic suivant est
avalé ; le volet se referme au toucher et à Échap ; un appui qui glisse n'ouvre
rien ; un appui court laisse passer le clic qui joue la carte — ou qui ajoute
la carte au deck.

## Le Sablier : la zone de jeu au doigt, élargie et empilée

Sur un téléphone en paysage, la zone de jeu est la **colonne centrale** de la
grille tactile, prise entre deux rails : identité et terrains à gauche, phases
et commandes à droite. Elle mesurait **343 px** sur un 844 × 390 — de quoi
montrer 3,8 cartes — et **246 px** sur un 667 × 375 (≈ 2,8). Avec cinq cartes
en main et deux créatures de chaque côté, il fallait défiler sans arrêt pour
voir son propre champ de bataille.

### Ce qui change

- **La colonne centrale est élargie** : `clamp(116px, 16vw, 190px)` à gauche au
  lieu de `clamp(116px, 18vw, 210px)`, `clamp(200px, 27vw, 320px)` à droite au
  lieu de `clamp(220px, 30vw, 340px)`, et des gouttières resserrées
  (`gap: max(8px, carte × .22)` au lieu de `.36`, marges intérieures
  `max(8px, carte × .12)`, main à 6 px). Résultat : **386 px et ≈ 4,7 cartes**
  sur 844 × 390 (+25 %), **270 px et ≈ 3,4** sur 667 × 375 (+21 %).
- **Rien d'autre ne bouge.** `--duel-card` (la taille des cartes) reste à
  `clamp(48px, 17dvh, 100px)` — agrandir les cartes en réduirait le nombre — et
  `--terrain-inset` reste à `clamp(44px, 8vw, 160px)` : c'est la marge qui
  tient les rails de terrains hors du cadre illustré, mesurée par
  `check:rpg-mobile`. Les commandes gardent 200 px, assez pour trois boutons
  tactiles de 44 px côte à côte.
- **Les cartes homonymes s'empilent**, comme les terrains le font déjà : au
  doigt seulement, N exemplaires identiques n'occupent plus qu'**un
  emplacement**, avec un compteur **×N** flottant sur le coin et des ombres
  décalées — dans la main et sur les **deux** champs de bataille. À la souris
  et sur grand écran rien ne change : une carte = un emplacement, et le DOM de
  la main reste exactement celui d'origine.
- **Une pile agit sur l'exemplaire pertinent.** Poser un terrain, déclarer une
  attaque, bloquer, cibler : la tête de pile est le premier exemplaire **prêt**
  (ni engagé, ni déjà attaquant, ni mal d'invocation) côté joueur, la cible
  légale ou l'attaquant non bloqué côté adverse. Chaque clic suivant avance
  dans le groupe ; après une attaque, la tête passe à l'exemplaire qui n'a pas
  encore attaqué.
- **On peut déplier.** Toucher le compteur ×N déplie le groupe, et une puce ×N
  placée dans la rangée permet de le replier. Surtout, tout groupe dont un
  exemplaire participe à l'**action en cours** — attaquants déclarés, combat
  entrant, blocages assignés, cible de sort, attaque ciblée, bloqueur sélectionné,
  effet visuel — **se déplie seul**, pour que les flèches de blocage, les halos
  de cible et les effets de destruction trouvent leur carte.
- **Un exemplaire masqué emprunte la place de sa pile** dans l'instantané du
  champ : son effet de destruction part du bon endroit au lieu du coin de la
  table.
- **L'appui long reste disponible** sur une pile : une seconde de contact ouvre
  l'aperçu de la carte, sans rien jouer ni déplier.

### Où vit le code

- `src/games/rpgCardStacks.js` — le regroupement pur, même contrat que
  `rpgTerrainStacks.js` : `groupCartesMain` (les exemplaires d'une main, dans
  l'ordre d'arrivée, avec leurs **index réels**) et `groupEntitesParCarte` (les
  créatures d'un camp qui partagent une carte). Aucune mutation de l'état du
  moteur.
- `src/games/RpgDuelPage.jsx` — `empilerCartes = viewport.mobile` ; la main
  rendue pile par pile (`data-pile-count`, index représentant pour le clic, le
  glisser-déposer, le vol de carte et l'animation de pioche, qui suivent le
  groupe contenant l'exemplaire concerné) ; les deux lignes de jeu rendues pile
  par pile (`champEnPiles`, `teteDePile`, `pileDeployee`, `idsActionEnCours`,
  l'état `pilesDeployees` et `basculerPile`) ; et `prendreInstantaneChamp` qui
  prête la place de la pile visible à un exemplaire masqué.
- `src/games/rpg-mobile.css` — la grille tactile élargie, les gouttières
  resserrées, le centrage des groupes (les piles et leur puce participent aux
  marges automatiques), et la présentation des piles : `.rpg-hand__pile`,
  `.rpg-card-stack`, compteurs `.rpg-hand__pile-count` (inerte, il laisse
  passer le geste de jeu) et `.rpg-card-stack__count` (bouton qui déplie),
  puce `.rpg-card-stack__toggle`.

### Vérifications

```bash
npm run check:rpg        # les 3 tests de regroupement (tests/rpg-card-stacks.test.js)
npm run check:rpg-ui     # la grille élargie + les deux scénarios de piles en jsdom
npm run check:rpg-mobile # la géométrie réelle (Playwright) : rails, terrains, centrage
npm run build
```

`tests/rpg-card-stacks.test.js` vérifie le regroupement pur : l'ordre de
première apparition, les index réels de chaque exemplaire (le total reste égal
à la taille de la main), la carte de tête, l'absence de mutation de l'état, une
pile par carte sans doublon, et le fait que deux camps ne partagent jamais une
pile.

`scripts/rpg-stacks-smoke.jsx` monte deux duels tactiles dans jsdom. **Côté
joueur** : deux Chiens du guet en main ne forment qu'un emplacement avec son
×2, le second exemplaire posé rejoint le premier en une pile ×2 dont la tête
reste le premier venu, un appui long ouvre l'aperçu sans déplier ni déclarer,
toucher la pile déclare **l'exemplaire prêt** et déplie le groupe, annuler
l'attaque le replie, le compteur déplie et la puce replie, l'attaque confirmée
laisse la tête passer à l'exemplaire qui n'a pas attaqué, et une pioche
identique remplit la pile sans ajouter d'emplacement. **Côté sorcier** : les
créatures adverses identiques s'empilent, leur groupe se déplie pendant
l'attaque (chaque attaquant reste visible et recevable), un bloqueur s'assigne
depuis la pile repliée du joueur (la tête devient le bloqueur sélectionné, le
groupe se déplie), puis les deux camps se replient une fois le combat résolu.

`check:rpg-ui` ajoute les garde-fous statiques : la nouvelle grille tactile
(colonnes, gouttières, main), `--duel-card` et `--terrain-inset` inchangés, la
présentation des piles (bloc relatif, compteur flottant, puce tactile, ombres
décalées), l'empilement réservé au doigt (`empilerCartes = viewport.mobile`),
le DOM de la main inchangé à la souris, et les groupes dépliés par toute action
en cours.

## Le Sablier : le renvoi en main (Ressac, Courant de retour)

La Marée des abysses gagne deux sorts d'Eau qui **renvoient une créature dans
la main de son propriétaire** — l'effet `retour-main` du moteur. La créature
quitte la table **sans mourir** : ni cimetière, ni capacité de destruction, et
tout ce qu'elle avait gagné (blessures, boucliers, Furie, Résonance) est perdu ;
la rejouer coûtera de nouveau son mana. La protection contre l'Eau arrête le
renvoi, et sans créature légale le sort refuse de partir sans rien payer.

- **Ressac** (Magie Rapide — Eau, 1 mana, commune ×2) : renvoyez une créature
  adverse ciblée dans la main de son propriétaire.
- **Courant de retour** (Sorcellerie — Eau, 3 mana, rare ×1) : renvoyez une créature
  adverse ciblée dans la main de son propriétaire, puis piochez une carte.

C'est un coup de tempo, pas une destruction : la menace reviendra, mais elle
aura coûté un tour et un paiement de plus. L'IA du sorcier cible la créature la
plus lourde et ne lance le renvoi que si la menace le justifie ; le profil
« contrôle » l'apprécie davantage. Côté joueur, le sort ouvre le choix d'une
cible adverse (jamais le sorcier), et l'aperçu d'une annonce nomme la créature
visée. Le deck reste à 40 cartes : un exemplaire de trois créatures communes
(Porteuse de cruches, Veilleuse des citernes, Vipère de verre) cède sa place.

Chaque carte a sa peinture dédiée dans le style huile sur toile de la
collection (`public/cards/ressac.jpg`, `public/cards/courant-de-retour.jpg`) —
le garde-fou du catalogue interdit tout partage d'illustration dans un même
deck.

### Où vit le code

- `src/games/rpgCards.js` — les deux magies (`effet: { type: 'retour-main', … }`,
  `pioche: 1` pour le Courant de retour) et le deck Marée des abysses à 40 cartes.
- `src/games/rpgDuel.js` — `renvoyerEnMain` (départ de la table vers la main,
  protection respectée, `majResonance` recalculé), le cas `retour-main` dans
  `appliquer`, et la validation de cible dans `rpgLancerMagie` (raisons
  `cible` / `protection` sans paiement).
- `src/games/rpgAI.js` — `meilleureCibleRenvoiIA` (la menace la plus lourde,
  hors créatures protégées) branchée sur `rpgCibleAuto`, et le score du renvoi
  dans `scoreCarte` (tempo + pioche éventuelle − coût).
- `src/games/RpgDuelPage.jsx` — `targetMode` rend le sort ciblable « ennemi »
  (ou « allié » si une carte renvoyait une créature amie), et le message de
  ciblage ne propose le sorcier que si la carte peut réellement le viser.

### Vérifications

```bash
npm run check:rpg     # tests moteur + IA, dont le renvoi en main (tests/rpg-maree.test.js)
npm run check:rpg-ui  # scénario jsdom « Ressac » : cible cliquée, créature rendue à la main adverse
npm run build
```

`tests/rpg-maree.test.js` vérifie que la créature renvoyée rejoint la main de
son propriétaire (jamais le cimetière), que le Courant de retour fait piocher,
que le Kraken renvoyé ne déclenche pas sa pioche de destruction, que la
protection et l'absence de cible bloquent le sort sans paiement, et que l'IA
annonce puis résout un Ressac sur la plus grosse menace. Le scénario de
`scripts/rpg-battle-smoke.jsx` rejoue le geste complet dans la vraie interface.

## Le Sablier : plus de carte morte sur le terrain

Une carte détruite pouvait rester posée sur la table, figée et comme engagée,
jusqu'à bloquer le duel. Les règles n'y étaient pour rien — le moteur enterrait
bien la créature : c'est **le temps qui passe autour de la table** qui laissait
des restes.

**1. L'image d'adieu survivait à son animation.** Quand une créature meurt, une
copie de sa carte reste une fraction de seconde à sa place, avec son inclinaison,
le temps de se dissiper : c'est elle, et non la créature, que le joueur voyait
« rester engagée sur le terrain ». Elle ne partait que sur une minuterie. Elle
se retire désormais par quatre voies : la fin de son animation
(`onAnimationEnd`), sa minuterie, un chien de garde réarmé à chaque changement
de la liste, et un ménage au retour d'arrière-plan (`visibilitychange`). Et
quand le joueur a demandé **moins d'animations** (réglage système), l'adieu
n'est plus affiché du tout : sans animation, ce n'était plus un adieu mais une
carte morte posée sur la table.

**2. La partie précédente parlait encore.** Le tour du sorcier s'anime par une
chaîne de minuteries. Quitter la table par « Menu » pendant ce tour, puis
lancer un nouveau duel, ne les annulait pas : elles atterrissaient sur la
partie neuve et y rouvraient un combat fantôme — plus moyen de finir son tour,
les cartes restaient figées dans leur dernier état. Chaque partie porte
désormais un numéro (`sessionDuelRef`) : une minuterie vérifie qu'elle
appartient toujours à la partie en cours avant d'agir, et `nouvellePartie()`
coupe tout ce qui était en vol.

**3. Une carte engagée n'est pas une carte morte.** Une créature qui a attaqué
reste couchée jusqu'au début du tour de son camp — c'est la règle. Mais elle
était affichée en gris complet et à 76 % d'opacité : exactement le langage
visuel d'une carte détruite. Le gris est maintenant léger, et un jeton
**« engagée »**, redressé à l'horizontale sur la carte couchée, dit ce qu'il en
est ; les lecteurs d'écran annoncent « engagée, elle se dégagera au début du
prochain tour ».

**4. Un contre allumé sans rien à contrer.** Le halo doré de la main était
calculé deux fois, à deux endroits. Un contresort (*Silence d'écume*, *Parade
du verre*…) apparaissait jouable hors d'une annonce adverse : le joueur le
tapait, confirmait, et rien ne se passait — indéfiniment. La main interroge
désormais la même règle que le clic (`peutJouerCarte`), et cette règle
consulte `rpgContreJouable()` : un contre ne s'allume que face à une annonce
adverse qu'il peut réellement viser.

**5. Filet de sécurité dans les règles.** `rpgActionsEtat()` retire toute
créature sans défense **à la fin de chaque geste public** du duel (pose, magie,
attaque, combat, fin de tour, annonce du sorcier), en rejouant les capacités de
destruction en cascade. Aucun chemin de dégâts n'oublie aujourd'hui d'enterrer
sa victime : le balayage ne change donc rien à une partie saine, mais un futur
malus de défense ne pourra plus laisser une carte morte sur le terrain.

### Vérifications

```bash
npm run check:rpg         # moteur : actions d'état, contre jouable ou non
npm run check:rpg-ghosts  # la chasse aux fantômes dans la vraie page
npm run check:rpg-ui      # inclut la chasse aux fantômes
```

`scripts/rpg-ghost-check.mjs` monte la page dans jsdom avec une horloge
virtuelle et joue **des duels entiers au pilote automatique**, sur grand écran
et au doigt : il joue des cartes, bloque, attaque, annule, répond aux annonces,
déplie les piles, fait pivoter l'écran en plein combat, quitte la table pour y
revenir — et, une fois sur trois, **rejoue sans attendre la fin des
animations**, comme un joueur impatient. Après chaque geste, y compris au
milieu d'une animation, il compare la table affichée à la vérité du moteur :
aucune créature à zéro défense en jeu, aucune carte affichée qui ait quitté le
terrain, aucune carte engagée que le moteur dit dégagée, aucune image de
destruction oubliée une fois l'horloge à jour. Deux épreuves ciblées complètent
les duels : la relance d'une partie pendant le tour du sorcier, et un retour
d'arrière-plan où **toutes les minuteries en attente sont perdues** — la table
doit se nettoyer d'elle-même.

C'est ce pilote qui a trouvé le contresort injouable : la graine 4 tournait en
rond à taper *Silence d'écume* sans jamais pouvoir finir son tour.

## Le Sablier : le mulligan de la main de départ

Le duel s'ouvrait sur une main déjà jouable : cinq cartes tombaient dans la
main, la barre du bas annonçait le plateau, et le premier tour commençait — avec
ou sans terrain. Or une main sans source de mana n'est pas une main : c'est un
tour perdu, deux si le paquet est avare. Le joueur découvre désormais sa
**main de départ en entier**, et il choisit ce qu'il en garde.

### La règle

- **Un volet, avant le premier tour.** `rpgNouveauDuel()` distribue les cinq
  cartes comme avant, mais la table est rendue `inert` : rien ne se pose, rien
  ne s'engage, « Fin du tour » est désactivé. Le halo doré de la main
  s'éteint — une carte allumée mais injouable enferme le joueur.
- **Des cartes 4:5, nues.** Chaque carte de la main de départ est la **face
  4:5** du jeu : l'illustration plein cadre, ses repères aux places du jeu —
  **la couleur en haut à gauche, le coût juste dessous**, et dans le bas
  **les plaques d'attaque et de défense du jeu** : l'épée sur fond d'or **contre
  le bord gauche**, le bouclier sur fond d'acier **contre le bord droit**, icône
  et chiffre côte à côte, **composées plus grandes qu'en main comme sur la
  table**. Une créature n'écrit rien d'autre — sa face n'annonce pas ce qu'elle
  est ; un **terrain** ou un **sort** porte en plus **sa ligne de type, centrée
  au-dessus des plaques**. **Rien d'autre n'est imprimé dessus** — ni nom, ni
  effet, ni drapeau : la carte est son image, et c'est le liseré doré qui dit ce
  qu'on met de côté.
- **Tout le texte passe par l'aperçu rapide.** Survoler une carte ouvre son
  aperçu complet (nom, type, coût, effets, statistiques) ; le volet le pose
  **au-dessus de lui** (`z-index: 1200`, sous l'aperçu au doigt de 1250), et
  c'est le seul aperçu vivant tant que la main est ouverte. Au doigt, où le
  survol n'existe pas, l'**appui long d'une seconde** — le geste du jeu, armé
  par la table — fait le même travail : la capacité de survol est **constatée**
  (`(hover: hover)`), jamais supposée.
- **Les cinq cartes, d'un seul coup.** La main se lit en entier : cinq cartes
  dans **une seule rangée**, jamais coupée par une barre de défilement. La
  taille d'une carte se mesure dans le volet, pas dans la fenêtre : la largeur
  d'une face vaut les 4/5 de la hauteur utile (ce que la carte garde autour
  d'elle est réservé), ou le cinquième de la largeur utile (cinq colonnes,
  quatre gouttières) si celle-ci est plus contraignante — plus large sur un
  moniteur, plus serrée sur un téléphone en paysage, mais toujours entièrement
  visible.
- **Toucher une carte la met de côté.** Un second toucher la reprend ; le
  compteur sous le volet dit « 2 cartes à changer » et le bouton principal
  nomme le geste (« Changer 2 cartes », « Garder cette main » quand rien n'est
  choisi).
- **L'échange ne coûte rien.** Les cartes choisies repartent dans le paquet,
  **le paquet est rebattu**, et le camp pioche autant de cartes qu'il en a
  écartées : la main reste à cinq. Écarter une carte pour en revoir une autre
  au hasard était une punition ; ici c'est un choix.
- **Un seul droit, des deux côtés.** Le sorcier profite du même échange, avec
  sa propre lecture : une main sans terrain part au tapis, une main qui a de
  quoi payer et de quoi jouer se garde, un paquet sans une seule source ne
  tente personne, et le niveau **Récit** ne renvoie jamais rien.
- **On relit ce qui entre.** Après un échange, le volet reste ouvert sur la
  main neuve, signale les cartes qui viennent d'entrer et résume le tour des
  deux camps ; « Commencer le duel » rend la table. Sans échange, le volet se
  referme d'un seul geste et le message d'ouverture garde la parole.

### Où vit le code

- `src/games/rpgDuel.js` — `rpgPeutMulligan(duel, cote)` et
  `rpgMulligan(duel, cote, index, rng)`. Le droit est consigné sur le duel
  (`mulliganFait`, `mainDepart`) : l'échange n'est légal que tant que la table
  est vide, qu'aucune carte n'est encore jouée et que la main est **exactement**
  la main de départ. Un échange refusé ne touche ni main, ni paquet, ni journal
  ; « je garde » ne bat même pas le paquet.
- `src/games/rpgAI.js` — `choisirMulliganIA(duel, cote)` : la lecture de la
  main par le sorcier, sur les mêmes critères de couleur et de coût que le
  reste du cerveau.
- `src/games/RpgDuelPage.jsx` — l'état `mulligan` (`choix` puis `resultat`),
  les composants `VoletMulligan` et `CarteMulligan` (l'aperçu rapide y est
  rendu, `variante="mulligan"`), la capacité `viewport.survol`
  (`(hover: hover)`) qui décide entre survol et appui long, et le verrou
  `mulliganOuvert` consulté par `peutJouerCarte`, `poserTerrain`, `engager` et
  `finDuTour` — une seule règle, la même que celle du halo doré.
- `src/games/rpg-battle.css` — `.rpg-mulligan` (volet posé sur la table, sous
  l'écran de rotation et l'aperçu au doigt), sa **scène mesurée** par requêtes
  de conteneur (`.rpg-mulligan__stage` : une hauteur tenue par le volet, sur
  laquelle les cinq colonnes se règlent, `cqw`/`cqh` en paysage), la **carte 4:5**
  (`.rpg-mulligan__card`, conteneur de taille en largeur : la couleur en haut à
  gauche, le coût juste dessous, et la pile `.rpg-mulligan__bas` en bas — le
  type centré pour les terrains et les sorts, puis les plaques
  `.rpg-card__stat--atk` / `.rpg-card__pt` du jeu, reprises telles quelles,
  simplement composées en `cqw` plus grand et posées chacune sur son bord
  (`justify-content: space-between`)), la réservation
  `--rpg-mulligan-text` de ce que la carte garde autour d'elle, et
  `.rpg-hover-card-preview--mulligan` qui pose l'aperçu au-dessus du volet ;
  `src/games/rpg-mobile.css` neutralise le survol au doigt sans toucher au
  liseré doré d'une carte mise de côté et, **en portrait tactile**, remplace la
  rangée par **deux lignes de trois puis deux cartes centrées** : trois colonnes
  et deux gouttières en largeur, deux faces 4:5 et une gouttière en hauteur,
  plafonnées à 180 px — sur 390 × 844, une face passe de 54 × 68 px à environ
  103 × 129 px, sans défilement (détail dans `docs/rpg/mobile-layout.md`).

### Vérifications

```bash
npm run check:rpg           # moteur et IA : 9 tests du mulligan
npm run check:rpg-mulligan  # le volet monté dans jsdom, geste complet
npm run check:rpg-ui        # inclut le mulligan et les duels au pilote automatique
```

`tests/rpg-duel.test.js` vérifie les règles dans le moteur : les cartes
désignées partent et sont remplacées en nombre, la main et le paquet ensemble
ne perdent ni ne créent rien, un seul échange par camp, les indices d'une main
de cinq exemplaires identiques sont respectés un par un, les valeurs vides ou
hors main sont ignorées, et le volet se ferme dès qu'une carte est posée ou
qu'un tour a été joué.

`scripts/rpg-mulligan-check.mjs` joue le geste dans la vraie page : le volet
s'ouvre sur les cinq cartes de la main, dans le même ordre qu'en main — chacune
avec sa **face 4:5**, son illustration, ses repères (coût, badge, **plaques
d'attaque et de défense du jeu, icônes dessinées et valeurs**) et **pas un mot
d'interface dessus** ; le survol ouvre l'**aperçu rapide** de la
carte (nom, type, effets), qui quitte la carte quand la souris la quitte ; la
table est `inert`, aucune carte n'est jouable et aucun terrain ne se pose ; le
toucher marque, démarque, annule ; la validation échange, montre la nouvelle
main avec ses cartes signalées, et rend la table sur « Commencer le duel » ;
une partie neuve rouvre le droit. Il tient aussi la feuille : une seule rangée,
jamais de défilement, la face 4:5 plafonnée par la hauteur utile **et** par la
largeur du volet, et aucun bloc de texte sur la carte.

`scripts/rpg-mobile-layout-check.mjs` mesure la main de départ au navigateur, à
trois tailles (téléphone en paysage, tablette, moniteur) : les cinq cartes sont
dans le cadre, entières, touchables, chacune garde le **4:5** du jeu (au pixel
près), **couleur en haut à gauche, coût en haut à droite, plaques d'attaque et de
défense pour les créatures** — l'attaque contre le bord gauche, la défense contre
le droit, et toutes deux **qui grandissent avec la carte** (≥ 18 px de haut sur
téléphone en paysage, ≥ 30 px sur moniteur) — **la ligne de type centrée pour un
terrain ou un sort**, rien d'autre d'écrit, et la rangée ne défile jamais. Il survole ensuite
une carte dans un contexte de bureau : l'aperçu rapide s'ouvre, décrit la carte
survolée, et se pose au-dessus du volet (`z-index: 1200`). Les duels au
pilote automatique de `scripts/rpg-ghost-check.mjs` valident le mulligan à
chaque graine, grand écran et doigt confondus.

## Le Sablier : La Dernière Liste — premier épisode illustré

Dans `/jeu/sablier-de-bab-el`, ouvrir **Histoire → Commencer le récit**.
L’épisode **Les absents** accompagne les cinq duels de la Tour des Listes :
Salem a ramené douze habitants que la Chambre des Heures a déjà rayés de la Liste.

- **Dix scènes**, une avant et une après chaque duel, avec résumé facultatif.
- **Un choix chez la Scribe**, repris chez Fériel puis dans deux épilogues ;
  mêmes duels et récompenses, aucune difficulté cachée.
- **Portraits fixes** : Salem, Yamina, Fériel et Tarek gardent leurs illustrations
  existantes. Un registre central donne à chaque personnage le même portrait
  dans ses dialogues, le journal, le briefing et le duel. Trois portraits
  manquants et un décor de greffe ont été ajoutés, sans repeindre les compagnons.
- **Mise en scène de roman visuel** : pendant les scènes, **deux personnages au
  maximum**, en sprites détourés qui **dépassent de l'écran** — le bas du
  personnage (les jambes) est coupé par le bord de l'écran lui-même, et la
  boîte de dialogue passe devant son buste. Sur téléphone en portrait, le duo
  se pose au-dessus de la boîte et c'est le bord supérieur de la bulle qui
  coupe le bas des personnages ; en paysage, ils remontent de part et d'autre
  d'une boîte centrale resserrée.
- **Journal** des scènes lues, des personnages et des douze noms, sans effet
  sur les décisions. Aucun chronomètre ; les scènes se lisent aussi en portrait.
- **Sauvegarde v2 locale** : migration des anciennes victoires, reprise à la
  réplique ou au choix en attente, victoire et scène de sortie conservées
  ensemble. Le plateau du duel n’est pas sauvegardé après fermeture de page.
- Les **cinq tours libres** sont conservées. Les combats déjà gagnés peuvent
  être passés pour lire le récit ; recommencer l’histoire ne retire ni cartes,
  ni victoires, ni decks. Les actes suivants ne sont pas encore scénarisés.

Contenu : `rpgStoryScenes.js` ; portraits : `rpgStoryCast.js` ; transitions :
`rpgStoryFlow.js` et `useRpgStory.js` ; lecteur : `RpgStoryScene.jsx`.
Voir le [scénario](docs/rpg/10-scenario-la-derniere-liste.md) et la
[bible visuelle / état de réalisation](docs/rpg/11-bible-visuelle.md).

```bash
npm run check:rpg                 # inclut les règles de récit et les références de portraits
npm run check:rpg-story-ui        # tours libres + vraie page : lecture, choix, victoire/défaite, reprise
npm run check:rpg-story-browser   # serveur Vite démarré et Chromium installé : deux branches, mobile, thèmes
```

## Le Sablier : le plein écran, du menu au duel

Le jeu (`/jeu/sablier-de-bab-el`) **se lance en plein écran**, sur ordinateur
comme sur téléphone, avec le même moteur que Mirage Rush et Vice City Rush
(`gameFullscreen.js` / `useGameFullscreen.js`). Son **interface d'avant-partie
en fait partie** : le menu Jouer, le mode Histoire, l'onglet Deck (catalogue et
atelier) et le Catalogue s'affichent déjà plein écran — le joueur ne parcourt
plus le menu dans une fenêtre pour découvrir le duel en plein écran ensuite.

| Geste | Effet |
|---|---|
| Ouverture de la page | la coque du jeu (`.rpg-battle`, couche fixe) occupe tout de suite tout l'écran (`is-immersive`, posée au montage, sans geste) ; le plein écran natif, que le navigateur exige dans un geste, part au **premier clic ou à la première touche** du joueur |
| Bouton **plein écran** du menu (à gauche de la barre des modes) | ouvre ou ferme, sur les quatre écrans du menu |
| Bouton **plein écran** de la barre du duel (à côté du son) | ouvre ou ferme en pleine partie |
| Touche **F** | ouvre ou ferme (Ctrl/Cmd/Alt + F et touche maintenue restent au navigateur ; un « f » tapé dans un champ — le nom d'un deck maison — ne fait rien) |
| **Lancer le duel**, un **étage de l'Histoire**, **Reprendre le duel**, **Activer le paysage** | le plein écran natif est redemandé dans le geste du bouton : une partie repart toujours plein écran, ordinateur compris |
| **Échap**, ou le geste « retour » d'Android | le navigateur referme le plein écran : la page suit, le jeu reste jouable dans la couche fixe, et rien ne le rouvre tout seul — la touche qui referme ne relance pas une demande |
| Retour au menu depuis le duel | le plein écran **reste ouvert** : la coque est le même nœud d'un écran à l'autre, et la session de paysage ne le possède plus |
| Quitter la page | le verrou de défilement est rendu et le plein écran refermé |

**Au doigt, il n'y a pas d'option fenêtré.** Sur téléphone (`viewport.mobile` :
`LetsPlayAndroid`, pointeur grossier ou écran de 1100 px au plus), le plein
écran est **obligatoire** : la couche fixe est posée au montage, et **aucun
bouton** — ni celui du menu, ni celui de la barre du duel — ne propose de
revenir à une fenêtre. Les deux boutons disparaissent du rendu
(`onToggleFullscreen` vaut `null`), la touche **F** ne fait rien au doigt, et le
plein écran natif part au **premier geste** puis est **rattrapé** : si le joueur
le referme (Échap, geste « retour », barre du système), le prochain geste sur la
coque le redemande. La seule sortie est de quitter la page. À la souris, rien ne
change : les deux boutons restent là et F ouvre et ferme.

- **Plein écran de base, épinglé.** La couche fixe est posée au montage de la
  page et le choix est « épinglé » : il traverse les écrans (menu, duel, decks,
  catalogue, fin d'étage) jusqu'à ce que le joueur le quitte.
- **Deux couches.** Le plein écran natif (Fullscreen API, préfixe WebKit compris ;
  dans l'APK, la WebView le prend en charge via `onShowCustomView`, qui pose le
  plein écran immersif du système) et la couche fixe `is-immersive`, qui couvre
  tout le viewport. Quand l'API manque ou refuse (iPhone, `iframe` sans
  `allowfullscreen`), la couche fixe seule suffit pour jouer : le Sablier occupe
  tout l'écran, marges d'encoche comprises. Le verrou de défilement est le même
  que celui des jeux d'arcade (`game-immersive-lock`), déclaré cette fois par
  `rpg-battle.css` pour ne pas dépendre du chargement d'un autre jeu.
- **La cible est la coque, pas la page.** Le plein écran natif porte sur
  `.rpg-battle` : l'en-tête et la barre du site restent dehors, seul le Sablier
  part en plein écran.
- **Un seul propriétaire.** `rpgLandscape.js` ne demande plus le plein écran :
  la page l'appelle avec `enter({ fullscreen: false })`, la session **attend** le
  plein écran de la page (`screen.orientation.lock` est refusé tant que le
  document n'y est pas) puis verrouille le paysage, sans délai quand il n'y a
  rien à attendre. Avant ce partage, le retour au menu refermait l'écran que le
  duel avait ouvert, et le menu ne pouvait pas être plein écran du tout.

### Où vit le code

- `src/games/gameFullscreen.js` et `src/games/useGameFullscreen.js` — le moteur
  partagé (voir « Mirage Rush : le plein écran ») ;
- `src/games/RpgDuelPage.jsx` — la coque `.rpg-battle` comme cible (`shellRef`),
  le plein écran de base au montage, la demande au premier geste (Échap exclu),
  la touche F, la demande dans le geste de lancement
  (`demanderPleinEcranEtPaysage`), les deux boutons — conditionnels quand
  `pleinEcranVerrouille` (`viewport.mobile`) est vrai — et le verrou au doigt
  (`onNativeExit` → redemande au geste suivant) ;
- `src/games/rpgLandscape.js` — l'attente du plein écran de la page avant le
  verrou d'orientation (`attendrePleinEcran`) ;
- `src/games/rpg-battle.css` — `body.game-immersive-lock`,
  `.rpg-battle.is-immersive`, les boutons `.rpg-mode-menu__fullscreen` et
  `.rpg-duel-nav__fullscreen` (même gabarit que le bouton son : la barre du duel
  tient dans une colonne de 200 px en paysage), l'icône `.rpg-fullscreen-icon`,
  et l'en-tête du menu en grille sur téléphone — le bouton monte à côté du
  titre, la barre des modes garde toute la largeur ;
- `src/games/FullscreenIcon.jsx` — l'icône SVG partagée (quatre coins qui
  s'écartent ou se rapprochent), jamais le glyphe ⛶.

### Vérifications

```bash
npm run check:rpg-fullscreen   # la page dans jsdom : plein écran de base, natif au premier geste et au lancement, menu ↔ duel, F, sortie du navigateur, repli sans API, verrou au doigt sans aucune sortie
npm run check:rpg              # cycle de vie de l'orientation et du plein écran (tests/rpg-landscape.test.js)
```

`scripts/rpg-fullscreen-check.mjs` monte la **vraie page** dans jsdom avec une
Fullscreen API de remplacement qui répond comme un navigateur (elle sait aussi
refuser, ou fermer « de l'extérieur » comme Échap). Elle vérifie que le menu se
lance en plein écran de base sans geste, que le premier clic demande le natif
sur la coque — pas sur `<html>` —, que le lancement d'un duel ou d'un étage
garde **le même nœud** en plein écran, que le retour au menu ne referme rien,
que F ouvre et ferme (et que ses combinaisons, la touche maintenue, la saisie de
texte et Échap ne font rien), et que le repli sans API tient. Elle ne dit rien
du rendu réel : pour cela, ouvrir le jeu dans un vrai navigateur (`npm run dev`)
et le passer en plein écran sur un grand écran, puis sur un téléphone.

## Le Sablier : le rail du tour au milieu de la table, et la main sans masque

Deux retouches du duel, l'une pour le regard, l'autre pour la place.

**1. Le tour se lit au milieu de la table.** L'indicateur de tour, les cinq
phases et « Fin du tour » vivaient au bas de la table, dans la barre de
commandes, à côté des actions de combat : pour savoir où en était le tour, il
fallait quitter les cartes des yeux. Ils forment maintenant un **rail**, en
colonne, posé au **milieu de la table**, à la verticale du centre — l'indicateur
d'abord, les cinq phases empilées ensuite, le bouton « Fin du tour » en dernier :
la lecture descend vers la main du joueur, dans le sens du tour lui-même.

| Élément du rail | Où il vivait | Où il vit |
|---|---|---|
| Indicateur de tour (`À VOTRE TOUR`, `TOUR DU SORCIER`, `À VOUS · RÉPONSE`…) | `.rpg-bottombar__status`, en bas à droite | `.rpg-turn-rail`, au centre |
| Les cinq phases (`PhaseTrack`) | dans `.rpg-bottombar .rpg-actions`, au-dessus des boutons | dans le rail, empilées verticalement |
| `↶ Annuler la dernière action` et `⧗ Fin du tour` | `.rpg-actions__turn`, au bout de la rangée de commandes | `.rpg-actions__turn` du rail, empilés |
| `Attaquer avec tous`, `Confirmer l'attaque`, `Annuler l'attaque`, `Résoudre le combat` | `.rpg-actions__combat` | le même bloc DOM, dans la barre du bas au doigt ; à la souris, la **colonne des actions** sous le rail (voir « Le Sablier : la main en éventail, la main du sorcier lisible ») |

- **Ce n'est pas un panneau.** Chaque élément garde sa pastille — la capsule de
  l'indicateur, le cercle de la phase, l'or du bouton — et la phase active
  allume la sienne ; le plateau peint reste visible entre elles.
- **Le rail ne prend pas le geste.** `pointer-events: none` sur la colonne,
  `auto` sur ses seuls boutons : une carte posée sous le rail reste jouable.
- **Il reste sous les dialogues.** `z-index: 42` : au-dessus des cartes (4) et
  de la main (40), sous le choix de mana (48), le voile de fin de duel (49) et
  la navigation (900). La carte qui vole passe au-dessus (1600).
- **Au doigt, il se cale entre la navigation et la main.** Le rail tactile
  reprend les repères de la grille — la rangée de navigation, la rangée de la
  main, le rembourrage de la table (`--rpg-touch-nav`, `--rpg-touch-hand`,
  `--rpg-touch-pad`) — et se centre entre les deux (`margin-block: auto`) : sur
  un 568 × 320, la bande de jeu fait ≈ 190 px et le rail ≈ 170, donc il ne
  recouvre jamais les cartes de la main.

**2. Plus de masque autour de la main.** La rangée de cartes avait une marge
réelle de chaque côté — `padding: 0 10px` sur le dock au doigt, `8px 10px 5px` à
la souris — et le dock tactile recadrait ce qui dépassait (`overflow: hidden`).
La main occupe désormais **toute la largeur de la table** : padding latéral nul
des deux côtés, plus de recadrage, la première et la dernière carte touchent les
bords. La bande ne s'appelle plus un masque dans les commentaires ; le voile noir
dégradé du bas, lui, a fini par partir aussi (voir « Le Sablier : le voile noir
retiré »), et la rangée de cartes a été reprise depuis (voir « Le Sablier : une
carte de la main, un doigt »).

### Où vit le code

- `src/games/RpgDuelPage.jsx` — le rail `.rpg-turn-rail` (indicateur,
  `PhaseTrack`, `.rpg-actions__turn`) entre la barre du bas et le dock de la
  main ; `.rpg-bottombar` ne garde que le journal et `.rpg-actions__combat` ;
- `src/games/rpg-battle.css` — `.rpg-turn-rail` (colonne absolue au centre de la
  table, `pointer-events`), `.rpg-phase-track` / `.rpg-phase-step` réécrits en
  capsules empilées, `.rpg-turn-rail .rpg-actions__turn` en colonne, la barre du
  bas réduite à `min(340px, calc(100vw - 230px))`, et les paddings latéraux de
  `.rpg-hand-dock` / `.rpg-hand` ramenés à zéro ;
- `src/games/rpg-mobile.css` — le rail tactile (repères de la grille, échelle du
  téléphone), la colonne de commandes qui ne porte plus que les actions de
  combat, et le dock de la main sans marge ni `overflow: hidden`.

### Vérifications

```bash
npm run check:rpg-ui      # le rail au centre, la main sans masque, dans la page et les deux feuilles
npm run check:rpg         # les règles du duel, inchangées
npm run check:rpg-mobile  # au doigt (Playwright) : rail centré au-dessus de la main, cibles de 44 px
```

`scripts/rpg-battle-ui-check.mjs` tient le contrat : le rail est une colonne
`position: absolute` centrée (`top`/`left` à 50 %, `translate(-50%, -50%)`,
`pointer-events: none`), ses boutons sont les seuls à prendre le clic, les cinq
phases s'empilent, la barre du bas ne porte plus l'indicateur de tour, et les
paddings latéraux de la main ont disparu des deux feuilles. Les duels au pilote
automatique de `scripts/rpg-ghost-check.mjs` rejouent six parties à la souris et
six au doigt avec le rail en place ; `scripts/rpg-mobile-layout-check.mjs`
mesure ensuite, à quatre tailles d'écran, que le rail reste centré dans la bande
de jeu, au-dessus de la main, et que « Fin du tour » y garde ses 44 px.

## Le Sablier : le voile noir retiré, et une carte de la main = un doigt

Deux retours de joueur, une seule page à corriger — le duel sur mobile et dans
l'application. Le premier : **le voile noir du plateau**. Le second : **le
sablier des cartes en main**, qui tombait à côté sur téléphone — on croyait
jouer une carte, c'en était une autre.

### 1. Le plateau est une peinture, plus de voile dessus

Chaque table portait un **dégradé noir en haut et en bas** (`--rpg-plateau-voile`)
et, à la souris, une vignette centrale par famille de terrain. L'intention était
d'asseoir l'encre crème de l'interface sur les fonds clairs — l'Erg du Sahara
monte à 142/255 en haut du cadre, les Ruines de Tipaza à 118, la glace du fjord à
170. Mais l'effet, à l'usage, était celui d'une **fenêtre sale** : un tiers de
chaque tableau noirci, des dunes et une mosaïque qu'on ne voyait plus, et, sur
les plateaux sombres (Terre de Damnation, Table des Heures), une bande grise qui
n'avait plus rien à éclaircir. Sur les petits écrans — téléphone, APK en paysage —
le voile occupait la moitié de la hauteur utile.

Tout est donc retiré : `--rpg-plateau-voile`, ses variables, `.card-table::before`
et les vignettes par plateau. **La lisibilité ne vient plus d'un filtre posé sur
l'image, mais de chaque texte**, qui porte son propre fond. Le calcul est le
même partout : *deux tiers d'ombre, un tiers de peinture* — soit un fond sous
0,16 de luminance, et un contraste d'environ **4,5:1** pour l'encre crème, contre
~2,9:1 posée à même la dune.

| Ce qui se lisait sur le voile | Ce qui le porte maintenant |
|---|---|
| Les deux plaques des sorciers (`LE SORCIER`, `VOUS`, PV, compteurs de zones) | leur capsule, déjà en place (`rgba(18, 15, 16, .92)`) : inchangée |
| La barre de navigation du duel (`LE SABLIER`, Menu, Deck, Catalogue, son, plein écran) | sa capsule `rgba(10, 9, 13, .84)`, inchangée |
| L'indicateur de tour, les cinq phases, « Fin du tour » | leur rail, capsules et or déjà posés |
| Les compteurs de paquet et de cimetière (`35`, `PAQUET`, `CIMETIÈRE`) | une capsule ajoutée : `padding: 5px 8px 4px`, dégradé `rgba(9, 7, 6, .66)` → `rgba(7, 7, 11, .58)` |
| Le journal du duel | sa capsule densifiée (`rgba(6, 6, 14, .56)`, opacité 0,9 au lieu de 0,16 × 0,72) |
| Les libellés de la rangée de la main (« VOTRE MAIN · TOUCHEZ UNE CARTE POUR AGIR ») | retiré avec le voile : c'était une consigne, et le duel se joue sans consignes |
| Augmenter la largeur du dock et des rangées de cartes sur les plateaux clairs | rien : les cartes sont opaques, leur ombre suffit |

Les cartes, elles, se détachent par leur **ombre** (`box-shadow`), jamais par un
aplat sur le décor : c'est la règle du duel tactile — aucun panneau opaque sur le
champ de bataille — qui reste entière.

**Une exception, revenue plus tard et volontairement bornée : la vignette des
deux bords** (voir « Le Sablier : la vignette du plateau », plus bas). Ce n'est
pas le voile : deux dégradés noirs de quelques dizaines de pixels, en haut et en
bas du cadre, qui s'éteignent avant le premier champ — la peinture du milieu, les
dunes, la mosaïque et les cartes n'y perdent rien. Le doigt reçoit exactement le même
traitement que la souris ; il ajoute simplement ses propres capsules à
l'échelle du téléphone (barre de navigation et plaques des sorciers, resserrées
dans la première rangée de la grille tactile).

### 2. Une carte de la main, un doigt

La rangée de la main, au doigt, était devenue une **grille** :
`grid-template-columns: repeat(var(--hand-count), minmax(0, var(--duel-card)))`.
Dès que la place manquait, les colonnes rétrécissaient sous la taille des cartes,
qui débordaient alors de leur piste — et c'est la carte **suivante** qui passait
par-dessus ; sur les tout petits écrans, un `margin-left` négatif les faisait
carrément s'empiler. Mesuré sur un 844 × 390 avec huit cartes : une seule carte
(sur huit) répondait réellement au doigt en son centre ; les autres étaient
couvertes par leur voisine de droite. Le joueur touchait la carte qui était
devant son doigt, pas celle qu'il visait — d'où le « le sablier ne marche pas ».

La rangée est maintenant une **simple ligne qui partage sa largeur** :

```css
.rpg-battle--touch .rpg-hand .rpg-hand__card,
.rpg-battle--touch .rpg-hand .rpg-hand__pile {
  width: clamp(var(--rpg-hand-min), calc((100% - (var(--hand-count) - 1) * var(--rpg-hand-gap)) / var(--hand-count)), var(--duel-card));
}
```

- **aucun recouvrement, jamais** : chaque carte est une cible entière, et le doigt
  qui touche son centre joue **cette** carte ;
- la **largeur descend** quand la main s'allonge — toutes ensemble, jusqu'au
  plancher tactile `--rpg-hand-min: 34px` — et la carte ne dépasse jamais la
  taille du champ de bataille (`--duel-card`, 17dvh) ;
- `justify-content: safe center` : une main courte reste centrée sous la table,
  et dès que la rangée déborde, la première carte reste atteignable ;
- sous le plancher — beaucoup de cartes hétéronymes sur un écran étroit — la
  rangée **défile horizontalement** (glissement, `scroll-snap` d'une carte par
  cran, barre masquée), au lieu de tasser huit cartes dans 386 px ;
- les **piles d'homonymes** (`×N`) comptent pour un emplacement : le compteur est
  pris avant que la place ne manque, ce qui laisse les grandes cartes plus
  longtemps.

Le grand écran ne change pas : une carte par emplacement, à sa taille, et la
souris garde son survol, son glisser-déposer et son défilement.

### Où vit le code

- `src/games/rpg-battle.css` — les couleurs de repli seules pour les six plateaux
  (plus aucune variable de voile ni `.card-table::before`), la capsule des
  compteurs de piles (`.rpg-card-pile`) et le journal densifié
  (`.rpg-bottombar .rpg-log`) ; le dock de la main perd son dégradé de bas de
  table (`background: none`) ;
- `src/games/rpg-mobile.css` — les capsules du duel tactile (barre de navigation,
  plaques des sorciers), le libellé de la main retiré, et la rangée de cartes
  réécrite : variables `--rpg-hand-gap` / `--rpg-hand-min`, `width: clamp(...)`,
  `justify-content: safe center`, défilement horizontal et `scroll-snap` ;
- `src/games/RpgDuelPage.jsx` — rien : `--hand-count` était déjà posé par la page
  sur la rangée (il compte les **emplacements**, piles comprises).

### Vérifications

```bash
npm run check:rpg-ui      # plus un pixel de voile, et les capsules qui le remplacent
npm run check:rpg-mobile  # au doigt (Playwright) : aucune carte recouvrée, huit cartes atteignables
npm run check:rpg         # les règles du duel, inchangées (286/286)
npm run build
```

`scripts/rpg-battle-ui-check.mjs` interdit désormais toute trace du voile
(`--rpg-plateau-voile`, `.card-table::before`, vignettes par plateau) et exige le
chrome qui le remplace : capsule des compteurs de piles, journal densifié, et, au
doigt, capsule de la barre de navigation et des plaques. `scripts/rpg-mobile-layout-check.mjs`
mesure la main aux quatre tailles d'écran — **zéro recouvrement**, chaque carte
visible répondant au doigt en son centre, largeur ≥ 34 px, première carte
atteignable — puis remplit la rangée de huit cartes factices et touche chacune
après l'avoir amenée dans le champ : **8/8**. Il vérifie aussi que « Annuler la
dernière action » occupe la rangée au-dessus du couple « Attaquer avec tous /
Fin du tour » dans le rail de droite (la vérification datait d'avant le
déplacement des commandes).

L'APK n'a pas besoin d'être reconstruite : le duel vit dans la page servie par le
site, donc les deux correctifs — le voile et la main — arrivent dans l'application
dès que le site est déployé, au prochain lancement du jeu.


## Le Sablier : la vignette du plateau, en haut et en bas

« Ajoute une vignette noire en haut et en bas du plateau, en dessous de la
main. »

Le cadre se referme sur ses bords. Deux **dégradés noirs** entrent par le haut et
par le bas de la table et se fondent avant d'atteindre le champ de bataille : la
navigation et les plaques du sorcier se posent sur une ombre, la rangée de la
main sort d'une pénombre, et le milieu de la table — les dunes de l'Erg, la
mosaïque de Tipaza, les cartes posées — garde sa peinture intacte.

**Ce n'est pas le voile d'autrefois.** Celui-là prenait un tiers de la hauteur,
noircissait la peinture de part en part et faisait ressembler chaque table à une
fenêtre sale ; il a été retiré (voir « le voile noir retiré », plus haut). La
vignette est une **bande** : `17 %` de la hauteur en haut, `23 %` en bas, avec
quatre paliers de transparence qui s'éteignent à zéro — `rgba(6, 5, 9, .82)` au
ras du bord haut, `.9` au ras du bord bas, rien au-delà. Sur un 1440 × 900, cela
fait 153 px et 207 px : la main (198 px) tient dans la bande du bas, et la
première rangée de cartes du PC commence à `21 %` — au-dessus de la bande haute,
jamais dedans.

| | Valeur | Ce que ça donne |
| --- | --- | --- |
| Bande du haut | `0 → 17 %`, `.82 → 0` | le cadre se referme sous la navigation et les plaques du sorcier |
| Bande du bas | `0 → 23 %`, `.9 → 0` | la main se détache du décor, ses cartes gardent leur ombre |
| Milieu de la table | `17 % → 77 %` | peinture nette : ni voile, ni filtre |
| Pointeur | `pointer-events: none` | c'est un fond, jamais une cible |
| Sous un aperçu | `opacity: .72` | la peinture passe au flou, le bord du cadre reste fermé |

**Elle passe derrière la main.** Le calque (`.rpg-plateau-vignette`) est monté
juste après le jumeau de la peinture (`.rpg-plateau-fond`), donc **avant** les
rangées, les cartes et le dock de la main dans l'ordre du document : à
`z-index: 0` contre `42` pour la main, ce sont les cartes qui recouvrent la
vignette, et non l'inverse. Un fond noir sous la main ne mange donc aucune carte :
il donne du relief à celles qui débordent de la bande.

Les pourcentages suivent la hauteur de la table : la même proportion sur un
1440 × 900, sur un 844 × 390 au doigt et sur l'APK en paysage — nulle part la
bande du bas ne rejoint la rangée des cartes posées (`49 %` au PC).

`scripts/rpg-battle-ui-check.mjs` tient le contrat : le calque est monté dans la
page (`<span class="rpg-plateau-vignette" aria-hidden="true" />`), il est en
`position: absolute; inset: 0`, `pointer-events: none`, `z-index: 0`, il porte
**deux** `linear-gradient` (`to bottom`, `to top`) qui s'éteignent à `17 %` et
`23 %`, aucun aplat ni `inset` d'ombre, et il est placé **avant** la main dans le
document. Les assertions du voile, elles, restent : pas de `--rpg-plateau-voile`,
pas de `.card-table::before`, pas de vignette par plateau.


## Le Sablier : les six decks de départ recréés

Les six boîtiers de `RPG_DECKS` sont construits à partir des recettes de
`src/games/rpgDeckRecipes.js`. Chaque recette conserve une signature liée aux
mécaniques déjà présentes au catalogue ; `rpgDeckComposer.js` complète ensuite
les places par identité, rareté et puissance.

**Règles des starters :** quarante cartes, au moins seize terrains, des communes,
des inhabituelles, des rares et exactement une mythique distincte par deck. Les
plafonds comptent les cartes rares **distinctes non-terrain** : quatre dans les
cinq premiers boîtiers, six pour le Serment du Soleil rouge. Les copies restent
soumises à la limite de chaque carte. Les boîtiers restent jouables d’entrée,
mais leurs cartes rares et mythiques ne sont pas ajoutées à la collection de
l’atelier ; toutes les mythiques absentes des starters sont révélées par un
étage et s’obtiennent dans les boosters du Souk.

### Composition et raretés

Le tableau indique les copies, terrains compris séparément. Chaque deck totalise
40 cartes ; la dernière colonne compte les types de cartes rares distincts, pas
leurs exemplaires.

| Deck | Terrains | Communes | Inhabituelles | Rares | Mythiques | Rares distinctes max. |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Veilleurs du Désert | 17 | 5 | 7 | 10 | 1 | 4 |
| Cour des Djinns | 18 | 12 | 2 | 7 | 1 | 4 |
| Sentiers de cendre | 17 | 6 | 8 | 8 | 1 | 4 |
| Marée des abysses | 16 | 12 | 1 | 10 | 1 | 4 |
| Serment des Neuf Hivers | 17 | 9 | 3 | 10 | 1 | 4 |
| Serment du Soleil rouge | 16 | 9 | 3 | 11 | 1 | 6 |

### Signatures et mythiques

| Deck | Mécaniques mises en avant | Mythique du boîtier |
| --- | --- | --- |
| **Veilleurs du Désert** | Butin, protection, équipements et récupération de cartes | Takouba de Tin Hinan |
| **Cour des Djinns** | dégâts en vagues, effets à la mort, retour différé d’Anqa, Harakiri et Résonance samouraï | Anqa des braises |
| **Sentiers de cendre** | Pétra et mana bicolore, Butin, équipements, Attaque ciblée | Fériel |
| **Marée des abysses** | contresorts, rebonds, Vipère de verre et serpents du Bâton des citernes | Léviathan |
| **Serment des Neuf Hivers** | Furie, Résonance, gel et contrôle du combat | Maître du marteau |
| **Serment du Soleil rouge** | Harakiri, Résonance samouraï et Bannière du Daimyō | Kagutsuchi, flamme originelle |

Les autres mythiques — par exemple Salem, Tarek et Tin Hinan chez les Veilleurs,
les bêtes marines hors du Léviathan, ou Cavalier des deux sabres, Orochi et
Susanoo pour le Soleil rouge — restent hors de la dotation : leur étage ouvre
leur présence dans le vivier, puis un booster peut les donner. Les six decks ne
contiennent donc jamais toutes les mythiques de leur identité.

Pour équilibrer les archétypes, le Sonneur fêlé passe de rare à inhabituelle et
l’Appât de la meute de commune à inhabituelle. Le Sonneur rejoint ainsi la
dotation de départ et n’est plus listé comme carte à révéler à Abysses 1 ; le
catalogue de révélations continue de couvrir toutes les cartes qui ne sont pas
dans la dotation.

### Composeur et contrôles

- `src/games/rpgDeckComposer.js` applique les plafonds globaux des starters à la
  signature comme au remplissage. Les recettes de l’Histoire gardent leurs
  plafonds séparés par famille pour préserver la rampe des Tours.
- `src/games/rpgCards.js` expose les six listes composées et les descriptions
  actualisées des boîtiers ; l’illustration de chaque boîtier est une carte
  effectivement présente dans sa liste.
- `tests/rpg-decks-puissance.test.js` vérifie les 40 cartes, la composition par
  recette, les quatre raretés, l’unique mythique, les plafonds rares, les cartes
  absentes accessibles dans les boosters et l’identité chromatique.
- Les tests de collection, de boosters, d’armes, de Marée et du Soleil rouge
  suivent également la nouvelle composition.

Vérifications :

```bash
npm run check:rpg-decks
npm run check:rpg
npm run check:rpg-ui
npm run build
```


## Le Sablier : les chiens de sable de Tarek

Le Porteur ne vient plus seul. **Tarek garde son aura** — tant qu'il est en jeu,
les créatures Sable de son camp gagnent +1/+1 — et il gagne une **capacité
d'arrivée** : quand il arrive en jeu, il crée **deux chiens de sable 1/1 sans
coût**. La carte imprimée le dit d'une ligne, dans l'ordre où les effets se
produisent :

> Quand Tarek arrive en jeu, il crée deux chiens de sable 1/1 avec Rapidité
> sans coût. Tant que Tarek est en jeu, vos créatures Sable **adjacentes**
> gagnent +1/+1.

Aucun sable n'est payé pour eux : le coût de Tarek (5) est le seul paiement de
l'arrivée. Ce sont des **créatures-jetons** (`RPG_JETON_CARDS`), un nouveau
genre de fiche du catalogue :

- **elles se battent comme les autres** — elles attaquent, bloquent, encaissent
  et meurent exactement comme une créature posée depuis la main, avec le mal
  d'invocation habituel ;
- **elles ne viennent d'aucune main et n'y retournent pas** — un effet de renvoi
  (`retour-main`, Ressac ou Courant de retour) les fait **cesser d'exister** au
  lieu de les rendre à leur propriétaire : sans cette règle, un chien de sable
  deviendrait une carte gratuite et rejouable ;
- **elles n'appartiennent à aucune collection** — hors de `RPG_DUEL_CARDS`,
  donc ni dans les decks, ni dans l'atelier, ni dans le draft : seuls les effets
  du catalogue les font entrer en jeu ;
- **elles subissent les auras du camp** — Tarek étant lui-même une source Sable,
  ses deux chiens arrivent sur la table à **2/2**, comme n'importe quelle
  créature Sable du camp, et retombent à 1/1 s'il quitte la table.

L'aura ne change pas de règle : Tarek ne renforce que **son** camp, et les
chiens créés par le Tarek du sorcier appartiennent au sorcier.

### Où vit le code

- `src/games/rpgCards.js` — `RPG_JETON_CARDS` (la fiche `chien-de-sable`, 1/1,
  coût 0, `jeton: true`), `jetonById`, `creatureById` qui résout aussi les
  jetons, le catalogue indexé par `cardById` qui les peint sans les rendre
  jouables, et le champ `arrivee` de Tarek (`{ type: 'jetons', jeton:
  'chien-de-sable', nombre: 2 }`).
- `src/games/rpgDuel.js` — le cas `jetons` d'`appliquer` (création des
  entités, journal du duel « TAREK crée 2 chiens de sable 1/1 sans coût »),
  `creerEntiteCreature` qui marque `jeton: true`, `renvoyerEnMain` qui fait
  disparaître un jeton, et la garde de `rpgJouerCreature` : seuls les effets
  d'arrivée **qui désignent une cible** reçoivent un `cibleId`, si bien que la
  création de jetons ne peut pas être interceptée par le contresort de Boualem
  ni par une cible transmise par défaut.
- `src/games/rpgAI.js` — la valeur des jetons dans l'évaluation des cartes
  (`arrivee.type === 'jetons'` : deux corps de plus sur la table).
- `public/cards/chien-de-sable.jpg` — la peinture des deux chiens, livrée au
  format de la face (1024×1280, plein art 4:5), dans la palette et la matière
  de l'illustration de Tarek ; c'est aussi la vignette que la table affiche
  pour chaque jeton.
- `src/games/rpgCardLessons.js` — la fiche « Une arrivée peut créer des
  créatures-jetons » du guide des cartes, illustrée par Tarek et son chien.

### Vérifications

```bash
npm run check:rpg         # tests moteur : l'arrivée de Tarek, les jetons, le renvoi, Boualem
npm run check:rpg-ui      # scénario jsdom : cinq Déserts, Tarek posé, deux chiens sur la table
npm run build
```

`tests/rpg-duel.test.js` vérifie que Tarek arrive avec **deux** chiens de sable
marqués `jeton`, qu'ils sont 2/2 sous son aura, qu'ils frappent le sorcier au
tour suivant, qu'un renvoi en main les fait disparaître (ni main, ni cimetière),
qu'aucun deck ni le catalogue jouable ne les contient, et que Boualem ne contre
pas leur création. Le scénario ajouté à `scripts/rpg-battle-smoke.jsx` rejoue le
geste dans la vraie interface — cinq Déserts, Tarek posé — et exige les deux
cartes de chiens de sable sur la table, leur peinture, leurs 2/2 et la ligne du
journal.

## Le Sablier : l'appui long qui tient, et un jeu qui ne devient plus sourd

Sur l'application, l'aperçu par **appui long** tombait parfois à l'eau — « rien
ne se passe » — et le jeu, derrière, ne répondait plus : ni carte, ni action, ni
aperçu. Trois mécanismes se croisaient, tous du côté tactile :

- **le clic qui suivait la levée du doigt n'était plus avalé.** L'aperçu s'ouvre
  à une seconde de contact — le doigt tient encore — et le clic synthétique qui
  naît de la levée devait être avalé pour ne pas refermer le volet à peine ouvert.
  Mais l'avalage n'était armé que par le `pointerup` : tout ce qui interrompait
  le geste **après** le déclenchement (un `scroll` du rail de main, l'`autoFocus`
  du volet, un `pointercancel` de WebView) retirait l'écouteur de levée, le clic
  passait, le volet se fermait dans la même foulée — le joueur ne voyait rien ;
- **l'annonce du sorcier désarmait l'appui long en cours**, et son voile
  interceptait tous les gestes du plateau : entre deux, la consultation devenait
  muette. Désormais l'annonce ne touche jamais à un appui déjà armé, et son
  volet d'aperçu s'ouvre **au-dessus** du voile de l'annonce ;
- **la coque Android laissait au système le dernier mot.** La WebView restait
  `longClickable` (menu « enregistrer l'image », sélection de texte — qui cassent
  sa chaîne tactile jusqu'à la réouverture) et le `SwipeRefreshLayout` prenait
  le doigt dès qu'il traînait vers le bas : `pointercancel` pour l'appui long, et
  parfois un **rechargement de la page en pleine partie**. La WebView est
  désormais `setLongClickable(false)`, et le pull-to-refresh est désarmé pendant
  le duel — comme l'orientation y est déjà verrouillée.

Deux filets de sécurité ferment les cas « l'écran ne répond plus » : le vol de
carte (`is-card-flight-active`, qui rend la table `pointer-events: none`) se
résout de force au bout de 2,5 s si sa minuterie est avalée — le jumeau du
`purgeGlisser` déjà en place — et la purge de glisser range aussi le fantôme et
les écouteurs du glisser-déposer tactile. Un second doigt, enfin, ne désarme plus
l'appui du premier : seul un geste qui armerait vraiment un appui long reprend
la main (`peutDemarrerAppuiLong`).

### Où vit le code

- `src/games/rpgLongPress.js` — l'avalage du clic s'arme à **la fin du geste**
  quand l'aperçu s'est ouvert, quel que soit le chemin (levée, annulation,
  défilement, page cachée) ; `peutDemarrerAppuiLong(event)` partage avec la page
  le filtre doigt/stylet.
- `src/games/RpgDuelPage.jsx` — l'appui long ne s'efface plus devant l'annonce,
  le volet d'aperçu s'affiche au-dessus d'elle, son bouton prend le focus sans
  faire défiler (`focus({ preventScroll: true })`), le vol de carte a son chien
  de garde de 2,5 s, `libererDuelPourLecture` ne laisse plus aucun geste en
  suspens, et toute la coque refuse le menu contextuel natif.
- `src/games/rpg-battle.css` — sélection de texte et callout natif étouffés sur
  la coque du jeu (les champs de saisie gardent leur sélection).
- `android/.../MainActivity.java` — `setLongClickable(false)`, `onLongClickListener`
  consommateur, retour haptique coupé, et pull-to-refresh désarmé sur le duel
  (`onPageFinished` et `setDuelLandscape`). **Cette partie native demande de
  reconstruire l'APK** ; tout le reste est déjà en ligne.
- `tests/rpg-long-press.test.js` — le scénario « interrompu après le
  déclenchement » : `scroll`, `pointercancel` et `blur` ne laissent plus passer
  le clic qui suit. `scripts/rpg-preview-smoke.jsx` rejoue la même course dans
  la vraie page, aperçu ouvert à la fin.

## Le Sablier : la main en éventail, la main du sorcier lisible, et les commandes du combat sous le pouce

Trois retouches du duel, un même propos : la table se lit d'elle-même.

**1. La main du joueur s'ouvre en éventail — à la souris.** La page pose sur
chaque carte sa place dans la rangée (`--hand-fan`, un nombre signé, nul au
centre) et son carré (`--hand-fan-arc`) ; `rpg-battle.css` en déduit un pas
d'angle resserré dès que la main s'allonge (`22deg / (N − 1)`, plafonné à 3,6°),
une ouverture latérale de 2 % de la largeur de la carte et une **descente en
arc** de 0,35 % de sa hauteur (bornée à 9 px) — nulle au centre, maximale aux extrémités. La carte
survolée **se soulève dans son axe** (32 px, ×1,06) : elle garde son inclinaison
et sa place, l'œil ne perd pas celle qu'il vise ; le glisser-déposer ne la
redresse qu'à peine (26 px, ×0,94). Les images-clés de la pioche citent les mêmes
trois repères : une carte qui arrive se pose directement dans l'éventail, sans
rattraper sa place après coup.

Au doigt, les trois repères sont remis à zéro (`rpg-mobile.css`, `@media (hover:
none), (pointer: coarse)`) : « une carte = une cible » interdit le recouvrement,
l'éventail reste donc l'affaire de la souris — et il revient dans une **fenêtre
étroite pilotée à la souris**, que la présentation tactile rhabille (bloc `@media
(hover: hover) and (pointer: fine)`). Le décollage du vol d'une carte se mesure
désormais sur sa boîte inclinée (`mesurerBoiteCarteMain`) : une carte de
l'éventail ne part plus de la place — plus large — de sa boîte droite.

**2. La main du sorcier grossit.** Les cartes face cachée du sorcier étaient des
vignettes (54 × 70, chevauchées de 18 px) : au-dessus de la ligne ennemie, elles
se lisaient comme un simple compteur. Elles passent à **78 × 101** — la taille
d'une carte du champ de bataille —, chevauchées de 26 px, bord de 4 px et rayon
de 9 px, l'écart et l'inclinaison de chaque carte (`--card-angle`, `--card-rise`)
restant ceux de la page. Sept cartes tiennent ainsi sur ≈ 390 px, dans la bande
libre au-dessus de la première rangée ennemie ; sous 620 px de large elles
retombent à 52 × 67. La rangée reste inerte (`pointer-events: none`). Au
doigt, elle n'est plus effacée : elle revient **dans la bande de navigation**,
à l'échelle de cette rangée — voir « Le Sablier au doigt : la main du sorcier
face cachée » dans `docs/rpg/mobile-layout.md`.

**3. « Confirmer l'attaque » et « Résoudre le combat » changent de camp.** Les
deux commandes vivaient dans une barre flottante posée au milieu de la table
(`right: 360px`, `bottom: 200px`), à hauteur des créatures alliées : la commande
la plus importante du tour se lisait au milieu des cartes, et sa place bougeait
avec les rangées. À la souris, la barre du combat rejoint maintenant la **colonne
des actions**, à droite — celle de l'indicateur de tour, des cinq phases et de
« Fin du tour » —, juste au-dessus de la main du joueur : le rail et la barre
partagent la même largeur (`--rpg-actions-column`), la colonne se lit d'un seul
trait, du tour vers le combat puis vers la main. Les deux commandes s'empilent
sur toute la largeur de la colonne, la principale d'abord (58 px), l'annulation
ensuite, en retrait. Le rail ne flotte plus au milieu de la bande libre : il
**s'appuie juste au-dessus des deux commandes** (`bottom` +
`height: max-content`), les cinq phases, « Attaquer avec tous » et « Fin du
tour » se lisant d'un seul bloc posé sur le combat — et quand une magie est
annoncée, la fenêtre de réponse se glisse sous les deux commandes : le rail
remonte de sa hauteur, pour ne jamais la couvrir.

Et elles s'allument. Le fond sombre discret cède la place à un **aplat clair
écrit en sombre** : bleu glacé pour « Confirmer l'attaque » (la teinte du cadre
d'Eau qui la bordait déjà), **or** pour « Résoudre le combat » (l'or de « Fin du
tour », la teinte qui annonce une étape du tour dans ce duel), avec un halo qui
respire doucement tant que la commande est disponible (2,6 s ; jamais grisée, et
`prefers-reduced-motion` l'éteint). Le contraste ne dépend plus de la peinture du
plateau : la commande du combat se voit avant qu'on la cherche. Au doigt, les
tailles restent celles du téléphone mais l'aplat clair demeure ; sous 620 px de
large, la colonne rend la place à la disposition compacte du doigt.

### Où vit le code

- `src/games/RpgDuelPage.jsx` — la place de chaque carte dans la rangée
  (`--hand-fan`, `--hand-fan-arc`, posés en ligne sur les cartes de
  `.rpg-hand`) et `mesurerBoiteCarteMain()`, la mesure du vol sur la boîte
  inclinée ;
- `src/games/rpg-battle.css` — « L'éventail de la main » (les trois repères
  dérivés sur `.rpg-hand__card`, puis le `transform` de la souris, son survol et
  son glisser), la main du sorcier agrandie (`.rpg-hidden-hand__card`), « La
  colonne des actions » et « La commande principale du combat » ;
- `src/games/rpg-mobile.css` — les repères de l'éventail remis à zéro au doigt,
  et la liste des fonds sombres, où ne restent que les commandes en retrait
  (annuler, attaquer avec tous, annuler l'attaque).

### Vérifications

```bash
npm run check:rpg-ui      # l'éventail, la main du sorcier, la colonne et les deux aplats, dans la page et les deux feuilles
npm run check:rpg         # les règles du duel, inchangées
npm run check:rpg-mobile  # au doigt (Playwright) : la main reste mesurée carte par carte, sans recouvrement
```

`scripts/rpg-battle-ui-check.mjs` tient le contrat : les trois repères de
l'éventail et leur remise à zéro au doigt, la boîte du vol mesurée sur la carte
inclinée, la taille de la main du sorcier (78 × 101, puis 52 × 67 sous 620 px),
la colonne des actions (même largeur que le rail, barre empilée sur toute la
largeur), les deux aplats clairs et leur halo, l'extinction du halo quand la
commande est grisée ou que `prefers-reduced-motion` est demandé — et l'interdit
qui va avec : le fond sombre ne doit plus jamais repeindre ces deux commandes.

## Le Sablier : les repères ronds, et l'aperçu collé à la carte

Quatre retouches de présentation du duel, puis les cadres un peu plus épais,
aucune règle touchée : les repères imprimés sur les faces gardent la même
taille d'un support à l'autre, et l'aperçu au survol cesse de flotter loin de
la carte qu'il décrit.

**1. Le disque de mana des cartes posées reste rond, sur PC.** La table à la
souris l'écrasait en ellipse (`min-width: 36px`, `height: 25px`, rembourrage
latéral) : il devient une **boîte carrée de 30 px** (`aspect-ratio: 1`,
`padding: 0`, `border-radius: 50%`), son chiffre passe à **15 px** — un disque,
comme partout ailleurs dans le jeu.

**2. La pastille de couleur prend la taille du disque.** En haut à gauche de
la face, le repère d'élément cesse d'être le parent pauvre du coût : **30 px
sur la table** — le diamètre du disque —, **`min(28px, 30%)` dans la main** —
le disque de la main, borné pour les petites faces —, et des deux côtés le
même **glyphe de 15 px dans un liseré de 2 px** (pastilles hybrides comprises,
chacune à son liseré). Couleur et coût se lisent enfin à la même échelle.

**3. L'aperçu rapide montre sa couleur à l'échelle de sa face.** Sa face est
une grande face — celle du catalogue, de la carte annoncée — mais sa pastille
gardait le petit gabarit des cartes en jeu (23 px au plus, glyphe de 13 px).
Elle passe à **`clamp(28px, 17%, 38px)`, glyphe de 19 px et liseré de 2 px** :
la couleur qu'il faut lire pour décider se voit à la taille de la carte qui
la porte.

**4. L'aperçu au survol se colle à la carte survolée.** Il se posait d'après
une taille devinée (680 × 400) : trop grand, il rebondissait aux bords de la
fenêtre et se retrouvait loin de la carte. Désormais `placerApercuSurvol()`
mesure la **boîte réelle du panneau** rendu, **retire sa marge intérieure**
(le rembourrage, lu en style calculé) pour que la face elle-même touche
presque la carte, **choisit le côté qui a la place** — à droite d'abord — et
**bascule à gauche si le bord déborde** ; en hauteur, le haut de la face
s'aligne sur celui de la carte et le panneau remonte si son bas sortirait.
Le panneau est **reposé avant peinture** (`useLayoutEffect`) : le joueur ne
le voit jamais sauter. Le même `panelRef` sert l'aperçu du duel, celui du
menu et celui du **mulligan**, qui se colle lui aussi à la carte lue.

**5. Les cadres des cartes, un peu plus épais — puis un cran de plus.**
L'anneau de couleur qui porte l'élément grandit, sur tous les gabarits à la
fois — normal **4,5–6 px**, grand **6–8 px**, petit **4–4,25 px**, renforcé
**5–6,5 px** (planchers et plafonds relevés, pente en `vw` à l'avenant) ; au
doigt, seuls les plafonds bougent (5 et 5,5 px), les petites cartes gardent
leur plancher. Le cadre reste dans ses proportions vérifiées (3 à 4,5 % de
la carte) : il se voit davantage, il ne mange pas l'illustration.

### Où vit le code

- `src/games/rpg-battle.css` — le disque de mana carré de 30 px sur PC
  (`.rpg-battle:not(.rpg-battle--touch) .rpg-card--img
  .rpg-mana-cost.is-compact`), la pastille de couleur à sa taille (30 px sur
  la table, `min(28px, 30%)` dans la main, glyphe 15 px et liseré 2 px),
  celle de l'aperçu rapide aux grandes faces
  (`.rpg-hover-card-preview__face`, `clamp(28px, 17%, 38px)`, 19 px / 2 px),
  et les gabarits de cadre légèrement épaissis (`--rpg-card-border*` en tête
  de fichier) ;
- `src/games/rpg-mobile.css` — les plafonds des gabarits de cadre au doigt,
  relevés dans le même esprit, planchers des petites cartes inchangés ;
- `src/games/RpgDuelPage.jsx` — `placerApercuSurvol()` (boîte réelle, marge
  intérieure retirée, côté choisi, bascule au débordement), le
  `useLayoutEffect` qui repose le panneau avant peinture, et `panelRef`
  posé par `HoverCardPreview` sur l'aperçu du survol comme sur celui du
  mulligan (`VoletMulligan` le transmet).

### Vérifications

```bash
npm run check:rpg              # 342/342 — les règles du duel, inchangées
npm run build                  # le bundle se construit
npm run check:rpg-tutorial-ui  # le tutoriel, dans la vraie page
npm run check:rpg-ui           # voir la réserve ci-dessous
```

`scripts/rpg-battle-ui-check.mjs` tient le contrat des quatre points — et
des cadres épaissis : le disque carré de 30 px (et l'interdit de l'ellipse
36 × 25), la pastille à la taille du disque sur la table comme dans la main,
celle de l'aperçu rapide aux 28–38 px des grandes faces, le placement collé
à la carte (boîte réelle mesurée, marge intérieure retirée, bascule au
débordement, reposé avant peinture, `panelRef` sur le survol et le
mulligan), et les quatre gabarits de cadre dans leurs nouvelles bornes,
toujours entre 3 et 4,5 % de la carte. Les scénarios
JSDOM `rpg-card-state`, `rpg-preview`, `rpg-stacks`, `rpg-ghost`,
`rpg-mulligan` et `rpg-turn-banner` rejouent la page entière autour du
nouveau placement.

**Réserve connue, hors de ces retouches :** `npm run check:rpg-ui` casse
déjà à HEAD dans le volet JSDOM de `rpg-battle-ui-check` ; en contournant
ce volet, huit assertions statiques restent rouges, pré-existantes (Coup
rapide, Envol, Cavalier, 3 × Furie, maître-du-marteau ×2). Les contrôles
Playwright demandent un navigateur, absent de cet environnement.

## Le Sablier : plus aucun cadre de carte, nulle part

« Enlève les cadres colorés. » — « Plus aucun, et partout. »

**Aucune face de carte ne porte d'anneau** : ni la main, ni les cartes posées,
ni les terrains du rail de mana, ni l'aperçu au survol, ni le mulligan, ni les
paquets et le cimetière, ni l'annonce d'un sort, ni le catalogue, ni l'exemple
du guide, ni l'atelier de deck. La face est son illustration, jusqu'au bord, et
les coins restent arrondis. C'était déjà vrai au doigt depuis les retouches
tactiles ; c'est désormais vrai **au clavier aussi**, et les deux feuilles
disent la même chose au lieu de se contredire.

**Pourquoi c'est tenable.** L'anneau coloré n'était pas la seule marque de
l'élément : la pastille de mana le nomme (couleur et symbole), le fond de la
face le reprend, le coût hybride garde sa diagonale, la fiche écrit sa ligne
de couleur. L'anneau, lui, rognait l'illustration de 3 px sur les quatre côtés —
les faces de Furie, peintes plein cadre, paraissaient plus grandes que les
autres. Le budget de la grille tactile ne bouge pas : tout est en `border-box`,
donc chaque face garde sa largeur, son 4:5 et sa mesure (`--duel-card` pour la
main, `--rpg-field-card` pour la table, les 40/48 px du rail pour les terrains) ;
c'est l'illustration qui gagne l'anneau, pas la face qui grandit.

**Comment, en deux leviers.**

1. Les quatre gabarits d'épaisseur valent zéro, en clair, sur la coque du duel
   (`rpg-battle.css`) comme sur la coque tactile (`rpg-mobile.css`) :

   ```css
   --rpg-card-border: 0px;
   --rpg-card-border-large: 0px;
   --rpg-card-border-small: 0px;
   --rpg-card-border-strong: 0px;
   ```

   C'est ce qui couvre les faces **sans** classe de cadre — une carte en Furie,
   par exemple, dont la peinture alternative remplace la classe `--frame-*` — et
   la vignette de l'atelier, qui lit la même variable.

2. La règle finale « PLUS AUCUN CADRE », en fin de `rpg-battle.css`, repose la
   largeur nulle en `!important` sur les neuf sélecteurs de faces (main, table,
   terrains, aperçu, magie jouée, destruction, dessus de pile, mulligan,
   catalogue), et ses jumelles en fin de `rpg-card-guide.css` et de
   `rpg-deck-atelier.css`. Elle doit l'emporter sur les dizaines de
   `border-width` dispersées plus haut (annonce, palettes, paliers `vw`,
   media queries) : d'où les `!important`.

**La pile de fonds de l'anneau.** Le fond, le motif et la matière de l'ancien
cadre restent déclarés (ils donnent son grain à la face), mais sans bordure ils
se peindraient sur toute la carte : la règle finale garde donc la première
couche — le fond — aux dimensions de la face et replie les deux autres à une
taille nulle (`background-size: 100% 100%, 0 0, 0 0 !important`).

**Rien d'autre ne bouge.** Les pastilles d'élément, les disques de coût, les
compteurs `×N`, les ombres, les halos de jouabilité (dont la ligne de Lien
dorée) et les `outline` d'état (sélection, cible, attaquant déclaré) restent
exactement où ils étaient. La couleur de l'élément reste une **donnée** :
`cardFrameColor` / `cardFrameClass` alimentent toujours `--rpg-frame-color`,
que les badges et les fiches lisent.

**Les piles n'ont pas d'ombre colorée non plus.** Elles se signalaient par deux
ombres décalées — un cran sombre, puis la couleur du cadre : le cadre, en
double. Le compteur `×N` et la pastille `↻N` d'engagement restent seuls à dire
la pile, et le compteur se touche pour déplier. Une exception : l'engagement
**partiel** d'une pile de terrains garde sa bague discrète (`0 0 0 1px rgba(255,
217, 168, .45)`) — elle dit un état, pas une épaisseur. Le halo des héros
(`.rpg-card--legendaire`) reste lui aussi : il est flou, il déborde de la face,
et il ne dessine aucun anneau net.

### Où vit le code

- `src/games/rpg-battle.css` — les gabarits `--rpg-card-border*` (zéro), le bloc
  final « PLUS AUCUN CADRE » et sa règle de `background-size` ;
- `src/games/rpg-mobile.css` — les mêmes gabarits à zéro pour la coque tactile,
  le bloc « Sans cadre, au doigt » (main, table, terrains, avec la spécificité
  qui gagne sur les paliers `vw`) et « Les piles, au doigt » ;
- `src/games/rpg-card-guide.css` et `src/games/rpg-deck-atelier.css` — les deux
  jumelles, même largeur nulle et même silence du motif.

### Vérifications

```bash
npm run check:rpg-cadre-filet   # plus aucun cadre, clavier comme doigt
npm run check:rpg               # le moteur et le catalogue
npm run build                   # le bundle se construit
```

`tests/rpg-cadre-filet.test.js` lit les feuilles, puis monte la cascade réelle
dans jsdom, deux fois : la coque `rpg-battle` **et** la coque
`rpg-battle--touch` rendent `border-top-width: 0px` sur les sept faces testées
(main, table, terrain, aperçu, mulligan, dessus de pile, catalogue), et la
pastille d'élément garde son bord. Les assertions de source tiennent le reste :
les quatre gabarits valent zéro, aucune feuille ne mesure plus un `filet`,
la règle finale ne pose ni `animation: none` ni `outline`, et aucune ombre
tactile ne repeint la couleur du cadre.


## Le Sablier : couleur et coût de même diamètre, catalogue compris

Le diamètre est défini une seule fois sur la face (`--rpg-card-marker-size`),
puis hérité par la couleur et le coût : 30 px sur la table à la souris,
28 px dans la main, 22 px sur les faces en jeu au doigt/APK, 35–38 px au
catalogue et dans les aperçus. Le mulligan partage un même
`clamp(16px, 15cqw, 30px)` pour ses deux repères. Chaque pastille d'une carte
bicolore garde ce diamètre, sans réduire les couleurs pour tenir dans un
seul disque. Les tailles indépendantes en pourcentage ont été retirées.

`npm run check:rpg-card-markers` mesure les boîtes dans Chromium à 390, 568,
844 et 1440 px, en mode souris et tactile : égalité des diamètres couleur/coût,
cartes mono et hybrides, catalogue et mulligan inclus ; suppression des cadres
sur les faces mobiles/APK et conservation sur ordinateur. Comme les autres
checks navigateur, il utilise Playwright ou `CHROMIUM_EXECUTABLE_PATH`.


## Le Sablier : le catalogue se clique, la carte s'ouvre en grand

Le catalogue était la seule surface du jeu où une carte ne répondait pas au
clic : à la souris on la survolait pour l'aperçu rapide, au doigt on la tenait
une seconde — et cliquer ne faisait rien. Chaque fiche porte désormais un
**bouton transparent étiré** sur toute la carte
(`.rpg-card-catalogue__ouvrir`) : un clic — souris ou doigt — ouvre la carte
dans un volet sombre, en grand.

**La fiche reprend l'aperçu rapide, en plus grand.** C'est le même composant
(`HoverCardPreview`) dans une variante `catalogue` : l'illustration entière dans
son cadre d'élément — résille gravée, diagonale des hybrides, vernis des
mythiques, tout l'anneau orné du jeu — jusqu'à 62 dvh de haut, et à côté la
fiche complète : sur-titre `CATALOGUE · CRÉATURE`, nom, ligne de type, couleur
écrite comme dans la grille, coût, **effets ligne par ligne**, statistiques ou
bonus d'arme. La pastille de couleur suit l'agrandissement
(`--rpg-card-marker-size`, de 38 à 56 px) : couleur et coût gardent le même
diamètre, comme partout ailleurs.

**Consulter ne joue rien.** Le clic ne touche ni aux filtres ni à la grille et
ne quitte pas l'onglet ; le volet, Échap ou « Fermer la fiche » referment. Les
deux autres gestes restent exactement ce qu'ils étaient : le survol à la souris
garde l'aperçu rapide collé à la carte — il s'efface à l'ouverture de la fiche,
une seule lecture à la fois — et l'appui long d'une seconde garde son volet à
lui, dont le clic avalé n'ouvre pas la fiche (`rpgLongPress.js`).

**L'amorce est visible.** Un coin de l'illustration porte `⤢`
(`.rpg-card-catalogue__zoom`), discret au repos, franc au survol comme au
focus, et présent au doigt où le survol n'existe pas ; la fiche survolée se
soulève de 2 px et son curseur passe en `zoom-in`. Le geste est écrit en tête du
catalogue : « cliquez une carte pour l'ouvrir en grand, illustration et
effets ». La rareté, elle, reste absente de toute lecture du duel — la fiche dit
la **famille**, pas le palier.

**Une carte, une fiche.** Le volet ne montre que la carte ouverte : **pas de
flèches sur les côtés, pas de compteur, pas de balayage** — rien à feuilleter.
Pour lire une autre carte, on ouvre la sienne ; les flèches, le compteur
`34 / 180` et leurs raccourcis clavier ont été retirés, comme tout le pas de
page. Au clavier, seul Échap referme. Et la fiche **reste ouverte en portrait** —
l'invite de rotation n'existe qu'en duel, le menu s'utilise tel quel dans les
deux orientations, où la fiche s'empile et défile.

**Au clavier encore**, le bouton étiré est l'unique arrêt de tabulation de la
fiche (le `tabIndex` de l'`<article>` est parti) : Entrée ouvre, le focus arrive
sur « Fermer la fiche » sans faire défiler la grille (`preventScroll`), et le
`onFocus` de l'article garde l'aperçu rapide au survol clavier.

### Où vit le code

- `src/games/RpgDuelPage.jsx` — `ApercuCarteCatalogue` (le volet : une carte,
  ses armes, son sur-titre, « Fermer la fiche »), la variante `catalogue` de
  `HoverCardPreview`, l'état `apercuCatalogue` avec `ouvrirApercuCatalogue` /
  `fermerApercuCatalogue` (Échap compris, remis à zéro à chaque changement
  d'écran), le bouton étiré et l'amorce `⤢` dans la grille. Deux helpers
  partagés au passage : `carteFamille(carte)` — le mot de famille, qui remplace
  la variable `type` que la grille calculait sans s'en servir — et
  `cardColorLine(carte)`, la couleur écrite, désormais la même dans la grille et
  sur la fiche ;
- `src/games/rpg-battle.css` — « La fiche d'une carte : la carte cliquée — ou
  cliquée droit — en grand », posé après le volet d'appui long : deux colonnes,
  une seule sous 720 px (l'illustration au-dessus, le volet défile), de nouveau
  deux en paysage de téléphone où l'illustration se règle sur 44 dvh ; la barre
  du bas `.rpg-card-peek__bar` porte « Fermer la fiche » — plus de flèches
  `.rpg-card-peek__nav`, plus de compteur, plus de gouttière à leur réserver,
  puis les règles de clicabilité de la grille (`.rpg-card-catalogue__ouvrir`,
  `__zoom`, survol et focus, `hover: none`, mouvement réduit).

### Vérifications

```bash
npm run check:rpg-preview  # la fiche au clic : contenu, fermetures, filtres intacts, appui long inchangé
npm run check:rpg          # 415/415 — les règles du duel, inchangées
npm run build              # le bundle se construit
```

`scripts/rpg-preview-smoke.jsx` ouvre au clic la fiche du Fennec des décombres
et vérifie son contenu (illustration, nom, sur-titre `CATALOGUE · CRÉATURE`,
ligne de type, couleur « ⏳ Sable · Désert », les deux capacités sur deux
lignes, ⚔ 3 · 🛡 1), ses trois fermetures (bouton, Échap, volet) et l'immobilité
des filtres comme de la grille. Il vérifie ensuite qu'**il n'y a rien à
feuilleter** : aucune flèche `.rpg-card-peek__nav`, aucun compteur
`.rpg-card-peek__position`, et les flèches du clavier comme Début ne changent pas
la carte ouverte — y compris sur la fiche ouverte depuis la grille filtrée
« Terrains », qui reste bien celle du terrain cliqué. Enfin il tient la
même carte une seconde et vérifie que l'appui long ouvre toujours son aperçu
rapide à lui, sans flèches — et que le clic avalé qui suit n'ouvre pas la fiche.

`scripts/rpg-battle-ui-check.mjs` reste **périmé**, comme avant ce changement :
il bute sur `canTarget` et sur la signature d'`ApercuCarteAppuiLong`, étrangers
au catalogue. Les assertions qui concernent le catalogue — filtres et hybrides,
onglet, illustration 4:5 au grand gabarit, coût en haut à droite, cadres repris
de `cardFrameClass`, rareté absente, catalogue hors du bloc « sans cadre, au
doigt », appui long du menu — ont été revérifiées une à une sur le code modifié,
et le compte des volets rendus n'a pas bougé.

## Le Sablier : le clic droit ouvre la fiche, une carte à la fois

Le jeu n'avait que trois gestes de consultation : le survol de la souris, un
clic au catalogue, et l'appui long d'une seconde au doigt. Le **bouton droit**,
lui, ne servait qu'à étouffer le menu du navigateur. Il ouvre désormais la
**fiche** — le même volet sombre que le clic du catalogue : l'illustration
entière dans son cadre d'élément, le nom, la famille, la couleur écrite, le
coût, les effets ligne par ligne, les statistiques ou le bonus d'arme. Le geste
marche partout où une carte se montre : la main, le champ du duel, les rails de
terrains, le dessus d'un cimetière, la liste des cartes d'un deck, le guide des
cartes et la grille du catalogue — toute carte du jeu porte un `data-card-id`,
il n'y a rien d'autre à savoir.

**Une carte, une fiche.** Le clic droit ne montre que la carte qu'il désigne —
et c'est vrai du clic du catalogue comme de lui : `ouvrirApercuCatalogue(carte,
…)`, **ni flèches sur les côtés, ni compteur, ni balayage** (voir « Le Sablier :
le catalogue se clique, la carte s'ouvre en grand »). Le sur-titre dit d'où la
fiche vient, par `SURFACE_FICHE` :
`DUEL · CRÉATURE` sur la table, `CATALOGUE · TERRAIN` au catalogue, et
`LE SABLIER · …` partout ailleurs — la liste d'un deck, le guide, le récit.

**Consulter ne joue rien.** Le clic droit n'envoie aucun clic gauche : la
créature n'est pas déclarée attaquante (son état de combat ne bouge pas, la
teinture d'attaque non plus), la carte en main n'est ni posée ni payée — aucun
mana ne s'engage —, et une magie ne demande aucune confirmation de lancement.
Le survol de la souris s'efface et l'appui long en cours se désarme : une seule
lecture à la fois, comme pour la fiche du catalogue. Les armes portées suivent,
comme partout : le clic droit d'une créature équipée montre la ligne « ⚔
Équipée de … » que le duel connaît (`data-armes`).

**Ce que le bouton droit gardait.** Le menu du navigateur — « enregistrer
l'image », callout iOS, menu Android — reste étouffé partout, sur la table nue
comme sur une carte : la coque du menu et celle du duel écoutent
`surMenuContextuel`, la coque du récit garde `neutraliserMenuContextuel`. Une
carte sans identifiant, un bouton, une zone vide n'ouvrent donc rien et se
contentent de ne pas montrer le menu système.

**L'atelier garde son geste.** Dans l'atelier de decks, le clic droit a déjà un
sens : il retire un exemplaire (le geste d'Arena), et son petit « − » reste là
pour la souris comme pour le doigt. Ses deux `onContextMenu` appellent donc
`stopPropagation` : le geste ne remonte pas jusqu'à la page, qui aurait ouvert
la fiche par-dessus le retrait. C'est le seul écran où une carte a un autre
sens au bouton droit ; partout ailleurs, le geste est une lecture.

### Où vit le code

- `src/games/RpgDuelPage.jsx` — `surMenuContextuel` (attaché aux coques
  `data-scene="menu"` et `data-scene="duel"`), `SURFACE_FICHE`, la fiche
  `ApercuCarteCatalogue` — avec `armes` et `surface` —,
  `ouvrirApercuCatalogue(carte, { armes, surface })`, les états
  `apercuCatalogueArmes` / `apercuCatalogueSurface`, et le rendu de la fiche
  dans les deux coques (menu et duel) ;
- `src/games/RpgDeckAtelier.jsx` — le `stopPropagation` des deux
  `onContextMenu` (grille de la collection, lignes du deck) et la doc de tête,
  qui dit pourquoi le geste ne remonte pas ;
- `src/games/rpg-battle.css` — rien de neuf : c'est la même fiche, `ApercuCarteCatalogue`
  et ses règles `.rpg-card-peek` (z-index 1250).

### Vérifications

```bash
npm run check:rpg-preview  # le clic droit : la fiche partout, une carte à la fois
npm run check:rpg          # 415/415 — les règles du duel et de la fiche, inchangées
npm run build              # le bundle se construit
```

`scripts/rpg-preview-smoke.jsx` clique droit une carte du catalogue (la fiche
s'ouvre, son sur-titre dit `CATALOGUE · CRÉATURE`, elle n'a ni flèche ni
compteur — et le clic gauche, lui, les garde), clique droit le volet (rien ne
bouge), puis Échap. Il clique droit une carte en main : la fiche s'ouvre, son
sur-titre dit `DUEL · …`, la main n'a pas bougé, rien n'a été posé, et aucune
magie ne demande confirmation. Sur la créature du champ, l'attaque n'est pas
déclarée par le geste ; sur la table nue, seul l'étouffement du menu système
répond. Dans l'atelier, le clic droit d'une carte de la bibliothèque n'ouvre
pas la fiche et ne retire rien (la carte n'y est pas), celui d'une ligne du
deck retire l'exemplaire sans fiche — puis la carte est remise, et le deck en
cours est intact.

## Le Sablier : le Daimyō du Soleil rouge lève ses Samouraïs

Troisième samouraï du set japonais, le **Daimyō du Soleil rouge** change de
rôle : il n'est plus un simple corps rare, mais la **bannière** du Serment.
La carte imprimée le dit d'une ligne, dans l'ordre où les effets se produisent :

> Quand le Daimyō arrive en jeu, il crée deux créatures-jetons « Samouraï »
> 1/1. Tant qu'il est en jeu, chaque fois qu'un Samouraï de votre camp attaque,
> ce Samouraï gagne +1/+1.

- **Un 3/3 à 5 mana** (au lieu du 4/5 d'origine) : son prix ne paie plus un
  gros corps mais deux Samouraïs de plus sur la table et une bannière qui
  grandit chaque attaque du camp. Honneur 2 (rare) est inchangé, comme son
  illustration — le daimyō au cheval blanc reste sa peinture.
- **Deux Samouraïs 1/1 en arrivant**, par l'effet d'arrivée `jetons` déjà
  employé par Tarek : des **créatures-jetons** (`samourai-du-daimyo`), sans
  coût, avec le mal d'invocation habituel, qui **cessent d'exister** si un
  renvoi les prend — jamais une carte gratuite. Ils sont de type **Samouraï** :
  la Résonance samouraï du Torii, du Tengu ou de Kagutsuchi les renforce, et
  la bannière de leur seigneur les grandit à l'attaque.
- **La bannière est un déclenché d'attaque, pas une aura.** Le +1/+1 se pose
  quand l'attaque est **déclarée**, donc avant les blessures : la frappe du tour
  en profite déjà. Il **reste acquis** — l'attaque finit, le Daimyō meurt, le
  Samouraï grandit reste grand. La bannière ne renforce que **son camp** (celui
  du Daimyō), contrairement à la Résonance qui touche les deux, et le Daimyō
  étant lui-même un Samouraï, sa propre attaque le grandit aussi. Deux Daimyōs
  en jeu se cumulent (+2/+2 par attaque).

### Où vit le code

- `src/games/rpgSoleilRouge.js` — la fiche du Daimyō (coût 5, 3/3, `arrivee:
  { type: 'jetons', jeton: 'samourai-du-daimyo', nombre: 2 }` et `banniere:
  { tribu: 'samourai', atk: 1, def: 1 }`) et le jeton `samourai-du-daimyo`
  dans `RPG_SOLEIL_ROUGE_JETONS` (1/1, coût 0, `jeton: true`, type imprimé
  `Créature-jeton — Humain · Samouraï`).
- `src/games/rpgDuel.js` — `appliquerBannieresAttaque`, appelé par les trois
  portes d'attaque du moteur (`rpgLancerAttaque`, `rpgAttaquerCreature`,
  `rpgAttaquerSorcier`) : la déclaration est validée, puis chaque Samouraï
  engagé grandit avant le calcul des blessures et du partage. Le type se lit
  avec `cardReceivesResonance`, la même règle que la Résonance samouraï.
- `src/games/rpgCardPower.js`, `src/games/rpgAI.js` — la bannière compte dans
  la valeur d'une carte (une source qui récompense l'attaque vaut plus que sa
  seule présence) et dans le score de pose de l'IA.
- `public/cards/samourai-du-daimyo.jpg` — la peinture des deux Samouraïs, plein
  art 4:5 (1024×1280) dans la palette kaiga du set, déclarée dans
  `PLEIN_ART_45` et versionnée `samourai-du-daimyo-kaiga-couleurs-v1`.
- `src/games/rpgCardLessons.js` — la fiche « La bannière grandit ceux qui
  attaquent » du guide des cartes, illustrée par le Daimyō et le Torii ;
  `RpgDuelPage.jsx` — la fiche lue à voix haute décrit la bannière.

### Vérifications

```bash
npm run check:rpg         # 491/491 — la bannière, les jetons, la Résonance, les decks
npm run build
```

`tests/rpg-soleil-rouge.test.js` ajoute huit contrôles : les chiffres et les
deux capacités de la fiche, la pose payée une seule fois qui lève **deux**
Samouraïs marqués `jeton` (jamais en main, jamais dans un deck ni dans la
dotation de départ), un déclenchement **par attaque** — le sbire comme le
Daimyō lui-même, jamais un non-Samouraï, jamais le camp d'en face —, le +1/+1
acquis qui survit au départ du Daimyō, l'échange où la bannière arme la frappe
du tour (4 dégâts sur une 2/4 : le bloqueur tombe, là où 3 ne l'auraient pas
tué), l'attaque directe contre le sorcier, la Résonance samouraï reçue par les
jetons, et le cumul de deux bannières dans un camp.

## Le Sablier : le Kenshi de la forge arme les samouraïs

Le forgeron du set japonais change de métier : le **Kenshi de la forge** quitte
son rôle de 2/4 muet pour devenir l'**armurier de la table**. Il devient un
**1/3 à 3 mana** — le petit corps est le prix de l'aura — et sa carte imprime
désormais :

> Tant qu'il est en jeu, les autres créatures de type Samouraï de la table,
> dans les deux camps, gagnent +2/+0.

- **Une aura de table, pas un renfort de camp** : comme la Résonance samouraï
  du Tengu et de Kagutsuchi, l'aura de forge ignore la ligne de bataille — elle
  profite aux Samouraïs du sorcier comme aux vôtres, et à toutes les couleurs.
  Le type se lit sur la ligne de type imprimée, jamais sur la couleur ni sur le
  nom : un yōkai comme le Tengu, un kami comme Kagutsuchi ou un Chien de sable
  n'en reçoivent rien.
- **« Les autres »** : le Kenshi ne se forge pas lui-même. Deux Kenshis en jeu
  se donnent +2/+0 l'un à l'autre et +4/+0 à tous les autres Samouraïs.
- **La défense ne bouge jamais** : l'aura ne touche que l'attaque, donc la
  perdre ne peut jamais tuer, et l'attaque retombe au plancher de 0. Chaque
  créature ne retient que l'écart appliqué (`auraKenshiBonus`), même contrat
  que l'aura Sable de Tarek et l'égide d'Amani : les statistiques déjà gagnées
  par la Furie ou un autre renfort ne dérivent pas.
- **Tout se cumule** : un Hatamoto 2/2 devient 3/3 sous un Torii (Résonance
  +1/+1), 5/3 sous un Torii et un Kenshi (forge +2/+0), et part à **6/4** en
  attaquant sous Torii, Kenshi et Daimyō (bannière +1/+1) — le tout sans jamais
  dériver d'une arrivée ou d'une mort. L'Honneur 2 du Kenshi est inchangé, comme
  sa peinture : le forgeron frappant une lame en fusion reste son illustration.

### Où vit le code

- `src/games/rpgSoleilRouge.js` — la fiche du Kenshi (1/3, `aura:
  { type: 'buff-tribu', tribu: 'samourai', atk: 2, def: 0, saufSoi: true,
  camps: 'tous' }`) et son nouveau texte imprimé.
- `src/games/rpgDuel.js` — `appliquerAuraKenshi` (aujourd'hui
  `appliquerAurasBuffAutres`), appelée par `rafraichirAuras` avec l'aura Sable
  de Tarek et l'égide d'Amani : elle compte les sources, écarte la source de
  son propre compte (« les autres ») et ne pose que l'écart d'attaque. Depuis
  la règle d'Aura adjacente, elle ne retient plus que les cases voisines.
- `src/games/rpgCardPower.js`, `src/games/rpgAI.js` — l'aura de forge compte
  dans la valeur de la carte et dans l'évaluation de l'IA (`carte.aura`).
- `src/games/rpgCardLessons.js` — la fiche « Une aura agit tant que sa source
  reste en jeu » cite désormais le Kenshi ; `RpgDuelPage.jsx` — la fiche lue à
  voix haute décrit l'aura de forge.
- `src/games/RPG-CARD-ART.md`, `docs/rpg/05-concept-cartes.md` — la règle et la
  direction artistique (peinture inchangée).

### Vérifications

```bash
npm run check:rpg         # 496/496 — l'aura, la bannière, les jetons, les decks
npm run build
```

`tests/rpg-soleil-rouge.test.js` ajoute trois contrôles : la fiche (1/3, aura
imprimée, texte), l'aura de table qui ne touche ni le Kenshi lui-même ni les
non-Samouraïs mais qui profite aux deux camps (Torii à 6/5, rōnin adverse à
7/4 sous le Tengu), le compte **par source** (deux Kenshis : +2/+0 l'un pour
l'autre, +4/+0 pour les autres), le retrait propre à l'exil — la défense n'a
jamais bougé d'un point, le rōnin de 2 PV survit à la perte de l'aura — et le
cumul forge + Résonance + bannière sans dérive.

## Le Sablier : le socle des familles de sorts

Un sort et une créature ne se ressemblaient pas sur la table — mais rien, sur
leur **face**, ne disait qu'ils n'étaient pas de la même famille. Le cadre d'une
carte suit son **élément**, jamais sa nature : une Braise rapide et un Djinn de
Braise portaient le même anneau rouge, et un terrain de Mer le même bleu ; au
doigt, où l'anneau de couleur s'efface (voir « les faces en jeu sans cadre »),
il ne restait que la petite ligne de type de la main — six pixels, illisibles
sur une carte de quarante. La question « qu'est-ce que je peux jouer, en
réponse ? » se répondait donc en lisant, pas d'un coup d'œil.

**Les deux familles de sorts ont maintenant une signature, et les autres cartes
n'en ont pas.** C'est le silence des créatures, des héros, des terrains et des
armes qui fait le repère : un socle au bas de la face veut dire *sort*, et sa
**voûte**, son liseré et son jeton disent lequel.

| | Magie Rapide | Sorcellerie |
| --- | --- | --- |
| **Socle** | la voûte, liseré d'or sur toute la courbe | la même voûte, liseré d'améthyste |
| **Forme du jeton** | losange — l'éclair au centre | médaillon rond |
| **Teinte** | or (`#ffd619`) — le socle et le jeton | améthyste (`#b39ae0`), la couleur du contre |
| **Lueur en main** | azur, comme toute la main | azur, comme toute la main |
| **Sigle** | l'éclair — ça part sans attendre | l'étincelle — ça se prépare |
| **Mot** | `MAGIE RAPIDE` | `SORCELLERIE` |

La dernière ligne ne se lit pas sur la face mais **dans la main** : c'est la
lueur de jouabilité, celle qui s'allume quand la carte est payable — en azur
pour toutes les cartes, l'or étant réservé aux mythiques (voir « la lueur de
jouabilité — l'azur de l'arène, l'or pour les mythiques », plus bas). La famille,
elle, se lit sur la carte elle-même, où qu'elle soit : socle, jeton, mot et
ligne de type teintée.

Trois canaux indépendants, donc la distinction tient **même sans couleur** (la
forme du jeton), **même sans lire** (la teinte), et **même sans connaître le jeu**
(le mot). Les deux socles, eux, sont la même voûte — un chanfrein laissait son
liseré d'or suivre la seule arête haute et couper la carte en travers ; c'est
donc le jeton qui porte la forme, du catalogue au mulligan. Le socle est dessiné en dur — `<svg>` et CSS, aucune police, aucun emoji —
et il suit `--rpg-card-marker-size`, le diamètre du repère de couleur déjà posé
sur chaque face : 22 px sur une carte en main au doigt, 28 px à la souris,
35–38 px dans l'aperçu et au catalogue, 56 px sur la fiche ouverte. Ses
proportions sont donc les mêmes partout, sans mesure parallèle à tenir à jour.

**Une famille, un mot, écrit une fois.** La main n'imprime plus la ligne de type
d'un sort — le socle la remplace, plus grande, à la place où le pouce passe. La
ligne reste aux cartes qui ne se présentent pas autrement : les terrains, qui
gardent leur bandeau `Terrain — Mer`, et les armes. Partout ailleurs — aperçu au
survol, appui long, fiche du catalogue, mulligan, liste de deck — la famille
garde sa ligne écrite, désormais **teintée** de sa couleur, et le sceau la
double.

**Le sceau, pour les vignettes.** Là où un bandeau ne tiendrait pas — le coin
d'une vignette de catalogue ou d'atelier, le bas d'une carte de mulligan, le
guide des cartes — c'est un **jeton** qui parle : un **losange** pour la Magie
Rapide, avec son éclair au centre, un médaillon rond pour la Sorcellerie, avec
sa croix. Son arête claire est peinte dans la découpe, sur les quatre pans : un
liseré de bord, lui, serait coupé avec les coins du carré. Il ne se
confond pas avec la pastille d'élément, qui reste un cercle plein à l'autre
coin, ni avec le galet du coût, qui garde sa forme et sa place.

**Le Sabre maudit reste une arme.** Le moteur le range parmi les magies
(`effet.type === 'arme'`, il se lance comme un sort et cible un porteur), mais
sa carte se présente comme les autres armes : cadre d'acier, ligne de type, et
donc **aucune** signature de sort. La règle est dans le catalogue, pas dans la
page : `magieFamille()` rend `null` dès que `carteEstArme()` est vrai — le drapeau
`instant`, qui ne bouge pas, reste la seule autorité sur les deux familles.

### Où vit le code

- `src/games/rpgCards.js` — `RPG_SORT_FAMILIES` (libellé, teinte, encre) et
  `magieFamille()` / `magieFamilleInfo()`, la seule définition de la famille ;
- `src/games/rpgSortSignature.jsx` — `SortSigil` (les deux dessins),
  `SortSocle` (le bandeau d'une face), `SortSceau` (le jeton des vignettes) et
  `classeLigneFamille()` ; les trois ne rendent rien hors sort ;
- `src/games/rpg-battle.css` — le bloc « Les familles de sorts : le sceau, le
  socle, la ligne », en fin de feuille ;
- `src/games/RpgDuelPage.jsx` — la main (socle, à la place de la ligne de type
  des sorts), la face de `HoverCardPreview`, le mulligan, la grille du
  catalogue, l'annonce d'un sort joué et la liste de deck ;
- `src/games/RpgDeckAtelier.jsx` et `RpgCardGuide.jsx` — le jeton, avec la même
  signature que le duel ;
- `src/games/rpg-mobile.css` — **intact** : le socle et le sceau ne sont pas des
  cadres, la règle « sans cadre au doigt » ne les touche pas.

### Vérifications

```bash
npm run check:rpg-sort-signature   # la signature, du catalogue au duel réel
npm run check:rpg                  # 483/483 — le moteur et le catalogue, inchangés
npm run build                      # le bundle se construit
```

`scripts/rpg-sort-signature-check.mjs` tient les deux volets. Les assertions de
source vérifient le catalogue (chaque carte `kind: 'magie'` non-arme porte
exactement une famille, et le mot du socle est le mot de sa ligne de type), le
registre des couleurs (les deux familles ne partagent ni forme ni teinte), le
suivi de `--rpg-card-marker-size` par le socle et le jeton, et que la règle
« sans cadre au doigt » ne mentionne ni `rpg-sort-socle` ni `rpg-sort-sceau`.
Le scénario JSDOM monte ensuite le duel réel — une main de cinq cartes contenant
un Trait de braise, un Rapport du greffier, un Désert, un Chien du guet et le
Sabre maudit — et vérifie l'équivalence **dans les deux sens** : une face porte
le socle *si et seulement si* sa carte est un sort, la ligne de type ne reste
qu'aux cartes qui ne se présentent pas autrement, le mulligan pose le jeton et
teinte le bandeau, l'aperçu d'une Magie Rapide et d'une Sorcellerie porte le
sien, la grille du catalogue en montre un par vignette de sort, et la créature,
le terrain et l'arme du scénario n'en portent aucun.

**Contrôle visuel (Chromium réel, 1440 × 900 et 844 × 390 au doigt).** Le socle
mesure 22 % de la hauteur de la carte et son mot suit
`0.26 × --rpg-card-marker-size` ; le jeton des vignettes fait la taille du
repère de couleur (38 px au catalogue, 30 px dans le guide et l'atelier). Les
quatre visages sont dans la même pièce — l'or et l'améthyste de la même voûte —
et aucune carte ne bouge : tout est en `box-sizing: border-box`, le
socle se pose sur l'illustration comme la ligne de type qu'il remplace.

## Le Sablier : le motif gravé dans l'anneau

Le cadre d'une carte disait sa **couleur** — l'élément — et, depuis le socle des
familles, la nature des sorts. Il lui manquait le dessin : sur une table où
quatre anneaux de même teinte se côtoient, rien dans l'anneau ne distinguait la
tuile de pierre de la créature.

**Chaque type a maintenant son motif, gravé dans la bordure.** La résille
commune est posée une seule fois, sur `.rpg-battle` ; chaque variante ne
remplace que l'**image** et la tuile qui la répète — l'épaisseur du cadre, sa
couleur d'élément, sa matière, ses rayons et la géométrie de ses repères ne
bougent pas d'un pixel.

| Type | Motif | Tuile |
| --- | --- | --- |
| Créature, héros, jetons | la résille commune — le treillis des octogones | `8px 8px` |
| **Magie Rapide** | le losange taillé — table claire, pavillon sombre | `8px 8px` |
| **Sorcellerie** | l'étincelle — le dessin de son sigle | `12px 12px` |
| **Terrain** | les strates — les assises décalées d'un rang à l'autre | `8px 8px` |
| Arme | le guilloché d'acier — l'onde des lames | `18px 12px` |
| Carte mythique | le zellige — il passe avant le motif du type | `12px 12px` |

Chaque motif est dessiné en **ombre et reflet translucides** (`#000` et `#fff`
à peine posés), comme la résille : il se lit sur n'importe quelle couleur de
cadre, et jamais il ne repeint la matière. Le losange de la Magie Rapide est un
diamant à quatre arêtes — la réponse part sans attendre —, l'étincelle des
sorcelleries reprend le tracé de son sigle, et le **Sabre maudit**, magie pour
le moteur mais carte d'acier, garde son guilloché : `motifCarte()` n'attribue un
motif qu'aux cartes que `magieFamille()` reconnaît, donc jamais à lui.

### Où vit le code

`RPG_CARD_MOTIFS`, `motifCarte()` et `cardMotifClass()` dans
`src/games/rpgCards.js` disent *quel* motif ; le bloc « Le motif des magies et
des terrains », à la fin de `src/games/rpg-battle.css`, dit *comment il se
peint*, dans le gabarit des cadres ornés (bordure transparente, fond de face sur
la padding-box, motif puis matière sur la border-box). La classe est posée sur
les onze faces d'une carte complète : les dix du duel — pile du dessus, carte de
la table, aperçu rapide, mulligan, sort joué, catalogue, piles de terrains,
destruction, main — plus la fiche du guide et la vignette de l'atelier.

### Vérifications

`npm run check:rpg-motif` (`scripts/rpg-card-motif-check.mjs`) décode chaque SVG
et le relit : les trois motifs de type existent, l'étincelle gravée est bien
celle du sigle de la Sorcellerie, le losange a ses quatre arêtes, chaque tracé
est translucide, la règle ne touche ni l'épaisseur ni la couleur ni la matière,
la carte mythique garde son zellige, le Sabre maudit n'a rien, et les onze
surfaces le portent. Les planches de contrôle — `sablier-motifs-cadres.png` et
sa loupe `sablier-motifs-cadres-zoom.png` — se refont par capture Chromium (voir
la recette des captures du Sablier).

## Le Sablier : la lueur de jouabilité — l'azur de l'arène, l'or pour les mythiques

La main répond à une seule question — « puis-je jouer cette carte, là, tout de
suite ? » — et elle y répond d'une seule manière : le halo de `is-playable`,
allumé sur le verdict de `peutJouerCarte()`, mana compris.

**Ce halo est en azur, et il se serre contre la carte.** La teinte ne dit plus
rien de la famille d'un sort — un temps, l'or disait Magie Rapide, l'améthyste
Sorcellerie, l'azur le reste, trois voyants pour une seule question. Elle ne dit
plus qu'une chose : *cette carte peut partir*. Le blanc a fait ce travail un
moment ; il est remplacé par **le cyan des cartes jouables de MTG Arena**
(`0, 180, 255`, reflet `130, 238, 255`), et l'empreinte a été resserrée dans le
même esprit : le halo se colle aux bords de la face au lieu de rayonner.

| | Avant | Maintenant |
| --- | --- | --- |
| Anneau | 2 px, teinte claire | 2 px, teinte claire, densité pleine |
| Liseré | 6 px de flou, 1 px d'étalement | **3 px**, sans étalement |
| Halo extérieur | 18 px de flou, 4 px d'étalement | **9 px de flou, 1 px d'étalement** |
| Envergure | 22 px au repos, 30 px au survol | **10 px au repos, 17 px au survol** |

C'est la lecture de l'arène de MTG Arena : un liseré lumineux qui suit le corps
de la carte et s'éteint en une dizaine de pixels. Une carte jouable se repère
d'un coup d'œil dans l'éventail, sans éclairer ses voisines ni déborder de la
rangée.

**La rareté, elle, a sa lueur.** Une carte **mythique** jouable prend l'**or et
l'orange** — la seule autre teinte de la feuille —, plus chaude, tout aussi
concentrée : liseré doré `255, 214, 120`, or `255, 152, 14`, halo de 12 px qui
respire jusqu'à 17 px (`rpg-mythique-halo-pulse`, 0,9 s). C'est une respiration,
pas une dilatation : la lueur ne quitte jamais les bords de la face. Rien ne
bouge d'un pixel — le halo se peint derrière la face, et aucune face ne porte
plus de filet de couleur (voir « plus aucun cadre de carte, nulle part »).

| Carte allumée en main | Lueur de jouabilité |
| --- | --- |
| Créature, héros, terrain, arme, Magie Rapide, Sorcellerie | azur — `0, 180, 255`, reflet `130, 238, 255` |
| **Mythique** (quel que soit son type) | or/orange — `255, 152, 14`, reflet `255, 214, 120` |
| Carte non jouable | aucune lueur (`is-unplayable`) |

**Un seul halo, une seule empreinte.** La règle commune de `is-playable`
décide de tout : l'allumage, l'empreinte et la densité — pleine, celle d'un
voyant qu'on repère d'un coup d'œil dans un éventail (anneau `1`, liseré `.95`,
halo `.9`, ombre `.62` pour que la lueur paraisse plus claire encore). Au
survol, les mêmes rayons à peine élargis, densité pleine. La teinte tient dans
deux triplets, déclarés **une seule fois** par la règle commune (l'azur) et
**une seule fois** par la règle mythique (l'or) : `r`, `g`, `b` séparés, la
seule forme que `rgba(var(--…), α)` sache lire. Aucun repli écrit dans le
`var()` : la feuille ne porte que ces deux couleurs de halo.

Rien n'a bougé du côté du jeu : c'est toujours `RpgDuelPage` qui décide si une
carte est jouable — `peutJouerCarte()` : le tour, la fenêtre de réponse, le
contre qui a un sort à contrer, l'arme qui a un porteur, et `rpgPeutPayer()`
pour le mana. Une carte que le mana ne paie pas — ou qu'une règle retient —
reste éteinte, mythique comprise.

### Où vit le code

- `src/games/rpg-battle.css` — **la règle commune**, au bloc de la main
  (`.rpg-hand__card.is-playable`, et son survol) : elle allume, donne
  l'empreinte concentrée et **déclare l'azur** (`--rpg-play-halo`,
  `--rpg-play-halo-clair`). C'est la teinte de toute la main ;
- `src/games/rpg-battle.css`, encore — le bloc « Lueur d'or — carte MYTHIQUE
  jouable », juste après : mêmes variables, passées à l'or et à l'orange, et une
  respiration `rpg-mythique-halo-pulse`. La feuille ne porte **que ces deux
  teintes** ; les déclarations de famille (`--famille-rapide`,
  `--famille-sorcellerie`) et l'azur d'autrefois ont disparu du halo — les
  classes de famille restent sur la face, elles servent au socle, au jeton et à
  la ligne de type ;
- `src/games/RpgDuelPage.jsx` — `mythiqueJouable = baseJouable && estMythique` :
  la classe `is-mythique-jouable` (et son `data-mythique-jouable`) se pose sur
  **toute** carte mythique jouable, plus seulement sur les créatures. Une
  mythique non jouable ne la porte pas : pas de lueur, comme les autres ;
- `src/games/rpg-mobile.css` — **intact** : au doigt, la carte pilote le même
  halo ; le bloc des piles ne porte que son ombre décalée, jamais la lueur.

### Vérifications

```bash
npm run check:rpg-sort-signature   # la lueur et la signature des familles
npm run check:rpg                  # le moteur et le catalogue
npm run build                      # le bundle se construit
```

`scripts/rpg-sort-signature-check.mjs` tient le contrat : la règle commune
déclare bien l'azur (`0, 180, 255` et son reflet cyan `130, 238, 255`), ses
couches lisent `var(--rpg-play-halo)` / `var(--rpg-play-halo-clair)` sans teinte
écrite en dur, elle ne touche **jamais** `border-color`, aucune famille de sort
ne déclare plus de teinte de halo, le blanc ne subsiste nulle part dans la
lueur, et le bloc mythique est le seul autre endroit où une couleur de halo
s'écrit — **or/orange** (`r > 200`, `g > 120`, `b < 80`), reflet plus clair,
animation `rpg-mythique-halo-pulse`, ancien orange « Kyûbi » (`251, 113, 22`)
disparu, et pas de `border-color` non plus. **L'empreinte est mesurée** :
l'envergure vaut 10 px au repos et 17 px au survol — jamais les 22 px ni les
30 px d'avant —, la lueur mythique reste sous 20 px, et toutes les densités
tiennent au-dessus de `.8` (`.9` au survol). Puis la cascade réelle, montée par
jsdom sur la feuille entière : Magie Rapide, Sorcellerie, créature, terrain et
arme jouables reçoivent tous `0,180,255` — et une mythique jouable, sort ou
créature, reçoit l'or.

**Contrôle visuel à faire (Chromium réel, 1440 × 900 et 844 × 390 au doigt).**
L'azur doit se lire sur la table sombre comme sur les peintures claires (Erg du
Sahara, Ruines de Tipaza) **sans éclairer la carte voisine** : la lueur meurt à
10 px, elle ne doit ni recouvrir le coût, ni la pastille d'élément, ni le socle,
ni dépasser dans le rang de cartes. L'or doit rester réservé aux mythiques : une
main ordinaire n'en montre pas un seul pixel, et une mythique éteinte (mana
manquant) ne s'allume pas. L'azur, enfin, ne doit pas se confondre avec le bleu
de l'Eau ni avec la lueur d'une carte ciblée sur la table (`is-ciblable`).

## Le Sablier : la créature se pose avant de désigner sa cible

« Quand une créature a un effet d'arrivée qui cible une autre créature ou un
joueur, elle doit d'abord être posée sur la table avant de choisir la cible. »
Le Cavalier amazigh arrivait dans la main : on le glissait sur la table, et la
carte **attendait** — allumée en `is-targeting`, toujours dans la main, sans avoir
payé ni quitté la main — qu'on désigne le Chien adverse. Le sable n'était payé
qu'après, la créature n'existait nulle part pendant le choix, et le journal
laissait le duel en suspens avant même la pose. Le geste se lisait à l'envers :
on choisissait la victime **avant** de savoir si la créature entrait en jeu.

**L'ordre est maintenant celui de la table : la créature se pose, puis la table
s'allume.**

- `rpgJouerCreature(duel, cote, carteId, cibleId, { cibleDifferee: true })`
  (`src/games/rpgDuel.js`) paie le sable, fait quitter la main, crée l'entité,
  pousse le journal (« Vous posez … ») et **retient** ce qu'il reste à désigner
  (`duel.arriveeEnAttente = { cote, entiteId, carteId }`) au lieu d'appliquer
  l'arrivée. Les validations d'origine restent : sans le drapeau, une arrivée
  ciblée refuse toujours la pose sans cible (`raison: 'cible'`), et c'est ce
  chemin que prend l'IA du sorcier.
- `rpgResoudreArriveeCiblee(duel, cote, cibleId)` referme la désignation : elle
  revalide la cible (camp de la portée, protection contre la couleur) parce que
  la table a pu changer entre la pose et le clic, puis applique l'arrivée comme
  avant — mêmes effets, mêmes journaux, mêmes animations.
- `arriveeCiblePortee(carte)` est **la seule règle de portée** : `'ennemi'`
  (Cavalier, Vipère, Valkyrie, Léviathan, Bakunawa, Sonneur félé), `'tous'`
  (l'exil du Susanoo, qui choisit dans les deux camps), `'allie'` (un renvoi sur
  son propre camp), `null` pour tout le reste (pioche, jetons, soin, dégâts de
  zone ou au sorcier). Le moteur s'en sert pour exiger la cible, `targetMode()`
  dans la page pour allumer les créatures légales : un camp ne peut pas demander
  ce que l'autre refuse. `arriveeACibleLegale()` garde le cas « plus rien à
  viser » : la pose se résout alors seule, sans attente.
- La page ne change pas d'ordre : `jouerCarteDepuisMain` fait voler la carte
  (720 ms), `poserCarte` termine la pose, et `finaliserPoseCreature` ouvre la
  désignation (`setCibleEnCours(carteId)`) **après** que la créature est entrée
  en jeu. Le clic sur une créature passe par la branche différée de
  `resoudreCible`, qui n'a aucun vol à relancer — la carte n'est plus en main.
- Le bouton de la cible dit ce qu'il fait : **« Renoncer à la cible »** quand
  une créature attend sur la table (elle reste en jeu, on renonce seulement à
  l'effet), « Annuler la cible » pour les sorts et les armes, jamais posés. Le
  bouton « Annuler la dernière action » défait la pose entière, mana compris.

Ce qui n'a pas bougé : les sorts gardent leur flux d'origine (une Magie Rapide
lancée pendant le tour du sorcier désigne sa cible depuis la main, elle n'a pas
de corps à poser), `rpgEstProtegee()` filtre les deux bouts (à la pose comme au
clic), l'IA continue d'annoncer sa carte et de choisir sa victime **avant** de
poser (`choisirCarteIA` → `rpgSorcierResoudreAnnonce`), l'annulation de la
dernière action restitue l'état complet, le tutoriel avance sur la pose, et le
Souk est prévenu après le rendu du plateau comme avant.

### Vérifications

```bash
npm run check:rpg          # 511/511 — dont 4 nouveaux tests : portée, pose différée, attente sans cible, revalidation
npm run check:rpg-ui       # le volet JSDOM rejoue le Cavalier : vol, pose, journal, cibles, renoncement
npm run build              # le bundle se construit
```

Les quatre tests du moteur (`tests/rpg-duel.test.js`) tiennent le contrat :
`arriveeCiblePortee` rend la bonne portée pour les huit cartes d'arrivée
(pique, dégâts, exil, jetons, soin, zone), la Vipère posée en `cibleDifferee`
est **en jeu** avec son mana payé et sa carte hors de la main pendant que le
Chien reste intact, la désignation différée rejoue les refus d'origine (cible
absente, sa propre créature, protection contre l'Eau) et l'attente se referme
sur une cible légale, enfin une table vide ne laisse **aucune** attente ouverte.

Le scénario JSDOM du Cavalier (`scripts/rpg-battle-smoke.jsx`) rejoue la partie
entière : cinq Déserts posés pour financer la carte, puis le glisser-déposer qui
fait **voler** la carte avant tout choix (`carteEnVol`), la pose seule dans le
journal (« Vous posez Cavalier amazigh du Désert »), l'absence de `is-targeting`
dans la main — le Cavalier n'y est plus —, les créatures adverses allumées en
`is-ciblable`, le bouton « Renoncer à la cible », puis le clic qui laisse le
Cavalier en jeu, détruit le Chien 2/2 et écrit l'affrontement au journal.

`scripts/rpg-battle-ui-check.mjs` gagne six assertions statiques : le vol part de
`jouerCarteDepuisMain` (`demarrerVolCarte(carte, index, () => poserCarte(carteId))`),
`poserCarte` se termine par `finaliserPoseCreature(carteId)` sans relancer
d'animation, `finaliserPoseCreature` appelle `rpgJouerCreature(… null, { cibleDifferee: true })`
puis ouvre la désignation sur `res.arriveeEnAttente`, `resoudreCible` referme par
`rpgResoudreArriveeCiblee`, et le moteur exporte `rpgResoudreArriveeCiblee` et
`arriveeCiblePortee`.

**Réserve connue, hors de cette retouche :** `npm run check:rpg-ui` casse
toujours à HEAD dans son volet JSDOM (`le deck hybride est validé à 40 cartes,
avec 17 terrains, 16 créatures, 5 magies et 2 armes` — les données du deck
`Sentiers de cendre` donnent 4 magies et 3 armes), puis sur deux assertions
statiques pré-existantes : `canTarget` attend encore `modeCible === 'ennemi'`
là où la page teste `['ennemi', 'tous'].includes(modeCible)` (l'exil du Susanoo),
et `.rpg-card-element-badge` ne trouve plus le premier bloc `{` du sélecteur.
Ces trois-là échouent déjà sur l'arbre propre (`git stash` vérifié), comme
`node scripts/rpg-tutorial-flow-check.mjs` (`card-guide-armes` attendu
`card-guide-terrain-hybride`). Le Cavalier a donc été rejoué dans un harnais
temporaire qui neutralise **ces seules** assertions : le volet JSDOM (la partie
du Cavalier) y passe de bout en bout, les six nouvelles assertions statiques
aussi — le contrôle s'arrête ensuite sur celle des badges, inchangée par cette
retouche. Les contrôles Playwright demandent un navigateur, absent de cet
environnement.

## Le Sablier : le bonus d'équipement au-dessus des statistiques, et la ligne bleue en premier

Deux retouches de lecture, **aucune règle du duel touchée** : sur une face posée
au doigt, le rappel du bonus d'équipement ne recouvre plus l'attaque et la
défense de la créature ; dans l'aperçu d'une carte — survol, appui long, fiche
du catalogue, annonce de sort —, la **ligne bleue** de l'équipement passe en
premier, avant les effets propres de la carte.

**Le bug, chiffré.** La pastille du bonus (`.rpg-card__arme`, « +2/+0 » avec son
icône d'attaque) gardait la mesure du **bureau** sur toutes les présentations :
police de 8 px sur `line-height: 1.5`, rembourrage `1px 6px`, filet de 1,5 px,
`bottom: 13 %`, `max-width: 92 %`. Sur un 568 × 320 — le plus petit paysage
testé —, `--duel-card` vaut 17dvh = 54,4 px, donc une carte posée de
**46,2 × 57,8 px** (85 % de la main, 4:5). La pastille y faisait **17 px** de
haut à partir de 7,5 px du bas, alors que le pied (ATQ à gauche, DEF à droite,
des plaques de `1.2 × 8 + 6 = 15,6 px` posées à 3 %, soit 1,7 px du bas)
remplissait déjà 1,7 → 17,3 px : la pastille tombait **sur** les deux
statistiques. Elle tronquait en plus son propre texte (≈ 49 px de contenu pour
les 42,5 px que s'autorisaient les 92 % de largeur).

**La pastille se range, la bande du pied se nomme.** Le pied d'une carte posée
a désormais trois variables dans `.rpg-battle--touch .card-table` :
`--rpg-field-stat-font` (la taille des deux statistiques, la seule déclaration),
`--rpg-field-stat-height` (`calc(1.2 * la taille + 6px)` : un chiffre, son
rembourrage de 2 px et son filet de 1 px) et `--rpg-field-foot` (3 %). Le pied
consomme les deux premières — il les déclarait à la main — et la pastille se
pose **juste au-dessus** : `bottom: calc(var(--rpg-field-foot) +
var(--rpg-field-stat-height) + 2px)`, soit 19,3 px du bas sur un 568 × 320. Elle
suit aussi la taille de la carte (`font-size: clamp(6px, --duel-card × .1, 9px)`,
`max-width: 88 %`, filet de 1 px) : **12,8 px** de haut, son papier s'arrête à
25,8 px du haut quand les deux repères ronds (22 px à 5 %) finissent à 24,9 px —
elles ne se touchent plus. Sur un 844 × 390, il reste 10,7 px d'air.

**Les vignettes d'arme s'effacent au doigt.** `.rpg-card__weapons` empile des
images de **22 × 28 px** à `right: 4px; bottom: 28px` : sur une face de 58 px de
haut, ces vignettes occupaient 28 → 56 px du bas, donc le milieu de
l'illustration **et** les repères du haut — et doublonnaient l'équipement déjà
dit par le **cadre d'acier** de la créature (`.is-arme-equipee`). Au doigt, le
cadre, la pastille du bonus et l'aperçu disent l'équipement ; la face reste
entière. À la souris, les vignettes restent : sur une carte de 183 px de haut,
elles ne croisent aucun repère.

**Sous 45 px de large, la pastille s'efface.** Une face ne porte pas trois
bandes : deux repères de 22 px en haut, le pied d'environ 16 px en bas, la
pastille au milieu. La largeur qui décide n'est pas celle de la fenêtre — elle
se partage entre les emplacements de la rangée (`--row-count`, `:has(> :
nth-child(N))`), jusqu'au plancher `--rpg-field-min: 40px`. La carte devient donc
un **conteneur de requête** (`container-type: inline-size`, déjà utilisé par le
mulligan) et `@container (max-width: 45px)` range la pastille : au plancher, la
bande libre fait 8,4 px pour une pastille de 12,8 px, elle toucherait les
repères. Sans `@container` (vieille WebView), la pastille reste affichée — la
requête est un raffinement, pas une dépendance.

**Dans l'aperçu, la ligne bleue passe devant.** `HoverCardPreview` rendait les
effets de la carte (`effets.map`) puis les bonus d'équipement
(`effetsArmesEquipees.map`, la classe `rpg-hover-card-preview__rule--equipment`
et son `data-effet-equipement`) : ce que l'arme accorde arrive maintenant
**premier**, dans le même encadré sombre. Le libellé accessible suit le même
ordre (`effets d'équipement` avant `effet`) pour que la lecture au lecteur
d'écran corresponde à celle de l'œil. Rien d'autre ne bouge : ni les effets
propres, ni les statistiques, ni le nom de l'arme — toujours absent de la ligne.

### Où vit le code

- `src/games/rpg-mobile.css` — les trois variables du pied dans le bloc
  `.rpg-battle--touch .card-table` ; le pied qui les consomme
  (`bottom: var(--rpg-field-foot, 3%)`, `font-size: var(--rpg-field-stat-font,
  …)`) ; puis, sous le titre « Le bonus d'équipement ne recouvre plus l'attaque
  et la défense », les règles tactiles : `.rpg-card__weapons` éteint,
  `.rpg-card__arme` au-dessus du pied avec ses tailles, le `.card-row
  .rpg-card` promu conteneur de requête et le `@container (max-width: 45px)`
  qui range la pastille ;
- `src/games/RpgDuelPage.jsx` — `HoverCardPreview` : l'ordre des deux `map`
  dans `.rpg-hover-card-preview__rules`, le commentaire du bloc
  `effetsArmesEquipees`, et le `aria-label` du panneau dans le même ordre ;
- `docs/rpg/mobile-layout.md` — la pastille sur une créature équipée (liste de
  présentation), la ligne bleue en tête (aperçu au survol, créature armée) et
  le contrat des nouvelles vérifications.

### Vérifications

```bash
npm run check:rpg          # 524/524 — les règles du duel, inchangées
npm run build              # le bundle se construit
node scripts/rpg-card-state-check.mjs     # ✓
node scripts/rpg-preview-check.mjs        # ✓ (aperçu, appui long, fiche)
node scripts/rpg-ghost-check.mjs          # ✓
node scripts/rpg-mulligan-check.mjs       # ✓
node scripts/rpg-turn-banner-check.mjs    # ✓
node scripts/rpg-sort-signature-check.mjs # ✓
node scripts/rpg-card-motif-check.mjs     # ✓
```

Onze assertions neuves sont entrées dans `scripts/rpg-battle-ui-check.mjs` :
deux sur l’aperçu (la ligne bleue ouvrant `.rpg-hover-card-preview__rules`,
l'effet de la carte après elle, le libellé accessible dans le même ordre) et
neuf sur la face au doigt (les trois variables du pied, le pied qui les
consomme avec son repli à 3 %, la pastille au-dessus du pied à l'échelle de la
carte, l'interdit du `bottom: 13 %` du bureau, les vignettes d'arme éteintes, la
carte conteneur de requête, le `@container` à 45 px).

**Réserve connue, hors de cette retouche.** `npm run check:rpg-ui` casse
toujours **avant** elles, à HEAD comme ici, dans son volet JSDOM
(`le deck hybride est validé à 40 cartes, avec 17 terrains, 16 créatures,
5 magies et 2 armes` — les données du deck `Sentiers de cendre` donnent 4 magies
et 3 armes), puis `scripts/rpg-stacks-check.mjs` sur une assertion pré-existante
(`le sorcier attaque encore : son groupe est déplié`). Les onze assertions
neuves ont donc été rejouées dans un harnais temporaire qui lit les deux mêmes
fichiers (`rpg-mobile.css`, la tranche `HoverCardPreview` de `RpgDuelPage.jsx`) :
**11/11**. Les contrôles Playwright (`check:rpg-mobile`,
`check:rpg-card-markers`, `check:rpg-card-motif` en navigateur) demandent un
navigateur, absent de cet environnement — la géométrie de la pastille est donc
donnée par le calcul ci-dessus, pas par une mesure d'écran.

## Le Sablier : l’Attaque ciblée est un choix, et une seule phase d'attaque par tour

Deux règles du duel ont changé d'un même geste, à la demande du jeu :

1. **L’Attaque ciblée s'arrête sur sa frappe.** Une créature adverse désignée
   a **30 % de chances d'être manquée** ; même si la frappe échoue, l'attaque
   s'arrête là. Dirigée vers le sorcier adverse, elle n'a pas de jet d'échec
   (**100 % de précision**), mais les bloqueurs s'appliquent normalement.
   Jusqu'ici la frappe précoce tombait avant les blessures de combat, **puis
   l'attaque se poursuivait normalement** : l'attaquant pouvait encore être
   bloqué, échanger ses blessures de combat et frapper le sorcier. Désormais la
   frappe **clôt l'attaque** : ni blocage, ni riposte, ni dégâts supplémentaires
   au sorcier.
2. **Une seule phase d'attaque par tour.** Le camp qui a déclaré son combat n'en
   déclare pas un second avant le tour suivant, quel que soit le nombre de
   créatures encore prêtes.

**Le moteur** (`src/games/rpgDuel.js`) :

- `duel.attaqueJouee` (`'joueur'` | `'sorcier'` | `null`, créé par
  `rpgNouveauDuel`) porte la phase d'attaque du tour. `rpgLancerAttaque` la
  refuse (`raison: 'attaque-jouee'`) et ne la pose **que sur une déclaration
  acceptée** — un refus (`'pas-pret'`, `'blocage'`, `'cible'`…) ne consomme
  rien. `rpgFinDeTour` la remet à `null`.
- `ciblesAttaque` est un **choix**, attaquant par attaquant : la créature
  désignée encaisse les dégâts d'attaque, sans riposte, avant les blessures de
  combat ; sans cible désignée, la déclaration reste légale et l'attaquant
  rejoint la vague ordinaire (bloquable, blessures de combat, sorcier s'il
  passe). La cible déclarée doit exister chez l'adversaire et n'être pas
  protégée contre la couleur de l'attaquant ; une cible disparue entre-temps
  annule la frappe et rend l'attaquant à la vague ordinaire.
- `attaquantsArretes` écarte du combat les attaquants dont la frappe a trouvé sa
  cible : `attaquee = true`, puis `continue` — pas de blocage, pas d'échange,
  pas de `coupsSorcier`.
- `rpgPeutBloquerAttaquant(bloqueur, attaquant, frappeRapide)` refuse le
  blocage d'une frappe rapide (même règle pour le blocage forcé de l’Appât et
  de l’Embuscade), et une déclaration qui désigne à la fois une proie et un
  bloqueur est refusée (`'blocage'`) : les deux ne peuvent pas coexister.
- `rpgAttaquerSorcier(duel, cote, id, cibleCreatureId = null)` : sans cible,
  l'attaque va au sorcier ; avec cible, elle passe par `rpgLancerAttaque`. La
  raison `'cible'` disparaît, l'attaquant rapide n'étant plus obligé de frapper.

**L'IA** (`src/games/rpgAI.js`) : elle ne s'arrête que sur ce qu'elle **abat**
(`choisirCiblesRapidesIA` ne retient la proie que si `meurtSous` la tue, et
laisse tout l'assaut au visage quand celui-ci suffit à faire tomber le
sorcier) ; `choisirBloqueursIA` ne met personne devant un frappeur ; et
l'évaluation de `choisirAttaquantsIA` cesse de compter le combat des attaquants
qui frappent — leur attaque n'existe plus.

**L'interface** (`src/games/RpgDuelPage.jsx`) : la frappe est un choix qui se
lit sur la table. Cliquer une proie légale la désigne au premier attaquant qui
en a besoin, un second clic retire la désignation, et cliquer le sorcier y
renonce pour toute la sélection. « Confirmer l'attaque » n'exige donc plus de
cible : il n'est plus désactivé que par l'absence d'attaquant. L'état de
ciblage séparé (`cibleAttaqueEnCours`) disparaît — l'invitation à désigner se
déduit de la sélection. Une fois la phase consommée, l'étape « attaque » du rail
se range avec une coche (`.rpg-phase-step.is-jouee`) et « Attaquer avec tous »
se verrouille sous le libellé **« Attaque jouée ce tour »**.

**Les textes** suivent la règle, mot pour mot : Djinn de foudre, Berserk des
trois hivers, Fériel, Javelot du beffroi, Takouba de Tin Hinan, Sabre maudit,
la leçon `coup-rapide` du guide, `docs/rpg/05-concept-cartes.md` (les deux
règles y sont écrites à côté des capacités de clan) et
`docs/rpg/14-equipements-du-sable.md` (la Takouba demande maintenant **deux**
attaques pour déclencher ses deux effets — la frappe pioche, l'attaque qui
passe lève le chien).
### Vérifications


```bash
npm run check:rpg          # 529 tests au dernier passage sur cette retouche (main en annonce 524, avant elle)
npm run check:rpg-ui       # le volet JSDOM rejoue Fériel : désignation, renoncement, arrêt de l'attaque, rail des phases
npm run build              # le bundle se construit
```

Les tests du moteur tiennent le contrat (`tests/rpg-duel.test.js` 140, plus
`rpg-equipements-sable`, `rpg-sabre-maudit`, `rpg-soleil-rouge`, `rpg-ia`) :
la frappe désignée fait tomber la créature **sans** toucher le sorcier et sans
échange de combat, l'attaquant rapide qui ne désigne personne frappe le sorcier
comme les autres, un bloqueur devant une frappe rapide est refusé, l'IA n'abat
que ce qu'elle tue, et deux déclarations dans le même tour répondent
`'attaque-jouee'` — une déclaration refusée, elle, laisse la phase ouverte.

Le scénario JSDOM de Fériel (`scripts/rpg-battle-smoke.jsx`) rejoue le geste
entier : la confirmation active **sans** cible, les proies légales s'allument,
la proie désignée passe au rouge (`is-coup-rapide-cible`), un second clic
retire la désignation, l'attaque fait tomber le Chien 2/2 **sans** entamer la
plaque du sorcier, l'étape `attaque` du rail passe en `is-jouee` et « Attaquer
avec tous » se ferme. `scripts/rpg-battle-ui-check.mjs` gagne quatorze
assertions statiques de plus — les onze de la retouche précédente restent — :
frappe qui arrête l'attaque, refus de blocage, choix de la cible sans état
séparé, verrou et coche de la phase d'attaque.

**Réserve connue, hors de cette retouche :** `npm run check:rpg-ui` casse
toujours à HEAD dans son volet JSDOM (`le deck hybride est validé à 40 cartes,
avec 17 terrains, 16 créatures, 5 magies et 2 armes` — les données du deck
`Sentiers de cendre` donnent 4 magies et 3 armes), puis sur deux assertions
statiques pré-existantes : `canTarget` attend encore `modeCible === 'ennemi'`
là où la page teste `['ennemi', 'tous'].includes(modeCible)` (l'exil du Susanoo),
et `.rpg-card-element-badge` ne trouve plus le premier bloc `{` du sélecteur.
Ces trois-là échouent déjà sur l'arbre propre (`git stash` vérifié), comme
`node scripts/rpg-tutorial-flow-check.mjs` (`card-guide-armes` attendu
`card-guide-terrain-hybride`). Rejoué dans un harnais temporaire qui neutralise
**ces seules** assertions, le volet JSDOM de Fériel et les quatorze nouvelles
assertions statiques passent de bout en bout. Les contrôles Playwright demandent
un navigateur, absent de cet environnement.

## Le Sablier : plus de glow multicolore sur les cartes de la table

Le **foil** — le calque qui fait briller une face sous la lumière — couvrait
huit familles de faces : la main, le mulligan, les cartes en jeu, les terrains,
le dessus du paquet, plus trois faces de lecture (l'aperçu, le guide, le Souk).
Sur les cinq premières, il se lisait comme un **glow multicolore figé** : ses
quatre taches d'arc-en-ciel (rose, cyan, or, violet) sont placées par la lumière
du plateau (`--rpg-foil-cx/cy`, lus sur le curseur), or une carte **posée** ne
s'incline pas. Les taches ne bougeaient donc jamais : elles teintaient
l'illustration, sur la main, sous le volet du mulligan, sur les créatures en
jeu, sur les terrains et sur le sommet du paquet.

**Ce qui change.** `src/games/rpg-battle.css` — la section « LE FOIL » perd cinq
sélecteurs : `.rpg-card--img::after`, `.rpg-hand__card--img::after`,
`.rpg-mulligan__card::after`, `.rpg-terrain::after` et
`.rpg-card-pile__card--top::after`. Ces cinq faces n'ont plus de calque du tout
— ni taches, ni grain, ni éclat : l'illustration y est nue, comme l'anneau de
couleur l'est déjà sur les faces jouées au doigt.

**Ce qui ne change pas.** Le foil reste entier sur les trois faces de
**lecture** : `.rpg-hover-card-preview__face::after` — l'aperçu est la seule
carte que l'on incline, et ses taches glissent avec l'inclinaison —,
`.rpg-card-guide__example::after` et `.rpg-souk__carte-art::after`. La lumière
du plateau (`useLumiereCartes`) continue d'être lue : elle n'éclaire simplement
plus aucune face posée. Ni les halos d'état (jouabilité, cible, bloqueur), ni le
liseré doré du mulligan, ni les animations du combat ne bougent.

**Retour en arrière.** Une seule liste à compléter, en tête de la section
« LE FOIL » : y remettre le sélecteur d'une face de la table lui rend le reflet
entier. Une note de deux lignes, à la place des cinq faces retirées, le dit à
l'endroit où on le cherchera.

### Où vit le code

- `src/games/rpg-battle.css` — le commentaire d'en-tête de « LE FOIL » (les trois
  faces de lecture, le pourquoi des cinq autres, la phrase de retour en arrière)
  et sa liste de sélecteurs, réduite à trois ;
- `scripts/rpg-battle-ui-check.mjs` — les assertions du foil : la liste des trois
  faces de lecture et son ordre, l'absence des cinq sélecteurs de la table dans
  la règle, et le foil lui-même inchangé pour les autres — grain, quatre taches
  d'arc-en-ciel, éclat, `mix-blend-mode: screen`, placement par
  `var(--rpg-foil-cx, 0%)`, multiplicateurs ×1,35, ×0,7, ×1,7 —, la vignette du
  catalogue restant, elle, sans foil.

### Vérifications

```bash
npm run check:rpg          # 570/570 — les règles du duel, inchangées
npm run build              # le bundle se construit
```

Le volet JSDOM de `scripts/rpg-battle-ui-check.mjs` casse toujours **avant** ces
assertions, à HEAD comme ici, sur des données de cartes plus récentes que le
harnais (`le catalogue affiche les nouvelles statistiques 3/1 de Fériel` — le
catalogue donne 4/3 — puis `le coût de quatre de l'Anqa`, qui en affiche 5),
comme `scripts/rpg-preview-check.mjs` (`Esquive` attendue sur le Butin) et
`scripts/rpg-mulligan-check.mjs` : `git stash` vérifié, ces trois-là échouent sur
l'arbre propre. Les quinze assertions du volet « foil » ont donc été rejouées
dans un harnais temporaire qui lit le même fichier : **15/15**. Un passage de
`css-tree` sur les cinq feuilles du Sablier (`rpg-battle`, `rpg-mobile`,
`rpg-deck-atelier`, `rpg-card-guide`, `rpg-souk`) confirme qu'aucune autre règle
`::after` ne peint plus rien sur ces faces, et qu'aucune n'a été cassée. Les
contrôles Playwright (`check:rpg-mobile`, `check:rpg-card-markers`,
`check:rpg-card-motif`) demandent un navigateur, absent de cet environnement.

## Le Sablier : la table au doigt — cartes posées à 95 %, coût effacé, pastille de la main réduite

Trois retouches de présentation au doigt seulement (`.rpg-battle--touch`,
`rpg-mobile.css`), **aucune règle du duel touchée** : les créatures en jeu se
lisent mieux, leur face s'allège, et la main laisse un peu plus de place à
l'illustration.

**Les cartes posées passent de 85 % à 95 % de la main.** `--rpg-field-card`
vaut désormais `calc(var(--duel-card) * .95)` : sur un 844 × 390, une créature
posée fait 63 px de large au lieu de 56,4 (`--duel-card` = 66,3 px) — toujours
un peu sous la carte en main, comme le veut la table. Le budget vertical tient :
une face 4:5 à 95 % mesure 1,19 × `--duel-card`, sous le plancher de rangée
(1,4 × `--duel-card` + 8 px), et l'attaquant couché à 10° occupe 1,40 × sa
largeur — 88,5 px sur 844 × 390, dans une rangée d'au moins 100,8 px. Le
partage de largeur par `--row-count`, le plancher de 40 px et le
chevauchement au-delà ne bougent pas ; les repères en `cqw` (pastille,
statistiques, compteurs) suivent la carte agrandie, puisqu'ils sont mesurés sur
elle.

**Le coût ne s'imprime plus sur la face posée.** Une créature en jeu n'a plus
rien à payer : le disque disparaît du titre des cartes des deux champs
(`.rpg-battle--touch .card-row .rpg-card .rpg-card__title .rpg-mana-cost`,
`display: none`). Il reste dans le DOM — le `aria-label` de la carte continue
de dire le coût, comme la couleur et les statistiques — et sur toutes les
autres faces : main, mulligan, aperçus (survol, appui long, fiche), catalogue.
À la souris, la table garde son disque. Le bouton de capacité activée garde le
sien : c'est son visage (`.rpg-card__activation`), posé hors du titre de la
carte. Les compteurs d'effet ne bougent pas : losanges sous la couleur sur une
mono, à droite sur une hybride — sous l'emplacement du coût effacé.

**La pastille de couleur de la main rétrécit.** Au doigt, elle passe de 22 px
à 16 px de diamètre (`font-size: 10px`, filet de 1,5 px — les deux pips d'une
hybride suivent), pendant que le disque de coût de la main garde le diamètre
commun de 22 px. La règle « les deux repères ronds font même diamètre » perd
cette seule exception, dans la main au doigt ; elle reste entière partout
ailleurs — table, mulligan, catalogue, aperçus, et toute la présentation à la
souris.

### Où vit le code

- `src/games/rpg-mobile.css` — `--rpg-field-card` à 95 % (avec le commentaire
  du budget vertical), le `display: none` du coût posé sous la règle des
  disques tactiles, et la pastille de la main à 16 px à côté de
  `--rpg-card-marker-size: 22px` ;
- `scripts/rpg-battle-ui-check.mjs` — l'assertion des 95 %, celle du coût
  masqué sur les faces posées, et celles de la pastille réduite (16 px, filet
  de 1,5 px, pips comprises) ;
- `scripts/rpg-card-markers-check.mjs` — l'égalité des diamètres couleur/coût
  garde toutes les faces sauf la main au doigt, où la pastille est vérifiée
  plus petite d'au moins 4 px et encore lisible (≥ 12 px) ;
- `scripts/rpg-mobile-layout-check.mjs` — après la pose du Fennec : le coût de
  la carte posée n'est pas imprimé mais reste dans son `aria-label`, la carte
  prend 95 % de `--duel-card`, et la pastille de la main est plus petite que
  le disque de coût ;
- `docs/rpg/mobile-layout.md` — la liste de présentation : la main (pastille
  réduite), les cartes posées (95 %, coût effacé) et la créature équipée
  (compteurs hybrides à droite).

### Vérifications

```bash
npm run check:rpg      # 595/595 — les règles du duel, inchangées
npm run check:rpg-ui   # ✓ — les onze volets, dont les assertions statiques neuves
npm run build          # le bundle se construit
```

Un passage de `css-tree` sur `rpg-mobile.css` confirme que la feuille se parse
sans erreur. Les contrôles Playwright (`check:rpg-mobile`,
`check:rpg-card-markers`) demandent un navigateur, absent de cet environnement :
leurs nouvelles assertions suivent exactement les règles CSS posées ici et se
joueront là où Chromium est installé (`npx playwright install chromium`).

## Le Sablier : la partie se lance en paysage, les six onglets tiennent, la main n'est plus coupée

Trois correctifs demandés depuis le téléphone, tous à destination de la
présentation tactile seulement : la partie se lance **toujours en paysage**
autant que le navigateur le permet, la barre d'**onglets du menu** loge ses six
onglets dans la fenêtre d'un téléphone en paysage, et les cartes de la **main**
ne sont plus coupées par un masque invisible.

**Le paysage au lancement.** Un navigateur mobile ne tourne l'écran que si le
document est en plein écran — `screen.orientation.lock('landscape')` est refusé
sinon —, et la page ne demandait jamais le plein écran au lancement : le verrou
échouait à tous les coups et l'invite de rotation restait le seul chemin vers le
paysage. Désormais `demanderPleinEcranEtPaysage` — appelé par chaque lancement
ou reprise de partie, et par le bouton « Activer le paysage » — demande le
plein écran natif **dans le geste du clic** au doigt (`pointer: coarse` ou pont
`LetsPlayAndroid`), puis passe la main à la session de paysage : elle attend le
plein écran de la page (1,2 s) et verrouille. Sur ordinateur, rien ne change :
aucun plein écran automatique, aucune orientation verrouillée.

**Le plein écran tardif est rattrapé.** Si le plein écran arrive après l'attente
(navigateur lent, geste repoussé), la session ne renonce pas : tant que le duel
est ouvert, un écouteur de rattrapage rejoue le verrou à chaque
`fullscreenchange` — la partie se couche en paysage dès que le navigateur est
prêt, sans deuxième clic. Une seule tentative de verrou vole à la fois
(l'évènement et le flux principal partagent la même promesse), l'écouteur se
retire dès le paysage obtenu, et `leave()` libère tout : aucune promesse tardive
ne peut tourner l'écran après la sortie du duel. Dans l'APK,
`LetsPlayAndroid.setDuelLandscape(true)` force toujours `SENSOR_LANDSCAPE` au
niveau système (l'APK doit être reconstruite pour en bénéficier).

**Les six onglets tiennent.** Dans la fenêtre d'un téléphone en paysage
(821–1100 px — 844 × 390 au premier chef), l'en-tête du menu restait sur la
ligne unique du bureau : la marque, les six onglets (Jouer, Histoire, Tours,
Deck, Souk, Catalogue) et le bouton plein écran n'y tiennent pas, et la barre
laissait les onglets déborder de l'écran, inatteignables. Le bloc des 820 px et
moins (barre reportée sur une deuxième ligne) ne couvrait pas cette plage. Un
nouveau bloc `@media (min-width: 821px) and (max-width: 1100px)` étend cette
deuxième ligne jusqu'à la fenêtre tactile du jeu : la barre prend toute la
largeur, d'un bord à l'autre de l'écran, et ses six onglets se la partagent
(`flex: 1 0 auto`) — tous tiennent sans défiler dès 821 px. S'ils ne tenaient
vraiment pas (fenêtre étroite), elle défile horizontalement sans barre de
défilement visible au lieu de les laisser déborder. Les cibles tactiles gardent
46 px de haut.

**La main sans masque.** La dernière coupe visible ne venait pas du repos — les
cartes se partagent la largeur et ne dépassent jamais la rangée — mais de
**l'animation de pioche** : `rpg-player-card-draw` fait glisser chaque carte
piochée depuis la gauche (`translate3d(-100% → 0)`, 0,68 s), et
l'`overflow: hidden` de la rangée tactile la coupait nette au bord gauche — un
masque vertical à chaque pioche, dès les cinq cartes du départ. La rangée ne
recadre plus rien (`overflow: visible`) : la pioche glisse à découvert, les
compteurs ×N des piles et les liserés ne sont plus rognés. La présentation à la
souris (éventail, bloc `hover: hover`) était déjà en `overflow: visible` et ne
change pas ; les cartes en vol (`position: fixed`) n'ont jamais été concernées.

### Où vit le code

- `src/games/RpgDuelPage.jsx` — `demanderPleinEcranEtPaysage` : le plein écran
  natif au doigt dans le geste du lancement, puis la session de paysage ;
- `src/games/rpgLandscape.js` — le verrou à tentative unique partagée
  (`verrouillerPaysage`), l'écouteur de rattrapage sur `fullscreenchange` tant
  que la session est ouverte, la libération dans `leave()` ;
- `src/games/rpg-battle.css` — le bloc `@media (min-width: 821px) and
  (max-width: 1100px)` de la barre d'onglets du menu (deuxième ligne pleine
  largeur, onglets distribués, défilement invisible en secours) ;
- `src/games/rpg-mobile.css` — la rangée de la main tactile en
  `overflow: visible`, commentaire de la main mis à jour ;
- `tests/rpg-landscape.test.js` — douze tests du cycle de vie de l'orientation,
  dont deux nouveaux : le plein écran tardif verrouille quand même le paysage,
  un `enter()` répété ne réarme qu'un seul écouteur ;
- `scripts/rpg-fullscreen-check.mjs` et `scripts/rpg-fullscreen-smoke.jsx` — le
  contrat mis à jour : la page s'ouvre sans plein écran, la souris ne demande
  rien au lancement, le doigt demande le natif sur la coque dans le geste ;
- `scripts/rpg-battle-ui-check.mjs` — l'assertion de la main tactile passée en
  `overflow: visible` (avec interdiction du `hidden`) et le contrat statique de
  la barre d'onglets 821–1100 px ;
- `docs/rpg/mobile-layout.md` — la section « Plein écran et orientation »
  (lancement au doigt, rattrapage), la puce de la main (aucun recadrage) et la
  description des tests jsdom mise à jour.

### Vérifications

```bash
npm run check:rpg            # 597/597 — règles du duel + cycle de vie de l'orientation (12 tests)
npm run check:rpg-fullscreen # ✓ — jsdom : ouverture dans la page, bouton explicite, lancement au doigt
npm run check:rpg-ui         # ✓ — les onze volets, dont les assertions statiques de la main et de la barre d'onglets
npm run build                # le bundle se construit
```

Un passage de `css-tree` sur `rpg-battle.css` et `rpg-mobile.css` confirme que
les deux feuilles se parsent sans erreur. Les contrôles Playwright
(`check:rpg-mobile`, `check:rpg-card-markers`) demandent un navigateur, absent
de cet environnement : les mesures de la main qui y vivent (largeur ≥ 34 px,
aucun recouvrement, 8/8 cartes touchées en main pleine, pas de débordement de
page) sont géométriquement inchangées par l'`overflow: visible` — au repos, la
main ne déborde jamais sa rangée. À noter : `check:rpg-souk-ui` échoue
identiquement au point de départ de la branche (`solde-insuffisant` au lieu de
`rayon-ferme`) — échec préexistant, sans rapport avec ces changements.

## Le Sablier : le hamburger du duel déplie ses modes

Sur téléphone, le bouton **hamburger** de la barre du duel changeait bien
d'icône — ☰, puis ✕ — et `aria-expanded` passait à `true`, mais **aucun menu
n'apparaissait** : Menu, Deck et Catalogue restaient inatteignables, et le
joueur ne pouvait plus quitter la table. `rpg-mobile.css` ne déplie le panneau
que sur `.rpg-duel-nav__menu.is-open` ; or `RpgDuelPage.jsx` ne posait jamais
cette classe — elle vivait sur le bouton (`rpg-duel-nav__burger is-open`), que
la feuille n'utilise pas. Le `<div>` du panneau porte désormais la même bascule
que le bouton : la classe `is-open` lui est ajoutée quand `navMenuOuvert` est
vrai.

Le panneau, lui, ne doit plus dépendre de son ancêtre. Il était posé en
`position: absolute` sous la barre, elle-même nichée dans la grille de la
table : il héritait du **rognage** (`.card-table { overflow: auto }` sur un
téléphone en paysage), de la hauteur de la barre et de son contexte
d'empilement — de quoi changer d'état sans jamais être peint à l'écran sur
certaines WebViews. Le panneau est désormais **fixé au viewport**
(`position: fixed`, à 50 px du haut, calé à droite avec les marges de sécurité,
`z-index: 60` dans le contexte de la barre). Il porte un fond quasi opaque et
**plus aucun `backdrop-filter`** : certaines WebViews ne peignent pas un
panneau filtré superposé à un plateau animé. Sur un écran court (568 × 320),
`max-height` le laisse défiler plutôt que de perdre ses dernières commandes.

À la souris, rien ne change : `.rpg-duel-nav__menu { display: contents; }`
garde les six commandes déroulées en ligne dans la barre, et le bouton reste
masqué. Au doigt, le panneau s'ouvre sous la barre avec ses **six boutons** :
les trois modes (Menu, Deck, Catalogue), puis le son, la 3D et le plein écran.
Un toucher hors de la barre, Échap ou le ✕ referment le panneau ; choisir un
mode referme le panneau et ouvre son écran.

### Où vit le code

- `src/games/RpgDuelPage.jsx` — la classe `is-open` du panneau, posée avec la
  même condition que `aria-expanded` du hamburger ;
- `src/games/rpg-mobile.css` — le panneau fixé au viewport (`position: fixed`,
  marges de sécurité, `max-height` défilante) et débarrassé de son
  `backdrop-filter` ; le bouton porte `touch-action: manipulation` ;
- `scripts/rpg-duel-nav-check.mjs` et `scripts/rpg-duel-nav-smoke.jsx` — le
  scénario jsdom : pointeur grossier, duel lancé, panneau replié, appui sur le
  hamburger, six commandes, fermeture hors barre, mode Deck ouvert, et le
  contrat de peinture du panneau (`display: grid`, `position: fixed`, sans
  `backdrop-filter`, défilement vertical) ;
- `scripts/rpg-mobile-layout-check.mjs` — les assertions Playwright : le
  panneau est fixé au viewport, visible et atteignable dans la fenêtre
  844 × 390 **comme** dans un 568 × 320, ses trois modes sont au-dessus de la
  table, les six commandes restent dans le panneau ;
- `docs/rpg/mobile-layout.md` — la section « Le menu hamburger du duel ».

### Vérifications

```bash
npm run check:rpg-duel-nav   # ✓ — jsdom : le panneau s'ouvre, se referme et mène au Deck
npm run check:rpg-fullscreen # ✓ — le plein écran du duel, inchangé
npm run check:rpg-ui         # ✓ — la page réelle montée dans jsdom, nouveau volet compris
npm run build                # ✓ — le bundle se construit
```

Les contrôles Playwright (`check:rpg-mobile`) demandent un navigateur, absent
de cet environnement : les assertions du hamburger suivent la règle CSS posée
ici et se joueront là où Chromium est installé (`npx playwright install
chromium`, `npm run dev` dans un autre terminal).


## Le Sablier : decks reconstruits pour le mana sans terrain

Les recettes des huit decks de base produisent directement **30 cartes jouables,
aucun terrain**. Les constantes `RPG_DECK_*_BASE`, les boîtiers du catalogue et
les paquets utilisés en Histoire lisent ces mêmes recettes : il ne s'agit plus
d'un retrait des terrains au lancement suivi d'un remplissage générique.

| Deck | Créatures / héros | Magies | Armes |
| --- | ---: | ---: | ---: |
| Veilleurs du Désert | 18 | 6 | 6 |
| Cour des Djinns | 21 | 9 | 0 |
| Sentiers de cendre | 16 | 8 | 6 |
| Marée des abysses | 10 | 18 | 2 |
| Serment des Neuf Hivers | 17 | 12 | 1 |
| Serment du Soleil rouge | 20 | 10 | 0 |
| Balance des Heures | 19 | 10 | 1 |
| Lettres de Marque | 19 | 9 | 2 |

La plupart des starters ont une mythique ; le Serment des Neuf Hivers et le
Soleil rouge en ont deux. Chaque deck conserve son identité chromatique et ses
synergies. Les plafonds de rares sont adaptés à trente cartes actives, avec
les quotas d'exemplaires habituels. La Boussole du Hoggar et le Djinn du souk,
dont les effets exigent des terrains, sont exclus du catalogue du composeur.
Les signatures favorisent les premiers tours : au moins huit cartes coûtent
au plus deux manas, au moins quinze coûtent au plus trois, et au plus huit
coûtent cinq ou plus. Ces garde-fous de construction ne remplacent pas un
équilibrage par des parties réelles.

Les variantes de campagne sont également recomposées en trente cartes. Les
deux démonstrations Sable et Sable/Braise reprennent les nouveaux decks de
base sans leur ajouter les anciens renforts, qui les feraient dépasser trente.

Vérification ciblée :

```sh
node --test tests/rpg-decks-sans-terrains.test.js tests/rpg-decks-puissance.test.js tests/rpg-deck-choice.test.js tests/rpg-mana-essai.test.js
```

## Le Sablier : la vie dépasse 25 — la réserve s’ouvre

Le Sablier se jouait sur un **clock de 25 PV** : le joueur comme le sorcier
adverse démarraient à 25, et surtout **25 était un plafond**. Tous les gains
de vie du jeu — les soins (`arrivee: { type: 'soin' }`, `effet: { type: 'soin' }`),
le **Tribut** des Ténèbres, le cœur pesé du set, lescapacités d’arrivée —
passaient par le même bornage : `pv = min(pvMax, pv + montant)`. Reprendre
une blessure au-delà de 25 était impossible, et la réserve que le Tribut
promettait ne pouvait jamais se composer.

**25 n'est plus un plafond : c'est un point de départ.** Un gain de vie porte
la vie **au complet** — au-dessus de 25 s’il le faut — et **le maximum suit** :
`pvMax` devient « la plus haute vie tenue », l’écart `pvMax - pv` reste la
santé manquante, et la réserve gagnée ne s’évapore plus. Un sorcier blessé à
23 puis soigné de 5 ne revient pas à 25 : il monte à 28, et 28 devient sa
nouvelle pleine vie. La règle tient pour les deux camps et pour toutes les
voies de gain.

La soupape de réglage est **`RPG_PV_PLAFOND`** (`rpgDuel.js`) : `null` =
aucune limite (le comportement livré), un nombre = la vie ne dépasse jamais
ce plafond (40, 50…) pour re-barrer le jeu sans toucher au moteur.

Deux conséquences qu’il fallait treaties avec la règle, pas après :

- **la quête « le sorcier saigne »** (40 dégâts infligés) ne peut plus se
  contenter de l’écart au maximum — la vie pouvant dépasser 25, l’écart ne
  dirait plus rien. Le moteur compte désormais les **dégâts réellement
  encaissés** (`camp.degatsRecus`, posé par `rpgInfligerSorcier` et par le
  cœur pesé) ; le Prix en PV et la fatigue du mode essai n’en sont pas, ce
  n’est pas du dégât infligé à l’adversaire ;
- **l’IA** ne change pas de tête : elle soigne quand elle est blessée (le
  barème `min(montant, manquePv)` de `rpgAI.js` ne change pas), elle ne
  construit pas de réserve à pleine vie. Le joueur, lui, peut ouvrir la sienne
  — c’est une décision, pas un accident.

Sur la table, la plaque du sorcier et la vôtre affichent le maximum **quand
il existe** : « 30/34 » plutôt qu’un « 30 » nu, pour que la réserve se lise.

### Où vit le code

- `src/games/rpgDuel.js` — `RPG_PV_PLAFOND` (la soupape), `rpgGagnerVie()`
  (le gain entier, le maximum qui suit, le journal de soin) ; `appliquer()`
  (cas `soin`) et `transfertVie()` passent par là ; `rpgInfligerSorcier()`
  compte les dégâts encaissés ; `rpgNouveauDuel()` ouvre `degatsRecus` ;
- `src/games/RpgDuelPage.jsx` — le compteur de la quête « le sorcier saigne »
  lit `sorcier.degatsRecus` ; les deux plaques montrent le maximum quand il
  dépasse le départ ;
- `src/games/rpg-battle.css` — `.rpg-wizard-plate__hp-max`, le maximum en
  petit caractère à côté du chiffre ;
- `tests/rpg-duel.test.js` — la vie au-dessus de 25 (Porteuse, Dame), la
  réserve qui ne fond pas avec les dégâts, le Tribut qui fait passer le camp
  au-dessus de 25, le compteur de dégâts ;
- `tests/rpg-soins.test.js` — le journal de soin note le gain **réel** (4 et
  non 3), et un soin à pleine vie fait bien monter la vie.

### Vérifications

```bash
npm run check:rpg      # ✓ — 659 tests : règles du duel, IA, soins, quêtes
npm run check:rpg-soins # ✓ — le gain de vie s’illumine et se fait entendre
npm run build          # ✓ — le bundle se construit
```

## Le Sablier : la version PC installable (coque Electron, carte graphique)

Le duel a désormais sa version **installable sur PC**, pendant exact de l'APK
Android (`android/`) : une coque **Electron** (`desktop/`) ouvre
`/jeu/sablier-de-bab-el` dans une fenêtre dédiée, avec installeur Windows
(`setup.exe`) et version portable. Tout est documenté dans
[`desktop/README.md`](desktop/README.md) ; en résumé :

- **Le jeu tourne sur la carte graphique.** La table 3D est dessinée en WebGL
  (Three.js), traduit par ANGLE vers Direct3D 11 sous Windows. La coque pose au
  démarrage les commutateurs qui empêchent Chromium de retomber sur un rendu
  logiciel (`--ignore-gpu-blocklist`, `--enable-gpu-rasterization`,
  `--use-angle=d3d11`, `desktop/gpu.js`), et le menu **Carte graphique → État de
  la carte graphique…** affiche le renderer réellement utilisé, l'état de
  `webgl`/`webgl2`/`compositing` et une sonde WebGL — de quoi prouver, ou
  infirmer, que le GPU travaille.
- **La fenêtre ouvre le site en ligne.** L'installeur ne contient plus de copie
  du jeu : **~105 Mo** au lieu de 235, et chaque correctif est là au lancement
  suivant — sans reconstruire d'exécutable quand une carte change.
- **Un serveur local sert le pack hors ligne, quand il est installé**
  (`desktop/local-server.js`, écoute seulement sur `127.0.0.1`, port 4173) :
  routage `BrowserRouter` intact, `localStorage` des decks sur une origine
  stable, contexte sûr pour l'audio et les appels. Ce **pack hors ligne** est
  une option publiée à part (~100 Mo, élaguée par `desktop/bundle-assets.json`) :
  cartes, plateaux, musiques, décor du mode histoire et sons ; actus, captures
  et vidéos restent en ligne, relayées par le serveur.
- **Hors connexion**, sans le pack, il n'y a rien à jouer : la page d'attente
  réessaie seule toutes les 15 s. Avec le pack, le duel contre l'IA, l'atelier de
  decks, la collection et le mode histoire fonctionnent ; compte, duels à
  distance et souk attendent le retour de la connexion (Supabase).
- Commandes : `npm run desktop:coque` (projet d'empaquetage sans le site),
  `npm run desktop:web` (pack hors ligne élagué), `npm run desktop:setup`,
  `npm run desktop:run` (lancer sans installer), `npm run desktop:dist`
  (produire les `.exe`, sur Windows), `npm run desktop:serve` (tester le pack
  dans un navigateur), `npm run check:desktop` (33 vérifications sans Electron).
- CI : `.github/workflows/desktop-windows.yml` — vérifications sur Ubuntu, puis
  build Windows et GitHub Release sur le tag `desktop` (l'exécutable n'est pas
  committé). La Release publie aussi des copies au nom fixe
  (`le-sablier-de-bab-el-setup.exe`) : ce sont elles que le site fait télécharger.
  Le build ne part plus que sur la **coque**, et sa **version est dérivée du
  dépôt** — voir « la mise à jour se propose au lancement ».
- **Écran d'entrée du jeu** : sur `/jeu/sablier-de-bab-el`, le site propose
  d'abord « Télécharger pour Windows » ou « Jouer dans le navigateur »
  (`src/games/RpgEntryChoice.jsx`). Le duel reste paresseux tant que le choix
  n'est pas fait ; l'écran disparaît dans la coque PC, dans l'APK, ou quand le
  choix « navigateur » est retenu sur l'appareil. Sur téléphone il reste et
  passe en une seule colonne.
  `npm run check:rpg-entry-choice`.

## Le Sablier : la mise à jour se propose au lancement

« Fais en sorte que le jeu pousse à faire la mise à jour au lancement. »

Un jeu qui vit dans un onglet — ou dans la WebView de l'APK — ne sait jamais
qu'une nouvelle version est en ligne : `index.html` est relu, les fichiers
`assets/` portent leur empreinte dans leur nom, mais rien ne se recharge tout
seul. Et l'installeur PC, lui, embarque une **copie** du site : sans nouvelle
Release, il peut jouer une version vieille de plusieurs semaines.

**L'identité d'un build.** `vite.config.js` calcule un jeton — le commit
(`VERCEL_GIT_COMMIT_SHA`, `GITHUB_SHA`), ou l'horloge en local —, le grave dans
le bundle (`__BUILD_ID__`) et écrit `version.json` à la racine de la sortie
(`{ buildId, builtAt }`, servi avec `Cache-Control: no-store`). C'est le seul
renseignement que le client compare, et il n'a rien de secret.

**Côté navigateur, APK et webview.** `src/components/MiseAJourDisponible.jsx`
(module testable : `src/updates/maj-site.js`) monte à la racine du site, hors de
`Layout` :

- **2,5 s après le lancement**, il relit `version.json` sans cache et compare
  au build chargé ; s'ils diffèrent, un panneau s'ouvre — « Une nouvelle version
  est en ligne » — avec **Recharger maintenant** (choix par défaut) et
  **Plus tard** ;
- le rechargement passe par une URL neuve (`?maj=<buildId>`) : c'est la seule
  façon de faire relire `index.html` à une WebView qui l'a en cache. Les
  fichiers JS/CSS, eux, n'ont pas ce problème — leur nom change à chaque build ;
- **Plus tard** (ou **Échap**) range le panneau et laisse une pastille discrète
  en bas de l'écran, qui le rouvre : la relance ne se perd pas ;
- la veille se répète **toutes les quinze minutes** et à chaque retour sur
  l'onglet (au plus une fois par minute) : une appli laissée ouverte toute la
  nuit se met à jour le matin ;
- hors ligne, ou si `version.json` répond n'importe quoi, **rien ne s'affiche** :
  une vérification ratée est une vérification sans réponse ;
- en développement, la veille est coupée : l'identité change à chaque
  démarrage du serveur, se comparer à soi-même ferait clignoter le panneau.

**Côté PC installé.** Deux relances, dans `desktop/main.js` :

- **l'installeur** est cherché 2 s après l'ouverture (au lieu de 8 s), puis
  toutes les six heures. Le téléchargement se fait **dans le jeu lui-même** :
  la coque diffuse son état au Sablier (`desktop:maj`), qui l'affiche dans un
  panneau (`src/games/RpgMiseAJour.jsx`) — pastille en bas à gauche, version et
  date, **barre de progression**, puis « Redémarrer et installer » (ou à la
  fermeture). Une carte « Mise à jour du jeu » vit aussi dans les Paramètres.
  Le téléchargement attend l'accord du joueur (`autoDownload = false`) ; un
  échec silencieux (démarrage hors ligne) est réessayé une fois au bout d'une
  minute. Les dialogues natifs de l'OS ne sont plus qu'un filet (page hors
  ligne, vieille version du site sans le panneau). Détail : `desktop/README.md`,
  « La mise à jour dans le jeu » ;
- **le pack hors ligne** (option) est comparé au site en ligne : si le site est
  plus récent, la coque propose de **jouer en version en ligne** pour la
  session. Le pack reste installé et jouable hors connexion ; le menu indique le
  mode courant.

**Plus rien à reconstruire pour un correctif.** L'installeur n'embarque plus le
site : la fenêtre le charge en ligne, donc un correctif du jeu est là au
lancement suivant. `.github/workflows/desktop-windows.yml` ne part donc plus que
sur la **coque** — `desktop/**`, `scripts/desktop-*.mjs`,
`package.json`/`package-lock.json` — ou sur lancement manuel (une PR ne construit
que si elle touche la coque). Le **pack hors ligne** se republie à la demande
(`workflow_dispatch` → `pack_hors_ligne`). La **version** de la coque est
calculée avant l'empaquetage :

```
1.0.max(correctif du fichier, nombre de commits, numéro de run)
```

Chaque build publié porte donc un numéro strictement plus grand que le
précédent : `electron-updater` le voit et le propose au lancement, sans bump
manuel. La Release du tag `desktop` est supprimée puis recréée à chaque build,
donc le stockage ne s'accumule pas. La bascule « jouer en ligne » reste utile
pour la fenêtre de quelques minutes entre le merge et la publication du nouvel
installeur.

Vérification : `npm run check:maj-version` (protocole, veille, cascade de
rechargement, panneau monté pour de vrai, coque PC), `npm run check:maj-desktop`
(mise à jour de l'installeur pilotée depuis le jeu : store, pont IPC, panneau
monté dans jsdom) et `npm run check:desktop` (dont les déclencheurs et la
numérotation du workflow).

## Le Sablier : la table au doigt reprend la composition du PC

Le duel tactile avait sa propre composition : un duel en miroir autour de la
ligne de séparation, les deux plaques collées au milieu, les jauges de mana
glissées dessous, les terrains dans des rails latéraux. La version PC, elle,
tient en trois colonnes — la plaque du sorcier et ses terrains à gauche, les
deux champs au centre, la colonne du tour et des commandes à droite — avec la
main sur toute la largeur et la navigation en capsule en haut à droite.

**Le téléphone reprend maintenant cette composition, à son échelle.** Une seule
mesure commande tout : la largeur d'une carte de la main, `--duel-card`, qui
vaut `clamp(44px, 15.55svh, 104px)` — les 140 px du PC sur 900 px de haut, soit
15,55 % de la hauteur. Tout le reste s'exprime en fractions de cette carte :
la plaque d'un sorcier fait 2 cartes de large, sa jauge 2,6 au plus, une carte
posée 95 % d'une carte de la main, la bande de la main 1,38 carte de haut, la
rangée de navigation 0,62 carte, la colonne des commandes 2,47 cartes (la
largeur du rail du PC : 330 px pour 140) et une commande de combat 0,55 carte.
Seuls deux planchers restent en pixels — 44 px pour les cibles tactiles, 9 px
pour les textes —, et ils ne mordent qu'aux plus petits formats.

La grille tactile est donc, littéralement, celle du PC :

```
"coin      nav      nav"
"enemy-mana enemy    controls"
"mana      allies   controls"
"hand      hand     hand"
```

La plaque et la jauge d'un même camp partagent une cellule : la plaque s'aligne
au bord extérieur, la jauge se cale derrière elle à la hauteur réelle de la
plaque (`--rpg-plaque-*-h`, publiée par la page) — une plaque qui grandit
pousse sa jauge au lieu de la recouvrir. Les deux champs se partagent la
hauteur restante à parts égales et se rejoignent au milieu de la table ; leurs
cinq cases gardent la largeur d'une carte posée, et une carte jouée tombe dans
sa case, sans défilement. La capsule du PC redevient une capsule : le hamburger
du duel garde son fond sombre translucide, son rayon et son ombre.

**Pourquoi la composition ne prenait pas.** `rpg-mana-essai.css` est importée
après `rpg-mobile.css` et portait une soixantaine de règles
`.rpg-battle--touch` : elles posaient les deux plaques en `position: absolute`
à `top: calc(50% + 6px)`, miroir du duel à terrains, et écrasaient la grille.
Le duel par défaut étant un duel sans terrains (`RPG_MODE_MANA_ESSAI`), c'est
cette feuille qui gagnait à l'écran. Les règles tactiles de la table d'essai
sont désormais écrites dans la même grille : plaque et jauge du sorcier dans
`enemy-mana`, celles du joueur dans `mana`, les cinq cases dans les rangées
centrales. `check:rpg-mobile` vérifie les positions réelles à 568 × 320,
667 × 375, 844 × 390 et 1024 × 768 — sur un 844 × 390 : colonne de gauche
144 px, champs 509 px, commandes 150 px, main 84 px de haut pour une carte de
61 px.

**Le mulligan suit la main.** Le duel sans terrains distribue trois cartes
(`RPG_MANA_ESSAI_MAIN_DEPART`) : le volet en présente trois, 4:5, entières et
touchables, et le check le vérifie aux trois formats. Le parcours des piles de
terrains — poser, engager, empiler deux terrains identiques, glisser une carte
sur le champ — n'est plus proposé par l'interface : le check ne le rejoue que
si une main contient encore des terrains.

### Où vit le code

- `src/games/rpg-mobile.css` — la grille tactile (`grid-template-areas`,
  `grid-template-columns`, `--rpg-touch-*`), les plaques en pastille du PC, la
  capsule de navigation, le rail du tour ancré au-dessus de la rangée de
  combat, les icônes de phase qui se partagent la largeur du rail et les
  boutons de combat à 0,55 carte ;
- `src/games/rpg-mana-essai.css` — le bloc `.rpg-battle--touch` : jauge et
  plaque dans une même cellule, jauge en deux rangées de cinq losanges, PV dans
  la goutte de sang à l'échelle de la carte, cinq cases à la largeur d'une
  carte posée ;
- `scripts/rpg-mobile-layout-check.mjs` — les proportions du PC (carte à
  15,55 %, navigation 0,62 carte, main 1,38 carte), les plaques et jauges de la
  colonne de gauche, les deux champs au milieu, les cases sous les cartes
  posées, la jauge à deux rangées de cinq losanges, le mulligan à trois cartes ;
- `scripts/rpg-battle-ui-check.mjs` — les
  assertions statiques de la nouvelle grille et des jauges ;
- `docs/rpg/mobile-layout.md` — la composition et le tableau des proportions.

### Vérifications

```bash
npm run check:rpg       # ✓ — 717 tests, les règles du duel ne changent pas
npm run check:rpg-mobile # ✓ — 568×320, 667×375, 844×390, 1024×768
npm run build           # ✓ — le bundle se construit
```

`check:rpg-mobile` lit les règles réelles dans Chromium : proportions de la
carte, de la navigation et de la main à chaque format, plaques et jauges dans
la colonne de gauche, champs de même hauteur joints au milieu, cartes posées
dans leurs cases (1, 3 et 5), commandes côte à côte, main mesurée carte par
carte. `check:rpg-ui` garde une assertion de catalogue antérieure à cette
retouche (statistiques de Fériel), rouge sur `main` comme ici ; les assertions
de la présentation tactile, elles, passent.

## Le Sablier : au doigt, le profil se lit et les commandes se touchent

Deux retours de terrain sur la table au doigt : la plaque du sorcier coupait le
nom et les zones, et les commandes du tour — « Attaquer avec tous », « Laisser
passer » — se rataient au pouce. Le second défaut n'était pas une question de
taille : mesurée à 844 × 390, la colonne d'actions du coin inférieur droit
passait **sous la main** (`z-index: 42`), et le centre de « Laisser passer »
répondait `.rpg-hand`. Un bouton de 63 px sous une carte reste intouchable.

**Les commandes du tour s'empilent.** « Attaquer avec tous (0) » et « Fin du
tour » tenaient dans deux demi-colonnes de 73 px, le premier sur trois lignes ;
ils prennent maintenant toute la largeur du rail, 44 px de haut chacun
(`--rpg-touch-combat`, 0,55 carte). La `grid-column: 2` du PC est remise à
`auto` pour le doigt — sans elle, une colonne implicite réapparaissait et les
deux boutons se serraient de nouveau côte à côte.

**La colonne se mesure, le rail s'ancre dessus.** La barre de combat ferme la
colonne juste au-dessus de la main, et sa hauteur varie d'une à trois
commandes empilées (« Confirmer l'attaque », « Annuler l'attaque », « Résoudre
le combat »…) ; la page publie sa hauteur réelle (`--rpg-controles-h`,
`ResizeObserver`) et le rail du tour s'ancre dessus. Sur un écran très court
(≤ 360 px de haut), les commandes de combat passent sur deux colonnes et
« Attaquer avec tous » s'efface pendant une attaque ; au besoin le rail se
borne à la place libre et défile.

**La réponse au sorcier quitte la colonne.** Le panneau compact (« Laisser
passer » / « Voir l'aperçu », et « Fin du tour du sorcier → Passer ») devient
une **barre fixe juste au-dessus de la main**, au-dessus de tout le reste
(`z-index: 60`), qui part du bord droit de la plaque du joueur
(`--rpg-plaque-droite`) pour laisser le profil et la vie lisibles. Ses
commandes font 48 px de haut au moins — « Laisser passer » : 153 × 50 à
844 × 390, touché en son centre —, et le rail du tour s'ancre au-dessus de la
barre (`--rpg-barre-reponse-h`) au lieu de passer dessous.

**Le profil tient dans sa plaque.** Le nom passe sur deux lignes (« LE » /
« SORCIER ») au lieu d'être coupé en « LE SOR… » : l'avatar descend à 0,48
carte, la goutte de vie à 0,62, et la colonne du nom — 31 px sur un 568 × 320 —
suffit. Les zones (Main · Paquet · Cimetière) passent à la ligne **entre deux
compteurs** plutôt que d'être tronquées : chaque compteur est insécable, le
point de séparation du PC s'efface. La jauge de mana se range derrière la
plaque et se borne à la place qui reste (`--rpg-jauge-*-h`) : ses deux rangées
de cinq losanges se resserrent au lieu de déborder sur le camp d'en face. La
goutte de vie s'élargit si la réserve s'affiche (« 25/34 »).

`check:rpg-mobile` vérifie désormais le **point sous le doigt**, pas seulement
la boîte du bouton : chaque commande du rail est atteinte en son centre
(`elementFromPoint`), fait 44 px de haut, et la barre de combat reste au-dessus
de la main à 844 × 390 comme à 568 × 320.

### Où vit le code de ces retouches

- `src/games/rpg-mobile.css` — les commandes du tour empilées sur la largeur du
  rail (`--rpg-touch-combat`), la barre de combat mesurée et le rail ancré
  dessus (`--rpg-controles-h`, `--rpg-barre-reponse-h`), la barre de réponse
  au-dessus de la main (`--rpg-plaque-droite`), la plaque du sorcier (nom sur
  deux lignes, zones insécables) ;
- `src/games/rpg-mana-essai.css` — la goutte de vie élargie (0,62 carte), ses
  zones à deux lignes, et la jauge bornée par la place libre
  (`--rpg-jauge-*-h`) ;
- `src/games/RpgDuelPage.jsx` — les mesures publiées (`--rpg-plaque-*-h`,
  `--rpg-jauge-*-h`, `--rpg-plaque-droite`, `--rpg-controles-h`) et la
  suppression des variables mortes de l'ancienne disposition en miroir
  (`--rpg-actions-tour-h`, `--rpg-ennemis-decalage`, `--rpg-allies-decalage`) ;
- `scripts/rpg-mobile-layout-check.mjs` — les cibles de 44 px et le test de
  recouvrement au centre des boutons ;
- `docs/rpg/mobile-layout.md` — « Au doigt, des cibles pleines » et « Le profil
  au doigt ».

### Vérifications

```bash
npm run check:rpg        # ✓ — 717 tests (les règles du duel ne changent pas)
npm run check:rpg-mobile # ✓ — 568×320, 667×375, 844×390, 1024×768
npm run build            # ✓ — le bundle se construit
```

`check:rpg-mobile` mesure les cibles réelles dans Chromium : hauteur de 44 px,
largeur du rail, et `elementFromPoint` au centre de chaque commande du tour —
à 844 × 390 comme à 568 × 320. `check:rpg-ui` garde ses rouges antérieurs
(catalogue de Fériel, main de mulligan à cinq cartes, icônes d'effets en main),
identiques sur `main` ; les assertions tactiles passent.
## Le Sablier : le journal du duel se replie dans le coin

Le journal visuel du duel — quatre échanges récents, avec la vignette des
cartes impliquées — restait **déplié en permanence** dans l'angle inférieur
gauche de la table. À la souris, il ne gênait personne : la plaque du joueur
vit à 67 % de la hauteur, le journal à 24 px du bas. Au doigt, les deux
occupaient la même case. Le journal (`.rpg-combat-feed`, `left: 6px;
bottom: 7px; width: min(220px, 55vw); max-height: 112px` sous 800 px) se
posait exactement sur la plaque du sorcier joueur, que la grille tactile range
dans la cellule `mana`, en bas de la colonne de gauche : la vie, la main, le
paquet et le cimetière du joueur passaient dessous, et la première carte de la
main avec eux. C'était le premier retour de terrain sur la capture du duel :
**le journal cache le jeu**.

**Le journal devient un onglet.** La capsule « ⚔ Journal » — même matière que
la barre de navigation du duel, même filet, même rayon — prend la place libre
en haut à gauche, à hauteur de la navigation. Fermée, elle ne montre que son
nom et le **badge des faits non lus** (`2`, `9+` au-delà de neuf) ; le panneau
des quatre derniers échanges ne s'ouvre qu'au toucher, **par-dessus** le champ
du sorcier, et se referme d'un second toucher, de sa croix, d'un toucher
ailleurs sur la table ou d'Échap — sans avaler le geste de jeu. Le compte suit
l'identifiant du dernier fait lu : un échange qui arrive pendant la lecture est
lu, un échange qui arrive après la referme rallume le badge, et sans aucun
échange la table ne porte aucun onglet.

**Au doigt, il prend la cellule `coin`.** La grille tactile réservait une case
vide à gauche de la navigation, devant le trésor peint du plateau ; le journal
s'y range (`grid-area: coin`, `align-self: center`) au lieu de flotter en
absolu sur le champ, et sa cible garde le plancher de 32 px des commandes
secondaires. Sur PC, il s'ancre en `top: 12px; left: 12px` — le miroir exact de
la capsule de navigation (`top: 12px; right: 12px`) : les deux capsules du haut
se lisent comme une seule rangée de HUD, de part et d'autre de la table.

| Ce qui change | Avant | Après |
| --- | --- | --- |
| La place du journal | bas à gauche, sur la table | capsule en haut à gauche ; cellule `coin` au doigt |
| Le récit | 4 échanges toujours dépliés (286 × 154 px) | 4 échanges à la demande, 286 px × 200 px au plus |
| La plaque du joueur | recouverte au doigt | dégagée, comme la main |
| Les gestes | `pointer-events: none` sur tout le journal | la table reste jouable ; seule la capsule — et le panneau ouvert — prend le pointeur |
| Le panneau | dégradé translucide et filtré (`backdrop-filter: blur(7px)`) | quasi opaque, sans filtre : les WebView qui ne peignent pas un panneau filtré sur une table animée l'affichent quand même |

### Où vit le code de ces retouches

- `src/games/RpgDuelPage.jsx` — le composant `CombatFeed` exporté pour le
  contrôle : capsule `aria-expanded` / `aria-controls`, panneau `hidden` tant
  qu'il est fermé, badge des faits non lus, fermeture par un toucher ailleurs
  ou Échap ;
- `src/games/rpg-battle.css` — l'onglet (`top: 12px; left: 12px`), la capsule,
  le panneau (`position: absolute; top: calc(100% + 6px)`, `max-height:
  min(200px, 56vh)`), la mise à l'échelle sous 800 px ;
- `src/games/rpg-mobile.css` — la cellule `coin` de la grille tactile et la
  cible de 32 px ;
- `scripts/rpg-journal-duel-smoke.jsx` — le rendu réel : fermé, ouvert,
  refermé, badge après un fait nouveau, absence sans événement ;
- `scripts/rpg-journal-duel-check.mjs` — les assertions de rendu et de feuille.

### Vérifications

```bash
npm run check:rpg-journal   # ✓ — onglet, panneau, badge, cellule `coin`
npm run check:rpg           # ✓ — les règles du duel ne changent pas
npm run build               # ✓ — le bundle se construit
```

## Le Sablier : les territoires avancent avec les points de vie

Les deux décors des decks ne restent plus figés à mi-table. Le territoire du
joueur part à **50 %** et gagne **1,5 point de pourcentage par PV d'avance**
sur le sorcier (ou recule d'autant). Exemple : 25 PV contre 15 → **65 / 35**.
Les soins peuvent inverser l'avantage, même au-dessus de 25 PV : on compare
la vie réelle, jamais le maximum historique `pvMax`, ni les boucliers.

- Pendant le duel, le partage reste borné entre **20 / 80 et 80 / 20**.
- À la victoire, le terrain du gagnant recouvre toute la table, y compris en
  PvP sur abandon ou expiration du délai. Un nul ramène le partage à 50 / 50.
- La frontière est un **fondu animé de 900 ms**, pas une ligne dure. Une lueur
  discrète suit le fondu ; elle devient rouge braise quand la Cour de
  l'Empereur prend l'avantage. Le réglage de réduction des animations coupe
  cette transition.
- Les cartes, commandes et zones de dépôt **ne bougent jamais**. Aucun bonus,
  aucune règle de combat et aucun tirage aléatoire ne sont ajoutés.
- Deux decks sur le même terrain gardent une peinture unie, sans couture.
  Le décor 3D reste masqué lorsque les terrains diffèrent, comme avant.
  La musique suit désormais la conquête (voir ci-dessous).

Le calcul pur est dans `src/games/rpgTerritoire.js`. La page transmet le
pourcentage à la propriété CSS typée `--rpg-frontiere` ; le masque de la
peinture adverse révèle le décor du joueur qui reste dessous. Pas de boucle
JavaScript d'animation. Sans prise en charge de `@property`, le partage reste
correct mais sa mise à jour n'est pas interpolée.

Vérifications : `npm run check:rpg-territoire` (calcul, symétrie des deux
perspectives et rendus successifs de la vraie page : dégâts, soins, fin PvP,
nul, terrain commun et nouvelle partie), `npm run check:rpg-sanctuaire`,
`npm run check:rpg-plateau-flou` et `npm run build`.


## Le Sablier : le thème du territoire dominant prend le relais

**20 points d’écart entre les deux territoires** déclenchent le relais musical :
**60 % joueur / 40 % sorcier** impose le thème du joueur ; **40 / 60** impose
celui du sorcier. Ce n’est ni 20 PV, ni 70 / 30. Au départ, le joueur donne le
thème. Dans la bande intermédiaire (40–60 %, bornes exclues), le dernier camp
musical conserve la main : une oscillation autour de 50 % ne change pas la
piste à chaque dégât ou soin. Une nouvelle partie réinitialise ce choix.
La victoire suit le même calcul et donne donc la musique au vainqueur.

- Le relais est un **fondu croisé de 1,2 seconde** entre les pistes livrées.
- Chaque morceau est choisi une seule fois par terrain pendant le duel et
  reprend à sa position précédente quand son camp revient. Les terrains
  partageant le même fichier ne lancent jamais deux copies simultanées.
- Chaque terrain a sa piste — le Palais du Pharaon joue `Egypt.mp3`, le
  Sablier renversé le thème principal. Si l’un des deux camps n’en avait pas,
  l’autre fournirait la musique ; le relais ne laisse jamais un duel sans fond
  sonore par oubli de réglage.
- Volume, son coupé, pause d’onglet et démontage s’appliquent aux deux pistes,
  y compris pendant un fondu. Une mise à jour PvP dans un onglet masqué ne
  relance pas l’audio. Un refus d’autoplay garde l’ancien thème ; le prochain
  geste peut réessayer sans couper vers le silence.
- Une seule musique à la fois : l’ambiance synthétique de la tour a été
  retirée du jeu, donc plus de double piste au rétablissement du son.

`src/games/rpgConqueteMusic.js` contient le sélecteur à hystérésis et le relais
entre lecteurs `RpgPlateauMusic`. La page utilise les mêmes PV et le même
vainqueur que la conquête visuelle, sans modifier les règles ni le hasard du
duel. Le décor et la musique ne se déplacent pas mutuellement.

Contrôle : `npm run check:rpg-conquete-music` (23 tests audio/sélection et le
rendu de la vraie page dans jsdom avec lecteurs audio simulés),
`npm run check:rpg-territoire`, `npm run build`.
Ces contrôles n’équivalent pas à une écoute dans un navigateur réel.


## Le Sablier : le profil du joueur, la barre d'XP et le booster de palier

Le Sablier payait déjà — des crédits ◈ au Souk, des cartes révélées par les
étages, des quêtes du jour — mais il ne **comptait** pas le joueur. Il a
maintenant une troisième monnaie, l'**XP**, une carte de profil à son nom, et
une règle : **chaque niveau franchi ouvre un booster tiré au hasard**, offert,
sans un crédit dépensé.

- La courbe est `seuil(n) = max(1, arrondi(26 × n^1,62))`, du niveau 1 au
  niveau 60. **26 XP** pour le premier palier : un duel libre gagné et trois
  cartes posées suffisent, donc le premier paquet tombe dans la première
  partie. Ensuite chaque palier coûte strictement plus cher que le précédent —
  le trentième vaut **247 fois** le premier, le cinquantième **565 fois**.
- Le niveau **n'est pas un champ stocké** : il se déduit de l'XP
  (`niveauDeXp`). Aucune sauvegarde ne peut mentir sur son propre palier.
- Dix gestes font monter la barre (`BAREME_XP`) : premier déblayage **70**,
  tour terminée **150**, étage rejoué 22, duel libre 20, Cachet de la semaine
  80, Cachet du cycle 50, leçon 40, quête réclamée 30, paquet ouvert 6, carte
  posée 2. Une carte posée ne paie **qu'une fois** : invoquer, lancer ou
  équiper racontent déjà `carte-jouee`.
- La dette de paquets se **calcule** (`boostersDus = niveaux franchis −
  paquets offerts`), elle ne s'écrit pas : deux appareils ne se paient jamais
  deux fois le même palier, et un palier franchi pendant qu'une cérémonie est
  à l'écran **attend** au lieu de disparaître.
- Le paquet offert est un vrai paquet : même vivier par rayon, même rare
  garantie, même pitié, mêmes doublons remboursés, même journal (marqué
  `offert`) — seule la caisse est court-circuitée (`prix: 0`). Le rayon est
  tiré au hasard **à chaque paquet**, pas une fois pour toute la montée.
- L'XP ne s'achète pas et n'achète rien : les crédits ◈ restent leur propre
  monnaie, et une défaite ne retire rien — ni XP, ni crédits.
- L'onglet **Profil** ouvre le menu, devant Jouer : l'emblème, « NIV. 12 », la
  barre d'XP en miniature, et une pastille quand un paquet attend.
- La carte de profil est **dépouillée** : une seule carte centrée, lisible sans
  faire défiler — le pseudo, « Niveau 5 », la barre (`role="progressbar"`) et sa
  lecture « 214 / 353 XP », le champ du pseudo, et **trois gestes** : douze
  **visages** de personnages emblématiques du récit (Salem, Yamina, Fériel,
  Tarek, Boualem, Mahieddine, Tin Hinan, l'Ifrit des ergs, le Maître des Neuf
  Hivers, le Daimyō du Soleil rouge, la Barbe-Rousse, Celle qui pèse) peints
  dans le médaillon et dans l'onglet du menu, six **emblèmes** en glyphes de
  texte, et douze **tables** de duel plus « au gré du deck ». Chaque tuile porte
  le **nom** de son terrain, peint sur sa vignette, et chaque étiquette écrit le
  nom du choix courant — « Visage · Yamina », « Emblème · Le corbeau des
  neiges », « Table · au gré du deck » : choisir se lit, pas seulement se
  marque. L'emblème, une fois un visage peint, se pose en **cachet de cire** au
  coin du médaillon. Plus une ligne, seulement quand des paquets attendent :
  « Un paquet vous attend. » et le bouton **Ouvrir au Souk**.
- La **piste des gains** vit sur l'écran **Jouer** : une bande de **colonnes**
  façon passe de maîtrise dont le cadre prend **toute la largeur** du menu (le
  héros et les quêtes du jour restent au-dessus), et qui défile du niveau en
  cours jusqu'au **prochain rang** de Bab El puis **huit** niveaux au-delà
  (dix paliers au niveau 2, dix-neuf au plus ; au plafond, les cinq derniers
  niveaux parcourus).
  Chaque colonne porte, de haut en bas : le repère « niveau actuel » sur celle
  en cours, le **numéro**, la **coche** des niveaux déjà passés, le filet qui se
  remplit au pourcentage de la barre (plein derrière soi, en route devant, vide
  au-delà), puis la **récompense**, sa **famille** et son nom. La récompense se
  reconnaît d'un coup d'oeil : un **paquet** du Souk montre le sachet **en
  volume** — trois faces en perspective qui tournent lentement — et le **dos de
  carte en miniature**
  (vignette WebP de 1,3 Ko) ; un **rang** (tuile ronde, jalon « rang » sur le
  prochain), un **cadre** de médaillon ou un **titre** sous le pseudo montre son
  glyphe — et le sachet se pose **en coin** de ces tuiles-là : chaque niveau
  montre son paquet. Chaque colonne écrit sa famille en capitales **colorées**
  (« PAQUET », « RANG », « CADRE », « TITRE ») puis le nom du gain, et cette
  teinte — ambre, ciel, argent, vert — peint la tuile et le glyphe. Une
  récompense à venir porte son **cadenas**, peint en CSS.
  Les cosmétiques gagnés se **portent** en cliquant leur tuile, et se reposent
  en recliquant ; ceux qui ne sont pas encore gagnés restent visibles mais
  `aria-disabled`, et disent ce qu'il manque
  (« Gagné au niveau 14 — 353 XP pour passer au niveau 15 »). Des paquets dus ?
  L'entête de la piste ouvre un bouton « N paquets à ouvrir » qui mène au Souk.
  Sept cadres
  (laiton, chanvre, argent, verre soufflé, fil de pourpre, astrolabe, éclipse) et
  neuf titres (l'Arpenteur, la Main sûre, le Noctambule, le Compteur de sable,
  l'Ombre de la Chambre, le Doreur, la Voix basse, le Marcheur d'étages,
  l'Heure exacte) vivent dans `src/games/rpgProfilGains.js`. **Ce qui est gagné
  se calcule depuis l'XP**, jamais ne s'écrit : le profil ne garde que `cadre` et
  `titre`, ce qu'on porte parmi ce qu'on a — une sauvegarde retouchée ne pare
  donc personne de l'Éclipse au niveau 3. Aucun asset : des glyphes et des
  dégradés, l'astrolabe tournant en 64 s et arrêté par `prefers-reduced-motion`.
- La piste a sa propre feuille de style (`rpg-piste-gains.css`) et son propre
  composant (`RpgPisteGains.jsx`, sans un `useState` ni un octet de stockage) ;
  la carte de profil, elle, ne fait que **porter** ce qui est gagné — le cadre
  peint autour du médaillon, le titre écrit sous le pseudo. La queue de
  `rpg-profil.css` porte les `z-index` de la cérémonie et de l'annonce, on n'y
  touche pas pour un décor de plus.
- L'histoire de Bab El a quitté l'écran Jouer : elle attend un **nouveau
  joueur** au lancement du mode Histoire — ni récit en cours, ni étage déblayé.
  Le seuil (`RpgStoryBabEl`) montre le keyart du mode Histoire, les deux
  paragraphes d'origine mot pour mot, « Commencer la campagne » (qui écrit le
  récit et enchaîne la première scène) et « Plus tard » (qui rend l'écran d'où
  l'on vient, sans rien écrire : le seuil reviendra la fois suivante).
- Les visages et les tables arrivent en **vignettes** de 6 à 34 Ko
  (`public/profil/`, découpées par `tools/make-profil-vignettes.mjs` au cadrage
  exact des peintures canoniques) : les deux bandeaux coûtent moins qu'une
  seule peinture de carte. Elles sont peintes en fond des boutons, pas en
  `<img>` : chaque bouton porte déjà son nom accessible, et les noms peints ne
  sont que des légendes `aria-hidden`. La première version empilait cinq sections —
  le rang de Bab El, seize compteurs, le barème, le journal des vingt derniers
  paliers, les paliers à venir, l'état de la synchronisation — et on n'y lisait
  plus rien. **Rien n'a disparu du jeu**, seulement de cet écran : `RANGS`,
  `BAREME_XP`, `paliersAVenir` et `profil.paliers` restent dans
  `src/games/rpgProfil.js`, et `scripts/rpg-profil-check.mjs` vérifie
  désormais leur **absence** de la carte.
- Une montée de niveau a deux visages, jamais les deux à la fois : la
  **cérémonie** du Souk quand un paquet a pu être tiré, sinon une **annonce**
  seule (`role="status"`, fermée au bout de 6 s) qui dit le niveau et les
  paquets qui attendent. En plein duel, la cérémonie passe à `z-index: 10045`
  — la navigation de la table est à 900, le journal du combat à 80 — et ne
  mange aucun chrono : le PvP ne verse pas d'XP, c'est l'arbitre serveur qui
  paie.
- L'overlay de victoire annonce les deux monnaies : « +50 crédits » et
  « ✦ +70 XP — niveau 3 atteint, un paquet s'ouvre ! ».

Les règles pures vivent dans `src/games/rpgProfil.js` (courbe, rangs, dette,
journal, normalisation, fusion, stockage), l'XP des gestes dans
`src/games/rpgEvenementsDuel.js`, le paquet offert dans
`src/games/rpgBoosters.js` (`ouvrirBoosterOffert`), l'écran dans
`src/games/RpgProfilJoueur.jsx` — présentationnel, sans aucun stockage, et qui
ne reçoit plus que `profil` et `nomCompte` — et sa feuille dans
`src/games/rpg-profil.css`. `useSablierBourse.js` porte le profil
comme **troisième moitié** de l'état (`bourse`, `quetes`, `profil`), le règle
par `reglerPaliers` et rend `profil`, `barreXp`, `boostersEnAttente`,
`monteeNiveau`, `fermerMonteeNiveau`, `renommerLeProfil`, `choisirUnEmbleme`.
Le profil voyage avec l'état entier : `letsplay_sablier_profil_v1` sur
l'appareil, par joueur, et le `jsonb` de `rpg_sablier_progress` — aucune
nouvelle table, aucun SQL.

Deux bugs réels sont tombés avec ce chantier. `appliquer()` écrivait `setEtat`
mais laissait `etatRef.current` se mettre à jour au rendu suivant : deux
événements dans le même tick (la victoire raconte `duel-gagne` puis
`etage-deblaye`) faisaient lire un état périmé au second, qui écrasait
l'écriture du premier — 50 ◈ perdus. Et `useDecksSablier.etatLocalActuel()`
pousse tout l'état : sans `chargerProfil()` dedans, modifier un deck écrasait
le profil du compte avec un profil vide.

Contrôles : `npm run check:rpg-profil` (28 tests sur la courbe, la dette, le
barème, la fusion et le paquet offert, puis l'écran monté dans jsdom branché
sur le vrai hook **et** la vraie page pour l'onglet, plus les gardes de
source), `npm run check:rpg-souk`, `npm run check:rpg` (915 tests) et
`npm run build`. Les smokes du Souk et du tutoriel affirment désormais le
montant **rendu par le geste** — exact — et un solde qui monte d'autant, un
paquet de palier pouvant rendre ses doublons par-dessus. Conception :
`docs/rpg/20-profil-joueur-xp.md`.

## Le Sablier : la Tour du Sablier renversé — sept étages, sept types, les meilleures cartes

La Conquête compte une neuvième tour, **la Tour du Sablier renversé**, la tour
d'épreuves terminale des Tours de Bab El. Son principe tient en une phrase :
quand le Sablier se renverse, les maîtres reviennent à leur sommet — **chaque
étage est un type de duel différent, l'IA y joue au plus haut niveau du jeu et
elle a les meilleures cartes de son identité**.

- **Sept étages, sept identités.** Les cinq couleurs pures d'abord — la Dame
  aux ailes d'or (Sable, prudent), Kagutsuchi (Braise, agressif), Jörmungandr
  (Eau, contrôle), la Dame des Neuf Mondes (Neige, équilibré), le Passeur au
  masque de chacal (Ténèbres, contrôle) — puis la **Course Sable + Eau** du
  Chasseur d'Ocracoke (agressif), et au sommet **le Sablier lui-même**, sans
  visage, seul paquet **tricolore** de la campagne (Sable + Braise +
  Ténèbres, équilibré). Aucun paquet, aucune identité, aucune manière
  (identité × style) ne se répète ; chaque étage reçoit aussi sur **son**
  terrain (Erg, Cour de l'Empereur, Ruines de Tipaza, Village Viking, Palais
  du Pharaon, Navire Pirate, Table des Heures).
- **Les meilleures cartes, sans plafond.** Les sept recettes « absolues » de
  `rpgDeckRecipes.js` sont les seules de l'Histoire sans `mythiquesMax` ni
  `raresMax` : le composeur prend littéralement le sommet du catalogue —
  13 mythiques pour la Flamme absolue, les six figures du Nord réunies pour
  l'Hiver absolu, **21 mythiques sur 30 cartes** pour le Sablier. La signature
  ne garde que l'ouverture (les petits coûts des premiers tours), et les
  listes restent légales (30 cartes, 1 à 3 couleurs, mythiques à un
  exemplaire) : ce sont des decks composés comme les autres, pas des listes
  de triche.
- **Un nouveau niveau d'IA : `sablier`.** Au-dessus du Veilleur — profondeur
  de recherche 4 (contre 3), largeur 5 (contre 4), prescience, aucune erreur,
  réflexion visible portée à 1380–1900 ms. La recherche reste bornée et ne
  lit que l'information publique ; les puissances affichées prolongent
  l'échelle historique : **8 à 14**, quand toutes les autres tours plafonnent
  à 7.
- **Le tour complet d'une tour** : maquette 3D en silhouette de sablier
  (pierre améthyste, anneau d'or aux cinq gemmes, sablier géant du parvis),
  peinture de repli `public/sablier-tours/tour-du-sablier-renverse.jpg`,
  piste du plateau — le thème principal, `Desert Solitude with Percussion.mp3`,
  sur la dernière table du jeu —, crédits et butin de tour au barème commun. Le récit
  « La Dernière Liste » n'est pas touché : huit actes, comme avant. Au
  passage, la Tour des Corsaires reçoit le grand mât de vigie qui la porte à
  la hauteur des autres maquettes.
- **Équilibre mesuré, pas promis.** En parties complètes simulées par le
  moteur (joueur = Veilleur avec le deck de départ, 8 parties par étage), les
  anciens sommets gagnent 59 % de leurs duels, la nouvelle tour **68 %** —
  la plus difficile du jeu, et battable : ses paquets sont lourds, une
  ouverture agressive peut passer avant les figures.

Contrôles : `npm run check:rpg` (la tour et ses types dans
`tests/rpg-story.test.js`, le niveau `sablier` dans `tests/rpg-ia.test.js`, la
maquette et la musique du plateau dans leurs suites, plus la couverture générique des
decks composés, des plateaux, des crédits et des boosters). Conception :
`docs/rpg/21-tour-du-sablier-renverse.md`.

## Le Sablier : le bouclier bloque un sort au lieu d'absorber des dégâts

Le **bouclier d'une créature** change de nature : ce n'est plus une réserve de
points qui encaisse les blessures, mais une **parade anti-sort à usage unique**.
Tant qu'il tient, le premier sort adverse qui **désigne** la créature est
bloqué : la carte est payée et rejoint le cimetière, mais **aucun** de ses
effets ne se résout — ni les dégâts, ni le gel, ni la pioche attachée au sort.
Le bouclier tombe alors **en entier** (`bouclier = 0`, `bouclierEpuise = true`)
et l'égide joue sa rupture comme avant. Un seul sort est bloqué, quelle que
soit la valeur affichée : toutes les sources n'en posent plus qu'un
(`amount: 1` — Guerrier au bouclier rond, Veilleuse des citernes, Tour de sable,
Parade de verre, Hache de la banquise).

Ce que la parade **ne** fait pas :

- elle n'absorbe aucun dégât — attaques, capacités, Harakiri et combat
  frappent directement les PV (`rpgBlesserCreature` et
  `appliquerDegatsDeCombatSimultanes` ne touchent plus au bouclier) ;
- elle ne bloque pas un sort de zone, qui ne désigne personne (le Grand Hiver
  passe sous la garde) — **règle remplacée plus bas** : la parade épargne
  désormais sa porteuse face aux sorts de zone, voir la section
  « le bouclier bloque aussi les sorts de zone » ;
- elle ne bloque pas un sort du camp de la créature (la Parade de verre, un
  renfort, le champion du Défi du Jarl) ;
- elle ne concerne pas la **réserve du sorcier** du pacte de la Tour oubliée :
  celle-ci reste une armure de dégâts, bornée par `RPG_ATOUTS_MAX`.

Le contrôle se fait dans `rpgLancerMagie`, après les contrôles de légalité,
après un éventuel contresort (un sort contrecarré n'use pas la parade) et
après le paiement du mana : `bouclierQuiBloque` ne retient qu'une créature du
camp adverse désignée par `cibleId`, puis `briserBouclier` fait tomber la
parade, part d'arme comprise — changer d'arme ne la réarme pas. Le résultat
porte `bouclierBloque`, `bouclierEntityId` et `bouclierMontant` ; le journal
du duel annonce le blocage. Le bouclier de lumière de la Dame aux ailes d'or
reste, lui, ce qu'il était : la première attaque ou magie ennemie ne touche
pas. Salem, désormais, utilise la parade ordinaire (voir la section suivante).

Textes et pédagogie suivent : les cinq cartes qui posent une parade, la leçon
« Un bouclier bloque un sort » (`rpgCardLessons.js`), la pastille et
l'explication du mot-clé (`effetIcons.js`), la description lue des cartes, la
leçon Neige du tutoriel — où la Poigne de givre se brise sur le Guerrier
adverse — et les fiches de conception. L'IA ne compte plus la parade dans
`blessureNette`, `meurtSous` ni l'Overkill ; `valeurEntite` la paie comme un
sort adverse gâché et `meilleuresOptionsOffensives` évite de viser une parade
quand une meilleure cible existe. `rpgCardPower` la valorise de même.

Contrôles : `npm run check:rpg` (la nouvelle suite
`tests/rpg-bouclier-sort.test.js` couvre le blocage, le paiement, la chute,
les sorts alliés, la zone, les blessures, l'arme et le sorcier), les tests du
tutoriel, des armes et du moteur, plus `node scripts/rpg-bouclier-check.mjs`
pour l'égide et sa rupture.

## Le Sablier : Salem passe à Bouclier + Rapidité + Contre-attaque

La fiche de **Salem** (`RPG_HERO_CARDS`, 4/3 pour 4 manas) change d'effet :
son **bouclier de lumière** — l'invulnérabilité jusqu'au premier coup — disparaît.
Il arrive désormais avec les trois mots-clés **Bouclier**, **Rapidité** et
**Contre-attaque** :

- `arrivee: { type: 'bouclier', amount: 1, cible: 'soi' }` : la parade
  anti-sort se pose sur **lui-même**, sans désignation. `cible: 'soi'` est un
  nouveau cas du `case 'bouclier'` de `appliquerEffet` ; `rpgJouerCreature` ne
  lui transmet aucun `cibleId`, `arriveeCiblePortee` reste `null` et l'IA ne
  cherche donc pas d'allié à protéger. Même avec un `cibleId` d'allié, la
  parade reste sur Salem. Une réanimation ou une renaissance de Tenacité
  réarme la parade comme les autres arrivées.
- `rapidite: true` : inchangé, il peut attaquer le tour où il arrive.
- `contreAttaque: true` : la même riposte qu'Eirik et Tojiro. Une créature
  adverse qui le frappe avec Attaque ciblée ou le cible avec une capacité
  encaisse ses 4 dégâts d'attaque ; un sort qui l'atteint — y compris un
  **sort de zone**, voir plus bas la section « la Contre-attaque répond aussi
  aux sorts de zone » — fait frapper le sorcier qui l'a lancé.

L'interaction des deux protections se lit dans `rpgLancerMagie` : le premier
sort adverse qui désigne Salem est **bloqué avant** `appliquer` — payé, au
cimetière, aucun effet résolu — donc la Contre-attaque ne riposte pas encore ;
la parade tombe. Le sort adverse **suivant** passe, blesse Salem et déclenche
la riposte de 4 dégâts sur le lanceur. Attaques et capacités, elles, n'ont
jamais été absorbées par la parade : Salem n'a plus d'armure, seulement une
parade et une épine.

Le bouclier de lumière reste une mécanique distincte, portée par la **Dame aux
ailes d'or** (`rpgTenebres.js`) ; le moteur, l'IA, les pastilles et l'égide
dorée de la table la conservent telle quelle. Textes, deux leçons du guide
(`rpgCardLessons.js`), l'aperçu de la fiche — trois pastilles, dont le
Bouclier qui se grise après sa chute — et les contrôles suivent.

Contrôles : `npm run check:rpg` (les suites `tests/rpg-bouclier-sort.test.js`,
`tests/rpg-duel.test.js`, `tests/rpg-effets-icones.test.js` et
`tests/rpg-lettres-de-marque.test.js` couvrent la fiche, l'arrivée `soi`, le
blocage sans riposte, la riposte du second sort et les dégâts qui passent),
plus `node scripts/rpg-bouclier-check.mjs` pour les trois pastilles de Salem
et l'égide de lumière de la Dame.

## Le Sablier : l'Aura ne touche plus que les créatures adjacentes

Le mot-clé **Aura** change de portée. Les quatre cartes qui l'impriment —
**Tarek**, **Amani, gardienne des ksour**, **Kenshi de la forge** et
**Bou Jeloud** — ne renforcent plus tout leur camp : seulement les créatures
des **deux cases qui entourent la source**. La source ne se renforce jamais
elle-même, l'aura ne franchit jamais la ligne des camps, et une **case vide
coupe le voisinage**.

| Source | Bonus | Cibles |
| --- | --- | --- |
| Tarek | +1/+1 | créatures **Sable** adjacentes |
| Amani | +0/+1 | créatures adjacentes (cumul par Amani voisine) |
| Kenshi de la forge | +1/+0 | créatures adjacentes, quel que soit le type |
| Bou Jeloud | +1/+0 | créatures adjacentes — son aura est désormais réellement appliquée par le moteur |

Deux sources voisines d'une même créature **cumulent** leurs bonus ; deux
sources éloignées ne se donnent rien. Quand une créature quitte la table, la
rangée se resserre et le voisinage est recalculé : perdre une aura ne tue
jamais (l'égide laisse au pire 1 PV, la forge ne touche pas la défense).

**Ce qui ne change pas** : la **Résonance** samouraï/viking reste de table —
deux sources éloignées se comptent toujours, même adverses — et la
**Bannière** du Daimyō reste un déclenché d'attaque, pas une aura.

Moteur (`rpgDuel.js`) : `casesRangee` donne la case de chaque créature (les
cinq cases fixes du mode sans terrains, l'ordre d'arrivée dans le format
historique), `voisines` ne retient qu'un écart de une case, et
`appliquerAuraSable`, `appliquerAuraAmani` et `appliquerAurasBuffAutres`
(qui remplace `appliquerAuraKenshi` et couvre aussi Bou Jeloud) l'appliquent
à chaque rafraîchissement. Les accumulateurs par entité
(`auraSableBonus`, `auraAmaniBonus`, `auraKenshiBonus`) gardent leur contrat
d'écart : une arrivée ou une mort ne fait jamais dériver les Furie et autres
renforts déjà acquis.

Textes des quatre cartes, définition du mot-clé (`effetIcons.js`), description
lue de la table (`RpgDuelPage.jsx`), deux leçons du guide, IA (l'aura est
bornée à deux voisins) et valeur de carte (`rpgCardPower.js`) suivent. Les
sections plus anciennes de ce README et des fiches de conception décrivent
l'état d'avant la règle : celle-ci fait foi.

Contrôles : `npm run check:rpg` (nouvelle suite
`tests/rpg-aura-adjacence.test.js` — cases vides, cumul de sources, mort qui
resserre la rangée, Bou Jeloud, Résonance inchangée —, plus les suites
`rpg-duel`, `rpg-soleil-rouge` et `rpg-mana-essai` mises à jour),
`node scripts/rpg-aura-check.mjs` et `npm run build`.

## Le Sablier : La Barbe Noire perd ses Deux Visages et gagne Malédiction

La mythique Ténèbres des Lettres de Marque change de nature. **Les Deux Visages
sont retirés du jeu** — plus d'`alternance`, plus de pastille « Deux Visages »,
plus de compteur 🎭 sur la table, plus de `changerVisages` en début de tour.
La fiche devient un corps fixe **4/5 avec Provocation** (compromis entre
l'homme 2/7 et la légende 6/2), qui garde **Abordage 4** et **insaisissable**.

À la place, un nouveau mot-clé : **Malédiction**.

> Tant que La Barbe Noire est en jeu, toutes les créatures adverses gagnent
> **-2/-0**.

- **Tout le camp adverse, sans adjacence** : la Malédiction n'est **pas** une
  Aura. Ni cases voisines, ni cases vides : toutes les créatures du camp d'en
  face perdent 2 ATQ, où qu'elles soient. La défense ne bouge pas.
- **Effet de présence** : une créature qui arrive *après* la source est maudite
  dès sa pose ; le malus se lève quand la dernière source quitte la table.
  Deux Barbe Noire cumulent (-4/-0), en retirer une ne rend que son écart.
- **Le plancher ne triche pas** : l'attaque s'arrête à 0, et l'entité retient
  l'écart *effectivement* appliqué (`maledictionBonus`). Un 1/1 maudit à 0 ATQ
  redevient un 1/1 — pas un 2/1 — quand la Malédiction tombe. Aucune dérive
  avec les armes, la Furie ou les autres renforts.
- Le sorcier adverse et les Sites ne sont pas des créatures : ils sont
  épargnés. Le camp de la source aussi.

**Moteur** : `appliquerMaledictions` (`rpgDuel.js`) s'ajoute à
`rafraichirAuras` ; `malediction: { atk, def }` sur la fiche. **Mot-clé** :
pastille « Malédiction », définition, libellé imprimé en tête de phrase et
icône `i-malediction` (crâne) dans `effetIcons.js` — l'icône `i-visages` et la
règle CSS du compteur pourpre disparaissent. **Table** : la description lue
annonce la Malédiction. **IA et barème** : la carte se valorise selon les
créatures adverses déjà posées ; `alternance` ne compte plus.

Contrôles : nouvelle suite `tests/rpg-malediction.test.js` (fiche, glossaire,
cases vides, arrivées, cumul de sources, plancher à 0, fin de tour stable),
suite `rpg-lettres-de-marque` réécrite, `node scripts/rpg-cale-check.mjs`,
`npm run check:rpg` et `npm run build`.

## Le Sablier : le bouclier bloque aussi les sorts de zone

La parade anti-sort ne se contente plus d'arrêter les sorts qui **désignent**
une créature : elle encaisse aussi les **sorts de zone** adverses. La zone
n'est jamais annulée en entier — elle continue de frapper toutes les autres
créatures — mais la porteuse d'une parade est entièrement épargnée par la
vague, et sa parade tombe en entier, comme devant un sort ciblé.

- **Une parade, une créature** : dans chaque branche de zone (`degats`,
  `gel`, `destruction-totale`, `destruction-coutmax`, le renvoi
  `toutes-autres` et le malus `creatures-adverses` de l'Embuscade), le nouvel
  aide-mémoire `paradeZoneBloque` écarte la créature protégée avant tout
  effet — ni dégât, ni gel, ni destruction, ni malus — puis fait tomber sa
  parade. L'écho différé d'un sort (le Nuage de cendres) est encaissé de la
  même façon par une parade neuve.
- **Les mêmes garde-fous que pour un sort ciblé** : seules les magies sont
  concernées (`sourceType === 'magie'`). Une capacité de zone — l'arrivée de
  la Valkyrie des glaces, la vague du Léviathan — traverse la parade comme
  une attaque, et un sort du camp de la créature ne réveille jamais sa
  parade, même quand une zone balaie les deux camps (le Grand Hiver, La
  Dernière Pesée).
- **Ciblé reste intégral** : un sort qui désigne une créature protégée est
  toujours payé et envoyé au cimetière sans le moindre effet
  (`bouclierQuiBloque`, dans `rpgLancerMagie`) ; seules les zones basculent
  sur une protection par créature.
- **Textes et pédagogie** : les six cartes qui posent une parade (Guerrier au
  bouclier rond, Veilleuse, Tour de sable, Salem, Parade de verre, Hache de
  la banquise), la leçon `rpgCardLessons.js`, la leçon Neige du tutoriel et la
  pastille du mot-clé (`effetIcons.js`) annoncent toutes que la zone est
  bloquée à l'égard de la créature protégée.
- **IA** : les estimations de vagues (`rpgAI.js`) ne comptent plus les
  créatures adverses à parade parmi les victimes d'une zone, tout en gardant
  le sort jouable : la vague ne perd que ses cibles protégées, dont la
  parade se brise au passage.
- **Table** : aucun changement d'animation — la chute de la parade est
  détectée par la comparaison avant/après du champ `bouclier`, donc l'impact
  d'égide existant se joue aussi sur une zone, en JcJ comme contre le sorcier.

Contrôles : la suite `tests/rpg-bouclier-sort.test.js` couvre les zones de
dégâts, le gel attaché, les destructions de zone, l'Embuscade, les sorts
alliés, les capacités de zone et l'écho ; `tests/rpg-tenebres.test.js`
vérifie La Dernière Pesée face à une parade, et `scripts/rpg-bouclier-check.mjs`
relit le branchement de `paradeZoneBloque` dans le moteur.

## Le Sablier : la Contre-attaque répond aussi aux sorts de zone

La Contre-attaque ne se limitait plus aux sorts qui **désignent** la créature :
désormais, chaque créature adverse **atteinte par une vague de zone** riposte
aussi, exactement comme si la vague l'avait visée personnellement. Une zone ne
désigne personne, mais elle frappe tout le monde — et chaque épine plantée dans
la vague répond.

- **Qui riposte ?** Toute créature du camp adverse du lanceur que la vague
  atteint réellement : ni épargnée par une parade anti-sort (la parade tombe
  et la vague passe sur les autres), ni écartée par une protection de couleur
  ou la protection des sorts du Serpent du monde, et toujours debout à la fin
  de la vague. Les créatures du camp du lanceur ne ripostent jamais, même
  quand une zone balaie les deux tables (le Grand Hiver, le vent de la
  Valkyrie) : on ne rend pas de coup à son propre camp.
- **Où part la riposte ?** La règle du ciblé est conservée : un **sort** de
  zone se paie sur le visage du **sorcier lanceur** (`rpgInfligerSorcier`),
  une **capacité** de zone sur la **créature source** (`sauf`, via
  `rpgBlesserCreature` en type `capacite`, donc non esquivable). Chaque
  créature à Contre-attaque touchée produit sa propre riposte, avec sa propre
  ATK du moment — l'Embuscade réduit d'abord l'ATK, les ripostes partent
  ensuite à la valeur abaissée.
- **Morts et Esquives** : une créature tuée par la vague ne riposte pas (elle
  n'est plus dans le camp, et `riposteDeContreAttaque` exige des PV > 0) ; une
  Esquive réussie annule dégâts et malus sur la créature mais **n'éteint pas
  sa riposte**, comme devant un sort ciblé. Une créature renvoyée en main par
  la vague du Léviathan quitte la table et ne peut pas non plus rendre de coup.
- **Moteur** : le nouveau `ripostesDeZone(duel, coteLanceur, sauf, sourceType,
  touchees)` de `rpgDuel.js` centralise le réveil des Contre-attaques de zone,
  sur le modèle de `riposterSurEffet` pour le ciblé. Il est branché dans toutes
  les branches de zone — `degats` (`toutes-autres` et `toutes-creatures`, gel
  inclus), `gel` sans blessure, `destruction-totale` et `destruction-coutmax`
  (où seules les survivantes — Esquive ou coût trop élevé — ripostent), le
  malus `buff`/`creatures-adverses` de l'Embuscade (magies seulement), le
  renvoi `retour-main`/`toutes-autres` et la résolution des **échos** (le
  Nuage de cendres : chaque vague réveille à nouveau les Contre-attaques
  debout). Le journal réutilise les lignes existantes de Contre-attaque.
- **IA** : `rpgAI.js` déduit désormais le prix des ripostes dans ses
  estimations de zone. Le nouvel helper `degatsRipostesZone` retranche les
  dégâts certains qui vont au visage du sorcier (destructions totales et
  jugements par coût ne laissent que les Esquives, le Grand Hiver et
  l'Embuscade comptent les survivantes) ; pour les capacités d'arrivée de
  zone, les ripostes qui frappent la nouvelle créature sont évaluées sur son
  propre corps (mort certaine = perte totale, sinon blessure amortie). La
  simulation des niveaux Normal et au-delà voyait déjà la mort via le moteur.
- **Textes et pédagogie** : les quatre porteurs de Contre-attaque (Eirik,
  Salem, Kusayla, Tojiro), la pastille du mot-clé (`effetIcons.js`), la leçon
  de `rpgCardLessons.js` et `docs/rpg/05-concept-cartes.md` précisent que
  l'épine répond aux sorts ciblés **comme de zone**, et qu'une Esquive ne
  l'empêche jamais de partir.

Contrôles : la suite `tests/rpg-duel.test.js` gagne un bloc « Contre-attaque et
sorts de zone » (zone de base, doubles ripostes, cible tuée, parade, capacité
de zone, zones deux camps, Embuscade, Esquive qui riposte quand même, Neige
noire et écho) et `tests/rpg-ia.test.js` vérifie que le sorcier ne lance plus
à perte une zone dans des Contre-attaques survivantes ; le total de la suite
reste stable, sans régression sur les sorts ciblés.

## Le Sablier : chaque créature parle en entrant en jeu

Le lot « Game voices » a déposé, à la racine de `public/`, un court MP3 par
créature — 0,65 s à 3,06 s, 80 kbps. Ces fichiers n'étaient lus par personne :
le duel n'accueillait ses cartes qu'avec trois sons génériques (le cri pirate
« Ahoy ! » ou son dialogue « Alright », l'ambiance de quai des navires, la
réplique naine « My axe shall speak for me »). Chaque voix est désormais
attachée à sa carte et jouée **à son arrivée en jeu**.

- **Le rapprochement est un fichier, pas une intuition.** Le nouveau module
  `src/games/rpgArrivalVoices.js` porte la table des 60 voix, carte par carte,
  et consigne chaque écart de nom : « Damiyo » pour le **Daimyō du Soleil
  rouge**, « Shogun » pour le **Samouraï du Torii** (la carte qui se promeut en
  Shogun), « Géant de glace » pour le **Géant des banquises**, « Viking des
  trois hivers » pour le **Berserk des trois hivers**, « Valkyrie de glace » et
  « Valkyrie du corbeau » pour la **Valkyrie des glaces** et la **Valkyrie au
  corbeau**, « Serpent de verre » pour la **Vipère de verre** (la seule carte de
  verre du jeu), « Black beard » pour la **Barbe Noire**, « lionne du soleil »
  pour la **Lionne du midi ardent**, « Kusayla » pour **Le roi Kusayla**,
  « Ifrit el ahmar » pour **Ifrit al-Ahmar**, les deux suffixes de
  téléchargement `(1)` de Kagutsuchi et de La Dévoreuse, et les minuscules de
  « dame aux ailes d'or » et « faucon du zenith ».
- **Ce qui n'est pas une voix ne parle pas.** Les longues pistes de `public/`
  (`Viking Howl`, `Egypt`, `Le Sceau de Sang`, `CherryBlossomStrings`…) restent
  des musiques de plateau, et `viking warrior battle cry with horn.mp3` comme
  `26509 Thunder spark transition-full.mp3` sont déjà les bruitages `victoire`
  et `foudre_marteau` de `rpgAudio.js`. Le partage est net : une voix pèse
  moins de 200 Ko, une piste plus de 3 Mo.
- **La voix propre supplante l'accueil générique.** Une Barbe-Rousse ne
  s'écoute pas par-dessus un « Ahoy ! » : `rpgArriveesSansVoix` renvoie les
  seules cartes muettes aux trois accueils existants. Le jeton Corsaire créé
  par l'amiral, les sites et les cartes sans fichier gardent donc le quai, le
  cri pirate et la réplique naine — et rien ne change pour eux.
- **Quelques règles d'écoute.** Une seule voix à la fois (la précédente est
  mise en pause), trois au plus par relevé d'arrivées, décalées de 140 ms : le
  raid d'un même geste ne se coupe pas la parole. Chaque voix est ramenée au
  **niveau d'écoute commun des sons du jeu** (-20 LUFS, voir
  `src/games/rpgNiveauxSons.js`), d'après la mesure de son fichier : les trois
  voix enregistrées très bas — « Celle qui pèse » (-29,5 LUFS), « La dame des
  neufs mondes » (-28,6) et le Tengu (-29,5) — remontent de 9 dB là où
  « Susanoo » (-13,5) descend de 6 dB. Le lecteur reste muet quand le joueur a
  coupé le son ou baissé le volume — `playCardVoice` partage la règle de
  `syncOutputGain`, et `destroy()` coupe les départs en attente.
- **Le moteur ne juge pas la carte.** `rpgConsommerArriveesCreature` journalise
  **toute** entrée en jeu depuis la main (jamais un jeton, une réanimation ou
  un retour de cale) ; c'est la page qui lit la voix de la carte, en solo comme
  en PvP, où l'arrivée adverse se constate par différence de champ.
- **La salle d'écoute suit.** `sons-du-sablier.html` gagne une section « Voix
  d'arrivée des créatures » : les 60 échantillons, chacun avec son nom de
  fichier et la carte qu'il salue.
- **La fiche d'une créature parle.** Ouvrir une carte en grand — le clic du
  catalogue, le clic droit ou l'appui long ailleurs dans le jeu — joue la voix
  de la créature ouverte, la même que son arrivée en jeu (`jouerSonFiche` dans
  `RpgDuelPage.jsx`). Feuilleter le catalogue, c'est donc entendre les
  créatures les unes après les autres : `playCardVoice` ne laisse qu'une voix à
  la fois, la nouvelle coupe la précédente. Les cartes muettes — terrains,
  magies, armes et les créatures du lot sans échantillon — gardent
  l'effleurement `hover`, pour que l'ouverture reste audible.

- **Deuxième lot, 14 voix de plus.** Ashigaru, Rōnin du Soleil rouge, Tengu du
  mont ardent, Hatamoto des cendres, Gardienne de la balance, Prêtre de la
  bouche, Ibis des comptes, Celle qui pèse, Pilote de la Carreira, Le Renégat,
  Djinn de foudre, LA DAME DES NEUF MONDES, LE PÈRE DES CORBEAUX et TAREK
  passent de muets à parlants. Le lot a ses propres écarts de nom — « Prête »
  pour le **Prêtre** de la bouche, « Djinn d'éclair » pour le **Djinn de
  foudre**, « Piloe de la carrera » pour le **Pilote de la Carreira**, « neufs
  mondes » pour les **neuf mondes** — et une voix en WAV : `Tengu.wav`, livré en
  24 bits stéréo, ramené en PCM 16 bits mono 44,1 kHz (137 Ko) pour se décoder
  partout sans peser plus qu'une voix.

- **Troisième lot, 9 voix de plus.** Amani, Amayas, Bouchra, Eirik du Premier
  Serment, Ifrit furtif, le Guerrier au bouclier rond, Sahir des braises, Tiziri
  et la Völva soigneuse passent de muets à parlants — les héros et les créatures
  des crêtes, du Hoggar et des ergs. Écarts du lot : « Eirick » pour **Eirik**
  du Premier Serment, « Volva » sans tréma pour la **Völva** soigneuse,
  « Ifrit furtif » pour la carte `ifrit-des-ergs` — à ne pas confondre avec
  Ifrit al-Ahmar, le héros, qui avait déjà la sienne.

Contrôles : `tests/rpg-voix-arrivees.test.js` (les 60 cartes existent et sont
des créatures ou des héros, aucun fichier n'est attribué deux fois, aucune voix
du lot ne reste orpheline et aucune musique n'entre dans la table, encodage des
adresses, journal du moteur, priorité sur les accueils génériques, lecteur —
une voix à la fois, son coupé, décalage et démontage), et
`tests/rpg-voix-arrivees-ui.test.js`, qui monte la vraie page : la Mousse des
galiotes garde son « Ahoy ! », le Kenshi de la forge joue son propre MP3.
`tests/rpg-catalogue-voix.test.js` ouvre les fiches du catalogue : Susanoo et
la Vipère de verre y parlent, le Tercio de cuivre et la magie Haut-fond y
gardent l'effleurement.

## Le Sablier : tous les sons au même niveau d'écoute

Les échantillons du duel n'ont pas la même origine : la pioche
(`card-draw.wav`) a été enregistrée très bas, le coup d'épée
(`player-attack-hit.wav`) sature, les 60 voix d'arrivée viennent de trois lots
distincts. Les volumes étaient réglés à la main entre 0,5 et 0,64, si bien que
l'écart **entendu** atteignait **trente-deux décibels** : la pioche était
inaudible, la frappe assourdissante, et deux voix sur trois passaient sous les
bruitages de table.

- **La mesure remplace le réglage.** `src/games/rpgNiveauxSons.js` porte, pour
  chaque fichier, son niveau intégré en LUFS (ITU-R BS.1770, filtres K, blocs
  de 400 ms recouvrant à 75 %, double interrupteur de silence) et sa crête en
  dBFS. Le gain en découle : `gain = 10 ** ((cible - lufs) / 20)`. Tout le jeu
  écoute donc à **-20 LUFS** — 6 dB au-dessus des musiques de plateau, qui
  gardent leur chaîne et leur curseur.
- **Le tableau est engendré, pas tapé.** `tools/mesure-sons-sablier.py` mesure
  les 22 échantillons et les 60 voix (lecture des WAV maison — trois fichiers
  portent un bloc `bext` non UTF-8 que les lecteurs stricts refusent — et des
  MP3 par PyAV), puis affiche la table, les gains et le niveau obtenu :

  ```bash
  python3 tools/mesure-sons-sablier.py            # la table et l'écart obtenu
  python3 tools/mesure-sons-sablier.py --js       # le littéral à recopier
  python3 tools/mesure-sons-sablier.py --egaliser # remonte les WAV trop pointus
  ```

- **Les fichiers trop pointus sont remontés dans le fichier.** La pioche
  demandait +12 dB, alors que sa crête ne laissait pas la marge : aucun gain de
  lecture ne pouvait la rendre audible sans saturer.
  `tools/mesure-sons-sablier.py --egaliser` réécrit ces WAV (gain + limiteur à
  pré-lecture, crête à -1 dBFS) — `card-draw.wav` (-32,5 → -20,2 LUFS) et la
  voix du Tengu (-29,5 → -20,5). L'outil itère jusqu'à ce que le niveau soit atteint, puis
  réécrit le WAV en PCM 16 bits, mêmes canaux, même fréquence. Les MP3 fournis
  ne sont pas réécrits.
- **Le gain de lecture passe par un nœud WebAudio.** Un élément `<audio>`
  plafonne à `volume = 1` : le lecteur branche chaque fichier sur son
  `GainNode` (`routerEchantillon`), dans un bus commun qui finit sur un
  limiteur de secours (-0,3 dBFS) pour les sons qui se superposent. Chaque gain
  est borné par ce que la crête autorise (`RPG_PLAFOND_CRETE_DBFS`, -0,5
  dBFS) : deux voix MP3 sans marge restent ainsi un peu sous le niveau commun —
  « Celle qui pèse » (-24,1 LUFS, 4,1 dB sous la cible) et « Le Maître des
  hiéroglyphes » (-21,4). Tous les autres fichiers tombent à moins de 0,1 dB de
  la cible. Sans `createMediaElementSource` (navigateur ancien), le gain
  retombe sur `audio.volume`, borné à 1.
- **La pose de carte ne sonne plus.** `card_place` a été retiré du catalogue,
  du registre et du disque. Un duel pose des dizaines de cartes : c'était le son
  le plus répété du jeu, et son fichier — enregistré à -37 LUFS — avait dû être
  remonté de 15,6 dB dans le fichier pour être audible, ce qui faisait remonter
  avec lui son bruit de fond et ses artéfacts. Une créature entre désormais en
  jeu avec sa voix d'arrivée (ou le souffle de son élément), un sort avec le son
  de son élément, un terrain et une arme en silence.
- **La voix précède le plateau.** La réplique d'une créature ne suit plus sa
  pose : elle part au geste qui l'annonce — le départ du vol de la carte depuis
  la main, l'instant où la carte annoncée par l'adversaire se résout, la
  déchirure qui fait la place à la remplaçante — donc **avant** que la créature
  ne touche sa rangée. Les fichiers de la main sont préchargés
  (`RpgAudioPlayer.prechargerVoix`) pour que la voix démarre à l'instant du
  geste au lieu d'attendre le téléchargement du MP3 ; une créature contrée coupe
  la voix qui venait de partir (`couperVoix`).
- **Le survol reste un murmure, mais c'est un fichier.**
  `src/games/assets/hover.wav` est un extrait du vrai enregistrement de carte
  (`card-draw.wav`), découpé par `tools/make-son-survol.py` : c'était le dernier
  son synthétisé du jeu — une sinusoïde de 55 ms sur A4, qu'on entendait comme
  un bip d'interface posé sur la pose des cartes. Sa **dose** est de 0,05 : à
  -37,4 LUFS, 17,4 dB sous le niveau commun, c'est un froissement qu'on
  distingue à peine — 0,22 s'entendait encore comme un clic en balayant une
  main de cartes. Un effleurement n'est pas un événement : il ne figure donc
  pas dans la table des niveaux. Les musiques de plateau gardent leur propre
  curseur `volumeMusique`.
- **La salle d'écoute suit.** `sons-du-sablier.html` applique les mêmes gains
  (petit bus WebAudio + limiteur, monté au premier geste) et affiche sur chaque
  carte l'écart appliqué — « -6,5 dB → -20 LUFS » pour Susanoo, « +1,7 dB »
  pour la Valkyrie du corbeau.

Contrôles : `npm run check:rpg` (dont `tests/rpg-niveaux-sons.test.js` : table
complète des deux familles, niveau atteint pour les 84 fichiers — et le seul
écart admis, celui que la crête impose —, formule et bords, gain posé sur chaque
nœud, repli sans routage des médias, volume et mute, démontage) — et `node --test tests/rpg-audio.test.js
tests/rpg-foudre-audio.test.js tests/rpg-fleche-audio.test.js
tests/rpg-voix-arrivees.test.js`, qui figent le routage de chaque échantillon.

## Le Sablier : le paysage dès l'entrée, plus seulement pendant la partie

Le jeu se jouait en paysage **pendant** les parties et repassait en portrait dès
le menu. Le verrou appartenait au duel ; il appartient maintenant à la
**route**.

- **`src/games/PaysageSablier.jsx`** enveloppe `/jeu/sablier-de-bab-el`,
  `/jeu/sablier-de-bab-el/defi` et `…/defi/:code` : une session de paysage
  ouverte au montage, refermée en quittant la section. Les actus et le reste du
  site restent en portrait.
- **`src/games/rpgLandscape.js`** tient un compteur de sessions. Route et duel
  se superposent : le système n'est prévenu qu'à la **première** ouverture et à
  la **dernière** fermeture, donc revenir du duel au menu ne rend plus l'écran à
  la rotation. Un drapeau `verrouPris` retient qui a réellement verrouillé : si
  la route a échoué hors plein écran et que le duel a réussi, la sortie du
  Sablier déverrouille quand même.
- **`src/games/InvitePaysage.jsx`** — un navigateur ne tourne pas un écran sans
  plein écran ni geste, et `screen.orientation.lock` est refusé hors plein écran.
  L'invite est donc le repli : une **bande** sur l'écran d'entrée (les liens de
  téléchargement restent atteignables — c'est en portrait qu'on installe l'APK),
  l'**écran entier** dans le menu, l'atelier, le souk et l'histoire, le duel
  gardant le sien avec « Retour au menu ». Elle apparaît au doigt, debout
  seulement : l'ordinateur n'en voit jamais la couleur.
- **`android/.../MainActivity.java`** — le pont s'appelle `setPaysageSablier` et
  reconnaît **tout préfixe** `/jeu/sablier-de-bab-el` (l'ancien nom reste
  branché pour une page en cache) ; `SENSOR_LANDSCAPE` couvre la tablette comme
  le téléphone, et le tirer-pour-rafraîchir reste désarmé sur la section.
  **Cette partie native demande de reconstruire l'APK.**
- **`tests/rpg-paysage-sablier.test.js`** — sur un faux `window`, en appelant
  vraiment les sessions : un seul début et une seule fin pour route + duel, le
  verrou rendu malgré une route qui avait échoué, l'ancien nom du pont, un pont
  qui lève, les trois routes habillées (et les actus non), l'APK en préfixe, les
  entrées comptées une fois. `scripts/rpg-entry-choice-check.mjs` gagne la même
  vérification côté écran d'entrée.

## Eirik du Premier Serment : 1/1, et une Compagnie qui grandit

La mythique viking passe de **2/2** à **1/1** et gagne un mot-clé : la
**Compagnie**. Elle gagne **+1/+1 pour chaque autre créature viking de son
camp** en jeu. Contre-attaque ne bouge pas.

Trois règles, arrêtées avec le joueur :

- **Eirik ne se compte pas** — seul sur la table, il reste le 1/1 imprimé ;
  chaque frère d'armes le fait grandir (2/2 avec un Berserk, 3/3 avec deux) ;
- **son camp seulement** — un Viking adverse ne le nourrit jamais, comme l'aura
  Sable de Tarek ne renforce que son propre camp ;
- **le type imprimé** (`cardHasPrintedType`, la ligne de type), jamais le nom ni
  la couleur — même lecture que la Résonance.

Côté moteur, `appliquerCompagnies` (`rpgDuel.js`) tourne avec les autres effets
de présence dans `rafraichirAuras` : une arrivée, une mort, un renvoi ou un
exil déplacent le bonus **sans** ajouter de chemin de mise à jour. Comme l'Aura,
la Malédiction ou la cale comble, chaque entité ne retient que l'écart déjà
appliqué (`compagnieBonusAtk` / `compagnieBonusDef`) : la Furie, une arme ou un
renfort temporaire gardent leurs propres comptes, et une arrivée ne fait jamais
dériver les statistiques déjà cumulées. Perdre la Compagnie ne tue pas — défense
et PV restent au plancher de 1.

La carte se lit comme les autres : pastille **Compagnie viking** (même symbole
que la Résonance, celle d'un effet qui se lit sur la tribu), définition repliée
dans `effetIcons.js`, et le mot-clé en tête de section dans le texte, suivi du
tiret et de sa règle. `puissanceCarte` la valorise comme une Aura qui grandit :
Eirik reste dans la bande mythique (44,2, contre 44,45 pour Bouchra).

Les tests suivent dans `tests/rpg-duel.test.js` (identité 1/1, montée à 2/2 puis
3/3, viking adverse ignoré, retour sans tuer) ; les épreuves de Contre-attaque
qui prenaient Eirik pour un 2/2 sont réécrites : celles qui ont besoin d'un
survivant lui donnent un **Berserk des trois hivers** (c'est justement la
Compagnie qui le met à 2/2), celles qui testent la mort attendent désormais une
riposte de 1.

## Le Sablier : une sixième leçon — l'Embuscade, pendant le tour adverse

Les cinq leçons d'« Apprendre à jouer » suivaient chacune un boîtier : un deck,
une mécanique. Le mot-clé **Embuscade**, lui, n'appartient à aucun boîtier — il
traverse les sets (quinze cartes, du Sable à la Neige, toujours mêlées de
Ténèbres) et ses soldats s'ouvrent dans les boosters. La sixième leçon
n'enseigne donc pas un deck mais un **geste** : jouer une créature pendant le
tour du sorcier.

**« L'Embuscade de la lune noire »** (`embuscade-de-la-lune-noire`, Sable +
Ténèbres, avancé, ≈ 8 min, 18 étapes, 150 ◈) se joue en trois temps :

- **votre tour** — la Danseuse des ombres de dune entre en jeu à 25 PV
  partout, alors que sa condition (« vous avez moins de PV que l'adversaire »)
  est fausse : la condition d'une Embuscade n'est jamais opposée à son propre
  tour, `rpgConditionEmbuscadeRemplie` s'arrête sur `duel.tour === cote` ;
- **son tour** — le Garde des dunes attaque avec un Chien du guet 2/2 et un
  Faussoyeur des dunes 2/2 (`forceOpponentAttack`, scène posée par l'étape
  d'attente). L'attaque déclarée ouvre la fenêtre : la Sentinelle des sables
  s'allume, entre en jeu, et son arrivée inflige 3 dégâts à un **attaquant**
  ciblé — le Chien meurt avant les blessures de combat. La fenêtre reste
  ouverte, l'Éclipse silencieuse enchaîne et vide le Faussoyeur de son attaque
  (−2/+0 jusqu'à la fin du tour) ;
- **le combat** — la Sentinelle, arrivée chez l'adversaire, **bloque
  immédiatement** (le mal d'invocation n'empêche que les attaques) et terrasse
  l'assaillant à 0 de dégâts. Aucun PV perdu ; le bouton du combat se lit en
  deux temps, « Déclarer les bloqueurs » puis « Résoudre le combat », et la
  leçon le dit explicitement.

La leçon prête aussi son **propre paquet** : `PAQUET_EMBUSCADE` est composé par
`composerDeck` (identité Sable + Ténèbres, quatre Embuscades en signature, une
seule mythique et deux finisseurs au plus pour rester à trois manas), porté par
le nouveau champ `deckCards` et lu par la table via `paquetDeLaLecon(tutoriel)`.
Le plateau et les couleurs continuent de venir de `deckId` (la Balance des
Heures). La réserve est préparée à **dix manas, cinq Sable et cinq Ténèbres** —
le plafond du mode : au début du tour suivant, la réserve se recharge sans
demander la couleur du nouveau mana, et aucune fenêtre de choix ne coupe le
scénario. Neuf manas sur dix paient les trois cartes de la leçon.

Le guide « Cartes & effets » gagne la fiche de référence (`embuscade` dans
`rpgCardLessons.js`) : les quatre fenêtres de réponse, la condition imprimée et
son cadre violet dans l'aperçu, le mana gardé pour le tour adverse, le blocage
immédiat — et l'homonyme à ne pas confondre, la Sorcellerie Neige nommée
« Embuscade » (−2/−2 et blocage forcé), sans lien avec le mot-clé.

### Vérifications

```bash
node --test tests/rpg-tutorial.test.js   # 10/10 — dont le paquet prêté et le scénario complet au moteur
npm run check:rpg-tutorial               # le menu, le spotlight et les six leçons dans la vraie page
```

`scripts/rpg-tutorial-smoke.jsx` rejoue les six leçons dans jsdom ; il suit
désormais le combat adverse en **deux clics** (les leçons Fondations et Neige
étaient restées au clic unique d'avant la déclaration des bloqueurs). Deux
réserves pré-existantes, hors de cette leçon : `check:rpg-tutorial-ui` casse sur
`Cartes & effets` et le parcours jsdom s'arrête sur `checkRpgCardGuide` —
l'entrée du guide des cartes a quitté le menu Jouer (`onStartCardGuide` est
encore passé à `GameModeMenu`, qui ne l'emploie plus), l'écran `guide` reste
donc joignable de nulle part.

## Le Sablier : le duel debout retrouve sa table

Sur téléphone en portrait, la coque à sept rangées existait, mais les feuilles
du paysage posaient encore sur ses enfants des zones de grille qui n'existaient
pas (`enemy-mana`, `mana`, `controls`, `hand`). La première colonne tombait à
zéro pixel, la main et les commandes partaient dans des pistes implicites, et
l'avatar absolu du paysage — dimensionné à 100 % de la table — recouvrait tout
le plateau d'un portrait géant. Le duel était illisible debout.

`src/games/rpg-portrait.css` range maintenant **tous les enfants** dans l'unique
colonne et donne au HUD sa forme de téléphone :

- deux **capsules de sorcier** (médaillon, nom, compteurs, PV) dans les bandeaux
  `haut` et `bas`, avec la réserve d'Ascension à droite ;
- deux champs de cinq cases sur toute la largeur, posés sur un simple halo
  sombre — la peinture du plateau reste visible ;
- un **rail du tour horizontal** (indicateur, six phases, « Fin du tour ») dans
  la rangée `commandes`, et les actions de combat qui flottent juste au-dessus ;
- une main centrée sur toute la largeur, avec son socle dégradé ;
- le hamburger, la main adverse et le journal conservent la rangée du haut.

La variante paysage « deux rangées de créatures » est rappelée dans la coque
debout : ses quatre pistes ne prennent plus le pas sur les sept rangées. Les
deux moitiés peintes sont légèrement assombries (`brightness(.86)`), sans voile
ni panneau opaque. Le paysage, lui, ne bouge pas.

### Où vit le code

- `src/games/rpg-portrait.css` — remise à plat des placements, capsules des
  plaques, médaillon ramené dans sa cellule, rail horizontal, main centrée ;
- `docs/rpg/mobile-layout.md` — la section « Le duel debout : le HUD ne hérite
  plus du paysage ».

### Vérifications

```bash
npm run check:rpg-portrait   # 19/19 — sept rangées, échelle, ordre des feuilles, HUD debout, cases pleine largeur
npm run build                # le bundle se construit
```

Captures au doigt de 320 × 568, 390 × 844, 412 × 915 et 768 × 1024 : aucune
piste implicite, les deux bandeaux, les quatre rangées de cases, le rail et la
main tiennent dans l'écran. `npm run check:rpg-mobile` demande un navigateur
Playwright et un compte de test : dans cet environnement, il s'arrête avant la
mesure sur l'écran de connexion, à HEAD comme ici.


## Le Sablier : des créatures plus grandes sur le plateau debout

En portrait, la variante « deux rangées » héritait encore du paysage une
colonne réduite à 72 % de la carte du champ : les cinq emplacements et les
cartes posées mesuraient 51 × 64 px sur un 390 × 844. `rpg-portrait.css`
redonne à la colonne toute la largeur utile (`--rpg-field-card`, plafonnée par
le viewport), aligne les gouttières des cartes et des cases, et garde les deux
rangées à la hauteur 4:5. Sur 390 × 844, cases et cartes passent à
**70 × 88 px**. Le paysage et le PC ne sont pas modifiés.


## Le Sablier : l'accueil « Jouer » respire debout

Sur téléphone en portrait, les quêtes du jour reprenaient leur variante
empilée : trois coffres l'un sous l'autre mangeaient le bas de l'écran et
réduisaient la vitrine à 155 px sur 390 × 844. La nouvelle feuille
`rpg-accueil-portrait.css` les remet en **rangée horizontale à défilement
tactile**, avec les jalons cycle et semaine juste dessous. La place rendue va
aux trois cartes de mode (78 → **102 px**) et au diaporama (155 → **236 px**) ;
le titre garde ses marges pour les flèches. De 320 × 568 à 412 × 915, rien ne
déborde ni ne fait défiler la page. Le paysage et le PC restent inchangés.

```bash
npm run check:rpg-accueil-portrait   # ordre des feuilles, priorité de la vitrine, rangée debout
npm run build                        # le bundle se construit
```


## Le Sablier : le plateau debout se lit d'un coup d'œil

Les cases libres se perdaient sur les plateaux clairs, la ligne médiane était
presque invisible et le rail du tour poussait « Fin du tour » hors de l'écran
(396 px de large sur un téléphone de 390 px). La coque portrait ajoute deux
bandes de camp discrètes, un filet doré continu, des cases vides cerclées et
des numéros plus lisibles. Le rail repasse à **378 px** : phase réduite à sa
pastille active, « Annuler la dernière action » raccourci à l'écran, et les
deux boutons enfin entièrement visibles. Les halos de pose, de déplacement et
de zone de sort restent intacts, comme le paysage et le PC.

```bash
npm run check:rpg-portrait   # 19/19 — géométrie, repères du plateau, rail complet
npm run build                # le bundle se construit
```

## Le Sablier : les armes derrière leur porteur

Sur le plateau du duel et de la Conquête, chaque arme équipée est une carte
inclinée derrière la créature : son haut dépasse et garde ses compteurs de
sable ou de durabilité. Plusieurs armes sont visibles en éventail ; chacune
possède son propre bouton, accessible au clavier, au clic ou au doigt, pour
ouvrir sa fiche sans activer la créature. Le clic droit et l'appui long restent
des gestes de consultation. Pendant la désignation de Brise-lame, cliquer une
arme cible son porteur selon les règles existantes du sort.

La carte et sa créature partagent toujours la même case ; le wrapper fonctionne
aussi avec une créature en cale et disparaît quand l'équipement est retiré.

```bash
node --test tests/rpg-vignette-arme.test.js tests/rpg-arme-derriere-ui.test.js tests/rpg-card-stacks.test.js tests/rpg-vie-compteurs.test.js
npm run build
```

## Le Sablier : les cartes adverses arrivent sans demande

Quand le sorcier joue une créature, une arme ou un Site, le jeu ne s'arrête plus
sur « Répondre » ou « Laisser passer » : la carte entre directement, en duel
comme en Conquête. Un contre déjà posé (Garde du voile, Drake des marées,
Kraken) se déclenche seul. Seuls les effets de créature gardent leur demande,
quand le joueur a de quoi y répondre.

```bash
npm run check:rpg-creature-sans-demande
```
