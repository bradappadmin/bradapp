import { Router, type Response } from "express";
import { z } from "zod";
import { requireAuth, type AuthedRequest } from "./auth-middleware.js";
import {
  BAY_GAME_DAILY_CAP,
  coinsForRound,
  compareScores,
  gradeChoice,
  gradeLights,
  gradeNumberGuess,
  gradePuzzle,
  isBayGameId,
  mulberry32,
  parScore,
  type BayGameId,
} from "./bay-games.js";
import { applyCoinDelta, londonClaimDate } from "./coins.js";
import { getPool, type ResultSetHeader, type RowDataPacket } from "./db.js";
import { emblemForMake } from "./make-emblems.js";

const startSchema = z.object({
  game: z.string(),
  mode: z.enum(["solo", "challenge"]),
  opponentUserId: z.number().int().positive().optional(),
});

const finishSchema = z.object({
  roundId: z.number().int().positive(),
  tiles: z.array(z.number().int().min(0).max(8)).length(9).optional(),
  moves: z.number().int().min(0).max(400).optional(),
  elapsedMs: z.number().int().min(0).max(15 * 60 * 1000).optional(),
  guess: z.number().finite().optional(),
  choice: z.string().max(160).optional(),
  reactionMs: z.number().int().min(0).max(10_000).optional(),
  falseStart: z.boolean().optional(),
});

type CarRow = RowDataPacket & {
  id: number;
  make: string;
  model: string;
  trim_name: string;
  body_type: string;
  colour: string;
  year: number;
  bhp: number;
};

type RoundRow = RowDataPacket & {
  id: number;
  user_id: number;
  opponent_user_id: number | null;
  game: string;
  mode: "solo" | "challenge";
  seed: number;
  listing_id: number | null;
  secret_json: string;
  status: "open" | "finished";
};

type PublicCar = {
  listingId: number;
  make: string;
  model: string;
  trimName: string;
  bodyType: string;
  colour: string;
  year: number | null;
};

type Secret = {
  answerMake?: string;
  answerYear?: number;
  answerBhp?: number;
  correctChoice?: string;
  leftBhp?: number;
  rightBhp?: number;
};

function publicCar(row: CarRow, hide: { year?: boolean; name?: boolean } = {}): PublicCar {
  return {
    listingId: row.id,
    make: hide.name ? "" : row.make,
    model: hide.name ? "" : row.model,
    trimName: hide.name ? "" : row.trim_name,
    bodyType: row.body_type,
    colour: row.colour,
    year: hide.year || hide.name ? null : Number(row.year),
  };
}

async function loadCars(): Promise<CarRow[]> {
  const pool = getPool();
  const [rows] = await pool.query<CarRow[]>(
    `SELECT l.id, l.colour, l.year, cm.make, cm.model, cm.trim_name, cm.body_type, cm.bhp
     FROM listings l
     INNER JOIN car_models cm ON cm.id = l.car_model_id
     ORDER BY l.id ASC`,
  );
  return rows;
}

