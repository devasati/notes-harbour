/** Feature drawing: the Markdown editor — a toolbar, a heading, text, a code line and a callout. */
import a from '../art.module.css';

export function NotesArt() {
  return (
    <svg className={a.svg} viewBox="0 0 320 200" aria-hidden="true">
      <rect x="20" y="18" width="280" height="182" rx="14" className={a.fSurface} />
      {/* toolbar: B, I, H and list buttons */}
      <rect x="20" y="18" width="280" height="30" rx="14" className={a.fRaised} />
      {['B', 'I', 'H', '≡', '</>'].map((label, i) => (
        <text key={label} x={38 + i * 30} y="38" fontSize="12" className={`${a.tSans} ${a.fMuted}`}>
          {label}
        </text>
      ))}
      <text x="36" y="74" fontSize="16" className={`${a.tSans} ${a.fText}`}>
        # Kinematics
      </text>
      <rect x="36" y="86" width="190" height="6" rx="3" className={a.fFaint} />
      <rect x="36" y="98" width="150" height="6" rx="3" className={a.fFaint} />
      {/* code block */}
      <rect x="36" y="114" width="150" height="26" rx="6" className={a.fRaised} />
      <text x="46" y="131" fontSize="11" className={`${a.tMono} ${a.fText}`}>
        v = u + at
      </text>
      {/* callout with olive edge */}
      <rect x="198" y="114" width="86" height="58" rx="8" className={a.fTint} />
      <rect x="198" y="114" width="3.5" height="58" rx="1.75" className={a.fAccent} />
      <rect x="208" y="126" width="60" height="5" rx="2.5" className={a.fFaint} />
      <rect x="208" y="137" width="48" height="5" rx="2.5" className={a.fFaint} />
      <rect x="208" y="148" width="56" height="5" rx="2.5" className={a.fFaint} />
      <rect x="36" y="152" width="130" height="6" rx="3" className={a.fFaint} />
      <rect x="36" y="164" width="104" height="6" rx="3" className={a.fFaint} />
    </svg>
  );
}
