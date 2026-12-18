/**
 * Ship — a small sailboat on waves, drawn for the brand panel next to "Where your learning lives."
 * (a nod to the "harbour" in Notes Harbour). Cream/sage lines with an olive sail; uses the fixed
 * --brand-* colours because the panel is deep brown in both themes.
 *
 * Colours are set with `style` (CSS), not SVG attributes: CSS variables are only reliable in CSS.
 * Decorative only. The bobbing animation is in the parent's CSS (`className`).
 */
import type { CSSProperties } from 'react';

const CREAM: CSSProperties = { stroke: 'var(--brand-cream)' };
const SAGE: CSSProperties = { stroke: 'var(--brand-sage)' };
const PENNANT: CSSProperties = { fill: 'var(--brand-olive)', stroke: 'var(--brand-olive)' };
const MAIN_SAIL: CSSProperties = { fill: 'var(--brand-olive)', stroke: 'var(--brand-sage)' };
const FORE_SAIL: CSSProperties = { fill: 'rgb(var(--brand-sage-rgb) / 0.18)', stroke: 'var(--brand-sage)' };
const HULL: CSSProperties = { fill: 'rgb(var(--brand-cream-rgb) / 0.12)', stroke: 'var(--brand-cream)' };

interface ShipProps {
  readonly className?: string | undefined;
}

export function Ship({ className }: ShipProps) {
  return (
    <svg
      className={className}
      viewBox="0 0 120 100"
      width="120"
      height="100"
      fill="none"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {/* mast + pennant */}
      <path d="M58 14 V66" style={CREAM} strokeWidth="2.5" />
      <path d="M58 14 L72 18 L58 22" style={PENNANT} strokeWidth="1.5" />
      {/* main sail (olive) and fore sail (light sage) */}
      <path d="M61 26 Q86 44 88 62 L61 62 Z" style={MAIN_SAIL} strokeWidth="2" />
      <path d="M55 30 Q38 46 36 62 L55 62 Z" style={FORE_SAIL} strokeWidth="2" />
      {/* hull */}
      <path d="M26 68 H96 Q92 80 82 82 H40 Q30 80 26 68 Z" style={HULL} strokeWidth="2.5" />
      {/* waves */}
      <path d="M8 90 q8 -6 16 0 t16 0 t16 0 t16 0 t16 0 t16 0 t16 0" style={SAGE} strokeWidth="2" opacity="0.8" />
      <path d="M22 97 q8 -5 16 0 t16 0 t16 0 t16 0 t16 0" style={SAGE} strokeWidth="1.6" opacity="0.45" />
    </svg>
  );
}
