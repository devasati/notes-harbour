/**
 * PlanCard — one plan (Free, Basic or Pro): name, price for the chosen billing period, features and button.
 *
 * Everything shown comes from plans.ts: price, yearly saving, and the features each plan ADDS
 * (featuresAddedBy) — the line "Everything in <previous plan>" covers the rest, so lists stay short.
 * When the billing period changes, the price fades in again (the `key` makes React replay the animation).
 */
import {
  type BillingInterval,
  type Plan,
  featuresAddedBy,
  formatPrice,
  previousPlan,
  yearlySavingPercent,
} from '@notes-harbour/shared';

import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Icon } from '../../components/ui/Icon';
import { SECTION_IDS, sectionHref } from '../../content/nav';
import { pricing } from '../../content/pricing';
import { cx } from '../../lib/cx';
import styles from './Pricing.module.css';

interface PlanCardProps {
  readonly plan: Plan;
  readonly billing: BillingInterval;
}

export function PlanCard({ plan, billing }: PlanCardProps) {
  const price = plan.price[billing];
  const base = previousPlan(plan.id);
  const saving = yearlySavingPercent(plan);
  const isFree = price === 0;

  return (
    <article className={cx(styles.card, plan.recommended && styles.recommended)} data-testid={`plan-${plan.id}`}>
      {plan.recommended && (
        <Badge tone="solid" className={styles.flag}>
          {pricing.recommended}
        </Badge>
      )}

      <h3 className={styles.name}>{plan.name}</h3>
      <p className={styles.tagline}>{plan.tagline}</p>

      <p className={styles.price}>
        <span key={`${plan.id}-${billing}`} className={styles.amount} data-testid={`price-${plan.id}`}>
          {formatPrice(price)}
        </span>
        {!isFree && <span className={styles.period}>{billing === 'monthly' ? pricing.perMonth : pricing.perYear}</span>}
      </p>
      {/* Always reserve this line's height, so cards don't jump when switching period. */}
      <p className={styles.saving}>{billing === 'yearly' && saving > 0 ? pricing.save(saving) : ' '}</p>

      <div className={styles.cta}>
        {isFree ? (
          <Button variant="secondary" fullWidth href={sectionHref(SECTION_IDS.download)}>
            {pricing.freeCta}
          </Button>
        ) : (
          <Button variant={plan.recommended ? 'primary' : 'secondary'} fullWidth comingSoon={pricing.comingSoon}>
            {pricing.paidCta}
          </Button>
        )}
      </div>

      <ul className={styles.features}>
        {base && (
          <li className={styles.inherit}>
            <Icon name="check" size={18} />
            {pricing.everythingIn(base.name)}
          </li>
        )}
        {featuresAddedBy(plan.id).map((feature) => (
          <li key={feature.key}>
            <Icon name="check" size={18} />
            <span>
              {feature.label}
              {feature.comingSoon && (
                <Badge tone="neutral" className={styles.soon}>
                  {pricing.comingSoon}
                </Badge>
              )}
            </span>
          </li>
        ))}
      </ul>
    </article>
  );
}
