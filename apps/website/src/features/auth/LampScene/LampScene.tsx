/**
 * LampScene — the Create account page's "study room at night": a brass reading lamp with a pull cord.
 * Inspired by the owner's lamp-login concept, redrawn in Notes Harbour colours.
 *
 * Pulling the cord (see useLampCord) switches the light on: halo, a cone of warm light, a glow on the
 * floor, an ambient room glow and floating dust specks — and the form card (children) slides into the light.
 * While the lamp is off the card is `inert`: hidden from screen readers and not reachable by keyboard.
 *
 * The scene is dark in both themes: it's marked data-theme-scope="dark", so the shared dark palette from
 * tokens.css applies inside it and the form fields automatically use their dark-mode colours.
 */
import type { ReactNode } from 'react';

import { createAccount } from '../../../content/auth';
import { cx } from '../../../lib/cx';
import styles from './LampScene.module.css';
import { Particles } from './Particles';
import { REST_CORD_LENGTH, useLampCord } from './useLampCord';

export function LampScene({ children }: { readonly children: ReactNode }) {
  const { lit, offset, dragging, knobHandlers } = useLampCord();
  const label = lit ? createAccount.lamp.turnOff : createAccount.lamp.turnOn;

  return (
    // data-theme-scope="dark": this room is always dark, so the shared dark palette applies inside it.
    <div className={cx(styles.stage, lit && styles.lit)} data-theme-scope="dark">
      <div className={styles.ambient} aria-hidden="true" />
      {lit && <Particles />}

      <div className={styles.fixturePanel}>
        <div className={styles.fixture}>
          <div className={styles.halo} aria-hidden="true" />
          <div className={styles.shade} aria-hidden="true" />
          <div className={styles.beam} aria-hidden="true" />
          <div className={styles.pole} aria-hidden="true" />
          <div className={styles.pedestal} aria-hidden="true" />
          <div className={styles.floor} aria-hidden="true" />

          {/* The cord is a line from the shade to wherever the knob is now. */}
          <svg className={styles.cord} aria-hidden="true">
            <path d={`M 0 0 L ${offset.x} ${REST_CORD_LENGTH + offset.y}`} />
          </svg>
          <button
            type="button"
            className={cx(styles.knob, dragging && styles.dragging)}
            style={{ transform: `translate(${offset.x}px, ${offset.y}px)` }}
            aria-label={label}
            title={label}
            aria-pressed={lit}
            {...knobHandlers}
          />
        </div>
        <p className={styles.hint} aria-hidden={lit}>
          {createAccount.lamp.hint}
        </p>
      </div>

      <div className={styles.cardPanel} inert={!lit}>
        {children}
      </div>
    </div>
  );
}
