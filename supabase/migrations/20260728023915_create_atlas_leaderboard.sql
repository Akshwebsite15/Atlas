/*
# Create Atlas leaderboard table

1. New Tables
- `atlas_players`
  - `id` (uuid, primary key)
  - `player_name` (text, unique) — the hero name the player chooses
  - `level` (int, default 1)
  - `xp` (int, default 0)
  - `coins` (int, default 0)
  - `gems` (int, default 0)
  - `quests_completed` (int, default 0)
  - `discoveries` (int, default 0)
  - `avatar` (text) — avatar key string
  - `faction` (text) — faction key string
  - `updated_at` (timestamptz, default now())
2. Security
- Enable RLS on `atlas_players`.
- Allow anon + authenticated CRUD because the data is intentionally shared/public
  for the leaderboard (single-tenant, no sign-in app).
3. Notes
- The app has no sign-in screen, so all policies must allow the anon role.
- `player_name` is unique to prevent duplicate leaderboard entries.
*/

CREATE TABLE IF NOT EXISTS atlas_players (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  player_name text UNIQUE NOT NULL,
  level int NOT NULL DEFAULT 1,
  xp int NOT NULL DEFAULT 0,
  coins int NOT NULL DEFAULT 0,
  gems int NOT NULL DEFAULT 0,
  quests_completed int NOT NULL DEFAULT 0,
  discoveries int NOT NULL DEFAULT 0,
  avatar text NOT NULL DEFAULT 'explorer',
  faction text NOT NULL DEFAULT 'wardens',
  updated_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE atlas_players ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "anon_select_atlas_players" ON atlas_players;
CREATE POLICY "anon_select_atlas_players" ON atlas_players FOR SELECT
  TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "anon_insert_atlas_players" ON atlas_players;
CREATE POLICY "anon_insert_atlas_players" ON atlas_players FOR INSERT
  TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "anon_update_atlas_players" ON atlas_players;
CREATE POLICY "anon_update_atlas_players" ON atlas_players FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "anon_delete_atlas_players" ON atlas_players;
CREATE POLICY "anon_delete_atlas_players" ON atlas_players FOR DELETE
  TO anon, authenticated USING (true);

CREATE INDEX IF NOT EXISTS idx_atlas_players_xp ON atlas_players (xp DESC);
CREATE INDEX IF NOT EXISTS idx_atlas_players_level ON atlas_players (level DESC);
