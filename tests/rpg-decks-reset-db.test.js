import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

const migration = await readFile(new URL('../supabase/rpg-decks-depart-reset.sql', import.meta.url), 'utf8');

test('PostgreSQL réel : reset ciblé, relançable, protégé contre les anciens clients', async () => {
  const db = new PGlite();
  try {
    await db.exec(`create table public.rpg_sablier_progress (
      user_id text primary key, state jsonb not null default '{}', updated_at timestamptz not null default now()
    );`);
    const progression = {
      collection: ['kraken'], acquis: { gel: true, cartes: ['tarek'] },
      bourse: { credits: 420 }, histoire: { etagesVaincus: ['listes-1'] },
      profil: { xp: 120 }, quetes: { inconnue: true }, futurChamp: { intact: 42 },
    };
    for (const id of ['a', 'b', 'c', 'd']) await db.query(
      'insert into public.rpg_sablier_progress(user_id, state) values ($1, $2)',
      [id, JSON.stringify({ ...progression, decks: [{ id: `maison-${id}` }], supprimes: [{ id: 'ancien' }] })],
    );
    await db.exec(migration);
    const relire = async (id = 'a') => (await db.query('select state from public.rpg_sablier_progress where user_id=$1', [id])).rows[0].state;
    const ecrire = async (state, id = 'a') => db.query('update public.rpg_sablier_progress set state=$1 where user_id=$2', [JSON.stringify(state), id]);
    for (const id of ['a', 'b', 'c', 'd']) assert.deepEqual(await relire(id), { ...progression, decks: [], supprimes: [], decksVersion: 1 }, 'tous les autres champs restent strictement identiques');

    const nouveau = { id: 'maison-neuf', decksVersion: 1, majLe: '2026-12-02' };
    await ecrire({ ...progression, decksVersion: 1, decks: [nouveau, { id: 'maison-ancien', majLe: '2099-01-01' }], supprimes: [] });
    assert.deepEqual((await relire()).decks, [nouveau], 'seuls les nouveaux decks sont acceptés');
    await db.exec(migration);
    assert.deepEqual((await relire()).decks, [nouveau], 'relancer le SQL ne supprime pas les créations actuelles');

    await ecrire({ ...progression, profil: { xp: 150 }, decks: [{ id: 'maison-ancien' }], supprimes: [{ id: nouveau.id }] });
    assert.deepEqual(await relire(), { ...progression, profil: { xp: 150 }, decksVersion: 1, decks: [nouveau], supprimes: [] }, 'ancien client : progression acceptée, casier actuel préservé');

    const pierre = { id: nouveau.id, majLe: '2026-12-03' };
    await ecrire({ ...progression, decksVersion: 1, decks: [], supprimes: [pierre] });
    assert.deepEqual((await relire()).decks, []);
    assert.deepEqual((await relire()).supprimes, [pierre], 'les nouvelles suppressions restent possibles');
    await ecrire({ ...progression, decks: [nouveau], supprimes: [] });
    assert.deepEqual((await relire()).supprimes, [pierre], 'un ancien client ne peut effacer une nouvelle suppression');
    assert.deepEqual((await relire()).decks, []);

    await db.query('insert into public.rpg_sablier_progress(user_id,state) values ($1,$2)', ['ancien-client-neuf', JSON.stringify({ ...progression, decks: [{ id: 'ancien' }] })]);
    assert.deepEqual(await relire('ancien-client-neuf'), { ...progression, decksVersion: 1, decks: [], supprimes: [] }, 'première sauvegarde depuis un ancien appareil');
  } finally { await db.close(); }
});
