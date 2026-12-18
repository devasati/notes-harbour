/**
 * Features — the "bento" grid of what the app does. Texts come from content/features.ts.
 * Tiles ease in one after another (80 ms apart) as the grid scrolls into view.
 */
import { Container } from '../../components/ui/Container';
import { Reveal } from '../../components/ui/Reveal';
import { SectionHeading } from '../../components/ui/SectionHeading';
import { features } from '../../content/features';
import { SECTION_IDS } from '../../content/nav';
import { cx } from '../../lib/cx';
import { FeatureTile } from './FeatureTile';
import styles from './Features.module.css';

export function Features() {
  return (
    <section id={SECTION_IDS.features} className="section" aria-labelledby="features-title">
      <Container>
        <SectionHeading id="features-title" eyebrow={features.eyebrow} title={features.title} lead={features.lead} />
        <div className={styles.grid}>
          {features.tiles.map((tile, i) => (
            <Reveal
              key={tile.art}
              delay={i * 80}
              className={cx(styles.cell, tile.size === 'wide' && styles.wide, tile.size === 'tall' && styles.tall)}
            >
              <FeatureTile tile={tile} />
            </Reveal>
          ))}
        </div>
      </Container>
    </section>
  );
}
