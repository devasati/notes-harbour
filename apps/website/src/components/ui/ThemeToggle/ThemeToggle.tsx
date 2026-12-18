/**
 * ThemeToggle — the sun/moon button that switches between light and dark.
 * The theme logic lives in hooks/useTheme; this file is only the button. The icon turns as it changes.
 */
import { frame } from '../../../content/nav';
import { useTheme } from '../../../hooks/useTheme';
import { cx } from '../../../lib/cx';
import { Icon } from '../Icon';
import styles from './ThemeToggle.module.css';

export function ThemeToggle({ className }: { readonly className?: string }) {
  const { theme, toggle } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  // Before hydration the theme is unknown, so the label stays generic.
  const label = theme === null ? frame.theme.unknown : frame.theme.switchTo(next);

  return (
    <button
      type="button"
      className={cx(styles.toggle, className)}
      aria-label={label}
      title={label}
      data-testid="theme-switch"
      onClick={toggle}
    >
      {/* key makes React replace the icon, which replays the CSS "turn" animation */}
      <span key={theme ?? 'unknown'} className={styles.icon}>
        <Icon name={theme === 'dark' ? 'sun' : 'moon'} />
      </span>
    </button>
  );
}
