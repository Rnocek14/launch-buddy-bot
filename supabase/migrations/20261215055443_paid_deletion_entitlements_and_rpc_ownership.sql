-- Enforce paid deletion entitlements and owner-only RPC access.
-- No subscription is upgraded by these functions.
CREATE OR REPLACE FUNCTION public.get_remaining_deletions(p_user_id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE v_tier text; v_status text; v_count integer;
BEGIN
  IF p_user_id IS NULL OR (p_user_id IS DISTINCT FROM auth.uid() AND coalesce(auth.jwt()->>'role','') <> 'service_role') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501';
  END IF;
  SELECT tier,status,deletion_count_this_period INTO v_tier,v_status,v_count FROM public.subscriptions WHERE user_id=p_user_id;
  IF NOT FOUND THEN
    INSERT INTO public.subscriptions(user_id,tier,status) VALUES(p_user_id,'free','active') ON CONFLICT(user_id) DO NOTHING;
    SELECT tier,status,deletion_count_this_period INTO v_tier,v_status,v_count FROM public.subscriptions WHERE user_id=p_user_id;
  END IF;
  IF v_status IN ('active','trialing') AND v_tier IN ('pro','complete','family') THEN RETURN NULL; END IF;
  RETURN greatest(0,3-coalesce(v_count,0));
END;
$$;

CREATE OR REPLACE FUNCTION public.increment_deletion_count(p_user_id uuid)
RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, public AS $$
DECLARE v_tier text; v_status text; v_count integer;
BEGIN
  IF p_user_id IS NULL OR (p_user_id IS DISTINCT FROM auth.uid() AND coalesce(auth.jwt()->>'role','') <> 'service_role') THEN
    RAISE EXCEPTION 'Not authorized' USING ERRCODE='42501';
  END IF;
  INSERT INTO public.subscriptions(user_id,tier,status) VALUES(p_user_id,'free','active') ON CONFLICT(user_id) DO NOTHING;
  SELECT tier,status,deletion_count_this_period INTO v_tier,v_status,v_count FROM public.subscriptions WHERE user_id=p_user_id FOR UPDATE;
  IF NOT FOUND THEN RETURN false; END IF;
  IF NOT coalesce(v_status IN ('active','trialing') AND v_tier IN ('pro','complete','family'),false) AND coalesce(v_count,0)>=3 THEN RETURN false; END IF;
  UPDATE public.subscriptions SET deletion_count_this_period=coalesce(deletion_count_this_period,0)+1,updated_at=now() WHERE user_id=p_user_id;
  RETURN true;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.get_remaining_deletions(uuid),public.increment_deletion_count(uuid) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.get_remaining_deletions(uuid),public.increment_deletion_count(uuid) TO authenticated,service_role;

-- Preserve evidence from the preceding repair; never mark unsupported scans clear.
UPDATE public.broker_scan_results SET status='error',status_v2='unknown'
WHERE status='clean' AND status_v2='not_found' AND error_detail='No pattern configured' AND opted_out_at IS NULL AND opt_out_started_at IS NULL;
UPDATE public.service_catalog SET contact_verified=false
WHERE lower(domain)='github.com' AND lower(btrim(privacy_email))='privacy@dropbox.com' AND contact_verified IS TRUE;
