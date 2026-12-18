/**
 * AppMockup — an illustration of the Notes Harbour window for the hero (not a screenshot of a real app yet).
 *
 * Layout inside the 640×420 drawing:
 *   title bar (top) · subjects sidebar (left) · a note page (middle) · a whiteboard sketch (right)
 * All colours come from art.module.css classes, so it follows light/dark mode.
 * Rendered directly in the Hero (not lazy), so it is part of the pre-rendered HTML and shows instantly.
 */
import { frame } from '../content/nav';
import a from './art.module.css';

const SUBJECTS = [
  { name: 'Physics', dot: a.fBlue, active: true },
  { name: 'Maths', dot: a.fGreen, active: false },
  { name: 'History', dot: a.fOrange, active: false },
  { name: 'Chemistry', dot: a.fViolet, active: false },
] as const;

export default function AppMockup() {
  return (
    <svg className={a.svg} viewBox="0 0 640 420" role="img" aria-label={frame.a11y.appIllustration}>
      <defs>
        {/* dotted grid used as the whiteboard background */}
        <pattern id="mock-dots" width="14" height="14" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.1" className={a.fFaint} />
        </pattern>
        <marker id="mock-arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
          <path d="M0 0 L10 5 L0 10 z" className={a.fText} />
        </marker>
        <clipPath id="mock-window">
          <rect width="640" height="420" rx="18" />
        </clipPath>
      </defs>

      <g clipPath="url(#mock-window)">
        {/* window + title bar */}
        <rect width="640" height="420" className={a.fSurface} />
        <rect width="640" height="40" className={a.fRaised} />
        <circle cx="22" cy="20" r="5.5" className={a.fRed} />
        <circle cx="40" cy="20" r="5.5" className={a.fYellow} />
        <circle cx="58" cy="20" r="5.5" className={a.fGreen} />
        <rect x="230" y="11" width="180" height="18" rx="9" className={a.fSurface} />
        <text x="320" y="24" textAnchor="middle" fontSize="10" className={`${a.tSans} ${a.fMuted}`}>
          Search all notes…
        </text>

        {/* sidebar: subjects */}
        <rect y="40" width="150" height="380" className={a.fTint} />
        <text x="18" y="68" fontSize="9" letterSpacing="1.2" className={`${a.tSans} ${a.fMuted}`}>
          SUBJECTS
        </text>
        {SUBJECTS.map((subject, i) => {
          const y = 82 + i * 30;
          return (
            <g key={subject.name}>
              {subject.active && <rect x="10" y={y} width="130" height="24" rx="7" className={a.fSurface} />}
              <circle cx="24" cy={y + 12} r="4.5" className={subject.dot} />
              <text x="36" y={y + 16} fontSize="11.5" className={`${a.tSans} ${subject.active ? a.fText : a.fMuted}`}>
                {subject.name}
              </text>
            </g>
          );
        })}
        <text x="18" y="232" fontSize="9" letterSpacing="1.2" className={`${a.tSans} ${a.fMuted}`}>
          PAGES
        </text>
        {[248, 268, 288, 308].map((y, i) => (
          <rect key={y} x="18" y={y} width={[96, 80, 104, 70][i]} height="7" rx="3.5" className={a.fFaint} />
        ))}

        {/* note page */}
        <text x="176" y="80" fontSize="20" className={`${a.tSans} ${a.fText}`}>
          Wave motion
        </text>
        <rect x="176" y="92" width="44" height="14" rx="7" className={a.fAccentSoft} />
        <rect x="226" y="92" width="58" height="14" rx="7" className={a.fRaised} />
        {[122, 136, 150, 164].map((y, i) => (
          <rect key={y} x="176" y={y} width={[210, 196, 220, 150][i]} height="6" rx="3" className={a.fFaint} />
        ))}
        {/* callout */}
        <rect x="176" y="184" width="224" height="54" rx="10" className={a.fTint} />
        <rect x="176" y="184" width="4" height="54" rx="2" className={a.fAccent} />
        <text x="190" y="204" fontSize="11" className={`${a.tSans} ${a.fText}`}>
          Key idea
        </text>
        <rect x="190" y="214" width="170" height="6" rx="3" className={a.fFaint} />
        <rect x="190" y="225" width="130" height="6" rx="3" className={a.fFaint} />
        {/* formula */}
        <rect x="176" y="252" width="224" height="34" rx="8" className={a.fRaised} />
        <text x="190" y="274" fontSize="13" className={`${a.tMono} ${a.fText}`}>
          v = f × λ
        </text>
        {/* checklist */}
        {[306, 328, 350].map((y, i) => (
          <g key={y}>
            <rect x="176" y={y} width="13" height="13" rx="3.5" className={i < 2 ? a.fPrimary : a.fRaised} />
            {i < 2 && (
              <path
                d={`M179 ${y + 6.5} l3 3 l5 -6`}
                strokeWidth="1.8"
                strokeLinecap="round"
                className={`${a.fNone} ${a.sOnPrimary}`}
              />
            )}
            <rect x="198" y={y + 3.5} width={[150, 120, 170][i]} height="6" rx="3" className={a.fFaint} />
          </g>
        ))}

        {/* whiteboard */}
        <rect x="420" y="56" width="204" height="348" rx="12" className={a.fBg} />
        <rect x="420" y="56" width="204" height="348" rx="12" fill="url(#mock-dots)" />
        <rect x="438" y="84" width="70" height="40" rx="8" strokeWidth="2.2" className={`${a.fNone} ${a.sBlue}`} />
        <text x="473" y="109" textAnchor="middle" fontSize="12" className={`${a.tHand} ${a.fText}`}>
          Source
        </text>
        <ellipse cx="578" cy="104" rx="34" ry="22" strokeWidth="2.2" className={`${a.fNone} ${a.sGreen}`} />
        <text x="578" y="108" textAnchor="middle" fontSize="12" className={`${a.tHand} ${a.fText}`}>
          Ear
        </text>
        <path d="M510 104 H540" strokeWidth="2" markerEnd="url(#mock-arrow)" className={`${a.fNone} ${a.sInk}`} />
        {/* sine wave with wavelength label */}
        <path
          d="M438 200 q 18 -40 36 0 t 36 0 t 36 0 t 36 0 t 36 0"
          strokeWidth="2.6"
          strokeLinecap="round"
          className={`${a.fNone} ${a.sViolet}`}
        />
        <path d="M456 236 H492" strokeWidth="1.6" markerEnd="url(#mock-arrow)" className={`${a.fNone} ${a.sInk}`} />
        <text x="470" y="256" fontSize="15" className={`${a.tHand} ${a.fText}`}>
          λ
        </text>
        {/* circled reminder */}
        <ellipse
          cx="528"
          cy="322"
          rx="70"
          ry="30"
          strokeWidth="2.2"
          transform="rotate(-4 528 322)"
          className={`${a.fNone} ${a.sOrange}`}
        />
        <text x="528" y="327" textAnchor="middle" fontSize="14" className={`${a.tHand} ${a.fText}`}>
          exam tip!
        </text>
      </g>
      <rect x="0.5" y="0.5" width="639" height="419" rx="18" strokeWidth="1" className={`${a.fNone} ${a.sBorder}`} />
    </svg>
  );
}
