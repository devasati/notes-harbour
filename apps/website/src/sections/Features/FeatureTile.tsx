/**
 * FeatureTile — one tile of the Features "bento" grid: an illustration on top, then a title and short text.
 * The `size` from the content file makes a tile wider or taller on large screens (see Features.module.css).
 */
import { Badge } from '../../components/ui/Badge';
import { Card } from '../../components/ui/Card';
import type { FeatureTileContent } from '../../content/features';
import { LazyArt } from '../../graphics/LazyArt';
import { cx } from '../../lib/cx';
import styles from './Features.module.css';

export function FeatureTile({ tile }: { readonly tile: FeatureTileContent }) {
  return (
    <Card
      as="article"
      interactive
      className={cx(styles.tile, tile.size === 'wide' && styles.wide, tile.size === 'tall' && styles.tall)}
    >
      <div className={styles.art}>
        <LazyArt name={tile.art} />
      </div>
      <div className={styles.body}>
        <h3 className={styles.tileTitle}>
          {tile.title}
          {tile.badge && <Badge tone="accent">{tile.badge}</Badge>}
        </h3>
        <p className={styles.tileText}>{tile.text}</p>
      </div>
    </Card>
  );
}
