-- Acceptation des textes contractuels par l'agence (D-077) : à la création de l'agence, le gérant
-- accepte, au nom de l'agence, les CGV et le contrat de traitement des données (RGPD, article 28).
-- Les agences créées avant cette migration n'ont aucune ligne : le logiciel les invite à accepter,
-- sans couper l'accès.
--
-- Une ligne par acceptation : agence, versions des deux textes (date de version AAAA-MM-JJ), qui
-- (identifiant, nom et e-mail au moment de l'acceptation, pour la preuve) et quand. Une nouvelle
-- version des textes donne une nouvelle ligne : rien ne se modifie ni ne s'efface (preuve).
CREATE TABLE app.legal_acceptances (
  id                uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  org_id            uuid NOT NULL REFERENCES iam.organization (id) ON DELETE CASCADE,
  cgv_version       text NOT NULL CHECK (cgv_version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  dpa_version       text NOT NULL CHECK (dpa_version ~ '^[0-9]{4}-[0-9]{2}-[0-9]{2}$'),
  accepted_by       uuid NOT NULL,
  accepted_by_name  text NOT NULL CHECK (length(accepted_by_name) BETWEEN 1 AND 200),
  accepted_by_email text NOT NULL CHECK (length(accepted_by_email) BETWEEN 3 AND 320),
  accepted_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX legal_acceptances_org_at_idx ON app.legal_acceptances (org_id, accepted_at DESC);

ALTER TABLE app.legal_acceptances ENABLE ROW LEVEL SECURITY;
ALTER TABLE app.legal_acceptances FORCE ROW LEVEL SECURITY;

CREATE POLICY tenant_isolation ON app.legal_acceptances AS RESTRICTIVE FOR ALL TO app_user
  USING      (org_id = (SELECT app.ctx_org()) AND (SELECT app.ctx_role()) IS NOT NULL)
  WITH CHECK (org_id = (SELECT app.ctx_org()) AND (SELECT app.ctx_role()) IS NOT NULL);
-- Tous les membres de l'agence voient ce que l'agence a accepté (page « Paramètres »).
CREATE POLICY legal_acceptances_read ON app.legal_acceptances FOR SELECT TO app_user
  USING (true);
-- Seul le gérant engage l'agence, en son propre nom, à l'heure de l'écriture (une acceptation ne
-- s'antidate pas : le site ne fournit jamais la date, valeur par défaut now()).
CREATE POLICY legal_acceptances_insert ON app.legal_acceptances FOR INSERT TO app_user
  WITH CHECK (
    (SELECT app.ctx_role()) = 'gerant'
    AND legal_acceptances.accepted_by = (SELECT app.ctx_user())
    AND legal_acceptances.accepted_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute'
  );

-- Ajout seul : aucun droit UPDATE ni DELETE, même pour le gérant.
GRANT SELECT, INSERT ON app.legal_acceptances TO app_user;
