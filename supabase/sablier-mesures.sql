-- Le Sablier de Bab El · la mesure anonyme du parcours
-- ====================================================
-- À coller tel quel dans Supabase → SQL Editor, puis « Run ». Le script est
-- idempotent : le rejouer ne supprime aucune ligne.
--
-- Une ligne = une étape franchie par un appareil, ou un plantage. Elle ne porte
-- ni compte, ni pseudo, ni numéro d'appareil, ni heure : seulement un jour.
-- Les joueurs peuvent ajouter des lignes, jamais les lire. Vous les lisez depuis
-- le SQL Editor (requêtes dans docs/rpg/39-mesure-du-parcours.md).
--
-- La clé publique du site suffit pour ajouter une ligne : quelqu'un de mal
-- intentionné peut donc gonfler les chiffres. Les bornes ci-dessous limitent
-- la taille d'une ligne, pas leur nombre.

create table if not exists public.sablier_mesures (
  id bigint generated always as identity primary key,
  jour date not null default current_date,
  evenement text not null,
  plateforme text not null,
  version text,
  source text,
  detail text
);

-- La liste vit aussi dans src/games/sablierMesure.js ; un test les compare.
alter table public.sablier_mesures drop constraint if exists sablier_mesures_bornes;
alter table public.sablier_mesures add constraint sablier_mesures_bornes check (
  evenement in (
    'accueil_vu', 'jeu_invite',
    'premier_duel_debut', 'premier_duel_gagne', 'premier_duel_perdu',
    'tutoriel_debut', 'tutoriel_fin',
    'inscription_debut', 'compte_rejoint',
    'retour_j1', 'retour_j7', 'semaine_active',
    'plantage'
  )
  and plateforme in ('web', 'windows', 'android')
  and char_length(coalesce(version, '')) <= 40
  and char_length(coalesce(source, '')) <= 40
  and char_length(coalesce(detail, '')) <= 300
);

create index if not exists sablier_mesures_evenement_jour on public.sablier_mesures (evenement, jour);

alter table public.sablier_mesures enable row level security;
drop policy if exists "Ajouter une mesure anonyme" on public.sablier_mesures;
create policy "Ajouter une mesure anonyme"
  on public.sablier_mesures for insert to anon, authenticated with check (true);

-- `jour` et `id` restent au serveur : un client ne peut pas antidater une ligne.
revoke all on public.sablier_mesures from anon, authenticated;
grant insert (evenement, plateforme, version, source, detail) on public.sablier_mesures to anon, authenticated;
