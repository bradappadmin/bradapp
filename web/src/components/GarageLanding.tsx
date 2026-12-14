import type { ReactNode } from "react";

type GarageLandingProps = {
  kicker: string;
  title: string;
  lead: string;
  children: ReactNode;
  board?: ReactNode;
};

/** Original pit-garage scene for the home landing. Decorative only. */
function PitCar() {
  return (
    <svg
      className="garage-pit-car"
      viewBox="0 0 640 280"
      role="img"
      aria-hidden
      focusable="false"
    >
      <defs>
        <linearGradient id="pit-body" x1="0" x2="1" y1="0" y2="1">
          <stop offset="0%" stopColor="#fb7185" />
          <stop offset="42%" stopColor="#e11d48" />
          <stop offset="100%" stopColor="#7f1d1d" />
        </linearGradient>
        <linearGradient id="pit-glass" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#dbeafe" stopOpacity="0.85" />
          <stop offset="100%" stopColor="#1e3a5f" stopOpacity="0.9" />
        </linearGradient>
        <linearGradient id="pit-wing" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#a3e635" />
          <stop offset="100%" stopColor="#f43f5e" />
        </linearGradient>
      </defs>
      <ellipse cx="330" cy="248" rx="250" ry="16" fill="rgba(0,0,0,0.45)" />
      <path
        d="M78 188c18-46 62-78 132-92 28-22 86-34 148-28 46 4 92 22 128 52 28 8 62 18 86 42 18 18 22 40 8 52H86c-16-8-18-18-8-26Z"
        fill="url(#pit-body)"
      />
      <path
        d="M214 108c36-28 92-40 146-34 34 4 64 16 88 36-18 8-46 12-86 12H246c-16 0-26-6-32-14Z"
        fill="url(#pit-glass)"
      />
      <path d="M168 168h292c8 0 14 6 14 12H156c2-8 6-12 12-12Z" fill="#0b1220" opacity="0.35" />
      <rect x="92" y="176" width="54" height="10" rx="2" fill="#0b1220" />
      <rect x="486" y="168" width="78" height="12" rx="2" fill="url(#pit-wing)" />
      <rect x="548" y="142" width="10" height="42" rx="2" fill="#f8fafc" />
      <circle cx="188" cy="214" r="34" fill="#111827" />
      <circle cx="188" cy="214" r="16" fill="#94a3b8" />
      <circle cx="456" cy="214" r="34" fill="#111827" />
      <circle cx="456" cy="214" r="16" fill="#94a3b8" />
      <rect x="268" y="132" width="46" height="8" rx="2" fill="#a3e635" />
      <text
        x="318"
        y="158"
        fill="#f8fafc"
        fontFamily="Outfit, sans-serif"
        fontSize="22"
        fontWeight="700"
      >
        07
      </text>
    </svg>
  );
}

export function GarageLanding({ kicker, title, lead, children, board }: GarageLandingProps) {
  return (
    <section className="garage-landing bay-rise" aria-label="Garage landing">
      <div className="garage-landing-ceiling" aria-hidden>
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="garage-landing-stripes" aria-hidden />
      <div className="garage-landing-grid">
        <div className="garage-landing-copy">
          <p className="garage-landing-kicker">{kicker}</p>
          <h1 className="garage-landing-title">{title}</h1>
          <span className="bay-brand-line mt-4 block h-1 w-28 rounded-full sm:w-36" />
          <p className="garage-landing-lead">{lead}</p>
          {board}
          <div className="garage-landing-actions">{children}</div>
        </div>
        <div className="garage-landing-bay" aria-hidden>
          <p className="garage-bay-plate">BAY 07</p>
          <PitCar />
          <div className="garage-landing-floor" />
        </div>
      </div>
      <div className="garage-chequer" aria-hidden />
    </section>
  );
}
