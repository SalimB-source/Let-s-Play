# Visuels éditoriaux Let’s Play

Les sources et exports Instagram conservés sont regroupés dans
`assets/social/instagram/`. Les rendus quotidiens restent dans `visuels/social/`
(ignoré par Git). Voir le [guide de rangement](../../assets/README.md).

## Édition du 22.12.2026 — quatre actus

Scripts datés de la journée : `make_social_3_actus_1222.py` et
`make_social_actu_slides_1222.py`, plus `make_bands_1222.py` qui dessine les
quatre bandeaux sans texte des fonds sociaux (1600 × 900) :

- `band-1222-stalker` — ciel d'Émission, treillis du radar, herbes de la Zone ;
- `band-1222-xbox` — tuiles d'accueil, halo vert, badges en orbite ;
- `band-1222-onepiece` — ciel bleu, nuages, île lointaine, voile rouge ;
- `band-1222-windows` — vitres bleues, points braille, ondes sonores.

Les visuels officiels (PlayStation Blog, Xbox Wire, Toei, blog Windows Insider)
ne sont pas téléchargeables depuis l'atelier : les bandeaux sont des
illustrations éditoriales originales, sans titre incrusté.

Le récapitulatif produit `2026-12-22-quatre-actus-{fr,en,ar}.png` — S.T.A.L.K.E.R. 2
mods PS5 · Xbox bilan 2026 · One Piece Film God Valley · Windows 11 build 28120.

Les slides — `2026-12-22-slide-1-gaming`, `-2-gaming2`, `-3-cinema`,
`-4-tech` — reprennent les faits de `src/news/daily/2026-12-22.js` et de ses
traductions.

```bash
.venv-visuels/bin/python scripts/visuels/make_bands_1222.py
.venv-visuels/bin/python scripts/visuels/make_social_3_actus_1222.py
.venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1222.py
```

## Édition du 21.12.2026 — quatre actus

Scripts datés de la journée : `make_social_3_actus_1221.py` et
`make_social_actu_slides_1221.py`, plus `make_bands_1221.py` qui dessine les
quatre bandeaux sans texte des fonds sociaux (1600 × 900) :

- `band-1221-wuthering` — crête de Buffalo, dunes de Sierra, météores violets ;
- `band-1221-raft` — cloche de plongée, rayons sous-marins, colonnes englouties ;
- `band-1221-untold` — gradins, pelouse, projecteurs d'un Super Bowl XLII ;
- `band-1221-anthropic` — courbe de graphe verrouillée, jetons de données.

