import type { ReactNode } from "react";
import { mappedStudioPhotoUrl } from "../car-image";

type GarageLandingProps = {
  kicker: string;
  title: string;
  lead: string;
  children: ReactNode;
  board?: ReactNode;
};

const HERO_CAR = {
  make: "Aston Martin",
  model: "DB12",
  label: "Aston Martin DB12",
} as const;

/** Modern clean Midnight Garage landing — real car photo in a lit bay. */
export function GarageLanding({ kicker, title, lead, children, board }: GarageLandingProps) {
  const heroSrc =
    mappedStudioPhotoUrl({ make: HERO_CAR.make, model: HERO_CAR.model }) ??
    mappedStudioPhotoUrl({ make: "Porsche", model: "911" }) ??
    mappedStudioPhotoUrl({ make: "Audi", model: "RS6" });

  return (
    <section className="garage-landing bay-rise" aria-label="Garage landing">
      <div className="garage-landing-wash" aria-hidden />
      <div className="garage-landing-ceiling" aria-hidden>
        <span />
        <span />
        <span />
        <span />
        <span />
      </div>
      <div className="garage-landing-grid">
        <div className="garage-landing-copy">
          <p className="garage-landing-kicker">{kicker}</p>
          <h1 className="garage-landing-title">{title}</h1>
          <span className="bay-brand-line mt-4 block h-1 w-28 rounded-full sm:w-36" />
          <p className="garage-landing-lead">{lead}</p>
          {board}
          <div className="garage-landing-actions">{children}</div>
        </div>
        <div className="garage-landing-bay" aria-hidden={false}>
          <p className="garage-bay-plate">SHOWROOM</p>
          <div className="garage-landing-car">
            {heroSrc ? (
              <img
                className="garage-landing-hero-photo"
                src={heroSrc}
                alt={HERO_CAR.label}
                width={960}
                height={540}
                loading="eager"
                decoding="async"
                referrerPolicy="no-referrer"
              />
            ) : (
              <p className="garage-landing-hero-fallback">{HERO_CAR.label}</p>
            )}
          </div>
          <div className="garage-landing-floor" />
        </div>
      </div>
    </section>
  );
}
