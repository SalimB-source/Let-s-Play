// Exécute la vraie migration dans PostgreSQL (PGlite), avec les rôles de Supabase.
import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';
import { MESURE_EVENEMENTS } from '../src/games/sablierMesure.js';

let db;
const comme = async (role, sql, params) => {
  await db.exec(`set role ${role}`);
  try { return await db.query(sql, params); } finally { await db.exec('reset role'); }
};
const inserer = (role, evenement, detail = null, plateforme = 'web') => comme(role,
  'insert into public.sablier_mesures (evenement, plateforme, version, source, detail) values ($1, $2, $3, $4, $5)',
  [evenement, plateforme, 'v1', null, detail]);

before(async () => {
  db = new PGlite();
  await db.exec(`create role anon nologin; create role authenticated nologin;
    alter default privileges in schema public grant all on tables to anon, authenticated;
    alter default privileges in schema public grant all on sequences to anon, authenticated;`);
  const sql = await readFile(new URL('../supabase/sablier-mesures.sql', import.meta.url), 'utf8');
  await db.exec(sql); await db.exec(sql);
});
after(() => db.close());

test('visiteurs et joueurs ajoutent chaque étape connue du jeu', async () => {
  for (const evenement of MESURE_EVENEMENTS) { await inserer('anon', evenement); await inserer('authenticated', evenement); }
  const { rows } = await db.query('select count(*)::int as n, count(jour)::int as j from public.sablier_mesures');
  assert.deepEqual(rows, [{ n: MESURE_EVENEMENTS.length * 2, j: MESURE_EVENEMENTS.length * 2 }]);
});

test('personne ne lit, ne modifie, n’efface ni n’antidate une mesure', async () => {
  for (const role of ['anon', 'authenticated']) {
    await assert.rejects(comme(role, 'select * from public.sablier_mesures'), /permission denied/);
    await assert.rejects(comme(role, "update public.sablier_mesures set detail = 'x'"), /permission denied/);
    await assert.rejects(comme(role, 'delete from public.sablier_mesures'), /permission denied/);
    await assert.rejects(comme(role, "insert into public.sablier_mesures (evenement, plateforme, jour) values ('accueil_vu', 'web', '2020-01-01')"), /permission denied/);
  }
});

test('les lignes hors bornes sont refusées', async () => {
  await assert.rejects(inserer('anon', 'inconnu'), /sablier_mesures_bornes/);
  await assert.rejects(inserer('anon', 'accueil_vu', null, 'console'), /sablier_mesures_bornes/);
  await assert.rejects(inserer('anon', 'plantage', 'x'.repeat(301)), /sablier_mesures_bornes/);
});
