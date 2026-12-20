/**
 * Button — the site's one button style, rendered as a link (<a>) when given `href`, otherwise as a <button>.
 *
 * Variants:
 *   primary   — filled brand colour, for the main action in a section
 *   secondary — outlined, for the second choice
 *   ghost     — no border, for quiet actions in toolbars
 *   inverse   — light button for use on dark/brand backgrounds
 *
 * `comingSoon` shows a disabled-looking button with a "Coming soon" badge (used until downloads and sign-in exist).
 * `disabled` shows the same inactive button without the badge (when the status is already said nearby).
 * `loading` is for a real button whose action is running (e.g. "Signing in…"): it shows a small spinner, can't be
 * pressed again, and tells screen readers it's busy. Pass the "…ing" text as children while loading.
 */
import type { ReactNode } from 'react';

import { cx } from '../../../lib/cx';
import styles from './Button.module.css';

interface ButtonProps {
  readonly children: ReactNode;
  readonly variant?: 'primary' | 'secondary' | 'ghost' | 'inverse';
  readonly size?: 'sm' | 'md' | 'lg';
  /** Makes the button a link. */
  readonly href?: string;
  /** For <button>: "submit" inside forms; defaults to "button" so it never submits by accident. */
  readonly type?: 'button' | 'submit';
  readonly onClick?: () => void;
  /** Shows the button as unavailable with this badge text, e.g. "Coming soon". */
  readonly comingSoon?: string;
  /** Inactive button with no badge. */
  readonly disabled?: boolean;
  /** The button's action is running: spinner, not pressable, aria-busy. */
  readonly loading?: boolean;
  readonly fullWidth?: boolean;
  readonly className?: string | undefined;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  href,
  type = 'button',
  onClick,
  comingSoon,
  disabled = false,
  loading = false,
  fullWidth = false,
  className,
}: ButtonProps) {
  const classes = cx(styles.button, styles[variant], styles[size], fullWidth && styles.full, className);

  if (comingSoon || disabled) {
    // Not a real control yet: a <span> with aria-disabled, so screen readers announce it as unavailable.
    return (
      <span className={cx(classes, styles.disabled)} aria-disabled="true">
        {children}
        {comingSoon && <span className={styles.soon}>{comingSoon}</span>}
      </span>
    );
  }
  if (href) {
    return (
      <a className={classes} href={href}>
        {children}
      </a>
    );
  }
  return (
    <button
      type={type}
      className={cx(classes, loading && styles.loading)}
      onClick={onClick}
      disabled={loading}
      aria-busy={loading || undefined}
    >
      {loading && <span className={styles.spinner} aria-hidden="true" />}
      {children}
    </button>
  );
}