Aucun visuel d'éditeur n'est utilisable pour ces quatre sujets (version 4.0 de
Wuthering Waves, extension The Deep, documentaire Untold: One Giant Upset,
blocage pré-entraînement d'Anthropic) : les bandeaux sont des illustrations
éditoriales originales, sans titre incrusté — le texte vient du script social.

Le récapitulatif produit `2026-12-21-quatre-actus-{fr,en,ar}.png` — Wuthering
Waves 4.0 · Raft The Deep · Untold: One Giant Upset · Anthropic pré-entraînement.
Quatre blocs de 176 px, écart de 8 px, comme le 20.12.

Les slides — `2026-12-21-slide-1-gaming`, `-2-gaming2`, `-3-cinema`,
`-4-tech` — reprennent les faits de `src/news/daily/2026-12-21.js` et de ses
traductions. En arabe, les énumérations restent en `A · B · C`.

```bash
.venv-visuels/bin/python scripts/visuels/make_bands_1221.py
.venv-visuels/bin/python scripts/visuels/make_social_3_actus_1221.py
.venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1221.py
```

## Édition du 20.12.2026 — quatre actus

Scripts datés de la journée : `make_social_3_actus_1220.py` et
`make_social_actu_slides_1220.py`, plus `make_bands_1220.py` qui dessine les
quatre bandeaux sans texte des fonds sociaux (1600 × 900) :

- `band-1220-xbox` — calendrier de tuiles, anneau vert, lignes de grille ;
- `band-1220-gamepass` — coche dans un cercle, tuiles de DLC ;
- `band-1220-raygunn` — ville Art déco, projecteur, silhouette de détective ;
- `band-1220-muse` — réseau de nœuds, grille, halos violet et vert.

Aucun visuel d'éditeur n'est utilisable pour ces quatre sujets (calendrier
Xbox Wire, DLC Bethesda, Ray Gunn, Muse Glimmer 1.5) : les bandeaux sont des
illustrations éditoriales originales, sans titre incrusté — le texte vient du
script social, comme pour les éditions du 12 et 13.12.

Le récapitulatif produit `2026-12-20-quatre-actus-{fr,en,ar}.png` — Xbox
sorties du 21 au 25 · Game Pass six DLC Bethesda · Ray Gunn · Muse Glimmer
1.5. Quatre blocs de 176 px, écart de 8 px (le gabarit à cinq blocs du 1213
passait à 134 px).

Les slides — `2026-12-20-slide-1-gaming`, `-2-gaming2`, `-3-cinema`,
`-4-tech` — reprennent les faits de `src/news/daily/2026-12-20.js` et de ses
traductions. En arabe, les énumérations restent en `A · B · C` (jamais de
« و » collé à un nom latin).

```bash
.venv-visuels/bin/python scripts/visuels/make_bands_1220.py
.venv-visuels/bin/python scripts/visuels/make_social_3_actus_1220.py
.venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1220.py
```

## Récapitulatif social — les trois actus du 27.11.2026 (FR / EN / AR)

`make_social_3_actus.py` produit **trois images 1080 × 1350 (4:5)** des trois
actus de l’édition du 27 novembre 2026 (Cherry Time / Neuralink / *Quasimodo*),
dans la charte violette de Let’s Play (`#4F3494`, jaune `#f7d900`, vert acide
`#e7fd52`) :

- `visuels/social/2026-11-27-trois-actus-fr.png` — français
- `visuels/social/2026-11-27-trois-actus-en.png` — anglais
- `visuels/social/2026-11-27-trois-actus-ar.png` — arabe, mise en page de droite
  à gauche (logo à droite, barre jaune à droite, texte composé via HarfBuzz)

Chaque actu porte un **bandeau illustré** derrière son texte : vignette
recadrée, assombrie, voilée vers le violet du fond et légèrement floutée, puis
effacée en dégradé du côté du texte pour laisser les titres nets. Les vignettes
sont dans `scripts/visuels/assets/` (© Team Cherry, © Neuralink, © Netflix) ;
si l’une manque, le bloc retombe sur le fond uni.

```bash
python3 -m pip install -r scripts/visuels/requirements.txt
python3 scripts/visuels/make_social_3_actus.py              # les trois langues
python3 scripts/visuels/make_social_3_actus.py --lang ar    # une seule
python3 scripts/visuels/make_social_3_actus.py --out /tmp
```

Les textes sont figés dans le script : une image datée ne se régénère pas
depuis les données du site.

## Slides « une actu, une image » — 27.11.2026

`make_social_actu_slides.py` produit **neuf slides 1080 × 1350 (4:5)**, trois
actus × trois langues, pour accompagner (ou remplacer) le récapitulatif :

- `visuels/social/2026-11-27-slide-1-gaming-{fr,en,ar}.png` — Cherry Time
- `visuels/social/2026-11-27-slide-2-tech-{fr,en,ar}.png` — Neuralink
- `visuels/social/2026-11-27-slide-3-cinema-{fr,en,ar}.png` — Quasimodo

Chaque slide : vignette de l’actu en haut (assombrie, fondue vers le violet),
rubrique + titre, une accroche, **trois points clés numérotés** et la source
officielle en pied. Les faits reprennent l’édition publiée et ses traductions.
La version arabe est en RTL (texte composé en Tajawal via HarfBuzz).

```bash
python3 scripts/visuels/make_social_actu_slides.py                # les neuf
python3 scripts/visuels/make_social_actu_slides.py --lang fr      # trois
python3 scripts/visuels/make_social_actu_slides.py --slug tech    # une actu
```

Ordre de carrousel conseillé : récapitulatif, puis slide 1 → 2 → 3.

## Édition du 13.12.2026 — cinq actus

Scripts datés de la journée : `make_social_3_actus_1213.py`,
`make_social_actu_slides_1213.py`, plus deux outils propres à cette édition :

- `make_news_1213.py` produit les **cinq visuels d’article** (1600 × 900) et
  leur SVG de repli dans `public/news/2026-12-13/` — cette édition n’a aucun
  visuel d’éditeur utilisable, les cartes sont donc éditoriales, et le crédit
  des articles le dit ;
- `make_bands_1213.py` dessine quatre **bandeaux sans texte** (1600 × 900) dans
  `assets/` — `band-1213-pgc`, `-silver`, `-tantara`, `-astra` — pour les fonds
  des visuels sociaux. Comme pour Gemini le 10.12, la règle est de ne jamais
  incruster un titre dans un bandeau réutilisé : le texte vient du script
  social. Le cinquième sujet (Game Awards) réutilise `gaming-tga.jpg`.

Le récapitulatif produit `2026-12-13-cinq-actus-{fr,en,ar}.png` — PUBG PGC ·
The Game Awards · Silver Palace · Tantara · GPT-6.3 Astra. Le gabarit reste
celui du 10.12 (bandeaux de 134 px, écart de 8 px), les cinq résumés tiennent
sur deux lignes.

Les slides — `2026-12-13-slide-1-gaming`, `-2-gaming2`, `-3-gaming3`,
`-4-cinema`, `-5-tech` — reprennent les faits de `src/news/daily/2026-12-13.js`
et de ses traductions. Deux points d’écriture, hérités du 10.12 :

- en arabe, aucun « و » collé à un nom latin (fonte Tajawal) : les énumérations
  s’écrivent `A · B · C` ;
- les sujets sans visuel d’éditeur (PGC, Silver Palace, Tantara, Astra) sont
  illustrés par les bandeaux maison, jamais par une capture présentée comme une
  démonstration.

```bash
.venv-visuels/bin/python scripts/visuels/make_news_1213.py
.venv-visuels/bin/python scripts/visuels/make_bands_1213.py
.venv-visuels/bin/python scripts/visuels/make_social_3_actus_1213.py
.venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1213.py
```

## Édition du 10.12.2026 — cinq actus

Scripts datés de la journée : `make_social_3_actus_1210.py` et
`make_social_actu_slides_1210.py` (le reste de l’atelier ne bouge pas).

Le récapitulatif produit `2026-12-10-cinq-actus-{fr,en,ar}.png` — Professor
Layton · Stage Tour · The Game Awards · JonBenét Ramsey · Gemini. Cinq blocs
obligent à resserrer le gabarit : bandeaux de **134 px** (au lieu de 166) avec
8 px d’écart, titres d’actu à 32 px en latin et 30 px en arabe, résumés à 20 px ;
le dernier bloc finit à 1 184 px, sous le filet du pied de page (1 216 px).

Les slides — `2026-12-10-slide-1-gaming`, `-2-gaming2`, `-3-gaming3`,
`-4-cinema`, `-5-tech` — reprennent les faits de
`src/news/daily/2026-12-10.js`. Deux détails de fabrication :

- le visuel de l’actu tech est une **illustration éditoriale** (pas de capture
  Google) ; le bandeau du slide utilise `assets/tech-gemini-band.jpg`, une
  version **sans texte** du même motif, pour éviter la superposition avec le
  titre du slide ;
- en arabe, pas de « و » collé à un nom latin (fonte Tajawal) : les énumérations
  s’écrivent `A · B · C`.

```bash
.venv-visuels/bin/python scripts/visuels/make_social_3_actus_1210.py
.venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1210.py
```

## Édition du 09.12.2026 — quatre actus

Les scripts de la journée sont datés : `make_social_3_actus_1209.py` et
`make_social_actu_slides_1209.py`. Le reste de l’atelier ne bouge pas.

Le récapitulatif produit trois images `2026-12-09-quatre-actus-{fr,en,ar}.png`
(Riders Republic · Arkheron · Maxton Hall · Anthropic). Les slides —
`2026-12-09-slide-1-gaming`, `-2-gaming2`, `-3-cinema`, `-4-tech` — suivent la
même charte, trois langues chacune, et reprennent les faits des articles
(`src/news/daily/2026-12-09.js`) : dates de fermeture d’Arkheron, calendrier de
Maxton Hall, seuil de 0,006 % cité par Anthropic.

```bash
.venv-visuels/bin/python scripts/visuels/make_social_3_actus_1209.py
.venv-visuels/bin/python scripts/visuels/make_social_actu_slides_1209.py
```

## Édition du 29.11.2026 — trois actus

Deux scripts datés reprennent le gabarit du 27.11 (aucun numéro, puces en
losanges, fond violet `#4F3494`, sources officielles seules en pied). Le choix
éditorial arrêté pour cette édition : **seules les trois actus ajoutées le
29.11** apparaissent dans les visuels — les actus de la même édition dont la
source est antérieure (Silksong, Anthropic, *14TH*, Algeria Game Awards) restent
sur le site mais sortent des images. D’où **trois blocs** dans le récapitulatif
et **trois slides** :

- `make_social_3_actus_1129.py` → `visuels/social/2026-11-29-trois-actus-{fr,en,ar}.png`
- `make_social_actu_slides_1129.py` → `visuels/social/2026-11-29-slide-{1-gaming,
  2-skate,3-alien}-{fr,en,ar}.png`

> Le « Le saviez-vous ? » sur la police du logo GTA n'est **pas** une slide de
> cette édition : c'est un visuel autonome, voir la section dédiée plus bas.

Vignettes : jaquette officielle de GTA VI (© Rockstar Games), capture de San
Vansterdam (© EA / Full Circle) et capture pré-alpha d’Alien: Isolation 2
(© 20th Century Studios / SEGA). Crédits détaillés dans `assets/CREDITS.txt`.

Deux règles de composition apprises sur cette édition :

- **corps arabe** : pas de virgule décimale (« 3,79 » s’affiche « 79,3 » avec le
  moteur bidi) — on écrit `3.79`, ou mieux un chiffre rond ;
- **pied de page** : plusieurs domaines ne tiennent pas sur une ligne en arabe ;
  le script compose le pied par segments mesurés, sur deux lignes alignées.

```bash
python3 scripts/visuels/make_social_3_actus_1129.py
python3 scripts/visuels/make_social_actu_slides_1129.py
python3 scripts/visuels/make_social_actu_slides_1129.py --lang ar --slug alien
```

Les trois actus retenues : les ventes de **GTA VI** (chiffres officiels du
20 novembre face à l’estimation tierce de 53 millions), la **fin des saisons de
skate.** (1er décembre, 0.33.1) et **Alien: Isolation 2** (Kurosaki, pré-alpha).
Chaque bandeau porte une image en rapport direct avec le sujet :

Le fond violet n’est plus uni : il est hachuré de **fines diagonales à 45°**,
à peine plus claires que le violet de la charte (trait de 3 px tous les 44 px,
plus un trait d’accent tous les cinq traits). La trame est décalée d’un visuel à
l’autre (`fond(graine)`) et reste assez légère pour ne jamais gêner la lecture.

- gaming (GTA VI) — jaquette officielle du jeu (© Rockstar Games) ;
- gaming (skate.) — capture officielle du skatepark de San Vansterdam
  (© EA / Full Circle) ;
- gaming (Alien) — capture pré-alpha d’Alien: Isolation 2, mention
  « PRE-ALPHA CAPTURE » d’origine (© 20th Century Studios / SEGA).

Les trois visuels sont repris avec crédit dans `assets/CREDITS.txt` ; ils ne
sont pas publiés sur le site.

## Édition du 30.11.2026 — trois actus

Même gabarit que le 29.11, avec deux scripts datés de plus (lundi 30) :

- `make_social_3_actus_1130.py` → `visuels/social/2026-11-30-trois-actus-{fr,en,ar}.png`
- `make_social_actu_slides_1130.py` → `visuels/social/2026-11-30-slide-{1-gaming,2-cinema,3-tech}-{fr,en,ar}.png`

Les trois actus du jour :

- **gaming** — *Warhammer 40 000: Dawn of War IV* : la Commander Edition ouvre
  le jeu le 30 novembre, trois jours avant la sortie du 3 décembre sur PC
  (source : billet « Global Release Times » de Deep Silver, 24.11.2026) ;
- **cinéma** — *The Super Mario Galaxy Movie* quitte Peacock et arrive sur
  Netflix le 30 novembre (source : fiche Netflix du film, 30.11.2026) ;
- **tech** — le Cryptography Incident Review Group ouvre cirg.org : 21
  cryptographes, une mission, aucune déclaration publiée (source : cirg.org,
  consulté le 30.11.2026).

Vignettes : visuel officiel de Dawn of War IV (© Games Workshop / Deep Silver) et
haut de l'affiche de *The Super Mario Galaxy Movie* (© Nintendo / Illumination).
Le bloc tech n'a **pas** de vignette : la source est une page de texte, et un
texte ne fait pas un bandeau — le bloc retombe sur le fond uni, comme le prévoit
le gabarit. Crédits dans `assets/CREDITS.txt`.

Trois corrections apportées au gabarit sur cette édition :

- **le titre remonte quand il n'y a pas de vignette** : une bande illustrée vide
  de 520 px laissait un trou au-dessus du texte ;
- **les points clés sont mesurés avant d'être dessinés** : la taille descend de
  27 à 21 px jusqu'à ce que les trois points tiennent au-dessus du pied (en 27 px
  fixes, le troisième point passait sous le filet) ; l'air restant est réparti
  entre les points ;
