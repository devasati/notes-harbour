/**
 * Pricing — Monthly/Yearly switch and the three plan cards.
 * The only state on the page that changes is the chosen billing period; the pre-rendered page shows Monthly.
 */
import { useState } from 'react';

import { type BillingInterval, PLANS, yearlySavingPercent } from '@notes-harbour/shared';

import { Container } from '../../components/ui/Container';
import { Reveal } from '../../components/ui/Reveal';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { SECTION_IDS } from '../../content/nav';
import { pricing } from '../../content/pricing';
import { BillingToggle } from './BillingToggle';
import { PlanCard } from './PlanCard';
import styles from './Pricing.module.css';

const BEST_SAVING = Math.max(...PLANS.map(yearlySavingPercent));

export function Pricing() {
  const [billing, setBilling] = useState<BillingInterval>('monthly');

  return (
    <section id={SECTION_IDS.pricing} className="section" aria-labelledby="pricing-title">
      <Container>
        <SectionHeading id="pricing-title" eyebrow={pricing.eyebrow} title={pricing.title} lead={pricing.lead} />

        <Reveal className={styles.toggleRow}>
          <BillingToggle value={billing} onChange={setBilling} bestSaving={BEST_SAVING} />
        </Reveal>

        <div className={styles.grid}>
          {PLANS.map((plan, i) => (
            <Reveal key={plan.id} delay={i * 100} className={styles.cell}>
              <PlanCard plan={plan} billing={billing} />
            </Reveal>
          ))}
        </div>

        <p className={styles.footnote}>{pricing.footnote}</p>
      </Container>
    </section>
  );
}
