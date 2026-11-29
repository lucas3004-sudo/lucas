/**
 * Mise en page commune des textes légaux (D-075, D-077) : bandeau « version provisoire », titre,
 * date de version, sommaire, articles numérotés et liens vers les autres textes. Imprimable.
 */
import { LEGAL_DOCUMENTS, LEGAL_ORDER, versionLabel, type LegalDocumentId } from "@immopilot/domain";
import Link from "next/link";
import type { ReactNode } from "react";

export interface LegalSection {
  /** Ancre de l'article (lettres, chiffres et tirets). */
  id: string;
  title: string;
  body: ReactNode;
  /** Annexe : titre sans numéro (« Annexe 1 : … »). */
  annex?: boolean;
}

/** « 3. Titre » pour un article, le titre seul pour une annexe. */
function headings(sections: LegalSection[]): string[] {
  let n = 0;
  return sections.map((s) => (s.annex ? s.title : `${++n}. ${s.title}`));
}

export function LegalPage({ doc, intro, sections }: { doc: LegalDocumentId; intro?: ReactNode; sections: LegalSection[] }) {
  const d = LEGAL_DOCUMENTS[doc];
  const version = versionLabel(d.version);
  const titles = headings(sections);
  return (
    <div className="mx-auto w-full max-w-6xl px-5 pb-20 pt-8 sm:px-8 sm:pt-12">
      <p role="note" className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-[var(--radius-control)] border border-line-strong bg-surface px-4 py-3 text-sm">
        <span className="font-semibold text-ink">Version provisoire, en cours de relecture juridique</span>
        <span className="text-ink-muted">Version du {version}</span>
      </p>

      <header className="mt-10 max-w-3xl">
        <h1 className="font-display text-[32px] font-semibold leading-[1.1] tracking-[-0.015em] text-ink sm:text-[42px]">{d.title}</h1>
        <p className="mt-3 text-sm text-ink-muted">
          Version du <time dateTime={d.version}>{version}</time>
        </p>
        {intro ? <div className="legal-prose mt-6">{intro}</div> : null}
      </header>

      <div className="mt-10 grid gap-10 lg:grid-cols-[16rem_minmax(0,1fr)] lg:gap-14">
        <nav aria-labelledby="sommaire" className="print:hidden lg:self-start">
          <h2 id="sommaire" className="text-[13px] font-semibold text-ink">Sommaire</h2>
          <ol className="mt-3 space-y-1 border-l border-line text-sm">
            {sections.map((s, i) => (
              <li key={s.id}>
                <a href={`#${s.id}`} className="-ml-px block border-l border-transparent py-0.5 pl-3 text-ink-muted hover:border-ink hover:text-ink">
                  {titles[i]}
                </a>
              </li>
            ))}
          </ol>
        </nav>

        <div className="min-w-0 max-w-[44rem]">
          {sections.map((s, i) => (
            <section key={s.id} id={s.id} aria-labelledby={`${s.id}-titre`} className="scroll-mt-6 border-t border-line pb-2 pt-8 first:border-t-0 first:pt-0">
              <h2 id={`${s.id}-titre`} className="font-display text-[22px] font-semibold leading-[1.25] tracking-[-0.01em] text-ink sm:text-[24px]">
                {titles[i]}
              </h2>
              <div className="legal-prose mt-4">{s.body}</div>
            </section>
          ))}

          <aside aria-labelledby="autres-textes" className="mt-12 border-t border-line pt-6 text-sm print:hidden">
            <h2 id="autres-textes" className="font-semibold text-ink">Les autres textes</h2>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-2">
              {LEGAL_ORDER.filter((id) => id !== doc).map((id) => (
                <li key={id}>
                  <Link href={LEGAL_DOCUMENTS[id].path} className="text-brand-text underline underline-offset-2 hover:no-underline">
                    {LEGAL_DOCUMENTS[id].title}
                  </Link>
                </li>
              ))}
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}
