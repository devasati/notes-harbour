/**
 * Skeleton — a soft shimmering placeholder shown while something is still loading.
 *
 * Give it the same shape as the thing it stands in for (width/height/radius), so nothing jumps when the
 * real content arrives. It is hidden from screen readers; the surrounding text already describes the content.
 *
 * Today it's used by graphics/LazyArt while illustrations load; later it will also cover live prices from the API.
 */
import type { CSSProperties } from 'react';

import { cx } from '../../../lib/cx';
import styles from './Skeleton.module.css';

interface SkeletonProps {
  readonly width?: string;
  readonly height?: string;
  readonly radius?: string;
  readonly className?: string | undefined;
}

export function Skeleton({ width = '100%', height = '1rem', radius = 'var(--radius-md)', className }: SkeletonProps) {
  const style: CSSProperties = { width, height, borderRadius: radius };
  return <span className={cx(styles.skeleton, className)} style={style} aria-hidden="true" />;
}

/** A ready-made skeleton for an illustration panel: a box with a few faint "lines" inside. */
export function ArtSkeleton({ className }: { readonly className?: string }) {
  return (
    <span className={cx(styles.art, className)} aria-hidden="true">
      <Skeleton width="45%" height="0.75rem" />
      <Skeleton width="80%" height="0.6rem" />
      <Skeleton width="65%" height="0.6rem" />
      <Skeleton width="100%" height="40%" radius="var(--radius-lg)" />
    </span>
  );
}