- **pas de « و » entre deux noms latins** en arabe : le waw isolé se lit comme
  une lettre parasite au milieu d'un mot latin (« Jack Blackg »). On reformule en
  arabe plutôt que d'empiler des noms propres.

```bash
python3 scripts/visuels/make_social_3_actus_1130.py
python3 scripts/visuels/make_social_actu_slides_1130.py
python3 scripts/visuels/make_social_actu_slides_1130.py --lang ar --slug tech
```

## « La discussion de Lucia » — la conversation seule (humour)

Visuel d'humour **réduit à la discussion** : plein cadre, comme une capture
d'écran de messagerie, sans titre ni portrait en bandeau. **Style messenger** :
fond blanc, **bulles de Jason en bleu** (à gauche) et **bulles de Lucia en
rose** (à droite), **très arrondies** — une bulle d'une ligne est une pilule,
une bulle de plusieurs lignes garde des coins pleins (rayon 48 plafonné) avec
un bec discret côté émetteur (`scripts/visuels/bulles.py`).
En v12, le module `bulles.py` porte aussi les **dégradés**, les **ombres
portées**, la pastille de présence, les horodatages et une barre de saisie
« Message… » avec bouton d'envoi rose : le visuel ressemble à une vraie
conversation, plus à un empilement de rectangles. **Lucia** (capture
in-game officielle de GTA VI, © Rockstar Games) demande à **Jason** de passer
au marché : semoule, hmiss, coriandre de la chorba, huile d'olive de Kabylie,
dattes Deglet Nour, sardines fraîches. Plus de total ni de ligne de
livraison : le visuel s'arrête aux bulles, seul le crédit reste en pied. Jason répond qu'ils sont à Vice City, à 7 000 km de
Bab El Oued ; elle insiste : « prends l'avion alors, et ramène le msemen ».

