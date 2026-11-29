/**
 * Adaptateur Brevo (D-076) : API transactionnelle HTTP v3.
 *
 * Format vérifié le 2026-11-28 dans le kit officiel de Brevo (`@getbrevo/brevo` 6.2.0, généré depuis
 * leur spécification d'API ; le site developers.brevo.com était injoignable depuis l'environnement
 * de développement) :
 *   - POST {base}/smtp/email, base par défaut https://api.brevo.com/v3 ;
 *   - clé dans l'en-tête `api-key`, corps JSON ;
 *   - corps : sender { email, name }, to [{ email }], subject, htmlContent, textContent, tags ;
 *   - réponse : { messageId } (201) ; erreur : { code, message }.
 * Aucune bibliothèque ajoutée : un simple fetch, avec un délai maximal.
 */
import type { EmailMessage, EmailSender, SendResult } from "./types";

export interface BrevoOptions {
  apiKey: string;
  baseUrl: string;
  from: { email: string; name: string };
  fetchFn?: typeof fetch;
  timeoutMs?: number;
}

export function brevoSender({ apiKey, baseUrl, from, fetchFn = fetch, timeoutMs = 10_000 }: BrevoOptions): EmailSender {
  return {
    async send(message: EmailMessage): Promise<SendResult> {
      let response: Response;
      try {
        response = await fetchFn(`${baseUrl}/smtp/email`, {
          method: "POST",
          headers: { "api-key": apiKey, "content-type": "application/json", accept: "application/json" },
          body: JSON.stringify({
            sender: { email: from.email, name: from.name },
            // Le nom du destinataire n'est pas transmis : l'adresse suffit (pas de donnée superflue).
            to: [{ email: message.to }],
            subject: message.subject,
            htmlContent: message.html,
            textContent: message.text,
            tags: [message.kind],
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (error) {
        const name = (error as { name?: string } | null)?.name;
        return { ok: false, error: name === "TimeoutError" || name === "AbortError" ? "brevo:delai-depasse" : "brevo:reseau" };
      }
      const body = (await response.json().catch(() => null)) as { messageId?: unknown; code?: unknown } | null;
      if (!response.ok) {
        const code = typeof body?.code === "string" ? `:${body.code.slice(0, 60)}` : "";
        return { ok: false, error: `brevo:${response.status}${code}` };
      }
      return { ok: true, id: typeof body?.messageId === "string" ? body.messageId : null };
    },
  };
}
