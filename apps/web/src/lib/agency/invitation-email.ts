/**
 * Envoi de l'invitation par e-mail (D-076), en plus du lien affiché dans l'écran Équipe.
 * Résultat rendu à l'écran : envoyée, pas envoyée (le lien reste à transmettre), ou envoi éteint.
 */
import { allowEmail, type Queryable } from "../auth/emails";
import { emailEnabled } from "../email/config";
import { sendEmail, type DeliveryResult } from "../email/send";
import { invitationEmail } from "../email/templates";
import type { EmailMessage } from "../email/types";

export type InvitationEmailStatus = "envoye" | "echec" | "plafond" | "desactive";

export interface InvitationEmailDeps {
  enabled: boolean;
  db: Queryable;
  send: (message: EmailMessage) => Promise<DeliveryResult>;
}

export async function deliverInvitationEmail(
  deps: InvitationEmailDeps,
  input: { to: string; link: string; agencyName: string; inviterId: string; inviterName: string; roleLabel: string },
): Promise<InvitationEmailStatus> {
  if (!deps.enabled) return "desactive";
  try {
    // Au plus 20 invitations envoyées par heure et par auteur : le site ne doit pas servir de relais.
    if (!(await allowEmail(deps.db, "invitation", input.inviterId))) return "plafond";
    const rendered = invitationEmail({ url: input.link, agencyName: input.agencyName, inviterName: input.inviterName, roleLabel: input.roleLabel });
    const result = await deps.send({ ...rendered, to: input.to });
    return result.ok ? "envoye" : "echec";
  } catch (error) {
    console.error(`E-mail non envoyé (invitation) : ${(error as Error).message}`);
    return "echec";
  }
}

export const defaultInvitationEmailDeps = (db: Queryable): InvitationEmailDeps => ({ enabled: emailEnabled(), db, send: (m) => sendEmail(m) });

/** Phrase affichée après la création d'une invitation. */
export function invitationNotice(email: string, status: InvitationEmailStatus): string {
  switch (status) {
    case "envoye":
      return `Invitation envoyée par e-mail à ${email}. Vous pouvez aussi lui transmettre ce lien :`;
    case "echec":
      return `Invitation créée pour ${email}, mais l'e-mail n'a pas pu partir. Transmettez-lui ce lien :`;
    case "plafond":
      return `Invitation créée pour ${email}. Trop d'e-mails d'invitation envoyés cette heure-ci : transmettez-lui ce lien :`;
    default:
      return `Invitation créée pour ${email}. Transmettez-lui ce lien :`;
  }
}
