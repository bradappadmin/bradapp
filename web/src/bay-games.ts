/** Shared bay-game rules for the sample host and the Play screens. */

export const BAY_GAME_IDS = [
  "puzzle",
  "logo",
  "horsepower",
  "year",
  "name-car",
  "higher-lower",
  "lights",
] as const;

export type BayGameId = (typeof BAY_GAME_IDS)[number];

export const BAY_GAME_DAILY_CAP = 16;
export const BAY_GAME_PLAY_COINS = 5;
export const BAY_GAME_SOLO_BONUS = 12;
export const BAY_GAME_WIN_COINS = 20;
export const BAY_GAME_DRAW_COINS = 8;

export const BAY_GAMES: Array<{
  id: BayGameId;
  title: string;
  blurb: string;
  solo: string;
  versus: string;
}> = [
  {
    id: "puzzle",
    title: "Car puzzle",
    blurb: "Slide a studio photo back together. Fewer moves and a quicker finish score higher.",
    solo: "Finish the puzzle on your own.",
    versus: "Beat a member’s puzzle score, or the bay par if they have not played.",
  },
  {
    id: "logo",
    title: "Guess the logo",
    blurb: "A make badge shows initials only. Pick the right manufacturer.",
    solo: "Name the badge.",
    versus: "A correct badge beats a miss. Both correct is a draw.",
  },
  {
    id: "horsepower",
    title: "Guess the horsepower",
    blurb: "See the car, then guess its BHP. Closer guesses score higher.",
    solo: "Get within 25 BHP for a strong round.",
    versus: "The closer guess wins.",
  },
  {
    id: "year",
    title: "Guess the year",
    blurb: "Name the model year of the car in the bay.",
    solo: "Get within 2 years for a strong round.",
    versus: "The closer year wins.",
  },
  {
    id: "name-car",
    title: "Name that car",
    blurb: "A studio photo, four names. Pick the car.",
    solo: "Pick the right car.",
    versus: "A correct name beats a miss.",
  },
  {
    id: "higher-lower",
    title: "Higher horsepower",
    blurb: "Two cars, stats hidden. Pick the one with more BHP.",
    solo: "Pick the stronger car.",
    versus: "A correct pick beats a miss.",
  },
  {
    id: "lights",
    title: "Drag-race lights",
    blurb: "Wait for green, then tap. Jumping the lights scores zero.",
    solo: "React in 420 ms or less for a strong round.",
    versus: "The quicker clean start wins.",
  },
];

export function isBayGameId(value: string): value is BayGameId {
  return (BAY_GAME_IDS as readonly string[]).includes(value);
}

export function londonDay(now = new Date()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(now);
}

export function mulberry32(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const PUZZLE_SIZE = 3;
export const PUZZLE_BLANK = PUZZLE_SIZE * PUZZLE_SIZE - 1;

export function solvedPuzzle(size = PUZZLE_SIZE): number[] {
  return Array.from({ length: size * size }, (_, index) => index);
}

function neighbours(index: number, size: number): number[] {
  const row = Math.floor(index / size);
  const col = index % size;
  const out: number[] = [];
  if (row > 0) out.push(index - size);
  if (row < size - 1) out.push(index + size);
  if (col > 0) out.push(index - 1);
  if (col < size - 1) out.push(index + 1);
  return out;
}

/** Legal slides from a solved board, so every deal can be finished. */
export function shufflePuzzle(seed: number, size = PUZZLE_SIZE): number[] {
  const tiles = solvedPuzzle(size);
  const rand = mulberry32(seed || 1);
  let blank = tiles.indexOf(size * size - 1);
  for (let step = 0; step < 48; step += 1) {
    const options = neighbours(blank, size);
    const pick = options[Math.floor(rand() * options.length)] ?? blank;
    tiles[blank] = tiles[pick] ?? blank;
    tiles[pick] = size * size - 1;
    blank = pick;
  }
  return tiles;
}

export function puzzleSolved(tiles: number[]): boolean {
  return tiles.length === PUZZLE_SIZE * PUZZLE_SIZE && tiles.every((tile, index) => tile === index);
}

export function slidePuzzle(tiles: number[], index: number, size = PUZZLE_SIZE): number[] | null {
  const blank = tiles.indexOf(size * size - 1);
  if (blank < 0 || !neighbours(blank, size).includes(index)) return null;
  const next = [...tiles];
  next[blank] = next[index] ?? index;
  next[index] = size * size - 1;
  return next;
}

/**
 * Slide the tapped tile toward the gap when they share a row or column.
 * Adjacent taps still move one step; a farther tile in line shifts the whole run.
 */
export function slidePuzzleToward(tiles: number[], index: number, size = PUZZLE_SIZE): number[] | null {
  const blank = tiles.indexOf(size * size - 1);
  if (blank < 0 || index < 0 || index >= tiles.length || index === blank) return null;
  const blankRow = Math.floor(blank / size);
  const blankCol = blank % size;
  const row = Math.floor(index / size);
  const col = index % size;
  if (blankRow !== row && blankCol !== col) return null;
  const next = [...tiles];
  if (blankRow === row) {
    if (index < blank) {
      for (let i = blank; i > index; i -= 1) next[i] = next[i - 1]!;
    } else {
      for (let i = blank; i < index; i += 1) next[i] = next[i + 1]!;
    }
  } else if (index < blank) {
    for (let i = blank; i > index; i -= size) next[i] = next[i - size]!;
  } else {
    for (let i = blank; i < index; i += size) next[i] = next[i + size]!;
  }
  next[index] = size * size - 1;
  return next;
}

export function makeBadge(make: string): string {
  const words = make
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 1) return (words[0] ?? "").slice(0, 3).toUpperCase();
  return words
    .map((word) => word[0] ?? "")
    .join("")
    .slice(0, 3)
    .toUpperCase();
}

