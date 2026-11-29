/**
 * Tableau de bord du fondateur (D-074) : tout ce qui se passe sur la plateforme, en totaux et
 * en séries par jour. Aucune donnée personnelle des clients des agences, aucun e-mail.
 * Réservé aux adresses de PLATFORM_ADMIN_EMAILS avec la double authentification ; pour toute
 * autre personne, la page n'existe pas (404). Aucun lien n'y mène depuis le logiciel des agences.
 */
import { TRIAL_DAYS } from "@immopilot/domain";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { billingEnabled } from "@/lib/billing/stripe";
import { founderAccess, loadPlatformStats } from "@/lib/fondateur/server";
import { AGENCY_STATE_LABELS, pageLabel, parseStatsPeriod, STATS_PERIODS, summarize } from "@/lib/fondateur/summary";
import { fmt } from "@/lib/format";
import { schemaStatus } from "@/lib/server/schema-check";
import { LinkButton } from "@/ui/button";
import { cn } from "@/ui/cn";
import { Logo } from "@/ui/logo";
import { Card, CardBody, CardHeader, PageHeader } from "@/ui/surface";
import { TrendChart } from "./trend-chart";

export async function generateMetadata(): Promise<Metadata> {
  const access = await founderAccess();
  return access.state === "cache" ? {} : { title: "Tableau de bord du fondateur" };
}

const usd = new Intl.NumberFormat("fr-FR", { style: "currency", currency: "USD", maximumFractionDigits: 2 });
const NOT_MEASURED = "pas encore mesuré";

function Shell({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="border-b border-line">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-4 sm:px-8">
          <Link href="/app" aria-label="ImmoPilot AI, retour au logiciel">
            <Logo />
          </Link>
          <Link href="/app" className="text-sm font-medium text-ink-muted hover:text-ink">
            Retour au logiciel
          </Link>
        </div>
      </header>
      <main id="contenu" className="page-in mx-auto w-full max-w-6xl px-4 py-6 sm:px-8 sm:py-10">
        {children}
      </main>
    </div>
  );
}

function Stat({ label, value, detail }: { label: string; value: string; detail?: ReactNode }) {
  return (
    <div className="rounded-[var(--radius-card)] border border-line bg-surface px-4 py-3.5 shadow-[var(--shadow-card)]">
      <p className="text-[13px] text-ink-muted">{label}</p>
      <p className="mt-1 text-[26px] font-semibold leading-tight tracking-[-0.02em] text-ink">{value}</p>
      {detail ? <p className="mt-1 text-xs text-ink-muted">{detail}</p> : null}
    </div>
  );
}

/** Barres classées (une seule couleur), valeur écrite au bout : lisibles sans survol. */
function RankedBars({ label, rows, empty }: { label: string; rows: { name: string; value: number }[]; empty: string }) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  if (rows.length === 0) return <p className="px-5 py-8 text-center text-sm text-ink-muted">{empty}</p>;
  return (
    <ul aria-label={label} className="space-y-3 px-5 py-4">
      {rows.map((r) => (
        <li key={r.name} className="text-sm">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 truncate text-ink" title={r.name}>{r.name}</span>
            <span data-testid="valeur" className="tabular shrink-0 font-medium text-ink">{fmt.number(r.value)}</span>
          </div>
          <div className="mt-1.5 h-2" aria-hidden="true">
            <div className="bar-in h-2 rounded-r-[4px] bg-viz-1" style={{ width: `${Math.max(1, (r.value / max) * 100)}%` }} />
          </div>
        </li>
      ))}
    </ul>
  );
}

