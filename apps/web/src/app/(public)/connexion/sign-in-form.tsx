"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { enterAppAction } from "@/lib/agency/actions";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { FORGOT_PAGE, verifyCallbackPath } from "@/lib/auth/paths";
import { buttonClass } from "@/ui/button";
import { Field, Input } from "@/ui/form";
import { Alert } from "@/ui/surface";

export function SignInForm({ invitation }: { invitation?: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [unverified, setUnverified] = useState<string | null>(null);
  const [resent, setResent] = useState(false);
  const [pending, setPending] = useState(false);
  const [sending, setSending] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const email = String(data.get("email") ?? "").trim();
    setPending(true);
    setError(null);
    setUnverified(null);
    setResent(false);
    const { data: result, error: signInError } = await authClient.signIn.email({
      email,
      password: String(data.get("password") ?? ""),
    });
    if (signInError) {
      // Compte créé avec l'envoi d'e-mails configuré, adresse pas encore confirmée (D-076).
      if (signInError.code === "EMAIL_NOT_VERIFIED") setUnverified(email);
      setError(authErrorMessage(signInError));
      setPending(false);
      return;
    }
    // Double authentification : le client redirige vers la saisie du code (onTwoFactorRedirect).
    if (result && "twoFactorRedirect" in result && result.twoFactorRedirect) return;
    router.replace(invitation ? `/invitation/${encodeURIComponent(invitation)}` : await enterAppAction());
    router.refresh();
  }

  async function resend() {
    if (!unverified) return;
    setSending(true);
    const { error: sendError } = await authClient.sendVerificationEmail({
      email: unverified,
      // Un compte qui attend sa confirmation n'a encore jamais été connecté : il n'a pas d'agence.
      callbackURL: verifyCallbackPath(invitation ? `/invitation/${invitation}` : "/agence/nouvelle"),
    });
    setSending(false);
    if (sendError && sendError.status === 429) {
      setError(authErrorMessage(sendError));
      return;
    }
    setResent(true);
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error && !resent ? <Alert tone="danger">{error}</Alert> : null}
      {unverified && !resent ? (
        <button type="button" disabled={sending} onClick={resend} className={buttonClass("secondary", "md", "w-full")}>
          {sending ? "Envoi…" : "Recevoir un nouveau lien de confirmation"}
        </button>
      ) : null}
      {resent ? <Alert tone="success">Un nouveau lien de confirmation vient d&apos;être envoyé à {unverified}. Il est valable 24 heures.</Alert> : null}
      <Field label="Adresse e-mail" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field label="Mot de passe" htmlFor="password">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <div className="-mt-1 flex justify-end">
        <Link href={FORGOT_PAGE} className="text-sm font-medium text-brand-text hover:underline">
          Mot de passe oublié ?
        </Link>
      </div>
      <button type="submit" disabled={pending} className={buttonClass("primary", "md", "w-full")}>
        {pending ? "Connexion…" : "Se connecter"}
      </button>
    </form>
  );
}
