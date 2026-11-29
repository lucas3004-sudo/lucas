/**
 * Textes légaux (D-077) : mentions légales, CGU, CGV, politique de confidentialité et contrat de
 * traitement des données. Même en-tête sobre et même pied de page que l'accueil (D-075). Ces pages
 * ne sont pas comptées par le compteur de visites (D-074).
 */
import Link from "next/link";
import { getSession } from "@/lib/agency/context";
import { buttonClass } from "@/ui/button";
import { LogoMark } from "@/ui/logo";
import { SiteFooter } from "../_site/site-footer";
import "../_site/site.css";

export default async function LegalLayout({ children }: { children: React.ReactNode }) {
  const loggedIn = Boolean(await getSession());
  return (
    <div className="min-h-dvh bg-canvas text-ink">
      <a
        href="#contenu"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-[var(--radius-control)] focus:bg-surface focus:px-3 focus:py-2 focus:text-sm focus:font-medium focus:text-ink focus:shadow-[var(--shadow-pop)]"
      >
        Aller au contenu
      </a>
      <header className="border-b border-line bg-canvas print:hidden">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-5 sm:px-8">
          <Link href="/" className="flex shrink-0 items-center gap-2.5">
            <LogoMark className="size-7 text-ink" />
            <span className="text-[15px] font-semibold tracking-[-0.01em]">ImmoPilot</span>
          </Link>
          <div className="flex items-center gap-2">
            {loggedIn ? null : (
              <Link href="/connexion" className="hidden px-2 text-sm font-medium text-ink-muted hover:text-ink sm:inline-block">
                Se connecter
              </Link>
            )}
            <Link href={loggedIn ? "/app" : "/inscription"} className={buttonClass("primary", "md")}>
              {loggedIn ? "Ouvrir ImmoPilot" : "Essai gratuit"}
            </Link>
          </div>
        </div>
      </header>
      <main id="contenu" tabIndex={-1} className="focus:outline-none">
        {children}
      </main>
      <SiteFooter />
    </div>
  );
}
