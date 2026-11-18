BEGIN;
-- The public feed APIs read server configuration on the server. Browser access
-- to AI Engine experiments/configuration belongs exclusively to administrators.
-- Neither ranking values nor assignments/results are changed here.
ALTER TABLE public.ab_tests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.feed_algorithm_config ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Authenticated users can view ab_tests" ON public.ab_tests;
DROP POLICY IF EXISTS "Anyone can read algorithm config" ON public.feed_algorithm_config;
CREATE POLICY internal_experiments_admin_read ON public.ab_tests AS RESTRICTIVE FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
CREATE POLICY internal_feed_config_admin_read ON public.feed_algorithm_config AS RESTRICTIVE FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));
REVOKE ALL ON public.ab_tests,public.feed_algorithm_config FROM anon;
COMMIT;
