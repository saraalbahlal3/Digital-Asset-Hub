import { useId } from "react";
import { cn } from "@/lib/utils";

/**
 * Standalone palm-tree mark — same geometry as Logo.tsx but
 * sized for badge cards. Earned = full colour + glow ring.
 * Locked = muted greyscale. Grade (1-8) shifts the accent
 * subtly so each tier feels distinct.
 */

const GRADE_ACCENTS = [
  "#c8962a", // 1 — gold
  "#a8b84b", // 2 — olive
  "#4caf7d", // 3 — mid-green
  "#2e9e6b", // 4 — teal-green
  "#1e7a8c", // 5 — teal
  "#3a5fbf", // 6 — sapphire
  "#7b3fbf", // 7 — violet
  "#bf3f5e", // 8 — deep rose (legendary)
];

interface BadgeMarkProps {
  earned?: boolean;
  grade?: number;   // 1-8
  size?: number;    // rendered px width/height
}

export function BadgeMark({ earned = false, grade = 1, size = 96 }: BadgeMarkProps) {
  const uid    = useId();
  const maskId = `bm-${uid}`;

  const accent = GRADE_ACCENTS[Math.min(grade - 1, 7)];

  const palmDark = earned ? "#0a3d1f" : "#9aada0";
  const palmMid  = earned ? "#145a2c" : "#b0c0b8";
  const cres     = earned ? "#e8f4ec" : "#d0dbd5";
  const gold     = earned ? accent    : "#b8c4be";

  const cx = 100, cy = 105;

  const frond =
    "M0,0 " +
    "L-5,-7 L-14,-5 " +
    "L-16,-15 L-11,-20 " +
    "L-21,-30 L-14,-35 " +
    "L-23,-46 L-14,-51 " +
    "L-20,-61 L-12,-66 " +
    "L-14,-73 L-6,-77 " +
    "L0,-82 " +
    "L6,-77 L14,-73 " +
    "L12,-66 L20,-61 " +
    "L14,-51 L23,-46 " +
    "L14,-35 L21,-30 " +
    "L11,-20 L16,-15 " +
    "L14,-5 L5,-7 Z";

  const fronds = [
    { a: -112, s: 1.30 },
    { a:  -82, s: 1.16 },
    { a:  -56, s: 1.05 },
    { a:  -28, s: 0.96 },
    { a:    0, s: 0.92 },
    { a:   28, s: 0.96 },
    { a:   56, s: 1.05 },
    { a:   82, s: 1.16 },
    { a:  112, s: 1.30 },
  ];

  const collarR  = 8;
  const oy       = cy + collarR + 10;
  const iy       = cy + collarR + 2;
  const trunkTop = oy + 17 + 2;
  const trunkBot = trunkTop + 16;
  const trowelY  = trunkBot + 4;

  return (
    <div
      className={cn("relative flex items-center justify-center select-none")}
      style={{ width: size, height: size }}
    >
      {/* glow ring for earned badges */}
      {earned && (
        <div
          className="absolute inset-0 rounded-full blur-2xl opacity-30 pointer-events-none"
          style={{ background: accent }}
        />
      )}

      <svg
        width={size}
        height={size}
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

        {/* fronds — back layer */}
        {fronds.map((f, i) => (
          <path
            key={`b${i}`}
            d={frond}
            fill={palmDark}
            transform={`translate(${cx},${cy}) rotate(${f.a}) scale(0.96,${f.s * 0.98})`}
          />
        ))}

        {/* fronds — main layer */}
        {fronds.map((f, i) => (
          <path
            key={`m${i}`}
            d={frond}
            fill={palmMid}
            transform={`translate(${cx},${cy}) rotate(${f.a}) scale(1,${f.s})`}
          />
        ))}

        {/* crown collar */}
        <circle cx={cx} cy={cy} r={collarR} fill={palmDark} />

        {/* crescent */}
        <circle cx={cx} cy={oy} r={17} fill={cres} mask={`url(#${maskId})`} />

        {/* trunk */}
        <path
          d={`M${cx-6},${trunkTop} L${cx-8},${trunkBot} L${cx+8},${trunkBot} L${cx+6},${trunkTop}Z`}
          fill={palmDark}
        />

        {/* crossed trowels */}
        <g transform={`translate(${cx},${trowelY})`}>
          <g transform="rotate(33)">
            <rect x="-3" y="-40" width="6" height="56" rx="2.5" fill={gold} />
            <ellipse cx="0" cy="22" rx="9" ry="11" fill={gold} />
            <polygon points="0,35 -6,22 6,22" fill={gold} />
            <rect x="-9" y="-47" width="18" height="9" rx="4.5" fill={gold} />
          </g>
          <g transform="rotate(-33)">
            <rect x="-3" y="-40" width="6" height="56" rx="2.5" fill={gold} />
            <ellipse cx="0" cy="22" rx="9" ry="11" fill={gold} />
            <polygon points="0,35 -6,22 6,22" fill={gold} />
            <rect x="-9" y="-47" width="18" height="9" rx="4.5" fill={gold} />
          </g>
        </g>
      </svg>
    </div>
  );
}
