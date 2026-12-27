// Tests du quizz en direct sur le VRAI SQL (supabase/quiz-live.sql dans PGlite).
// La banque réelle est privée : on joue ici avec des questions factices, dont
// la bonne réponse est toujours « bon ». Lancer avec `npm run check:quiz-live`.
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const STUBS = `
create role anon nologin; create role authenticated nologin; create role service_role nologin bypassrls;
create schema auth;
create table auth.users (id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
grant usage on schema auth to anon, authenticated;
grant execute on function auth.uid() to anon, authenticated;
alter default privileges in schema public grant all on tables to anon, authenticated;
alter default privileges in schema public grant all on functions to anon, authenticated;
create table public.profiles (id uuid primary key, username text, display_name text, avatar_url text);
`;
const uid = (n) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const ERR = (message) => (error) => error.message === message;
let db;
let sql;

async function call(n, action, args = {}) {
  return db.transaction(async (tx) => {
    await tx.query('set local role authenticated');
    await tx.query(`select set_config('request.jwt.claim.sub', $1, true)`, [uid(n)]);
    const names = Object.keys(args);
    const list = ['p_action => $1', ...names.map((name, i) => `p_${name} => $${i + 2}`)].join(', ');
    const { rows } = await tx.query(`select public.quiz_live_action(${list}) as s`, [action, ...names.map((k) => args[k])]);
    return rows[0].s;
  });
}
const create = (n, args = {}) => call(n, 'create', { max_players: 4, question_count: 5, public: true, ...args });
/** Fait comme si la phase en cours venait d'arriver à échéance. */
const expire = (code) => db.query(
  `update public.quiz_live_rooms set phase_started_at = phase_started_at - (phase_ends_at - now()), phase_ends_at = now() where code = $1`, [code]);
const goodChoice = (state) => state.question.choices.findIndex((choice) => choice.fr === 'bon');
const me = (state) => state.players.find((p) => p.id === state.me);

before(async () => {
  db = new PGlite();
  await db.exec(STUBS);
  sql = await readFile(new URL('../supabase/quiz-live.sql', import.meta.url), 'utf8');
  await db.exec(sql);
  for (let n = 1; n <= 25; n += 1) {
    await db.query('insert into auth.users values ($1)', [uid(n)]);
    await db.query('insert into public.profiles values ($1, $2, $3)', [uid(n), `j${n}`, `Joueur ${n}`]);
  }
  for (let t = 1; t <= 12; t += 1) {
    await db.query('insert into public.quiz_live_themes(slug, labels) values ($1, $2)', [`theme-${t}`, { fr: `Thème ${t}` }]);
    for (let q = 1; q <= 20; q += 1) {
      await db.query(
        'insert into public.quiz_live_questions(id, theme, difficulty, prompt, choices, answer, why) values ($1,$2,$3,$4,$5,$6,$7)',
        [`t${t}-q${q}`, `theme-${t}`, q <= 7 ? 1 : q <= 15 ? 2 : 3, { fr: `Q${q}` },
          JSON.stringify([{ fr: 'faux 1' }, { fr: 'faux 2' }, { fr: 'bon' }, { fr: 'faux 3' }]), 2, { fr: 'parce que' }]);
    }
  }
});
after(() => db?.close());
beforeEach(() => db.exec('delete from public.quiz_live_rooms; delete from public.quiz_live_sessions; delete from public.quiz_live_seen;'));

test('le script est rejouable et réservé aux comptes', async () => {
  await db.exec(sql);
  await assert.rejects(db.transaction(async (tx) => {
    await tx.query('set local role anon');
    await tx.query(`select public.quiz_live_action('list')`);
  }), (e) => e.code === '42501');
  await assert.rejects(db.transaction(async (tx) => {
    await tx.query('set local role authenticated');
    await tx.query(`select public.quiz_live_action('list')`);
  }), ERR('quiz_live_auth'));
});

test('un joueur ne peut lire ni la banque ni les fonctions internes', async () => {
  for (const query of [
    'select * from public.quiz_live_questions', 'select * from public.quiz_live_draws',
    'select * from public.quiz_live_answers', `select public.quiz_live_state('AAAAA', '${uid(1)}')`,
    `select public.quiz_live_advance('AAAAA')`,
  ]) {
    await assert.rejects(db.transaction(async (tx) => {
      await tx.query('set local role authenticated');
      await tx.query(query);
    }), (e) => e.code === '42501', query);
  }
});

