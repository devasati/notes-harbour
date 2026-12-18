/** Feature drawing: a PDF page with a yellow highlight, a red pen circle and a margin note. */
import a from '../art.module.css';

export function PdfArt() {
  return (
    <svg className={a.svg} viewBox="0 0 320 200" aria-hidden="true">
      <rect x="70" y="16" width="160" height="200" rx="8" className={a.fSurface} />
      {/* PDF tag */}
      <rect x="84" y="30" width="34" height="16" rx="4" className={a.fRed} />
      <text x="101" y="42" textAnchor="middle" fontSize="9" className={`${a.tSans} ${a.fOnPrimary}`}>
        PDF
      </text>
      {[60, 74, 88, 102, 116, 130, 144, 158].map((y, i) => (
        <rect
          key={y}
          x="84"
          y={y}
          width={[132, 120, 128, 96, 130, 110, 124, 80][i]}
          height="6"
          rx="3"
          className={a.fFaint}
        />
      ))}
      {/* highlight over one line */}
      <rect x="80" y="83" width="136" height="14" rx="3" className={a.fYellowSoft} />
      {/* pen circle around a word */}
      <ellipse
        cx="150"
        cy="133"
        rx="40"
        ry="13"
        strokeWidth="2.2"
        transform="rotate(-3 150 133)"
        className={`${a.fNone} ${a.sRed}`}
      />
      {/* margin note bubble */}
      <path d="M196 133 C 220 133, 226 120, 238 112" strokeWidth="1.6" className={`${a.fNone} ${a.sRed}`} />
      <rect x="236" y="88" width="74" height="40" rx="10" className={a.fTint} />
      <text x="246" y="113" fontSize="12" className={`${a.tHand} ${a.fText}`}>
        key term!
      </text>
    </svg>
  );
}
