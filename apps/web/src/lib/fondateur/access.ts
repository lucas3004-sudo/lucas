/**
 * Tableau de bord du fondateur (D-074) : réservé aux adresses listées dans la variable
 * d'environnement serveur PLATFORM_ADMIN_EMAILS (séparées par des virgules, sans tenir compte des
 * majuscules), avec la double authentification activée. Aucune adresse n'est écrite dans le code.
 */

const EMAIL = /^[^\s@,]+@[^\s@,]+\.[^\s@,]+$/;

/** Adresses des administrateurs de la plateforme, en minuscules (liste vide si la variable manque). */
export function platformAdminEmails(raw: string | undefined = process.env.PLATFORM_ADMIN_EMAILS): Set<string> {
  return new Set(
    (raw ?? "")
      .split(",")
      .map((e) => e.trim().toLowerCase())
      .filter((e) => EMAIL.test(e)),
  );
}

/** L'adresse de ce compte fait-elle partie des administrateurs ? Comparaison exacte, en minuscules. */
export function isPlatformAdmin(email: string | null | undefined, raw?: string): boolean {
  if (!email) return false;
  return platformAdminEmails(raw).has(email.trim().toLowerCase());
}
