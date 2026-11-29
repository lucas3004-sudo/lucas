/**
 * Textes publics de l'essai gratuit (D-079). Quand le paiement en ligne est activé, l'essai de
 * 7 jours démarre en enregistrant une carte bancaire, débitée seulement à la fin de l'essai. Tant
 * qu'il ne l'est pas (préproduction, démonstrations), l'essai se fait sans carte : les textes le
 * disent, pour ne jamais annoncer autre chose que ce que le logiciel fait réellement.
 */
import { TRIAL_DAYS } from "@immopilot/domain";

export interface TrialCopy {
  /** « 7 jours gratuits, … » : une ligne, pour un tableau ou un bandeau. */
  line: string;
  /** Une phrase complète, pour un paragraphe. */
  sentence: string;
  /** Réponse de la question fréquente « Comment fonctionne l'essai gratuit ? ». */
  faq: string;
}

export function trialCopy(cardRequired: boolean): TrialCopy {
  if (cardRequired) {
    return {
      line: `${TRIAL_DAYS} jours gratuits, puis abonnement sans engagement`,
      sentence: `${TRIAL_DAYS} jours d'essai gratuit. Carte bancaire demandée au départ, aucun débit avant la fin de l'essai, résiliable à tout moment.`,
      faq: `Vous créez votre compte et l'espace de votre agence, puis vous choisissez une formule et enregistrez une carte bancaire sur la page de paiement sécurisée de Stripe. Vous utilisez ImmoPilot gratuitement pendant ${TRIAL_DAYS} jours : la carte n'est débitée qu'à la fin de l'essai, et vous pouvez résilier avant en deux clics, sans rien payer. Vos données restent conservées si vous arrêtez.`,
    };
  }
  return {
    line: `${TRIAL_DAYS} jours gratuits, sans engagement`,
    sentence: `${TRIAL_DAYS} jours d'essai gratuit, sans engagement.`,
    faq: `Vous créez votre compte et l'espace de votre agence, puis vous utilisez ImmoPilot gratuitement pendant ${TRIAL_DAYS} jours. Pour continuer ensuite, vous choisissez une formule ; sans formule, l'accès au logiciel est suspendu mais vos données restent conservées.`,
  };
}
