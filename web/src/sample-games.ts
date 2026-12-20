/** Sample-bay games when the live API is unreachable. */
import {
  BAY_GAME_DAILY_CAP,
  coinsForRound,
  compareScores,
  gradeChoice,
  gradeLights,
  gradeNumberGuess,
  gradePuzzle,
  isBayGameId,
  londonDay,
  mulberry32,
  parScore,
  type BayGameId,
} from "./bay-games";
import { buildSampleListings } from "./catalogue-seed";
import type { ListingDetail } from "./cars";
import { loadSampleSession } from "./sample-auth";
import { sampleBayUser, sampleRememberBayBalance } from "./sample-bay";
import { emblemForMake } from "./make-emblems";
import { sampleCreditCoins } from "./sample-trade";

export type BayGameCar = {
  listingId: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
  year: number | null;
};

export type BayGameStart = {
  roundId: number;
  game: BayGameId;
  mode: "solo" | "challenge";
  seed: number;
  opponent: { id: number; displayName: string } | null;
  remainingToday: number;
  car: BayGameCar;
  secondCar?: BayGameCar;
  badgeImage?: string;
  options?: string[];
  goDelayMs?: number;
};

export type BayGameFinish = {
  score: number;
  strong: boolean;
  opponentScore: number | null;
  result: "solo" | "win" | "loss" | "draw";
  coinsAwarded: number;
  opponentCoinsAwarded: number;
  balance: number;
  reveal: string;
  capped: boolean;
  remainingToday: number;
};

type Secret = {
  answerMake?: string;
  answerYear?: number;
  answerBhp?: number;
  correctChoice?: string;
  leftBhp?: number;
  rightBhp?: number;
};

type Round = {
  id: number;
  userId: number;
  game: BayGameId;
  mode: "solo" | "challenge";
  seed: number;
  listingId: number;
  opponentUserId: number | null;
  secret: Secret;
  status: "open" | "finished";
  score: number | null;
  result: string | null;
  coinsAwarded: number;
  day: string;
  finishedAt: string | null;
};

const rounds: Round[] = [];
let nextRoundId = 1;

function requireUser() {
  const session = loadSampleSession();
  if (!session) throw new Error("Sign in to play a bay game.");
  return session.user;
}

function publicCar(car: ListingDetail, hide: { year?: boolean; name?: boolean } = {}): BayGameCar {
  return {
    listingId: car.id,
    make: hide.name ? "" : car.make,
    model: hide.name ? "" : car.model,
    trimName: hide.name ? "" : car.trimName,
    bodyType: car.bodyType,
    colour: car.colour,
    year: hide.year || hide.name ? null : car.year,
  };
}

function pickCar(cars: ListingDetail[], seed: number, salt = 0): ListingDetail {
  const index = Math.floor(mulberry32(seed + salt)() * cars.length);
  const car = cars[index] ?? cars[0];
  if (!car) throw new Error("No cars in the bay.");
  return car;
}

function choiceOptions(correct: string, pool: string[], seed: number): string[] {
  const unique = [...new Set(pool.filter((item) => item && item !== correct))];
  const rand = mulberry32(seed + 17);
  const picked: string[] = [];
  while (picked.length < 3 && unique.length > 0) {
    const index = Math.floor(rand() * unique.length);
    const [item] = unique.splice(index, 1);
    if (item) picked.push(item);
  }
  const options = [correct, ...picked];
  for (let i = options.length - 1; i > 0; i -= 1) {
    const j = Math.floor(rand() * (i + 1));
    const swap = options[i] ?? correct;
    options[i] = options[j] ?? correct;
    options[j] = swap;
  }
  return options;
}

function playedToday(userId: number): number {
  const day = londonDay();
  return rounds.filter((round) => round.userId === userId && round.status === "finished" && round.day === day).length;
}

function bestScore(userId: number, game: BayGameId): number | null {
  const scores = rounds
    .filter((round) => round.userId === userId && round.game === game && round.status === "finished" && round.score != null)
    .map((round) => round.score as number);
  if (scores.length === 0) return null;
  return Math.max(...scores);
}

