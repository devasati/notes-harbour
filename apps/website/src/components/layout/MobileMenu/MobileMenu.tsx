/**
 * MobileMenu — the menu button and slide-down panel for phones and tablets (hidden on larger screens by CSS).
 *
 * Closes when: a link is chosen, the Escape key is pressed, or the button is pressed again.
 * Accessibility: the button reports open/closed with aria-expanded and points at the panel with aria-controls.
 */
import { useEffect, useState } from 'react';

import { NAV_ITEMS, SIGN_IN_PATH, frame, sectionHref } from '../../../content/nav';
import { cx } from '../../../lib/cx';
import { Button } from '../../ui/Button';
import { Icon } from '../../ui/Icon';
import styles from './MobileMenu.module.css';

interface MobileMenuProps {
  /** id of the section currently being read, to highlight its link. */
  readonly active: string | null;
}

export function MobileMenu({ active }: MobileMenuProps) {
  const [open, setOpen] = useState(false);

  // Escape closes the menu. The listener only exists while the menu is open.
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <div className={styles.root}>
      <button
        type="button"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls="mobile-menu"
        aria-label={open ? frame.menuClose : frame.menuOpen}
        onClick={() => setOpen((value) => !value)}
      >
        <Icon name={open ? 'close' : 'menu'} />
      </button>

      <nav id="mobile-menu" className={cx(styles.panel, open && styles.open)} aria-label={frame.a11y.mobileNav}>
        <ul className={styles.links}>
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={sectionHref(item.id)}
                className={cx(styles.link, active === item.id && styles.active)}
                onClick={() => setOpen(false)}
              >
                {item.label}
                <Icon name="arrow" size={18} />
              </a>
            </li>
          ))}
        </ul>
        <Button variant="secondary" href={SIGN_IN_PATH} fullWidth>
          {frame.signIn}
        </Button>
      </nav>
    </div>
  );
}