```bash
python3 scripts/visuels/make_lucia_liste_courses.py            # FR, EN, AR
python3 scripts/visuels/make_lucia_liste_courses.py --lang ar  # arabe seul
python3 scripts/visuels/make_lucia_liste_courses.py --out /tmp
```

- `visuels/social/lucia-discussion-v12-messenger-{fr,en,dz}.png` (1080 × 1350)
- seul élément visuel hors texte : l'avatar rond de Lucia dans l'en-tête
  (recadré sur son visage). Les bulles de Lucia sont à droite en FR/EN, à
  gauche en arabe (tout le reste passe en RTL).
- la conversation est **mesurée avant d'être dessinée** : le corps de police
  monte jusqu'à ce que les quatre bulles remplissent l'écran, l'espace libre
  est réparti entre elles. Rien n'est coupé.
- pas d'emoji (aucune fonte à couleur dans l'image) : le gag passe par les
  mots. Les prix sont un décor, pas une donnée.
- **troisième langue : derja algérienne en lettres latines** (`-dz`), pas en
  graphie arabe — donc lecture de gauche à droite, `3` = ع, `7` = ح, `9` = ق :
  « Djouz lel marché, n7taj : » … « 7na f Vice City. Bab El Oued
  3la 7 alaf kilomitr mn hna. » … « Khoud tayara idhan. W jib m3ak l msemen. »
  Plus aucune ligne de total ni de livraison.

