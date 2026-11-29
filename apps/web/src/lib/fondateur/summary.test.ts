import { describe, expect, it } from "vitest";
import { pageLabel, parseStatsPeriod, summarize, type RawAgency, type RawPlatformStats } from "./summary";

const NOW = new Date("2026-11-28T12:00:00Z");
const daysAgo = (n: number) => new Date(NOW.getTime() - n * 86_400_000).toISOString();

const agency = (over: Partial<RawAgency>): RawAgency => ({
  name: "Agence",
  created_at: daysAgo(100),
  members: 1,
  plan: null,
  sub_status: null,
  sub_plan: null,
  extra_seats: 0,
  period_end: null,
  past_due_since: null,
  last_seen: null,
  ...over,
});

const raw = (agencies: RawAgency[], over: Partial<RawPlatformStats> = {}): RawPlatformStats => ({
  days: 7,
  from: "2026-11-22",
  to: "2026-11-28",
  series: [
    { day: "2026-11-27", visits: 10, visitors: 4, signups: 2, agencies: 1, ai_calls: 3 },
    { day: "2026-11-28", visits: 5, visitors: 3, signups: 1, agencies: 0, ai_calls: 0 },
  ],
  pages: [],
  referrers: [],
  direct_visits: 0,
  visits_since: "2026-11-20",
  users: { total: 3, two_factor: 1 },
  active_agencies_7d: 1,
  ai: { ok: 3, failed: 0, copilot: 3, annonce: 0, cost_microusd: 0, overage_cents: 0 },
  activity: { properties: { total: 0, created: 0 }, contacts: { total: 0, created: 0 }, tasks: { total: 0, created: 0 }, missions: { total: 0, created: 0 } },
  agencies,
  ...over,
});

describe("résumé de la plateforme", () => {
  it("paiement activé (D-079) : essai avec carte compté, inscrites sans carte à part, sans revenu pendant l'essai", () => {
    const s = summarize(
      raw([
        agency({ name: "Sans carte", created_at: daysAgo(1) }),
        agency({ name: "En essai", created_at: daysAgo(2), sub_status: "essai", sub_plan: "pro", plan: "pro", period_end: daysAgo(-5) }),
      ]),
      NOW,
      { cardRequired: true },
    );
    expect(s.noCard).toBe(1);
    expect(s.trials).toBe(1);
    expect(s.paying).toBe(0);
    expect(s.mrrEur).toBe(0);
    expect(s.agencies.map((a) => [a.name, a.state, a.planLabel])).toEqual([
      ["Sans carte", "carte_requise", "Aucune"],
      ["En essai", "essai", "Pro (en essai)"],
    ]);
  });

  it("essais : en cours pendant 7 jours après la création, puis terminés sans abonnement", () => {
    const s = summarize(raw([agency({ name: "Récente", created_at: daysAgo(3) }), agency({ name: "Ancienne", created_at: daysAgo(8) })]), NOW);
    expect(s.trials).toBe(1);
    expect(s.trialsEnded).toBe(1);
    expect(s.agencies.map((a) => [a.name, a.state, a.planLabel])).toEqual([
      ["Récente", "essai", "Aucune"],
      ["Ancienne", "essai_termine", "Aucune"],
    ]);
  });

  it("revenu mensuel estimé : prix de la grille, membres supplémentaires compris, abonnements à jour seulement", () => {
    const s = summarize(
      raw([
        agency({ name: "Solo", sub_status: "actif", sub_plan: "solo", plan: "solo", period_end: daysAgo(-20) }),
        agency({ name: "Grande", sub_status: "actif", sub_plan: "agency", plan: "agency", extra_seats: 2, period_end: daysAgo(-5) }),
        agency({ name: "Retard", sub_status: "en_retard", sub_plan: "pro", plan: "pro", past_due_since: daysAgo(2) }),
        agency({ name: "Résiliée", sub_status: "annule", sub_plan: "pro" }),
      ]),
      NOW,
    );
    expect(s.paying).toBe(2);
    expect(s.pastDue).toBe(1);
    // Solo 59 € + Agency 249 € + 2 × 49 € = 406 € ; le Pro en retard (99 €) est à part.
    expect(s.mrrEur).toBe(406);
    expect(s.pastDueEur).toBe(99);
    expect(s.byPlan.find((p) => p.plan === "agency")).toMatchObject({ agencies: 1, extraSeats: 2, monthlyEur: 347, priceEur: 249 });
    expect(s.byPlan.find((p) => p.plan === "solo")).toMatchObject({ agencies: 1, monthlyEur: 59 });
    expect(s.byPlan.find((p) => p.plan === "pro")).toMatchObject({ agencies: 0, monthlyEur: 0 });
    expect(s.agencies.find((a) => a.name === "Résiliée")).toMatchObject({ state: "abonnement_termine", monthlyEur: null });
    expect(s.agencies.find((a) => a.name === "Grande")).toMatchObject({ planLabel: "Agency", monthlyEur: 347 });
  });

  it("une période payée dépassée ne compte plus dans le revenu ; une formule attribuée à la main est signalée", () => {
    const s = summarize(
      raw([
        agency({ name: "Expirée", sub_status: "actif", sub_plan: "solo", period_end: daysAgo(1) }),
        agency({ name: "Offerte", plan: "agency", created_at: daysAgo(60) }),
      ]),
      NOW,
    );
    expect(s.mrrEur).toBe(0);
    expect(s.agencies.find((a) => a.name === "Offerte")).toMatchObject({ planLabel: "Agency (attribuée, sans paiement)", monthlyEur: null });
  });

  it("totaux de la période et début de la mesure des visites", () => {
    const s = summarize(raw([]), NOW);
    expect(s).toMatchObject({ visits: 15, visitors: 7, signupsInPeriod: 3, createdInPeriod: 1, measuredFrom: "2026-11-22" });
    expect(summarize(raw([], { visits_since: "2026-11-26" }), NOW).measuredFrom).toBe("2026-11-26");
    expect(summarize(raw([], { visits_since: null }), NOW).measuredFrom).toBeNull();
  });
});

describe("présentation", () => {
  it("période : 7, 30 ou 90 jours, 30 par défaut", () => {
    expect(parseStatsPeriod("7")).toBe(7);
    expect(parseStatsPeriod("90")).toBe(90);
    expect(parseStatsPeriod("365")).toBe(30);
    expect(parseStatsPeriod(undefined)).toBe(30);
  });

  it("libellés des pages", () => {
    expect(pageLabel("/")).toBe("Accueil");
    expect(pageLabel("/inscription")).toBe("Inscription");
    expect(pageLabel("/estimer/agence-du-port-a1b2c3")).toBe("Estimation (page d'agence agence-du-port-a1b2c3)");
  });
});
