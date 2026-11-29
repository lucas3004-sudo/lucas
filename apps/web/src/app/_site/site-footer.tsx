/**
 * Pied de page du site public (accueil et textes légaux, D-075 et D-077) : présentation, liens du
 * site et liens vers les textes légaux.
 */
import Link from "next/link";
import { cn } from "@/ui/cn";
import { LogoMark } from "@/ui/logo";
import { LegalLinks } from "./legal-links";

const container = "mx-auto w-full max-w-6xl px-5 sm:px-8";

export function SiteFooter() {
  return (
    <footer className="border-t border-line py-10 text-sm text-ink-muted print:hidden">
      <div className={cn(container, "flex flex-col gap-8 md:flex-row md:items-start md:justify-between")}>
        <div className="max-w-md space-y-3">
          <span className="inline-flex items-center gap-2.5 text-ink">
            <LogoMark className="size-6" />
            <span className="text-[15px] font-semibold tracking-[-0.01em]">ImmoPilot</span>
          </span>
          <p>Logiciel de gestion pour les agences immobilières indépendantes.</p>
          <p>Données publiques : DVF (DGFiP), ADEME, Géorisques, ANIL, BAN, IGN, sous licence ouverte.</p>
        </div>
        <div className="flex flex-col gap-8 sm:flex-row sm:gap-16">
          <nav aria-label="Liens du pied de page">
            <p className="mb-2.5 font-medium text-ink">Le site</p>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 sm:flex-col">
              <li><a href="/#logiciel" className="hover:text-ink">Le logiciel</a></li>
              <li><a href="/#donnees" className="hover:text-ink">Les données</a></li>
              <li><a href="/#tarifs" className="hover:text-ink">Tarifs</a></li>
              <li><a href="/#questions" className="hover:text-ink">Questions fréquentes</a></li>
              <li><Link href="/connexion" className="hover:text-ink">Se connecter</Link></li>
            </ul>
          </nav>
          <div>
            <p className="mb-2.5 font-medium text-ink">Informations légales</p>
            <LegalLinks listClassName="flex flex-wrap gap-x-6 gap-y-2 sm:flex-col" />
          </div>
        </div>
      </div>
      <p className={cn(container, "mt-8")}>© {new Date().getFullYear()} ImmoPilot</p>
    </footer>
  );
}
