"use client";
import { useState } from "react";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { buttonClass } from "@/ui/button";
import { Field, Input } from "@/ui/form";
import { Alert } from "@/ui/surface";

/**
 * Demande de lien de réinitialisation. La réponse affichée est la même que l'adresse ait un compte
 * ou non : la page ne permet pas de savoir qui est inscrit (D-076).
 */
export function ForgotPasswordForm() {
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sentTo, setSentTo] = useState<string | null>(null);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const email = String(new FormData(event.currentTarget).get("email") ?? "").trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError("Adresse e-mail invalide.");
      return;
    }
    setPending(true);
    setError(null);
    // Le lien envoyé mène toujours à la page fixe du site (src/lib/auth/emails.ts).
    const { error: requestError } = await authClient.requestPasswordReset({ email });
    setPending(false);
    // Seule la limite d'essais (par adresse IP, identique pour tous) est signalée.
    if (requestError?.status === 429) {
      setError(authErrorMessage(requestError));
      return;
    }
    if (requestError?.code === "RESET_PASSWORD_DISABLED") {
      setError(authErrorMessage(requestError));
      return;
    }
    setSentTo(email);
  }

  if (sentTo) {
    return (
      <div className="space-y-4" role="status">
        <Alert tone="success">
          Si un compte existe avec l&apos;adresse <strong>{sentTo}</strong>, un e-mail vient de lui être envoyé avec un lien pour
          choisir un nouveau mot de passe.
        </Alert>
        <p className="text-sm text-ink-muted">
          Le lien est valable 30 minutes et ne sert qu&apos;une fois. Rien reçu après quelques minutes ? Regardez dans les
          courriers indésirables, puis vérifiez l&apos;adresse saisie.
        </p>
        <button type="button" onClick={() => setSentTo(null)} className={buttonClass("secondary", "md", "w-full")}>
          Saisir une autre adresse
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error ? <Alert tone="danger">{error}</Alert> : null}
      <Field label="Adresse e-mail" htmlFor="email">
        <Input id="email" name="email" type="email" autoComplete="email" required autoFocus />
      </Field>
      <button type="submit" disabled={pending} className={buttonClass("primary", "md", "w-full")}>
        {pending ? "Envoi…" : "Recevoir le lien"}
      </button>
    </form>
  );
}
