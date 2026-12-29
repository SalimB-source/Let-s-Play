-- Quizz en direct (« /quizz/direct ») — salons de 1 à 20 joueurs.
-- ---------------------------------------------------------------------------
-- À exécuter après `schema.sql` (table `profiles`). Rejouable : le script ne
-- supprime ni salon, ni question, ni score.
--
-- LA BANQUE DE QUESTIONS N'EST PAS DANS CE DÉPÔT. Le dépôt est public : y
-- écrire les questions reviendrait à publier les réponses. Elles vivent
-- uniquement dans `quiz_live_themes` et `quiz_live_questions`, illisibles
-- depuis le site (RLS sans politique + droits retirés). Voir
-- `docs/quizz-en-direct.md` pour en ajouter.
--
-- Le serveur est seul arbitre : il tient l'horloge, garde la bonne réponse
-- jusqu'à la fin de chaque question et calcule les points. Il n'y a pas de
-- tâche de fond : la partie avance quand un joueur, n'importe lequel, lit
-- l'état du salon (`quiz_live_advance`). Elle continue donc même si l'admin
-- perd sa connexion.

create table if not exists public.quiz_live_themes (
  slug text primary key check (slug ~ '^[a-z0-9-]{2,40}$'),
  labels jsonb not null,              -- { "fr": "…", "en": "…", "ar": "…" }
  emoji text not null default '🎲',
  active boolean not null default true
);

create table if not exists public.quiz_live_questions (
  id text primary key check (id ~ '^[a-z0-9-]{2,60}$'),
  theme text not null references public.quiz_live_themes(slug) on delete cascade,
  difficulty smallint not null check (difficulty between 1 and 3),
  prompt jsonb not null,              -- { "fr": "…" }, « en » et « ar » facultatifs
  choices jsonb not null check (jsonb_typeof(choices) = 'array' and jsonb_array_length(choices) = 4),
  answer smallint not null check (answer between 0 and 3),
  why jsonb not null default '{}'::jsonb,
  active boolean not null default true
);
create index if not exists quiz_live_questions_theme_idx on public.quiz_live_questions(theme, difficulty);

create table if not exists public.quiz_live_rooms (
  code text primary key check (code ~ '^[A-HJKMNP-Z2-9]{5}$'),
  name text not null check (char_length(trim(name)) between 1 and 40),
  host_id uuid not null references auth.users(id) on delete cascade,
  is_public boolean not null default true,
  max_players smallint not null check (max_players between 1 and 20),
  question_count smallint not null check (question_count in (5, 10, 15)),
  phase text not null default 'lobby'
    check (phase in ('lobby', 'vote', 'theme', 'question', 'reveal', 'finished')),
  phase_started_at timestamptz not null default now(),
  phase_ends_at timestamptz,          -- null : la phase attend l'admin
  session integer not null default 0, -- numéro de manche dans le salon
  themes text[] not null default '{}',
  tied text[] not null default '{}',  -- thèmes départagés par la roulette
  theme text,
  question_index smallint not null default 0,
  kicked uuid[] not null default '{}',
  created_at timestamptz not null default now()
);

create table if not exists public.quiz_live_players (
  room_code text not null references public.quiz_live_rooms(code) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  last_seen timestamptz not null default now(),
  vote text,
  score integer not null default 0,
  streak smallint not null default 0,
  best_streak smallint not null default 0,
  correct smallint not null default 0,
  total_ms integer not null default 0, -- temps cumulé des bonnes réponses (départage)
  reaction text,
  reacted_at timestamptz,
  primary key (room_code, user_id)
);
create index if not exists quiz_live_players_user_idx on public.quiz_live_players(user_id);

-- Questions tirées pour la manche en cours ; `choice_order` est le même mélange
-- pour tout le salon, pour que les joueurs puissent en parler à voix haute.
create table if not exists public.quiz_live_draws (
  room_code text not null references public.quiz_live_rooms(code) on delete cascade,
  idx smallint not null,
  question_id text not null references public.quiz_live_questions(id) on delete cascade,
  choice_order smallint[] not null,
  primary key (room_code, idx)
);

