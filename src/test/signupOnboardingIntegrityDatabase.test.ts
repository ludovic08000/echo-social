// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { beforeAll, afterAll, describe, expect, it } from 'vitest';

const uid = (n: number) => `11111111-1111-4111-8111-${String(n).padStart(12, '0')}`;
let db: PGlite;
const topics = ['science', 'education', 'music'];
const sql = readFileSync('supabase/migrations/20261117160138_signup_onboarding_integrity.sql', 'utf8');
const scalar = async (query: string, args: any[] = []) => Object.values((await db.query(query, args)).rows[0] as any)[0];
const asUser = async (n: number) => {
  await db.exec('RESET ROLE');
  await db.query("SELECT set_config('request.jwt.claim.sub',$1,false)", [uid(n)]);
  await db.exec('SET ROLE authenticated');
};
const create = async (n: number, metadata: any, confirmed = true) => {
  await db.exec('RESET ROLE');
  await db.query('INSERT INTO auth.users(id,raw_user_meta_data,email_confirmed_at) VALUES($1,$2,$3)',
    [uid(n), JSON.stringify(metadata), confirmed ? new Date().toISOString() : null]);
};
const save = (n: number, values = topics, name = 'Nova') => db.query('SELECT public.save_onboarding_preferences($1,$2,$3)', [uid(n), values, name]);

beforeAll(async () => {
  db = new PGlite();
  await db.exec(`
    CREATE ROLE anon; CREATE ROLE authenticated; CREATE ROLE service_role;
    CREATE SCHEMA auth;
    CREATE TABLE auth.users(id uuid PRIMARY KEY,raw_user_meta_data jsonb DEFAULT '{}',email_confirmed_at timestamptz);
    CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql AS $$SELECT nullif(current_setting('request.jwt.claim.sub',true),'')::uuid$$;
    CREATE FUNCTION auth.jwt() RETURNS jsonb LANGUAGE sql AS $$SELECT '{}'::jsonb$$;
    GRANT USAGE ON SCHEMA public,auth TO authenticated,anon,service_role;
    CREATE TABLE profiles(user_id uuid PRIMARY KEY REFERENCES auth.users ON DELETE CASCADE,
      name text DEFAULT 'test', interests text[] DEFAULT ARRAY['public-profile-interest'],
      onboarding_completed boolean DEFAULT false,onboarding_step smallint DEFAULT 0,phone_number text UNIQUE);
    CREATE TABLE user_interests(user_id uuid,interest_type text,interest_value text,explicit boolean,weight numeric,
      UNIQUE(user_id,interest_type,interest_value));
    CREATE TABLE user_feed_preferences(user_id uuid PRIMARY KEY,priority_topics text[],weight_friends integer DEFAULT 60);
    CREATE TABLE zeus_user_settings(user_id uuid PRIMARY KEY,custom_name text);
    CREATE FUNCTION handle_new_user() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER AS $$
      BEGIN INSERT INTO public.profiles(user_id) VALUES(NEW.id); RETURN NEW; END $$;
    CREATE TRIGGER on_auth_user_created AFTER INSERT ON auth.users FOR EACH ROW EXECUTE FUNCTION handle_new_user();
    INSERT INTO auth.users(id,raw_user_meta_data,email_confirmed_at) VALUES('${uid(99)}','{}',now());
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT EXECUTE ON FUNCTIONS TO anon,authenticated,service_role;
  `);
  const legacy = readFileSync('supabase/migrations/20260927221752_harden_remaining_privileged_surfaces.sql','utf8');
  await db.exec(legacy.slice(0, legacy.indexOf('REVOKE EXECUTE ON FUNCTION public.get_onboarding_state')));
  await db.exec(sql);
  for (let n = 1; n <= 4; n++) await create(n, { date_of_birth: '1990-01-01' });
}, 30000);
afterAll(async () => { await db?.close(); });

