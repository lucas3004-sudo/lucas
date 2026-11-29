import { describe, expect, it } from "vitest";
import { brevoSender } from "./brevo";
import type { EmailMessage } from "./types";

const message: EmailMessage = { to: "client@example.fr", subject: "Sujet", text: "Texte", html: "<p>HTML</p>", kind: "reinitialisation" };

function fakeFetch(respond: () => Response | Promise<Response>) {
  const calls: { url: string; init: RequestInit }[] = [];
  const fn = (async (url: string | URL | Request, init?: RequestInit) => {
    calls.push({ url: String(url), init: init ?? {} });
    return respond();
  }) as typeof fetch;
  return { fn, calls };
}

const sender = (fetchFn: typeof fetch) =>
  brevoSender({ apiKey: "xkeysib-test", baseUrl: "https://api.brevo.com/v3", from: { email: "contact@example.fr", name: "ImmoPilot" }, fetchFn });

describe("adaptateur Brevo (API transactionnelle v3)", () => {
  it("envoie un POST /smtp/email au format de Brevo, clé dans l'en-tête api-key", async () => {
    const { fn, calls } = fakeFetch(() => new Response(JSON.stringify({ messageId: "<id@smtp-relay.mailin.fr>" }), { status: 201 }));
    const result = await sender(fn).send(message);
    expect(result).toEqual({ ok: true, id: "<id@smtp-relay.mailin.fr>" });
    expect(calls).toHaveLength(1);
    expect(calls[0]!.url).toBe("https://api.brevo.com/v3/smtp/email");
    expect(calls[0]!.init.method).toBe("POST");
    expect(calls[0]!.init.headers).toMatchObject({ "api-key": "xkeysib-test", "content-type": "application/json" });
    expect(calls[0]!.init.signal).toBeInstanceOf(AbortSignal);
    expect(JSON.parse(String(calls[0]!.init.body))).toEqual({
      sender: { email: "contact@example.fr", name: "ImmoPilot" },
      to: [{ email: "client@example.fr" }],
      subject: "Sujet",
      htmlContent: "<p>HTML</p>",
      textContent: "Texte",
      tags: ["reinitialisation"],
    });
  });

  it("le nom du destinataire n'est jamais transmis", async () => {
    const { fn, calls } = fakeFetch(() => new Response("{}", { status: 201 }));
    await sender(fn).send(message);
    expect(JSON.parse(String(calls[0]!.init.body)).to[0]).toEqual({ email: "client@example.fr" });
  });

  it("une erreur de Brevo devient un résultat en échec, sans exception", async () => {
    for (const [status, body, expected] of [
      [400, { code: "invalid_parameter", message: "sender is invalid" }, "brevo:400:invalid_parameter"],
      [401, { code: "unauthorized", message: "Key not found" }, "brevo:401:unauthorized"],
      [429, null, "brevo:429"],
      [500, null, "brevo:500"],
    ] as const) {
      const { fn } = fakeFetch(() => new Response(body ? JSON.stringify(body) : "oups", { status }));
      expect(await sender(fn).send(message)).toEqual({ ok: false, error: expected });
    }
  });

  it("coupure réseau ou délai dépassé : échec, sans exception", async () => {
    const network = fakeFetch(() => Promise.reject(new TypeError("fetch failed")));
    expect(await sender(network.fn).send(message)).toEqual({ ok: false, error: "brevo:reseau" });
    const timeout = fakeFetch(() => Promise.reject(Object.assign(new Error("timeout"), { name: "TimeoutError" })));
    expect(await sender(timeout.fn).send(message)).toEqual({ ok: false, error: "brevo:delai-depasse" });
  });

  it("réponse sans identifiant : envoi réussi quand même", async () => {
    const { fn } = fakeFetch(() => new Response("", { status: 201 }));
    expect(await sender(fn).send(message)).toEqual({ ok: true, id: null });
  });
});
