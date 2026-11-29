import { afterEach, describe, expect, it, vi } from "vitest";
import { sendEmail } from "./send";
import type { EmailMessage } from "./types";

const message: EmailMessage = { to: "client@example.fr", subject: "Sujet", text: "Texte", html: "<p>HTML</p>", kind: "verification" };

describe("sendEmail : éteint sans clé, Brevo avec clé", () => {
  afterEach(() => vi.restoreAllMocks());

  it("sans clé : aucun appel réseau, résultat « desactive »", async () => {
    const fetchFn = vi.fn() as unknown as typeof fetch;
    const result = await sendEmail(message, { config: { enabled: false, reason: "cle-absente" }, fetchFn });
    expect(result).toEqual({ ok: false, error: "desactive" });
    expect(fetchFn).not.toHaveBeenCalled();
  });

  it("avec clé : appelle l'adresse configurée ; un échec est journalisé sans l'adresse du destinataire", async () => {
    const log = vi.spyOn(console, "error").mockImplementation(() => {});
    const fetchFn = vi.fn(async () => new Response(JSON.stringify({ code: "unauthorized" }), { status: 401 })) as unknown as typeof fetch;
    const result = await sendEmail(message, {
      config: { enabled: true, apiKey: "k", baseUrl: "http://127.0.0.1:3303/v3", from: { email: "a@b.fr", name: "ImmoPilot" } },
      fetchFn,
    });
    expect(result).toEqual({ ok: false, error: "brevo:401:unauthorized" });
    expect(vi.mocked(fetchFn).mock.calls[0]![0]).toBe("http://127.0.0.1:3303/v3/smtp/email");
    expect(log).toHaveBeenCalledTimes(1);
    expect(String(log.mock.calls[0]![0])).not.toContain("client@example.fr");
  });
});
