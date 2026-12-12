import { useSearchParams } from "react-router-dom";
import { PlayLobbyPage } from "./PlayLobbyPage";
import { TopTrumpsPage } from "./TopTrumpsPage";

/** Play opens the games bay. Top Trumps stays on /play when a challenge or game=top-trumps is set. */
export function PlayPage() {
  const [params] = useSearchParams();
  const opponent = params.get("opponent");
  const game = params.get("game");
  if (opponent || game === "top-trumps") return <TopTrumpsPage />;
  return <PlayLobbyPage />;
}
