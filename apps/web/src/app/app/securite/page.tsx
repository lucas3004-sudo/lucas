import type { Metadata } from "next";
import { requireAgency, getSession } from "@/lib/agency/context";
import { emailEnabled } from "@/lib/email/config";
import { Badge, Card, CardHeader, PageHeader } from "@/ui/surface";
import { ConfirmEmailButton } from "./confirm-email";
import { TwoFactorSettings } from "./two-factor-settings";

export const metadata: Metadata = { title: "Sécurité du compte" };

export default async function SecurityPage() {
  const ctx = await requireAgency();
  const session = await getSession();
  const enabled = Boolean((session?.user as { twoFactorEnabled?: boolean | null } | undefined)?.twoFactorEnabled);
  const verified = Boolean(session?.user.emailVerified);
  return (
    <>
      <PageHeader title="Sécurité du compte" description={`Compte : ${ctx.user.email}`} />
      <Card className="max-w-2xl">
        <CardHeader
          title="Double authentification"
          description="En plus du mot de passe, un code à 6 chiffres donné par une application (Google Authenticator, Microsoft Authenticator, 1Password…) est demandé à chaque connexion."
          action={<Badge tone={enabled ? "success" : "warning"}>{enabled ? "Activée" : "Désactivée"}</Badge>}
        />
        <TwoFactorSettings enabled={enabled} recommended={ctx.role === "gerant" || ctx.role === "manager"} />
      </Card>
      {/* Affiché seulement quand l'envoi d'e-mails est configuré (D-076). */}
      {emailEnabled() ? (
        <Card className="mt-4 max-w-2xl">
          <CardHeader
            title="Adresse e-mail"
            description="Une adresse confirmée permet de recevoir le lien de réinitialisation si vous oubliez votre mot de passe."
            action={<Badge tone={verified ? "success" : "warning"}>{verified ? "Confirmée" : "À confirmer"}</Badge>}
          />
          {verified ? null : <ConfirmEmailButton email={ctx.user.email} />}
        </Card>
      ) : null}
    </>
  );
}
