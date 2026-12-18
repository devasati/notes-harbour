/**
 * Joins CSS class names, skipping empty ones.
 *
 * Example: cx(styles.card, isActive && styles.active) → "card_x1 active_x2" (or just "card_x1").
 * Used everywhere a component combines CSS-module classes conditionally.
 */
export function cx(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(' ');
}
