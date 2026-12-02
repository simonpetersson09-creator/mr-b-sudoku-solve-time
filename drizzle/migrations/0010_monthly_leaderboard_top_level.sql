DROP FUNCTION IF EXISTS public.get_monthly_most_active(integer);

CREATE FUNCTION public.get_monthly_most_active(_limit integer DEFAULT 10)
 RETURNS TABLE(user_id uuid, display_name text, avatar text, avatar_image text, country text, games integer, games_24h integer, top_level text)
 LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public'
AS $function$
  -- Finished Sudoku games this Stockholm calendar month; each game id counts once; test devices excluded.
  WITH g AS (
    SELECT e.user_id, coalesce(e.detail->>'gid', e.id::text) AS gid, min(e.created_at) AS at
    FROM public.app_events e
    WHERE e.kind = 'local_game' AND e.detail->>'phase' = 'finish' AND e.user_id IS NOT NULL
      AND e.platform IN ('ios','android')
      AND e.created_at >= (date_trunc('month', now() AT TIME ZONE 'Europe/Stockholm') AT TIME ZONE 'Europe/Stockholm')
      AND NOT EXISTS (SELECT 1 FROM public.admin_activity_exclusions x WHERE x.user_id = e.user_id)
    GROUP BY e.user_id, 2
  ),
  lv AS (
    -- Highest level the player has ever finished at least once, same rule as the friends list label.
    SELECT e.user_id,
           max(case e.detail->>'level'
                 when 'easy' then 1 when 'medium' then 2 when 'hard' then 3
                 when 'expert' then 4 when 'ultra' then 5 when 'impossible' then 6
                 when 'master' then 7 else 0 end) AS n
    FROM public.app_events e
    WHERE e.kind = 'local_game' AND e.detail->>'phase' = 'finish'
      AND e.platform IN ('ios','android')
      AND e.user_id IN (SELECT user_id FROM g)
    GROUP BY e.user_id
  )
  SELECT g.user_id, p.display_name, p.avatar, p.avatar_image, p.country,
         count(*)::int, count(*) FILTER (WHERE g.at >= now() - interval '24 hours')::int,
         case max(lv.n) when 1 then 'easy' when 2 then 'medium' when 3 then 'hard'
                        when 4 then 'expert' when 5 then 'ultra' when 6 then 'impossible'
                        when 7 then 'master' else null end
  FROM g JOIN public.profiles p ON p.id = g.user_id
  LEFT JOIN lv ON lv.user_id = g.user_id
  GROUP BY g.user_id, p.display_name, p.avatar, p.avatar_image, p.country
  ORDER BY 6 DESC, max(g.at) ASC
  LIMIT least(greatest(coalesce(_limit, 10), 1), 50);
$function$;

REVOKE ALL ON FUNCTION public.get_monthly_most_active(integer) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_monthly_most_active(integer) TO authenticated, service_role;