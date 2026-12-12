import { describe, expect, it } from "vitest";
import { coinsForRound, gradePuzzle, makeBadge, puzzleSolved } from "./bay-games.js";

describe("bay game scoring", () => {
  it("pays a strong solo round and a challenge win", () => {
    expect(makeBadge("Land Rover")).toBe("LR");
    expect(puzzleSolved([0, 1, 2, 3, 4, 5, 6, 7, 8])).toBe(true);
    expect(gradePuzzle([0, 1, 2, 3, 4, 5, 6, 7, 8], 20, 9000).strong).toBe(true);
    expect(coinsForRound({ mode: "solo", strong: true, result: "solo", capped: false }).player).toBe(17);
    expect(coinsForRound({ mode: "challenge", strong: false, result: "win", capped: true }).player).toBe(0);
  });
});
