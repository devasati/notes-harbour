/**
 * TextField — a labelled text input, the base for every form field on the site.
 *
 * - The <label> is always visible and linked to the input (useId), so clicking the label focuses the field
 *   and screen readers read the label.
 * - `icon` shows a small icon inside the field on the left; `trailing` puts a control on the right
 *   (PasswordField uses it for the show/hide button).
 * - `labelAction` shows something on the label's line, right-aligned (e.g. "Forgot password?").
 * - `error` shows a message under the field in the error colour, marks the input invalid and links the message
 *   to it, so screen readers read it when the field is focused. `hint` is the same for a neutral tip.
 *   When both exist, the error replaces the hint.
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
  readonly defaultValue?: string;
  readonly icon?: IconName;
  readonly trailing?: ReactNode;
  readonly labelAction?: ReactNode;
  readonly error?: string | undefined;
  readonly hint?: string | undefined;
  readonly className?: string | undefined;
}

export function TextField({
  label,
  name,
  type = 'text',
  autoComplete,
  placeholder,
  required = false,
  defaultValue,
  icon,
  trailing,
  labelAction,
  error,
  hint,
  className,
}: TextFieldProps) {
  const id = useId();
  const messageId = `${id}-message`;
  const message = error ?? hint;
  return (
    <div className={cx(styles.field, className)}>
      <div className={styles.labelRow}>
        <label htmlFor={id} className={styles.label}>
          {label}
        </label>
        {labelAction}
      </div>
      <div
        className={cx(
          styles.control,
          icon && styles.withIcon,
          trailing !== undefined && styles.withTrailing,
          error && styles.invalid,
        )}
      >
        {icon && <Icon name={icon} size={18} className={styles.icon} />}
        <input
          id={id}
          name={name}
          type={type}
          autoComplete={autoComplete}
          placeholder={placeholder}
          required={required}
          defaultValue={defaultValue}
          aria-invalid={error ? true : undefined}
          aria-describedby={message ? messageId : undefined}
          className={styles.input}
        />
        {trailing !== undefined && <span className={styles.trailing}>{trailing}</span>}
      </div>
      {message && (
        <p id={messageId} className={error ? styles.error : styles.hint}>
          {error && <Icon name="alert" size={14} />}
          {message}
        </p>
      )}
    </div>
  );
}
