/**
 * Brand — the logo mark + product name, linking to the top of the home page. Used in the header and footer.
 *
 * The logo file is used exactly as supplied (navy artwork). In dark mode it sits on a light sage badge so it
 * stays visible — the logo colours themselves are never changed (owner's rule).
 */
import { SITE } from '@notes-harbour/shared';

import { frame } from '../../../content/nav';
import styles from './Brand.module.css';

export function Brand() {
  return (
    <a href="/" className={styles.brand} aria-label={frame.a11y.home}>
      <span className={styles.badge}>
        <img src="/logo-mark.svg" alt="" width={34} height={34} />
      </span>
      <span className={styles.name}>{SITE.name}</span>
    </a>
  );
}
