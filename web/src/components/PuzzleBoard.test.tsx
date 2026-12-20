import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { shufflePuzzle } from "../bay-games";
import { PuzzleBoard } from "./PuzzleBoard";

if (typeof globalThis.PointerEvent === "undefined") {
  class PointerEventPolyfill extends MouseEvent {
    pointerId: number;
    constructor(type: string, init: MouseEventInit & { pointerId?: number } = {}) {
      super(type, init);
      this.pointerId = init.pointerId ?? 1;
    }
  }
  globalThis.PointerEvent = PointerEventPolyfill as typeof PointerEvent;
}

const car = {
  listingId: 1,
  make: "Hillman",
  model: "Imp",
  trimName: "Mk2",
  year: 1968,
  bodyType: "Saloon",
  colour: "Racing Red",
};

describe("PuzzleBoard", () => {
  afterEach(() => {
    cleanup();
  });

  it("lets a player tap a tile in line with the gap", async () => {
    const user = userEvent.setup();
    const onSolved = vi.fn();
    render(<PuzzleBoard seed={42} car={car} onSolved={onSolved} />);

    expect(screen.getByText(/Moves 0/)).toBeInTheDocument();
    const tiles = shufflePuzzle(42);
    const blank = tiles.indexOf(8);
    const neighbour = [blank - 1, blank + 1, blank - 3, blank + 3].find((index) => {
      if (index < 0 || index > 8) return false;
      const sameRow = Math.floor(index / 3) === Math.floor(blank / 3);
      const adjacent =
        sameRow ? Math.abs(index - blank) === 1 : Math.abs(index - blank) === 3;
      return adjacent;
    });
    expect(neighbour).toBeDefined();
    const piece = tiles[neighbour!]!;
    await user.click(screen.getByRole("button", { name: `Puzzle piece ${piece + 1}` }));
    expect(screen.getByText(/Moves 1/)).toBeInTheDocument();
  });

  it("lets a player drag a tile toward the gap", () => {
    const onSolved = vi.fn();
    render(<PuzzleBoard seed={42} car={car} onSolved={onSolved} />);
    const tiles = shufflePuzzle(42);
    const blank = tiles.indexOf(8);
    const neighbour = [blank - 1, blank + 1, blank - 3, blank + 3].find((index) => {
      if (index < 0 || index > 8) return false;
      const sameRow = Math.floor(index / 3) === Math.floor(blank / 3);
      return sameRow ? Math.abs(index - blank) === 1 : Math.abs(index - blank) === 3;
    });
    expect(neighbour).toBeDefined();
    const piece = tiles[neighbour!]!;
    const button = screen.getByRole("button", { name: `Puzzle piece ${piece + 1}` });
    const startX = 40;
    const startY = 40;
    const endX = neighbour! % 3 < blank % 3 ? startX + 40 : neighbour! % 3 > blank % 3 ? startX - 40 : startX;
    const endY =
      Math.floor(neighbour! / 3) < Math.floor(blank / 3)
        ? startY + 40
        : Math.floor(neighbour! / 3) > Math.floor(blank / 3)
          ? startY - 40
          : startY;
    fireEvent.pointerDown(button, { clientX: startX, clientY: startY, pointerId: 1 });
    fireEvent.pointerUp(button, { clientX: endX, clientY: endY, pointerId: 1 });
    expect(screen.getByText(/Moves 1/)).toBeInTheDocument();
  });
});
