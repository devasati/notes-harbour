/**
 * Footer — brand and short tagline, section links, support email and copyright.
 * Name, tagline, email and company come from site.config (ADR-0012), so they change in one place.
 */
import { SITE } from '@notes-harbour/shared';

import { NAV_ITEMS, SECTION_IDS, frame, sectionHref } from '../../../content/nav';
import { Container } from '../../ui/Container';
import { Icon } from '../../ui/Icon';
import { Brand } from '../Brand';
import styles from './Footer.module.css';

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className={styles.footer}>
      <Container>
        <div className={styles.grid}>
          <div className={styles.about}>
            <Brand />
            <p className={styles.tagline}>{SITE.taglines.short}</p>
          </div>

          <nav aria-label={frame.a11y.footerNav}>
            <p className={styles.title}>{frame.footer.productTitle}</p>
            <ul className={styles.list}>
              {NAV_ITEMS.filter((item) => item.id !== SECTION_IDS.faq).map((item) => (
                <li key={item.id}>
                  <a href={sectionHref(item.id)}>{item.label}</a>
                </li>
              ))}
            </ul>
          </nav>

          <div>
            <p className={styles.title}>{frame.footer.helpTitle}</p>
            <ul className={styles.list}>
              <li>
                <a href={sectionHref(SECTION_IDS.faq)}>{frame.footer.faq}</a>
              </li>
              <li>
                <a href={`mailto:${SITE.supportEmail}`} className={styles.mail}>
                  <Icon name="mail" size={16} />
                  {SITE.supportEmail}
                </a>
              </li>
            </ul>
          </div>
        </div>

        <p className={styles.legal}>
          © {year} {SITE.companyName}. {frame.footer.rights}
        </p>
      </Container>
    </footer>
  );
}
