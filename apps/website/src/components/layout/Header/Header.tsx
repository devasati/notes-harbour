/**
 * Header — the sticky, frosted-glass bar at the top of every page.
 *
 * - Desktop/laptop: logo, section links, theme switch and "Sign in" (opens /sign-in), or "Account" once this
 *   browser has signed in (see AccountLink: decided before the first paint, so it never flashes).
 * - Phone/tablet: logo, theme switch and a menu button (see MobileMenu).
 * - The link of the section being read is highlighted (useScrollSpy).
 * - Once the page is scrolled, the bar gains a border and shadow so it separates from the content.
 */
import { type RefObject, useEffect, useRef, useState } from 'react';

import { NAV_ITEMS, SPY_IDS, frame, sectionHref } from '../../../content/nav';
import { useScrollSpy } from '../../../hooks/useScrollSpy';
import { cx } from '../../../lib/cx';
import { Container } from '../../ui/Container';
import { ThemeToggle } from '../../ui/ThemeToggle';
import { AccountLink } from '../AccountLink';
import { Brand } from '../Brand';
import { MobileMenu } from '../MobileMenu';
import styles from './Header.module.css';

/** True once the page has scrolled past the very top — watched with an observer, not a scroll listener. */
function useScrolled(): [RefObject<HTMLDivElement | null>, boolean] {
  const sentinel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const el = sentinel.current;
    if (!el || !('IntersectionObserver' in window)) return;
    // The 1px sentinel sits at the top of the page; when it leaves the screen, the page has scrolled.
    const observer = new IntersectionObserver(([entry]) => setScrolled(entry ? !entry.isIntersecting : false));
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return [sentinel, scrolled];
}

export function Header() {
  const active = useScrollSpy(SPY_IDS);
  const [sentinel, scrolled] = useScrolled();

  return (
    <>
      <div ref={sentinel} className={styles.sentinel} aria-hidden="true" />
      <header className={cx(styles.header, scrolled && styles.scrolled)}>
        <Container className={styles.inner}>
          <Brand />

          <nav className={styles.nav} aria-label={frame.a11y.mainNav}>
            <ul className={styles.links}>
              {NAV_ITEMS.map((item) => (
                <li key={item.id}>
                  <a
                    href={sectionHref(item.id)}
                    className={cx(styles.link, active === item.id && styles.active)}
                    aria-current={active === item.id ? 'location' : undefined}
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <div className={styles.actions}>
            <ThemeToggle />
            <AccountLink size="sm" className={styles.signIn} />
            <MobileMenu active={active} />
          </div>
        </Container>
      </header>
    </>
  );
}
