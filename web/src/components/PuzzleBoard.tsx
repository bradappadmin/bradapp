import { useRef, useState, type PointerEvent } from "react";
import type { BayGameStart } from "../api";
import { puzzleSolved, shufflePuzzle, slidePuzzleToward } from "../bay-games";
import { carStudioImageUrl } from "../car-image";

const SWIPE_PX = 18;

export function PuzzleBoard({
  seed,
  car,
  onSolved,
}: {
  seed: number;
  car: BayGameStart["car"];
  onSolved: (tiles: number[], moves: number, elapsedMs: number) => void;
}) {
  const [tiles, setTiles] = useState(() => shufflePuzzle(seed));
  const [moves, setMoves] = useState(0);
  const tilesRef = useRef(tiles);
  const movesRef = useRef(0);
  const started = useRef(Date.now());
  const drag = useRef<{ index: number; x: number; y: number } | null>(null);
  const skipClick = useRef(false);
  tilesRef.current = tiles;
  movesRef.current = moves;
  const photo = carStudioImageUrl({
    make: car.make,
    model: car.model,
    year: car.year ?? undefined,
  });

  function applyMove(index: number) {
    const next = slidePuzzleToward(tilesRef.current, index);
    if (!next) return;
    const nextMoves = movesRef.current + 1;
    tilesRef.current = next;
    movesRef.current = nextMoves;
    setTiles(next);
    setMoves(nextMoves);
    if (puzzleSolved(next)) onSolved(next, nextMoves, Date.now() - started.current);
  }

  function onPointerDown(index: number, event: PointerEvent<HTMLButtonElement>) {
    if (tiles[index] === 8) return;
    event.preventDefault();
    skipClick.current = false;
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // jsdom and some browsers skip capture; drag still works on the tile.
    }
    drag.current = { index, x: event.clientX, y: event.clientY };
  }

  function onPointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!drag.current) return;
    event.preventDefault();
  }

  function onPointerUp(event: PointerEvent<HTMLButtonElement>) {
    const start = drag.current;
    drag.current = null;
    if (!start) return;
    event.preventDefault();
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    if (Math.hypot(dx, dy) < SWIPE_PX) return;
    skipClick.current = true;
    const blank = tiles.indexOf(8);
    if (blank < 0) return;
    const blankRow = Math.floor(blank / 3);
    const blankCol = blank % 3;
    const row = Math.floor(start.index / 3);
    const col = start.index % 3;
    const horizontal = Math.abs(dx) >= Math.abs(dy);
    if (horizontal && row === blankRow) {
      const towardBlank = (blankCol > col && dx > 0) || (blankCol < col && dx < 0);
      if (towardBlank) applyMove(start.index);
      return;
    }
    if (!horizontal && col === blankCol) {
      const towardBlank = (blankRow > row && dy > 0) || (blankRow < row && dy < 0);
      if (towardBlank) applyMove(start.index);
    }
  }

  function onPointerCancel() {
    drag.current = null;
  }

  return (
    <div className="puzzle-play">
      <p className="text-sm text-steel">
        Moves {moves}. Tap a tile in line with the gap, or drag it toward the empty space.
      </p>
      <div
        className="puzzle-board mt-3 grid w-full max-w-md grid-cols-3 gap-1"
        role="grid"
        aria-label="Car puzzle"
      >
        {tiles.map((tile, index) => {
          const blank = tile === 8;
          const row = Math.floor(tile / 3);
          const col = tile % 3;
          return (
            <button
              key={`${tile}-${index}`}
              type="button"
              disabled={blank}
              onPointerDown={(event) => onPointerDown(index, event)}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
              onPointerCancel={onPointerCancel}
              onClick={() => {
                if (skipClick.current) {
                  skipClick.current = false;
                  return;
                }
                applyMove(index);
              }}
              aria-label={blank ? "Empty puzzle space" : `Puzzle piece ${tile + 1}`}
              className="puzzle-tile aspect-square overflow-hidden rounded-sm border border-white/10 bg-bay-panel"
              style={
                blank
                  ? undefined
                  : {
                      backgroundImage: `url(${photo})`,
                      backgroundSize: "300% 300%",
                      backgroundPosition: `${col * 50}% ${row * 50}%`,
                    }
              }
            />
          );
        })}
      </div>
    </div>
  );
}
