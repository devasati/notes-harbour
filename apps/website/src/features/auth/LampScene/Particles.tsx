/**
 * Particles — warm dust specks floating in the lamp light. Only rendered while the lamp is on.
 *
 * Positions and timings are worked out from each speck's number with a tiny formula instead of
 * Math.random(): React components must give the same output every time they render, and this still
 * looks scattered. Each speck drifts on a slow CSS animation (transform + opacity only).
 */
import type { CSSProperties } from 'react';

import styles from './LampScene.module.css';

const COUNT = 14;

/** A repeatable "random-looking" number between 0 and 1 for speck i and channel k. */
function scatter(i: number, k: number): number {
  const v = Math.sin(i * 12.9898 + k * 78.233) * 43758.5453;
  return v - Math.floor(v);
}

export function Particles() {
  return (
    <div className={styles.particles} aria-hidden="true">
      {Array.from({ length: COUNT }, (_, i) => {
        const size = 3 + scatter(i, 1) * 4; // 3–7 px
        const style = {
          left: `${scatter(i, 2) * 100}%`,
          top: `${scatter(i, 3) * 100}%`,
          width: `${size}px`,
          height: `${size}px`,
          '--dx': `${(scatter(i, 4) - 0.5) * 160}px`,
          '--dy': `${(scatter(i, 5) - 0.5) * 160}px`,
          animationDuration: `${14 + scatter(i, 6) * 16}s`,
          animationDelay: `${-scatter(i, 7) * 10}s`,
        } as CSSProperties;
        return <span key={i} className={styles.particle} style={style} />;
      })}
    </div>
  );
}
