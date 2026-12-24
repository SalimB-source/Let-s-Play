# La Tour des Souverains

Douzième tour de Conquête, après les six étages de la Tour Oubliée. Six combats autonomes, tous au niveau d’IA `oubliee`, avec six listes explicites de trente cartes publiques dans `rpgTourSouverains.js` : Braises, Tempêtes, Éclipses, Conquêtes, Jugements et Couronne.

Les listes partent des noyaux thématiques renforcés au maximum, puis remplacent plusieurs soutiens par des menaces et des figures supplémentaires. Chaque liste garde deux armes distinctes, deux Structures économiques, deux Sites, au moins dix créatures à coût ≤ 3, des couleurs légales et les limites d’exemplaires. Leur indicateur de puissance dépasse celui du renfort maximal de leur thème. Cet indicateur n’est pas une preuve de victoire : aucun taux de victoire ni caractère imbattable n’est revendiqué.

La difficulté affichée monte de 18 à 23. Le pacte utilise les plafonds existants : +20 PV, bouclier 10, +2 cartes au départ ; les deux derniers étages passent à +3 cartes. Aucun bonus de mana ajouté. Cinq étages utilisent automatiquement **La Galaxie des Heures** sur toute la table, des deux côtés, sans sélection dans le profil, avec la musique « Celestial Horizon ». Le troisième, celui du Souverain de l’Éclipse totale, se joue à **La Cour du Fléau**, avec ses trois pistes. Le réglage 3D active sa rotation ; sans WebGL ou avec la 3D désactivée, le fond galaxie fixe reste affiché. Les autres tours conservent leurs terrains.

Primes de première victoire : 200, 250, 300, 350, 400 et 1 000 crédits. Reprises : 25, 30, 35, 40, 45 et 60. Butin de tour : 1 000 crédits, via le système de réclamation existant. Maquette 3D à six couronnes et six obélisques, palette et miniature propres.

Les identifiants et listes des onze tours antérieures sont conservés, comme les decks du joueur. Aucune version de sauvegarde modifiée. Le verrou exige les six étages de l’Oubliée ; les étages des Souverains s’ouvrent ensuite séquentiellement.

Validation dédiée : `node --test tests/rpg-tour-souverains.test.js`. Les tests 3D communs couvrent également la nouvelle maquette. Les suites historiques de campagne présentent des échecs préexistants sur les coûts, les mains de départ, une ancienne attente de Bouchra et deux invariants des renforts ; ils ont été reproduits sur le code de base sans modifier les règles pour les contourner.
