import { describe, expect, it } from "vitest";
import { accessFor } from "./access";

const created = new Date("2026-11-01T10:00:00Z");
const at = (iso: string) => new Date(iso);

describe("accès selon l'essai et l'abonnement (D-057)", () => {
  it("paiement pas encore activé : 7 jours d'essai sans carte à partir de la création de l'agence", () => {
    expect(accessFor(created, null, at("2026-11-02T10:00:00Z"))).toMatchObject({ allowed: true, reason: "essai", daysLeft: 6, cardOnFile: false });
    expect(accessFor(created, null, at("2026-11-08T09:59:00Z"))).toMatchObject({ allowed: true, reason: "essai", daysLeft: 1 });
    expect(accessFor(created, null, at("2026-11-08T10:00:00Z"))).toEqual({ allowed: false, reason: "essai_termine" });
  });
  it("abonnement actif : accès, même après l'essai", () => {
    expect(accessFor(created, { status: "actif", currentPeriodEnd: at("2026-12-20T00:00:00Z"), pastDueSince: null }, at("2026-12-01T00:00:00Z"))).toEqual({ allowed: true, reason: "abonnement" });
  });
  it("paiement en échec : 7 jours de grâce, puis blocage", () => {
    const sub = { status: "en_retard" as const, currentPeriodEnd: null, pastDueSince: at("2026-12-01T00:00:00Z") };
    expect(accessFor(created, sub, at("2026-12-03T00:00:00Z"))).toMatchObject({ allowed: true, reason: "paiement_en_retard", daysLeft: 5 });
    expect(accessFor(created, sub, at("2026-12-08T00:00:01Z"))).toEqual({ allowed: false, reason: "paiement_echoue" });
  });
  it("abonnement résilié : l'essai restant compte encore, puis blocage", () => {
    const sub = { status: "annule" as const, currentPeriodEnd: at("2026-11-05T00:00:00Z"), pastDueSince: null };
    expect(accessFor(created, sub, at("2026-11-06T00:00:00Z"))).toMatchObject({ allowed: true, reason: "essai" });
    expect(accessFor(created, sub, at("2026-12-01T00:00:00Z"))).toEqual({ allowed: false, reason: "abonnement_termine" });
  });
});

describe("essai de 7 jours avec carte bancaire, paiement activé (D-079)", () => {
  const card = { cardRequired: true };
  it("sans carte enregistrée, l'accès attend : aucun essai gratuit sans carte", () => {
    expect(accessFor(created, null, at("2026-11-01T10:05:00Z"), card)).toEqual({ allowed: false, reason: "carte_requise" });
  });
  it("carte enregistrée : essai jusqu'à la fin annoncée par Stripe, puis un jour de marge pour la confirmation", () => {
    const sub = { status: "essai" as const, currentPeriodEnd: at("2026-11-09T12:00:00Z"), pastDueSince: null };
    expect(accessFor(created, sub, at("2026-11-02T12:00:00Z"), card)).toEqual({
      allowed: true, reason: "essai", daysLeft: 7, trialEndsAt: at("2026-11-09T12:00:00Z"), cardOnFile: true,
    });
    expect(accessFor(created, sub, at("2026-11-10T11:59:00Z"), card)).toMatchObject({ allowed: true, reason: "essai", daysLeft: 0 });
    expect(accessFor(created, sub, at("2026-11-10T12:01:00Z"), card)).toEqual({ allowed: false, reason: "abonnement_termine" });
  });
  it("une agence déjà abonnée puis résiliée ne recommence pas d'essai", () => {
    const sub = { status: "annule" as const, currentPeriodEnd: at("2026-11-05T00:00:00Z"), pastDueSince: null };
    expect(accessFor(created, sub, at("2026-11-02T00:00:00Z"), card)).toEqual({ allowed: false, reason: "abonnement_termine" });
  });
  it("abonnement payé ou paiement en retard : comme avant", () => {
    expect(accessFor(created, { status: "actif", currentPeriodEnd: at("2026-12-20T00:00:00Z"), pastDueSince: null }, at("2026-12-01T00:00:00Z"), card))
      .toEqual({ allowed: true, reason: "abonnement" });
    expect(accessFor(created, { status: "en_retard", currentPeriodEnd: null, pastDueSince: at("2026-12-01T00:00:00Z") }, at("2026-12-03T00:00:00Z"), card))
      .toMatchObject({ allowed: true, reason: "paiement_en_retard" });
  });
});
