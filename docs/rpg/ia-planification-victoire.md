# IA : préparer une victoire avant de jouer une carte

## Portée

Le duel classique utilise `rpgPlanVictoireIA.js` depuis `choisirCarteIA`, à
partir du niveau Normal. Le mode Récit, Conquête, le brouillard de combat,
les fenêtres de réponse et la deuxième phase principale conservent leur
politique existante. Aucune règle, statistique, carte, collection ou sauvegarde
n'est modifiée.

Avant la recherche habituelle de valeur de plateau, l'IA compare :

- les attaques déjà disponibles, pour conserver sa main si elles gagnent ;
- une carte candidate suivie d'une courte suite d'attaques : équipement,
  invocation rapide et alliés prêts, ou petite attaque contre un Défenseur
  avant le finisseur ;
- à victoire égale parmi les candidats retenus, le coût imprimé le plus faible,
  puis le score heuristique existant.

Les cibles de carte restent celles du générateur existant ; le plan ne cherche
ni toutes les cibles alternatives, ni toutes les combinaisons de cartes. Si
aucune victoire n'est trouvée, l'IA reprend sa recherche habituelle. Il ne
s'agit pas d'une mesure de taux de victoire global ni d'un minimax complet.

L'évaluation du danger des attaques classiques utilise désormais le ciblage
réel des créatures adverses : un Défenseur volant arrête aussi les volants,
et un Défenseur inaccessible n'est pas considéré comme un rempart universel.

## Informations et sécurité de la simulation

Toutes les actions sont résolues par le moteur dans des copies indépendantes.
L'identité des cartes de la main adverse et des deux paquets est masquée.
Les lignes qui piochent, changent ces zones au combat, réclament un choix en
attente ou consomment un jet aléatoire sont abandonnées. Jouer la carte racine
ne doit retirer que cette carte de la main connue.

Une victoire trouvée suppose que l'adversaire passe ses réponses ; elle n'est
pas garantie contre une carte cachée ou une décision adverse. Le hasard et
les identifiants d'entités de la partie réelle ne sont pas consommés.

## Budget

- Normal : au plus 8 candidats, 3 attaques et 40 essais de combat par racine.
- Veilleur, Sablier et Oublié : au plus 12 candidats, 4 attaques et 80 essais
  par racine.
- Les attaques seules ont leur propre budget, comme chaque carte candidate.

Ces plafonds portent sur ce nouveau plan tactique, en complément de la
recherche historique. Ils ne changent pas les délais d'animation.

## Tests

`tests/rpg-ia-plan-victoire.test.js` vérifie les séquences avec le vrai moteur,
la conservation des ressources, le choix d'une arme ou d'une invocation rapide,
le passage d'un Défenseur, le coût, les boucliers, la fatigue d'invocation,
l'impossibilité de payer, le hasard, les informations cachées, l'isolation de
l'état et les limites de recherche.

Le test existant des équipements éphémères distingue désormais deux cas :
un Djinn à 50 d'attaque gagne sans équipement ; face à 100 PV, l'arme reste
réservée au porteur durable.
