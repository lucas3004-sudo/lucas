-- Durées de conservation (audit du 2026-11-28, section 4 ; D-078). Un passage par jour au plus,
-- déclenché après l'affichage d'une page par le premier utilisateur connecté du jour (comme les
-- agents automatiques, D-064) : aucun service de tâches planifiées à configurer.
--
-- Effacé automatiquement :
--   - journal d'activité des agences : entrées de plus d'un an (durée recommandée par la CNIL pour
--     ce type de journal) ;
--   - sessions de connexion expirées depuis plus de 7 jours ;
--   - jetons de vérification (double authentification, invitations, e-mails) expirés depuis plus
--     d'un jour ;
--   - compteurs de limitation des essais de connexion inactifs depuis plus d'un jour.
-- Déjà effacés par ailleurs : empreintes IP de la page d'estimation (2 jours, 0028), visites du
-- site (13 mois, 0029). Les contacts sans échange depuis 3 ans ne sont PAS effacés d'office : ils
-- sont signalés au gérant dans « Qualité des données », qui décide (supprimer ou recontacter).

CREATE TABLE ops.maintenance_runs (
  day      date PRIMARY KEY,
  ran_at   timestamptz NOT NULL DEFAULT now(),
  removed  jsonb NOT NULL DEFAULT '{}'::jsonb
);
ALTER TABLE ops.maintenance_runs ENABLE ROW LEVEL SECURITY;
ALTER TABLE ops.maintenance_runs FORCE ROW LEVEL SECURITY;
CREATE POLICY maintenance_runs_owner ON ops.maintenance_runs FOR ALL TO app_owner USING (true) WITH CHECK (true);
REVOKE ALL ON ops.maintenance_runs FROM PUBLIC;

-- Le journal est en ajout seul pour le site (lecture et ajout, jamais de suppression). Le rôle
-- propriétaire ne peut supprimer que ce que la règle de conservation autorise : plus d'un an.
-- (Une suppression filtrée doit aussi pouvoir lire les lignes visées : même condition en lecture.)
CREATE POLICY audit_log_retention_owner ON app.audit_log FOR DELETE TO app_owner
  USING (at < now() - interval '1 year');
CREATE POLICY audit_log_retention_owner_read ON app.audit_log FOR SELECT TO app_owner
  USING (at < now() - interval '1 year');

-- Le journal ne s'antidate pas (relecture du 2026-11-28) : un membre pouvait écrire une entrée à
-- n'importe quelle date, et désormais une entrée « vieille d'un an » serait effacée. L'heure doit
-- être celle de l'écriture (le site ne la fournit jamais : valeur par défaut now()).
DROP POLICY audit_insert ON app.audit_log;
CREATE POLICY audit_insert ON app.audit_log FOR INSERT TO app_user
  WITH CHECK (actor_user_id = (SELECT app.ctx_user()) AND at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute');

CREATE FUNCTION ops.daily_maintenance() RETURNS boolean
  LANGUAGE plpgsql SECURITY DEFINER SET search_path = pg_catalog, ops, app, iam AS
$$
DECLARE
  today date := (now() AT TIME ZONE 'Europe/Paris')::date;
  n_audit integer;
  n_sessions integer;
  n_verifications integer;
  n_rate integer;
BEGIN
  -- Un seul passage par jour, même avec plusieurs serveurs : le premier qui écrit la ligne gagne.
  INSERT INTO ops.maintenance_runs (day) VALUES (today) ON CONFLICT (day) DO NOTHING;
  IF NOT FOUND THEN
    RETURN false;
  END IF;
  DELETE FROM app.audit_log WHERE at < now() - interval '1 year';
  GET DIAGNOSTICS n_audit = ROW_COUNT;
  DELETE FROM iam.session WHERE "expiresAt" < now() - interval '7 days';
  GET DIAGNOSTICS n_sessions = ROW_COUNT;
  DELETE FROM iam.verification WHERE "expiresAt" < now() - interval '1 day';
  GET DIAGNOSTICS n_verifications = ROW_COUNT;
  DELETE FROM iam."rateLimit" WHERE "lastRequest" < (extract(epoch FROM now() - interval '1 day') * 1000)::bigint;
  GET DIAGNOSTICS n_rate = ROW_COUNT;
  UPDATE ops.maintenance_runs
     SET removed = jsonb_build_object('journal', n_audit, 'sessions', n_sessions, 'jetons', n_verifications, 'limitations', n_rate)
   WHERE day = today;
  RETURN true;
END
$$;
REVOKE ALL ON FUNCTION ops.daily_maintenance() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION ops.daily_maintenance() TO app_user;
