import { beforeEach, describe, expect, it } from "vitest";
import { sampleSignIn } from "./sample-auth";
import { resetSampleGames, sampleFinishBayGame, sampleStartBayGame } from "./sample-games";

describe("sample bay games", () => {
  beforeEach(() => {
    resetSampleGames();
    sampleSignIn("bradapp.admin@gmail.com", "any");
  });

  it("pays Brad Coins for a solo horsepower guess", () => {
    const round = sampleStartBayGame({ game: "horsepower", mode: "solo" });
    expect(round.car.make.length).toBeGreaterThan(0);
    const scored = sampleFinishBayGame({ roundId: round.roundId, guess: 1 });
    expect(scored.result).toBe("solo");
    expect(scored.coinsAwarded).toBeGreaterThanOrEqual(5);
    expect(scored.balance).toBeGreaterThan(5000);
    expect(scored.reveal).toMatch(/BHP/);
  });

  it("scores a challenge against a demo member", () => {
    const round = sampleStartBayGame({ game: "logo", mode: "challenge", opponentUserId: 2 });
    expect(round.opponent?.displayName).toBe("Sam Bay");
    expect(round.badgeImage).toMatch(/^\/emblems\//);
    expect(round.car.make).toBe("");
    expect(round.options?.length).toBe(4);
    const choice = round.options?.[0] ?? "";
    const scored = sampleFinishBayGame({ roundId: round.roundId, choice });
    expect(["win", "loss", "draw"]).toContain(scored.result);
    expect(scored.opponentScore).not.toBeNull();
    expect(scored.coinsAwarded).toBeGreaterThan(0);
  });
});
