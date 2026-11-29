"use client";
import { LEGAL_DOCUMENTS } from "@immopilot/domain";
import Link from "next/link";
import { useActionState } from "react";
import { createAgencyAction, type ActionState } from "@/lib/agency/actions";
import { SubmitButton } from "@/ui/client";
import { Field, Input } from "@/ui/form";
import { Alert } from "@/ui/surface";

const docLink = "font-medium text-brand-text underline underline-offset-2 hover:no-underline";

export function CreateAgencyForm() {
  const [state, action] = useActionState<ActionState, FormData>(createAgencyAction, {});
  return (
    <form action={action} className="space-y-5">
      {state.error ? <Alert tone="danger">{state.error}</Alert> : null}
      <Field label="Nom de l'agence" htmlFor="name" hint="Tel qu'il apparaîtra pour votre équipe. Modifiable plus tard.">
        <Input id="name" name="name" required minLength={2} maxLength={80} autoComplete="organization" />
      </Field>
      {/* Case obligatoire (D-077) : le gérant engage l'agence. Revérifiée par le serveur. */}
      <div className="rounded-[var(--radius-control)] border border-line bg-surface px-3.5 py-3">
        <label htmlFor="acceptTerms" className="flex cursor-pointer items-start gap-3 text-sm leading-relaxed text-ink">
          <input id="acceptTerms" name="acceptTerms" type="checkbox" required className="mt-[0.3em] size-4 shrink-0 rounded border-control-line accent-brand" />
          <span>
            J&apos;accepte, au nom de l&apos;agence, les{" "}
            <Link href={LEGAL_DOCUMENTS.cgv.path} target="_blank" rel="noopener" className={docLink}>CGV</Link> et le{" "}
            <Link href={LEGAL_DOCUMENTS.dpa.path} target="_blank" rel="noopener" className={docLink}>contrat de traitement des données</Link>.
          </span>
        </label>
        <p className="mt-2 pl-7 text-xs text-ink-muted">
          Obligatoire. ImmoPilot traite les données de vos clients pour le compte de l&apos;agence (RGPD, article 28). Les liens s&apos;ouvrent dans un nouvel onglet.
        </p>
      </div>
      <SubmitButton className="w-full" pendingLabel="Création…">
        Créer l&apos;agence
      </SubmitButton>
    </form>
  );
}
