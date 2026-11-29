-- sql/01_schema_and_views.sql
-- Rebuilds clean_data/BBGM.duckdb from staged CSVs and defines analytical views.

DROP VIEW IF EXISTS v_position_rating_summary;
DROP VIEW IF EXISTS v_player_modeling_base;
DROP VIEW IF EXISTS v_game_team_weighted_ratings;
DROP VIEW IF EXISTS v_team_season_summary;

DROP TABLE IF EXISTS player_season_stats;
DROP TABLE IF EXISTS player_skills;
DROP TABLE IF EXISTS player_ratings;
DROP TABLE IF EXISTS player_game_stats;
DROP TABLE IF EXISTS team_game_stats;
DROP TABLE IF EXISTS games;
DROP TABLE IF EXISTS teams;

-- Legacy tables dropped cleanly if rebuilding an older DB file.
DROP TABLE IF EXISTS game_results;
DROP TABLE IF EXISTS game_player_results;
DROP TABLE IF EXISTS player_results;

CREATE TABLE teams AS
SELECT * FROM read_csv_auto('clean_data/staging/teams.csv', header = true);

CREATE TABLE games AS
SELECT * FROM read_csv_auto('clean_data/staging/games.csv', header = true);

CREATE TABLE team_game_stats AS
SELECT * FROM read_csv_auto('clean_data/staging/team_game_stats.csv', header = true);

CREATE TABLE player_game_stats AS
SELECT * FROM read_csv_auto('clean_data/staging/player_game_stats.csv', header = true);

CREATE TABLE player_ratings AS
SELECT * FROM read_csv_auto('clean_data/staging/player_ratings.csv', header = true);

CREATE TABLE player_skills AS
SELECT * FROM read_csv_auto('clean_data/staging/player_skills.csv', header = true);

CREATE TABLE player_season_stats AS
SELECT * FROM read_csv_auto('clean_data/staging/player_season_stats.csv', header = true);

-- 1. Regular-season team summary (record, scoring margin, shooting, pace proxies).
CREATE VIEW v_team_season_summary AS
SELECT
  tgs.season,
  tgs.tid,
  t.abbrev,
  t.region || ' ' || t.name AS team_name,
  t.cid,
  t.did,
  COUNT(*) AS games_played,
  SUM(tgs.won) AS wins,
  COUNT(*) - SUM(tgs.won) AS losses,
  ROUND(AVG(tgs.won), 4) AS win_pct,
  ROUND(AVG(tgs.pts), 2) AS ppg,
  ROUND(AVG(tgs.opp_pts), 2) AS opp_ppg,
  ROUND(AVG(tgs.margin), 2) AS avg_margin,
  ROUND(AVG(tgs.team_ovr), 2) AS avg_ovr,
  ROUND(SUM(tgs.fg) * 1.0 / NULLIF(SUM(tgs.fga), 0), 4) AS fg_pct,
  ROUND(SUM(tgs.tp) * 1.0 / NULLIF(SUM(tgs.tpa), 0), 4) AS tp_pct,
  ROUND((SUM(tgs.fg) + 0.5 * SUM(tgs.tp)) * 1.0 / NULLIF(SUM(tgs.fga), 0), 4) AS efg_pct,
  ROUND(SUM(tgs.tov) * 1.0 / COUNT(*), 2) AS tov_pg,
  ROUND((SUM(tgs.orb) + SUM(tgs.drb)) * 1.0 / COUNT(*), 2) AS reb_pg
FROM team_game_stats tgs
JOIN teams t ON tgs.tid = t.tid
WHERE tgs.playoffs = false
GROUP BY tgs.season, tgs.tid, t.abbrev, t.region, t.name, t.cid, t.did;

