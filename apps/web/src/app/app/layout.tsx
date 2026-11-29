import { signOutAction } from "@/lib/agency/actions";
import Link from "next/link";
import { getSession, requireAgency } from "@/lib/agency/context";
import { schemaStatus } from "@/lib/server/schema-check";
import { canReadAuditLog } from "@/lib/agency/rules";
import { ROLE_LABELS } from "@/lib/auth/roles";
import { Logo } from "@/ui/logo";
import { agencyAccess } from "@/lib/billing/subscription";
import { redirect } from "next/navigation";
import { after } from "next/server";
import { runDailyAgents } from "@/lib/agents/run";
import { agencyTerms } from "@/lib/legal/acceptance";
import { HelpButton } from "./help-button";
import { Nav, type NavSection } from "./nav";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  // Code déployé sans sa migration : on ne sert pas l'application sur une base en retard.
  const schema = await schemaStatus();
  if (!schema.ok) {
    return (
      <main className="mx-auto flex min-h-dvh max-w-md flex-col justify-center px-4 text-center">
        <h1 className="font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.012em] text-ink">Mise à jour en cours</h1>
        <p className="mt-2 text-sm text-ink-muted">
          La base de données n&apos;est pas encore à jour ({schema.missing.length} étape(s) en attente). Vos données ne sont pas affectées.
          Réessayez dans quelques minutes.
        </p>
      </main>
    );
  }
  const ctx = await requireAgency();
  const { user, org, role } = ctx;
  // Essai de 7 jours, avec carte enregistrée quand le paiement en ligne est activé (D-079) ;
  // ensuite, il faut un abonnement payé (D-057). Les données restent conservées.
  const { access } = await agencyAccess(ctx);
  if (!access.allowed) redirect("/abonnement");
  // Passage automatique des agents (D-064) : une fois par jour, après l'envoi de la page.
  after(() => runDailyAgents(ctx).catch((error) => console.error("Passage automatique des agents impossible", error)));
  const session = await getSession();
  const twoFactorOn = Boolean((session?.user as { twoFactorEnabled?: boolean | null } | undefined)?.twoFactorEnabled);
  const remindTwoFactor = (role === "gerant" || role === "manager") && !twoFactorOn;
  // CGV et contrat de traitement (D-077) : invitation du gérant, sans jamais couper l'accès.
  const terms = role === "gerant" ? await agencyTerms(ctx) : null;

  // Seuls les modules réellement construits apparaissent (aucun lien vers une page vide).
  // Menu simplifié (D-060) : 7 entrées pour le travail de tous les jours, puis outils et agence.
  const sections: NavSection[] = [
    {
      items: [
        { href: "/app", label: "Accueil", icon: "home" },
        { href: "/app/proprietes", label: "Biens", icon: "key" },
        { href: "/app/prospection", label: "Prospection", icon: "target" },
        { href: "/app/carte", label: "Carte", icon: "map" },
        { href: "/app/contacts", label: "Contacts", icon: "contacts" },
        { href: "/app/agenda", label: "Agenda", icon: "calendar" },
        { href: "/app/affaires", label: "Affaires", icon: "deal" },
        ...(role !== "lecture" ? [{ href: "/app/agents", label: "Agents", icon: "bot" as const }] : []),
      ],
    },
    {
      label: "Outils",
      items: [
        { href: "/app/assistant", label: "Assistant IA", icon: "chat" },
        { href: "/app/biens", label: "Estimations", icon: "building" },
        { href: "/app/investissement", label: "Investissement", icon: "chart" },
        { href: "/app/taches", label: "Tâches", icon: "check" },
        { href: "/app/qualite", label: "Qualité des données", icon: "shield" },
      ],
    },
    {
      label: "Agence",
      items: [
        { href: "/app/equipe", label: "Équipe", icon: "team" },
        { href: "/app/formule", label: "Formule", icon: "plan" },
        { href: "/app/parametres", label: "Paramètres", icon: "settings" },
        ...(canReadAuditLog(role)
          ? [
              { href: "/app/pilotage", label: "Pilotage", icon: "gauge" as const },
              { href: "/app/journal", label: "Journal d'audit", icon: "journal" as const },
            ]
          : []),
      ],
    },
  ];

  const account = (
    <div className="border-t border-line px-2.5 pt-3">
      <p className="truncate text-[13px] font-medium text-ink">{user.name}</p>
      <p className="truncate text-xs text-ink-muted">{user.email}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-1">
        <Link href="/app/securite" className="text-xs font-medium text-ink-muted hover:text-ink hover:underline">
          Sécurité du compte{twoFactorOn ? "" : " (double authentification désactivée)"}
        </Link>
        <form action={signOutAction}>
          <button type="submit" className="text-xs font-medium text-ink-muted hover:text-ink hover:underline">
            Se déconnecter
          </button>
        </form>
      </div>
    </div>
  );

  const agency = (
    <div className="border-b border-line px-2.5 pb-3">
      <p className="truncate text-[13px] font-semibold text-ink" title={org.name}>
        {org.name}
      </p>
      <p className="text-xs text-ink-muted">{ROLE_LABELS[role]}</p>
    </div>
  );

  return (
    <div className="min-h-dvh lg:grid lg:grid-cols-[256px_minmax(0,1fr)] print:block">
      {/* Lien d'évitement (WCAG 2.4.1) : premier élément atteint au clavier, visible seulement quand il a le focus. */}
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-[var(--shadow-card)] print:hidden"
      >
        Aller au contenu
      </a>
      {/* Barre latérale claire et plate (D-075) : même papier que la page, séparée par un filet. */}
      <aside className="hidden border-r border-line bg-canvas print:!hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col lg:gap-3.5 lg:px-3 lg:py-4">
        <div className="px-2.5">
          <Logo />
        </div>
        {agency}
        <div className="-mx-1 flex-1 overflow-y-auto px-1">
          <Nav sections={sections} />
        </div>
        {account}
      </aside>

      <details className="menu-details group sticky top-0 z-30 border-b border-line bg-surface lg:hidden print:hidden">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3">
          <Logo />
          <span className="text-sm font-medium text-ink-muted group-open:hidden">Menu</span>
          <span className="hidden text-sm font-medium text-ink-muted group-open:inline">Fermer</span>
        </summary>
        {/* Le menu ouvert tient dans l'écran et défile à l'intérieur (sinon son bas serait inaccessible). */}
        <div className="max-h-[calc(100dvh-4rem)] space-y-4 overflow-y-auto overscroll-contain px-4 pb-4">
          {agency}
          <Nav sections={sections} />
          {account}
        </div>
      </details>

      {/* Marge basse : le bouton d'aide flottant ne recouvre jamais les dernières commandes de la page. */}
      <main id="contenu" tabIndex={-1} className="mx-auto w-full max-w-6xl px-4 pb-24 pt-6 focus:outline-none sm:px-8 sm:pt-10">
        {access.reason === "essai" && role === "gerant" ? (
          <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-brand/15 bg-brand-soft px-3.5 py-2.5 text-sm text-brand-text print:hidden">
            <span>
              Essai gratuit : {access.daysLeft} jour(s) restant(s).
              {access.cardOnFile ? " Votre abonnement démarrera ensuite automatiquement, sauf résiliation." : null}
            </span>
            <Link href="/abonnement" className="font-medium underline">{access.cardOnFile ? "Voir mon abonnement" : "Choisir une formule"}</Link>
          </div>
        ) : null}
        {access.reason === "paiement_en_retard" && role === "gerant" ? (
          <div role="alert" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-warning/20 bg-warning-soft px-3.5 py-2.5 text-sm text-warning print:hidden">
            <span>Le dernier paiement a échoué : accès maintenu encore {access.daysLeft} jour(s).</span>
            <Link href="/abonnement" className="font-medium underline">Mettre à jour la carte</Link>
          </div>
        ) : null}
        {terms && terms.status !== "a_jour" ? (
          <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-line-strong bg-surface px-3.5 py-2.5 text-sm text-ink print:hidden">
            <span>
              {terms.status === "a_accepter"
                ? "Acceptez, au nom de l'agence, les CGV et le contrat de traitement des données."
                : "Une nouvelle version des CGV ou du contrat de traitement des données est à accepter."}
            </span>
            <Link href="/app/parametres#conditions" className="font-medium underline">Lire et accepter</Link>
          </div>
        ) : null}
        {remindTwoFactor ? (
          <div role="status" className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-[var(--radius-control)] border border-warning/20 bg-warning-soft px-3.5 py-2.5 text-sm text-warning print:hidden">
            <span>Votre rôle donne accès à toutes les données de l&apos;agence : activez la double authentification.</span>
            <Link href="/app/securite" className="font-medium underline">Activer</Link>
          </div>
        ) : null}
        {children}
      </main>
      <HelpButton />
    </div>
  );
}
