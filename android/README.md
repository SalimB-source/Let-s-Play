# Android — les APK des jeux

Coque Android (WebView) du site **Let's Play**. L'application affiche le site
en ligne : **chaque mise à jour du site est immédiatement visible dans l'app**,
sans reconstruire l'APK. On ne recompile que pour changer l'icône, le nom, la
version ou une fonctionnalité native. **Il faut publier les changements sur
l'URL Vercel ci-dessous** : le déploiement GitHub Pages seul n'affecte pas l'APK.
La WebView possède une session distincte du navigateur du téléphone : pour
accéder à la messagerie, il faut se connecter dans l'application.

**Une coque, trois applications.** Le code Java est unique ; `build.gradle`
choisit l'identité avec `ANDROID_JEU` et remplace deux jetons de `MainActivity`
(`__ROUTE_JEU__`, `__APP_ID__`) au moment de compiler :

| `ANDROID_JEU` | Nom affiché | Identifiant | Ouvre | Release |
|---|---|---|---|---|
| `site` (défaut) | Let's Play | `dz.letsplay.officiel` | tout le site | `apk` |
| `sablier` | Le Sablier de Bab El | `dz.letsplay.sablier` | `/jeu/sablier-de-bab-el` | `apk-sablier` |
| `vice-city` | Vice City Rush | `dz.letsplay.vicecity` | `/jeu/vice-city-rush` | `apk-vice-city` |

Les deux APK de jeu **ne sortent pas du jeu** : `shouldOverrideUrlLoading`
refuse toute autre page du site (le hub, l'accueil, un autre jeu) au lieu de
l'afficher. Les identifiants sont distincts, donc les trois applications
cohabitent sur un même téléphone, chacune avec son icône (`npm run android:icons`)
et sa progression locale.

- Version : dérivée par la CI (`versionCode` = max(plancher du fichier, nombre
  de commits), `versionName` = `1.0.<versionCode>`) — voir `app/build.gradle`
- URL embarquée : <https://let-s-play-nu.vercel.app> (constante `SITE_HOST`
  dans `app/src/main/java/dz/letsplay/officiel/MainActivity.java`)
- Android minimum : 6.0 (API 23) · cible : API 35

## Comportement de l'app

- Tirer-rafraîchir recharge la page hors du Sablier. Dans le Sablier, l'APK masque les barres système sans demander le plein écran de la WebView : le bouton Retour remonte les écrans internes du jeu et s'arrête au menu « Jouer » (il ne ferme pas l'application). Une vidéo plein écran se ferme d'abord. Hors du Sablier, Retour conserve la navigation arrière habituelle. Ce comportement natif exige une **nouvelle APK** ; une mise à jour du site seule ne change pas le bouton Android.
- **Mise en page mobile** : `setUseWideViewPort(true)` +
  `setLoadWithOverviewMode(true)` sont indispensables. Sans eux, la WebView
  ignore `<meta name="viewport">` et met la page en page à ~980 px (comme un
  navigateur de bureau) avant de la réduire : on voyait la barre de navigation
  « PC » et les blocs côte à côte au lieu du menu mobile. Voir la section
  « Mise en page téléphone » du README principal.
- Les liens externes (YouTube, Instagram…) s'ouvrent dans l'app dédiée ou le
  navigateur ; le site reste dans la WebView.
- Les vidéos intégrées (YouTube) passent en plein écran natif.
- Le thème clair/sombre du site fonctionne tel quel (`localStorage` activé).
- **Appels vocaux / vidéo** : la WebView demande le micro et la caméra à
  l'application, qui relaie la demande Android au joueur puis accorde ce qui a
  été autorisé (`onPermissionRequest` + `onRequestPermissionsResult` dans
  `MainActivity`). Les autorisations `RECORD_AUDIO`, `CAMERA` et
  `MODIFY_AUDIO_SETTINGS` sont déclarées dans le manifeste ; un téléphone sans
  caméra reste installable (`uses-feature` non requis) et les appels y restent
  vocaux. **Refuser ces permissions rend tout appel impossible dans l'app** :
  le site affichera « accès au micro/à la caméra refusé ».
- **Haut-parleur** : un appel vocal Android part sinon dans l'écouteur, alors
  que l'appel vidéo sort du haut-parleur — on croit le vocal muet. Dès que le
  micro est accordé (et quand le site appelle `LetsPlayAndroid.setCallAudio`),
  l'app bascule en haut-parleur et rend le routage d'avant à la fin de l'appel.
- La lecture des médias **ne dépend pas d'un geste** (
  `setMediaPlaybackRequiresUserGesture(false)`) : le son et l'image d'un appel
  arrivent plusieurs secondes après le clic « Répondre » — avec le réglage par
  défaut de la WebView, la lecture était refusée et l'écran restait noir
  pendant que le son passait (corrigé en 1.0.2).
