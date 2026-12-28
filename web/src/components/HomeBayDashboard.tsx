import { Link } from "react-router-dom";
import type { BayDashboardStats } from "../api";

type HomeBayDashboardProps = {
  stats: BayDashboardStats;
  signedIn: boolean;
};

function Stat({
  label,
  value,
  hint,
}: {
  label: string;
  value: string;
  hint?: string;
}) {
  return (
    <div className="min-w-[7.5rem] flex-1">
      <p className="text-[0.65rem] uppercase tracking-[0.18em] text-steel">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold text-mist tabular-nums">{value}</p>
      {hint ? <p className="mt-0.5 text-xs text-steel">{hint}</p> : null}
    </div>
  );
}

/**
 * Bay-at-a-glance strip under the home hero — catalogue depth + quick destinations.
 * Interactive strip (links), not a decorative stats card wall.
 */
export function HomeBayDashboard({ stats, signedIn }: HomeBayDashboardProps) {
  const yearSpan =
    stats.yearMin > 0 && stats.yearMax > 0
      ? `${stats.yearMin}–${stats.yearMax}`
      : null;

  return (
    <section
      className="play-panel bay-rise-delay mt-10 rounded-md border p-4 sm:p-5"
      aria-label="Bay dashboard"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 max-w-2xl">
          <p className="text-xs uppercase tracking-[0.2em] text-steel">
            {signedIn ? "Your bay dashboard" : "Bay at a glance"}
          </p>
          <h2 className="mt-1 font-display text-lg text-mist sm:text-xl">
            {stats.listings.toLocaleString()} cars · {stats.makes.toLocaleString()} makes ·{" "}
            {stats.garages.toLocaleString()} garages
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-steel">
            Browse the catalogue, open Play, or jump into reviews — Load more on Cars pages through
            the full bay.
            {yearSpan ? ` Stock spans ${yearSpan}.` : ""}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            to="/cars"
            className="inline-flex min-h-10 items-center rounded-md border border-lime/40 bg-lime/10 px-3 py-1.5 font-display text-sm font-semibold text-lime no-underline transition hover:bg-lime/15"
          >
            Browse cars
          </Link>
          <Link
            to="/play"
            className="inline-flex min-h-10 items-center rounded-md border border-white/15 px-3 py-1.5 font-display text-sm text-mist no-underline transition hover:border-lime/40 hover:text-lime"
          >
            Play
          </Link>
          {signedIn ? (
            <Link
              to="/garage"
              className="inline-flex min-h-10 items-center rounded-md border border-white/15 px-3 py-1.5 font-display text-sm text-mist no-underline transition hover:border-lime/40 hover:text-lime"
            >
              My cars
            </Link>
          ) : (
            <Link
              to="/signup"
              className="inline-flex min-h-10 items-center rounded-md border border-white/15 px-3 py-1.5 font-display text-sm text-mist no-underline transition hover:border-lime/40 hover:text-lime"
            >
              Sign up
            </Link>
          )}
          <Link
            to="/how-to"
            className="inline-flex min-h-10 items-center rounded-md border border-white/15 px-3 py-1.5 font-display text-sm text-steel no-underline transition hover:border-lime/35 hover:text-lime"
          >
            How to
          </Link>
        </div>
      </div>

      <div
        className="mt-5 flex flex-wrap gap-x-8 gap-y-4 border-t border-white/10 pt-4"
        aria-label="Bay catalogue counts"
      >
        <Stat label="Listings" value={stats.listings.toLocaleString()} />
        <Stat label="Makes" value={stats.makes.toLocaleString()} />
        <Stat label="Models" value={stats.models.toLocaleString()} />
        <Stat label="Garages" value={stats.garages.toLocaleString()} />
        <Stat
          label="Classics"
          value={stats.classics.toLocaleString()}
          hint="pre-1990"
        />
      </div>
    </section>
  );
}
