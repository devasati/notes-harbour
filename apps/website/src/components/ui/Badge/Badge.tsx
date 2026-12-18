/**
 * Badge — a small rounded label, e.g. "Coming soon", "Recommended", "Save 26%".
 *   neutral — quiet label · accent — olive, for good news · solid — filled brand colour, for emphasis
 */
import type { ReactNode } from 'react';

import { cx } from '../../../lib/cx';
import styles from './Badge.module.css';

interface BadgeProps {
  readonly children: ReactNode;
  readonly tone?: 'neutral' | 'accent' | 'solid';
  readonly className?: string | undefined;
}

export function Badge({ children, tone = 'neutral', className }: BadgeProps) {
  return <span className={cx(styles.badge, styles[tone], className)}>{children}</span>;
}
