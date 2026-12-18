/**
 * PasswordField — a TextField for passwords with an eye button to show or hide what was typed.
 * The button's label changes ("Show password" / "Hide password") so screen-reader users know what it does,
 * and aria-pressed tells them whether the password is currently visible.
 */
import { useState } from 'react';

import { Icon } from '../Icon';
import { TextField, type TextFieldProps } from '../TextField';
import styles from './PasswordField.module.css';

interface PasswordFieldProps extends Omit<TextFieldProps, 'type' | 'trailing'> {
  readonly showLabel: string;
  readonly hideLabel: string;
}

export function PasswordField({ showLabel, hideLabel, ...field }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);
  const label = visible ? hideLabel : showLabel;

  return (
    <TextField
      {...field}
      type={visible ? 'text' : 'password'}
      trailing={
        <button
          type="button"
          className={styles.eye}
          aria-label={label}
          title={label}
          aria-pressed={visible}
          onClick={() => setVisible((value) => !value)}
        >
          {/* key replays the small fade when the icon changes */}
          <span key={String(visible)} className={styles.icon}>
            <Icon name={visible ? 'eyeOff' : 'eye'} size={18} />
          </span>
        </button>
      }
    />
  );
}
