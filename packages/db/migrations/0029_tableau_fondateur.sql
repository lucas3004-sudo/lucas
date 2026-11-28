-- Tableau de bord du fondateur (D-074) : compteur de visiteurs maison, sans cookie, et chiffres
-- de la plateforme. Uniquement des totaux et des séries par jour : aucune donnée personnelle des
-- clients des agences, aucun e-mail d'utilisateur.
--
-- 1. Visites des pages publiques. Une ligne par page vue : jour, chemin, hôte du site d'où vient
--    le visiteur (« google.com », jamais l'adresse complète) et empreinte du visiteur. L'empreinte
--    est calculée par le site : sha256(sel du jour + adresse IP + navigateur), où le sel change
--    chaque jour. Impossible donc de suivre quelqu'un d'un jour à l'autre, ni de retrouver son
--    adresse IP. Le site n'a aucun accès direct à cette table (ni lecture, ni écriture) : seules
--    les deux fonctions ci-dessous y touchent.
CREATE TABLE ops.site_visits (
  id            bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  day           date NOT NULL,
  path          text NOT NULL CHECK (length(path) BETWEEN 1 AND 100 AND path ~ '^/([a-z0-9-]+(/[a-z0-9-]+)*)?$'),
  referrer_host text CHECK (referrer_host IS NULL OR (length(referrer_host) BETWEEN 3 AND 100
                  AND referrer_host ~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$')),
  visitor_hash  text NOT NULL CHECK (visitor_hash ~ '^[0-9a-f]{64}$'),
  created_at    timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX site_visits_day_idx ON ops.site_visits (day);
CREATE INDEX site_visits_visitor_idx ON ops.site_visits (visitor_hash, day);

ALTER TABLE ops.site_visits ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops.site_visits FORCE ROW LEVEL SECURITY;
-- Les fonctions ci-dessous s'exécutent avec le rôle propriétaire, soumis lui aussi à la RLS.
CREATE POLICY site_visits_owner ON ops.site_visits FOR ALL TO app_owner USING (true) WITH CHECK (true);
-- Aucun GRANT à app_user : le site ne lit ni n'écrit cette table directement.
REVOKE ALL ON ops.site_visits FROM PUBLIC;

-- Enregistre une page vue. Le site a déjà filtré (robots, champs trop longs, chemins inconnus) ;
-- la base revérifie tout et n'accepte que les pages publiques connues. Renvoie false sans rien
-- enregistrer au-delà de 300 pages vues dans la journée pour une même empreinte (robot non
-- déclaré) : le compteur ne peut pas être gonflé sans limite depuis une seule connexion.
CREATE FUNCTION ops.record_visit(p_path text, p_referrer_host text, p_visitor_hash text) RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, ops, iam AS
$$
DECLARE
  today date := (now() AT TIME ZONE 'Europe/Paris')::date;
BEGIN
  IF p_path IS NULL OR NOT (
       p_path IN ('/', '/connexion', '/inscription')
       OR (p_path ~ '^/estimer/[a-z0-9-]{1,80}$' AND EXISTS (SELECT 1 FROM iam.organization o WHERE o.slug = substr(p_path, 10)))
     ) THEN
    RAISE EXCEPTION 'page non suivie' USING ERRCODE = '22023';
  END IF;
  IF p_visitor_hash IS NULL OR p_visitor_hash !~ '^[0-9a-f]{64}$' THEN
    RAISE EXCEPTION 'empreinte invalide' USING ERRCODE = '22023';
  END IF;
  IF p_referrer_host IS NOT NULL AND (length(p_referrer_host) > 100
       OR p_referrer_host !~ '^[a-z0-9]([a-z0-9-]*[a-z0-9])?(\.[a-z0-9]([a-z0-9-]*[a-z0-9])?)+$') THEN
    RAISE EXCEPTION 'site d''origine invalide' USING ERRCODE = '22023';
  END IF;
  IF (SELECT count(*) FROM ops.site_visits v WHERE v.visitor_hash = p_visitor_hash AND v.day = today) >= 300 THEN
    RETURN false;
  END IF;
  -- Pas de RETURNING : rien à relire.
  INSERT INTO ops.site_visits (day, path, referrer_host, visitor_hash) VALUES (today, p_path, p_referrer_host, p_visitor_hash);
  RETURN true;
END
$$;
REVOKE ALL ON FUNCTION ops.record_visit(text, text, text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION ops.record_visit(text, text, text) TO app_user;

-- Effacement automatique : les visites de plus de 13 mois disparaissent à chaque nouvel envoi
-- (même mécanisme que les empreintes IP de la page d'estimation, migration 0028).
CREATE FUNCTION ops.purge_site_visits() RETURNS trigger
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, ops AS
$$
BEGIN
  DELETE FROM ops.site_visits WHERE day < ((now() AT TIME ZONE 'Europe/Paris')::date - interval '13 months')::date;
  RETURN NULL;
END
$$;
REVOKE ALL ON FUNCTION ops.purge_site_visits() FROM PUBLIC;

CREATE TRIGGER site_visits_purge
  AFTER INSERT ON ops.site_visits
  FOR EACH STATEMENT EXECUTE FUNCTION ops.purge_site_visits();

-- 2. Chiffres de la plateforme. La fonction compte les biens, contacts, tâches et missions de
--    TOUTES les agences : sous FORCE RLS, le rôle propriétaire ne lit ces tables que dans
--    l'agence du contexte (migration 0017). Les politiques ci-dessous ne l'ouvrent que pendant
--    l'exécution de ops.platform_stats, qui ne renvoie que des nombres (jamais une ligne, jamais
--    un nom de contact).
--    Le repère « ops.platform_stats » doit valoir une CLÉ SECRÈTE tirée au hasard à l'installation
--    et rangée dans ops.platform_stats_key, que seul le rôle propriétaire lit. Un simple « on »
--    ne suffirait pas : n'importe quel rôle peut poser une variable de ce genre, puis appeler une
--    autre fonction du propriétaire qui lirait alors toutes les agences (relecture du 2026-11-28).
CREATE TABLE ops.platform_stats_key (
  id  boolean PRIMARY KEY DEFAULT true CHECK (id),
  key text NOT NULL CHECK (key ~ '^[0-9a-f]{64}$')
);
-- Clé propre à chaque base (locale, préproduction, production), jamais écrite dans le code.
-- Insérée avant la protection : ensuite, plus personne ne l'écrit ni ne la modifie.
INSERT INTO ops.platform_stats_key (key)
  VALUES (encode(sha256(convert_to(gen_random_uuid()::text || gen_random_uuid()::text || clock_timestamp()::text, 'UTF8')), 'hex'));
ALTER TABLE ops.platform_stats_key ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops.platform_stats_key FORCE ROW LEVEL SECURITY;
CREATE POLICY platform_stats_key_owner ON ops.platform_stats_key FOR SELECT TO app_owner USING (true);
REVOKE ALL ON ops.platform_stats_key FROM PUBLIC;

CREATE POLICY platform_stats_owner ON app.properties FOR SELECT TO app_owner
  USING ((SELECT current_setting('ops.platform_stats', true)) = (SELECT k.key FROM ops.platform_stats_key k));
CREATE POLICY platform_stats_owner ON app.contacts FOR SELECT TO app_owner
  USING ((SELECT current_setting('ops.platform_stats', true)) = (SELECT k.key FROM ops.platform_stats_key k));
CREATE POLICY platform_stats_owner ON app.tasks FOR SELECT TO app_owner
  USING ((SELECT current_setting('ops.platform_stats', true)) = (SELECT k.key FROM ops.platform_stats_key k));
CREATE POLICY platform_stats_owner ON app.missions FOR SELECT TO app_owner
  USING ((SELECT current_setting('ops.platform_stats', true)) = (SELECT k.key FROM ops.platform_stats_key k));

-- Statistiques sur 7, 30 ou 90 jours (fuseau de Paris), en un seul objet JSON :
--   - séries par jour : visites, visiteurs uniques du jour, comptes créés, agences créées,
--     appels à l'IA réussis ;
--   - pages les plus vues et sites d'origine (hôtes seulement), premier jour compté ;
--   - utilisateurs (total, avec double authentification), agences actives sur 7 jours (au
--     moins une session ouverte ou prolongée par un membre), IA (appels, coût, crédits),
--     volumes de l'activité (totaux et créations de la période) ;
--   - liste des agences : nom, date de création, formule, abonnement, nombre de membres et jour
--     de la dernière connexion connue. Ni e-mail, ni nom d'utilisateur.
-- Garde-fou en base : l'utilisateur du contexte (app.user_id) doit avoir activé la double
-- authentification. La liste des administrateurs (PLATFORM_ADMIN_EMAILS) est vérifiée par le site.
CREATE FUNCTION ops.platform_stats(p_days integer) RETURNS jsonb
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, ops, app, iam AS
$$
DECLARE
  today date := (now() AT TIME ZONE 'Europe/Paris')::date;
  first_day date;
  since timestamptz;
  result jsonb;
BEGIN
  IF p_days IS NULL OR p_days NOT IN (7, 30, 90) THEN
    RAISE EXCEPTION 'période invalide' USING ERRCODE = '22023';
  END IF;
  IF NOT EXISTS (SELECT 1 FROM iam."user" u WHERE u.id = app.ctx_user() AND u."twoFactorEnabled") THEN
    RAISE EXCEPTION 'double authentification requise' USING ERRCODE = '42501';
  END IF;
  first_day := today - (p_days - 1);
  since := first_day::timestamp AT TIME ZONE 'Europe/Paris';
  PERFORM set_config('ops.platform_stats', (SELECT k.key FROM ops.platform_stats_key k), true);

  WITH days AS (
    SELECT g::date AS day FROM generate_series(first_day::timestamp, today::timestamp, interval '1 day') g
  ),
  visits AS (
    SELECT v.day, count(*)::int AS visits, count(DISTINCT v.visitor_hash)::int AS visitors
    FROM ops.site_visits v WHERE v.day >= first_day GROUP BY v.day
  ),
  signups AS (
    SELECT (u."createdAt" AT TIME ZONE 'Europe/Paris')::date AS day, count(*)::int AS n
    FROM iam."user" u WHERE u."createdAt" >= since GROUP BY 1
  ),
  agencies AS (
    SELECT (o."createdAt" AT TIME ZONE 'Europe/Paris')::date AS day, count(*)::int AS n
    FROM iam.organization o WHERE o."createdAt" >= since GROUP BY 1
  ),
  ai AS (
    SELECT (r.created_at AT TIME ZONE 'Europe/Paris')::date AS day, count(*)::int AS n
    FROM app.ai_runs r WHERE r.created_at >= since AND r.status = 'ok' GROUP BY 1
  ),
  last_seen AS (
    SELECT m."organizationId" AS org_id, max(greatest(s."createdAt", s."updatedAt")) AS at
    FROM iam.member m JOIN iam.session s ON s."userId" = m."userId" GROUP BY 1
  )
  SELECT jsonb_build_object(
    'days', p_days,
    'from', first_day,
    'to', today,
    'series', (
      SELECT jsonb_agg(jsonb_build_object(
        'day', d.day, 'visits', coalesce(v.visits, 0), 'visitors', coalesce(v.visitors, 0),
        'signups', coalesce(s.n, 0), 'agencies', coalesce(a.n, 0), 'ai_calls', coalesce(i.n, 0)) ORDER BY d.day)
      FROM days d LEFT JOIN visits v USING (day) LEFT JOIN signups s USING (day) LEFT JOIN agencies a USING (day) LEFT JOIN ai i USING (day)),
    'pages', (
      SELECT coalesce(jsonb_agg(jsonb_build_object('path', p.path, 'visits', p.visits) ORDER BY p.visits DESC, p.path), '[]'::jsonb)
      FROM (SELECT v.path, count(*)::int AS visits FROM ops.site_visits v WHERE v.day >= first_day
            GROUP BY v.path ORDER BY count(*) DESC, v.path LIMIT 10) p),
    'referrers', (
      SELECT coalesce(jsonb_agg(jsonb_build_object('host', r.host, 'visits', r.visits) ORDER BY r.visits DESC, r.host), '[]'::jsonb)
      FROM (SELECT v.referrer_host AS host, count(*)::int AS visits FROM ops.site_visits v
            WHERE v.day >= first_day AND v.referrer_host IS NOT NULL
            GROUP BY v.referrer_host ORDER BY count(*) DESC, v.referrer_host LIMIT 10) r),
    'direct_visits', (SELECT count(*)::int FROM ops.site_visits v WHERE v.day >= first_day AND v.referrer_host IS NULL),
    -- Premier jour compté (null : aucune visite encore). Avant ce jour, les visites ne sont pas mesurées.
    'visits_since', (SELECT min(v.day) FROM ops.site_visits v),
    'users', jsonb_build_object(
      'total', (SELECT count(*)::int FROM iam."user"),
      'two_factor', (SELECT count(*)::int FROM iam."user" u WHERE u."twoFactorEnabled")),
    'active_agencies_7d', (SELECT count(*)::int FROM last_seen l WHERE l.at >= now() - interval '7 days'),
    'ai', (
      SELECT jsonb_build_object(
        'ok', count(*) FILTER (WHERE r.status = 'ok'),
        'failed', count(*) FILTER (WHERE r.status <> 'ok'),
        'copilot', count(*) FILTER (WHERE r.status = 'ok' AND r.feature = 'copilot'),
        'annonce', count(*) FILTER (WHERE r.status = 'ok' AND r.feature = 'annonce'),
        'cost_microusd', coalesce(sum(r.cost_microusd), 0),
        'overage_cents', coalesce(sum(r.overage_cents), 0))
      FROM app.ai_runs r WHERE r.created_at >= since),
    'activity', jsonb_build_object(
      'properties', (SELECT jsonb_build_object('total', count(*), 'created', count(*) FILTER (WHERE x.created_at >= since)) FROM app.properties x),
      'contacts', (SELECT jsonb_build_object('total', count(*), 'created', count(*) FILTER (WHERE x.created_at >= since)) FROM app.contacts x),
      'tasks', (SELECT jsonb_build_object('total', count(*), 'created', count(*) FILTER (WHERE x.created_at >= since)) FROM app.tasks x),
      'missions', (SELECT jsonb_build_object('total', count(*), 'created', count(*) FILTER (WHERE x.started_at >= since)) FROM app.missions x)),
    'agencies', (
      SELECT coalesce(jsonb_agg(jsonb_build_object(
        'name', o.name,
        'created_at', o."createdAt",
        'members', (SELECT count(*)::int FROM iam.member m WHERE m."organizationId" = o.id),
        'plan', pl.plan,
        'sub_status', s.status,
        'sub_plan', s.plan,
        'extra_seats', coalesce(s.extra_seats, 0),
        'period_end', s.current_period_end,
        'past_due_since', s.past_due_since,
        'last_seen', (l.at AT TIME ZONE 'Europe/Paris')::date
      ) ORDER BY o."createdAt" DESC, o.name), '[]'::jsonb)
      FROM iam.organization o
      LEFT JOIN app.agency_plans pl ON pl.org_id = o.id
      LEFT JOIN app.agency_subscriptions s ON s.org_id = o.id
      LEFT JOIN last_seen l ON l.org_id = o.id)
  ) INTO result;

  PERFORM set_config('ops.platform_stats', '', true);
  RETURN result;
END
$$;
REVOKE ALL ON FUNCTION ops.platform_stats(integer) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION ops.platform_stats(integer) TO app_user;
