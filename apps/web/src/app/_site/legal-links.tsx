/**
 * Liens vers les textes légaux (D-077), dans le pied de page du site, des pages de connexion et
 * d'inscription et des pages « Estimez votre bien ».
 */
import { LEGAL_DOCUMENTS, LEGAL_ORDER, type LegalDocumentId } from "@immopilot/domain";
import Link from "next/link";
import { cn } from "@/ui/cn";

export function LegalLinks({
  only,
  className,
  listClassName = "flex flex-wrap gap-x-4 gap-y-1.5",
  label = "Informations légales",
}: {
  only?: readonly LegalDocumentId[];
  className?: string;
  listClassName?: string;
  label?: string;
}) {
  const ids = only ?? LEGAL_ORDER;
  return (
    <nav aria-label={label} className={className}>
      <ul className={listClassName}>
        {ids.map((id) => (
          <li key={id}>
            <Link href={LEGAL_DOCUMENTS[id].path} className={cn("underline-offset-2 hover:text-ink hover:underline")}>
              {LEGAL_DOCUMENTS[id].shortTitle}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
