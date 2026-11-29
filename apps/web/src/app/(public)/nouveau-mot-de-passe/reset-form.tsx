"use client";
import Link from "next/link";
import { useState } from "react";
import { authClient, authErrorMessage } from "@/lib/auth/client";
import { FORGOT_PAGE } from "@/lib/auth/paths";
import { LinkButton, buttonClass } from "@/ui/button";
import { Field, Input } from "@/ui/form";
import { Alert } from "@/ui/surface";

export function ResetPasswordForm({ token }: { token: string }) {
  const [error, setError] = useState<string | null>(null);
  const [expired, setExpired] = useState(false);
  const [pending, setPending] = useState(false);
  const [done, setDone] = useState(false);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const password = String(data.get("password") ?? "");
    if (password.length < 12) {
      setError("Le mot de passe doit contenir au moins 12 caractères.");
      return;
    }
    if (password !== String(data.get("confirmation") ?? "")) {
      setError("Les deux mots de passe ne sont pas identiques.");
      return;
    }
    setPending(true);
    setError(null);
    const { error: resetError } = await authClient.resetPassword({ newPassword: password, token });
    setPending(false);
    if (resetError) {
      setExpired(resetError.code === "INVALID_TOKEN");
      setError(authErrorMessage(resetError));
      return;
    }
    setDone(true);
  }

  if (done) {
    return (
      <div className="space-y-4" role="status">
        <Alert tone="success">
          Votre mot de passe a été modifié. Par sécurité, les autres appareils connectés à votre compte ont été déconnectés.
        </Alert>
        <LinkButton href="/connexion" className="w-full">
          Se connecter
        </LinkButton>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} className="space-y-4" noValidate>
      {error ? (
        <Alert tone="danger">
          {error}{" "}
          {expired ? (
            <Link href={FORGOT_PAGE} className="font-medium underline">
              Demander un nouveau lien
            </Link>
          ) : null}
        </Alert>
      ) : null}
      <Field label="Nouveau mot de passe" htmlFor="password" hint="12 caractères au minimum.">
        <Input id="password" name="password" type="password" autoComplete="new-password" required minLength={12} autoFocus />
      </Field>
      <Field label="Confirmer le nouveau mot de passe" htmlFor="confirmation">
        <Input id="confirmation" name="confirmation" type="password" autoComplete="new-password" required minLength={12} />
      </Field>
      <button type="submit" disabled={pending} className={buttonClass("primary", "md", "w-full")}>
        {pending ? "Enregistrement…" : "Enregistrer le mot de passe"}
      </button>
    </form>
  );
}
