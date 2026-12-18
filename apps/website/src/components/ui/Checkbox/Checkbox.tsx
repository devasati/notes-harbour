/**
 * Checkbox — a real <input type="checkbox"> (so keyboard, forms and screen readers work as normal),
 * visually replaced by a rounded box with a tick in brand colours.
 */
import { useId } from 'react';

import { Icon } from '../Icon';
import styles from './Checkbox.module.css';

interface CheckboxProps {
  readonly label: string;
  readonly name: string;
}

export function Checkbox({ label, name }: CheckboxProps) {
  const id = useId();
  return (
    <label htmlFor={id} className={styles.checkbox}>
      {/* The real input is visually hidden but still focusable; the styled box below follows its state. */}
      <input id={id} name={name} type="checkbox" className={styles.input} />
      <span className={styles.box} aria-hidden="true">
        <Icon name="check" size={14} />
      </span>
      {label}
    </label>
  );
}
