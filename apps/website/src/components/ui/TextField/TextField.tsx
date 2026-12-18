/**
 * TextField — a labelled text input, the base for every form field on the site.
 *
 * - The <label> is always visible and linked to the input (useId), so clicking the label focuses the field
 *   and screen readers read the label.
 * - `icon` shows a small icon inside the field on the left; `trailing` puts a control on the right
 *   (PasswordField uses it for the show/hide button).
 * - `labelAction` shows something on the label's line, right-aligned (e.g. "Forgot password?").
 */
import { type HTMLInputTypeAttribute, type ReactNode, useId } from 'react';

import { cx } from '../../../lib/cx';
import { Icon, type IconName } from '../Icon';
import styles from './TextField.module.css';

export interface TextFieldProps {
  readonly label: string;
  readonly name: string;
  readonly type?: HTMLInputTypeAttribute;
  /** Browser/password-manager hint, e.g. "email" or "current-password". */
  readonly autoComplete?: string;
  readonly placeholder?: string;
  readonly required?: boolean;
  readonly icon?: IconName;
  readonly trailing?: ReactNode;
  readonly labelAction?: ReactNode;
  readonly className?: string | undefined;
}

export function TextField({
  label,
  name,
  type = 'text',
  autoComplete,
  placeholder,
  required = false,
  icon,
  trailing,
  labelAction,
  className,
}: TextFieldProps) {
  const id = useId();
  return (
    <div className={cx(styles.field, className)}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {labelAction}
      </div>
      <div className={cx(styles.control, icon && styles.withIcon, trailing !== undefined && styles.withTrailing)}>
        {icon && <Icon name={icon} size={18} className={styles.icon} />}
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          className={styles.input}
        />
        {trailing !== undefined && <span className={styles.trailing}>{trailing}</span>}
      </div>
    </div>
  );
}