### Variante : la discussion dans le téléphone

`make_lucia_telephone.py` reprend la même conversation et l'**incruste dans
l'écran du smartphone** de la capture in-game jointe par le lecteur (une main,
Vice City, « Reminders · 6 Notifications »). L'écran est repeint en messagerie,
puis plaqué dans le quadrilatère de la vitre (`Image.transform` en perspective),
avec un reflet oblique et un léger flou pour se fondre dans la photo.

```bash
python3 scripts/visuels/make_lucia_telephone.py            # FR, EN, AR
python3 scripts/visuels/make_lucia_telephone.py --lang ar  # arabe seul
```

- `visuels/social/lucia-discussion-v12-telephone-{fr,en,dz}.png` (1080 × 1350)
- même palette messenger et mêmes bulles arrondies que la version plein cadre :
  bulles bleues de Jason, bulles roses de Lucia, fond de conversation blanc.
- le combiné, la main et les boutons de la capture restent visibles : le gag
  est dans l'écran, pas dans un bandeau.
- crédit sur deux lignes en pied, sur un voile sombre dégradé : les libellés
  « REMINDERS / SELECT / EXIT » occupent le coin droit.

## « Le saviez-vous ? » — la police du logo GTA (visuel autonome)

`make_saviez_vous_gta_police.py` produit **un visuel à part**, sans lien avec le
post des actus du 29.11 : **une seule phrase**, pas de liste, pas de puces.

- `visuels/social/saviez-vous-gta-pricedown-fr.png` (1080 × 1350)
- `visuels/social/saviez-vous-gta-pricedown-en.png`
- `visuels/social/saviez-vous-gta-pricedown-ar.png` (RTL, HarfBuzz)

```bash
python3 scripts/visuels/make_saviez_vous_gta_police.py            # les trois
python3 scripts/visuels/make_saviez_vous_gta_police.py --lang ar  # une seule
```

Composition : barre jaune, logo, kicker `LE SAVIEZ-VOUS ?` / `هل تعلم؟`, puis le
lettrage officiel « grand theft auto » (jaquette `gaming-gta-6-cover.jpg`,
© Rockstar Games, assombrie et fondue vers le violet), et sous lui **la phrase**,
en gros corps, avec `Pricedown` mis en avant en Anton jaune. Une note d’une
ligne et la signature `LET’S PLAY · TYPODERMICFONTS.COM` ferment la carte.

La phrase, seule : *le logo de Grand Theft Auto n’utilise pas une police maison,
mais Pricedown — née du générique de « The Price Is Right »*. La note rappelle
Ray Larabie (Typodermic) et l’usage depuis GTA III en 2001. Aucune mention de
licence, et la fonte n’est pas embarquée (son usage en webfont ou dans un jeu
est payant) : `Pricedown` est écrit en Anton, le lettrage officiel se charge de
montrer la fonte.

Règles bidi : pas de virgule décimale ; le latin se lit **toujours de gauche à
droite** — les segments latins sont regroupés (`The Price Is Right` d'un seul
tenant) et posés lettre à lettre par PIL, jamais renversés par le moteur arabe
(voir `arabic_text.runs()`).

## The Game Awards 2026 — les nommés au jeu de l’année

Les six PNG **1080 × 1350 px (4:5)** et leur archive ZIP se trouvent dans
`visuels/tga-2026/`, hors du site publié. Les numéros indiquent l’ordre du
carrousel, pas un classement.

Pour les réexporter à partir des six affiches fournies (PNG de 1744 × 982 px,
`tga-vote-game-of-the-year.png` et ses variantes numérotées de ` (1)` à ` (5)`) :

```bash
python3 -m pip install -r scripts/visuels/requirements.txt
python3 scripts/visuels/make_tga_2026_portraits.py /chemin/vers/les/affiches
```

Le script recadre les illustrations sans les étirer, conserve les crédits des
cartes sources et utilise le logo transparent `public/lets-play-logo.png`.
Les polices sont celles de l’atelier visuel et du lettrage Let’s Talk, déjà
embarquées. L’option `--out` permet de choisir un autre dossier de sortie.

### Couverture du carrousel et miniatures

`00-couverture-les-6-nommes.png` (1080 × 1350) est une couverture facultative,
à part des six cartes numérotées. Le ZIP commence par Grand Theft Auto VI (`01/06`).
Le sous-dossier `miniatures/` contient les versions JPEG 540 × 675 de la
couverture et de la première carte. Ces fichiers se
régénèrent à partir des six cartes, sans les pièces jointes d’origine et sans
modifier le ZIP des nommés :

```bash
python3 scripts/visuels/make_tga_2026_cover.py
```

### Édition anglaise

```bash
python3 scripts/visuels/make_tga_2026_portraits.py /chemin/vers/les/affiches --lang en
python3 scripts/visuels/make_tga_2026_cover.py --lang en --bundle
```

