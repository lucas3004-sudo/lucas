/**
 * E-mails de la connexion (D-076) : mot de passe oublié, confirmation de l'adresse, inscription
 * tentée avec une adresse déjà utilisée, avis de changement de mot de passe.
 *
 * Tout est éteint sans clé Brevo : authOptions n'installe alors aucune de ces fonctions, et Better
 * Auth se comporte exactement comme avant (inscription connectée tout de suite, pas de
 * réinitialisation possible).
 *
 * Règles :
 * - les liens envoyés sont reconstruits ici, vers des pages fixes du site (jamais une adresse
 *   fournie par le navigateur) ;
 * - une fonction d'envoi ne lève jamais d'erreur : un échec est journalisé sans l'adresse, et la
 *   réponse au navigateur reste la même (aucune fuite sur l'existence d'un compte) ;
 * - en plus de la limite par adresse IP (customRules), un plafond par compte et par heure évite
 *   de remplir la boîte d'une victime ou d'épuiser le quota d'envoi.
 */
import { APIError } from "better-auth/api";
import type { Pool } from "pg";
import { emailEnabled } from "../email/config";
import { sendEmail, type DeliveryResult } from "../email/send";
import { existingAccountEmail, passwordChangedEmail, resetPasswordEmail, verifyAddressEmail } from "../email/templates";
import type { EmailKind, EmailMessage } from "../email/types";
import { appUrl } from "../server/env";
import { FORGOT_PAGE, RESET_PAGE, nextFromCallback, verifyCallbackPath } from "./paths";

export type Queryable = Pick<Pool, "query">;

export interface AuthMail {
  enabled: boolean;
  send: (message: EmailMessage) => Promise<DeliveryResult>;
  /** Adresse publique du site (sans « / » final). */
  siteUrl: () => string;
}

export const defaultAuthMail = (): AuthMail => ({ enabled: emailEnabled(), send: (m) => sendEmail(m), siteUrl: appUrl });

/** Envois par compte et par heure, au plus. */
export const EMAILS_PER_HOUR: Record<EmailKind, number> = {
  reinitialisation: 3,
  verification: 3,
  "compte-existant": 2,
  "mot-de-passe-modifie": 5,
  invitation: 20,
};

/**
 * Plafond par compte, compté dans la table « verification » de Better Auth (valeurs à durée de vie
 * limitée, schéma iam) : une ligne par envoi, effacée après une heure. Pas de nouvelle table.
 */
export async function allowEmail(db: Queryable, kind: EmailKind, userId: string, max = EMAILS_PER_HOUR[kind], windowSeconds = 3600): Promise<boolean> {
  const { rows } = await db.query(
    `WITH purge AS (
       DELETE FROM verification WHERE identifier LIKE 'envoi-email:%' AND "expiresAt" < now()
     ), recent AS (
       SELECT count(*) AS n FROM verification WHERE identifier = $1 AND "expiresAt" >= now()
     )
     INSERT INTO verification (identifier, value, "expiresAt")
     SELECT $1, 'envoi', now() + make_interval(secs => $3::int) FROM recent WHERE recent.n < $2::int
     RETURNING id`,
    [`envoi-email:${kind}:${userId}`, max, windowSeconds],
  );
  return rows.length > 0;
}

/** Connexion refusée tant que l'adresse n'est pas confirmée, pour les seuls comptes qui le demandent. */
export async function assertEmailVerifiedIfRequired(db: Queryable, userId: string): Promise<void> {
  const { rows } = await db.query<{ verified: boolean; required: boolean | null }>(
    `SELECT "emailVerified" AS verified, "emailVerificationRequired" AS required FROM "user" WHERE id = $1`,
    [userId],
  );
  const row = rows[0];
  if (row?.required && !row.verified) throw APIError.from("FORBIDDEN", { code: "EMAIL_NOT_VERIFIED", message: "Email not verified" });
}

/** Fonctions d'envoi branchées sur Better Auth quand l'envoi est configuré. */
export function authEmailHandlers(db: Queryable, mail: AuthMail) {
  async function deliver(kind: EmailKind, userId: string, to: string, rendered: Omit<EmailMessage, "to">) {
    try {
      if (!(await allowEmail(db, kind, userId))) {
        console.warn(`E-mail non envoyé (${kind}) : plafond par compte atteint.`);
        return;
      }
      await mail.send({ ...rendered, to });
    } catch (error) {
      console.error(`E-mail non envoyé (${kind}) : ${(error as Error).message}`);
    }
  }
  const site = () => mail.siteUrl();
  const links = () => ({ signInUrl: `${site()}/connexion`, resetUrl: `${site()}${FORGOT_PAGE}` });

  return {
    async sendResetPassword({ user, token }: { user: { id: string; email: string }; token: string }) {
      const url = `${site()}/api/auth/reset-password/${encodeURIComponent(token)}?callbackURL=${encodeURIComponent(RESET_PAGE)}`;
      await deliver("reinitialisation", user.id, user.email, resetPasswordEmail({ url }));
    },
    async sendVerificationEmail({ user, url, token }: { user: { id: string; email: string }; url: string; token: string }) {
      let next: string | null = null;
      try {
        next = nextFromCallback(new URL(url).searchParams.get("callbackURL"));
      } catch {
        next = null;
      }
      const link = `${site()}/api/auth/verify-email?token=${encodeURIComponent(token)}&callbackURL=${encodeURIComponent(verifyCallbackPath(next))}`;
      await deliver("verification", user.id, user.email, verifyAddressEmail({ url: link }));
    },
    async onExistingUserSignUp({ user }: { user: { id: string; email: string } }) {
      await deliver("compte-existant", user.id, user.email, existingAccountEmail(links()));
    },
    async onPasswordReset({ user }: { user: { id: string; email: string } }) {
      // Le lien est arrivé dans cette boîte et a servi : l'adresse est confirmée.
      try {
        await db.query(`UPDATE "user" SET "emailVerified" = true, "updatedAt" = now() WHERE id = $1 AND "emailVerified" = false`, [user.id]);
      } catch (error) {
        console.error(`Adresse non marquée comme confirmée après réinitialisation : ${(error as Error).message}`);
      }
      await deliver("mot-de-passe-modifie", user.id, user.email, passwordChangedEmail(links()));
    },
  };
}
