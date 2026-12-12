-- Solo and challenge rounds for bay games beyond Top Trumps.
CREATE TABLE IF NOT EXISTS bay_game_rounds (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  user_id BIGINT UNSIGNED NOT NULL,
  opponent_user_id BIGINT UNSIGNED NULL,
  game VARCHAR(32) NOT NULL,
  mode ENUM('solo', 'challenge') NOT NULL,
  seed INT NOT NULL,
  listing_id BIGINT UNSIGNED NULL,
  second_listing_id BIGINT UNSIGNED NULL,
  secret_json TEXT NOT NULL,
  public_json TEXT NOT NULL,
  status ENUM('open', 'finished') NOT NULL DEFAULT 'open',
  score INT NULL,
  opponent_score INT NULL,
  result VARCHAR(16) NULL,
  coins_awarded INT NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  finished_at TIMESTAMP NULL DEFAULT NULL,
  CONSTRAINT bay_game_user_fk FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
  CONSTRAINT bay_game_opponent_fk FOREIGN KEY (opponent_user_id) REFERENCES users(id) ON DELETE SET NULL,
  KEY bay_game_user_idx (user_id, created_at),
  KEY bay_game_game_idx (game, user_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
