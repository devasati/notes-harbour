/** Feature drawing: a search box with instant results, matches highlighted and one result bookmarked. */
import a from '../art.module.css';

const RESULTS = [
  { title: 'Biology › Cells', bookmarked: true },
  { title: 'Biology › Plants', bookmarked: false },
  { title: 'Chemistry › Solutions', bookmarked: false },
];

export function SearchArt() {
  return (
    <svg className={a.svg} viewBox="0 0 320 200" aria-hidden="true">
      {/* search box */}
      <rect x="36" y="22" width="248" height="36" rx="18" strokeWidth="1.5" className={`${a.fSurface} ${a.sStrong}`} />
      <circle cx="58" cy="40" r="7" strokeWidth="2" className={`${a.fNone} ${a.sMuted}`} />
      <path d="M63 45 l6 6" strokeWidth="2" strokeLinecap="round" className={a.sMuted} />
      <text x="78" y="45" fontSize="13" className={`${a.tSans} ${a.fText}`}>
        osmosis
      </text>
      <rect x="132" y="32" width="1.6" height="16" className={a.fText} />

      {/* results */}
      <rect x="36" y="68" width="248" height="120" rx="14" className={a.fSurface} />
      {RESULTS.map((result, i) => {
        const y = 80 + i * 36;
        return (
          <g key={result.title}>
            {i === 0 && <rect x="44" y={y - 4} width="232" height="34" rx="9" className={a.fTint} />}
            <text x="56" y={y + 11} fontSize="11" className={`${a.tSans} ${a.fText}`}>
              {result.title}
            </text>
            {/* matched word, highlighted */}
            <rect x="56" y={y + 16} width="42" height="9" rx="2" className={a.fYellowSoft} />
            <rect x="102" y={y + 18} width={[110, 90, 120][i]} height="5" rx="2.5" className={a.fFaint} />
            {result.bookmarked && <path d={`M258 ${y + 2} h12 v18 l-6 -5 l-6 5 z`} className={a.fAccent} />}
          </g>
        );
      })}
    </svg>
  );
}
