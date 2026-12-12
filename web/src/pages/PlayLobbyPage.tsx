import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import * as api from "../api";
import { BAY_GAMES } from "../bay-games";
import { useAuth } from "../auth-context";
import { PlayBayAtmosphere } from "../components/PlayBayAtmosphere";
import { SiteHeader } from "../components/SiteHeader";

export function PlayLobbyPage() {
  const { user } = useAuth();
  const [remaining, setRemaining] = useState<number | null>(null);
  const [history, setHistory] = useState<
    Array<{ id: number; game: string; mode: string; result: string | null; coinsAwarded: number }>
  >([]);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    void (async () => {
      try {
        const [status, recent] = await Promise.all([api.fetchBayGamesStatus(), api.fetchBayGameHistory()]);
        if (cancelled) return;
        setRemaining(status.remainingToday);
        setHistory(recent.rounds);
      } catch {
        if (!cancelled) setRemaining(null);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user]);

  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <PlayBayAtmosphere />
      <main className="relative z-10 mx-auto max-w-5xl px-4 py-8 sm:px-6 sm:py-10">
        <header className="bay-rise max-w-2xl">
          <p className="text-xs uppercase tracking-[0.28em] text-steel">Midnight garage</p>
          <h1 className="mt-3 font-display text-4xl font-semibold tracking-tight text-white sm:text-5xl">
            Play
          </h1>
          <span className="bay-brand-line mt-4 block h-1 w-28 rounded-full sm:w-36" />
          <p className="mt-5 text-sm leading-relaxed text-steel sm:text-base">
            Earn Brad Coins on your own or against another member. Top Trumps is still here, and the
            bay now deals puzzles, badges, horsepower, years, names, and drag-race lights.
          </p>
          {user ? (
            <p className="mt-3 text-sm text-lime">
              {remaining == null
                ? "Loading today’s game coins…"
                : `${remaining} paid bay-game rounds left today. Top Trumps is separate.`}
            </p>
          ) : (
            <p className="mt-3 text-sm text-steel">
              <Link to="/signin" className="text-lime no-underline hover:underline">
                Sign in
              </Link>{" "}
              to play and earn Brad Coins.
            </p>
          )}
        </header>

        <section className="mt-8 grid gap-3 sm:grid-cols-2" aria-label="Bay games">
          <article className="play-panel rounded-md border p-4">
            <h2 className="font-display text-lg font-semibold text-white">Top Trumps</h2>
            <p className="mt-2 text-sm leading-relaxed text-steel">
              Put one of your cars against the house or a member. Higher power and top speed win;
              lower 0–60 wins.
            </p>
            <Link
              to="/play?game=top-trumps"
              className="mt-4 inline-flex rounded-md bg-rose px-4 py-2 font-display text-sm font-semibold text-white no-underline"
            >
              Play Top Trumps
            </Link>
          </article>
          {BAY_GAMES.map((game) => (
            <article key={game.id} className="play-panel rounded-md border p-4">
              <h2 className="font-display text-lg font-semibold text-white">{game.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-steel">{game.blurb}</p>
              <p className="mt-2 text-xs text-steel">
                Solo: {game.solo} Challenge: {game.versus}
              </p>
              <Link
                to={`/play/${game.id}`}
                className="mt-4 inline-flex rounded-md border border-lime/40 px-4 py-2 font-display text-sm font-semibold text-lime no-underline"
              >
                Play {game.title}
              </Link>
            </article>
          ))}
        </section>

        {history.length > 0 ? (
          <section className="play-panel mt-8 rounded-md border p-4" aria-labelledby="recent-games">
            <h2 id="recent-games" className="font-display text-sm uppercase tracking-[0.18em] text-steel">
              Recent bay games
            </h2>
            <ul className="mt-3 flex flex-col gap-2">
              {history.map((round) => (
                <li key={round.id} className="text-sm text-mist">
                  {round.game} · {round.mode} · {round.result ?? "played"} · +{round.coinsAwarded} BC
                </li>
              ))}
            </ul>
          </section>
        ) : null}
      </main>
    </div>
  );
}
