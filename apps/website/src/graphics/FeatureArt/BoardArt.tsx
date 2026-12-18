/** Feature drawing (tall tile): a whiteboard with a small flowchart, a sticky note and freehand pen strokes. */
import a from '../art.module.css';

export function BoardArt() {
  return (
    <svg className={a.svg} viewBox="0 0 320 380" aria-hidden="true">
      <defs>
        <pattern id="board-dots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.2" className={a.fFaint} />
        </pattern>
        <marker id="board-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" className={a.fText} />
        </marker>
      </defs>
      <rect x="16" y="16" width="288" height="348" rx="16" className={a.fSurface} />
      <rect x="16" y="16" width="288" height="348" rx="16" fill="url(#board-dots)" />

      {/* flowchart: Question → Research → Answer */}
      <rect x="40" y="44" width="98" height="44" rx="10" strokeWidth="2.4" className={`${a.fNone} ${a.sBlue}`} />
      <text x="89" y="71" textAnchor="middle" fontSize="14" className={`${a.tHand} ${a.fText}`}>
        Question
      </text>
      <path d="M138 66 H176" strokeWidth="2" markerEnd="url(#board-arrow)" className={`${a.fNone} ${a.sInk}`} />
      <rect x="180" y="44" width="100" height="44" rx="22" strokeWidth="2.4" className={`${a.fNone} ${a.sGreen}`} />
      <text x="230" y="71" textAnchor="middle" fontSize="14" className={`${a.tHand} ${a.fText}`}>
        Research
      </text>
      <path d="M230 88 V130" strokeWidth="2" markerEnd="url(#board-arrow)" className={`${a.fNone} ${a.sInk}`} />
      <path d="M230 134 l46 30 l-46 30 l-46 -30 z" strokeWidth="2.4" className={`${a.fNone} ${a.sOrange}`} />
      <text x="230" y="169" textAnchor="middle" fontSize="13" className={`${a.tHand} ${a.fText}`}>
        Answer?
      </text>

      {/* sticky note */}
      <g transform="rotate(-5 92 190)">
        <rect x="42" y="150" width="104" height="84" rx="4" className={a.fYellowSoft} />
        <text x="54" y="178" fontSize="13" className={`${a.tHand} ${a.fText}`}>
          Revise
        </text>
        <text x="54" y="198" fontSize="13" className={`${a.tHand} ${a.fText}`}>
          chapter 3
        </text>
        <text x="54" y="220" fontSize="13" className={`${a.tHand} ${a.fText}`}>
          by Friday ✓
        </text>
      </g>

      {/* pen strokes: underline swoosh and a spiral doodle */}
      <path
        d="M44 290 C 90 262, 140 318, 190 286 S 270 270, 282 296"
        strokeWidth="3"
        strokeLinecap="round"
        className={`${a.fNone} ${a.sViolet}`}
      />
      <path
        d="M70 336 q 20 -18 40 0 t 40 0 t 40 0 t 40 0"
        strokeWidth="2.6"
        strokeLinecap="round"
        className={`${a.fNone} ${a.sSky}`}
      />
      <circle cx="262" cy="232" r="16" strokeWidth="2.4" className={`${a.fNone} ${a.sPink}`} />
      <path d="M254 232 l6 6 l11 -12" strokeWidth="2.4" strokeLinecap="round" className={`${a.fNone} ${a.sPink}`} />
    </svg>
  );
}
