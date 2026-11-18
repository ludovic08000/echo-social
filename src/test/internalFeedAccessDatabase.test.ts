// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, afterAll, expect, it } from 'vitest';
let db: PGlite;
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon;create role authenticated;create role service_role bypassrls;
    create schema auth;create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
    grant usage on schema auth to authenticated;
    create function public.has_role(uuid,text) returns bool language sql stable as $$select $1='00000000-0000-4000-8000-000000000001'::uuid and $2='admin'$$;
    create table ab_tests(id int primary key,value jsonb);create table feed_algorithm_config(key text primary key,value jsonb);
    alter table ab_tests enable row level security;alter table feed_algorithm_config enable row level security;
    create policy "Authenticated users can view ab_tests" on ab_tests for select to authenticated using(true);
    create policy "Anyone can read algorithm config" on feed_algorithm_config for select to authenticated using(true);
    create policy admin_all on ab_tests for all to authenticated using(has_role(auth.uid(),'admin')) with check(has_role(auth.uid(),'admin'));
    create policy admin_all on feed_algorithm_config for all to authenticated using(has_role(auth.uid(),'admin')) with check(has_role(auth.uid(),'admin'));
    create policy legacy_drift_read on ab_tests for select to authenticated using(true);
    grant all on ab_tests,feed_algorithm_config to anon,authenticated,service_role;
    insert into ab_tests values(1,'{"split":50}');insert into feed_algorithm_config values('weights','{"friend_boost":8}');`);
  await db.exec(readFileSync('supabase/migrations/20261118141427_restrict_internal_feed_configuration.sql','utf8'));
}, 30000);
afterAll(async () => { await db?.close(); });
it('blocks ordinary users even if an extra historical read policy survives', async () => {
  await db.exec("reset role;select set_config('test.uid','00000000-0000-4000-8000-000000000002',false);set role authenticated");
  expect((await db.query('select * from ab_tests')).rows).toHaveLength(0);
  expect((await db.query('select * from feed_algorithm_config')).rows).toHaveLength(0);
});
it('preserves administrator read/write and the server’s feed configuration', async () => {
  await db.exec("reset role;select set_config('test.uid','00000000-0000-4000-8000-000000000001',false);set role authenticated");
  expect((await db.query('select value from ab_tests')).rows).toEqual([{value:{split:50}}]);
  expect((await db.query('update ab_tests set value=value returning id')).rows).toHaveLength(1);
  await db.exec('reset role;set role service_role');
  expect((await db.query('select value from feed_algorithm_config')).rows).toEqual([{value:{friend_boost:8}}]);
});
it('refuses anonymous access to internal experiments', async () => {
  await db.exec('reset role;set role anon');
  await expect(db.query('select * from ab_tests')).rejects.toThrow(/permission denied/);
  await expect(db.query('select * from feed_algorithm_config')).rejects.toThrow(/permission denied/);
});
