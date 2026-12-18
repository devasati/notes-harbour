/**
 * Card — a rounded surface with a thin border and soft shadow.
 * `interactive` adds a gentle lift on hover (for tiles people are likely to point at).
 */
import type { ReactNode } from 'react';

import { cx } from '../../../lib/cx';
import styles from './Card.module.css';

interface CardProps {
  readonly children: ReactNode;
  readonly interactive?: boolean;
  readonly as?: 'div' | 'article' | 'li';
  readonly className?: string | undefined;
}

export function Card({ children, interactive = false, as: Tag = 'div', className }: CardProps) {
  return <Tag className={cx(styles.card, interactive && styles.interactive, className)}>{children}</Tag>;
}
