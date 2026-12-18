/**
 * Plans, prices and features — the ONE source of truth for now (ADR-0010).
 * From Step 7 this data moves into the database (editable in the admin panel) and this file becomes seed data.
 * Pages only display it; code checks features by key, never by plan name.
 */

export type PlanId = 'free' | 'basic' | 'pro';
export type BillingInterval = 'monthly' | 'yearly';

export interface Plan {
  readonly id: PlanId;
  readonly name: string;
  readonly tagline: string;
  /** Prices in whole rupees; free has 0 for both. */
  readonly price: Readonly<Record<BillingInterval, number>>;
  readonly recommended: boolean;
}

export interface Feature {
  readonly key: string;
  readonly label: string;
  /** The lowest plan that includes this feature; higher plans include it too. */
  readonly minPlan: PlanId;
  readonly comingSoon: boolean;
}

export const CURRENCY = 'INR';
export const TRIAL_DAYS = 30;
/** Free-plan limit on the number of subjects. */
export const FREE_SUBJECT_LIMIT = 2;

export const PLANS: readonly Plan[] = [
  { id: 'free', name: 'Free', tagline: 'Get started', price: { monthly: 0, yearly: 0 }, recommended: false },
  {
    id: 'basic',
    name: 'Basic',
    tagline: 'For serious learners',
    price: { monthly: 599, yearly: 6000 },
    recommended: false,
  },
  { id: 'pro', name: 'Pro', tagline: 'For power users', price: { monthly: 899, yearly: 8000 }, recommended: true },
];

export const FEATURES: readonly Feature[] = [
  { key: 'subjects.limited', label: `Up to ${FREE_SUBJECT_LIMIT} subjects`, minPlan: 'free', comingSoon: false },
  { key: 'notes.core', label: 'Notes, whiteboard and note sheets', minPlan: 'free', comingSoon: false },
  { key: 'search.bookmarks', label: 'Search and bookmarks', minPlan: 'free', comingSoon: false },
  { key: 'subjects.unlimited', label: 'Unlimited subjects', minPlan: 'basic', comingSoon: false },
  { key: 'backup.notes', label: 'Notes backup', minPlan: 'basic', comingSoon: false },
  { key: 'pdf.board', label: 'PDF reading and annotation', minPlan: 'basic', comingSoon: false },
  { key: 'ai.ask', label: 'Ask anything from your notes', minPlan: 'pro', comingSoon: true },
  { key: 'ai.generate', label: 'Generate AI notes', minPlan: 'pro', comingSoon: true },
  { key: 'ai.handwriting', label: 'Handwriting helper', minPlan: 'pro', comingSoon: true },
];

const RANK: Readonly<Record<PlanId, number>> = { free: 0, basic: 1, pro: 2 };

/** Features shown on a plan's card: only the ones new at that plan (lower plans are summarised as "Everything in …"). */
export function featuresAddedBy(plan: PlanId): Feature[] {
  return FEATURES.filter((f) => f.minPlan === plan);
}

/** Whether a plan includes a feature (used by the entitlement checks later). */
export function planIncludes(plan: PlanId, featureKey: string): boolean {
  const feature = FEATURES.find((f) => f.key === featureKey);
  return feature !== undefined && RANK[plan] >= RANK[feature.minPlan];
}

/** The plan directly below, for the "Everything in …" line; undefined for Free. */
export function previousPlan(plan: PlanId): Plan | undefined {
  return PLANS.find((p) => RANK[p.id] === RANK[plan] - 1);
}

/** Percentage saved by paying yearly instead of 12 months (rounded to the nearest whole %), 0 for free plans. */
export function yearlySavingPercent(plan: Plan): number {
  const twelveMonths = plan.price.monthly * 12;
  if (twelveMonths === 0) return 0;
  return Math.round(((twelveMonths - plan.price.yearly) / twelveMonths) * 100);
}

/** "₹6,000" — Indian digit grouping, no decimals. */
export function formatPrice(amount: number): string {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: CURRENCY, maximumFractionDigits: 0 }).format(
    amount,
  );
}