- **Fichiers du jeu** : à l'ouverture du Sablier, l'app télécharge ses images et
  ses sons (~310 Mo) et les garde sur le téléphone, d'une mise en ligne à
  l'autre ; seuls les fichiers modifiés sont repris. Départ automatique en Wi-Fi,
  accord du joueur sinon (`ACCESS_NETWORK_STATE` sert à faire la différence ;
  une APK plus ancienne demande toujours). Pause et suppression : Paramètres du
  jeu. Code : `src/updates/assets-jeu.js`, `src/sw.js`.
- **Orientation** : le manifeste n'est **pas** épinglé, et l'activité suit le
  téléphone (comme le site) : `configChanges` couvre `orientation|screenSize`,
  donc une rotation ne recharge pas la page — la partie en cours survit.

## Dépannage

### « Aucune autorisation à accepter » (la demande Android n'apparaît jamais)

Le site réclame le micro/la caméra, le pop-up Android ne s'affiche pas, et
l'appel finit en « accès refusé » ? C'est qu'Android a déjà un refus **en
mémoire** : depuis Android 11, un refus deux fois (« Ne plus demander ») fait
que `requestPermissions` répond immédiatement « refusé » **sans plus rien
afficher** — la WebView reçoit donc un refus sans que le joueur puisse
accepter quoi que ce soit. Réglage :

> **Paramètres Android → Applications → Let's Play → Autorisations →
> Microphone et Caméra → Autoriser**, puis rouvrir l'appel.

(Désinstaller/réinstaller ne remet PAS les autorisations à zéro : elles
suivent l'application tant qu'elle n'est pas désinstallée. Passer par les
réglages système est le seul chemin.)

### L'appel vidéo reste sans image (écran noir, le son passe)

1. **Mettre à jour l'APK (1.0.2 ou plus)** : avant 1.0.2, la WebView exigeait
   un geste pour chaque lecture de média — l'image de l'ami, qui arrive après
   le clic « Répondre », ne démarrait jamais. Le site rejoue aussi la lecture
   tout seul (gestes, métadonnées, pistes qui se débloquent), mais l'APK à
   jour reste la meilleure réponse.
2. **Vérifier la permission Caméra** (voir ci-dessus) : si la caméra est
   refusée au niveau Android, l'appel continue en audio — le site l'affiche
   désormais noir sur blanc (« Caméra indisponible — l'appel continue en
   audio, sans image ») au lieu de laisser un écran vide.
3. **Caméra occupée** : une autre application qui garde la caméra (visio,
   appareil photo en arrière-plan) empêche la capture — fermer l'autre app.
4. Les deux joueurs doivent être sur le **site à jour** (l'APK affiche le site
   en ligne : tirer-rafraîchir suffit côté site) ; pour tester, deux comptes
   amis, un téléphone + un ordinateur, appel vidéo depuis la discussion.

### L'appel vocal reste silencieux (le chrono tourne, rien ne s'entend)

1. **Le son sort de l'écouteur, pas du haut-parleur** : c'est le routage
   Android par défaut d'un appel vocal — l'app bascule en haut-parleur dès
   que le site signale l'appel (`LetsPlayAndroid.setCallAudio`, APK 1.0.2) ;
   vérifier le volume d'appel (boutons volume pendant l'appel).
2. **Site pas à jour** : l'ancienne version ne branchait le flux distant sur
   aucun élément média en appel vocal — tirer-rafraîchir dans l'app.

### Rien ne passe du tout (ni son ni image) en 4G/5G

Sans relais TURN, les connexions pair-à-pair échouent derrière certains NAT
d'opérateur — et là, ni son ni image. Côté serveur : configurer
`VITE_TURN_URL` (voir le README principal, section « Serveur TURN »).

## Construire l'APK

Automatiquement : chaque push touchant `android/**` déclenche le workflow
**« APK Android »** (`.github/workflows/android-apk.yml`), qui publie
l'artefact `lets-play-apk` (onglet Actions du repo). Lancement manuel :
Actions → APK Android → *Run workflow*.

