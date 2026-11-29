/**
 * Textes légaux et contractuels d'ImmoPilot (D-077), en version provisoire à faire relire par un
 * avocat (docs/legal/a-relire-par-l-avocat.md).
 *
 * Chaque texte a une date de version (AAAA-MM-JJ). À la création de l'agence, le gérant accepte,
 * au nom de l'agence, les CGV et le contrat de traitement des données : la base enregistre les
 * deux versions acceptées (migration 0031). Changer la date d'un de ces deux textes invite le
 * gérant à accepter la nouvelle version, sans couper l'accès.
 */

export type LegalDocumentId = "mentions" | "cgu" | "cgv" | "confidentialite" | "dpa";

export interface LegalDocument {
  id: LegalDocumentId;
  /** Titre complet, en tête de la page. */
  title: string;
  /** Nom court, pour les liens du pied de page. */
  shortTitle: string;
  path: string;
  /** Date de version, AAAA-MM-JJ. */
  version: string;
}

export const LEGAL_DOCUMENTS: Record<LegalDocumentId, LegalDocument> = {
  mentions: { id: "mentions", title: "Mentions légales", shortTitle: "Mentions légales", path: "/mentions-legales", version: "2026-11-28" },
  cgu: { id: "cgu", title: "Conditions générales d'utilisation", shortTitle: "CGU", path: "/cgu", version: "2026-11-28" },
  cgv: { id: "cgv", title: "Conditions générales de vente", shortTitle: "CGV", path: "/cgv", version: "2026-11-28" },
  confidentialite: {
    id: "confidentialite",
    title: "Politique de confidentialité",
    shortTitle: "Confidentialité",
    path: "/confidentialite",
    version: "2026-11-28",
  },
  dpa: {
    id: "dpa",
    title: "Contrat de traitement des données personnelles",
    shortTitle: "Contrat de traitement des données",
    path: "/contrat-de-traitement",
    version: "2026-11-28",
  },
};

/** Ordre d'affichage des liens (pied de page). */
export const LEGAL_ORDER: readonly LegalDocumentId[] = ["mentions", "cgu", "cgv", "confidentialite", "dpa"];

/** Textes que le gérant accepte au nom de l'agence. */
export const AGENCY_TERMS = ["cgv", "dpa"] as const satisfies readonly LegalDocumentId[];

const VERSION = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isLegalVersion(value: string): boolean {
  const m = VERSION.exec(value);
  if (!m) return false;
  const [y, mo, d] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

const MONTHS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];

/** « 2026-11-28 » → « 28 novembre 2026 » (« 1er » pour le premier du mois). */
export function versionLabel(version: string): string {
  if (!isLegalVersion(version)) return version;
  const [y, mo, d] = version.split("-").map(Number) as [number, number, number];
  return `${d === 1 ? "1er" : d} ${MONTHS[mo - 1]} ${y}`;
}

export interface LegalAcceptance {
  cgvVersion: string;
  dpaVersion: string;
  acceptedAt: Date;
  acceptedByName: string;
}

export type AgencyTermsState =
  | { status: "a_accepter" }
  | { status: "a_jour"; acceptance: LegalAcceptance }
  | { status: "nouvelle_version"; acceptance: LegalAcceptance; changed: ("cgv" | "dpa")[] };

/**
 * Situation de l'agence face aux versions en vigueur, d'après sa dernière acceptation :
 * jamais acceptées, à jour, ou une nouvelle version d'au moins un des deux textes à accepter.
 */
export function agencyTermsState(
  latest: LegalAcceptance | null,
  current: { cgv: string; dpa: string } = { cgv: LEGAL_DOCUMENTS.cgv.version, dpa: LEGAL_DOCUMENTS.dpa.version },
): AgencyTermsState {
  if (!latest) return { status: "a_accepter" };
  const changed: ("cgv" | "dpa")[] = [];
  if (latest.cgvVersion !== current.cgv) changed.push("cgv");
  if (latest.dpaVersion !== current.dpa) changed.push("dpa");
  return changed.length ? { status: "nouvelle_version", acceptance: latest, changed } : { status: "a_jour", acceptance: latest };
}

/** Versions à enregistrer quand le gérant accepte aujourd'hui. */
export function currentAgencyTermsVersions(): { cgv: string; dpa: string } {
  return { cgv: LEGAL_DOCUMENTS.cgv.version, dpa: LEGAL_DOCUMENTS.dpa.version };
}
