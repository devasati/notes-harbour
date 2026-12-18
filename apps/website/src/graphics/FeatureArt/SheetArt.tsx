/** Feature drawing: an A4 lined sheet with a margin line, handwriting strokes and a small sketch. */
import a from '../art.module.css';

export function SheetArt() {
  const lines = [62, 82, 102, 122, 142, 162, 182];
  return (
    <svg className={a.svg} viewBox="0 0 320 200" aria-hidden="true">
      {/* a second page peeking behind, for depth */}
      <rect x="96" y="22" width="150" height="190" rx="6" transform="rotate(5 171 117)" className={a.fRaised} />
      <rect x="84" y="18" width="150" height="196" rx="6" className={a.fSurface} />
      {lines.map((y) => (
        <line key={y} x1="84" x2="234" y1={y} y2={y} strokeWidth="1" className={a.sBorder} />
      ))}
      <line x1="108" x2="108" y1="18" y2="214" strokeWidth="1.2" className={a.sRed} opacity="0.6" />
      {/* "handwriting" — wavy strokes sitting on the lines */}
      {[58, 78, 98, 118].map((y, i) => (
        <path
          key={y}
          d={`M116 ${y} q 6 -8 12 0 t 12 0 t 12 0 t 12 0 t 12 0 ${i % 2 ? 't 12 0 t 12 0' : 't 12 0 t 12 0 t 12 0 t 12 0'}`}
          strokeWidth="1.6"
          strokeLinecap="round"
          className={`${a.fNone} ${a.sInk}`}
        />
      ))}
      {/* small triangle diagram */}
      <path d="M130 176 l28 -34 l28 34 z" strokeWidth="1.8" className={`${a.fNone} ${a.sBlue}`} />
      <text x="194" y="170" fontSize="12" className={`${a.tHand} ${a.fText}`}>
        30°
      </text>
    </svg>
  );
}
