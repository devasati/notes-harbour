/**
 * AuthCard — the card every account page uses (Sign in, Forgot / Reset password, Verify email, Account),
 * so they all look the same: a solid surface with a soft green shadow, the olive bookmark ribbon at the top,
 * a heading with a short olive accent line, an optional lead text, the content, and an optional footer row.
 *
 * `status` turns it into a result screen ("Email confirmed", "This link has expired"): a round icon badge
 * appears above the heading in the success, error or info colour.
 * (Create account keeps its own smoky-glass card inside the lamp scene.)
 */
import type { ReactNode } from 'react';

import { Icon } from '../../../components/ui/Icon';
import { cx } from '../../../lib/cx';
import glass from '../glass.module.css';
import styles from './AuthCard.module.css';

interface AuthCardProps {
  readonly title: string;
  readonly lead?: ReactNode;
  readonly status?: 'success' | 'error' | 'info' | undefined;
  readonly footer?: ReactNode;
  readonly children?: ReactNode;
  /** Wider card (the Account page). */
  readonly wide?: boolean;
}

const STATUS_ICON = { success: 'check', error: 'alert', info: 'mail' } as const;

export function AuthCard({ title, lead, status, footer, children, wide = false }: AuthCardProps) {
  return (
    <div className={cx(styles.card, wide && styles.wide)}>
      {/* Bookmark ribbon (decorative) */}
      <span className={glass.ribbon} aria-hidden="true">
        <img src="/logo-mark.svg" alt="" width={26} height={26} />
      </span>

      {status && (
        <span className={cx(styles.statusIcon, styles[status])} aria-hidden="true">
          <Icon name={STATUS_ICON[status]} size={24} strokeWidth={2.4} />
        </span>
      )}
      <h1 className={styles.title}>{title}</h1>
      {lead && <p className={styles.lead}>{lead}</p>}
      {children}
      {footer && <div className={styles.footer}>{footer}</div>}
    </div>
  );
}

/** The link style used inside account cards (exported so forms style their own links the same way). */
export const authLinkClass = styles.link;
/** A column of buttons/links under a result message. */
export const authActionsClass = styles.actions;
