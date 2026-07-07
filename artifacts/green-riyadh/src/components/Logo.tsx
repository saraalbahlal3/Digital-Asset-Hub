import { useAuth } from "@/contexts/AuthContext";

export function Logo({ className = "", light = false }: { className?: string; light?: boolean }) {
  const { lang } = useAuth();

  // Colour tokens
  const canopyDark   = light ? "#a8d5b5" : "#1a6b35";
  const canopyMid    = light ? "#c8ecd4" : "#2d9e52";
  const canopyLight  = light ? "#e4f5ea" : "#56c47a";
  const trunkColor   = light ? "#d4b896" : "#7a4f2e";
  const textColor    = light ? "#ffffff" : "#0a3d1f";
  const subTextColor = light ? "rgba(255,255,255,0.75)" : "#2d7a4e";

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      {/* Natural layered-tree SVG */}
      <svg
        width="38"
        height="42"
        viewBox="0 0 38 42"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-label="Green Riyadh logo icon"
      >
        {/* Bottom canopy layer — widest, darkest */}
        <ellipse cx="19" cy="30" rx="17" ry="9" fill={canopyDark} />

        {/* Middle canopy layer */}
        <ellipse cx="19" cy="22" rx="13" ry="8" fill={canopyMid} />

        {/* Top canopy layer — narrowest, lightest */}
        <ellipse cx="19" cy="14" rx="9" ry="7" fill={canopyLight} />

        {/* Trunk */}
        <rect x="16.5" y="35" width="5" height="6" rx="2" fill={trunkColor} />

        {/* Subtle highlight on top canopy */}
        <ellipse cx="17" cy="11.5" rx="4" ry="2.5" fill="white" opacity="0.18" />
      </svg>

      {/* Wordmark */}
      <div className="flex flex-col leading-none">
        <span
          className="font-display font-bold tracking-wide"
          style={{ fontSize: 17, color: textColor, letterSpacing: "0.02em" }}
        >
          {lang === "ar" ? "الرياض الخضراء" : "Green Riyadh"}
        </span>
        <span
          className="font-sans font-medium uppercase tracking-widest"
          style={{ fontSize: 8, color: subTextColor, letterSpacing: "0.18em", marginTop: 2 }}
        >
          {lang === "ar" ? "مبادرة خضراء" : "Green Initiative"}
        </span>
      </div>
    </div>
  );
}