function pickCar(cars: CarRow[], seed: number, salt = 0): CarRow {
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

async function finishedToday(userId: number): Promise<number> {
  const pool = getPool();
  const day = londonClaimDate();
  const [rows] = await pool.query<(RowDataPacket & { created_at: Date })[]>(
    `SELECT created_at FROM bay_game_rounds
     WHERE user_id = ? AND status = 'finished' AND created_at >= (UTC_TIMESTAMP() - INTERVAL 2 DAY)`,
    [userId],
  );
  return rows.filter((row) => londonClaimDate(new Date(row.created_at)) === day).length;
}

async function bestScore(userId: number, game: BayGameId): Promise<number | null> {
  const pool = getPool();
  const [rows] = await pool.query<(RowDataPacket & { best: number | null })[]>(
    `SELECT MAX(score) AS best FROM bay_game_rounds
     WHERE user_id = ? AND game = ? AND status = 'finished'`,
    [userId, game],
  );
  const best = rows[0]?.best;
  return best == null ? null : Number(best);
}

function deal(game: BayGameId, cars: CarRow[], seed: number) {
  const logoCars = game === "logo" ? cars.filter((row) => emblemForMake(row.make)) : cars;
  if (game === "logo" && logoCars.length === 0) throw new Error("No make badges in the bay.");
  const pool = game === "logo" ? logoCars : cars;
  const car = pickCar(pool, seed);
  const secret: Secret = {};
  const publicRound: Record<string, unknown> = {
    car: publicCar(car, {
      year: game === "year",
      name: game === "logo" || game === "name-car",
    }),
  };

  if (game === "logo") {
    const badgeImage = emblemForMake(car.make);
    if (!badgeImage) throw new Error("That make has no badge.");
    const makes = logoCars.map((row) => row.make);
    secret.answerMake = car.make;
    secret.correctChoice = car.make;
    publicRound.badgeImage = badgeImage;
    publicRound.options = choiceOptions(car.make, makes, seed);
  } else if (game === "name-car") {
    const labels = cars.map((row) => `${row.make} ${row.model}`);
    const correct = `${car.make} ${car.model}`;
    secret.correctChoice = correct;
    publicRound.options = choiceOptions(correct, labels, seed);
  } else if (game === "horsepower") {
    secret.answerBhp = Number(car.bhp);
  } else if (game === "year") {
    secret.answerYear = Number(car.year);
  } else if (game === "higher-lower") {
    let other = pickCar(cars, seed, 91);
    if (other.id === car.id || Number(other.bhp) === Number(car.bhp)) {
      other = cars.find((row) => row.id !== car.id && Number(row.bhp) !== Number(car.bhp)) ?? other;
    }
    const leftFirst = mulberry32(seed + 3)() < 0.5;
    const left = leftFirst ? car : other;
    const right = leftFirst ? other : car;
    secret.leftBhp = Number(left.bhp);
    secret.rightBhp = Number(right.bhp);
    secret.correctChoice = Number(left.bhp) >= Number(right.bhp) ? "left" : "right";
    publicRound.car = publicCar(left);
    publicRound.secondCar = publicCar(right);
  } else if (game === "lights") {
    publicRound.goDelayMs = 1600 + Math.floor(mulberry32(seed + 5)() * 1800);
  }

  return { car, secret, publicRound };
}

export function createBayGameRouter(): Router {
  const router = Router();

  router.get("/games", requireAuth, async (req, res: Response) => {
    const user = (req as AuthedRequest).user;
    const played = await finishedToday(user.id);
    res.json({
      dailyCap: BAY_GAME_DAILY_CAP,
      playedToday: played,
      remainingToday: Math.max(0, BAY_GAME_DAILY_CAP - played),
    });
  });

  router.get("/games/history", requireAuth, async (req, res: Response) => {
    const user = (req as AuthedRequest).user;
    const pool = getPool();
    const [rows] = await pool.query<
      (RowDataPacket & {
        id: number;
        game: string;
        mode: string;
        score: number | null;
        result: string | null;
        coins_awarded: number;
        finished_at: Date | null;
      })[]
    >(
      `SELECT id, game, mode, score, result, coins_awarded, finished_at
       FROM bay_game_rounds
       WHERE user_id = ? AND status = 'finished'
       ORDER BY id DESC
       LIMIT 12`,
      [user.id],
    );
    res.json({
      rounds: rows.map((row) => ({
        id: row.id,
        game: row.game,
        mode: row.mode,
        score: row.score,
        result: row.result,
        coinsAwarded: row.coins_awarded,
        finishedAt: row.finished_at ? new Date(row.finished_at).toISOString() : null,
      })),
    });
  });

  router.post("/games/start", requireAuth, async (req, res: Response) => {
    const user = (req as AuthedRequest).user;
    const parsed = startSchema.safeParse(req.body);
    if (!parsed.success || !isBayGameId(parsed.data.game)) {
      res.status(400).json({ error: "validation_error", message: "Pick a bay game." });
      return;
    }
    const game = parsed.data.game;
    let opponent: { id: number; displayName: string } | null = null;
    if (parsed.data.mode === "challenge") {
      const opponentId = parsed.data.opponentUserId;
      if (!opponentId || opponentId === user.id) {
        res.status(400).json({ error: "validation_error", message: "Pick another member to play." });
        return;
      }
      const pool = getPool();
      const [rows] = await pool.query<(RowDataPacket & { id: number; display_name: string })[]>(
        "SELECT id, display_name FROM users WHERE id = ? LIMIT 1",
        [opponentId],
      );
      if (!rows[0]) {
        res.status(404).json({ error: "not_found", message: "That member is not in the bay." });
        return;
      }
      opponent = { id: rows[0].id, displayName: rows[0].display_name };
    }

    const cars = await loadCars();
    if (cars.length < 2) {
      res.status(503).json({ error: "unavailable", message: "The bay needs more cars before this game can deal." });
      return;
    }
    const seed = Math.floor(Math.random() * 1_000_000_000) + 1;
    const dealt = deal(game, cars, seed);
    const played = await finishedToday(user.id);
    const pool = getPool();
    const [inserted] = await pool.query<ResultSetHeader>(
      `INSERT INTO bay_game_rounds
        (user_id, opponent_user_id, game, mode, seed, listing_id, second_listing_id, secret_json, public_json)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        user.id,
        opponent?.id ?? null,
        game,
        parsed.data.mode,
        seed,
        dealt.car.id,
        typeof dealt.publicRound.secondCar === "object" && dealt.publicRound.secondCar
          ? (dealt.publicRound.secondCar as PublicCar).listingId
          : null,
        JSON.stringify(dealt.secret),
        JSON.stringify(dealt.publicRound),
      ],
    );

    res.json({
      roundId: inserted.insertId,
      game,
      mode: parsed.data.mode,
      seed,
      opponent,
      remainingToday: Math.max(0, BAY_GAME_DAILY_CAP - played),
      ...dealt.publicRound,
    });
  });

  router.post("/games/finish", requireAuth, async (req, res: Response) => {
    const user = (req as AuthedRequest).user;
    const parsed = finishSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: "validation_error", message: "That round could not be scored." });
      return;
    }
    const pool = getPool();
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      const [rows] = await connection.query<RoundRow[]>(
        "SELECT * FROM bay_game_rounds WHERE id = ? FOR UPDATE",
        [parsed.data.roundId],
      );
      const round = rows[0];
      if (!round || round.user_id !== user.id) {
        await connection.rollback();
        res.status(404).json({ error: "not_found", message: "That round is not yours." });
        return;
      }
      if (round.status !== "open" || !isBayGameId(round.game)) {
        await connection.rollback();
        res.status(409).json({ error: "conflict", message: "That round is already finished." });
        return;
      }
      const game = round.game;
      const secret = JSON.parse(round.secret_json) as Secret;
      let grade = { score: 0, strong: false };
      let reveal = "";
      if (game === "puzzle") {
        grade = gradePuzzle(parsed.data.tiles ?? [], parsed.data.moves ?? 0, parsed.data.elapsedMs ?? 0);
        reveal = grade.score > 0 ? "Puzzle complete." : "Finish the puzzle to score.";
      } else if (game === "logo" || game === "name-car" || game === "higher-lower") {
        const correct = (parsed.data.choice ?? "") === secret.correctChoice;
        grade = gradeChoice(correct);
        reveal =
          game === "higher-lower"
            ? `Left ${secret.leftBhp ?? "?"} BHP, right ${secret.rightBhp ?? "?"} BHP.`
            : `Answer: ${secret.correctChoice ?? ""}.`;
      } else if (game === "horsepower") {
        grade = gradeNumberGuess(parsed.data.guess ?? Number.NaN, secret.answerBhp ?? 0, 25);
        reveal = `That car has ${secret.answerBhp ?? "?"} BHP.`;
      } else if (game === "year") {
        grade = gradeNumberGuess(parsed.data.guess ?? Number.NaN, secret.answerYear ?? 0, 2);
        reveal = `That car is a ${secret.answerYear ?? "?"}.`;
      } else if (game === "lights") {
        grade = gradeLights(parsed.data.reactionMs ?? 0, Boolean(parsed.data.falseStart));
        reveal = parsed.data.falseStart ? "Jumped the lights." : `Reaction ${parsed.data.reactionMs ?? 0} ms.`;
      }

      let result: "solo" | "win" | "loss" | "draw" = "solo";
      let opponentScore: number | null = null;
      if (round.mode === "challenge" && round.opponent_user_id) {
        const best = await bestScore(round.opponent_user_id, game);
        opponentScore = best ?? parScore(game, round.seed);
        const compared = compareScores(grade.score, opponentScore);
        result = compared === "challenger" ? "win" : compared === "opponent" ? "loss" : "draw";
      }

      const played = await finishedToday(user.id);
      const capped = played >= BAY_GAME_DAILY_CAP;
      const coins = coinsForRound({ mode: round.mode, strong: grade.strong, result, capped });
      let balance = user.coinBalance;
      if (coins.player > 0) {
        balance = await applyCoinDelta(connection, {
          userId: user.id,
          delta: coins.player,
          reason: "play_reward",
          listingId: round.listing_id,
          note: `${game} ${round.mode}`,
        });
      }
      if (round.opponent_user_id && coins.opponent > 0) {
        await applyCoinDelta(connection, {
          userId: round.opponent_user_id,
          delta: coins.opponent,
          reason: "play_reward",
          listingId: round.listing_id,
          note: `${game} challenge from ${user.displayName}`,
        });
      }
      await connection.query(
        `UPDATE bay_game_rounds
         SET status = 'finished', score = ?, opponent_score = ?, result = ?, coins_awarded = ?, finished_at = CURRENT_TIMESTAMP
         WHERE id = ?`,
        [grade.score, opponentScore, result, coins.player, round.id],
      );
      await connection.commit();
      res.json({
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
      });
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  });

  return router;
}
