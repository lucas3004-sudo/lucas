"use client";
import { useState } from "react";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { verifyCallbackPath } from "@/lib/auth/paths";
import { buttonClass } from "@/ui/button";
import { Alert } from "@/ui/surface";

/** Envoi d'un lien de confirmation de l'adresse du compte connecté (D-076). */
export function ConfirmEmailButton({ email }: { email: string }) {
  const [state, setState] = useState<{ sent?: boolean; error?: string; pending?: boolean }>({});

  async function send() {
    setState({ pending: true });
    const { error } = await authClient.sendVerificationEmail({ email, callbackURL: verifyCallbackPath("/app/securite") });
    setState(error ? { error: authErrorMessage(error) } : { sent: true });
  }

  return (
    <div className="space-y-3 px-5 py-4">
      {state.sent ? (
        <Alert tone="success">Un lien de confirmation vient d&apos;être envoyé à {email}. Il est valable 24 heures.</Alert>
      ) : (
        <>
          {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
          <button type="button" onClick={send} disabled={state.pending} className={buttonClass("secondary", "md")}>
            {state.pending ? "Envoi…" : "Envoyer un lien de confirmation"}
          </button>
        </>
      )}
    </div>
  );
}
