# 39 — Jouer sans compte et mesurer le parcours

**Statut : codé.** La mesure reste muette tant que `supabase/sablier-mesures.sql`
n'a pas été exécuté.

## 1. Le parcours d'un visiteur

1. `/jeu/sablier-de-bab-el` affiche `RpgAccueilInvite` : jouer, ou se connecter.
2. « Jouer mon premier duel » ouvre directement le premier étage de la Tour des
   Listes, allégé par `rpgPremierDuel.js` : gardien à 12 PV, 3 or de plus au
   départ, une consigne courte à chaque tour. Il reste allégé jusqu'à la
   première victoire, avec ou sans compte.
3. La fiche de fin et l'accueil proposent de créer un compte.
4. À la première connexion, la partie de l'appareil rejoint le compte
   (`progressionScope.js`).

Le duel en ligne (`/defi`) demande toujours un compte.

## 2. Activer la mesure

Dans Supabase → SQL Editor, coller `supabase/sablier-mesures.sql`, puis « Run ».

## 3. Ce qui est compté

Chaque étape est comptée une fois par appareil. Les lignes n'ont aucun lien
entre elles et ne portent ni compte, ni pseudo, ni numéro d'appareil.

| Événement | Sens |
| --- | --- |
| `accueil_vu` | un visiteur voit la page d'accueil du jeu |
| `jeu_invite` | il joue sans compte |
| `premier_duel_debut`, `_gagne`, `_perdu` | le premier duel allégé |
| `tutoriel_debut`, `tutoriel_fin` | une première leçon, ouverte puis terminée |
| `inscription_debut` | il ouvre le formulaire « Créer un compte » |
| `compte_rejoint` | un visiteur de cet appareil s'est connecté |
| `retour_j1` | il revient le lendemain de sa première étape |
| `retour_j7` | il revient entre 7 et 13 jours après |
| `semaine_active` | un duel fini dans la semaine (`detail` : `2026-W53`) |
| `plantage` | une erreur (`detail` : message et ligne, nettoyés) |

Rien n'est envoyé en développement, ni si le navigateur demande à ne pas être
pisté. Un joueur qui efface ses données ou change d'appareil est recompté.

## 4. Lire les chiffres

```sql
-- L'entonnoir des 30 derniers jours
select evenement, count(*) from public.sablier_mesures
where jour > current_date - 30 and evenement <> 'plantage'
group by evenement order by count(*) desc;

-- Les appareils actifs par semaine (au moins un duel fini)
select detail as semaine, count(*) from public.sablier_mesures
where evenement = 'semaine_active' group by detail order by detail desc;

-- Les plantages les plus fréquents
select detail, plateforme, count(*), max(jour) as dernier from public.sablier_mesures
where evenement = 'plantage' and jour > current_date - 14
group by detail, plateforme order by count(*) desc limit 20;

-- D'où viennent les joueurs (liens avec ?utm_source=…)
select coalesce(source, 'direct') as source, evenement, count(*) from public.sablier_mesures
where evenement in ('accueil_vu', 'premier_duel_gagne', 'compte_rejoint')
group by 1, 2 order by 1, 2;

-- Effacer ce qui a plus de treize mois
delete from public.sablier_mesures where jour < current_date - interval '13 months';
```
