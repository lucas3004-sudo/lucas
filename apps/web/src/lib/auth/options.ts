/**
 * Configuration Better Auth partagée entre l'application et le script de génération du schéma.
 *
 * La bibliothèque se connecte avec le rôle app_auth, limité au schéma « iam »
 * (docs/phase-2/architecture.md, section 3). Les données des agences ne sont jamais
 * lues par cette connexion.
 */
import type { BetterAuthOptions } from "better-auth";
import { organization } from "better-auth/plugins/organization";
import { twoFactor } from "better-auth/plugins/two-factor";
import { Pool } from "pg";
import { RESET_LINK_MINUTES, VERIFY_LINK_HOURS } from "../email/templates";
import { assertEmailVerifiedIfRequired, authEmailHandlers, defaultAuthMail, type AuthMail } from "./emails";
import { ac, agencyRoles } from "./roles";

const SEVEN_DAYS_IN_SECONDS = 7 * 24 * 60 * 60;

/**
 * Routes HTTP de gestion d'agence FERMÉES (réponse 404).
 * Les hooks de Better Auth reçoivent le membre visé, pas l'auteur de l'action : ils ne
 * permettent pas d'empêcher un manager de nommer un gérant en appelant l'API directement.
 * Toutes ces opérations passent donc par les actions serveur de src/lib/agency, qui vérifient
 * le rôle de l'auteur (rules.ts) et journalisent l'action. Les appels serveur (auth.api.*)
 * ne sont pas concernés par disabledPaths.
 */
/** Seuil de limitation lu dans l'environnement (entier de 1 à 1000), sinon valeur par défaut. */
export function limitFromEnv(name: string, fallback: number): number {
  const raw = process.env[name];
  const value = raw && /^\d{1,4}$/.test(raw) ? Number(raw) : NaN;
  return value >= 1 && value <= 1000 ? value : fallback;
}

export const DISABLED_ORGANIZATION_PATHS = [
  "accept-invitation", "add-team-member", "cancel-invitation", "check-slug", "create", "create-role",
  "create-team", "delete", "delete-role", "get-active-member", "get-active-member-role",
  "get-full-organization", "get-invitation", "get-organization", "get-role", "invite-member", "leave",
  "list", "list-invitations", "list-members", "list-roles", "list-team-members", "list-teams",
  "list-user-invitations", "list-user-teams", "reject-invitation", "remove-member", "remove-team",
  "remove-team-member", "set-active", "set-active-team", "update", "update-member-role", "update-role",
  "update-team",
].map((path) => `/organization/${path}`);

/**
 * Le schéma « iam » est le chemin de recherche du rôle app_auth, fixé en base
 * (ALTER ROLE … SET search_path, voir scripts/db-bootstrap*.sql) : les répartiteurs de
 * connexions (Supabase, PgBouncer) n'acceptent pas toujours l'option de démarrage.
 * forceSearchPath sert seulement au script de génération, qui se connecte en app_owner.
 */
export function createAuthPool(connectionString: string, forceSearchPath = false) {
  return new Pool({ connectionString, max: 5, ...(forceSearchPath ? { options: "-c search_path=iam" } : {}) });
}

/**
 * Configuration Better Auth. `mail` décrit l'envoi d'e-mails (D-076) : sans clé Brevo, aucune
 * fonction d'envoi n'est installée et la connexion se comporte exactement comme avant.
 */
