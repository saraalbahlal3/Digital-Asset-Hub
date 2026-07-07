import { useId } from "react";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Saudi date-palm heritage mark — deep forest green.
 * 9 fronds × 5 leaflet pairs each, prominent crescent, crossed trowels.
 */
export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  const { lang } = useAuth();
  const uid    = useId();
  const maskId = `cm-${uid}`;

  /* ── Palette ─────────────────────────────────────────── */
  const palmDark  = light ? "#8fc4a2" : "#0a3d1f";   // deepest frond fill (back layer)
  const palmMid   = light ? "#b8dfc4" : "#145a2c";   // main frond fill
  const gold      = light ? "#e8cc7a" : "#c8962a";
  const cres      = light ? "rgba(255,255,255,0.98)" : "#e8f4ec";
  const textColor = light ? "#ffffff" : "#0a3d1f";
  const subColor  = light ? "rgba(255,255,255,0.65)" : "#2d6040";

  /* ── Crown convergence ───────────────────────────────── */
  const cx = 100, cy = 105;

  /*
   * Single palm frond — 5 leaflet pairs, widest at pair 3 (mid-frond).
   * Points straight UP from (0,0). Length ≈ 80 units.
   * Pairs get shorter toward the tip, creating the natural tapering silhouette.
   *
   *   pair 1 (base) :  x ±16, depth notch  4
   *   pair 2        :  x ±21, depth notch  5
   *   pair 3 (mid)  :  x ±23, depth notch  5  ← widest
   *   pair 4        :  x ±20, depth notch  5
   *   pair 5 (tip)  :  x ±14, depth notch  4
   */
  const frond =
    "M0,0 " +
    // ── left side (base → tip) ──────────────────────
    "L-5,-7 L-14,-5 " +          // slope to first pair
    "L-16,-15 L-11,-20 " +       // pair 1 tip / notch
    "L-21,-30 L-14,-35 " +       // pair 2 tip / notch
    "L-23,-46 L-14,-51 " +       // pair 3 tip / notch  (widest)
    "L-20,-61 L-12,-66 " +       // pair 4 tip / notch
    "L-14,-73 L-6,-77 " +        // pair 5 tip / notch
    "L0,-82 " +                  // frond tip
    // ── right side (tip → base) ─────────────────────
    "L6,-77 L14,-73 " +          // pair 5
    "L12,-66 L20,-61 " +         // pair 4
    "L14,-51 L23,-46 " +         // pair 3
    "L14,-35 L21,-30 " +         // pair 2
    "L11,-20 L16,-15 " +         // pair 1
    "L14,-5 L5,-7 Z";            // slope → base

  /*
   * 9 fronds. Outer ones are 30 % longer (they droop naturally downward
   * when rotated past 90 °). Angles measured clockwise from 12 o'clock.
   */
  const fronds: { a: number; s: number }[] = [
    { a: -112, s: 1.30 },   // far-left  (droops down-left)
    { a:  -82, s: 1.16 },
    { a:  -56, s: 1.05 },
    { a:  -28, s: 0.96 },
    { a:    0, s: 0.92 },   // center (straight up)
    { a:   28, s: 0.96 },
    { a:   56, s: 1.05 },
    { a:   82, s: 1.16 },
    { a:  112, s: 1.30 },   // far-right (droops down-right)
  ];

  /* ── Crown collar radius (small disc where fronds converge) ─ */
  const collarR = 8;

  /* ── Crescent geometry ──────────────────────────────────────
   *  Outer circle: centre (cx, cy+collarR+10), r = 17
   *  Inner circle (mask): centre (cx, cy+collarR+2), r = 13
   *  Offset = 8 upward → inner removes top portion → horns face up ☽
   */
  const oy = cy + collarR + 10;   // outer circle y-centre
  const iy = cy + collarR + 2;    // inner (mask) circle y-centre

  /* ── Trunk base (below crescent) ─────────────────────────── */
  const trunkTop = oy + 17 + 2;   // just below bottom of outer crescent circle
  const trunkBot = trunkTop + 16;

  /* ── Crossed trowel origin ───────────────────────────────── */
  const trowelY = trunkBot + 4;

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="58"
        height="70"
        viewBox="0 0 200 248"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          <mask id={maskId}>
            <rect width="200" height="248" fill="white" />
            <circle cx={cx} cy={iy} r={13} fill="black" />
          </mask>
        </defs>

        {/* ══ PALM FRONDS (back layer — slightly darker) ══ */}
        {fronds.map((f, i) => (
          <path
            key={`b${i}`}
            d={frond}
            fill={palmDark}
            transform={`translate(${cx},${cy}) rotate(${f.a}) scale(0.96,${f.s * 0.98})`}
          />
        ))}

        {/* ══ PALM FRONDS (main fill) ══ */}
        {fronds.map((f, i) => (
          <path
            key={`m${i}`}
            d={frond}
            fill={palmMid}
            transform={`translate(${cx},${cy}) rotate(${f.a}) scale(1,${f.s})`}
          />
        ))}

        {/* ══ CROWN COLLAR (disc where all fronds meet) ══ */}
        <circle cx={cx} cy={cy} r={collarR} fill={palmDark} />

        {/* ══ CRESCENT MOON ══ */}
        <circle cx={cx} cy={oy} r={17} fill={cres} mask={`url(#${maskId})`} />

        {/* ══ TRUNK ══ */}
        <path
          d={`M${cx - 6},${trunkTop} L${cx - 8},${trunkBot} L${cx + 8},${trunkBot} L${cx + 6},${trunkTop}Z`}
          fill={palmDark}
        />

        {/* ══ CROSSED GARDEN TROWELS (gold) ══ */}
        <g transform={`translate(${cx},${trowelY})`}>
          {/* Left trowel — shaft angled 33° from vertical */}
          <g transform="rotate(33)">
            <rect x="-3" y="-40" width="6" height="56" rx="2.5" fill={gold} />
            {/* spade blade */}
            <ellipse cx="0" cy="22" rx="9" ry="11" fill={gold} />
            <polygon points="0,35 -6,22 6,22" fill={gold} />
            {/* D-grip handle */}
            <rect x="-9" y="-47" width="18" height="9" rx="4.5" fill={gold} />
          </g>
          {/* Right trowel — mirror */}
          <g transform="rotate(-33)">
            <rect x="-3" y="-40" width="6" height="56" rx="2.5" fill={gold} />
            <ellipse cx="0" cy="22" rx="9" ry="11" fill={gold} />
            <polygon points="0,35 -6,22 6,22" fill={gold} />
            <rect x="-9" y="-47" width="18" height="9" rx="4.5" fill={gold} />
          </g>
        </g>
      </svg>

      {/* ══ WORDMARK ══ */}
      <div className="flex flex-col leading-none">
        <span
          className="font-display font-bold"
          style={{ fontSize: 17, color: textColor, letterSpacing: "0.02em" }}
        >
          {lang === "ar" ? "الرياض الخضراء" : "Green Riyadh"}
        </span>
        <span
          className="font-sans font-medium uppercase"
          style={{ fontSize: 7.5, color: subColor, letterSpacing: "0.2em", marginTop: 2 }}
        >
          {lang === "ar" ? "مبادرة خضراء" : "Green Initiative"}
        </span>
      </div>
    </div>
  );
}