L’édition anglaise est exportée séparément dans `visuels/tga-2026/en/` ;
les fichiers français restent inchangés. Le ZIP `lets-play-game-awards-2026-4x5-en.zip`
contient les six cartes numérotées à sa racine, de GTA VI à Zelda. L’option
`--bundle` y ajoute la couverture et les deux miniatures dans `extras/`, sans
intercaler de fichier entre les six nommés. Les métadonnées des PNG sont
également dans la langue de l’édition.

## Kojima Productions → Xbox

Le script `make_kojima_xbox_visual.py` génère deux déclinaisons éditoriales :

- `public/kojima-xbox-news.jpg` — 1920 × 1080, format 16:9 ;
- `public/kojima-xbox-news-square.jpg` — 1080 × 1080, format carré/social.

Les deux rendus utilisent la vraie photo de Hideo Kojima et Asha Sharma prise
chez Kojima Productions le 14 septembre 2026. La provenance détaillée est
consignée dans `public/news-sources/CREDITS.txt`.

### Régénérer

```bash
python3 -m pip install -r scripts/visuels/requirements.txt
python3 scripts/visuels/make_kojima_xbox_visual.py
```

Les fontes sont embarquées localement afin que le rendu reste déterministe.

## Carte Instagram — test de Modern Warfare 4 (arabe)

`make_mw4_review_ar.py` produit `assets/social/instagram/cod-mw4-test-arabe.png` : visuel
officiel de campagne en haut, logo Let’s Play, panneau arrondi avec la note à
gauche et cinq lignes de résumé en arabe à droite.

Pillow de cet environnement n’est pas compilé avec libraqm : ni `direction` ni
`language` ne sont acceptés. La composition arabe passe donc par HarfBuzz, qui
fournit les glyphes liés, leurs positions et les marques de base, puis FreeType
dessine chaque glyphe. D’où :

```bash
python3 -m venv .venv
.venv/bin/pip install -r scripts/visuels/requirements.txt uharfbuzz freetype-py
.venv/bin/python scripts/visuels/make_mw4_review_ar.py
```

`arabic_text.py` expose la classe `ArabicText` (`draw`, `width`, `wrap`) et sert
de point de départ pour toute carte en arabe de l’atelier.

Le key art utilisé est `assets/social/instagram/assets/mw4-keyart.png` (voir le fichier
`CREDITS.txt` du même dossier). Le visuel est recadré, le panneau se dimensionne
sur les cinq lignes de texte, et la carte laisse une marge basse constante.

## Trevor (GTA V) vs Jason (GTA VI) — carte Instagram 4:5, en arabe

