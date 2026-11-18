-- Signup integrity: explicit preferences are one snapshot; contact drafts stay private.
CREATE SCHEMA IF NOT EXISTS signup_private;
REVOKE ALL ON SCHEMA signup_private FROM PUBLIC, anon, authenticated, service_role;

CREATE TABLE signup_private.pending_contacts (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(user_id) ON DELETE CASCADE
    DEFERRABLE INITIALLY DEFERRED,
  phone_number text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
ALTER TABLE signup_private.pending_contacts ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON signup_private.pending_contacts FROM PUBLIC, anon, authenticated, service_role;

CREATE FUNCTION signup_private.adult_birth_date(p_value text, p_today date)
RETURNS date LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
DECLARE v_date date;
BEGIN
  IF p_value IS NULL OR p_value !~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$' THEN
    RAISE EXCEPTION 'SIGNUP_BIRTH_DATE_REQUIRED' USING ERRCODE = '22023';
  END IF;
  BEGIN v_date := p_value::date;
  EXCEPTION WHEN datetime_field_overflow OR invalid_datetime_format THEN
    RAISE EXCEPTION 'SIGNUP_BIRTH_DATE_INVALID' USING ERRCODE = '22023';
  END;
  IF v_date > (p_today - interval '18 years')::date THEN
    RAISE EXCEPTION 'SIGNUP_ADULT_REQUIRED' USING ERRCODE = '23514';
  END IF;
  RETURN v_date;
END;
$$;

CREATE FUNCTION signup_private.normalized_phone(p_value text)
RETURNS text LANGUAGE plpgsql IMMUTABLE SET search_path = '' AS $$
DECLARE v_phone text;
BEGIN
  IF p_value IS NULL OR pg_catalog.btrim(p_value) = '' THEN RETURN NULL; END IF;
  IF pg_catalog.length(p_value) > 25 THEN
    RAISE EXCEPTION 'SIGNUP_PHONE_INVALID' USING ERRCODE = '22023';
  END IF;
  v_phone := pg_catalog.regexp_replace(p_value, '[[:space:]().-]', '', 'g');
  IF v_phone ~ '^0[0-9]{9}$' THEN v_phone := '+33' || pg_catalog.substr(v_phone, 2);
  ELSIF pg_catalog.left(v_phone, 1) <> '+' THEN v_phone := '+' || v_phone; END IF;
  IF v_phone !~ '^[+][1-9][0-9]{6,14}$' THEN
    RAISE EXCEPTION 'SIGNUP_PHONE_INVALID' USING ERRCODE = '22023';
  END IF;
  RETURN v_phone;
END;
$$;

CREATE FUNCTION signup_private.capture_new_signup()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_phone text;
BEGIN
  -- New accounts only: existing users, sessions and device identities are untouched.
  PERFORM signup_private.adult_birth_date(NEW.raw_user_meta_data ->> 'date_of_birth',
    (pg_catalog.now() AT TIME ZONE 'UTC')::date);
  v_phone := signup_private.normalized_phone(NEW.raw_user_meta_data #>> '{signup_contact,phone_number}');
  IF v_phone IS NOT NULL THEN
    INSERT INTO signup_private.pending_contacts(user_id, phone_number) VALUES (NEW.id, v_phone);
  END IF;
  -- Le contact sort des metadonnees Auth avant leur retour au client et au JWT.
  NEW.raw_user_meta_data := COALESCE(NEW.raw_user_meta_data, '{}'::jsonb) - 'signup_contact';
  RETURN NEW;
END;
$$;
CREATE TRIGGER forsure_signup_integrity BEFORE INSERT ON auth.users
FOR EACH ROW EXECUTE FUNCTION signup_private.capture_new_signup();

CREATE FUNCTION public.save_onboarding_preferences(p_user_id uuid, p_interests text[], p_ai_name text)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_topics text[]; v_name text := pg_catalog.btrim(p_ai_name);
BEGIN
  IF p_user_id IS NULL OR p_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id AND email_confirmed_at IS NOT NULL) THEN
    RAISE EXCEPTION 'EMAIL_CONFIRMATION_REQUIRED' USING ERRCODE = '42501';
  END IF;
  IF p_interests IS NULL OR pg_catalog.array_ndims(p_interests) <> 1
    OR pg_catalog.cardinality(p_interests) > 13 OR EXISTS (
      SELECT 1 FROM pg_catalog.unnest(p_interests) x WHERE x IS NULL OR x <> ALL(ARRAY[
        'gaming','music','sport','news','education','science','wellbeing','cooking','tech','art','lifestyle','comedy','travel'])
    ) THEN RAISE EXCEPTION 'ONBOARDING_TOPICS_INVALID' USING ERRCODE = '22023'; END IF;
  SELECT pg_catalog.array_agg(DISTINCT x ORDER BY x) INTO v_topics FROM pg_catalog.unnest(p_interests) x;
  IF COALESCE(pg_catalog.cardinality(v_topics), 0) < 3 OR v_name IS NULL
    OR pg_catalog.length(v_name) NOT BETWEEN 1 AND 20 THEN
    RAISE EXCEPTION 'ONBOARDING_PREFERENCES_INVALID' USING ERRCODE = '22023';
  END IF;
  PERFORM 1 FROM public.profiles WHERE user_id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  INSERT INTO public.user_interests(user_id, interest_type, interest_value, explicit, weight)
    SELECT p_user_id, 'category', x, true, 1 FROM pg_catalog.unnest(v_topics) x
    ON CONFLICT (user_id, interest_type, interest_value) DO UPDATE SET explicit = true, weight = 1;
  DELETE FROM public.user_interests WHERE user_id = p_user_id AND interest_type = 'category'
    AND explicit = true AND NOT (interest_value = ANY(v_topics));
  INSERT INTO public.user_feed_preferences(user_id, priority_topics) VALUES (p_user_id, v_topics)
    ON CONFLICT (user_id) DO UPDATE SET priority_topics = EXCLUDED.priority_topics;
  INSERT INTO public.zeus_user_settings(user_id, custom_name) VALUES (p_user_id, v_name)
    ON CONFLICT (user_id) DO UPDATE SET custom_name = EXCLUDED.custom_name;
  RETURN true;
END;
$$;

CREATE FUNCTION public.finalize_signup_contact(p_user_id uuid, p_phone_number text DEFAULT NULL, p_skip boolean DEFAULT false)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $$
DECLARE v_phone text;
BEGIN
  IF p_user_id IS NULL OR p_user_id IS DISTINCT FROM auth.uid() THEN
    RAISE EXCEPTION 'forbidden' USING ERRCODE = '42501';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM auth.users WHERE id = p_user_id AND email_confirmed_at IS NOT NULL) THEN
    RAISE EXCEPTION 'EMAIL_CONFIRMATION_REQUIRED' USING ERRCODE = '42501';
  END IF;
  -- Same profile lock order as preference writes, before locking a contact draft.
  PERFORM 1 FROM public.profiles WHERE user_id = p_user_id FOR UPDATE;
  IF NOT FOUND THEN RAISE EXCEPTION 'Profile not found'; END IF;
  SELECT phone_number INTO v_phone FROM signup_private.pending_contacts WHERE user_id = p_user_id FOR UPDATE;
  IF p_skip THEN
    DELETE FROM signup_private.pending_contacts WHERE user_id = p_user_id;
    RETURN '{"status":"none"}'::jsonb;
  END IF;
  IF p_phone_number IS NOT NULL THEN
    v_phone := signup_private.normalized_phone(p_phone_number);
    IF v_phone IS NULL THEN RAISE EXCEPTION 'INVALID_SIGNUP_PHONE' USING ERRCODE='22023'; END IF;
  END IF;
  IF v_phone IS NULL THEN RETURN '{"status":"none"}'::jsonb; END IF;
  BEGIN
    UPDATE public.profiles SET phone_number = v_phone WHERE user_id = p_user_id;
  EXCEPTION WHEN unique_violation THEN
    RETURN '{"status":"conflict"}'::jsonb;
  END;
  DELETE FROM signup_private.pending_contacts WHERE user_id = p_user_id;
  RETURN '{"status":"saved"}'::jsonb;