export type Grade = { score: number; strong: boolean };

export function gradePuzzle(tiles: number[], moves: number, elapsedMs: number): Grade {
  if (!puzzleSolved(tiles) || moves < 1 || elapsedMs < 800) {
    return { score: 0, strong: false };
  }
  const score = Math.max(0, 1000 - moves * 4 - Math.floor(elapsedMs / 1000));
  return { score, strong: moves <= 90 && elapsedMs <= 120_000 };
}

export function gradeNumberGuess(guess: number, answer: number, closeBand: number): Grade {
  if (!Number.isFinite(guess)) return { score: 0, strong: false };
  const error = Math.abs(Math.trunc(guess) - answer);
  return { score: Math.max(0, 100 - error), strong: error <= closeBand };
}

export function gradeChoice(correct: boolean): Grade {
  return { score: correct ? 100 : 0, strong: correct };
}

export function gradeLights(reactionMs: number, falseStart: boolean): Grade {
  if (falseStart || !Number.isFinite(reactionMs) || reactionMs < 80) {
    return { score: 0, strong: false };
  }
  return { score: Math.max(0, 800 - Math.trunc(reactionMs)), strong: reactionMs <= 420 };
}

export function compareScores(left: number, right: number): "challenger" | "opponent" | "draw" {
  if (left > right) return "challenger";
  if (right > left) return "opponent";
  return "draw";
}

export function parScore(game: BayGameId, seed: number): number {
  const wobble = Math.floor(mulberry32(seed)() * 18);
  switch (game) {
    case "puzzle":
      return 420 + wobble;
    case "logo":
    case "name-car":
    case "higher-lower":
      return 50;
    case "horsepower":
      return 70 + (wobble % 8);
    case "year":
      return 88 + (wobble % 6);
    case "lights":
      return 360 + wobble;
    default: {
      const _exhaustive: never = game;
      return _exhaustive;
    }
  }
}

export function coinsForRound(input: {
  mode: "solo" | "challenge";
  strong: boolean;
  result: "solo" | "win" | "loss" | "draw";
  capped: boolean;
}): { player: number; opponent: number } {
  if (input.capped) return { player: 0, opponent: 0 };
  if (input.mode === "solo") {
    return { player: BAY_GAME_PLAY_COINS + (input.strong ? BAY_GAME_SOLO_BONUS : 0), opponent: 0 };
  }
  if (input.result === "win") {
    return { player: BAY_GAME_PLAY_COINS + BAY_GAME_WIN_COINS, opponent: BAY_GAME_PLAY_COINS };
  }
  if (input.result === "draw") {
    return { player: BAY_GAME_PLAY_COINS + BAY_GAME_DRAW_COINS, opponent: BAY_GAME_PLAY_COINS + BAY_GAME_DRAW_COINS };
  }
  return { player: BAY_GAME_PLAY_COINS, opponent: BAY_GAME_PLAY_COINS + BAY_GAME_WIN_COINS };
}