describe('actual SQL signup and preference guarantees', () => {
  it('rejects new underage, missing and invalid birthdays at Auth insertion', async () => {
    for (const dob of [undefined, '2010-01-01', '1990-02-30', '2020-01-01']) {
      await expect(create(10, { date_of_birth: dob })).rejects.toThrow(/SIGNUP_/);
      expect(await scalar('SELECT count(*) FROM auth.users WHERE id=$1', [uid(10)])).toBe(0);
    }
  });

  it('accepts the eighteenth birthday and rejects the following day, including leap dates', async () => {
    await db.exec('RESET ROLE');
    expect(await scalar("SELECT signup_private.adult_birth_date('2008-11-17','2026-11-17')::text")).toBe('2008-11-17');
    await expect(db.query("SELECT signup_private.adult_birth_date('2008-11-18','2026-11-17')")).rejects.toThrow('SIGNUP_ADULT_REQUIRED');
    await expect(db.query("SELECT signup_private.adult_birth_date('2008-02-29','2026-02-28')")).rejects.toThrow('SIGNUP_ADULT_REQUIRED');
    expect(await scalar("SELECT signup_private.adult_birth_date('2008-02-29','2026-03-01')::text")).toBe('2008-02-29');
  });

  it('does not revoke or revalidate existing accounts during unrelated updates', async () => {
    await db.exec('RESET ROLE');
    await db.query("UPDATE auth.users SET email_confirmed_at=now() WHERE id=$1",[uid(99)]);
    expect(await scalar('SELECT count(*) FROM auth.users WHERE id=$1',[uid(99)])).toBe(1);
  });

  it('captures the phone privately before Auth metadata and JWT payloads are returned', async () => {
    await create(11, { date_of_birth: '1990-01-01', signup_contact: { phone_number: '06 00 00 00 11' } }, false);
    expect(await scalar('SELECT raw_user_meta_data FROM auth.users WHERE id=$1',[uid(11)])).not.toHaveProperty('signup_contact');
    expect(await scalar('SELECT phone_number FROM signup_private.pending_contacts WHERE user_id=$1',[uid(11)])).toBe('+33600000011');
    expect(await scalar('SELECT phone_number FROM profiles WHERE user_id=$1',[uid(11)])).toBeNull();
    await asUser(11);
    await expect(db.query('SELECT public.finalize_signup_contact($1)',[uid(11)])).rejects.toThrow('EMAIL_CONFIRMATION_REQUIRED');
    await db.exec('RESET ROLE');
    await db.query('UPDATE auth.users SET email_confirmed_at=now() WHERE id=$1',[uid(11)]);
    await asUser(11);
    expect(await scalar('SELECT public.finalize_signup_contact($1)',[uid(11)])).toEqual({ status: 'saved' });
    await db.exec('RESET ROLE');
    expect(await scalar('SELECT phone_number FROM profiles WHERE user_id=$1',[uid(11)])).toBe('+33600000011');
    expect(await scalar('SELECT count(*) FROM signup_private.pending_contacts WHERE user_id=$1',[uid(11)])).toBe(0);
  });

  it('saves an exact snapshot while keeping implicit interests, other types and other accounts', async () => {
    await asUser(1); await save(1);
    await db.exec('RESET ROLE');
    await db.query("INSERT INTO user_interests VALUES($1,'category','art',false,0.7),($1,'creator','creator-a',true,0.8),($2,'category','science',true,1)",[uid(1),uid(2)]);
    await asUser(1); await save(1,['education','music','sport'],'Atlas');
    await db.exec('RESET ROLE');
    const values = (await db.query('SELECT interest_value FROM user_interests WHERE user_id=$1 ORDER BY interest_value',[uid(1)])).rows;
    expect(values).toEqual(['art','creator-a','education','music','sport'].map(interest_value => ({ interest_value })));
    expect(await scalar('SELECT count(*) FROM user_interests WHERE user_id=$1',[uid(2)])).toBe(1);
    expect(await scalar('SELECT priority_topics FROM user_feed_preferences WHERE user_id=$1',[uid(1)])).toEqual(['education','music','sport']);
    expect(await scalar('SELECT weight_friends FROM user_feed_preferences WHERE user_id=$1',[uid(1)])).toBe(60);
    expect(await scalar('SELECT interests FROM profiles WHERE user_id=$1',[uid(1)])).toEqual(['public-profile-interest']);
  });

  it('rolls every preference write back when a later write fails', async () => {
    await db.exec('RESET ROLE');
    await db.exec("ALTER TABLE zeus_user_settings ADD CONSTRAINT test_name CHECK (custom_name <> 'Failure')");
    await asUser(3);
    await expect(save(3, topics, 'Failure')).rejects.toThrow();
    await db.exec('RESET ROLE');
    expect(await scalar('SELECT count(*) FROM user_interests WHERE user_id=$1',[uid(3)])).toBe(0);
    expect(await scalar('SELECT count(*) FROM user_feed_preferences WHERE user_id=$1',[uid(3)])).toBe(0);
    await db.exec('ALTER TABLE zeus_user_settings DROP CONSTRAINT test_name');
  });

  it('rejects cross-account preference and phone calls', async () => {
    await asUser(1);
    await expect(save(2)).rejects.toThrow('forbidden');
    await expect(db.query('SELECT public.finalize_signup_contact($1,$2,true)',[uid(2),null])).rejects.toThrow('forbidden');
  });

  it('rejects malformed choices without partial writes', async () => {
    await asUser(4);
    for (const values of [[],['science','science','music'],['science','music','admin']]) await expect(save(4,values)).rejects.toThrow(/ONBOARDING_/);
    await expect(save(4,topics,'a'.repeat(21))).rejects.toThrow(/ONBOARDING_/);
    await db.exec('RESET ROLE');
    expect(await scalar('SELECT count(*) FROM user_interests WHERE user_id=$1',[uid(4)])).toBe(0);
  });

  it('keeps drafts retryable after a phone conflict and allows an explicit skip', async () => {
    await create(12,{date_of_birth:'1990-01-01',signup_contact:{phone_number:'+33600000011'}});
    await asUser(12);
    expect(await scalar('SELECT public.finalize_signup_contact($1)',[uid(12)])).toEqual({status:'conflict'});
    await db.exec('RESET ROLE');
    expect(await scalar('SELECT count(*) FROM signup_private.pending_contacts WHERE user_id=$1',[uid(12)])).toBe(1);
    await asUser(12);
    expect(await scalar('SELECT public.finalize_signup_contact($1,$2,true)',[uid(12),null])).toEqual({status:'none'});
  });

  it('allows correction after a conflict and removes private drafts on account deletion', async () => {
    await create(13,{date_of_birth:'1990-01-01',signup_contact:{phone_number:'+33600000011'}});
    await asUser(13);
    expect(await scalar('SELECT public.finalize_signup_contact($1,$2)',[uid(13),'+33600000013'])).toEqual({status:'saved'});
    await db.exec('RESET ROLE');
    expect(await scalar('SELECT phone_number FROM profiles WHERE user_id=$1',[uid(13)])).toBe('+33600000013');
    await create(14,{date_of_birth:'1990-01-01',signup_contact:{phone_number:'+33600000014'}},false);
    await db.query('DELETE FROM auth.users WHERE id=$1',[uid(14)]);
    expect(await scalar('SELECT count(*) FROM signup_private.pending_contacts WHERE user_id=$1',[uid(14)])).toBe(0);
  });

  it('does not leave a contact draft when the account transaction fails', async () => {
    await db.exec('RESET ROLE');
    await db.exec(`ALTER TABLE profiles ADD CONSTRAINT test_profile_reject CHECK(user_id <> '${uid(15)}')`);
    await expect(create(15,{date_of_birth:'1990-01-01',signup_contact:{phone_number:'+33600000015'}})).rejects.toThrow();
    expect(await scalar('SELECT count(*) FROM signup_private.pending_contacts WHERE user_id=$1',[uid(15)])).toBe(0);
    await db.exec('ALTER TABLE profiles DROP CONSTRAINT test_profile_reject');
  });

  it('closes anonymous execution and direct access to contact drafts despite inherited grants', async () => {
    await db.exec('RESET ROLE');
    for (const fn of ['public.save_onboarding_preferences(uuid,text[],text)','public.finalize_signup_contact(uuid,text,boolean)']) {
      expect(await scalar("SELECT has_function_privilege('anon',$1,'EXECUTE')",[fn])).toBe(false);
    }
    await asUser(1);
    await expect(db.query('SELECT * FROM signup_private.pending_contacts')).rejects.toThrow(/permission denied/);
    await db.exec('SET ROLE anon');
    await expect(save(1)).rejects.toThrow(/permission denied/);
  });

  it('preserves the existing server checkpoints and completion contract', async () => {
    await asUser(4); await save(4);
    expect((await scalar('SELECT get_onboarding_state($1)',[uid(4)]) as any).has_interests).toBe(true);
    for (const step of [0,1]) await db.query('SELECT advance_onboarding_step($1,$2::smallint)',[uid(4),step]);
    expect(await scalar('SELECT complete_onboarding($1)',[uid(4)])).toBe(true);
  });
});
