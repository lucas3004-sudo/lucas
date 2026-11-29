/**
 * Accès au logiciel selon l'abonnement (D-057, D-079) : 7 jours d'essai gratuit, puis un abonnement
 * payé est nécessaire. Un paiement en échec laisse 7 jours de grâce (le temps de mettre à jour la
 * carte) avant le blocage. Rien n'est jamais supprimé.
 *
 * Deux régimes, selon que le paiement en ligne est activé (`cardRequired`) :
 * - activé (production) : l'essai démarre quand le gérant enregistre sa carte chez Stripe
 *   (abonnement au statut « essai »), aucun débit avant la fin des 7 jours ; sans carte, l'accès
 *   attend (« carte_requise ») ;
 * - pas encore activé (préproduction, démonstrations) : 7 jours d'essai sans carte à partir de la
 *   création de l'agence.
 */

export const TRIAL_DAYS = 7;
export const GRACE_DAYS = 7;
const DAY = 86_400_000;

export type SubscriptionStatus = "essai" | "actif" | "en_retard" | "annule";

export interface SubscriptionState {
  status: SubscriptionStatus;
  /** Fin de la période payée en cours (ou de la période de grâce en cas de retard). */
  currentPeriodEnd: Date | null;
  /** Date du premier échec de paiement (statut « en_retard »). */
  pastDueSince: Date | null;
}

export type Access =
  /** cardOnFile : carte enregistrée, prélèvement automatique à la fin de l'essai sauf résiliation. */
  | { allowed: true; reason: "essai"; daysLeft: number; trialEndsAt: Date; cardOnFile: boolean }
  | { allowed: true; reason: "abonnement" }
  | { allowed: true; reason: "paiement_en_retard"; daysLeft: number }
  | { allowed: false; reason: "carte_requise" | "essai_termine" | "abonnement_termine" | "paiement_echoue" };

export function trialEnd(agencyCreatedAt: Date): Date {
  return new Date(agencyCreatedAt.getTime() + TRIAL_DAYS * DAY);
}

export function accessFor(
  agencyCreatedAt: Date, sub: SubscriptionState | null, now = new Date(), opts: { cardRequired?: boolean } = {},
): Access {
  if (sub?.status === "actif" && (!sub.currentPeriodEnd || sub.currentPeriodEnd > now)) return { allowed: true, reason: "abonnement" };
  // Essai avec carte : jusqu'à la fin annoncée par Stripe, plus un jour de marge pour laisser
  // arriver la confirmation du premier paiement (Stripe passe alors l'abonnement à « actif »).
  if (sub?.status === "essai" && sub.currentPeriodEnd && sub.currentPeriodEnd.getTime() + DAY > now.getTime()) {
    const left = Math.max(0, Math.ceil((sub.currentPeriodEnd.getTime() - now.getTime()) / DAY));
    return { allowed: true, reason: "essai", daysLeft: left, trialEndsAt: sub.currentPeriodEnd, cardOnFile: true };
  }
  if (sub?.status === "en_retard") {
    const graceEnd = new Date((sub.pastDueSince ?? now).getTime() + GRACE_DAYS * DAY);
    if (graceEnd > now) return { allowed: true, reason: "paiement_en_retard", daysLeft: Math.ceil((graceEnd.getTime() - now.getTime()) / DAY) };
    return { allowed: false, reason: "paiement_echoue" };
  }
  if (opts.cardRequired) {
    // Paiement activé : jamais d'essai sans carte. Une agence déjà passée par un abonnement
    // (résilié, essai compris) ne recommence pas d'essai.
    return { allowed: false, reason: sub ? "abonnement_termine" : "carte_requise" };
  }
  // Paiement pas encore activé : l'essai sans carte compte, même après une résiliation pendant l'essai.
  const end = trialEnd(agencyCreatedAt);
  if (end > now) return { allowed: true, reason: "essai", daysLeft: Math.ceil((end.getTime() - now.getTime()) / DAY), trialEndsAt: end, cardOnFile: false };
  return { allowed: false, reason: sub ? "abonnement_termine" : "essai_termine" };
}

export const ACCESS_MESSAGES: Record<Exclude<Access, { allowed: true }>["reason"], string> = {
  carte_requise: "Pour démarrer votre essai gratuit de 7 jours, choisissez une formule et enregistrez une carte bancaire. Aucun débit avant la fin de l'essai, résiliable à tout moment.",
  essai_termine: "Votre essai gratuit de 7 jours est terminé. Choisissez une formule pour continuer : vos données sont conservées.",
  abonnement_termine: "Votre abonnement est terminé. Réabonnez-vous pour retrouver l'accès : vos données sont conservées.",
  paiement_echoue: "Le paiement de votre abonnement a échoué. Mettez à jour votre moyen de paiement pour retrouver l'accès.",
};
