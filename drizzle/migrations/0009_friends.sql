CREATE TABLE public.friend_codes (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  code text NOT NULL UNIQUE,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.friendships (
  user_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  friend_id uuid NOT NULL REFERENCES public.profiles(id) ON DELETE CASCADE,
  created_at timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (user_id, friend_id),
  CHECK (user_id <> friend_id)
);
CREATE INDEX friendships_friend_idx ON public.friendships(friend_id);
CREATE TABLE public.friend_stats (
  user_id uuid PRIMARY KEY REFERENCES public.profiles(id) ON DELETE CASCADE,
  stats jsonb NOT NULL DEFAULT '{}'::jsonb,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT ALL ON public.friend_codes, public.friendships, public.friend_stats TO service_role;
ALTER TABLE public.friend_codes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friendships ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.friend_stats ENABLE ROW LEVEL SECURITY;

CREATE OR REPLACE FUNCTION public.friends_my_code()
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); c text; alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; i int;
BEGIN
  IF uid IS NULL OR NOT EXISTS (SELECT 1 FROM profiles WHERE id = uid) THEN RAISE EXCEPTION 'friend_forbidden'; END IF;
  SELECT code INTO c FROM friend_codes WHERE user_id = uid;
  IF c IS NOT NULL THEN RETURN c; END IF;
  LOOP
    c := '';
    FOR i IN 1..6 LOOP c := c || substr(alphabet, 1 + floor(random() * length(alphabet))::int, 1); END LOOP;
    BEGIN
      INSERT INTO friend_codes(user_id, code) VALUES (uid, c);
      RETURN c;
    EXCEPTION WHEN unique_violation THEN
      SELECT code INTO c FROM friend_codes WHERE user_id = uid;
      IF c IS NOT NULL THEN RETURN c; END IF;
    END;
  END LOOP;
END $$;

CREATE OR REPLACE FUNCTION public.friends_add(_code text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid(); other uuid;
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'friend_forbidden'; END IF;
  IF NOT public.rate_hit('friend_add:' || uid::text, 20, 3600) THEN RAISE EXCEPTION 'friend_rate_limited'; END IF;
  SELECT user_id INTO other FROM friend_codes WHERE code = upper(regexp_replace(coalesce(_code, ''), '\s', '', 'g'));
  IF other IS NULL THEN RAISE EXCEPTION 'friend_not_found'; END IF;
  IF other = uid THEN RAISE EXCEPTION 'friend_self'; END IF;
  IF EXISTS (SELECT 1 FROM friendships WHERE user_id = uid AND friend_id = other) THEN RETURN other; END IF;
  IF (SELECT count(*) FROM friendships WHERE user_id = uid) >= 50
     OR (SELECT count(*) FROM friendships WHERE user_id = other) >= 50 THEN RAISE EXCEPTION 'friend_limit'; END IF;
  INSERT INTO friendships(user_id, friend_id) VALUES (uid, other), (other, uid) ON CONFLICT DO NOTHING;
  RETURN other;
END $$;

CREATE OR REPLACE FUNCTION public.friends_remove(_friend uuid)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL THEN RAISE EXCEPTION 'friend_forbidden'; END IF;
  DELETE FROM friendships WHERE (user_id = uid AND friend_id = _friend) OR (user_id = _friend AND friend_id = uid);
END $$;

CREATE OR REPLACE FUNCTION public.friends_sync_stats(_stats jsonb)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE uid uuid := auth.uid();
BEGIN
  IF uid IS NULL OR NOT EXISTS (SELECT 1 FROM profiles WHERE id = uid) THEN RAISE EXCEPTION 'friend_forbidden'; END IF;
  IF jsonb_typeof(_stats) <> 'object' OR octet_length(_stats::text) > 2000 THEN RAISE EXCEPTION 'friend_bad_stats'; END IF;
  INSERT INTO friend_stats(user_id, stats, updated_at) VALUES (uid, _stats, now())
  ON CONFLICT (user_id) DO UPDATE SET stats = excluded.stats, updated_at = now();
END $$;

CREATE OR REPLACE FUNCTION public.friends_list()
RETURNS TABLE(friend_id uuid, display_name text, stats jsonb, updated_at timestamptz)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT f.friend_id, p.display_name, coalesce(s.stats, '{}'::jsonb), s.updated_at
  FROM friendships f JOIN profiles p ON p.id = f.friend_id
  LEFT JOIN friend_stats s ON s.user_id = f.friend_id
  WHERE f.user_id = auth.uid()
  ORDER BY lower(p.display_name), f.created_at;
$$;

REVOKE ALL ON FUNCTION public.friends_my_code(), public.friends_add(text), public.friends_remove(uuid), public.friends_sync_stats(jsonb), public.friends_list() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.friends_my_code(), public.friends_add(text), public.friends_remove(uuid), public.friends_sync_stats(jsonb), public.friends_list() TO authenticated, service_role;