`make_gta_trevor_jason_45.py` compose une comparaison entre Trevor Philips
(*GTA V*, 2013) et Jason Duval (*GTA VI*, 19 novembre 2026) : décor de Vice City
(clé d'art officielle — ponton, palmiers, skyline au coucher de soleil), Trevor
détouré au premier plan, quatre axes de comparaison en vis-à-vis. Tout le texte
est en **arabe** (sens droite → gauche), composé avec HarfBuzz via
`arabic_text.py` ; seuls les nombres et « GTA VI » restent en caractères latins.

```bash
python3 -m pip install -r scripts/visuels/requirements.txt
python3 scripts/visuels/make_gta_trevor_jason_45.py            # → assets/social/instagram/gta-trevor-jason/
python3 scripts/visuels/make_gta_trevor_jason_45.py --out /tmp  # autre dossier
```

Sorties : PNG **1080 × 1350** et JPEG qualité 92, dans
`assets/social/instagram/gta-trevor-jason/`. Les matières premières (rendu détouré de Trevor,
clé d'art du ponton) sont attendues dans `assets/social/instagram/assets/`. Certaines
ne sont pas fournies dans le dépôt : il faut les posséder localement pour régénérer la carte.

## Fiches personnages — Trevor / Jason, en arabe

`make_gta_fiches_45.py` produit **deux** cartes 4:5 de la même série (même
gabarit, même charte) : un « ملف شخصي » par héros, avec rôle, ville, passé,
activité et trait dominant — cinq lignes, en arabe, composées avec HarfBuzz.

Gabarit des visuels maison, repris tel quel : fond violet avec triangles et
étincelles, **logo Let's Play** en haut à gauche, **logo officiel du jeu** en
haut à droite (`assets/social/instagram/assets/gta5-logo.png`, `gta6-logo.webp`), **bandeau
arrondi** pour le titre en crème,
**fenêtre photo** à coins coupés qui occupe le centre, lignes de données sur le
violet avec étiquettes jaunes, et **bandeau jaune** pleine largeur
« شاركنا رأيك في التعليقات » en pied.

Illustrations : artwork officiel de Trevor à Sandy Shores
(`assets/social/instagram/assets/gta5-trevor-artwork.jpg`) et capture officielle de Jason sur
sa moto à Vice City (`assets/social/instagram/assets/gta6-jason-artwork.jpg`), recadrées sur
le visage. Les fichiers sont exclus du dépôt, le script seul suffit à régénérer
les cartes.

```bash
python3 scripts/visuels/make_gta_fiches_45.py             # → assets/social/instagram/fiches-personnages/
python3 scripts/visuels/make_gta_fiches_45.py --out /tmp  # autre dossier
```

Sorties : `fiche-trevor-ar-1080x1350.png/.jpg` et
`fiche-jason-ar-1080x1350.png/.jpg`.

## Visuel duo — Trevor et Jason côte à côte, en arabe

`make_gta_duo_45.py` réunit les deux héros sur **une seule** carte 4:5, dans le
même gabarit promo : deux fenêtres photo à coins coupés (Trevor à gauche, 2013 ;
Jason à droite, 2026) recadrées sur le visage, bas de photo fondu dans l'encre,
nom et jeu posés dans chaque fenêtre, deux colonnes
de données séparées par un filet, bandeau-titre « من هو الأقرب إليك؟ » et pied
jaune « شاركنا اختيارك في التعليقات ».

```bash
python3 scripts/visuels/make_gta_duo_45.py             # → assets/social/instagram/gta-trevor-jason/
python3 scripts/visuels/make_gta_duo_45.py --out /tmp  # autre dossier
```

Sortie : `gta-trevor-jason-duo-ar-1080x1350.png/.jpg`.

## Affiche Trevor + Jason, en arabe

`make_gta_vs_45.py` compose **une** affiche 4:5 réunissant les deux héros : deux
portraits plein cadre reliés par une couture en biais (sans badge ni éclair),
nom et millésime de chaque héros posés sur sa moitié, **tableau comparatif** à
trois colonnes (étiquette centrale, valeur de Trevor, valeur de Jason) et pied
jaune « أيهما تختار؟ اكتب في التعليقات ». En-tête : logo Let's Play à gauche,
**logo GTA VI** en grand à droite.

```bash
python3 scripts/visuels/make_gta_vs_45.py             # → assets/social/instagram/gta-trevor-jason/
python3 scripts/visuels/make_gta_vs_45.py --out /tmp  # autre dossier
```

Sortie : `gta-trevor-jason-poster-ar-1080x1350.png/.jpg`.

## Affiche « changement de météo » — Jason et Lucia, en arabe

`make_gta_storm_45.py` compose une affiche 4:5 : illustration de Jason et Lucia
sur une moto, **en plein jour**, un cyclone soudain dans leur dos à Vice City.
L'image est montrée **entière** dans une fenêtre 16:9 à coins coupés (aucun
recadrage ne coupe les visages), suivie de la question arabe
« ما أكثر تغيّر مفاجئ في الطقس أذهلك؟ », d'une ligne de contexte, de trois
repères factuels et du pied jaune « شاركنا تجربتك في التعليقات ». En-tête :
logo Let's Play + logo GTA VI.

L'illustration (`assets/social/instagram/assets/gta6-fuite-tempete-3d.jpg`, rendu 3D) est **originale**,
dans l'esprit des key arts du jeu : elle est créditée comme telle dans l'affiche
(« رسم توضيحي مستوحى من عالم اللعبة »), pas comme une capture officielle.

```bash
python3 scripts/visuels/make_gta_storm_45.py             # → assets/social/instagram/gta-trevor-jason/
python3 scripts/visuels/make_gta_storm_45.py --out /tmp  # autre dossier
```

Sortie : `gta6-jason-lucia-tempete-ar-1080x1350.png/.jpg`.

## Couverture 4:5 — Jason et Lucia devant la tempête (sans layout)

`make_gta_cover_45.py` exporte l'illustration **seule**, en 4:5 plein cadre :
aucun logo, aucun texte, aucun bandeau. Utile comme cover de carrousel ou comme
base pour un habillage ultérieur.

```bash
python3 scripts/visuels/make_gta_cover_45.py --src dessin   # version dessinée (par défaut : 3d)
python3 scripts/visuels/make_gta_cover_45.py --src 3d
python3 scripts/visuels/make_gta_cover_45.py --focus 0.4    # recadrage plus bas
```

Sorties : `cover-jason-lucia-tempete-1080x1350.png/.jpg` (dessinée) et
`cover-jason-lucia-tempete-3d-1080x1350.png/.jpg` (rendu 3D).

## Montée en 4K d'une cover

`upscale_cover.py` agrandit une cover 4:5 en **2160 × 2700** (sans la déformer),
lisse les grains de compression et renforce les détails (netteté locale, léger
contraste). C'est un agrandissement, pas une régénération : rien n'est ajouté.

```bash
python3 scripts/visuels/upscale_cover.py chemin/vers/cover.jpg --focus 0.30
```

Sortie : `assets/social/instagram/gta-trevor-jason/cover-4k-2160x2700.png/.jpg`.

## Titre arabe sur une cover

`add_cover_title.py` pose le titre arabe et les deux logos sur une cover, sans
layout complet : Tajawal Black, dégradé jaune chaud, contour et relief en encre,
halo sombre et dégradé de lisibilité en bas de l'image ; logo **Let's Play** en
haut à gauche et logo **GTA VI** en haut à droite, sur un dégradé sombre discret
(`--no-logos` pour les retirer, `--logo-h` / `--game-h` pour les tailles). Le logo GTA VI utilisé est
`assets/social/instagram/assets/gta6-logo.png` (emblème « VI » dégradé, fond transparent).

```bash
python3 scripts/visuels/add_cover_title.py assets/social/instagram/gta-trevor-jason/cover-jason-lucia-tempete-3d-4k-2160x2700.png
python3 scripts/visuels/add_cover_title.py cover.png --text "…" --size 190 --bottom 300
```

Sortie : `assets/social/instagram/gta-trevor-jason/cover-titre-4k-2160x2700.png/.jpg`.

## Cover question — « jouer sans la map ? »

Deuxième visuel du même gabarit : question `هل يمكنكم اللعب بدون الخريطة؟`
(« Pouvez-vous jouer sans la carte ? ») sur une illustration 3D originale
(Jason à moto, Lucia carte en main, plein jour à Vice City). Lucia porte un
pull en maille côtelée ivoire (manches retroussées) plutôt que le crop top.
Cadrage serré poitrine, face caméra : Lucia à droite (visage frontal de
référence, queue-de-cheval haute, crêpes dorées, pull maille ivoire), Jason à
gauche, carte dépliée tenue à hauteur de poitrine et inclinée vers l'objectif
pour rester lisible. Le titre est remonté (`--bottom 150 --size 166`) pour ne
pas masquer la carte.

```bash
python3 scripts/visuels/upscale_cover.py assets/social/instagram/assets/gta6-cover-map-3d.jpg \
    --out assets/social/instagram/gta-trevor-jason/cover-map-4k-2160x2700 --focus 0.0
python3 scripts/visuels/add_cover_title.py assets/social/instagram/gta-trevor-jason/cover-map-4k-2160x2700.png \
    --out assets/social/instagram/gta-trevor-jason/cover-map-titre-4k-2160x2700 \
    --text "هل يمكنكم اللعب بدون الخريطة؟" --bottom 150 --size 166
```

Sorties : `cover-map-4k-2160x2700` (image seule) et `cover-map-titre-4k-2160x2700`
(titre + logos), en PNG et JPEG.

Édition du 01.12.2026 — Gears of War: E-Day (saison 2 « Legacy »), Trinity, NVIDIA Nemotron 4
----------------------------------------------------------------------------------------------
Deux scripts dérivés du gabarit du 30.11.2026, mêmes règles (charte violet
`#4F3494`, jaune `#f7d900`, vert acide `#e7fd52`, un losange par point, jamais
de numéro, aucune adresse de site en pied) :

```bash
python3 scripts/visuels/make_social_3_actus_1201.py      # récap 1080 × 1350 FR/EN/AR
python3 scripts/visuels/make_social_actu_slides_1201.py  # 3 slides × 3 langues
```

Sorties dans `visuels/social/` (dossier ignoré par git, comme pour les éditions
précédentes) : `2026-12-01-trois-actus-{fr,en,ar}.png` et
`2026-12-01-slide-{1-gaming,2-cinema,3-tech}-{fr,en,ar}.png`.

Vignettes ajoutées à `scripts/visuels/assets/` : `gaming-gears-e-day-legacy.jpg`,
`cinema-trinity-netflix.jpg`, `tech-nvidia-nemotron-4.jpg` (crédits dans
`CREDITS.txt`). Le visuel NVIDIA étant presque noir, le récapitulatif
l'éclaircit avant de le foncer, sinon le bandeau devient un aplat.

En arabe, le « و » de coordination est toujours isolé par une espace : collé à
un nom latin (« وMicrosoft »), il se lit comme une lettre du mot.

Édition du 02.12.2026 — GTA VI chez TIME, Players' Voice et PS Blog, Rayman Legends Retold, In a Holidaze, CellGemma
------------------------------------------------------------------------------------------------------------------
Deux scripts dérivés du gabarit du 01.12.2026, mêmes règles (charte violet
`#4F3494`, jaune `#f7d900`, vert acide `#e7fd52`, un losange par point, jamais
de numéro, aucune adresse de site en pied) :

```bash
python3 scripts/visuels/make_social_3_actus_1202.py      # récap 1080 × 1350 FR/EN/AR
python3 scripts/visuels/make_social_actu_slides_1202.py  # 3 slides × 3 langues
```

Sorties dans `visuels/social/` (dossier ignoré par git, comme pour les éditions
précédentes) : `2026-12-02-trois-actus-{fr,en,ar}.png` et
`2026-12-02-slide-{1-gaming,2-cinema,3-tech}-{fr,en,ar}.png`.

Vignettes ajoutées à `scripts/visuels/assets/` : `gaming-gta-6-time.jpg`,
`gaming-players-voice.jpg`, `gaming-rayman-retold.jpg`, `cinema-in-a-holidaze.jpg`,
`tech-cellgemma.jpg` (crédits dans `CREDITS.txt`). Le récapitulatif du jour ne
retient que trois actus (classement TIME, Players' Voice, Rayman) : les deux
autres sont couvertes par les slides.

Deux corrections de gabarit apportées ici : l'accroche descend de 14 px sur les
slides, parce que la première puce collait au dernier mot quand l'accroche
tenait en deux lignes ; et le titre du slide tech s'écrit « CELLGEMMA » (neuf
caractères) pour ne pas passer sous le titre principal du visuel Google.
