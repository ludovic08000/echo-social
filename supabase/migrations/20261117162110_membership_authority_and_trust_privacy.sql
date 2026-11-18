-- Membership is server authority, never a client-declared identity or role.
-- Existing members, devices, keys, ciphertext and routing RPCs are preserved.
BEGIN;

CREATE SCHEMA IF NOT EXISTS social_authority;
REVOKE ALL ON SCHEMA social_authority FROM PUBLIC,anon,authenticated;
GRANT USAGE ON SCHEMA social_authority TO authenticated;

-- These caller-bound lookups avoid recursive group_members RLS. They expose no
-- account identifier or role argument and are outside the exposed API schema.
CREATE FUNCTION social_authority.can_manage_group(p_group_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT auth.uid() IS NOT NULL AND (
    EXISTS (SELECT 1 FROM public.groups WHERE id=p_group_id AND created_by=auth.uid())
    OR EXISTS (SELECT 1 FROM public.group_members WHERE group_id=p_group_id AND user_id=auth.uid() AND role='admin')
  );
$$;
CREATE FUNCTION social_authority.can_join_public_group(p_group_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT auth.uid() IS NOT NULL AND EXISTS (
    SELECT 1 FROM public.groups WHERE id=p_group_id AND privacy='public'
  );
$$;
REVOKE ALL ON FUNCTION social_authority.can_manage_group(uuid) FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION social_authority.can_join_public_group(uuid) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION social_authority.can_manage_group(uuid),social_authority.can_join_public_group(uuid) TO authenticated;

-- Keep SELECT policies intact. Remove historical write policies, including any
-- surviving ALL policy; a permissive OR must not reopen arbitrary self-enrolment.
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT tablename,policyname FROM pg_catalog.pg_policies
    WHERE schemaname='public' AND (
      (tablename='conversation_participants' AND cmd IN ('INSERT','ALL'))
      OR (tablename='group_members' AND cmd IN ('INSERT','UPDATE','DELETE','ALL'))
    ) LOOP EXECUTE pg_catalog.format('DROP POLICY %I ON public.%I',r.policyname,r.tablename); END LOOP;
END $$;

ALTER TABLE public.conversation_participants ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.group_members ENABLE ROW LEVEL SECURITY;
REVOKE INSERT,UPDATE ON public.conversation_participants FROM PUBLIC,anon,authenticated;
REVOKE UPDATE ON public.group_members FROM PUBLIC,anon,authenticated;
-- Table revocation alone leaves old column-level grants in force.
DO $$ DECLARE r record; BEGIN
  FOR r IN SELECT c.relname,a.attname FROM pg_catalog.pg_attribute a
    JOIN pg_catalog.pg_class c ON c.oid=a.attrelid
    JOIN pg_catalog.pg_namespace n ON n.oid=c.relnamespace
    WHERE n.nspname='public' AND c.relname IN ('conversation_participants','group_members')
      AND a.attnum>0 AND NOT a.attisdropped
  LOOP
    EXECUTE pg_catalog.format('REVOKE UPDATE (%I) ON public.%I FROM PUBLIC,anon,authenticated',r.attname,r.relname);
    IF r.relname='conversation_participants' THEN
      EXECUTE pg_catalog.format('REVOKE INSERT (%I) ON public.%I FROM PUBLIC,anon,authenticated',r.attname,r.relname);
    END IF;
  END LOOP;
END $$;
GRANT UPDATE(last_read_at) ON public.conversation_participants TO authenticated;
GRANT UPDATE(role) ON public.group_members TO authenticated;

-- Ordinary clients join public social groups as members. A creator's admin
-- membership is still inserted atomically by the existing on_group_created trigger.
CREATE POLICY group_members_insert_authorized ON public.group_members FOR INSERT TO authenticated
WITH CHECK (
  (user_id=auth.uid() AND role='member' AND social_authority.can_join_public_group(group_id))
  OR (social_authority.can_manage_group(group_id) AND role IN ('member','moderator','admin'))
);
CREATE POLICY group_members_update_authorized ON public.group_members FOR UPDATE TO authenticated
USING (social_authority.can_manage_group(group_id))
WITH CHECK (social_authority.can_manage_group(group_id) AND role IN ('member','moderator','admin'));
CREATE POLICY group_members_delete_authorized ON public.group_members FOR DELETE TO authenticated
USING (user_id=auth.uid() OR social_authority.can_manage_group(group_id));

-- An existing conversation participant cannot seize creator authority and then
-- use add_group_members; changing an identifier also changes its security scope.
CREATE FUNCTION social_authority.preserve_conversation_identity()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.created_by IS DISTINCT FROM OLD.created_by
    OR NEW.is_group IS DISTINCT FROM OLD.is_group THEN
    RAISE EXCEPTION 'CONVERSATION_IDENTITY_IMMUTABLE' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END;
$$;
CREATE FUNCTION social_authority.preserve_group_identity()
RETURNS trigger LANGUAGE plpgsql SET search_path = '' AS $$
BEGIN
  IF NEW.id IS DISTINCT FROM OLD.id OR NEW.created_by IS DISTINCT FROM OLD.created_by THEN
    RAISE EXCEPTION 'GROUP_IDENTITY_IMMUTABLE' USING ERRCODE='42501';
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION social_authority.preserve_conversation_identity(),social_authority.preserve_group_identity() FROM PUBLIC,anon,authenticated,service_role;
CREATE TRIGGER preserve_conversation_identity BEFORE UPDATE ON public.conversations
FOR EACH ROW EXECUTE FUNCTION social_authority.preserve_conversation_identity();
CREATE TRIGGER preserve_group_identity BEFORE UPDATE ON public.groups
FOR EACH ROW EXECUTE FUNCTION social_authority.preserve_group_identity();

COMMIT;
