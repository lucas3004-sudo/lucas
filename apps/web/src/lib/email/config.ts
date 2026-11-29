/**
 * Réglages de l'envoi d'e-mails (D-076), lus côté serveur uniquement. Comme l'IA et Stripe :
 * sans BREVO_API_KEY (ou sans adresse d'expédition EMAIL_FROM), l'envoi est éteint, aucun appel
 * n'est fait et le logiciel se comporte comme avant.
 */
export const BREVO_DEFAULT_BASE_URL = "https://api.brevo.com/v3";

export type EmailConfig =
  | { enabled: false; reason: "cle-absente" | "expediteur-absent" }
  | { enabled: true; apiKey: string; baseUrl: string; from: { email: string; name: string } };

const EMAIL_RE = /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/;

/**
 * BREVO_BASE_URL ne sert qu'aux tests (faux serveur Brevo local). Seule une adresse locale est
 * acceptée : une variable mal recopiée ne doit jamais envoyer la clé à un autre site.
 */
export function brevoBaseUrl(raw: string | undefined): string {
  const value = raw?.trim();
  if (value && /^http:\/\/(127\.0\.0\.1|localhost)(:\d{1,5})?(\/[\w/-]*)?$/.test(value)) return value.replace(/\/$/, "");
  return BREVO_DEFAULT_BASE_URL;
}

export function emailConfig(env: Record<string, string | undefined> = process.env): EmailConfig {
  const apiKey = env.BREVO_API_KEY?.trim();
  if (!apiKey) return { enabled: false, reason: "cle-absente" };
  const from = env.EMAIL_FROM?.trim();
  if (!from || !EMAIL_RE.test(from)) return { enabled: false, reason: "expediteur-absent" };
  // Brevo limite le nom d'expéditeur à 70 caractères.
  const name = (env.EMAIL_FROM_NAME?.trim() || "ImmoPilot").replace(/[\r\n\t]/g, " ").slice(0, 70);
  return { enabled: true, apiKey, baseUrl: brevoBaseUrl(env.BREVO_BASE_URL), from: { email: from, name } };
}

/** L'envoi d'e-mails est-il configuré sur ce serveur ? */
export const emailEnabled = (env: Record<string, string | undefined> = process.env) => emailConfig(env).enabled;
