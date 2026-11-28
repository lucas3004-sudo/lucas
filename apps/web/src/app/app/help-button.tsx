"use client";
/**
 * Bouton d'aide flottant (D-063) : ouvre l'assistant depuis n'importe quelle page du logiciel.
 * Discret depuis D-075 (surface claire, point d'interrogation) ; la page garde une marge basse
 * pour qu'il ne cache jamais la dernière commande. Sur téléphone, seule l'icône reste visible
 * (le libellé reste lu par les lecteurs d'écran) : il ne recouvre plus les titres en défilant.
 */
import Link from "next/link";
import { usePathname } from "next/navigation";

export function HelpButton() {
  const pathname = usePathname();
  if (pathname.startsWith("/app/assistant")) return null;
  return (
    <Link
      href="/app/assistant"
      className="fixed bottom-5 right-5 z-30 inline-flex size-10 items-center justify-center gap-2 rounded-[var(--radius-control)] border border-line-strong bg-surface text-sm sm:w-auto sm:px-3.5 font-medium text-ink shadow-[var(--shadow-pop)] transition-colors duration-150 hover:bg-surface-muted active:scale-[0.98] print:hidden"
    >
      <svg viewBox="0 0 24 24" className="size-[17px] text-ink-muted" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18M9.6 9.4a2.5 2.5 0 0 1 4.85.85c0 1.7-2.45 2.2-2.45 3.75M12 17.2h.01" />
      </svg>
      <span className="sr-only sm:not-sr-only">Besoin d&apos;aide ?</span>
    </Link>
  );
}
