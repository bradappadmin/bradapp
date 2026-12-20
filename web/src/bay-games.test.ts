import { describe, expect, it } from "vitest";
import {
  coinsForRound,
  gradeLights,
  gradeNumberGuess,
  gradePuzzle,
  makeBadge,
  puzzleSolved,
  shufflePuzzle,
  slidePuzzle,
  slidePuzzleToward,
} from "./bay-games";

describe("bay games", () => {
  it("deals a solvable puzzle from a seed and scores a finished board", () => {
    const tiles = shufflePuzzle(42);
    expect(tiles).toEqual(shufflePuzzle(42));
    expect(puzzleSolved(tiles)).toBe(false);
    expect(slidePuzzle(tiles, 0) === null || slidePuzzle(tiles, 0)?.length === 9).toBe(true);
    const lined = [0, 1, 2, 3, 4, 8, 6, 7, 5];
    expect(slidePuzzleToward(lined, 3)).toEqual([0, 1, 2, 8, 3, 4, 6, 7, 5]);
    const solved = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    expect(gradePuzzle(solved, 24, 12_000).strong).toBe(true);
    expect(gradePuzzle(tiles, 24, 12_000).score).toBe(0);
  });

  it("scores close guesses, badges, and drag-race starts", () => {
    expect(makeBadge("Aston Martin")).toBe("AM");
    expect(makeBadge("Porsche")).toBe("POR");
    expect(gradeNumberGuess(400, 410, 25).strong).toBe(true);
    expect(gradeNumberGuess(200, 410, 25).score).toBe(0);
    expect(gradeLights(300, false).strong).toBe(true);
    expect(gradeLights(200, true).score).toBe(0);
    expect(coinsForRound({ mode: "solo", strong: true, result: "solo", capped: false }).player).toBe(17);
    expect(coinsForRound({ mode: "challenge", strong: true, result: "win", capped: false })).toEqual({
      player: 25,
      opponent: 5,
    });
  });
});
