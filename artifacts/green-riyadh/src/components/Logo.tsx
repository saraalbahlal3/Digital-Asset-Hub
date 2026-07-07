import { useId } from "react";
import { useAuth } from "@/contexts/AuthContext";

/**
 * Saudi date-palm logo inspired by the national heritage mark.
 * 9 sweeping fronds with jagged leaflets, crescent at crown base,
 * crossed garden trowels (planting tools) in gold below.
 */
export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  const { lang } = useAuth();

  const palmGreen   = light ? "#b8dfc4" : "#1e6b3c";
  const gold        = light ? "#e8cc7a" : "#c8962a";
  const cresColor   = light ? "rgba(255,255,255,0.97)" : "#f0f7f2";
  const textColor   = light ? "#ffffff" : "#0a3d1f";
  const subColor    = light ? "rgba(255,255,255,0.68)" : "#3a7a50";

  // Crown convergence point
  const cx = 100, cy = 108;

  // Single frond pointing UPWARD from (0,0) with 3 leaflet pairs per side.
  // Outer leaflets are more prominent to mimic date palm pinnae.
  const frond =
    "M0,0 " +
    "L-5,-9 L-14,-7 L-17,-20 L-12,-24 " +   // base → leaflet 1
    "L-18,-36 L-13,-40 " +                    // leaflet 2
    "L-16,-52 L-7,-57 " +                     // leaflet 3
    "L0,-65 " +                               // tip
    "L7,-57 L16,-52 " +                       // right leaflet 3
    "L13,-40 L18,-36 " +                      // right leaflet 2
    "L12,-24 L17,-20 L14,-7 L5,-9 Z";        // right leaflet 1 → base

  // 9 fronds: outer ones are longer (s > 1) and droop further down
  const fronds = [
    { a: -110, s: 1.30 },
    { a:  -80, s: 1.15 },
    { a:  -54, s: 1.04 },
    { a:  -27, s: 0.95 },
    { a:    0, s: 0.92 },
    { a:   27, s: 0.95 },
    { a:   54, s: 1.04 },
    { a:   80, s: 1.15 },
    { a:  110, s: 1.30 },
  ];

  // Crescent moon: outer circle (cx, cy+14) r=14 masked by inner circle (cx, cy+8) r=11
  // Inner is 6 units above outer → removes upper portion → horns point upward (traditional crescent ☽)
  const uid = useId();
  const maskId = `cm-${uid}`;

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width="56"
        height="66"
        viewBox="0 0 200 235"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <defs>
          {/* Crescent mask: white = show, black inner circle = hide */}
          <mask id={maskId}>
            <rect width="200" height="235" fill="white" />
            <circle cx={cx} cy={cy + 8} r={11} fill="black" />
          </mask>
        </defs>

        {/* ── PALM FRONDS ── */}
        {fronds.map((f, i) => (
          <path
            key={i}
            d={frond}
            fill={palmGreen}
            transform={`translate(${cx},${cy}) rotate(${f.a}) scale(1,${f.s})`}
          />
        ))}

        {/* ── CRESCENT MOON ── */}
        {/* Outer circle with inner circle masked out → crescent silhouette */}
        <circle
          cx={cx}
          cy={cy + 14}
          r={14}
          fill={cresColor}
          mask={`url(#${maskId})`}
        />

        {/* ── TRUNK STUB ── */}
        <path
          d={`M${cx - 5},${cy + 24} L${cx - 7},${cy + 37} L${cx + 7},${cy + 37} L${cx + 5},${cy + 24}Z`}
          fill={palmGreen}
        />

        {/* ── CROSSED GARDEN TROWELS (planting tools, gold) ── */}
        {/* Positioned at the base of the trunk */}
        <g transform={`translate(${cx},${cy + 40})`}>
          {/* Left trowel — rotated 34° CW (handle upper-left, blade lower-right) */}
          <g transform="rotate(34)">
            {/* Shaft */}
            <rect x="-2.8" y="-38" width="5.6" height="54" rx="2.4" fill={gold} />
            {/* Spade / blade */}
            <ellipse cx="0" cy="21" rx="8.5" ry="10.5" fill={gold} />
            {/* Pointed tip of blade */}
            <polygon points="0,33 -5.5,21 5.5,21" fill={gold} />
            {/* D-handle grip at top */}
            <rect x="-8" y="-44" width="16" height="7.5" rx="3.8" fill={gold} />
          </g>

          {/* Right trowel — mirror of left */}
          <g transform="rotate(-34)">
            <rect x="-2.8" y="-38" width="5.6" height="54" rx="2.4" fill={gold} />
            <ellipse cx="0" cy="21" rx="8.5" ry="10.5" fill={gold} />
            <polygon points="0,33 -5.5,21 5.5,21" fill={gold} />
            <rect x="-8" y="-44" width="16" height="7.5" rx="3.8" fill={gold} />
          </g>
        </g>
      </svg>

      {/* ── WORDMARK ── */}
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