function deal(game: BayGameId, seed: number) {
  const cars = buildSampleListings();
  const logoCars = game === "logo" ? cars.filter((row) => emblemForMake(row.make)) : cars;
  if (game === "logo" && logoCars.length === 0) throw new Error("No make badges in the bay.");
  const pool = game === "logo" ? logoCars : cars;
  const car = pickCar(pool, seed);
  const secret: Secret = {};
  const pub: Omit<BayGameStart, "roundId" | "game" | "mode" | "seed" | "opponent" | "remainingToday"> = {
    car: publicCar(car, { year: game === "year", name: game === "logo" || game === "name-car" }),
  };
  if (game === "logo") {
    const badgeImage = emblemForMake(car.make);
    if (!badgeImage) throw new Error("That make has no badge.");
    secret.correctChoice = car.make;
    secret.answerMake = car.make;
    pub.badgeImage = badgeImage;
    pub.options = choiceOptions(
      car.make,
      logoCars.map((row) => row.make),
      seed,
    );
  } else if (game === "name-car") {
    const correct = `${car.make} ${car.model}`;
    secret.correctChoice = correct;
    pub.options = choiceOptions(correct, cars.map((row) => `${row.make} ${row.model}`), seed);
  } else if (game === "horsepower") {
    secret.answerBhp = car.bhp;
  } else if (game === "year") {
    secret.answerYear = car.year;
  } else if (game === "higher-lower") {
    let other = pickCar(cars, seed, 91);
    if (other.id === car.id || other.bhp === car.bhp) {
      other = cars.find((row) => row.id !== car.id && row.bhp !== car.bhp) ?? other;
    }
    const leftFirst = mulberry32(seed + 3)() < 0.5;
    const left = leftFirst ? car : other;
    const right = leftFirst ? other : car;
    secret.leftBhp = left.bhp;
    secret.rightBhp = right.bhp;
    secret.correctChoice = left.bhp >= right.bhp ? "left" : "right";
    pub.car = publicCar(left);
    pub.secondCar = publicCar(right);
  } else if (game === "lights") {
    pub.goDelayMs = 1600 + Math.floor(mulberry32(seed + 5)() * 1800);
  }
  return { car, secret, pub };
}

export function sampleBayGamesStatus(): { dailyCap: number; playedToday: number; remainingToday: number } {
  const user = requireUser();
  const played = playedToday(user.id);
  return {
    dailyCap: BAY_GAME_DAILY_CAP,
    playedToday: played,
    remainingToday: Math.max(0, BAY_GAME_DAILY_CAP - played),
  };
}

export function sampleBayGameHistory(): {
  rounds: Array<{
    id: number;
    game: string;
    mode: string;
    score: number | null;
    result: string | null;
    coinsAwarded: number;
    finishedAt: string | null;
  }>;
} {
  const user = requireUser();
  return {
    rounds: rounds
      .filter((round) => round.userId === user.id && round.status === "finished")
      .slice()
      .reverse()
      .slice(0, 12)
      .map((round) => ({
        id: round.id,
        game: round.game,
        mode: round.mode,
        score: round.score,
        result: round.result,
        coinsAwarded: round.coinsAwarded,
        finishedAt: round.finishedAt,
      })),
  };
}

export function sampleStartBayGame(input: {
  game: string;
  mode: "solo" | "challenge";
  opponentUserId?: number;
}): BayGameStart {
  const user = requireUser();
  if (!isBayGameId(input.game)) throw new Error("Pick a bay game.");
  let opponent: { id: number; displayName: string } | null = null;
  if (input.mode === "challenge") {
    if (!input.opponentUserId || input.opponentUserId === user.id) {
      throw new Error("Pick another member to play.");
    }
    const found = sampleBayUser(input.opponentUserId);
    if (!found) throw new Error("That member is not in the bay.");
    opponent = { id: found.id, displayName: found.displayName };
  }
  const seed = Math.floor(Math.random() * 1_000_000_000) + 1;
  const dealt = deal(input.game, seed);
  const round: Round = {
    id: nextRoundId,
    userId: user.id,
    game: input.game,
    mode: input.mode,
    seed,
    listingId: dealt.car.id,
    opponentUserId: opponent?.id ?? null,
    secret: dealt.secret,
    status: "open",
    score: null,
    result: null,
    coinsAwarded: 0,
    day: londonDay(),
    finishedAt: null,
  };
  nextRoundId += 1;
  rounds.push(round);
  return {
    roundId: round.id,
    game: input.game,
    mode: input.mode,
    seed,
    opponent,
    remainingToday: Math.max(0, BAY_GAME_DAILY_CAP - playedToday(user.id)),
    ...dealt.pub,
  };
}