END;
$$;

REVOKE ALL ON FUNCTION signup_private.adult_birth_date(text,date) FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION signup_private.normalized_phone(text) FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION signup_private.capture_new_signup() FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.save_onboarding_preferences(uuid,text[],text) FROM PUBLIC,anon,authenticated,service_role;
REVOKE ALL ON FUNCTION public.finalize_signup_contact(uuid,text,boolean) FROM PUBLIC,anon,authenticated,service_role;
GRANT EXECUTE ON FUNCTION public.save_onboarding_preferences(uuid,text[],text) TO authenticated;
GRANT EXECUTE ON FUNCTION public.finalize_signup_contact(uuid,text,boolean) TO authenticated;

-- Personalisation interests stay private, independent from public profile interests.
CREATE OR REPLACE FUNCTION public.get_onboarding_state(_user_id uuid)
RETURNS jsonb LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT pg_catalog.jsonb_build_object(
    'onboarding_completed', p.onboarding_completed,
    'onboarding_step', p.onboarding_step,
    'has_interests', (SELECT pg_catalog.count(DISTINCT ui.interest_value) >= 3
      FROM public.user_interests ui WHERE ui.user_id = p.user_id
      AND ui.interest_type = 'category' AND ui.explicit = true),
    'has_name', p.name IS NOT NULL AND p.name <> ''
  ) FROM public.profiles p WHERE p.user_id = _user_id AND (
    _user_id = auth.uid() OR COALESCE(auth.jwt() ->> 'role', '') = 'service_role'
  );
$$;
REVOKE EXECUTE ON FUNCTION public.get_onboarding_state(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_onboarding_state(uuid) TO authenticated,service_role;
