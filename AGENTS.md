# Instructions pour les contributions

## Direction artistique du Sablier

Pour toute nouvelle illustration du jeu Le Sablier, adopter par défaut une esthétique de dark fantasy inspirée d’Elden Ring et de Dark Souls : ambiance sombre, détails soignés et mise en scène cinématographique. Adapter le sujet, le cadrage et les couleurs à la carte ou à l’élément demandé.

Si l’utilisateur demande explicitement un autre style pour une illustration, sa demande prime sur cette règle. Cette règle ne demande pas de modifier les illustrations existantes.

## Style des effets animés du Sablier

Le tonnerre (`src/games/rpgTonnerre.js` et `src/games/RpgTonnerre.jsx`) est la référence de style de tout nouvel effet animé du jeu, quel que soit l’élément. Sauf demande contraire de l’utilisateur, reprendre ses principes :

- un rendu réaliste et dramatique, peint sur un canvas qui couvre la table : matière irrégulière, halo lumineux, cœur presque blanc ; pas de formes géométriques simples, d’icônes ni de tracés SVG visibles ;
- un effet qui agit sur la table : la scène s’assombrit avant le coup, la lumière éclaire les cartes voisines, le sol garde une trace (fissures, fumée, étincelles) qui s’éteint ;
- une mise en scène en trois temps, attente, impact bref, puis dissipation, calée sur la secousse des cartes touchées ;
- un effet qui part de la carte source et atteint chaque cible réelle, en suivant les cartes si elles bougent ;
- la palette de l’élément : bleu froid pour la foudre, orange pour la braise ;
- le même effet en duel et en Conquête, sur ordinateur et sur téléphone, sans gêner la lecture ni les gestes ;
- aucun effet en mouvement réduit, et jamais plus de trois éclats par seconde.

Cette règle ne demande pas de refaire les effets existants.

## Traduction obligatoire à la publication

Chaque nouvel article doit être traduit intégralement en anglais et en arabe dans le même lot de modifications que sa version française, avant d’être considéré comme prêt à publier. Ne pas différer les traductions à une édition ou une PR ultérieure.

Inclure les métadonnées des cartes (titre, accroche, résumé, catégorie, texte alternatif et temps de lecture), le corps complet et les textes éditoriaux des médias (notes, crédits et mentions d’absence). Utiliser le système existant dans `src/news/localized/{en,ar}` et vérifier que les traductions sont effectivement chargées dans les deux langues. Conserver les faits, dates, réserves et crédits officiels de la version source.

Le repli en français est un mécanisme de secours, pas un état acceptable pour un nouvel article livré. Un build ou un contrôle de rendu réussi ne suffit pas à démontrer que les traductions sont présentes. Signaler explicitement toute traduction manquante et ne pas annoncer l’édition comme terminée tant que les deux langues ne sont pas couvertes.

## Sources des articles

Ne jamais afficher de références à des médias tiers dans les blocs de sources en fin d’article ou les liens de sources des galeries. Seules les sources officielles (constructeurs, studios, éditeurs, diffuseurs, organismes concernés) peuvent y apparaître. Cette règle vaut pour les archives et les futurs articles. Le rendu utilise `src/lib/articleSources.js`, avec une liste de domaines vérifiés : tout nouveau domaine doit être contrôlé avant ajout ; ne jamais autoriser un média ou une plateforme entière de contenus utilisateurs. Conserver les métadonnées de recherche en interne et les crédits de droits des images/vidéos. Ne pas transformer une estimation ou une information de presse en confirmation officielle.

## Textes des cartes du Sablier

Écrire des effets courts, directs et compréhensibles dès la première lecture, pour toutes les cartes, Structures comprises. Garder visibles les résultats, valeurs, cibles, conditions et durées utiles ; placer les précisions de fonctionnement et les rappels de règles derrière le « ? » ou les mots-clés. Ne pas tronquer un effet composé ni remplacer sa fin par une ellipse.

## Intertitres des actus

Dans une actu, le second intertitre (`h2b`) s'affiche entre `p2` et `p3` : il doit annoncer le contenu de `p3`, jamais celui de `p2`, dans les trois langues.

## Adresse officielle du site

L'adresse officielle est `https://www.letsplay-dz.com`. Dans `public/sitemap.xml`, `robots.txt`, les balises et les métadonnées, ne jamais écrire l'adresse GitHub Pages (`salimb-source.github.io/Let-s-Play`), même si d'anciennes éditions ou d'anciens exemples l'utilisaient. Chaque nouvel article s'ajoute au sitemap sous la forme `https://www.letsplay-dz.com/news/<slug>`.

## Mentions à ne jamais afficher

Quand un article ou une review n'a pas de vidéo officielle, n'afficher aucun bloc vidéo ni aucun texte d'absence (« PAS DE VIDÉO », « aucune vidéo n'est intégrée », etc.) : la mention `pending` de `src/articleTrailers.js` reste une note interne, jamais rendue. Ne jamais afficher non plus le bandeau « RÉÉCRIT POUR LET’S PLAY » (ni ses traductions) en tête des articles.

## Rubrique Esports et actus du jour

Le hub `/news` compte quatre rubriques : Gaming, Cinéma, Tech et Esports (`/news/esports`, page `src/pages/EsportsNews.jsx`). Une nouvelle actu esport a une clé préfixée `esports/` (route `/news/esports/<slug>`, section SEO « Actualités esports ») et s'ajoute à `EsportsNews.jsx` ; les actus esport publiées avant la rubrique gardent leur route d'origine et sont listées dans `src/news/esports.js`. L'édition quotidienne compte toujours quatre actus : une gaming (un jeu mobile est accepté), une esports, une cinéma et une tech.
