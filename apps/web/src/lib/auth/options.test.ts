import type { Pool } from "pg";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { AuthMail } from "./emails";
import { authOptions, limitFromEnv } from "./options";

describe("limitFromEnv", () => {
  afterEach(() => {
    delete process.env.TEST_LIMIT;
  });

  it("garde la valeur de production sans variable", () => {
    expect(limitFromEnv("TEST_LIMIT", 5)).toBe(5);
  });

  it("accepte un entier entre 1 et 1000", () => {
    process.env.TEST_LIMIT = "50";
    expect(limitFromEnv("TEST_LIMIT", 5)).toBe(50);
  });

  it("ignore une valeur invalide ou hors bornes", () => {
    for (const bad of ["0", "-3", "abc", "5000", "12.5", ""]) {
      process.env.TEST_LIMIT = bad;
      expect(limitFromEnv("TEST_LIMIT", 5), bad).toBe(5);
    }
  });
});

describe("configuration de la connexion selon l'envoi d'e-mails (D-076)", () => {
  const query = vi.fn(async () => ({ rows: [{ verified: false, required: true }] }));
  const pool = { query } as unknown as Pool;
  const mail = (enabled: boolean): AuthMail => ({ enabled, send: async () => ({ ok: true, id: null }), siteUrl: () => "https://immopilot.example" });
  afterEach(() => query.mockClear());

  it("éteint : exactement le comportement d'avant (connexion dès l'inscription, aucune réinitialisation, personne de bloqué)", async () => {
    const options = authOptions(pool, mail(false));
    expect(options.emailAndPassword).not.toHaveProperty("sendResetPassword");
    expect(options.emailAndPassword).not.toHaveProperty("autoSignIn");
    expect(options.emailAndPassword.requireEmailVerification).toBe(false);
    expect(options).not.toHaveProperty("emailVerification");
    const user = { id: "u", name: "A", email: "a@b.fr", emailVerified: false, createdAt: new Date(), updatedAt: new Date() };
    expect(await options.databaseHooks.user.create.before(user)).toBeUndefined();
    await options.databaseHooks.session.create.before({ userId: "u" } as never);
    expect(query).not.toHaveBeenCalled();
  });

  it("allumé : lien de 30 minutes, sessions fermées après changement, confirmation exigée des nouveaux comptes", async () => {
    const options = authOptions(pool, mail(true));
    expect(options.emailAndPassword).toMatchObject({ autoSignIn: false, resetPasswordTokenExpiresIn: 1800, revokeSessionsOnPasswordReset: true, minPasswordLength: 12 });
    expect(typeof (options.emailAndPassword as { sendResetPassword?: unknown }).sendResetPassword).toBe("function");
    expect(options).toMatchObject({ emailVerification: { sendOnSignUp: true, autoSignInAfterVerification: true, expiresIn: 86_400 } });
    const user = { id: "u", name: "A", email: "a@b.fr", emailVerified: false, createdAt: new Date(), updatedAt: new Date() };
    expect(await options.databaseHooks.user.create.before(user)).toEqual({ data: { ...user, emailVerificationRequired: true } });
    await expect(options.databaseHooks.session.create.before({ userId: "u" } as never)).rejects.toMatchObject({ body: { code: "EMAIL_NOT_VERIFIED" } });
  });

  it("limites d'essais sur les routes d'e-mail de Better Auth 1.7.25", () => {
    const rules = authOptions(pool, mail(true)).rateLimit.customRules;
    expect(rules["/request-password-reset"]).toEqual({ window: 60, max: 3 });
    expect(rules["/send-verification-email"]).toEqual({ window: 60, max: 3 });
    expect(rules["/reset-password"]).toEqual({ window: 60, max: 10 });
    expect(rules["/reset-password/*"]).toEqual({ window: 60, max: 10 });
    expect(rules["/verify-email"]).toEqual({ window: 60, max: 10 });
  });
});