export default async function FounderPage({ searchParams }: { searchParams: Promise<{ periode?: string }> }) {
  const access = await founderAccess();
  if (access.state === "cache") notFound();

  if (access.state === "double_authentification") {
    return (
      <Shell>
        <div className="mx-auto max-w-md py-10 text-center">
          <h1 className="font-display text-[26px] font-semibold tracking-[-0.03em] text-ink">Activez la double authentification</h1>
          <p className="mt-3 text-sm text-ink-muted">
            Ce tableau de bord montre les chiffres de toute la plateforme. Il ne s&apos;ouvre qu&apos;avec la double authentification
            (un code à 6 chiffres donné par une application sur votre téléphone, en plus du mot de passe).
          </p>
          <LinkButton href="/app/securite" className="mt-6">
            Activer la double authentification
          </LinkButton>
        </div>
      </Shell>
    );
  }

  const schema = await schemaStatus();
  if (!schema.ok) {
    return (
      <Shell>
        <PageHeader title="Mise à jour en cours" description={`La base de données n'est pas encore à jour (${schema.missing.length} étape(s) en attente). Réessayez dans quelques minutes.`} />
      </Shell>
    );
  }

  const days = parseStatsPeriod((await searchParams).periode);
  const raw = await loadPlatformStats(access.userId, days);
  const s = summarize(raw, new Date(), { cardRequired: billingEnabled() });
  const dayList = raw.series.map((d) => d.day);
  const measured = (day: string) => s.measuredFrom !== null && day >= s.measuredFrom;
  const period = `du ${fmt.date(raw.from)} au ${fmt.date(raw.to)}`;
  const partial = s.measuredFrom !== null && s.measuredFrom > raw.from;
  const tab = (active: boolean) =>
    cn("rounded-[var(--radius-control)] px-3 py-1.5 text-sm", active ? "bg-brand-soft font-medium text-brand-text" : "text-ink-muted hover:bg-surface-muted");
  const ended = s.agencies.filter((a) => a.state === "abonnement_termine" || a.state === "paiement_echoue").length;
  const activity = [
    { label: "Biens", v: raw.activity.properties },
    { label: "Contacts", v: raw.activity.contacts },
    { label: "Tâches", v: raw.activity.tasks },
    { label: "Missions d'agents", v: raw.activity.missions },
  ];

  return (
    <Shell>
      <PageHeader
        title="Tableau de bord du fondateur"
        description={`Chiffres de toute la plateforme ${period} (heure de Paris). Uniquement des totaux : aucune donnée des clients des agences, aucun e-mail.`}
      />

      <nav aria-label="Période" className="mb-5 flex gap-1">
        {STATS_PERIODS.map((p) => (
          <Link key={p} href={`/fondateur?periode=${p}`} className={tab(p === days)} aria-current={p === days ? "page" : undefined}>
            {p} jours
          </Link>
        ))}
      </nav>

      <section aria-label="Chiffres clés" className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <Stat
          label="Visites du site"
          value={s.measuredFrom ? fmt.number(s.visits) : NOT_MEASURED}
          detail={s.measuredFrom ? (partial ? `Comptées depuis le ${fmt.date(s.measuredFrom)}` : "Pages publiques vues") : "Le compteur n'a encore rien reçu"}
        />
        <Stat label="Visiteurs" value={s.measuredFrom ? fmt.number(s.visitors) : NOT_MEASURED} detail="Uniques chaque jour, additionnés" />
        <Stat
          label="Comptes créés"
          value={fmt.number(s.signupsInPeriod)}
          detail={`${fmt.number(raw.users.total)} au total, dont ${fmt.number(raw.users.two_factor)} avec double authentification`}
        />
        <Stat label="Agences" value={fmt.number(s.agencies.length)} detail={`${fmt.number(s.createdInPeriod)} créée(s) sur la période`} />
        <Stat label="Agences actives" value={fmt.number(raw.active_agencies_7d)} detail="Au moins une connexion d'un membre ces 7 derniers jours" />
        <Stat label="Essais en cours" value={fmt.number(s.trials)} detail={`${fmt.number(s.trialsEnded)} essai(s) terminé(s) sans abonnement`} />
        <Stat label="Abonnements payants" value={fmt.number(s.paying)} detail={`${fmt.number(s.pastDue)} en retard de paiement`} />
        <Stat label="Revenu mensuel estimé" value={fmt.euros(s.mrrEur)} detail="HT, d'après la grille des formules" />
      </section>

      <Card className="mb-4">
        <CardHeader
          title="Visites du site"
          description={`Pages publiques (accueil, connexion, inscription, pages « Estimez votre bien »), ${period}. Compteur maison sans cookie ; un visiteur est reconnu pour la journée seulement.`}
        />
        <CardBody>
          {s.measuredFrom === null ? (
            <p className="py-6 text-center text-sm text-ink-muted">Visites : {NOT_MEASURED}. Le compteur commence dès la première visite d&apos;une page publique.</p>
          ) : (
            <>
              {partial ? <p className="mb-3 text-xs text-ink-muted">Visites comptées depuis le {fmt.date(s.measuredFrom)} : avant, {NOT_MEASURED}.</p> : null}
              <TrendChart
                kind="line"
                label="Visites et visiteurs par jour"
                days={dayList}
                series={[
                  { key: "visits", label: "Visites", color: "viz-1", values: raw.series.map((d) => (measured(d.day) ? d.visits : null)) },
                  { key: "visitors", label: "Visiteurs uniques", color: "viz-2", values: raw.series.map((d) => (measured(d.day) ? d.visitors : null)) },
                ]}
              />
            </>
          )}
        </CardBody>
      </Card>

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Pages les plus vues" description={`Visites ${period}.`} />
          <RankedBars label="Pages les plus vues" rows={raw.pages.map((p) => ({ name: pageLabel(p.path), value: p.visits }))} empty={`Aucune visite ${period}.`} />
        </Card>
        <Card>
          <CardHeader
            title="Provenance"
            description="Site d'où viennent les visiteurs (le nom du site seulement). Beaucoup de navigateurs et d'applications masquent l'origine : ces visites sont en « accès direct »."
          />
          <RankedBars
            label="Provenance des visites"
            rows={[
              ...raw.referrers.map((r) => ({ name: r.host, value: r.visits })),
              ...(raw.direct_visits > 0 ? [{ name: "Accès direct ou origine masquée", value: raw.direct_visits }] : []),
            ].sort((a, b) => b.value - a.value)}
            empty={`Aucune visite ${period}.`}
          />
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Inscriptions" description={`Comptes utilisateurs et agences créés chaque jour, ${period}.`} />
        <CardBody className="grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="mb-2 text-sm font-medium text-ink">Comptes créés par jour ({fmt.number(s.signupsInPeriod)})</h3>
            <TrendChart kind="column" label="Comptes créés par jour" days={dayList} series={[{ key: "signups", label: "Comptes créés", color: "viz-1", values: raw.series.map((d) => d.signups) }]} />
          </div>
          <div>
            <h3 className="mb-2 text-sm font-medium text-ink">Agences créées par jour ({fmt.number(s.createdInPeriod)})</h3>
            <TrendChart kind="column" label="Agences créées par jour" days={dayList} series={[{ key: "agencies", label: "Agences créées", color: "viz-1", values: raw.series.map((d) => d.agencies) }]} />
          </div>
        </CardBody>
      </Card>

      <div className="mb-4 grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader
            title="Abonnements"
            description={
              <>
                État actuel. Revenu estimé avec les prix HT de la grille des formules, membres supplémentaires compris, crédits IA non compris. Le montant encaissé, les
                remboursements et la TVA sont dans{" "}
                <a href="https://dashboard.stripe.com/" className="font-medium text-brand-text underline" target="_blank" rel="noreferrer">
                  Stripe
                </a>{" "}
                ({NOT_MEASURED} ici).
              </>
            }
          />
          <div role="region" aria-label="Abonnements par formule (défilable)" tabIndex={0} className="overflow-x-auto">
            <table className="w-full min-w-[460px] text-sm">
              <thead>
                <tr className="border-b border-line text-left text-xs text-ink-muted">
                  <th scope="col" className="px-5 py-2.5 font-medium">Formule</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Prix HT / mois</th>
                  <th scope="col" className="px-3 py-2.5 text-right font-medium">Agences payantes</th>
                  <th scope="col" className="px-5 py-2.5 text-right font-medium">Revenu mensuel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {s.byPlan.map((p) => (
                  <tr key={p.plan}>
                    <th scope="row" className="px-5 py-2.5 text-left font-medium text-ink">
                      {p.name}
                      {p.extraSeats > 0 ? <span className="block text-xs font-normal text-ink-muted">dont {p.extraSeats} membre(s) supplémentaire(s)</span> : null}
                    </th>
                    <td className="tabular px-3 py-2.5 text-right text-ink">{fmt.euros(p.priceEur)}</td>
                    <td className="tabular px-3 py-2.5 text-right text-ink">{fmt.number(p.agencies)}</td>
                    <td className="tabular px-5 py-2.5 text-right text-ink">{fmt.euros(p.monthlyEur)}</td>
                  </tr>
                ))}
                <tr>
                  <th scope="row" className="px-5 py-2.5 text-left font-semibold text-ink">Total</th>
                  <td />
                  <td className="tabular px-3 py-2.5 text-right font-semibold text-ink">{fmt.number(s.paying)}</td>
                  <td className="tabular px-5 py-2.5 text-right font-semibold text-ink">{fmt.euros(s.mrrEur)}</td>
                </tr>
              </tbody>
            </table>
          </div>
          <ul className="divide-y divide-line border-t border-line text-sm">
            <li className="flex justify-between px-5 py-2.5"><span className="text-ink">Essais gratuits en cours ({TRIAL_DAYS} jours)</span><span className="tabular font-medium text-ink">{fmt.number(s.trials)}</span></li>
            {s.noCard ? <li className="flex justify-between px-5 py-2.5"><span className="text-ink">Inscrites, carte pas encore enregistrée</span><span className="tabular font-medium text-ink">{fmt.number(s.noCard)}</span></li> : null}
            <li className="flex justify-between px-5 py-2.5"><span className="text-ink">Essais terminés sans abonnement</span><span className="tabular font-medium text-ink">{fmt.number(s.trialsEnded)}</span></li>
            <li className="flex justify-between gap-3 px-5 py-2.5">
              <span className="text-ink">Paiements en retard (non comptés dans le revenu)</span>
              <span className="tabular shrink-0 font-medium text-ink">{fmt.number(s.pastDue)} · {fmt.euros(s.pastDueEur)}</span>
            </li>
            <li className="flex justify-between px-5 py-2.5"><span className="text-ink">Abonnements terminés ou paiement échoué</span><span className="tabular font-medium text-ink">{fmt.number(ended)}</span></li>
          </ul>
        </Card>

        <Card>
          <CardHeader title="Intelligence artificielle" description={`Appels à l'IA de toutes les agences, ${period}. Coût mesuré à chaque appel (contenu des échanges jamais conservé).`} />
          <ul className="grid grid-cols-2 gap-px border-b border-line bg-line text-sm">
            {[
              ["Appels réussis", fmt.number(raw.ai.ok)],
              ["dont assistant / annonces", `${fmt.number(raw.ai.copilot)} / ${fmt.number(raw.ai.annonce)}`],
              ["Coût pour la plateforme", usd.format(raw.ai.cost_microusd / 1_000_000)],
              ["Crédits facturés aux agences", fmt.euros(raw.ai.overage_cents / 100)],
            ].map(([k, v]) => (
              <li key={k} className="bg-surface px-5 py-3">
                <p className="text-xs text-ink-muted">{k}</p>
                <p className="mt-0.5 font-semibold text-ink">{v}</p>
              </li>
            ))}
          </ul>
          <CardBody>
            <h3 className="mb-2 text-sm font-medium text-ink">Appels réussis par jour</h3>
            <TrendChart kind="column" label="Appels à l'IA réussis par jour" days={dayList} series={[{ key: "ai", label: "Appels réussis", color: "viz-1", values: raw.series.map((d) => d.ai_calls) }]} />
            <p className="mt-2 text-xs text-ink-muted">{fmt.number(raw.ai.failed)} appel(s) refusé(s) ou en erreur sur la période.</p>
          </CardBody>
        </Card>
      </div>

      <Card className="mb-4">
        <CardHeader title="Activité des agences" description={`Totaux de toutes les agences, et créations ${period}. Aucun détail : seulement des nombres.`} />
        <ul className="grid gap-px bg-line sm:grid-cols-2 lg:grid-cols-4">
          {activity.map((a) => (
            <li key={a.label} className="bg-surface px-5 py-4">
              <p className="text-[13px] text-ink-muted">{a.label}</p>
              <p className="mt-1 text-[22px] font-semibold text-ink">{fmt.number(a.v.total)}</p>
              <p className="text-xs text-ink-muted">{fmt.number(a.v.created)} sur la période</p>
            </li>
          ))}
        </ul>
      </Card>

      <Card className="mb-4">
        <CardHeader
          title={`Agences (${fmt.number(s.agencies.length)})`}
          description="Les plus récentes d'abord. Dernière connexion connue : une session encore enregistrée d'un membre (une déconnexion l'efface)."
        />
        <div role="region" aria-label="Liste des agences (défilable)" tabIndex={0} className="max-h-[480px] overflow-auto">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="sticky top-0 bg-surface">
              <tr className="border-b border-line text-left text-xs text-ink-muted">
                <th scope="col" className="px-5 py-2.5 font-medium">Agence</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Créée le</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Formule</th>
                <th scope="col" className="px-3 py-2.5 font-medium">Situation</th>
                <th scope="col" className="px-3 py-2.5 text-right font-medium">Utilisateurs</th>
                <th scope="col" className="px-5 py-2.5 font-medium">Dernière connexion connue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {s.agencies.map((a, i) => (
                <tr key={`${a.createdAt}-${i}`}>
                  <th scope="row" className="max-w-[260px] truncate px-5 py-2.5 text-left font-medium text-ink" title={a.name}>{a.name}</th>
                  <td className="px-3 py-2.5 text-ink">{fmt.date(new Date(a.createdAt))}</td>
                  <td className="px-3 py-2.5 text-ink">{a.planLabel}</td>
                  <td className="px-3 py-2.5 text-ink">{AGENCY_STATE_LABELS[a.state]}</td>
                  <td className="tabular px-3 py-2.5 text-right text-ink">{fmt.number(a.members)}</td>
                  <td className="px-5 py-2.5 text-ink">{a.lastSeen ? fmt.date(a.lastSeen) : "inconnue"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Card>
        <CardHeader title="Pas encore mesuré" description="Ces chiffres n'existent pas dans le logiciel : ils ne sont ni estimés ni inventés." />
        <ul className="list-disc space-y-1.5 py-4 pl-10 pr-5 text-sm text-ink">
          <li>Transformation des visites en comptes : le compteur ne relie jamais un visiteur à un compte, par choix.</li>
          <li>Montant réellement encaissé, remboursements et TVA : voir Stripe.</li>
          <li>Résiliations au fil du temps : seul l&apos;état actuel de chaque abonnement est connu.</li>
          <li>Temps passé sur le site, appareils et pays des visiteurs : non collectés, par choix (aucun cookie).</li>
        </ul>
      </Card>
    </Shell>
  );
}
