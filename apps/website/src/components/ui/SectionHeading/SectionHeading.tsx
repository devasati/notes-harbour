/**
 * SectionHeading — the small label + big title + optional lead text that opens every section.
 * Wrapped in <Reveal> so it eases in as the section scrolls into view.
 */
import { cx } from '../../../lib/cx';
import { Reveal } from '../Reveal';
import styles from './SectionHeading.module.css';

interface SectionHeadingProps {
  /** Small label above the title, e.g. "Pricing". */
  readonly eyebrow: string;
  readonly title: string;
  readonly lead?: string;
  /** id for the <h2>, so the section can point to it with aria-labelledby. */
  readonly id: string;
  readonly align?: 'center' | 'start';
}

export function SectionHeading({ eyebrow, title, lead, id, align = 'center' }: SectionHeadingProps) {
  return (
    <Reveal className={cx(styles.heading, align === 'center' && styles.center)}>
      <p className={styles.eyebrow}>{eyebrow}</p>
      <h2 id={id} className={styles.title}>
        {title}
      </h2>
      {lead && <p className={styles.lead}>{lead}</p>}
    </Reveal>
  );
}
