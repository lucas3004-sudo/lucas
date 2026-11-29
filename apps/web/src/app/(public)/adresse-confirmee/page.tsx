import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/agency/context";
import { safeNext } from "@/lib/auth/paths";
import { LinkButton } from "@/ui/button";
import { Alert } from "@/ui/surface";

export const metadata: Metadata = { title: "Confirmation de l'adresse e-mail" };

/**
 * Retour du lien de confirmation (D-076). Better Auth confirme l'adresse, ouvre la session puis
 * conduit ici ; en cas de lien expiré ou faux, il ajoute `?error=…`. La suite est revérifiée
 * (liste fermée de pages) : le lien ne peut pas renvoyer ailleurs.
 */
export default async function AddressConfirmedPage({ searchParams }: { searchParams: Promise<{ suite?: string; error?: string }> }) {
  const { suite, error } = await searchParams;
  const next = safeNext(suite);
  const invitation = next.startsWith("/invitation/") ? `?invitation=${encodeURIComponent(next.slice("/invitation/".length))}` : "";

  if (!error && (await getSession())) redirect(next);

  return (
    <>
      <h1 className="font-display text-[28px] font-semibold leading-[1.15] tracking-[-0.012em] text-ink">
        {error ? "Lien de confirmation" : "Adresse confirmée"}
      </h1>
      <div className="mt-6">
        {error ? (
          <Alert tone="warning">
            {error === "TOKEN_EXPIRED"
              ? "Ce lien de confirmation a expiré : il vaut 24 heures."
              : "Ce lien de confirmation n'est pas valable."}{" "}
            Connectez-vous avec votre adresse et votre mot de passe : vous pourrez recevoir un nouveau lien.
          </Alert>
        ) : (
          <Alert tone="success">Votre adresse e-mail est confirmée. Connectez-vous pour continuer.</Alert>
        )}
      </div>
      <LinkButton href={`/connexion${invitation}`} className="mt-6 w-full">
        Se connecter
      </LinkButton>
    </>
  );
}
