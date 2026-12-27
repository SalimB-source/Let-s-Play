// Règles du quizz en direct côté navigateur (le serveur est testé dans
// quiz-live-db.test.js). Lancer avec `npm run check:quiz-live`.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  LIVE_DURATIONS, LIVE_REACTIONS, LIVE_SEATS, betterOffset, cleanLiveCode, liveErrorCode, liveXp, pollDelay, previousRanks,
} from '../src/quizzes/live/liveApi.js';
import { LIVE_COPY } from '../src/quizzes/live/liveCopy.js';
import { createState, reduce } from '../src/achievements/engine.js';

const sql = await readFile(new URL('../supabase/quiz-live.sql', import.meta.url), 'utf8');

test('un code se tape en minuscules, avec des tirets ou des lettres ambiguës', () => {
  assert.equal(cleanLiveCode(' ab-2k9 '), 'AB2K9');
  assert.equal(cleanLiveCode('O0I1LABCDEF'), 'ABCDE');
  assert.equal(cleanLiveCode(null), '');
});

test('les durées, les places et les réactions sont celles du serveur', () => {
  for (const [phase, ms] of Object.entries(LIVE_DURATIONS)) {
    assert.match(sql, new RegExp(`phase = '${phase}'[^;]*interval '${ms / 1000} seconds'`), phase);
  }
  assert.ok(sql.includes(`between ${LIVE_SEATS.min} and ${LIVE_SEATS.max}`));
  assert.ok(sql.includes(`p_value in (${LIVE_REACTIONS.map((emoji) => `'${emoji}'`).join(', ')})`));
});

test('l’horloge garde la mesure la plus fiable', () => {
  const first = betterOffset(null, new Date(10_500).toISOString(), 9_900, 10_100);
  assert.deepEqual(first, { roundTrip: 200, offset: 500 });
  assert.equal(betterOffset(first, new Date(99_000).toISOString(), 10_000, 11_000), first);
  assert.equal(betterOffset(first, new Date(20_400).toISOString(), 19_980, 20_020).offset, 400);
});

test('la lecture tombe juste après la fin de la phase', () => {
  assert.equal(pollDelay('question', 5000), 1000);
  assert.equal(pollDelay('question', 300), 360);
  assert.equal(pollDelay('lobby', NaN), 1500);
  assert.equal(pollDelay('question', -500), 120);
});

test('le classement s’anime depuis l’ancien rang', () => {
  const players = [{ id: 'a', score: 1800, gained: 1000 }, { id: 'b', score: 1500, gained: 0 }, { id: 'c', score: 900, gained: 900 }];
  assert.deepEqual(previousRanks(players), { b: 0, a: 1, c: 2 });
});

test('l’XP récompense une vraie partie, une fois par jour', () => {
  const state = { me: 'a', players: [{ id: 'a', score: 9000 }, { id: 'b', score: 4000 }] };
  assert.equal(liveXp(state), 1200);
  assert.equal(liveXp({ ...state, me: 'b' }), 400);
  assert.equal(liveXp({ me: 'a', players: [{ id: 'a', score: 9000 }] }), 0);
  const play = (current, points, at) => reduce(current, { type: 'quiz_live_played', points, at }).state;
  let progress = play(createState(), 1200, '2026-12-27T20:00:00.000Z');
  progress = play(progress, 400, '2026-12-27T20:30:00.000Z');
  assert.deepEqual(Object.values(progress.quizPoints), [1200]);
  progress = play(progress, 700, '2026-12-29T20:00:00.000Z');
  assert.deepEqual(Object.values(progress.quizPoints).sort(), [1200, 700]);
  assert.deepEqual(progress.sets.quizzes_played || [], []);
});

test('les erreurs du serveur ont toutes un message, dans les trois langues', () => {
  const codes = new Set([...sql.matchAll(/raise exception 'quiz_live_(\w+)'/g)].map((match) => match[1]));
  for (const code of codes) assert.equal(liveErrorCode({ message: `quiz_live_${code}` }), code);
  assert.equal(liveErrorCode({ message: 'fetch failed' }), 'network');
  const keys = (value) => (value && typeof value === 'object' ? Object.entries(value).flatMap(([k, v]) => [k, ...keys(v).map((x) => `${k}.${x}`)]) : []);
  for (const lang of ['en', 'ar']) assert.deepEqual(keys(LIVE_COPY[lang]).sort(), keys(LIVE_COPY.fr).sort(), lang);
  for (const lang of Object.values(LIVE_COPY)) for (const code of codes) assert.ok(lang.errors[code], code);
});

test('aucune question du direct n’est publiée dans le dépôt', () => {
  assert.doesNotMatch(sql, /insert into public\.quiz_live_(questions|themes)/i);
});
