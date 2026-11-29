/**
 * Abonnement de l'agence (D-057) : état de l'essai ou de l'abonnement, choix de la formule
 * (paiement Stripe), gestion (factures, carte, résiliation). Accessible même quand l'accès au
 * logiciel est bloqué, pour pouvoir payer.
 */
import { ACCESS_MESSAGES, LEGAL_DOCUMENTS, METRIC_LABELS, monthlyPrice, PLANS, TRIAL_DAYS } from "@immopilot/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { getSession, requireAgency } from "@/lib/agency/context";
import { openPortalAction, startCheckoutAction } from "@/lib/billing/actions";
import { getStripe, PAID_PLANS } from "@/lib/billing/stripe";
import { agencyAccess } from "@/lib/billing/subscription";
import { EXPORT_DATASETS } from "@/lib/export/agency";
import { fmt } from "@/lib/format";
import { buttonClass } from "@/ui/button";
import { SubmitButton } from "@/ui/client";
import { Logo } from "@/ui/logo";
import { cn } from "@/ui/cn";
import { Alert, Badge, Card, CardBody } from "@/ui/surface";

export const metadata: Metadata = { title: "Abonnement" };

const ERRORS: Record<string, string> = {
  gerant: "Seul le gérant de l'agence peut choisir ou modifier l'abonnement.",
  indisponible: "Le paiement en ligne n'est pas encore activé. Réessayez plus tard.",
  prix: "Cette formule n'est pas encore disponible au paiement.",
};
const dateFmt = new Intl.DateTimeFormat("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });

export default async function SubscriptionPage({ searchParams }: { searchParams: Promise<{ statut?: string; erreur?: string }> }) {
  const ctx = await requireAgency();
  const sp = await searchParams;
  const { access, subscription } = await agencyAccess(ctx);
  const paymentReady = Boolean(getStripe());
  const isManager = ctx.role === "gerant";
  // Une agence qui n'a jamais été abonnée démarre par l'essai gratuit (D-079).
  const firstTime = !subscription;
  const onTrial = subscription?.status === "essai";
  // Réversibilité (CGV, D-077) : sans formule, le gérant peut toujours exporter les données de l'agence.
  const twoFactorOn = Boolean(((await getSession())?.user as { twoFactorEnabled?: boolean | null } | undefined)?.twoFactorEnabled);

  return (
    <div className="min-h-dvh">
      <header className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-surface px-6 py-4">
        <Logo />
        {access.allowed ? <Link href="/app" className={buttonClass("secondary", "sm")}>Retour au logiciel</Link> : null}
      </header>
      <main id="contenu" className="page-in mx-auto max-w-6xl px-4 py-10 sm:px-8 sm:py-14">
        <h1 className="font-display text-[32px] font-semibold leading-[1.15] tracking-[-0.012em] text-ink sm:text-[40px]">Abonnement de {ctx.org.name}</h1>
        <div className="mt-4 space-y-3">
          {sp.statut === "merci" ? <Alert tone="success">Merci ! Votre abonnement est en cours d&apos;activation : cela prend quelques secondes.</Alert> : null}
          {sp.erreur && ERRORS[sp.erreur] ? <Alert tone="danger">{ERRORS[sp.erreur]}</Alert> : null}
          {!access.allowed ? <Alert tone={access.reason === "carte_requise" ? "brand" : "warning"}>{ACCESS_MESSAGES[access.reason]}</Alert> : null}
          {!access.allowed && access.reason !== "carte_requise" && isManager ? (
            <Card>
              <CardBody className="space-y-3 text-sm">
                <h2 className="text-[15px] font-semibold text-ink">Récupérer les données de l&apos;agence</h2>
                <p className="text-ink-muted">
                  L&apos;accès au logiciel est suspendu, mais les données de l&apos;agence sont conservées. Vous pouvez les exporter, un fichier CSV par type,
                  lisible par Excel.
                </p>
                {twoFactorOn ? (
                  <ul className="flex flex-wrap gap-2">
                    {Object.entries(EXPORT_DATASETS).map(([key, name]) => (
                      <li key={key}>
                        <a href={`/api/v1/export/${key}`} download className={buttonClass("secondary", "sm")}>
                          {name} (.csv)
                        </a>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-ink">
                    Par sécurité, l&apos;export demande la double authentification, qui n&apos;est pas activée sur votre compte. Écrivez-nous à l&apos;adresse des{" "}
                    <Link href={LEGAL_DOCUMENTS.mentions.path} className="font-medium underline">mentions légales</Link> pour recevoir l&apos;export.
                  </p>
                )}
              </CardBody>
            </Card>
          ) : null}
          {access.allowed && access.reason === "essai" && access.cardOnFile ? (
            <Alert tone="brand">
              Essai gratuit : {access.daysLeft} jour(s) restant(s), jusqu&apos;au {dateFmt.format(access.trialEndsAt)}.
              Votre abonnement démarrera ensuite automatiquement. Vous pouvez résilier avant cette date sans rien payer.
            </Alert>
          ) : null}
          {access.allowed && access.reason === "essai" && !access.cardOnFile ? (
            <Alert tone="brand">
              Essai gratuit : {access.daysLeft} jour(s) restant(s), jusqu&apos;au {dateFmt.format(access.trialEndsAt)}.
              Choisissez une formule maintenant : votre carte ne sera débitée qu&apos;à la fin de l&apos;essai.
            </Alert>
          ) : null}
          {access.allowed && access.reason === "paiement_en_retard" ? (
            <Alert tone="warning">Le dernier paiement a échoué : mettez à jour votre carte sous {access.daysLeft} jour(s) pour garder l&apos;accès.</Alert>
          ) : null}
          {subscription && subscription.status !== "annule" ? (
            <Card>
              <CardBody className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-ink-muted">Formule actuelle</p>
                  <p className="text-lg font-semibold text-ink">{PLANS[subscription.plan].name}{onTrial ? " · essai gratuit" : ""}</p>
                  {subscription.currentPeriodEnd ? (
                    <p className="text-sm text-ink-muted">
                      {onTrial ? "Premier paiement le " : "Prochaine échéance : "}{dateFmt.format(subscription.currentPeriodEnd)}
                    </p>
                  ) : null}
                </div>
                {isManager && subscription.stripeCustomerId && paymentReady ? (
                  <form action={openPortalAction}>
                    <SubmitButton variant="secondary">Gérer l&apos;abonnement (factures, carte, résiliation)</SubmitButton>
                  </form>
                ) : null}
              </CardBody>
            </Card>
          ) : null}
          {!paymentReady ? <Alert tone="brand">Le paiement en ligne est en cours d&apos;activation.</Alert> : null}
          {!isManager ? <Alert tone="brand">Seul le gérant de l&apos;agence peut choisir la formule.</Alert> : null}
        </div>

        <h2 className="mt-12 font-display text-2xl font-semibold tracking-[-0.01em] text-ink sm:text-[28px]">
          {firstTime && paymentReady ? `Choisissez votre formule : ${TRIAL_DAYS} jours offerts` : "Les formules"}
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          {firstTime && paymentReady
            ? `Vous enregistrez votre carte maintenant ; elle n'est débitée qu'au bout de ${TRIAL_DAYS} jours, sauf si vous résiliez avant. `
            : ""}
          Prix hors taxes, par mois, sans engagement. Résiliable à tout moment. Au-delà des échanges IA inclus : 2 € les 100, avec un plafond que vous choisissez.
        </p>
        <div className="mt-5 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          {PAID_PLANS.map((id) => {
            const plan = PLANS[id];
            const current = subscription?.status !== "annule" && subscription?.plan === id;
            return (
              <Card key={id} className={cn(id === "agency" && "border-ink/40", current && "ring-2 ring-brand")}>
                <CardBody className="flex h-full flex-col gap-3">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-ink">{plan.name}</h3>
                    {id === "agency" ? <Badge tone="neutral">Pour une équipe</Badge> : null}
                  </div>
                  <p>
                    <span className="tabular text-[32px] font-semibold tracking-[-0.02em] text-ink">{fmt.euros(monthlyPrice(plan) ?? 0)}</span>
                    <span className="text-sm text-ink-muted"> HT / mois</span>
                  </p>
                  <p className="text-sm text-ink-muted">{plan.description}</p>
                  <ul className="flex-1 space-y-1.5 text-sm text-ink">
                    {(Object.keys(plan.quotas) as (keyof typeof plan.quotas)[]).map((m) => (
                      <li key={m} className="flex justify-between gap-2">
                        <span className="text-ink-muted">{METRIC_LABELS[m].replace(" ce mois-ci", "")}</span>
                        <span className="font-medium">{plan.quotas[m] === null ? "Illimité" : plan.quotas[m] === 0 ? "—" : fmt.number(plan.quotas[m]!)}</span>
                      </li>
                    ))}
                  </ul>
                  {current ? (
                    <p className="text-sm font-medium text-brand-text">Votre formule</p>
                  ) : (
                    <form action={startCheckoutAction}>
                      <input type="hidden" name="plan" value={id} />
                      <SubmitButton className="w-full" disabled={!paymentReady || !isManager} pendingLabel="Ouverture du paiement…">
                        {firstTime && paymentReady ? `Essayer ${plan.name} ${TRIAL_DAYS} jours` : `Choisir ${plan.name}`}
                      </SubmitButton>
                    </form>
                  )}
                </CardBody>
              </Card>
            );
          })}
        </div>
        <p className="mt-6 text-xs text-ink-muted">
          Paiement sécurisé par Stripe : ImmoPilot ne voit ni ne conserve vos numéros de carte. Vos données restent conservées même si l&apos;abonnement s&apos;arrête.
        </p>
        <p className="mt-2 text-xs text-ink-muted">
          L&apos;abonnement est soumis aux{" "}
          <Link href={LEGAL_DOCUMENTS.cgv.path} className="font-medium underline">CGV</Link> et au{" "}
          <Link href={LEGAL_DOCUMENTS.dpa.path} className="font-medium underline">contrat de traitement des données</Link>, acceptés au nom de l&apos;agence.
        </p>
      </main>
    </div>
  );
}
