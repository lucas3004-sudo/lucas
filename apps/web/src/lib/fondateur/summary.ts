/**
 * Chiffres du tableau du fondateur (D-074), calculés à partir des agrégats renvoyés par la base
 * (ops.platform_stats). Les règles d'essai et d'abonnement sont celles du logiciel
 * (packages/domain : accessFor) et le revenu suit la grille de prix des formules (PLANS).
 */
import { accessFor, monthlyPrice, PLANS, type Access, type PlanId, type SubscriptionStatus } from "@immopilot/domain";

export const STATS_PERIODS = [7, 30, 90] as const;
export type StatsPeriod = (typeof STATS_PERIODS)[number];

export function parseStatsPeriod(raw: string | string[] | undefined): StatsPeriod {
  const n = Number(raw);
  return (STATS_PERIODS as readonly number[]).includes(n) ? (n as StatsPeriod) : 30;
}

type PaidPlan = Exclude<PlanId, "essai">;

export interface DayPoint {
  day: string;
  visits: number;
  visitors: number;
  signups: number;
  agencies: number;
  ai_calls: number;
}

export interface RawAgency {
  name: string;
  created_at: string;
  members: number;
  /** Formule en vigueur (attribuée à la main ou alignée sur l'abonnement Stripe). */
  plan: PlanId | null;
  sub_status: SubscriptionStatus | null;
  sub_plan: PaidPlan | null;
  extra_seats: number;
  period_end: string | null;
  past_due_since: string | null;
  /** Jour de la dernière session connue d'un membre (null : aucune session enregistrée). */
  last_seen: string | null;
}

interface Volume {
  total: number;
  created: number;
}

export interface RawPlatformStats {
  days: number;
  from: string;
  to: string;
  series: DayPoint[];
  pages: { path: string; visits: number }[];
  referrers: { host: string; visits: number }[];
  direct_visits: number;
  visits_since: string | null;
  users: { total: number; two_factor: number };
  active_agencies_7d: number;
  ai: { ok: number; failed: number; copilot: number; annonce: number; cost_microusd: number; overage_cents: number };
  activity: { properties: Volume; contacts: Volume; tasks: Volume; missions: Volume };
  agencies: RawAgency[];
}

export type AgencyState = Access["reason"];

export const AGENCY_STATE_LABELS: Record<AgencyState, string> = {
  essai: "Essai en cours",
  abonnement: "Abonnement payé",
  paiement_en_retard: "Paiement en retard",
  carte_requise: "Inscrite, carte pas encore enregistrée",
  essai_termine: "Essai terminé, sans abonnement",
  abonnement_termine: "Abonnement terminé",
  paiement_echoue: "Paiement échoué",
};

export interface AgencyRow {
  name: string;
  createdAt: string;
  members: number;
  planLabel: string;
  state: AgencyState;
  /** Prix mensuel HT de son abonnement payé (null : pas d'abonnement en cours). */
  monthlyEur: number | null;
  lastSeen: string | null;
}

export interface PlanRevenue {
  plan: PaidPlan;
  name: string;
  priceEur: number;
  agencies: number;
  extraSeats: number;
  monthlyEur: number;
}

export interface PlatformSummary {
  agencies: AgencyRow[];
  createdInPeriod: number;
  signupsInPeriod: number;
  trials: number;
  trialsEnded: number;
  /** Agences inscrites qui n'ont pas encore enregistré de carte pour démarrer l'essai (D-079). */
  noCard: number;
  paying: number;
  pastDue: number;
  /** Revenu mensuel estimé (HT) des abonnements payés et à jour. */
  mrrEur: number;
  /** Montant mensuel des abonnements en retard de paiement (non compté dans le revenu). */
  pastDueEur: number;
  byPlan: PlanRevenue[];
  visits: number;
  /** Somme des visiteurs uniques de chaque jour (une personne venue deux jours compte deux fois). */
  visitors: number;
  /** Les visites de la période ne sont mesurées qu'à partir de ce jour (null : rien encore). */
  measuredFrom: string | null;
}

const PAID_PLANS: PaidPlan[] = ["investisseur", "solo", "pro", "agency"];

export function summarize(raw: RawPlatformStats, now = new Date(), opts: { cardRequired?: boolean } = {}): PlatformSummary {
  const agencies: AgencyRow[] = raw.agencies.map((a) => {
    const sub = a.sub_status
      ? {
          status: a.sub_status,
          currentPeriodEnd: a.period_end ? new Date(a.period_end) : null,
          pastDueSince: a.past_due_since ? new Date(a.past_due_since) : null,
        }
      : null;
    const access = accessFor(new Date(a.created_at), sub, now, opts);
    const billed = (access.reason === "abonnement" || access.reason === "paiement_en_retard") && a.sub_plan;
    const monthlyEur = billed && a.sub_plan ? monthlyPrice(PLANS[a.sub_plan], a.extra_seats) : null;
    const planLabel = billed && a.sub_plan
      ? PLANS[a.sub_plan].name
      : access.reason === "essai" && a.sub_status === "essai" && a.sub_plan
        ? `${PLANS[a.sub_plan].name} (en essai)`
      : a.plan && a.plan !== "essai"
        ? `${PLANS[a.plan].name} (attribuée, sans paiement)`
        : "Aucune";
    return { name: a.name, createdAt: a.created_at, members: a.members, planLabel, state: access.reason, monthlyEur, lastSeen: a.last_seen };
  });

  const count = (state: AgencyState) => agencies.filter((a) => a.state === state).length;
  const sum = (state: AgencyState) => agencies.filter((a) => a.state === state).reduce((s, a) => s + (a.monthlyEur ?? 0), 0);

  const byPlan = PAID_PLANS.map((plan) => {
    const rows = raw.agencies.filter((a, i) => agencies[i]!.state === "abonnement" && a.sub_plan === plan);
    return {
      plan,
      name: PLANS[plan].name,
      priceEur: PLANS[plan].priceEur ?? 0,
      agencies: rows.length,
      extraSeats: rows.reduce((s, a) => s + a.extra_seats, 0),
      monthlyEur: rows.reduce((s, a) => s + (monthlyPrice(PLANS[plan], a.extra_seats) ?? 0), 0),
    };
  });

  return {
    agencies,
    createdInPeriod: raw.series.reduce((s, d) => s + d.agencies, 0),
    signupsInPeriod: raw.series.reduce((s, d) => s + d.signups, 0),
    trials: count("essai"),
    trialsEnded: count("essai_termine"),
    noCard: count("carte_requise"),
    paying: count("abonnement"),
    pastDue: count("paiement_en_retard"),
    mrrEur: sum("abonnement"),
    pastDueEur: sum("paiement_en_retard"),
    byPlan,
    visits: raw.series.reduce((s, d) => s + d.visits, 0),
    visitors: raw.series.reduce((s, d) => s + d.visitors, 0),
    measuredFrom: raw.visits_since && raw.visits_since > raw.from ? raw.visits_since : raw.visits_since ? raw.from : null,
  };
}

/** Libellé lisible d'une page comptée. */
export function pageLabel(path: string): string {
  if (path === "/") return "Accueil";
  if (path === "/connexion") return "Connexion";
  if (path === "/inscription") return "Inscription";
  if (path.startsWith("/estimer/")) return `Estimation (page d'agence ${path.slice("/estimer/".length)})`;
  return path;
}
