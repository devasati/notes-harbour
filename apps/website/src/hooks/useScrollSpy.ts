/**
 * useScrollSpy — which page section the reader is looking at now, so the header can highlight its link.
 *
 * How it works: an IntersectionObserver watches each section with a thin "reading line" in the middle of the
 * screen (rootMargin cuts off the top 45% and bottom 50%). Whichever section crosses that line is the active one.
 * This avoids scroll listeners, so scrolling stays smooth.
 */
import { useEffect, useState } from 'react';

export function useScrollSpy(sectionIds: readonly string[]): string | null {
  const [active, setActive] = useState<string | null>(null);

  useEffect(() => {
    const sections = sectionIds.map((id) => document.getElementById(id)).filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0 || !('IntersectionObserver' in window)) return;

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActive(entry.target.id);
        }
      },
      { rootMargin: '-45% 0px -50% 0px' },
    );
    sections.forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [sectionIds]);

  return active;
}
