import { useEffect, useMemo, useRef, useState } from "react";
import { Link, Navigate, useParams } from "react-router-dom";
import * as api from "../api";
import type { BayGameFinish, BayGameStart, MemberSummary } from "../api";
import { BAY_GAMES, isBayGameId, type BayGameId } from "../bay-games";
import { useAuth } from "../auth-context";
import { PlayBayAtmosphere } from "../components/PlayBayAtmosphere";
import { PuzzleBoard } from "../components/PuzzleBoard";
import { SiteHeader } from "../components/SiteHeader";
import { useToast } from "../toast-context";

const fieldClass =
  "w-full rounded-md border border-white/10 bg-bay-panel px-3 py-2.5 text-sm text-mist outline-none ring-lime/40 focus:ring-2";

function carLabel(car: BayGameStart["car"]): string {
  const name = [car.make, car.model, car.trimName].filter(Boolean).join(" ");
  return name || "Mystery car";
}

export function BayGamePage() {
  const { gameId = "" } = useParams();
  const { user, loading, refresh } = useAuth();
  const toast = useToast();
  const meta = BAY_GAMES.find((game) => game.id === gameId);
  const [members, setMembers] = useState<MemberSummary[]>([]);
  const [mode, setMode] = useState<"solo" | "challenge">("solo");
  const [opponentUserId, setOpponentUserId] = useState<number | "">("");
  const [round, setRound] = useState<BayGameStart | null>(null);
  const [result, setResult] = useState<BayGameFinish | null>(null);
  const [guess, setGuess] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [light, setLight] = useState<"wait" | "go" | "done">("wait");
  const goAt = useRef(0);

  const rivals = useMemo(
    () => members.filter((member) => user && member.id !== user.id),
    [members, user],
  );

  useEffect(() => {
    if (!user) return;
    void api.fetchMembers().then((res) => setMembers(res.members)).catch(() => setMembers([]));
  }, [user]);

  const puzzleOpen = Boolean(round && !result && gameId === "puzzle");
  const puzzlePanelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!puzzleOpen) return;
    const html = document.documentElement;
    const body = document.body;
    puzzlePanelRef.current?.scrollIntoView({ block: "center" });
    const scrollY = window.scrollY;
    const previousHtmlOverflow = html.style.overflow;
    const previousBodyOverflow = body.style.overflow;
    const previousTouch = body.style.touchAction;
    const previousPosition = body.style.position;
    const previousTop = body.style.top;
    const previousWidth = body.style.width;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    body.style.touchAction = "none";
    body.style.position = "fixed";
    body.style.top = `-${scrollY}px`;
    body.style.width = "100%";
    body.classList.add("puzzle-scroll-lock");
    html.classList.add("puzzle-scroll-lock");
    function blockScroll(event: Event) {
      event.preventDefault();
    }
    document.addEventListener("touchmove", blockScroll, { passive: false });
    document.addEventListener("wheel", blockScroll, { passive: false });
    return () => {
      html.style.overflow = previousHtmlOverflow;
      body.style.overflow = previousBodyOverflow;
      body.style.touchAction = previousTouch;
      body.style.position = previousPosition;
      body.style.top = previousTop;
      body.style.width = previousWidth;
      body.classList.remove("puzzle-scroll-lock");
      html.classList.remove("puzzle-scroll-lock");
      document.removeEventListener("touchmove", blockScroll);
      document.removeEventListener("wheel", blockScroll);
      window.scrollTo(0, scrollY);
    };
  }, [puzzleOpen]);

  useEffect(() => {
    if (!round || round.game !== "lights" || result) return;
    setLight("wait");
    const delay = round.goDelayMs ?? 2000;
    const timer = window.setTimeout(() => {
      goAt.current = Date.now();
      setLight("go");
    }, delay);
    return () => window.clearTimeout(timer);
  }, [round, result]);

  if (!isBayGameId(gameId) || !meta) return <Navigate to="/play" replace />;
  if (!loading && !user) return <Navigate to="/signin" replace />;

  async function start() {
    setError(null);
    setResult(null);
    setGuess("");
    setBusy(true);
    try {
      const next = await api.startBayGame({
        game: gameId,
        mode,
        opponentUserId: mode === "challenge" && opponentUserId !== "" ? opponentUserId : undefined,
      });
      setRound(next);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not start that game.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  async function finish(payload: Parameters<typeof api.finishBayGame>[0]) {
    if (!round || busy) return;
    setBusy(true);
    setError(null);
    try {
      const scored = await api.finishBayGame(payload);
      setResult(scored);
      await refresh();
      toast.success(
        scored.capped
          ? "Round scored. Today’s Brad Coin game rounds are used up."
          : `+${scored.coinsAwarded} Brad Coins`,
      );
    } catch (err) {
      const message = err instanceof Error ? err.message : "Could not score that round.";
      setError(message);
      toast.error(message);
    } finally {
      setBusy(false);
    }
  }

  const game = gameId as BayGameId;

  return (
    <div className="relative min-h-screen">
      <SiteHeader />
      <PlayBayAtmosphere />
      <main className="relative z-10 mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
        <p className="text-xs uppercase tracking-[0.28em] text-steel">
          <Link to="/play" className="inline-flex min-h-10 items-center text-lime no-underline hover:underline">
            All games
          </Link>
        </p>
        <h1 className="mt-3 font-display text-4xl font-semibold text-white">{meta.title}</h1>
        <p className="mt-3 text-sm leading-relaxed text-steel">{meta.blurb}</p>

        <section className="play-panel mt-6 rounded-md border p-4">
          <div className="flex flex-wrap gap-2" role="group" aria-label="Game mode">
            <button
              type="button"
              aria-pressed={mode === "solo"}
              onClick={() => setMode("solo")}
              className="rounded-md border border-white/15 px-3 py-2 text-sm text-mist"
            >
              Play on your own
            </button>
            <button
              type="button"
              aria-pressed={mode === "challenge"}
              onClick={() => setMode("challenge")}
              className="rounded-md border border-white/15 px-3 py-2 text-sm text-mist"
            >
              Challenge a member
            </button>
          </div>
          {mode === "challenge" ? (
            <label className="mt-3 flex flex-col gap-1.5 text-xs uppercase tracking-wide text-steel">
              Member
              <select
                className={fieldClass}
                value={opponentUserId}
                onChange={(event) =>
                  setOpponentUserId(event.target.value === "" ? "" : Number(event.target.value))
                }
              >
                <option value="">Pick a member…</option>
                {rivals.map((member) => (
                  <option key={member.id} value={member.id}>
                    {member.displayName}
                  </option>
                ))}
              </select>
            </label>
          ) : null}
          <button
            type="button"
            disabled={busy || (mode === "challenge" && opponentUserId === "")}
            onClick={() => void start()}
            className="mt-4 rounded-md bg-rose px-4 py-2.5 font-display text-sm font-semibold text-white"
          >
            {round ? "Deal another round" : "Start round"}
          </button>
          {error ? <p className="mt-3 text-sm text-rose">{error}</p> : null}
        </section>

        {round && !result ? (
          <section className="play-panel mt-4 rounded-md border p-4" aria-live="polite">
            {round.opponent ? (
              <p className="text-sm text-lime">Challenging {round.opponent.displayName}</p>
            ) : (
              <p className="text-sm text-steel">Solo round</p>
            )}
            {game !== "logo" && game !== "lights" ? (
              <p className="mt-2 font-display text-lg text-white">{carLabel(round.car)}</p>
            ) : null}
            {game !== "logo" && game !== "lights" && round.car.year ? (
              <p className="text-sm text-steel">{round.car.year}</p>
            ) : null}

            {game === "puzzle" ? (
              <div className="mt-3" ref={puzzlePanelRef}>
                <PuzzleBoard
                  seed={round.seed}
                  car={round.car}
                  onSolved={(tiles, moves, elapsedMs) =>
                    void finish({ roundId: round.roundId, tiles, moves, elapsedMs })
                  }
                />
              </div>
            ) : null}

            {game === "logo" ? (
              <div className="mt-4">
                <div
                  className="flex h-32 w-32 items-center justify-center overflow-hidden rounded-full border border-lime/40 bg-white p-4"
                  aria-label="Make badge"
                  data-testid="make-badge"
                >
                  {round.badgeImage ? (
                    <img
                      src={round.badgeImage}
                      alt="Make badge"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : null}
                </div>
                <div className="mt-4 grid gap-2">
                  {(round.options ?? []).map((option) => (
                    <button
                      key={option}
                      type="button"
                      className="rounded-md border border-white/15 px-3 py-2 text-left text-sm text-mist"
                      onClick={() => void finish({ roundId: round.roundId, choice: option })}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            {game === "name-car" || game === "higher-lower" ? (
              <div className="mt-4 grid gap-2">
                {game === "higher-lower" && round.secondCar ? (
                  <p className="text-sm text-steel">
                    Left: {carLabel(round.car)}. Right: {carLabel(round.secondCar)}.
                  </p>
                ) : null}
                {(game === "higher-lower" ? ["left", "right"] : round.options ?? []).map((option) => (
                  <button
                    key={option}
                    type="button"
                    className="rounded-md border border-white/15 px-3 py-2 text-left text-sm text-mist"
                    onClick={() => void finish({ roundId: round.roundId, choice: option })}
                  >
                    {option === "left" ? "Left car" : option === "right" ? "Right car" : option}
                  </button>
                ))}
              </div>
            ) : null}

            {game === "horsepower" || game === "year" ? (
              <form
                className="mt-4 flex flex-col gap-3"
                onSubmit={(event) => {
                  event.preventDefault();
                  void finish({ roundId: round.roundId, guess: Number(guess) });
                }}
              >
                <label className="flex flex-col gap-1.5 text-xs uppercase tracking-wide text-steel">
                  {game === "horsepower" ? "Your BHP guess" : "Your year guess"}
                  <input
                    className={fieldClass}
                    inputMode="numeric"
                    value={guess}
                    onChange={(event) => setGuess(event.target.value)}
                    aria-label={game === "horsepower" ? "Horsepower guess" : "Year guess"}
                  />
                </label>
                <button
                  type="submit"
                  disabled={busy || guess.trim() === ""}
                  className="rounded-md bg-rose px-4 py-2.5 font-display text-sm font-semibold text-white"
                >
                  Lock in guess
                </button>
              </form>
            ) : null}

            {game === "lights" ? (
              <button
                type="button"
                className={`mt-4 w-full rounded-md px-4 py-8 font-display text-xl font-semibold ${
                  light === "go" ? "bg-lime text-bay" : "bg-rose text-white"
                }`}
                onClick={() => {
                  if (light === "wait") {
                    setLight("done");
                    void finish({ roundId: round.roundId, falseStart: true, reactionMs: 0 });
                    return;
                  }
                  if (light !== "go") return;
                  setLight("done");
                  void finish({
                    roundId: round.roundId,
                    falseStart: false,
                    reactionMs: Date.now() - goAt.current,
                  });
                }}
              >
                {light === "go" ? "GO" : light === "done" ? "Scored" : "Wait for green"}
              </button>
            ) : null}
          </section>
        ) : null}

        {result ? (
          <section className="play-panel mt-4 rounded-md border p-4" aria-live="polite">
            <h2 className="font-display text-lg text-white">
              {result.result === "solo"
                ? "Round scored"
                : result.result === "win"
                  ? "You win"
                  : result.result === "draw"
                    ? "Draw"
                    : "Opponent wins"}
            </h2>
            <p className="mt-2 text-sm text-steel">{result.reveal}</p>
            <p className="mt-2 text-sm text-mist">
              Score {result.score}
              {result.opponentScore != null ? ` · opponent ${result.opponentScore}` : ""}
            </p>
            <p className="mt-2 text-sm text-lime">
              {result.capped
                ? "No more Brad Coin game rounds today."
                : `+${result.coinsAwarded} Brad Coins. Balance ${result.balance} BC.`}
            </p>
          </section>
        ) : null}
      </main>
    </div>
  );
}
