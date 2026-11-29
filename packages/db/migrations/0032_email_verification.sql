-- Confirmation de l'adresse e-mail (D-076) : Better Auth 1.7.25, champ ajouté au compte.
-- Généré par apps/web/scripts/generate-auth-schema.ts à partir de apps/web/src/lib/auth/options.ts, puis relu.
--
-- Pourquoi une colonne : la confirmation de l'adresse n'est exigée que des comptes créés une fois
-- l'envoi d'e-mails configuré (clé Brevo). Sans ce repère, il faudrait soit l'exiger de tout le
-- monde (les comptes existants, jamais confirmés, seraient bloqués), soit marquer les comptes
-- existants comme « confirmés » alors qu'ils ne le sont pas. Les comptes existants reçoivent la
-- valeur par défaut (faux) : ils ne sont jamais bloqués.
-- Pas de RLS sur ce schéma : seul le rôle app_auth y accède (droits par défaut, migration 0001).
SET LOCAL search_path TO iam;

alter table "user" add column "emailVerificationRequired" boolean default false;
