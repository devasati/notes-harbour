/**
 * AuthLayout — the split screen shared by all account pages (Sign in now; Create account, Forgot password later).
 *
 *   ┌──────────── brand panel ────────────┬──────────── form area ────────────┐
 *   │ tagline + ship · highlights · art   │        {children} (the form)       │
 *   └─────────────────────────────────────┴────────────────────────────────────┘
 *
 * The brand panel is deep brown in both themes (fixed --brand-* tokens) and is hidden on phones and tablets,
 * where only the form shows.
 */
import type { ReactNode } from 'react';

import { Icon } from '../../../components/ui/Icon';
import { authPanel } from '../../../content/auth';
import { frame } from '../../../content/nav';
import AppMockup from '../../../graphics/AppMockup';
import { Ship } from '../../../graphics/Ship';
import styles from './AuthLayout.module.css';

export function AuthLayout({ children }: { readonly children: ReactNode }) {
  return (
    <div className={styles.layout}>
      <aside className={styles.panel} aria-label={frame.a11y.aboutPanel}>
        <div className={styles.texture} aria-hidden="true" />
        <div className={styles.panelInner}>
          {/* Tagline on the left, a small ship bobbing on the right. */}
          <div className={styles.taglineRow}>
            <p className={styles.tagline}>{authPanel.tagline}</p>
            <Ship className={styles.ship} />
          </div>
          <p className={styles.text}>{authPanel.text}</p>
          <ul className={styles.highlights}>
            {authPanel.highlights.map((item) => (
              <li key={item}>
                <span className={styles.tick} aria-hidden="true">
                  <Icon name="check" size={15} strokeWidth={3} />
                </span>
                {item}
              </li>
            ))}
          </ul>
        </div>
        {/* The app illustration peeks in from the bottom edge of the panel. */}
        <div className={styles.art} aria-hidden="true">
          <AppMockup />
        </div>
      </aside>

      <div className={styles.formArea}>
        {/* Soft colour blobs behind the glass card — the frosted glass blurs them. Decorative only. */}
        <div className={styles.blobs} aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
        {children}
      </div>
    </div>
  );
}
