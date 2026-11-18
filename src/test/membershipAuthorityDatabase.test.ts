// @vitest-environment node
import { PGlite } from '@electric-sql/pglite';
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, beforeEach, expect, it } from 'vitest';

let db: PGlite;
const id = (n: number) => `00000000-0000-4000-8000-${String(n).padStart(12, '0')}`;
const asUser = async (n: number) => {
  await db.exec('reset role');
  await db.query("select set_config('test.uid',$1,false)", [id(n)]);
  await db.exec('set role authenticated');
};
beforeAll(async () => {
  db = new PGlite();
  await db.exec(`create role anon; create role authenticated; create role service_role bypassrls;
    create schema auth;
    create function auth.uid() returns uuid language sql stable as $$select nullif(current_setting('test.uid',true),'')::uuid$$;
    grant usage on schema auth to authenticated,anon,service_role;
    create table conversations(id uuid primary key default gen_random_uuid(),is_group bool default false,created_by uuid,name text,created_at timestamptz default now(),updated_at timestamptz default now(),disappearing_after_read bool default false,disappearing_seconds int,enable_sender_keys bool default false);
    create table conversation_participants(id uuid default gen_random_uuid(),conversation_id uuid references conversations(id),user_id uuid,joined_at timestamptz default now(),last_read_at timestamptz,unique(conversation_id,user_id));
    create function is_conversation_participant(conv_id uuid,uid uuid) returns bool language sql stable security definer set search_path='' as $$select exists(select 1 from public.conversation_participants where conversation_id=conv_id and user_id=uid)$$;
    alter table conversations enable row level security; alter table conversation_participants enable row level security;
    create policy conv_select on conversations for select to authenticated using(is_conversation_participant(id,auth.uid()));
    create policy conv_update on conversations for update to authenticated using(is_conversation_participant(id,auth.uid())) with check(is_conversation_participant(id,auth.uid()));
    create policy cp_select on conversation_participants for select to authenticated using(is_conversation_participant(conversation_id,auth.uid()));
    create policy cp_update on conversation_participants for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());
    create policy cp_delete on conversation_participants for delete to authenticated using(user_id=auth.uid());
    create policy legacy_self_insert on conversation_participants for insert to authenticated with check(user_id=auth.uid());
    create table groups(id uuid primary key default gen_random_uuid(),name text,privacy text,created_by uuid);
    create table group_members(id uuid default gen_random_uuid(),group_id uuid references groups(id),user_id uuid,role text default 'member',joined_at timestamptz default now(),unique(group_id,user_id));
    alter table groups enable row level security; alter table group_members enable row level security;
    create policy group_read on groups for select using(true);
    create policy group_insert on groups for insert to authenticated with check(created_by=auth.uid());
    create policy group_update on groups for update to authenticated using(exists(select 1 from group_members where group_id=groups.id and user_id=auth.uid() and role='admin'));
    create function is_group_member(_group_id uuid,_user_id uuid) returns bool language sql stable security definer set search_path=public as $$select exists(select 1 from group_members where group_id=_group_id and user_id=_user_id)$$;
    create policy member_read on group_members for select to authenticated using(user_id=auth.uid() or is_group_member(group_id,auth.uid()));
    create policy "Users can join groups" on group_members for insert with check(user_id=auth.uid());
    create policy "Admins can update member roles" on group_members for update using(exists(select 1 from group_members gm where gm.group_id=group_members.group_id and gm.user_id=auth.uid() and gm.role='admin'));
    create policy "Users can leave groups" on group_members for delete using(user_id=auth.uid());
    create function handle_new_group() returns trigger language plpgsql security definer set search_path=public as $$begin insert into group_members(group_id,user_id,role)values(new.id,new.created_by,'admin');return new;end$$;
    create trigger on_group_created after insert on groups for each row execute function handle_new_group();
    grant all on all tables in schema public to authenticated,service_role;
    grant insert(conversation_id,user_id),update(conversation_id,user_id) on conversation_participants to authenticated;
    grant update(group_id,user_id),insert(group_id,user_id,role) on group_members to authenticated;
  `);
  const original = readFileSync('supabase/migrations/20260419143440_756a8622-0c27-49c3-a918-c563213543f8.sql', 'utf8');
  await db.exec(original.slice(original.indexOf('CREATE OR REPLACE FUNCTION public.create_or_get_dm_conversation')));
  await db.exec(readFileSync('supabase/migrations/20261117162110_membership_authority_and_trust_privacy.sql', 'utf8'));
}, 30000);
beforeEach(async () => {
  await db.exec(`reset role;truncate group_members,groups,conversation_participants,conversations cascade;
    insert into conversations(id,created_by)values('${id(10)}','${id(1)}'),('${id(11)}','${id(3)}');
    insert into conversation_participants(conversation_id,user_id)values('${id(10)}','${id(1)}'),('${id(10)}','${id(2)}'),('${id(11)}','${id(3)}');
    insert into groups(id,name,privacy,created_by)values('${id(20)}','public','public','${id(1)}'),('${id(21)}','private','private','${id(3)}');`);
  await asUser(2);
});
afterAll(async () => { await db?.close(); });

