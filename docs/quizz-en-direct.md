# Quizz en direct — `/quizz/direct`

Un joueur connecté crée une room de 1 à 20 places et en devient l'admin. Les
autres la rejoignent avec un code de 5 caractères, un lien, ou la liste des rooms
ouvertes. Un compte est obligatoire.

## Déroulé

| Phase | Durée | Ce qui se passe |
| --- | --- | --- |
| `lobby` | libre | l'admin règle, exclut au besoin, puis lance |
| `vote` | 15 s | 5 thèmes au hasard ; écourté si tout le monde a voté |
| `theme` | 8 s | roulette entre les ex æquo, thème, puis 3-2-1 |
| `question` | 15 s | écourtée si tout le monde a répondu |
| `reveal` | 7 s | bonne réponse, choix de chacun, classement animé |
| `finished` | libre | podium, puis « Revanche » |

Les 5 thèmes d'une manche ne reprennent aucun de ceux de la manche précédente du
même admin. Il faut donc **au moins 10 thèmes actifs** pour que la règle tienne.

Une bonne réponse vaut 500 points, plus jusqu'à 500 de rapidité et jusqu'à 300 de
série ; la dernière question est doublée. L'XP (`quiz_live_played`) vaut un
dixième du score, +300 pour le vainqueur, à partir de 2 joueurs et une fois par
jour (la meilleure partie).

## Architecture

- `supabase/quiz-live.sql` : tables, règles et porte d'entrée unique
  `quiz_live_action`. Le serveur tient l'horloge et calcule les points. La bonne
  réponse n'est envoyée qu'à la révélation. Aucune tâche de fond : l'état avance à
  la lecture, donc la partie continue si l'admin perd sa connexion. Absent plus de
  45 s au salon ou au podium, il est remplacé par le plus ancien joueur présent.
- `src/quizzes/live/` : écrans, lecture de l'état (environ une fois par seconde)
  et textes FR/EN/AR.
- Le mode ne dépend pas de `VITE_ONLINE_MODE_ENABLED`, qui concerne Mirage et
  Le Sablier.

## La banque de questions est privée

**Ne jamais écrire les questions ici** : le dépôt est public, les réponses le
seraient aussi. Elles vivent dans `quiz_live_themes` et `quiz_live_questions`.
Pour ajouter une question, dans le SQL Editor de Supabase :

```sql
insert into public.quiz_live_questions (id, theme, difficulty, prompt, choices, answer, why)
values (
  'exemple-01', 'tech', 1,                    -- difficulté : 1, 2 ou 3
  '{"fr": "Ta question ?"}',                  -- "en" et "ar" facultatifs
  '[{"fr": "Bonne"}, {"fr": "Fausse"}, {"fr": "Fausse aussi"}, {"fr": "Non plus"}]',
  0,                                          -- position de la bonne réponse, de 0 à 3
  '{"fr": "Une phrase d’explication."}'
);
```

Les réponses sont mélangées à chaque partie. Prévoir 20 questions par thème (7
faciles, 8 moyennes, 5 difficiles) : les questions déjà vues par les joueurs
présents ressortent en dernier.

Tests : `npm run check:quiz-live`.
