-- Reset des seuls decks personnels, une seule fois, tous comptes confondus.
-- Version partagée avec src/games/rpgDecksVersion.js.
-- À appliquer AVANT le déploiement du nouveau client. Relançable sans perte
-- des decks créés ensuite. Collections, bourse et progression sont inchangées.
begin;

create or replace function public.rpg_proteger_version_decks()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.state->'decksVersion' is distinct from '1'::jsonb then
    -- Un client ancien peut continuer de synchroniser sa progression, mais
    -- ne doit ni restaurer ses decks, ni effacer les créations du nouveau client.
    if tg_op = 'UPDATE' then
      new.state := new.state || jsonb_build_object(
        'decks', coalesce(old.state->'decks', '[]'::jsonb),
        'supprimes', coalesce(old.state->'supprimes', '[]'::jsonb));
    else
      new.state := new.state || '{"decks":[],"supprimes":[]}'::jsonb;
    end if;
  end if;
  new.state := new.state || jsonb_build_object(
    'decksVersion', 1,
    'decks', coalesce((
      select jsonb_agg(d.value order by d.ordinality)
      from jsonb_array_elements(case when jsonb_typeof(new.state->'decks') = 'array'
        then new.state->'decks' else '[]'::jsonb end) with ordinality as d(value, ordinality)
      where d.value->'decksVersion' = '1'::jsonb
    ), '[]'::jsonb));
  return new;
end;
$$;

-- Exécuter le reset AVANT l'installation du trigger : celui-ci protège les
-- futures sauvegardes d'anciens clients, pas les anciens decks déjà stockés.
update public.rpg_sablier_progress
set state = state || '{"decksVersion":1,"decks":[],"supprimes":[]}'::jsonb,
    updated_at = now()
where state->'decksVersion' is distinct from '1'::jsonb;

drop trigger if exists rpg_sablier_version_decks on public.rpg_sablier_progress;
create trigger rpg_sablier_version_decks
before insert or update on public.rpg_sablier_progress
for each row execute function public.rpg_proteger_version_decks();

commit;