test('le nombre de places est borné de 1 à 20 et respecté', async () => {
  for (const max of [0, 21, null]) await assert.rejects(create(1, { max_players: max }), ERR('quiz_live_invalid'));
  const { code } = await create(1, { max_players: 2 });
  assert.match(code, /^[A-HJKMNP-Z2-9]{5}$/);
  await call(2, 'join', { code: code.toLowerCase() });
  await assert.rejects(call(3, 'join', { code }), ERR('quiz_live_full'));
  await call(2, 'join', { code }); // revenir dans son salon reste possible
  const big = await create(4, { max_players: 20 });
  for (let n = 5; n <= 23; n += 1) await call(n, 'join', { code: big.code });
  await assert.rejects(call(24, 'join', { code: big.code }), ERR('quiz_live_full'));
});

test('seul l’admin lance, exclut, et un exclu ne revient pas', async () => {
  const { code } = await create(1);
  await call(2, 'join', { code });
  await assert.rejects(call(2, 'start', { code }), ERR('quiz_live_host_only'));
  await assert.rejects(call(2, 'kick', { code, value: uid(1) }), ERR('quiz_live_host_only'));
  await call(1, 'kick', { code, value: uid(2) });
  await assert.rejects(call(2, 'join', { code }), ERR('quiz_live_kicked'));
});

test('les 5 thèmes changent entièrement d’une manche à l’autre', async () => {
  const { code } = await create(1);
  let previous = [];
  for (let round = 0; round < 6; round += 1) {
    const slugs = (await call(1, 'start', { code })).themes.map((t) => t.slug);
    assert.equal(new Set(slugs).size, 5);
    assert.deepEqual(slugs.filter((slug) => previous.includes(slug)), []);
    previous = slugs;
    await db.query(`update public.quiz_live_rooms set phase = 'finished', phase_ends_at = null where code = $1`, [code]);
  }
  // Même après la fermeture du salon : l'admin retrouve 5 autres thèmes.
  const next = await create(1);
  const slugs = (await call(1, 'start', { code: next.code })).themes.map((t) => t.slug);
  assert.deepEqual(slugs.filter((slug) => previous.includes(slug)), []);
});

test('la majorité l’emporte, et la roulette ne départage que les ex æquo', async () => {
  const { code } = await create(1);
  for (const n of [2, 3, 4]) await call(n, 'join', { code });
  const [a, b, c] = (await call(1, 'start', { code })).themes.map((t) => t.slug);
  await call(1, 'vote', { code, value: b });
  await call(2, 'vote', { code, value: a });
  await call(3, 'vote', { code, value: 'theme-inconnu' });
  await call(3, 'vote', { code, value: a });
  await call(3, 'vote', { code, value: b }); // changer d'avis est permis
  await expire(code);
  let state = await call(1, 'get', { code });
  assert.equal(state.phase, 'theme');
  assert.equal(state.theme, b);
  assert.deepEqual(state.tied, [b]);

  await db.query(`update public.quiz_live_rooms set phase = 'finished', phase_ends_at = null where code = $1`, [code]);
  const second = (await call(1, 'start', { code })).themes.map((t) => t.slug);
  await call(1, 'vote', { code, value: second[0] });
  await call(2, 'vote', { code, value: second[2] });
  await expire(code);
  state = await call(1, 'get', { code });
  assert.deepEqual([...state.tied].sort(), [second[0], second[2]].sort());
  assert.ok(state.tied.includes(state.theme));
  assert.ok(c);
});