En local (JDK 17+, SDK Android 35, Gradle 8.10+) :

```bash
gradle -p android assembleRelease
# → android/app/build/outputs/apk/release/lets-play-release.apk
```

## Signature

Les clés ne sont **jamais** dans ce dépôt, qui est public. Elles vivent dans deux
secrets GitHub (`Settings → Secrets and variables → Actions`) :

- `ANDROID_KEYSTORE_B64` : le magasin PKCS12 encodé en base64 ;
- `ANDROID_KEYSTORE_PASSWORD` : son mot de passe.

Sans eux, le workflow « APK Android » s'arrête avant de compiler ; la dernière APK
publiée reste en ligne. **Garder une copie du magasin et du mot de passe hors de
GitHub** : sans eux, plus aucune mise à jour ne s'installe par-dessus l'existante.

### Pourquoi deux clés

Jusqu'au 27 décembre 2026, la clé `letsplay` et son mot de passe étaient publiés
ici. Les retirer ne suffit pas : ils restent dans l'historique git. Une seconde
clé, `letsplay-2026`, la remplace par une rotation (APK Signature Scheme v3) :

| Téléphone | Clé acceptée | Effet |
| --- | --- | --- |
| Android 9 et plus | `letsplay-2026`, une fois la mise à jour installée | l'ancienne clé ne permet plus de mettre à jour l'application |
| Android 6 à 8 | `letsplay` | la rotation n'existe pas sur ces versions : le risque demeure |

Le magasin doit garder **les deux** clés : l'ancienne sert encore à prouver la
lignée et à signer pour Android 6 à 8.

Pour le Play Store un jour : générer un `.aab` (`bundleRelease`), la clé
ci-dessus sert de clé d'upload.

## Monter en version

Rien à faire à la main : la CI calcule le numéro avant de compiler
(`.github/workflows/android-apk.yml`, étape « Version dérivée du build »).

- `versionCode` = max(plancher écrit dans `app/build.gradle`, nombre de commits) ;
- `versionName` = `1.0.<versionCode>`.

Pourquoi : un `versionCode` figé empêchait Android d'installer une APK
reconstruite par-dessus l'ancienne (« Application non installée »), et le
numéro affiché ne disait plus rien du contenu. Le plancher du fichier ne sert
qu'aux builds hors CI.

## Écran noir : le moteur d'affichage du téléphone

L'app est une **WebView** : elle utilise le moteur `Android System WebView` du
téléphone, qui se met à jour par le Play Store — séparément de Chrome, et
parfois gelé par le fabricant. Un moteur ancien ne sait pas lire le bundle
compilé : rien ne s'exécute, et l'écran reste noir.

Trois garde-fous, posés après l'incident du 29 octobre 2026 (Chrome affichait
le site, l'app non, sur le même téléphone) :

1. `vite.config.js` fixe un plancher de syntaxe (`build.target`, Chrome 80) au
   lieu de laisser Vite viser son « baseline » de l'année ;
2. `src/lib/navigateursAnciens.js` comble les API récentes utilisées par le
   jeu (`Object.hasOwn`, `Array.prototype.at`, `structuredClone`,
   `randomUUID`) ;
3. `index.html` affiche une **amorce** dès le HTML, puis un **panneau de
   secours** qui nomme le moteur (version demandée à l'app par
   `LetsPlayAndroid.webViewVersion()`), les fonctions manquantes et le message
   d'erreur — au lieu d'un rectangle noir.

Si un joueur signale un écran noir : lui faire ouvrir le Play Store, mettre à
jour « Android System WebView » et Chrome. Le panneau de secours affiche la
version exacte, ce qui tranche en une capture d'écran.

## Générer les icônes

Les PNG de `app/src/main/res/mipmap-*` sont dérivés de
`public/Logo Let's Play.png` :

```bash
npm install sharp   # une seule fois
node android/icongen.mjs "public/Logo Let's Play.png" android/app/src/main/res
```

## Récupérer l'APK compilée

Deux canaux, mis à jour à chaque build :

1. **Release GitHub** — page <https://github.com/SalimB-source/Let-s-Play/releases/tag/apk>
   (fichier `lets-play-v*.apk`, lien permanent à partager) ;
2. **La branche** — `android/dist/lets-play-latest.apk`, committée par le robot.