-- 2. Minutes-weighted team rating profile per game (regular season).
CREATE VIEW v_game_team_weighted_ratings AS
SELECT
  pgs.gid,
  pgs.season,
  pgs.playoffs,
  pgs.tid,
  tgs.opp_tid,
  tgs.won,
  tgs.pts,
  tgs.opp_pts,
  tgs.margin,
  SUM(pgs.min) AS total_min,
  SUM(pgs.min * pr.ovr)  / NULLIF(SUM(pgs.min), 0) AS w_ovr,
  SUM(pgs.min * pr.hgt)  / NULLIF(SUM(pgs.min), 0) AS w_hgt,
  SUM(pgs.min * pr.stre) / NULLIF(SUM(pgs.min), 0) AS w_stre,
  SUM(pgs.min * pr.spd)  / NULLIF(SUM(pgs.min), 0) AS w_spd,
  SUM(pgs.min * pr.jmp)  / NULLIF(SUM(pgs.min), 0) AS w_jmp,
  SUM(pgs.min * pr.endu) / NULLIF(SUM(pgs.min), 0) AS w_endu,
  SUM(pgs.min * pr.ins)  / NULLIF(SUM(pgs.min), 0) AS w_ins,
  SUM(pgs.min * pr.dnk)  / NULLIF(SUM(pgs.min), 0) AS w_dnk,
  SUM(pgs.min * pr.ft)   / NULLIF(SUM(pgs.min), 0) AS w_ft,
  SUM(pgs.min * pr.fg)   / NULLIF(SUM(pgs.min), 0) AS w_fg,
  SUM(pgs.min * pr.tp)   / NULLIF(SUM(pgs.min), 0) AS w_tp,
  SUM(pgs.min * pr.diq)  / NULLIF(SUM(pgs.min), 0) AS w_diq,
  SUM(pgs.min * pr.oiq)  / NULLIF(SUM(pgs.min), 0) AS w_oiq,
  SUM(pgs.min * pr.drb)  / NULLIF(SUM(pgs.min), 0) AS w_drb,
  SUM(pgs.min * pr.pss)  / NULLIF(SUM(pgs.min), 0) AS w_pss,
  SUM(pgs.min * pr.reb)  / NULLIF(SUM(pgs.min), 0) AS w_reb
FROM player_game_stats pgs
JOIN player_ratings pr
  ON pgs.pid = pr.pid AND pgs.season = pr.season
JOIN team_game_stats tgs
  ON pgs.gid = tgs.gid AND pgs.tid = tgs.tid
WHERE pgs.min > 0
GROUP BY pgs.gid, pgs.season, pgs.playoffs, pgs.tid, tgs.opp_tid, tgs.won, tgs.pts, tgs.opp_pts, tgs.margin;

-- 3. Player-season modeling table (regular season ratings joined with impact stats).
CREATE VIEW v_player_modeling_base AS
SELECT
  pr.pid,
  pr.season,
  pr.full_name,
  pss.primary_tid AS tid,
  t.abbrev AS team_abbrev,
  pr.pos,
  pr.pos_group,
  pr.archetype,
  pr.ovr,
  pr.pot,
  pr.skills_str,
  pr.hgt, pr.stre, pr.spd, pr.jmp, pr.endu,
  pr.ins, pr.dnk, pr.ft, pr.fg, pr.tp,
  pr.diq, pr.oiq, pr.drb, pr.pss, pr.reb,
  pss.gp,
  pss.gs,
  pss.min,
  pss.pts,
  pss.pm,
  pss.pm100,
  pss.on_off100,
  pss.ortg,
  pss.drtg,
  pss.per,
  pss.ows,
  pss.dws,
  pss.ws,
  pss.ws48,
  pss.obpm,
  pss.dbpm,
  pss.bpm,
  pss.vorp,
  pss.ewa,
  pss.usgp,
  pss.ts_pct
FROM player_ratings pr
JOIN player_season_stats pss
  ON pr.pid = pss.pid AND pr.season = pss.season
LEFT JOIN teams t
  ON pss.primary_tid = t.tid
WHERE pss.playoffs = false;

-- 4. Position-level attribute averages (qualified rotation players >= 250 min).
CREATE VIEW v_position_rating_summary AS
SELECT
  pos_group,
  archetype,
  COUNT(*) AS n_players,
  ROUND(AVG(ovr), 1) AS avg_ovr,
  ROUND(AVG(bpm), 2) AS avg_bpm,
  ROUND(AVG(ws48), 4) AS avg_ws48,
  ROUND(AVG(hgt), 1) AS hgt,
  ROUND(AVG(stre), 1) AS stre,
  ROUND(AVG(spd), 1) AS spd,
  ROUND(AVG(jmp), 1) AS jmp,
  ROUND(AVG(endu), 1) AS endu,
  ROUND(AVG(ins), 1) AS ins,
  ROUND(AVG(dnk), 1) AS dnk,
  ROUND(AVG(ft), 1) AS ft,
  ROUND(AVG(fg), 1) AS fg,
  ROUND(AVG(tp), 1) AS tp,
  ROUND(AVG(diq), 1) AS diq,
  ROUND(AVG(oiq), 1) AS oiq,
  ROUND(AVG(drb), 1) AS drb,
  ROUND(AVG(pss), 1) AS pss,
  ROUND(AVG(reb), 1) AS reb
FROM v_player_modeling_base
WHERE min >= 250
GROUP BY pos_group, archetype;