create table if not exists public.quiz_live_answers (
  room_code text not null references public.quiz_live_rooms(code) on delete cascade,
  idx smallint not null,
  user_id uuid not null references auth.users(id) on delete cascade,
  choice smallint not null check (choice between 0 and 3), -- position AFFICHÉE
  elapsed_ms integer not null,
  correct boolean,                    -- rempli à la révélation seulement
  points integer not null default 0,
  primary key (room_code, idx, user_id)
);

-- Mémoire entre les soirées : quels thèmes ont été proposés par un admin, et
-- quelles questions un joueur a déjà vues (elles ressortent en dernier).
create table if not exists public.quiz_live_sessions (
  id bigserial primary key,
  room_code text not null,
  host_id uuid not null references auth.users(id) on delete cascade,
  themes text[] not null,
  theme text,
  started_at timestamptz not null default now()
);
create index if not exists quiz_live_sessions_host_idx on public.quiz_live_sessions(host_id, id desc);

create table if not exists public.quiz_live_seen (
  user_id uuid not null references auth.users(id) on delete cascade,
  question_id text not null references public.quiz_live_questions(id) on delete cascade,
  seen_at timestamptz not null default now(),
  primary key (user_id, question_id)
);

alter table public.quiz_live_themes enable row level security;
alter table public.quiz_live_questions enable row level security;
alter table public.quiz_live_rooms enable row level security;
alter table public.quiz_live_players enable row level security;
alter table public.quiz_live_draws enable row level security;
alter table public.quiz_live_answers enable row level security;
alter table public.quiz_live_sessions enable row level security;
alter table public.quiz_live_seen enable row level security;
revoke all on public.quiz_live_themes, public.quiz_live_questions, public.quiz_live_rooms,
  public.quiz_live_players, public.quiz_live_draws, public.quiz_live_answers,
  public.quiz_live_sessions, public.quiz_live_seen from anon, authenticated;
revoke all on sequence public.quiz_live_sessions_id_seq from anon, authenticated;

-- ---------------------------------------------------------------------------
-- Barème d'une bonne réponse : 500 + jusqu'à 500 de rapidité + 100 par bonne
-- réponse d'affilée au-delà de la première (300 au plus). Dernière question
-- doublée. Le même barème est expliqué au joueur dans le salon.
create or replace function public.quiz_live_points(
  p_elapsed_ms integer, p_streak integer, p_final boolean
) returns integer language sql immutable set search_path = '' as $$
  select (500
    + round(500 * greatest(0, 15000 - least(greatest(p_elapsed_ms, 0), 15000)) / 15000.0)::integer
    + 100 * least(greatest(p_streak - 1, 0), 3)
  ) * case when p_final then 2 else 1 end;
$$;

