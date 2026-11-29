import type { Metadata } from "next";
import Link from "next/link";
import { FORGOT_PAGE } from "@/lib/auth/paths";
import { emailEnabled } from "@/lib/email/config";
import { LinkButton } from "@/ui/button";
import { Alert } from "@/ui/surface";
import { EmailClosedNotice } from "../_auth/email-closed";
import { ResetPasswordForm } from "./reset-form";

export const metadata: Metadata = { title: "Nouveau mot de passe" };
export const dynamic = "force-dynamic";

/**
 * Page ouverte depuis le lien reçu par e-mail. Better Auth vérifie le lien avant d'y conduire
 * (`?token=…`) ; s'il a déjà servi ou expiré, il ajoute `?error=INVALID_TOKEN`.
 */
export default async function NewPasswordPage({ searchParams }: { searchParams: Promise<{ token?: string; error?: string }> }) {
  const { token, error } = await searchParams;
  const valid = Boolean(token && /^[A-Za-z0-9_-]{10,200}$/.test(token) && !error);
  return (
    <>
      <h1 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.012em] text-ink">Nouveau mot de passe</h1>
      {!emailEnabled() ? (
        <div className="mt-6">
          <Alert tone="warning">
            <EmailClosedNotice />
          </Alert>
        </div>
      ) : valid ? (
        <>
          <p className="mt-1.5 text-sm text-ink-muted">Choisissez un nouveau mot de passe d&apos;au moins 12 caractères.</p>
          <div className="mt-8">
            <ResetPasswordForm token={token!} />
          </div>
        </>
      ) : (
        <>
          <div className="mt-6">
            <Alert tone="warning">
              Ce lien n&apos;est plus valable : il a déjà servi, ou il a expiré (il vaut 30 minutes).
            </Alert>
          </div>
          <LinkButton href={FORGOT_PAGE} className="mt-6 w-full">
            Demander un nouveau lien
          </LinkButton>
        </>
      )}
      <p className="mt-6 text-sm text-ink-muted">
        <Link href="/connexion" className="font-medium text-brand-text hover:underline">
          Retour à la connexion
        </Link>
      </p>
    </>
  );
}
