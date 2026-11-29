import { describe, expect, it, vi } from "vitest";
import type { Queryable } from "../auth/emails";
import type { EmailMessage } from "../email/types";
import { deliverInvitationEmail, invitationNotice } from "./invitation-email";

const input = {
  to: "noe@example.fr", link: "https://immopilot.example/invitation/abc", agencyName: "Agence du Port",
  inviterId: "11111111-1111-4111-8111-111111111111", inviterName: "Iris Gérante", roleLabel: "Négociateur",
};
const db = (allowed: boolean) => ({ query: vi.fn(async () => ({ rows: allowed ? [{ id: "x" }] : [] })) }) as unknown as Queryable;

describe("invitation par e-mail", () => {
  it("éteint : rien n'est envoyé, le lien reste à transmettre (texte d'avant)", async () => {
    const send = vi.fn();
    expect(await deliverInvitationEmail({ enabled: false, db: db(true), send }, input)).toBe("desactive");
    expect(send).not.toHaveBeenCalled();
    expect(invitationNotice(input.to, "desactive")).toBe("Invitation créée pour noe@example.fr. Transmettez-lui ce lien :");
  });

  it("allumé : l'invitation part au destinataire, avec le lien, le nom de l'agence et le rôle", async () => {
    const sent: EmailMessage[] = [];
    const status = await deliverInvitationEmail({ enabled: true, db: db(true), send: async (m) => (sent.push(m), { ok: true, id: "1" }) }, input);
    expect(status).toBe("envoye");
    expect(sent[0]).toMatchObject({ to: "noe@example.fr", kind: "invitation" });
    expect(sent[0]!.text).toContain(input.link);
    expect(sent[0]!.text).toContain("Agence du Port");
    expect(sent[0]!.text).toContain("Négociateur");
    expect(invitationNotice(input.to, status)).toContain("envoyée par e-mail");
  });

  it("échec d'envoi ou plafond atteint : l'invitation existe, l'écran le dit et garde le lien", async () => {
    expect(await deliverInvitationEmail({ enabled: true, db: db(true), send: async () => ({ ok: false, error: "brevo:500" }) }, input)).toBe("echec");
    expect(await deliverInvitationEmail({ enabled: true, db: db(false), send: vi.fn() }, input)).toBe("plafond");
    expect(invitationNotice(input.to, "echec")).toContain("n'a pas pu partir");
  });
});
