/**
 * Point d'entrée unique pour envoyer un e-mail (D-076). Éteint sans clé : aucun appel réseau,
 * résultat « desactive ». Les journaux ne contiennent jamais l'adresse du destinataire.
 */
import { brevoSender } from "./brevo";
import { emailConfig, type EmailConfig } from "./config";
import type { EmailMessage, SendResult } from "./types";

export type DeliveryResult = SendResult | { ok: false; error: "desactive" };

export async function sendEmail(
  message: EmailMessage,
  { config = emailConfig(), fetchFn }: { config?: EmailConfig; fetchFn?: typeof fetch } = {},
): Promise<DeliveryResult> {
  if (!config.enabled) return { ok: false, error: "desactive" };
  const result = await brevoSender({ apiKey: config.apiKey, baseUrl: config.baseUrl, from: config.from, fetchFn }).send(message);
  if (!result.ok) console.error(`E-mail non envoyé (${message.kind}) : ${result.error}`);
  return result;
}