export function authOptions(pool: Pool, mail: AuthMail = defaultAuthMail()) {
  const handlers = mail.enabled ? authEmailHandlers(pool, mail) : null;
  return {
    appName: "ImmoPilot AI",
    database: pool,
    emailAndPassword: {
      enabled: true,
      minPasswordLength: 12,
      maxPasswordLength: 128,
      // La confirmation de l'adresse n'est pas exigée de tous : seulement des comptes créés alors
      // que l'envoi d'e-mails était configuré (colonne emailVerificationRequired, contrôlée à la
      // création de chaque session, plus bas). Les comptes plus anciens ne sont jamais bloqués.
      requireEmailVerification: false,
      // Un lien de réinitialisation sert une seule fois (Better Auth le consomme dans la même
      // transaction que le changement de mot de passe) et vaut 30 minutes. Toutes les sessions
      // ouvertes sont fermées : quelqu'un qui connaissait l'ancien mot de passe perd l'accès.
      revokeSessionsOnPasswordReset: true,
      ...(handlers
        ? {
            // Compte connecté seulement après la confirmation de l'adresse. Une inscription avec une
            // adresse déjà utilisée reçoit la même réponse qu'une vraie (aucune fuite d'existence) ;
            // le titulaire de l'adresse est prévenu par e-mail.
            autoSignIn: false,
            resetPasswordTokenExpiresIn: RESET_LINK_MINUTES * 60,
            sendResetPassword: handlers.sendResetPassword,
            onPasswordReset: handlers.onPasswordReset,
            onExistingUserSignUp: handlers.onExistingUserSignUp,
          }
        : {}),
    },
    ...(handlers
      ? {
          emailVerification: {
            sendOnSignUp: true,
            sendOnSignIn: false,
            autoSignInAfterVerification: true,
            expiresIn: VERIFY_LINK_HOURS * 60 * 60,
            sendVerificationEmail: handlers.sendVerificationEmail,
          },
        }
      : {}),
    user: {
      additionalFields: {
        // Vrai pour un compte créé alors que l'envoi d'e-mails était configuré (migration 0032).
        emailVerificationRequired: { type: "boolean", required: false, defaultValue: false, input: false },
      },
    },
    databaseHooks: {
      user: {
        create: {
          before: async (user) => (mail.enabled ? { data: { ...user, emailVerificationRequired: true } } : undefined),
        },
      },
      session: {
        create: {
          // Sans envoi configuré, personne n'est bloqué : un lien de confirmation ne pourrait pas partir.
          before: async (session) => {
            if (mail.enabled) await assertEmailVerifiedIfRequired(pool, session.userId);
          },
        },
      },
    },
    session: {
      expiresIn: SEVEN_DAYS_IN_SECONDS,
      updateAge: 24 * 60 * 60,
    },
    advanced: {
      database: { generateId: "uuid" },
      useSecureCookies: process.env.NODE_ENV === "production",
    },
    disabledPaths: DISABLED_ORGANIZATION_PATHS,
    // Compteur en base : fonctionne aussi avec plusieurs instances (hébergement sans serveur).
    rateLimit: {
      enabled: true,
      storage: "database",
      window: 60,
      max: 100,
      // Le compteur est par adresse IP : toute une agence partage souvent la même IP de bureau.
      // 10 connexions par minute laissent arriver une équipe le matin, tout en freinant la force
      // brute (mots de passe de 12 caractères minimum). Constaté en test le 2026-11-20.
      // Seuils réglables par variable d'environnement (tests de bout en bout : nombreux comptes
      // créés depuis une seule IP) ; sans variable, les valeurs de production s'appliquent.
      customRules: {
        "/sign-in/email": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_SIGNIN", 10) },
        "/sign-up/email": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_SIGNUP", 5) },
        // Double authentification : un code à 6 chiffres ne doit pas pouvoir être deviné en série.
        "/two-factor/verify-totp": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_SIGNIN", 10) },
        "/two-factor/verify-backup-code": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_SIGNIN", 10) },
        // E-mails (D-076), noms des routes de Better Auth 1.7.25 : 3 demandes par minute et par IP
        // (valeur par défaut de la bibliothèque, gardée explicite), plus un plafond par compte.
        "/request-password-reset": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_EMAIL", 3) },
        "/send-verification-email": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_EMAIL", 3) },
        // Saisie du nouveau mot de passe et ouverture des liens reçus.
        "/reset-password": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_SIGNIN", 10) },
        "/reset-password/*": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_SIGNIN", 10) },
        "/verify-email": { window: 60, max: limitFromEnv("AUTH_RATE_LIMIT_SIGNIN", 10) },
      },
    },
    plugins: [
      organization({
        ac,
        roles: agencyRoles,
        creatorRole: "gerant",
        allowUserToCreateOrganization: true,
        invitationExpiresIn: SEVEN_DAYS_IN_SECONDS,
        // L'invitation est un lien affiché dans l'écran Équipe ; quand l'envoi est configuré, l'action
        // serveur l'envoie aussi par e-mail (src/lib/agency/actions.ts), pour en connaître le résultat.
        sendInvitationEmail: async () => {},
      }),
      // Double authentification par application (TOTP, RFC 6238) et codes de secours.
      // Le secret est chiffré en base avec BETTER_AUTH_SECRET ; l'activation n'est effective
      // qu'après la saisie d'un premier code valide.
      twoFactor({ issuer: "ImmoPilot AI" }),
    ],
  } satisfies BetterAuthOptions;
}
