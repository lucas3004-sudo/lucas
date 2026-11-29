import { describe, expect, it } from "vitest";
import { AGENCY_TERMS, agencyTermsState, currentAgencyTermsVersions, isLegalVersion, LEGAL_DOCUMENTS, LEGAL_ORDER, versionLabel } from "./documents";

const acceptance = (cgvVersion: string, dpaVersion: string) => ({ cgvVersion, dpaVersion, acceptedAt: new Date("2026-11-28T10:00:00Z"), acceptedByName: "Paula Gérante" });

describe("textes légaux (D-077)", () => {
  it("chaque texte a une adresse unique et une date de version valide, dans l'ordre du pied de page", () => {
    const docs = LEGAL_ORDER.map((id) => LEGAL_DOCUMENTS[id]);
    expect(docs.map((d) => d.path)).toEqual(["/mentions-legales", "/cgu", "/cgv", "/confidentialite", "/contrat-de-traitement"]);
    expect(new Set(docs.map((d) => d.path)).size).toBe(docs.length);
    for (const d of docs) expect(isLegalVersion(d.version), d.id).toBe(true);
    expect(Object.keys(LEGAL_DOCUMENTS).sort()).toEqual([...LEGAL_ORDER].sort());
    expect(AGENCY_TERMS).toEqual(["cgv", "dpa"]);
  });

  it("date de version : forme AAAA-MM-JJ et date réelle seulement ; libellé en français", () => {
    expect(isLegalVersion("2026-11-28")).toBe(true);
    expect(isLegalVersion("2024-02-29")).toBe(true);
    for (const bad of ["2026-02-30", "2025-02-29", "2026-13-01", "26-11-28", "v2", "", "2026-11-28 "]) expect(isLegalVersion(bad), bad).toBe(false);
    expect(versionLabel("2026-11-28")).toBe("28 novembre 2026");
    expect(versionLabel("2027-01-01")).toBe("1er janvier 2027");
    expect(versionLabel("2027-08-15")).toBe("15 août 2027");
    expect(versionLabel("pas une date")).toBe("pas une date");
  });

  it("état de l'agence : jamais accepté, à jour, ou nouvelle version d'un des deux textes", () => {
    const current = { cgv: "2026-11-28", dpa: "2026-11-28" };
    expect(agencyTermsState(null, current)).toEqual({ status: "a_accepter" });
    expect(agencyTermsState(acceptance("2026-11-28", "2026-11-28"), current)).toMatchObject({ status: "a_jour" });
    expect(agencyTermsState(acceptance("2026-11-01", "2026-11-28"), current)).toMatchObject({ status: "nouvelle_version", changed: ["cgv"] });
    expect(agencyTermsState(acceptance("2026-11-28", "2026-10-01"), current)).toMatchObject({ status: "nouvelle_version", changed: ["dpa"] });
    expect(agencyTermsState(acceptance("2026-10-01", "2026-10-01"), current)).toMatchObject({ status: "nouvelle_version", changed: ["cgv", "dpa"] });
  });

  it("l'acceptation du jour enregistre les versions en vigueur, et l'agence est alors à jour", () => {
    const v = currentAgencyTermsVersions();
    expect(v).toEqual({ cgv: LEGAL_DOCUMENTS.cgv.version, dpa: LEGAL_DOCUMENTS.dpa.version });
    expect(agencyTermsState(acceptance(v.cgv, v.dpa)).status).toBe("a_jour");
  });
});
