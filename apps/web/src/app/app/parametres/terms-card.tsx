/**
 * Version des CGV et du contrat de traitement des données acceptée par l'agence (D-077). Tous les
 * membres la voient ; seul le gérant accepte, au nom de l'agence, une première fois (agence créée
 * avant D-077) ou à chaque nouvelle version. L'accès au logiciel n'est jamais coupé pour autant.
 */
import { LEGAL_DOCUMENTS, versionLabel, type AgencyTermsState } from "@immopilot/domain";
import Link from "next/link";
import { acceptTermsAction } from "@/lib/legal/actions";
import { SubmitButton } from "@/ui/client";
import { Alert, Card, CardBody, CardHeader } from "@/ui/surface";

const MESSAGES: Record<string, { tone: "success" | "danger"; text: string }> = {
  ok: { tone: "success", text: "Acceptation enregistrée au nom de l'agence." },
  case: { tone: "danger", text: "Cochez la case pour accepter les textes au nom de l'agence." },
  gerant: { tone: "danger", text: "Seul le gérant peut accepter ces textes au nom de l'agence." },
};

const when = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeStyle: "short", timeZone: "Europe/Paris" });
const docLink = "font-medium text-brand-text underline underline-offset-2 hover:no-underline";
const NAMES = { cgv: "des CGV", dpa: "du contrat de traitement des données" } as const;

export function TermsCard({ state, isGerant, status }: { state: AgencyTermsState; isGerant: boolean; status?: string }) {
  const message = status ? MESSAGES[status] : undefined;
  const { cgv, dpa } = LEGAL_DOCUMENTS;
  return (
    <div id="conditions" className="mt-4 scroll-mt-20">
      <Card>
        <CardHeader
          title="CGV et contrat de traitement des données"
          description="Conditions de l'abonnement et contrat RGPD (article 28) : ImmoPilot traite les données de vos clients pour le compte de l'agence."
        />
        <CardBody className="space-y-4 text-sm">
          {message ? <Alert tone={message.tone}>{message.text}</Alert> : null}
          {state.status === "a_accepter" ? (
            <p className="text-ink">L&apos;agence n&apos;a pas encore accepté les CGV et le contrat de traitement des données.</p>
          ) : (
            <dl className="grid gap-x-6 gap-y-1.5 sm:grid-cols-[12rem_1fr]">
              <dt className="text-ink-muted">Version acceptée</dt>
              <dd className="text-ink">
                CGV du {versionLabel(state.acceptance.cgvVersion)}, contrat de traitement des données du {versionLabel(state.acceptance.dpaVersion)}
              </dd>
              <dt className="text-ink-muted">Acceptée par</dt>
              <dd className="text-ink">
                {state.acceptance.acceptedByName}, au nom de l&apos;agence, le {when.format(state.acceptance.acceptedAt)}
              </dd>
            </dl>
          )}
          {state.status === "nouvelle_version" ? (
            <p className="text-ink">
              Nouvelle version {state.changed.map((id) => NAMES[id]).join(" et ")} à accepter.
            </p>
          ) : null}
          <p className="text-ink-muted">
            Lire les <Link href={cgv.path} className={docLink}>CGV</Link> et le <Link href={dpa.path} className={docLink}>contrat de traitement des données</Link>{" "}
            (versions en vigueur du {versionLabel(cgv.version)} et du {versionLabel(dpa.version)}). Ces textes sont des versions provisoires, en cours de relecture
            juridique.
          </p>
          {state.status !== "a_jour" ? (
            isGerant ? (
              <form action={acceptTermsAction} className="space-y-3 border-t border-line pt-4">
                <label htmlFor="acceptTerms" className="flex cursor-pointer items-start gap-3 leading-relaxed text-ink">
                  <input id="acceptTerms" name="acceptTerms" type="checkbox" required className="mt-[0.3em] size-4 shrink-0 rounded border-control-line accent-brand" />
                  <span>J&apos;accepte, au nom de l&apos;agence, les CGV et le contrat de traitement des données.</span>
                </label>
                <SubmitButton variant="secondary" pendingLabel="Enregistrement…">
                  Accepter au nom de l&apos;agence
                </SubmitButton>
              </form>
            ) : (
              <p className="text-xs text-ink-muted">Seul le gérant peut accepter ces textes au nom de l&apos;agence.</p>
            )
          ) : null}
        </CardBody>
      </Card>
    </div>
  );
}
