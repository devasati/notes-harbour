/**
 * Alert — a short message box at the top of a form or page: an error ("The email or password is incorrect."),
 * a success ("Sent again.") or neutral information.
 *
 * Errors are announced straight away by screen readers (role="alert"); success and info politely, when the
 * reader is free (role="status"). Colours come from the status tokens, which meet contrast in both themes.
 */
import type { ReactNode } from 'react';

import { cx } from '../../../lib/cx';
import { Icon, type IconName } from '../Icon';
import styles from './Alert.module.css';

type Tone = 'error' | 'success' | 'info';

const ICONS: Record<Tone, IconName> = { error: 'alert', success: 'check', info: 'mail' };

interface AlertProps {
  readonly tone: Tone;
  readonly children: ReactNode;
  readonly className?: string | undefined;
}

export function Alert({ tone, children, className }: AlertProps) {
  return (
    <div className={cx(styles.alert, styles[tone], className)} role={tone === 'error' ? 'alert' : 'status'}>
      <Icon name={ICONS[tone]} size={18} className={styles.icon} />
      <div>{children}</div>
    </div>
  );
}