-- Tire les 5 thèmes d'une manche. Ceux de la manche précédente du même admin
-- sont écartés tant qu'il reste au moins 5 autres thèmes jouables.
create or replace function public.quiz_live_open_vote(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  r public.quiz_live_rooms%rowtype;
  v_last text[];
  v_themes text[];
begin
  select * into r from public.quiz_live_rooms where code = p_code for update;
  select s.themes into v_last from public.quiz_live_sessions s
    where s.host_id = r.host_id order by s.id desc limit 1;
  select array_agg(pick.slug) into v_themes from (
    select t.slug from public.quiz_live_themes t
     where t.active
       and (select count(*) from public.quiz_live_questions q where q.theme = t.slug and q.active) >= r.question_count
     order by (t.slug = any(coalesce(v_last, '{}'::text[]))), random()
     limit 5
  ) pick;
  if coalesce(array_length(v_themes, 1), 0) < 5 then
    raise exception 'quiz_live_no_themes' using errcode = 'P0001';
  end if;
  delete from public.quiz_live_answers where room_code = p_code;
  delete from public.quiz_live_draws where room_code = p_code;
  update public.quiz_live_players
     set vote = null, score = 0, streak = 0, best_streak = 0, correct = 0, total_ms = 0
   where room_code = p_code;
  insert into public.quiz_live_sessions(room_code, host_id, themes) values (p_code, r.host_id, v_themes);
  update public.quiz_live_rooms
     set phase = 'vote', phase_started_at = now(), phase_ends_at = now() + interval '15 seconds',
         session = session + 1, themes = v_themes, tied = '{}', theme = null, question_index = 0
   where code = p_code;
end;
$$;

-- Fait avancer le salon d'autant de phases que le temps écoulé l'exige.
create or replace function public.quiz_live_advance(p_code text)
returns void language plpgsql security definer set search_path = '' as $$
declare
  r public.quiz_live_rooms%rowtype;
  v_at timestamptz;
  v_max integer;
  v_tied text[];
  v_theme text;
begin
  select * into r from public.quiz_live_rooms where code = p_code for update;
  if not found then return; end if;

  while r.phase_ends_at is not null and r.phase_ends_at <= now() loop
    v_at := r.phase_ends_at;

    if r.phase = 'vote' then
      select coalesce(max(c.n), 0) into v_max from (
        select count(*) as n from public.quiz_live_players p
         where p.room_code = p_code and p.vote = any(r.themes) group by p.vote
      ) c;
      if v_max = 0 then
        v_tied := r.themes;            -- personne n'a voté : la roulette choisit
      else
        select array_agg(c.vote) into v_tied from (
          select p.vote, count(*) as n from public.quiz_live_players p
           where p.room_code = p_code and p.vote = any(r.themes) group by p.vote
        ) c where c.n = v_max;
      end if;
      select x into v_theme from unnest(v_tied) x order by random() limit 1;

      -- Questions : du plus facile au plus dur (40 % / 40 % / 20 %). À chaque
      -- palier, celles que le moins de joueurs présents ont déjà vues d'abord.
      delete from public.quiz_live_draws where room_code = p_code;
      with pool as (
        select q.id, q.difficulty,
               row_number() over (
                 partition by q.difficulty
                 order by (select count(*) from public.quiz_live_seen s
                             join public.quiz_live_players p on p.user_id = s.user_id
                            where s.question_id = q.id and p.room_code = p_code), random()
               ) as pos
          from public.quiz_live_questions q
         where q.theme = v_theme and q.active
      ), quota as (
        select pool.*,
               pos <= case difficulty when 3 then ceil(r.question_count * 0.2)
                                      else round(r.question_count * 0.4) end as wanted
          from pool
      ), chosen as (
        -- `not wanted` complète avec le reste si un palier manque de questions.
        select id, difficulty from quota order by (not wanted), pos, random() limit r.question_count
      )
      insert into public.quiz_live_draws(room_code, idx, question_id, choice_order)
      select p_code, (row_number() over (order by c.difficulty, random()) - 1)::smallint, c.id,
             (select array_agg(g::smallint order by md5(c.id || g::text || p_code || r.session::text || v_at::text))
                from generate_series(0, 3) g)
        from chosen c;

      update public.quiz_live_sessions s set theme = v_theme
       where s.id = (select max(id) from public.quiz_live_sessions where room_code = p_code);
      -- 5 s de révélation du thème, puis 3-2-1.
      update public.quiz_live_rooms set phase = 'theme', theme = v_theme, tied = v_tied,
             phase_started_at = v_at, phase_ends_at = v_at + interval '8 seconds'
       where code = p_code returning * into r;

    elsif r.phase = 'theme' then
      update public.quiz_live_rooms set phase = 'question', question_index = 0,
             phase_started_at = v_at, phase_ends_at = v_at + interval '15 seconds'
       where code = p_code returning * into r;

    elsif r.phase = 'question' then
      -- Les points ne sont écrits qu'ici : avant la fin de la question, rien
      -- dans l'état du salon ne trahit une bonne ou une mauvaise réponse.
      update public.quiz_live_answers a
         set correct = (d.choice_order[a.choice + 1] = q.answer)
        from public.quiz_live_draws d join public.quiz_live_questions q on q.id = d.question_id
       where a.room_code = p_code and a.idx = r.question_index
         and d.room_code = p_code and d.idx = r.question_index;
      update public.quiz_live_players p
         set streak = case when exists (
               select 1 from public.quiz_live_answers a
                where a.room_code = p_code and a.idx = r.question_index and a.user_id = p.user_id and a.correct
             ) then p.streak + 1 else 0 end
       where p.room_code = p_code;
      update public.quiz_live_answers a
         set points = public.quiz_live_points(a.elapsed_ms, p.streak, r.question_index = r.question_count - 1)
        from public.quiz_live_players p
       where a.room_code = p_code and a.idx = r.question_index and a.correct
         and p.room_code = p_code and p.user_id = a.user_id;
      update public.quiz_live_players p
         set score = p.score + a.points, correct = p.correct + 1,
             total_ms = p.total_ms + a.elapsed_ms, best_streak = greatest(p.best_streak, p.streak)
        from public.quiz_live_answers a
       where p.room_code = p_code and a.room_code = p_code and a.idx = r.question_index
         and a.user_id = p.user_id and a.correct;
      insert into public.quiz_live_seen(user_id, question_id)
        select p.user_id, d.question_id from public.quiz_live_players p
          join public.quiz_live_draws d on d.room_code = p.room_code and d.idx = r.question_index
         where p.room_code = p_code and p.last_seen > now() - interval '30 seconds'
        on conflict (user_id, question_id) do update set seen_at = now();
      update public.quiz_live_rooms set phase = 'reveal',
             phase_started_at = v_at, phase_ends_at = v_at + interval '7 seconds'
       where code = p_code returning * into r;

    elsif r.phase = 'reveal' and r.question_index < r.question_count - 1 then
      update public.quiz_live_rooms set phase = 'question', question_index = question_index + 1,
             phase_started_at = v_at, phase_ends_at = v_at + interval '15 seconds'
       where code = p_code returning * into r;

    else
      update public.quiz_live_rooms set phase = 'finished', phase_started_at = v_at, phase_ends_at = null
       where code = p_code returning * into r;
    end if;
  end loop;
end;
$$;

-- État du salon vu par un joueur. Seule fonction qui lit les questions : la
-- bonne réponse et les choix des autres n'y figurent qu'à la révélation.
create or replace function public.quiz_live_state(p_code text, p_uid uuid)
returns jsonb language sql volatile security definer set search_path = '' as $$
  select jsonb_build_object(
    'code', r.code, 'name', r.name, 'host_id', r.host_id, 'me', p_uid,
    'is_public', r.is_public, 'max_players', r.max_players, 'question_count', r.question_count,
    'phase', r.phase, 'phase_started_at', r.phase_started_at, 'phase_ends_at', r.phase_ends_at,
    'session', r.session, 'question_index', r.question_index, 'theme', r.theme, 'tied', r.tied,
    'server_now', clock_timestamp(),
    -- Mes questions déjà corrigées : true / false, dans l'ordre (pastilles).
    'history', coalesce((
      select jsonb_agg(coalesce(a.correct, false) order by g)
        from generate_series(0, r.question_index - case when r.phase in ('reveal', 'finished') then 0 else 1 end) g
        left join public.quiz_live_answers a on a.room_code = r.code and a.idx = g and a.user_id = p_uid
       where r.phase in ('question', 'reveal', 'finished')
    ), '[]'::jsonb),
    'themes', coalesce((
      select jsonb_agg(jsonb_build_object('slug', t.slug, 'labels', t.labels, 'emoji', t.emoji) order by o.ord)
        from unnest(r.themes) with ordinality o(slug, ord) join public.quiz_live_themes t on t.slug = o.slug
    ), '[]'::jsonb),
    'question', case when r.phase in ('question', 'reveal') then (
      select jsonb_build_object(
        'prompt', q.prompt, 'difficulty', q.difficulty,
        'choices', (select jsonb_agg(q.choices -> o.original::integer order by o.shown)
                      from unnest(d.choice_order) with ordinality o(original, shown)),
        'answer', case when r.phase = 'reveal' then array_position(d.choice_order, q.answer) - 1 end,
        'why', case when r.phase = 'reveal' then q.why end)
        from public.quiz_live_draws d join public.quiz_live_questions q on q.id = d.question_id
       where d.room_code = r.code and d.idx = r.question_index
    ) end,
    'players', coalesce((
      select jsonb_agg(jsonb_build_object(
        'id', p.user_id,
        'name', left(coalesce(nullif(trim(prof.display_name), ''), nullif(trim(prof.username), ''), 'Joueur'), 24),
        'avatar', prof.avatar_url,
        'online', p.last_seen > now() - interval '15 seconds',
        'vote', case when r.phase in ('vote', 'theme') then p.vote end,
        'score', p.score, 'streak', p.streak, 'best_streak', p.best_streak, 'correct', p.correct,
        'answered', a.user_id is not null,
        'choice', case when r.phase = 'reveal' or p.user_id = p_uid then a.choice end,
        'gained', case when r.phase = 'reveal' then coalesce(a.points, 0) end,
        'reaction', case when p.reacted_at > now() - interval '4 seconds' then p.reaction end,
        'reacted_at', case when p.reacted_at > now() - interval '4 seconds' then p.reacted_at end
      ) order by p.score desc, p.correct desc, p.total_ms, p.joined_at)
        from public.quiz_live_players p
        left join public.profiles prof on prof.id = p.user_id
        left join public.quiz_live_answers a
          on a.room_code = r.code and a.user_id = p.user_id and a.idx = r.question_index
             and r.phase in ('question', 'reveal')
       where p.room_code = r.code
    ), '[]'::jsonb)
  ) from public.quiz_live_rooms r where r.code = p_code;
$$;

-- Porte d'entrée unique, réservée aux comptes connectés.
create or replace function public.quiz_live_action(
  p_action text,
  p_code text default null,
  p_name text default null,
  p_max_players integer default null,
  p_question_count integer default null,
  p_public boolean default null,
  p_value text default null,       -- thème voté, réaction, ou joueur exclu
  p_choice integer default null,
  p_question_index integer default null
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  uid uuid := auth.uid();
  r public.quiz_live_rooms%rowtype;
  v_code text := upper(trim(coalesce(p_code, '')));
  v_name text := left(trim(coalesce(p_name, '')), 40);
  v_next uuid;
  v_alphabet constant text := 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
begin
  if uid is null then raise exception 'quiz_live_auth' using errcode = '42501'; end if;

  if p_action = 'list' then
    return jsonb_build_object('rooms', coalesce((
      select jsonb_agg(to_jsonb(x) order by x.open desc, x.created_at desc) from (
        select rm.code, rm.name, rm.max_players, rm.question_count, rm.created_at,
               rm.phase in ('lobby', 'finished') as open,
               (select count(*)::integer from public.quiz_live_players p
                 where p.room_code = rm.code and p.last_seen > now() - interval '15 seconds') as players,
               left(coalesce(nullif(trim(h.display_name), ''), nullif(trim(h.username), ''), 'Joueur'), 24) as host_name
          from public.quiz_live_rooms rm left join public.profiles h on h.id = rm.host_id
         where rm.is_public and not uid = any(rm.kicked)
           and exists (select 1 from public.quiz_live_players p
                        where p.room_code = rm.code and p.last_seen > now() - interval '15 seconds')
         order by rm.created_at desc limit 20
      ) x), '[]'::jsonb));
  end if;

  if p_action = 'create' then
    if p_max_players is null or p_max_players not between 1 and 20
       or p_question_count is null or p_question_count not in (5, 10, 15) then
      raise exception 'quiz_live_invalid' using errcode = '22023';
    end if;
    perform pg_advisory_xact_lock(hashtextextended('quiz-live:' || uid::text, 0));
    delete from public.quiz_live_rooms where created_at < now() - interval '12 hours';
    -- Un seul salon par admin : l'ancien est fermé.
    delete from public.quiz_live_rooms where host_id = uid;
    if v_name = '' then
      select 'Room de ' || left(coalesce(nullif(trim(h.display_name), ''), nullif(trim(h.username), '')), 24)
        into v_name from public.profiles h where h.id = uid;
      v_name := coalesce(v_name, 'Quizz Party');
    end if;
    loop
      select string_agg(substr(v_alphabet, 1 + (get_byte(b.bytes, g) % 31), 1), '') into v_code
        from (select decode(replace(gen_random_uuid()::text, '-', ''), 'hex') as bytes) b,
             generate_series(0, 4) g;
      insert into public.quiz_live_rooms(code, name, host_id, is_public, max_players, question_count)
        values (v_code, v_name, uid, coalesce(p_public, true), p_max_players, p_question_count)
        on conflict do nothing;
      exit when found;
    end loop;
    insert into public.quiz_live_players(room_code, user_id) values (v_code, uid);
    return public.quiz_live_state(v_code, uid);
  end if;

  select * into r from public.quiz_live_rooms where code = v_code;
  if not found then raise exception 'quiz_live_not_found' using errcode = 'P0001'; end if;
  if uid = any(r.kicked) then raise exception 'quiz_live_kicked' using errcode = 'P0001'; end if;

  if p_action = 'join' then
    select * into r from public.quiz_live_rooms where code = v_code for update;
    if not found then raise exception 'quiz_live_not_found' using errcode = 'P0001'; end if;
    if not exists (select 1 from public.quiz_live_players where room_code = v_code and user_id = uid) then
      -- Un joueur parti sans prévenir rend sa place hors partie.
      if r.phase in ('lobby', 'finished') then
        delete from public.quiz_live_players
         where room_code = v_code and user_id <> r.host_id and last_seen < now() - interval '60 seconds';
      end if;
      if (select count(*) from public.quiz_live_players where room_code = v_code) >= r.max_players then
        raise exception 'quiz_live_full' using errcode = 'P0001';
      end if;
      insert into public.quiz_live_players(room_code, user_id) values (v_code, uid);
    end if;
  elsif not exists (select 1 from public.quiz_live_players where room_code = v_code and user_id = uid) then
    raise exception 'quiz_live_not_member' using errcode = 'P0001';
  end if;

  update public.quiz_live_players set last_seen = now()
   where room_code = v_code and user_id = uid and last_seen < now() - interval '3 seconds';

  -- Lecture simple : aucun verrou tant que la phase n'est pas échue.
  if p_action <> 'get' or r.phase_ends_at <= now() then
    perform public.quiz_live_advance(v_code);
    select * into r from public.quiz_live_rooms where code = v_code for update;
    if not found then raise exception 'quiz_live_not_found' using errcode = 'P0001'; end if;
  end if;

  -- Admin disparu depuis 45 s : le plus ancien joueur présent prend le relais.
  if r.phase in ('lobby', 'finished') and r.host_id <> uid and not exists (
    select 1 from public.quiz_live_players
     where room_code = v_code and user_id = r.host_id and last_seen > now() - interval '45 seconds'
  ) then
    select user_id into v_next from public.quiz_live_players
     where room_code = v_code and last_seen > now() - interval '15 seconds' order by joined_at limit 1;
    if v_next is not null then
      update public.quiz_live_rooms set host_id = v_next
       where code = v_code and host_id = r.host_id returning * into r;
    end if;
  end if;

  if p_action in ('get', 'join') then
    null;

  elsif p_action = 'start' then
    if r.host_id <> uid then raise exception 'quiz_live_host_only' using errcode = '42501'; end if;
    -- Double appui : la manche est déjà lancée, on renvoie simplement son état.
    if r.phase in ('lobby', 'finished') then
      delete from public.quiz_live_players
       where room_code = v_code and user_id <> uid and last_seen < now() - interval '60 seconds';
      perform public.quiz_live_open_vote(v_code);
    end if;

  elsif p_action = 'vote' then
    if r.phase = 'vote' and p_value = any(r.themes) then
      update public.quiz_live_players set vote = p_value where room_code = v_code and user_id = uid;
      -- Tout le monde a voté : on n'attend pas la fin du chrono.
      if not exists (select 1 from public.quiz_live_players
                      where room_code = v_code and vote is null and last_seen > now() - interval '15 seconds') then
        update public.quiz_live_rooms set phase_ends_at = least(phase_ends_at, now() + interval '2 seconds')
         where code = v_code;
      end if;
    end if;

  elsif p_action = 'answer' then
    -- `p_question_index` : une réponse arrivée en retard ne compte jamais pour
    -- la question suivante. Première réponse définitive.
    if r.phase = 'question' and p_question_index = r.question_index and p_choice between 0 and 3 then
      insert into public.quiz_live_answers(room_code, idx, user_id, choice, elapsed_ms)
        values (v_code, r.question_index, uid, p_choice,
                least(15000, greatest(0, extract(epoch from (now() - r.phase_started_at)) * 1000))::integer)
        on conflict do nothing;
      if not exists (select 1 from public.quiz_live_players p
                      where p.room_code = v_code and p.last_seen > now() - interval '15 seconds'
                        and not exists (select 1 from public.quiz_live_answers a
                                         where a.room_code = v_code and a.idx = r.question_index
                                           and a.user_id = p.user_id)) then
        update public.quiz_live_rooms set phase_ends_at = least(phase_ends_at, now() + interval '900 milliseconds')
         where code = v_code;
      end if;
    end if;

  elsif p_action = 'react' then
    if p_value in ('🔥', '😂', '😱', '👏', '💀', '❤️') then
      update public.quiz_live_players set reaction = p_value, reacted_at = clock_timestamp()
       where room_code = v_code and user_id = uid
         and (reacted_at is null or reacted_at < clock_timestamp() - interval '700 milliseconds');
    end if;

  elsif p_action = 'kick' then
    if r.host_id <> uid then raise exception 'quiz_live_host_only' using errcode = '42501'; end if;
    if p_value is null or p_value = uid::text then raise exception 'quiz_live_invalid' using errcode = '22023'; end if;
    delete from public.quiz_live_players where room_code = v_code and user_id::text = p_value;
    if found then
      update public.quiz_live_rooms set kicked = array_append(kicked, p_value::uuid) where code = v_code;
    end if;

  elsif p_action = 'leave' then
    delete from public.quiz_live_players where room_code = v_code and user_id = uid;
    if r.host_id = uid then
      select user_id into v_next from public.quiz_live_players
       where room_code = v_code order by (last_seen > now() - interval '15 seconds') desc, joined_at limit 1;
      if v_next is null then
        delete from public.quiz_live_rooms where code = v_code;
      else
        update public.quiz_live_rooms set host_id = v_next where code = v_code;
      end if;
    end if;
    return jsonb_build_object('left', true);

  else
    raise exception 'quiz_live_invalid' using errcode = '22023';
  end if;

  return public.quiz_live_state(v_code, uid);
end;
$$;

revoke all on function public.quiz_live_points(integer, integer, boolean) from public, anon, authenticated;
revoke all on function public.quiz_live_open_vote(text) from public, anon, authenticated;
revoke all on function public.quiz_live_advance(text) from public, anon, authenticated;
revoke all on function public.quiz_live_state(text, uuid) from public, anon, authenticated;
revoke all on function public.quiz_live_action(text, text, text, integer, integer, boolean, text, integer, integer) from public, anon;
grant execute on function public.quiz_live_action(text, text, text, integer, integer, boolean, text, integer, integer) to authenticated;

notify pgrst, 'reload schema';
