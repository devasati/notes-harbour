/**
 * Reveal — fades its content in (rising slightly) the first time it scrolls into view.
 *
 * The animation itself is plain CSS (`.reveal` in styles/global.css); this component only flips
 * `data-visible` to "true" when useInView reports the element was seen.
 * Use `delay` to stagger items in a row, e.g. cards at 0, 80, 160 ms.
 * Content is in the pre-rendered HTML from the start, so search engines and screen readers always see it.
 */
import type { CSSProperties, ReactNode, RefObject } from 'react';

import { useInView } from '../../../hooks/useInView';
import { cx } from '../../../lib/cx';

interface RevealProps {
  readonly children: ReactNode;
  /** Wait this many milliseconds before animating (for staggered groups). */
  readonly delay?: number;
  /** Render as a list item when used inside <ul>/<ol>. */
  readonly as?: 'div' | 'li';
  readonly className?: string | undefined;
}

export function Reveal({ children, delay = 0, as: Tag = 'div', className }: RevealProps) {
  const [ref, visible] = useInView<HTMLElement>('0px 0px -8% 0px');
  const style = delay ? ({ '--reveal-delay': `${delay}ms` } as CSSProperties) : undefined;

  return (
    <Tag
      // Both <div> and <li> are HTMLElements; the cast tells TypeScript the ref fits either tag.
      ref={ref as RefObject<HTMLDivElement & HTMLLIElement>}
      className={cx('reveal', className)}
      data-visible={visible}
      style={style}
    >
      {children}
    </Tag>
  );
}
