/**
 * HowItWorks — three numbered steps joined by a dashed line, then a row of "built for focus" points.
 * The line runs left-to-right on wide screens and top-to-bottom on phones (see the CSS).
 */
import { Container } from '../../components/ui/Container';
import { Icon } from '../../components/ui/Icon';
import { Reveal } from '../../components/ui/Reveal';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { howItWorks } from '../../content/howItWorks';
import { SECTION_IDS } from '../../content/nav';
import styles from './HowItWorks.module.css';

export function HowItWorks() {
  return (
    <section id={SECTION_IDS.howItWorks} className="section section--tint" aria-labelledby="how-title">
      <Container>
        <SectionHeading id="how-title" eyebrow={howItWorks.eyebrow} title={howItWorks.title} />

        <ol className={styles.steps}>
          {howItWorks.steps.map((step, i) => (
            <Reveal as="li" key={step.title} delay={i * 120} className={styles.step}>
              <span className={styles.number} aria-hidden="true">
                {String(i + 1).padStart(2, '0')}
              </span>
              <div>
                <h3 className={styles.stepTitle}>{step.title}</h3>
                <p className={styles.stepText}>{step.text}</p>
              </div>
            </Reveal>
          ))}
        </ol>

        <Reveal className={styles.focus}>
          <h3 className="visually-hidden">{howItWorks.focusTitle}</h3>
          <ul className={styles.pills}>
            {howItWorks.focus.map((item) => (
              <li key={item} className={styles.pill}>
                <Icon name="check" size={16} />
                {item}
              </li>
            ))}
          </ul>
        </Reveal>
      </Container>
    </section>
  );
}
