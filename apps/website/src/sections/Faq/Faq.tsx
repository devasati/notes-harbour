/**
 * Faq — questions as an accordion, with a "Still have a question?" contact card beside it.
 *
 * Built on the native <details>/<summary> elements: they open and close without JavaScript and work with the
 * keyboard and screen readers out of the box. The smooth height animation is pure CSS (see Faq.module.css);
 * browsers that don't support it simply open instantly.
 */
import { SITE } from '@notes-harbour/shared';

import { Button } from '../../components/ui/Button';
import { Container } from '../../components/ui/Container';
import { Icon } from '../../components/ui/Icon';
import { Reveal } from '../../components/ui/Reveal';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { faq } from '../../content/faq';
import { SECTION_IDS } from '../../content/nav';
import styles from './Faq.module.css';

export function Faq() {
  return (
    <section id={SECTION_IDS.faq} className="section section--tint" aria-labelledby="faq-title">
      <Container className={styles.layout}>
        <div className={styles.side}>
          <SectionHeading id="faq-title" eyebrow={faq.eyebrow} title={faq.title} align="start" />
          <Reveal className={styles.contact}>
            <span className={styles.contactIcon} aria-hidden="true">
              <Icon name="mail" />
            </span>
            <h3 className={styles.contactTitle}>{faq.contactTitle}</h3>
            <p className={styles.contactText}>{faq.contactText}</p>
            <Button variant="primary" href={`mailto:${SITE.supportEmail}`}>
              {SITE.supportEmail}
            </Button>
          </Reveal>
        </div>

        <div className={styles.list}>
          {faq.items.map((item, i) => (
            <Reveal key={item.q} delay={Math.min(i, 5) * 50}>
              <details className={styles.item}>
                <summary className={styles.question}>
                  {item.q}
                  <span className={styles.plus} aria-hidden="true">
                    <Icon name="plus" size={18} />
                  </span>
                </summary>
                <p className={styles.answer}>{item.a}</p>
              </details>
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
