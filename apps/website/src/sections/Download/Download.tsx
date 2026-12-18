/**
 * Download — the closing call to action: a dark brand panel with the study tagline, one download button
 * per platform, and the system requirements shown as one card per operating system.
 * Soft glows and a faint dotted texture give the panel depth.
 */
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { Container } from '../../components/ui/Container';
import { Icon } from '../../components/ui/Icon';
import { Reveal } from '../../components/ui/Reveal';
import { download } from '../../content/download';
import { SECTION_IDS } from '../../content/nav';
import styles from './Download.module.css';

export function Download() {
  return (
    <section id={SECTION_IDS.download} className="section" aria-labelledby="download-title">
      <Container>
        <Reveal className={styles.panel}>
          <div className={styles.texture} aria-hidden="true" />
          <Badge tone="accent" className={styles.badge}>
            {download.badge}
          </Badge>
          <h2 id="download-title" className={styles.title}>
            {download.title}
          </h2>
          <p className={styles.text}>{download.text}</p>

          {/* One button per platform, both inactive until installers exist —
              the "Coming soon" badge above the title explains why. */}
          <div className={styles.platforms}>
            {download.platforms.map((platform) => (
              <Button key={platform.id} variant="inverse" size="lg" disabled className={styles.cta}>
                <Icon name={platform.icon} />
                {platform.label}
              </Button>
            ))}
          </div>

          {/* System requirements: one card per OS, so the two are clearly separate. */}
          <div className={styles.requirements}>
            <h3 className={styles.reqTitle}>{download.requirementsTitle}</h3>
            <div className={styles.osGrid}>
              {download.requirements.map((os) => (
                <article key={os.id} className={styles.osCard} aria-labelledby={`req-${os.id}`}>
                  <header className={styles.osHead}>
                    <span className={styles.osIcon} aria-hidden="true">
                      <Icon name={os.icon} size={18} />
                    </span>
                    <h4 id={`req-${os.id}`} className={styles.osName}>
                      {os.name}
                    </h4>
                  </header>
                  <dl className={styles.specs}>
                    {os.specs.map((spec) => (
                      <div key={spec.label} className={styles.specRow}>
                        <dt>{spec.label}</dt>
                        <dd>{spec.value}</dd>
                      </div>
                    ))}
                  </dl>
                </article>
              ))}
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}
