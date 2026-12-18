/** Feature drawing (coming soon): a question about your notes and an answer drafting itself, with sparkles. */
import a from '../art.module.css';

export function AiArt() {
  return (
    <svg className={a.svg} viewBox="0 0 320 200" aria-hidden="true">
      {/* question bubble (right) */}
      <rect x="120" y="26" width="170" height="38" rx="19" className={a.fPrimary} />
      <text x="138" y="50" fontSize="12" className={`${a.tSans} ${a.fOnPrimary}`}>
        Summarise chapter 4
      </text>
      {/* answer bubble (left), dashed because the feature is coming soon */}
      <rect
        x="30"
        y="80"
        width="210"
        height="92"
        rx="16"
        strokeWidth="1.6"
        strokeDasharray="5 5"
        className={`${a.fSurface} ${a.sStrong}`}
      />
      {[100, 116, 132, 148].map((y, i) => (
        <rect key={y} x="48" y={y} width={[160, 140, 172, 96][i]} height="7" rx="3.5" className={a.fFaint} />
      ))}
      {/* sparkles */}
      <path d="M266 110 l5 13 l13 5 l-13 5 l-5 13 l-5 -13 l-13 -5 l13 -5 z" className={a.fAccent} />
      <path d="M288 160 l3 7 l7 3 l-7 3 l-3 7 l-3 -7 l-7 -3 l7 -3 z" className={a.fSage} />
    </svg>
  );
}
