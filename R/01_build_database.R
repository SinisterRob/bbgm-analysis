#!/usr/bin/env Rscript
# R/01_build_database.R
# Reproducible ETL pipeline: ingests data/BBGM.RDS (or a CLI-specified export),
# writes clean staged CSVs, and builds clean_data/BBGM.duckdb via DuckDB CLI.

args <- commandArgs(trailingOnly = TRUE)
input_override <- if (length(args) >= 1L) args[1] else NULL

# Resolve repository root cleanly regardless of current working directory.
script_arg <- grep("^--file=", commandArgs(trailingOnly = FALSE), value = TRUE)
repo_root <- if (length(script_arg) > 0L) {
  normalizePath(file.path(dirname(sub("^--file=", "", script_arg[1])), ".."),
                winslash = "/", mustWork = TRUE)
} else {
  normalizePath(getwd(), winslash = "/", mustWork = TRUE)
}

source(file.path(repo_root, "R", "00_functions.R"))

input_path <- if (!is.null(input_override)) {
  normalizePath(input_override, winslash = "/", mustWork = TRUE)
} else {
  file.path(repo_root, "data", "BBGM.RDS")
}

staging_dir <- file.path(repo_root, "clean_data", "staging")
db_path     <- file.path(repo_root, "clean_data", "BBGM.duckdb")
sql_path    <- file.path(repo_root, "sql", "01_schema_and_views.sql")

dir.create(staging_dir, recursive = TRUE, showWarnings = FALSE)

cat(sprintf("[ETL] Reading league export: %s\n", input_path))
league <- read_league_export(input_path)

seasons_in_games <- sort(unique(as.integer(league$games$season)))
cat(sprintf("[ETL] Seasons found in games: %s\n", paste(seasons_in_games, collapse = ", ")))

teams_dt             <- extract_teams(league)
games_dt             <- extract_games(league)
team_game_stats_dt   <- extract_team_game_stats(league)
player_game_stats_dt <- extract_player_game_stats(league)
pr_bundle            <- extract_player_ratings_and_skills(league, target_seasons = seasons_in_games)
player_ratings_dt    <- pr_bundle$ratings
player_skills_dt     <- pr_bundle$skills
player_season_dt     <- extract_player_season_stats(league, target_seasons = seasons_in_games)

# Data integrity assertions before writing.
stopifnot(
  nrow(teams_dt) > 0L,
  nrow(games_dt) > 0L,
  nrow(team_game_stats_dt) == 2L * nrow(games_dt),
  !anyDuplicated(games_dt$gid),
  !anyDuplicated(player_ratings_dt[, .(pid, season)]),
  !anyDuplicated(player_season_dt[, .(pid, season, playoffs)])
)

# Write staged CSVs.
fwrite(teams_dt,             file.path(staging_dir, "teams.csv"))
fwrite(games_dt,             file.path(staging_dir, "games.csv"))
fwrite(team_game_stats_dt,   file.path(staging_dir, "team_game_stats.csv"))
fwrite(player_game_stats_dt, file.path(staging_dir, "player_game_stats.csv"))
fwrite(player_ratings_dt,    file.path(staging_dir, "player_ratings.csv"))
fwrite(player_skills_dt,     file.path(staging_dir, "player_skills.csv"))
fwrite(player_season_dt,     file.path(staging_dir, "player_season_stats.csv"))

cat("[ETL] Staged CSVs written:\n")
cat(sprintf("  - teams:               %6d rows\n", nrow(teams_dt)))
cat(sprintf("  - games:               %6d rows (%d reg, %d playoffs)\n",
            nrow(games_dt), sum(!games_dt$playoffs), sum(games_dt$playoffs)))
cat(sprintf("  - team_game_stats:     %6d rows\n", nrow(team_game_stats_dt)))
cat(sprintf("  - player_game_stats:   %6d rows\n", nrow(player_game_stats_dt)))
cat(sprintf("  - player_ratings:      %6d rows\n", nrow(player_ratings_dt)))
cat(sprintf("  - player_skills:       %6d rows\n", nrow(player_skills_dt)))
cat(sprintf("  - player_season_stats: %6d rows\n", nrow(player_season_dt)))

# Rebuild DuckDB cleanly using the CLI (fast, zero R-DuckDB ABI issues).
duckdb_bin <- Sys.which("duckdb")
if (!nzchar(duckdb_bin)) {
  stop("duckdb CLI not found on PATH. Install duckdb to build clean_data/BBGM.duckdb.")
}

old_wd <- getwd()
on.exit(setwd(old_wd), add = TRUE)
setwd(repo_root)

# Remove old DB file so schema is built cleanly from scratch.
if (file.exists(db_path)) unlink(db_path)
wal_path <- paste0(db_path, ".wal")
if (file.exists(wal_path)) unlink(wal_path)

cmd <- sprintf("%s %s < %s", shQuote(duckdb_bin), shQuote(db_path), shQuote(sql_path))
status <- system(cmd)
if (status != 0L) {
  stop("DuckDB schema build failed with exit code ", status)
}

# Verify DuckDB tables and views.
verify_sql <- "SELECT table_name, table_type FROM information_schema.tables WHERE table_schema = 'main' ORDER BY table_type, table_name;"
cat("[ETL] DuckDB database built successfully at clean_data/BBGM.duckdb\n")
system2(duckdb_bin, args = c("-readonly", db_path, "-c", shQuote(verify_sql)))
