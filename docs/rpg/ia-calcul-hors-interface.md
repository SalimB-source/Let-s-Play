# Calcul de l’IA hors du fil de l’interface

## Objectif et périmètre

Réduire les gels de l’interface pendant les recherches IA, sans diminuer les profils de difficulté, leur profondeur, leurs règles ou leurs heuristiques. Il ne s’agit pas d’un mode « tous les cœurs à fond » : le navigateur et le système du téléphone gardent la maîtrise de l’ordonnancement, de la fréquence, de la chauffe et de la batterie. Aucun service distant n’est utilisé.

Le plateau crée un **seul Web Worker de module, à la première demande**, puis le réutilise. Cela permet au calcul de progresser séparément du fil de rendu, sur mobile comme sur ordinateur. Aucun pool proportionnel au nombre de cœurs n’est lancé.

### Recherches déportées

- **Duel classique** : prochaine annonce de carte et première sélection de capacité activée, y compris son planificateur activation + attaques.
- **Conquête** : choix de tour (arme, capacité, invocation, magie, puis attaque individuelle si aucune de ces actions n’est retenue) et comparaison magie/embuscade en réponse.

Les étapes rapides (mulligan, cibles d’arrivée, Sites, défausse), les autres sélecteurs classiques d’attaque/réponse et les résolutions réelles restent dans leur chemin actuel. Si une activation se résout immédiatement sans suspendre le jeu, les éventuelles activations suivantes de cette même boucle sont encore recherchées sur le fil principal. Cette première étape ne prétend donc pas éliminer toute source de tâche longue, de coût graphique ou de lag.

## Séparation décision / exécution

- `rpgIAWorkerClient.js` : transport, annulation, gestion des erreurs et repli.
- `rpgIA.worker.js` : point d’entrée du worker, réponses identifiées par demande.
- `rpgIAWorkerTasks.js` : mêmes sélecteurs et moteur qu’auparavant, sur un instantané JSON détaché.

Le worker ne renvoie **pas de nouvel état complet** à substituer à la partie : il retourne des choix. Pour une annonce classique, il renvoie l’annonce vérifiée par le moteur et les seules lignes de journal de cette annonce. Paiements, réponses et résolutions restent dans le moteur de la partie réelle. Le premier coup de capacité peut être fourni via `coupPrepare`, mais `rpgActiverCapacite` valide toujours son exécution ; `null` signifie ne pas activer.

Les recherches synchronisent le compteur d’entités avec leur copie dans une portée isolée, afin de ne pas créer d’identifiants simulés en conflit avec les présences existantes. Ni le compteur réel ni le champ réel ne sont remplacés.

Une graine aléatoire accompagne chaque demande : le repli reprend cette même graine et les mêmes sélecteurs, plutôt que de retenter un autre choix après une panne. Les scénarios classiques à générateur `rng` injecté et les tutoriels conservent le chemin synchrone historique ; une fonction RNG n’est pas transférable au worker.

## Résultats obsolètes et cycle de vie

- Chaque message porte son identifiant ; les réponses d’autres demandes sont ignorées.
- Une nouvelle demande annule la précédente et termine son worker si elle est toujours en cours : un vieux calcul ne doit pas occuper la file.
- En Conquête, le nettoyage de l’effet React annule la demande lors d’un changement de phase, de version ou de partie, ainsi qu’à l’ouverture d’un écran suspendant l’IA.
- En classique, le coordinateur vérifie aussi la session, l’identité de la partie, le camp actif et le vainqueur. Il ne lance pas deux recherches concurrentes.
- Avant application, l’instantané est comparé à l’état actuel, y compris si l’objet du duel a été muté en place. Un état modifié provoque une nouvelle recherche, pas l’application du vieux choix.
- Le résultat classique rejoint la file de minuteries existante : les flashs de carte et attentes de choix du joueur restent respectés.
- À l’annulation du tour, au changement de partie et au démontage, les demandes concernées sont annulées. Le démontage termine aussi un worker inactif.

## Repli et limites

Si `Worker` manque, si le script ne charge pas, si un message échoue ou si le worker ne répond pas sous 30 secondes, le client termine ce worker et utilise les mêmes tâches localement, via un import asynchrone. Il reste alors en repli pour ce plateau, afin de ne pas répéter les échecs à chaque action. Une annulation ne déclenche jamais de repli.

Ce repli conserve la possibilité de jouer, **pas la garantie d’un rendu fluide** : le calcul local reste synchrone une fois le module chargé. La sérialisation de l’instantané et les résolutions restent aussi sur le fil principal. Il faudra profiler de vraies parties sur des appareils représentatifs avant de quantifier le gain global ou de traiter les autres coûts (rendus React, décor 3D, effets, images, etc.).

## Contrôles reproductibles

```sh
# Transport, annulation, erreurs, coordinateur classique, parité avec les
# sélecteurs existants et exécution réelle dans un thread Node :
node --test tests/rpg-ia-worker.test.js

# Vrai Worker de module dans Chromium, viewport tactile 390 × 844,
# CPU ralenti ×4, compteur requestAnimationFrame pendant les recherches :
npm run check:rpg-ia-worker

# Même contrôle des décisions avec le worker compilé par Vite :
npm run build
node scripts/rpg-ia-worker-browser-check.mjs --production-worker
```

Le contrôle navigateur vérifie les quatre tâches, l’absence de mutation, la parité à graine identique, le repli sans Worker, l’annulation/reprise et un plateau React Conquête réel : après le mulligan, le sorcier annonce une créature via le chemin asynchrone. Le worker compilé est testé en tant que fichier autonome servi localement. `RPG_TEST_CHROMIUM` permet de choisir un exécutable Chromium ; à défaut le script utilise celui fourni par le paquet de test du dépôt.

Le comptage des frames démontre la disponibilité du fil de rendu dans ces scénarios synthétiques ; ce n’est ni un benchmark FPS de partie complète ni une mesure sur téléphone physique. Les tests historiques du planificateur, des placements et de reprise après combat restent applicables. La fixture de `rpg-ia-djinn-suite-tour.test.js`, qui extrait les callbacks de la page, inclut désormais la continuation séparée `poursuivreAnnonceSorcier`.
