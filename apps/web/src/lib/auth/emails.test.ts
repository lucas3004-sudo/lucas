import { afterEach, describe, expect, it, vi } from "vitest";
import type { EmailMessage } from "../email/types";
import { allowEmail, assertEmailVerifiedIfRequired, authEmailHandlers, type AuthMail, type Queryable } from "./emails";

/** Fausse connexion : répond selon le début de la requête SQL et garde les requêtes reçues. */
function fakeDb(answer: (sql: string, params: unknown[]) => unknown[] = () => [{ id: "x" }]) {
  const queries: { sql: string; params: unknown[] }[] = [];
  const db = {
    query: vi.fn(async (sql: string, params: unknown[] = []) => {
      queries.push({ sql, params });
      return { rows: answer(sql, params) };
    }),
  } as unknown as Queryable;
  return { db, queries };
}

function fakeMail() {
  const sent: EmailMessage[] = [];
  const mail: AuthMail = { enabled: true, send: async (m) => (sent.push(m), { ok: true, id: "1" }), siteUrl: () => "https://immopilot.example" };
  return { mail, sent };
}

const user = { id: "11111111-1111-4111-8111-111111111111", email: "iris@example.fr" };

describe("e-mails de la connexion", () => {
  afterEach(() => vi.restoreAllMocks());

  it("réinitialisation : lien vers la page fixe du site, jamais vers une adresse fournie par le navigateur", async () => {
    const { db } = fakeDb();
    const { mail, sent } = fakeMail();
    await authEmailHandlers(db, mail).sendResetPassword({ user, token: "TOKEN123abc" });
    expect(sent).toHaveLength(1);
    expect(sent[0]!.to).toBe("iris@example.fr");
    expect(sent[0]!.kind).toBe("reinitialisation");
    expect(sent[0]!.text).toContain("https://immopilot.example/api/auth/reset-password/TOKEN123abc?callbackURL=%2Fnouveau-mot-de-passe");
  });

  it("confirmation d'adresse : la suite demandée est revérifiée (liste fermée)", async () => {
    const { db } = fakeDb();
    const { mail, sent } = fakeMail();
    const handlers = authEmailHandlers(db, mail);
    const invitation = "/invitation/22222222-2222-4222-8222-222222222222";
    await handlers.sendVerificationEmail({
      user, token: "jwt.token.x",
      url: `https://immopilot.example/api/auth/verify-email?token=jwt.token.x&callbackURL=${encodeURIComponent(`/adresse-confirmee?suite=${encodeURIComponent(invitation)}`)}`,
    });
    await handlers.sendVerificationEmail({
      user, token: "jwt.token.y",
      url: `https://immopilot.example/api/auth/verify-email?token=jwt.token.y&callbackURL=${encodeURIComponent("https://evil.example/piege")}`,
    });
    expect(sent[0]!.text).toContain(`callbackURL=${encodeURIComponent(`/adresse-confirmee?suite=${encodeURIComponent(invitation)}`)}`);
    expect(sent[1]!.text).toContain(`callbackURL=${encodeURIComponent("/adresse-confirmee?suite=%2Fagence%2Fnouvelle")}`);
    expect(sent[1]!.text).not.toContain("evil");
  });

  it("plafond par compte atteint : rien n'est envoyé et aucune erreur ne remonte (réponse identique au navigateur)", async () => {
    const { db } = fakeDb(() => []);
    const { mail, sent } = fakeMail();
    vi.spyOn(console, "warn").mockImplementation(() => {});
    await expect(authEmailHandlers(db, mail).sendResetPassword({ user, token: "T" })).resolves.toBeUndefined();
    expect(sent).toHaveLength(0);
  });

  it("panne de la base ou de l'envoi : journalisée, jamais remontée", async () => {
    const db = { query: vi.fn(async () => { throw new Error("connexion perdue"); }) } as unknown as Queryable;
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const { mail } = fakeMail();
    await expect(authEmailHandlers(db, mail).onExistingUserSignUp({ user })).resolves.toBeUndefined();
    expect(String(log.mock.calls[0]![0])).not.toContain(user.email);
  });

  it("après une réinitialisation : adresse marquée comme confirmée, avis envoyé", async () => {
    const { db, queries } = fakeDb();
    const { mail, sent } = fakeMail();
    await authEmailHandlers(db, mail).onPasswordReset({ user });
    expect(queries.some((q) => /UPDATE "user" SET "emailVerified" = true/.test(q.sql) && q.params[0] === user.id)).toBe(true);
    expect(sent.map((m) => m.kind)).toEqual(["mot-de-passe-modifie"]);
  });

  it("allowEmail compte par sorte d'e-mail et par compte, sur une heure", async () => {
    const { db, queries } = fakeDb(() => [{ id: "x" }]);
    expect(await allowEmail(db, "reinitialisation", user.id)).toBe(true);
    expect(queries[0]!.params).toEqual([`envoi-email:reinitialisation:${user.id}`, 3, 3600]);
    const refused = fakeDb(() => []);
    expect(await allowEmail(refused.db, "compte-existant", user.id)).toBe(false);
    expect(refused.queries[0]!.params[1]).toBe(2);
  });
});

describe("connexion des comptes qui doivent confirmer leur adresse", () => {
  const rows = (verified: boolean, required: boolean | null) => fakeDb(() => [{ verified, required }]).db;

  it("compte créé avec l'envoi configuré, adresse non confirmée : connexion refusée (EMAIL_NOT_VERIFIED)", async () => {
    await expect(assertEmailVerifiedIfRequired(rows(false, true), user.id)).rejects.toMatchObject({ body: { code: "EMAIL_NOT_VERIFIED" } });
  });

  it("compte créé avant (aucune obligation) : jamais bloqué, même sans adresse confirmée", async () => {
    await expect(assertEmailVerifiedIfRequired(rows(false, false), user.id)).resolves.toBeUndefined();
    await expect(assertEmailVerifiedIfRequired(rows(false, null), user.id)).resolves.toBeUndefined();
  });

  it("adresse confirmée : connexion acceptée", async () => {
    await expect(assertEmailVerifiedIfRequired(rows(true, true), user.id)).resolves.toBeUndefined();
  });
});