test('partie complète : secret, points, combo, finale doublée, classement', async () => {
  const { code } = await create(1);
  await call(2, 'join', { code });
  await call(3, 'join', { code });
  await call(1, 'start', { code });
  await expire(code); await call(1, 'get', { code });
  await expire(code);
  let expected = 0;
  let lastDifficulty = 0;
  for (let q = 0; q < 5; q += 1) {
    let state = await call(1, 'get', { code });
    assert.equal(state.phase, 'question');
    assert.equal(state.question_index, q);
    assert.equal(state.question.answer, null);
    assert.equal(state.question.why, null);
    assert.deepEqual(state.history, Array(q).fill(true), 'l’historique s’arrête avant la question en cours');
    assert.ok(state.question.difficulty >= lastDifficulty, 'de plus en plus dur');
    lastDifficulty = state.question.difficulty;
    const good = goodChoice(state);

    const mine = await call(1, 'answer', { code, choice: good, question_index: q });
    assert.equal(me(mine).choice, good);
    assert.equal(me(mine).score, expected, 'le score ne bouge pas avant la révélation');
    await call(1, 'answer', { code, choice: (good + 1) % 4, question_index: q }); // ignoré : réponse définitive
    await call(2, 'answer', { code, choice: (good + 1) % 4, question_index: q });
    await call(3, 'answer', { code, choice: good, question_index: q - 1 });       // ignoré : mauvaise question

    const spy = await call(3, 'get', { code });
    for (const p of spy.players.filter((player) => player.id !== spy.me)) {
      assert.equal(p.choice, null, 'le choix des autres reste caché');
      assert.equal(p.gained, null);
      assert.equal(p.answered, true);
    }
    const { rows: [answer] } = await db.query('select elapsed_ms from public.quiz_live_answers where room_code=$1 and idx=$2 and user_id=$3', [code, q, uid(1)]);
    const points = (500 + Math.round((500 * (15000 - answer.elapsed_ms)) / 15000) + 100 * Math.min(q, 3)) * (q === 4 ? 2 : 1);
    expected += points;

    await expire(code);
    state = await call(2, 'get', { code });
    assert.equal(state.phase, 'reveal');
    assert.equal(state.question.answer, good);
    assert.equal(state.question.why.fr, 'parce que');
    const winner = state.players[0];
    assert.equal(winner.id, uid(1));
    assert.equal(winner.gained, points);
    assert.equal(winner.score, expected);
    assert.equal(winner.streak, q + 1);
    assert.equal(me(state).score, 0);
    assert.deepEqual(state.history, Array(q + 1).fill(false));
    await expire(code);
  }
  const end = await call(3, 'get', { code });
  assert.equal(end.phase, 'finished');
  assert.equal(end.phase_ends_at, null);
  assert.equal(end.players[0].correct, 5);
  assert.equal(end.players[0].score, expected);
  // Revanche : scores remis à zéro, manche suivante.
  const again = await call(1, 'start', { code });
  assert.equal(again.phase, 'vote');
  assert.equal(again.session, 2);
  assert.ok(again.players.every((p) => p.score === 0));
});

test('quand tout le monde a répondu ou voté, on n’attend pas la fin du chrono', async () => {
  const { code } = await create(1);
  await call(2, 'join', { code });
  const started = await call(1, 'start', { code });
  const left = (s) => Date.parse(s.phase_ends_at) - Date.parse(s.server_now);
  assert.ok(left(await call(1, 'vote', { code, value: started.themes[0].slug })) > 10000);
  assert.ok(left(await call(2, 'vote', { code, value: started.themes[0].slug })) <= 2000);
  await expire(code); await call(1, 'get', { code }); await expire(code); await call(1, 'get', { code });
  assert.ok(left(await call(1, 'answer', { code, choice: 0, question_index: 0 })) > 10000);
  assert.ok(left(await call(2, 'answer', { code, choice: 1, question_index: 0 })) <= 900);
});

test('la partie rattrape le temps perdu si plus personne ne lisait l’état', async () => {
  const { code } = await create(1);
  await call(1, 'start', { code });
  await db.query(`update public.quiz_live_rooms set phase_started_at = now() - interval '1 hour', phase_ends_at = now() - interval '59 minutes' where code = $1`, [code]);
  assert.equal((await call(1, 'get', { code })).phase, 'finished');
});

test('les questions déjà vues ressortent en dernier', async () => {
  const { code } = await create(1, { question_count: 5 });
  await call(1, 'start', { code });
  const theme = 'theme-1';
  await db.query(`update public.quiz_live_rooms set themes = array[$2]::text[] where code = $1`, [code, theme]);
  await db.query(`insert into public.quiz_live_seen(user_id, question_id) select $1, 't1-q' || g from generate_series(1, 5) g`, [uid(1)]);
  await expire(code); await call(1, 'get', { code });
  const { rows } = await db.query('select question_id, idx from public.quiz_live_draws where room_code = $1 order by idx', [code]);
  assert.equal(rows.length, 5);
  assert.deepEqual(rows.slice(0, 2).map((r) => r.question_id).sort(), ['t1-q6', 't1-q7']);
});

test('l’admin qui part ou disparaît passe la main ; le dernier ferme le salon', async () => {
  const { code } = await create(1);
  await call(2, 'join', { code });
  await call(3, 'join', { code });
  await call(1, 'leave', { code });
  assert.equal((await call(3, 'get', { code })).host_id, uid(2));
  await db.query(`update public.quiz_live_players set last_seen = now() - interval '2 minutes' where user_id = $1`, [uid(2)]);
  assert.equal((await call(3, 'get', { code })).host_id, uid(3));
  await call(2, 'leave', { code });
  await call(3, 'leave', { code });
  await assert.rejects(call(3, 'get', { code }), ERR('quiz_live_not_found'));
});

test('un salon privé n’apparaît pas dans la liste', async () => {
  const open = await create(1);
  await create(2, { public: false });
  assert.deepEqual((await call(3, 'list')).rooms.map((r) => r.code), [open.code]);
});
