/**
 * Hero — the first screen: headline (primary tagline), short pitch, the two main buttons and the app illustration.
 *
 * Visual details:
 *   - The last sentence of the tagline ("One harbour.") gets a hand-drawn olive underline.
 *   - Soft blurred colour glows sit behind everything (pure CSS, no images).
 *   - Small cards float gently around the illustration (CSS animation, off for reduced motion).
 *   - Text eases in on load with a short stagger.
 *   - The app illustration is part of the pre-rendered HTML (not lazy-loaded): it's on the first screen, so it
 *     must appear together with the text. Only drawings further down the page load lazily.
 */
import { SECTION_IDS, sectionHref } from '../../content/nav';
import { hero } from '../../content/hero';
import { Button } from '../../components/ui/Button';
import { Container } from '../../components/ui/Container';
import { Icon } from '../../components/ui/Icon';
import AppMockup from '../../graphics/AppMockup';
import styles from './Hero.module.css';

/** Splits "A. B. C. Last one." into ["A. B. C. ", "Last one."] so the final sentence can be styled. */
function splitLastSentence(text: string): [string, string] {
  const cut = text.lastIndexOf('. ', text.length - 2);
  return cut === -1 ? ['', text] : [text.slice(0, cut + 2), text.slice(cut + 2)];
}

export function Hero() {
  const [opening, finale] = splitLastSentence(hero.title);

  return (
    <section className={styles.hero} aria-labelledby="hero-title">
      <div className={styles.glows} aria-hidden="true" />

      <Container className={styles.grid}>
        <div className={styles.copy}>
          <h1 id="hero-title" className={styles.title}>
            {opening}
            <span className={styles.finale}>
              {finale}
              {/* hand-drawn underline */}
              <svg className={styles.swoosh} viewBox="0 0 300 20" preserveAspectRatio="none" aria-hidden="true">
                <path d="M4 14 C 70 4, 150 4, 296 10" />
              </svg>
            </span>
          </h1>

          <p className={styles.lead}>{hero.lead}</p>

          <div className={styles.actions}>
            <Button size="lg" href={sectionHref(SECTION_IDS.download)}>
              {hero.primaryCta}
            </Button>
            <Button size="lg" variant="secondary" href={sectionHref(SECTION_IDS.pricing)}>
              {hero.secondaryCta}
              <Icon name="arrow" size={18} />
            </Button>
          </div>

          <ul className={styles.highlights}>
            {hero.highlights.map((item) => (
              <li key={item}>
                <Icon name="check" size={16} />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className={styles.visual}>
          <div className={styles.frame}>
            <AppMockup />
          </div>

          {/* Floating cards: decorative, so hidden from screen readers. */}
          <div className={`${styles.float} ${styles.sticky}`} aria-hidden="true">
            {hero.floatingCards.sticky}
          </div>
          <div className={`${styles.float} ${styles.pdf}`} aria-hidden="true">
            <span className={styles.pdfTag}>{hero.floatingCards.pdfTag}</span>
            <span className={styles.pdfLines}>
              <span />
              <span className={styles.marked} />
              <span />
            </span>
          </div>
          <div className={`${styles.float} ${styles.saved}`} aria-hidden="true">
            <span className={styles.savedIcon}>
              <Icon name="check" size={14} />
            </span>
            {hero.floatingCards.saved}
          </div>
        </div>
      </Container>
    </section>
  );
}
