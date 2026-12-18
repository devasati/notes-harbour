/**
 * LazyArt — loads an illustration only when it is about to scroll into view, showing a skeleton until then.
 *
 * Why: the drawings are the heaviest part of the page's JavaScript. Splitting them into their own file
 * (React `lazy`) means the first load is smaller and faster; each drawing appears with a short shimmer.
 *
 * Steps:
 *   1. Pre-rendered HTML and first paint show <ArtSkeleton> (shaped like the drawing).
 *   2. useInView notices the slot is within 300px of the screen.
 *   3. React loads the drawings file once (shared by every LazyArt) and swaps the skeleton for the drawing,
 *      which fades in.
 */
import { Suspense, lazy } from 'react';

import { ArtSkeleton } from '../components/ui/Skeleton';
import type { FeatureArtName } from '../content/features';
import { useInView } from '../hooks/useInView';
import { cx } from '../lib/cx';
import styles from './LazyArt.module.css';

// One shared chunk for all feature drawings: the import runs the first time any LazyArt needs it.
// (The hero's app illustration is NOT lazy — it's on the first screen; see sections/Hero.)
const FeatureArt = lazy(() => import('./FeatureArt'));

interface LazyArtProps {
  readonly name: FeatureArtName;
  readonly className?: string | undefined;
}

export function LazyArt({ name, className }: LazyArtProps) {
  const [ref, inView] = useInView<HTMLDivElement>('300px');
  const skeleton = <ArtSkeleton />;

  return (
    <div ref={ref} className={cx(styles.slot, className)}>
      {inView ? (
        <Suspense fallback={skeleton}>
          <div className={styles.fadeIn}>
            <FeatureArt name={name} />
          </div>
        </Suspense>
      ) : (
        skeleton
      )}
    </div>
  );
}
