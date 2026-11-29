import Link from "next/link";
import { billingEnabled } from "@/lib/billing/stripe";
import { trialCopy } from "@/lib/billing/trial-copy";
import { Logo } from "@/ui/logo";
import { LegalLinks } from "../_site/legal-links";

/**
 * Pages de connexion, d'inscription et d'invitation (D-075) : un panneau de présentation sobre
 * (papier, filet, faits vérifiables) à gauche, le formulaire à droite. Sur téléphone, le
 * formulaire seul, sous le logo.
 */
const POINTS = [
  "Prix comparés aux ventes réelles (DVF), chaque chiffre avec sa source et sa date.",
  "Agents qui vérifient et préparent les tâches ; rien ne part sans votre accord.",
  "Données de chaque agence séparées dans la base, double authentification.",
];

export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
      <aside className="hidden border-r border-line bg-surface px-12 py-10 lg:flex lg:flex-col">
        <Link href="/" className="self-start">
          <Logo />
        </Link>
        <div className="my-auto max-w-md">
          <p className="font-display text-[34px] font-semibold leading-[1.12] tracking-[-0.015em] text-ink">
            Le logiciel de gestion des agences immobilières indépendantes
          </p>
          <ul className="mt-8 divide-y divide-line border-y border-line">
            {POINTS.map((point) => (
              <li key={point} className="py-3.5 text-[15px] leading-relaxed text-ink-muted">
                {point}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-ink-muted">{trialCopy(billingEnabled()).sentence}</p>
      </aside>
      <main className="flex flex-col px-6 py-8 sm:px-10">
        <div className="lg:hidden">
          <Link href="/">
            <Logo />
          </Link>
        </div>
        <div className="page-in mx-auto my-auto w-full max-w-sm py-10">{children}</div>
        <footer className="mx-auto w-full max-w-sm border-t border-line pt-4 text-xs text-ink-muted">
          <LegalLinks listClassName="flex flex-wrap gap-x-4 gap-y-1.5" />
        </footer>
      </main>
    </div>
  );
}
