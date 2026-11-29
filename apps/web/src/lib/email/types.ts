/**
 * Interface d'envoi commune (D-076) : le reste du logiciel ne connaît que ces types. Changer de
 * prestataire revient à écrire un autre adaptateur qui respecte EmailSender.
 */

/** Sortes d'e-mails envoyés : sert d'étiquette chez le prestataire et dans les journaux. */
export type EmailKind = "reinitialisation" | "verification" | "compte-existant" | "mot-de-passe-modifie" | "invitation";

export interface EmailMessage {
  /** Adresse du destinataire, seule donnée personnelle transmise au prestataire. */
  to: string;
  subject: string;
  text: string;
  html: string;
  kind: EmailKind;
}

export type SendResult = { ok: true; id: string | null } | { ok: false; error: string };

export interface EmailSender {
  send(message: EmailMessage): Promise<SendResult>;
}
