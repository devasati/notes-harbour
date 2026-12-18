/**
 * BillingToggle — the Monthly / Yearly switch above the plan cards.
 * A coloured "pill" slides behind the chosen option (CSS transform, driven by data-value).
 * Each option is a button with aria-pressed, so screen readers announce which one is on.
 */
import type { BillingInterval } from '@notes-harbour/shared';

import { Badge } from '../../components/ui/Badge';
import { pricing } from '../../content/pricing';
import styles from './Pricing.module.css';

interface BillingToggleProps {
  readonly value: BillingInterval;
  readonly onChange: (value: BillingInterval) => void;
  /** Biggest yearly saving across plans, shown on the Yearly option. */
  readonly bestSaving: number;
}

export function BillingToggle({ value, onChange, bestSaving }: BillingToggleProps) {
  return (
    <div className={styles.toggle} role="group" aria-label={pricing.billingLabel} data-value={value}>
      <span className={styles.pill} aria-hidden="true" />
      <button type="button" aria-pressed={value === 'monthly'} onClick={() => onChange('monthly')}>
        {pricing.monthly}
      </button>
      <button type="button" aria-pressed={value === 'yearly'} onClick={() => onChange('yearly')}>
        {pricing.yearly}
        <Badge tone="accent" className={styles.toggleBadge}>
          {pricing.save(bestSaving)}
        </Badge>
      </button>
    </div>
  );
}