export function sampleFinishBayGame(input: {
  roundId: number;
  tiles?: number[];
  moves?: number;
  elapsedMs?: number;
  guess?: number;
  choice?: string;
  reactionMs?: number;
  falseStart?: boolean;
}): BayGameFinish {
  const user = requireUser();
  const round = rounds.find((row) => row.id === input.roundId && row.userId === user.id);
  if (!round) throw new Error("That round is not yours.");
  if (round.status !== "open") throw new Error("That round is already finished.");
  const game = round.game;
  let grade = { score: 0, strong: false };
  let reveal = "";
  if (game === "puzzle") {
    grade = gradePuzzle(input.tiles ?? [], input.moves ?? 0, input.elapsedMs ?? 0);
    reveal = grade.score > 0 ? "Puzzle complete." : "Finish the puzzle to score.";
  } else if (game === "logo" || game === "name-car" || game === "higher-lower") {
    const correct = (input.choice ?? "") === round.secret.correctChoice;
    grade = gradeChoice(correct);
    reveal =
      game === "higher-lower"
        ? `Left ${round.secret.leftBhp ?? "?"} BHP, right ${round.secret.rightBhp ?? "?"} BHP.`
        : `Answer: ${round.secret.correctChoice ?? ""}.`;
  } else if (game === "horsepower") {
    grade = gradeNumberGuess(input.guess ?? Number.NaN, round.secret.answerBhp ?? 0, 25);
    reveal = `That car has ${round.secret.answerBhp ?? "?"} BHP.`;
  } else if (game === "year") {
    grade = gradeNumberGuess(input.guess ?? Number.NaN, round.secret.answerYear ?? 0, 2);
    reveal = `That car is a ${round.secret.answerYear ?? "?"}.`;
  } else if (game === "lights") {
    grade = gradeLights(input.reactionMs ?? 0, Boolean(input.falseStart));
    reveal = input.falseStart ? "Jumped the lights." : `Reaction ${input.reactionMs ?? 0} ms.`;
  }

  let result: BayGameFinish["result"] = "solo";
  let opponentScore: number | null = null;
  if (round.mode === "challenge" && round.opponentUserId) {
    opponentScore = bestScore(round.opponentUserId, game) ?? parScore(game, round.seed);
    const compared = compareScores(grade.score, opponentScore);
    result = compared === "challenger" ? "win" : compared === "opponent" ? "loss" : "draw";
  }

  const played = playedToday(user.id);
  const capped = played >= BAY_GAME_DAILY_CAP;
  const coins = coinsForRound({ mode: round.mode, strong: grade.strong, result, capped });
  const live = sampleBayUser(user.id) ?? user;
  let balance = live.coinBalance;
  if (coins.player > 0) {
    balance = sampleCreditCoins(live, coins.player, "play_reward", `${game} ${round.mode}`, round.listingId);
    sampleRememberBayBalance(live, balance);
  }
  if (round.opponentUserId && coins.opponent > 0) {
    const opponent = sampleBayUser(round.opponentUserId);
    if (opponent) {
      const next = sampleCreditCoins(
        opponent,
        coins.opponent,
        "play_reward",
        `${game} challenge from ${user.displayName}`,
        round.listingId,
      );
      sampleRememberBayBalance(opponent, next);
    }
  }
  round.status = "finished";
  round.score = grade.score;
  round.result = result;
  round.coinsAwarded = coins.player;
  round.finishedAt = new Date().toISOString();
  return {
    score: grade.score,
    strong: grade.strong,
    opponentScore,
    result,
    coinsAwarded: coins.player,
    opponentCoinsAwarded: coins.opponent,
    balance,
    reveal,
    capped,
    remainingToday: Math.max(0, BAY_GAME_DAILY_CAP - played - 1),
  };
}

export function exportSampleGamesSnapshot(): { rounds: Round[]; nextRoundId: number } {
  return { rounds: rounds.map((round) => ({ ...round, secret: { ...round.secret } })), nextRoundId };
}

export function restoreSampleGamesSnapshot(snapshot: { rounds?: Round[]; nextRoundId?: number }): void {
  rounds.length = 0;
  for (const round of snapshot.rounds ?? []) {
    if (!round || !isBayGameId(round.game)) continue;
    rounds.push({ ...round, secret: { ...round.secret } });
  }
  if (Number.isFinite(snapshot.nextRoundId) && (snapshot.nextRoundId ?? 0) > 0) {
    nextRoundId = snapshot.nextRoundId as number;
  }
}

export function resetSampleGames(): void {
  rounds.length = 0;
  nextRoundId = 1;
}