it('rejects self-enrolment into someone else’s conversation even with a surviving permissive policy', async () => {
  await expect(db.query('insert into conversation_participants(conversation_id,user_id)values($1,$2)', [id(11), id(2)])).rejects.toThrow(/permission denied|row-level security/);
});
it('rejects relocating one’s existing participant row to a private conversation', async () => {
  await expect(db.query('update conversation_participants set conversation_id=$1 where user_id=$2', [id(11), id(2)])).rejects.toThrow(/permission denied|IMMUTABLE/);
});
it('preserves read markers, self leave and atomic non-friend DM creation', async () => {
  expect((await db.query('update conversation_participants set last_read_at=now() where user_id=$1 returning user_id', [id(2)])).rows).toHaveLength(1);
  const dm = await db.query<{ id: string }>('select create_or_get_dm_conversation($1) as id', [id(3)]);
  expect((await db.query('select user_id from conversation_participants where conversation_id=$1', [dm.rows[0].id])).rows).toHaveLength(2);
  expect((await db.query('delete from conversation_participants where conversation_id=$1 and user_id=$2 returning user_id', [id(10), id(2)])).rows).toHaveLength(1);
});
it('preserves group conversation creation and only creator-authorized member additions', async () => {
  const result = await db.query<{ id: string }>("select create_group_conversation('Amis',$1) as id", [[id(1), id(3)]]);
  const conversation = result.rows[0].id;
  await db.query('select add_group_members($1,$2)', [conversation, [id(4)]]);
  expect((await db.query('select user_id from conversation_participants where conversation_id=$1', [conversation])).rows).toHaveLength(4);
  await asUser(1);
  await expect(db.query('select add_group_members($1,$2)', [conversation, [id(5)]])).rejects.toThrow('forbidden_not_admin');
  await expect(db.query('update conversations set created_by=$1 where id=$2', [id(1), conversation])).rejects.toThrow(/permission denied|IMMUTABLE/);
  await expect(db.query('update conversations set is_group=false where id=$1', [conversation])).rejects.toThrow(/permission denied|IMMUTABLE/);
});
it('allows public self-join as member but refuses self-assigned admin or moderator', async () => {
  for (const role of ['admin', 'moderator']) {
    await expect(db.query('insert into group_members(group_id,user_id,role)values($1,$2,$3)', [id(20), id(2), role])).rejects.toThrow(/row-level security/);
  }
  await db.query('insert into group_members(group_id,user_id)values($1,$2)', [id(20), id(2)]);
  expect((await db.query('select role from group_members where user_id=$1', [id(2)])).rows).toEqual([{ role: 'member' }]);
  expect((await db.query("update group_members set role='admin' where user_id=$1 returning role", [id(2)])).rows).toHaveLength(0);
});
it('refuses joining a private group or enrolling a third party without authority', async () => {
  await expect(db.query('insert into group_members(group_id,user_id)values($1,$2)', [id(21), id(2)])).rejects.toThrow(/row-level security/);
  await expect(db.query('insert into group_members(group_id,user_id)values($1,$2)', [id(20), id(4)])).rejects.toThrow(/row-level security/);
});
it('preserves creator bootstrap, private invitations and existing admin moderation without recursive RLS', async () => {
  await db.query("insert into groups(id,name,privacy,created_by)values($1,'nouveau','private',$2)", [id(22), id(2)]);
  expect((await db.query('select role from group_members where group_id=$1', [id(22)])).rows).toEqual([{ role: 'admin' }]);
  await db.query('insert into group_members(group_id,user_id,role)values($1,$2,\'member\')', [id(22), id(4)]);
  await db.query("update group_members set role='moderator' where group_id=$1 and user_id=$2", [id(22), id(4)]);
  await db.query("update group_members set role='admin' where group_id=$1 and user_id=$2", [id(22), id(4)]);
  await asUser(4);
  await db.query('insert into group_members(group_id,user_id,role)values($1,$2,\'member\')', [id(22), id(5)]);
  expect((await db.query('delete from group_members where group_id=$1 and user_id=$2 returning user_id', [id(22), id(5)])).rows).toHaveLength(1);
});
it('cannot move group membership identities or transfer a group’s ownership via UPDATE', async () => {
  await asUser(1);
  await expect(db.query('update group_members set group_id=$1 where group_id=$2', [id(21), id(20)])).rejects.toThrow(/permission denied|IMMUTABLE/);
  await expect(db.query('update groups set created_by=$1 where id=$2', [id(2), id(20)])).rejects.toThrow(/IMMUTABLE/);
});
it('lets members leave, prevents strangers from deleting memberships and keeps server capabilities', async () => {
  await db.query('insert into group_members(group_id,user_id)values($1,$2)', [id(20), id(2)]);
  expect((await db.query('delete from group_members where user_id=$1 returning user_id', [id(1)])).rows).toHaveLength(0);
  expect((await db.query('delete from group_members where user_id=$1 returning user_id', [id(2)])).rows).toHaveLength(1);
  await db.exec('reset role;set role service_role');
  await db.query('insert into conversation_participants(conversation_id,user_id)values($1,$2)', [id(11), id(5)]);
});
