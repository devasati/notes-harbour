/**
 * Container — centres content and limits its width, with side padding that grows on bigger screens.
 * `narrow` keeps text blocks at a comfortable reading width (about 75 characters per line) on big screens.
 */
import type { ReactNode } from 'react';

import { cx } from '../../../lib/cx';
import styles from './Container.module.css';

interface ContainerProps {
  readonly children: ReactNode;
  readonly narrow?: boolean;
  readonly className?: string | undefined;
}

export function Container({ children, narrow = false, className }: ContainerProps) {
  return <div className={cx(styles.container, narrow && styles.narrow, className)}>{children}</div>;
}
