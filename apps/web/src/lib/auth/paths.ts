/**
 * Pages où un lien reçu par e-mail peut ramener l'utilisateur (D-076). Liste fermée : un lien
 * fabriqué ne peut pas renvoyer vers un autre site ni vers une page inattendue.
 */
const SAFE_NEXT = /^\/(agence\/nouvelle|app|app\/securite|invitation\/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})$/;

export const RESET_PAGE = "/nouveau-mot-de-passe";
export const FORGOT_PAGE = "/mot-de-passe-oublie";
export const CONFIRMED_PAGE = "/adresse-confirmee";

/** Page de suite autorisée, sinon la création d'agence (première étape après l'inscription). */
export function safeNext(value: string | null | undefined, fallback = "/agence/nouvelle"): string {
  return value && SAFE_NEXT.test(value) ? value : fallback;
}

/** Adresse de retour après le clic sur le lien de confirmation de l'adresse e-mail. */
export function verifyCallbackPath(next: string | null | undefined): string {
  return `${CONFIRMED_PAGE}?suite=${encodeURIComponent(safeNext(next))}`;
}

/** Suite demandée dans une adresse de retour (relative ou absolue), revérifiée. */
export function nextFromCallback(callback: string | null | undefined): string {
  if (!callback) return safeNext(null);
  try {
    const url = new URL(callback, "http://localhost");
    return url.pathname === CONFIRMED_PAGE ? safeNext(url.searchParams.get("suite")) : safeNext(url.pathname);
  } catch {
    return safeNext(null);
  }
}
