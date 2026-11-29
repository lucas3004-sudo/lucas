import type { Metadata } from "next";
import Link from "next/link";
import { emailEnabled } from "@/lib/email/config";
import { Alert } from "@/ui/surface";
import { EmailClosedNotice } from "../_auth/email-closed";
import { ForgotPasswordForm } from "./forgot-form";

export const metadata: Metadata = { title: "Mot de passe oublié" };
// La page dépend de la configuration du serveur (envoi d'e-mails ouvert ou non), pas du build.
export const dynamic = "force-dynamic";

export default function ForgotPasswordPage() {
  return (
    <>
      <h1 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.012em] text-ink">Mot de passe oublié</h1>
      {emailEnabled() ? (
        <>
          <p className="mt-1.5 text-sm text-ink-muted">
            Saisissez l&apos;adresse e-mail de votre compte : vous recevrez un lien pour choisir un nouveau mot de passe.
          </p>
          <div className="mt-8">
            <ForgotPasswordForm />
          </div>
        </>
      ) : (
        <div className="mt-6">
          <Alert tone="warning">
            <EmailClosedNotice />
          </Alert>
        </div>
      )}
      <p className="mt-6 text-sm text-ink-muted">
        <Link href="/connexion" className="font-medium text-brand-text hover:underline">
          Retour à la connexion
        </Link>
      </p>
    </>
  );
}
