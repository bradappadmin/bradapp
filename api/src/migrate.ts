import { readFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { closePool, getPool } from "./db.js";
import { loadEnv } from "./env.js";

loadEnv();

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export async function runMigrations(): Promise<void> {
  const pool = getPool();
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id VARCHAR(255) NOT NULL PRIMARY KEY,
      applied_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
    )
  `);

  const migrationsDir = path.resolve(__dirname, "../migrations");
  const files = [
    "001_users.sql",
    "002_cars.sql",
    "003_coins.sql",
    "004_play.sql",
    "005_reviews.sql",
    "006_admin.sql",
    "007_daily_login.sql",
    "008_account_frozen.sql",
    "009_favourites.sql",
    "010_review_likes.sql",
    "011_featured_review.sql",
    "012_family_invite_codes.sql",
    "013_drag_race_reviews.sql",
    "014_member_bio.sql",
    "015_app_settings.sql",
    "016_top_trumps_win_streak.sql",
    "017_showcase_listing.sql",
    "018_weekly_top_trumps_cup.sql",
    "019_brad_coin_gift.sql",
    "020_login_streak.sql",
    "021_bay_games.sql",
  ];


  for (const file of files) {
    const [rows] = await pool.query("SELECT id FROM schema_migrations WHERE id = ?", [file]);
    if (Array.isArray(rows) && rows.length > 0) {
      continue;
    }

    const sql = await readFile(path.join(migrationsDir, file), "utf8");
    const statements = sql
      .split(";")
      .map((s) => s.trim())
      .filter(Boolean);

    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();
      for (const statement of statements) {
        await connection.query(statement);
      }
      await connection.query("INSERT INTO schema_migrations (id) VALUES (?)", [file]);
      await connection.commit();
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}

async function main(): Promise<void> {
  try {
    await runMigrations();
    console.log("Migrations applied.");
  } finally {
    await closePool();
  }
}

const isDirectRun = process.argv[1]?.endsWith("migrate.ts") || process.argv[1]?.endsWith("migrate.js");
if (isDirectRun) {
  main().catch((error: unknown) => {
    console.error(error);
    process.exit(1);
  });
}
