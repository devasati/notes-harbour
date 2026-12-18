/**
 * useInView — tells a component when its element has scrolled into view (once).
 *
 * Used for:
 *   - the fade-in "reveal" animation (components/ui/Reveal)
 *   - loading illustrations only when they are about to be seen (graphics/LazyArt)
 *
 * Performance: every component shares ONE IntersectionObserver per `rootMargin`, instead of one observer each,
 * and stops watching an element as soon as it has been seen. No scroll listeners are used.
 */
import { type RefObject, useEffect, useRef, useState } from 'react';

type Callback = () => void;
const observers = new Map<string, { observer: IntersectionObserver; callbacks: Map<Element, Callback> }>();

/** Returns the shared observer for this margin, creating it on first use. */
function sharedObserver(rootMargin: string) {
  let entry = observers.get(rootMargin);
  if (!entry) {
    const callbacks = new Map<Element, Callback>();
    const observer = new IntersectionObserver(
      (items) => {
        for (const item of items) {
          if (!item.isIntersecting) continue;
          callbacks.get(item.target)?.();
          callbacks.delete(item.target);
          observer.unobserve(item.target); // seen once — no need to keep watching
        }
      },
      { rootMargin, threshold: 0.12 },
    );
    entry = { observer, callbacks };
    observers.set(rootMargin, entry);
  }
  return entry;
}

/**
 * @param rootMargin how early to trigger, e.g. "200px" = 200 px before the element reaches the screen.
 * @returns a ref to attach to the element, and `true` once it has been in view.
 */
export function useInView<T extends Element>(rootMargin = '0px'): [RefObject<T | null>, boolean] {
  const ref = useRef<T>(null);
  const [inView, setInView] = useState(false);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    // Old browsers without IntersectionObserver: just show everything.
    if (!('IntersectionObserver' in window)) {
      const id = requestAnimationFrame(() => setInView(true));
      return () => cancelAnimationFrame(id);
    }
    const { observer, callbacks } = sharedObserver(rootMargin);
    callbacks.set(element, () => setInView(true));
    observer.observe(element);
    return () => {
      callbacks.delete(element);
      observer.unobserve(element);
    };
  }, [rootMargin]);

  return [ref, inView];
}
