/**
 * Pricing section texts only. Prices, plan names and which features each plan has are NOT here —
 * they come from packages/shared/src/plans.ts (ADR-0010), the single source used by the whole product.
 */
import { TRIAL_DAYS } from '@notes-harbour/shared';

export const pricing = {
  eyebrow: 'Pricing',
  title: 'Simple pricing',
  lead: 'Start free. Upgrade when you need more.',
  monthly: 'Monthly',
  yearly: 'Yearly',
  perMonth: '/ month',
  perYear: '/ year',
  billingLabel: 'Billing period',
  save: (percent: number) => `Save ${percent}%`,
  everythingIn: (plan: string) => `Everything in ${plan}`,
  freeCta: 'Download',
  paidCta: `Start ${TRIAL_DAYS}-day free trial`,
  comingSoon: 'Coming soon',
  recommended: 'Recommended',
  footnote: 'Prices in INR. Taxes as applicable.',
} as const;
