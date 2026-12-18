/** Feature drawing: a laptop holding the notes locally, with a lock shield and an "offline" sign. */
import a from '../art.module.css';

export function LockArt() {
  return (
    <svg className={a.svg} viewBox="0 0 320 200" aria-hidden="true">
      {/* laptop */}
      <rect x="70" y="40" width="180" height="114" rx="10" className={a.fSurface} />
      <rect x="80" y="50" width="160" height="94" rx="4" className={a.fTint} />
      <path d="M50 160 h220 l-12 14 h-196 z" className={a.fRaised} />
      {/* files on screen */}
      {[0, 1, 2].map((i) => (
        <g key={i}>
          <rect x={96 + i * 22} y={66 + i * 6} width="40" height="50" rx="4" className={a.fSurface} />
          <rect x={102 + i * 22} y={78 + i * 6} width="26" height="4" rx="2" className={a.fFaint} />
          <rect x={102 + i * 22} y={86 + i * 6} width="20" height="4" rx="2" className={a.fFaint} />
        </g>
      ))}
      {/* shield with lock */}
      <path d="M210 72 l28 10 v22 c0 18 -12 28 -28 34 c-16 -6 -28 -16 -28 -34 v-22 z" className={a.fPrimary} />
      <rect x="200" y="98" width="20" height="16" rx="3" className={a.fOnPrimary} />
      <path d="M204 98 v-5 a6 6 0 0 1 12 0 v5" strokeWidth="2.4" className={`${a.fNone} ${a.sOnPrimary}`} />
      {/* offline: wifi with a slash */}
      <g transform="translate(248 26)" strokeWidth="2.2" strokeLinecap="round">
        <path d="M0 10 a22 22 0 0 1 30 0" className={`${a.fNone} ${a.sMuted}`} />
        <path d="M6 16 a13 13 0 0 1 18 0" className={`${a.fNone} ${a.sMuted}`} />
        <circle cx="15" cy="22" r="2" className={a.fMuted} />
        <path d="M2 2 l26 24" className={a.sRed} />
      </g>
    </svg>
  );
}
